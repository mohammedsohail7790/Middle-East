/**
 * Encrypts the plain-text calendar tokens that are still in public.calendar_connections for
 * Outlook, Calendly, Square Appointments and Acuity (Google's are already encrypted).
 *
 * Run through tsx so it uses the gateway's own encryption code (same format as the running service):
 *   npx tsx scripts/backfill-calendar-token-encryption.mjs            # dry run, changes nothing
 *   npx tsx scripts/backfill-calendar-token-encryption.mjs --apply    # writes
 *
 * Needs GATEWAY_DATABASE_URL and INTEGRATION_CREDENTIALS_KEY, from the environment or apps/gateway/.env.
 * The key MUST be the same key the production gateway uses, or production could not read the tokens afterwards.
 * Safety checks: (1) every value already stored encrypted must decrypt with this key, otherwise it stops;
 * (2) each new value is decrypted again and compared before it is written; (3) a row changed by someone
 * else meanwhile (for example a token refresh) is skipped; (4) it is safe to run twice. It never prints a token.
 */
import pg from 'pg';
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = dirname(fileURLToPath(import.meta.url));
const envPath = join(root, '../apps/gateway/.env');
const fileEnv = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
const fromFile = (name) => fileEnv.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim().replace(/^["']|["']$/g, '');
const url = process.env.GATEWAY_DATABASE_URL || fromFile('GATEWAY_DATABASE_URL');
if (!process.env.INTEGRATION_CREDENTIALS_KEY) {
  const k = fromFile('INTEGRATION_CREDENTIALS_KEY');
  if (k) process.env.INTEGRATION_CREDENTIALS_KEY = k;
}
if (!url || !process.env.INTEGRATION_CREDENTIALS_KEY) {
  console.error('Need GATEWAY_DATABASE_URL and INTEGRATION_CREDENTIALS_KEY (environment or apps/gateway/.env).');
  process.exit(1);
}

const apply = process.argv.includes('--apply');
const { encryptCalendarToken, decryptGoogleToken, isEncryptedGoogleToken } = await import(
  '../apps/gateway/src/services/calendar/google-token-crypto.ts'
);

const PROVIDERS = ['outlook', 'calendly', 'square-appointments', 'acuity'];
const pool = new pg.Pool({ connectionString: url, ssl: { rejectUnauthorized: false } });

/** Encrypts a plain value and proves it reads back; returns the value unchanged if empty or already encrypted. */
function protect(value) {
  if (typeof value !== 'string' || !value.trim() || isEncryptedGoogleToken(value)) return value;
  const enc = encryptCalendarToken(value);
  if (decryptGoogleToken(enc) !== value.trim()) throw new Error('round-trip check failed');
  return enc;
}

try {
  // Check 1: the key must open what production already stored (all Google rows and any already-encrypted rows).
  const existing = await pool.query(
    `SELECT id, provider, access_token, refresh_token FROM public.calendar_connections
     WHERE access_token LIKE 'enc:v1:%' OR refresh_token LIKE 'enc:v1:%'`
  );
  let checked = 0;
  for (const r of existing.rows) {
    for (const v of [r.access_token, r.refresh_token]) {
      if (!isEncryptedGoogleToken(v)) continue;
      try {
        decryptGoogleToken(v);
        checked += 1;
      } catch {
        console.error(`STOP: this key cannot decrypt an existing encrypted value (row ${r.id}, ${r.provider}). It is not the production key. Nothing was changed.`);
        process.exit(2);
      }
    }
  }
  console.log(`Key check: ${checked} existing encrypted value(s) decrypt with this key.`);
  if (checked === 0) console.warn('Warning: no encrypted value exists to prove this is the production key.');

  const rows = await pool.query(
    `SELECT id, provider, access_token, refresh_token, metadata FROM public.calendar_connections
     WHERE provider = ANY($1::text[])`,
    [PROVIDERS]
  );

  const stats = { rows: rows.rows.length, toChange: 0, changed: 0, skippedChangedMeanwhile: 0, alreadyEncrypted: 0 };
  for (const r of rows.rows) {
    const meta = typeof r.metadata === 'string' ? JSON.parse(r.metadata) : r.metadata || {};
    const next = {
      access: protect(r.access_token),
      refresh: protect(r.refresh_token),
      metaRefresh: protect(meta.refreshToken),
    };
    const dirty = next.access !== r.access_token || next.refresh !== r.refresh_token || next.metaRefresh !== meta.refreshToken;
    if (!dirty) {
      stats.alreadyEncrypted += 1;
      continue;
    }
    stats.toChange += 1;
    console.log(`${apply ? 'Encrypting' : 'Would encrypt'}: ${r.provider} row ${r.id}`);
    if (!apply) continue;

    const newMeta = meta.refreshToken ? { ...meta, refreshToken: next.metaRefresh } : meta;
    // Only write if the row still holds the exact values we read (a token refresh in between wins).
    const res = await pool.query(
      `UPDATE public.calendar_connections
       SET access_token = $2, refresh_token = $3, metadata = $4::jsonb
       WHERE id = $1
         AND access_token IS NOT DISTINCT FROM $5
         AND refresh_token IS NOT DISTINCT FROM $6
         AND metadata = $7::jsonb`,
      [r.id, next.access, next.refresh, JSON.stringify(newMeta), r.access_token, r.refresh_token, JSON.stringify(meta)]
    );
    if (res.rowCount === 1) stats.changed += 1;
    else stats.skippedChangedMeanwhile += 1;
  }

  console.log(JSON.stringify(stats));
  if (!apply) console.log('Dry run only. Re-run with --apply to write.');
  else if (stats.skippedChangedMeanwhile) console.log('Some rows changed while running; run it again to pick them up.');
} finally {
  await pool.end();
}
