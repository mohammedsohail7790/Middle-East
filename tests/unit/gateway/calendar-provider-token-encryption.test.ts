import { randomBytes } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

process.env.INTEGRATION_CREDENTIALS_KEY = randomBytes(32).toString('base64');

const query = vi.hoisted(() => vi.fn());
vi.mock('../../../apps/gateway/src/services/db/pool.js', () => ({ pool: { query } }));

import {
  GOOGLE_TOKEN_PREFIX,
  decryptCalendarTokenOrEmpty,
  encryptCalendarToken,
} from '../../../apps/gateway/src/services/calendar/google-token-crypto.js';
import { mapOutlookCalendarConnectionRow } from '../../../apps/gateway/src/services/calendar/calendar-connection-map.js';
import { acuityService } from '../../../apps/gateway/src/services/calendar/acuity.service.js';
import { squareAppointmentsService } from '../../../apps/gateway/src/services/calendar/square-appointments.service.js';
import { calendlyService } from '../../../apps/gateway/src/services/calendar/calendly.service.js';

const FAR_FUTURE = new Date('2099-01-01');

beforeEach(() => {
  query.mockReset();
});

describe('Outlook / Calendly / Square / Acuity tokens are stored encrypted', () => {
  it('Outlook mapper decrypts encrypted rows and still reads old plain-text rows', () => {
    const base = { id: '1', tenant_id: 't', email: 'a@b.c', expires_at: FAR_FUTURE, status: 'active' };
    const enc = mapOutlookCalendarConnectionRow({
      ...base,
      access_token: encryptCalendarToken('outlook-access'),
      refresh_token: encryptCalendarToken('outlook-refresh'),
    });
    expect(enc.accessToken).toBe('outlook-access');
    expect(enc.refreshToken).toBe('outlook-refresh');

    const plain = mapOutlookCalendarConnectionRow({ ...base, access_token: 'old-a', refresh_token: 'old-r' });
    expect(plain.accessToken).toBe('old-a');
    expect(plain.refreshToken).toBe('old-r');
  });

  it('Acuity writes the API key encrypted and reads it back plain', async () => {
    query.mockImplementation(async (_sql: string, params: unknown[]) => ({
      rows: [{ id: 'c1', tenant_id: params[0], email: params[1], access_token: params[2], metadata: params[4] }],
    }));
    const saved = await acuityService.saveConnection('t1', 'user-9', 'acuity-api-key', 'x@y.z', 'Cal');
    const stored = query.mock.calls[0][1][2] as string;
    expect(stored.startsWith(GOOGLE_TOKEN_PREFIX)).toBe(true);
    expect(stored).not.toContain('acuity-api-key');
    expect(saved.accessToken).toBe('acuity-api-key');

    query.mockResolvedValueOnce({
      rows: [{ id: 'c1', tenant_id: 't1', email: 'x@y.z', access_token: stored, metadata: '{"userId":"user-9","authMode":"basic"}' }],
    });
    expect((await acuityService.getConnection('t1'))?.accessToken).toBe('acuity-api-key');

    query.mockResolvedValueOnce({
      rows: [{ id: 'c1', tenant_id: 't1', email: 'x@y.z', access_token: 'legacy-plain-key', metadata: '{}' }],
    });
    expect((await acuityService.getConnection('t1'))?.accessToken).toBe('legacy-plain-key');
  });

  it('Square reads encrypted and old plain-text tokens', async () => {
    query.mockResolvedValueOnce({
      rows: [{
        id: 's1', tenant_id: 't1', email: 'e', metadata: {},
        access_token: encryptCalendarToken('sq-access'), refresh_token: encryptCalendarToken('sq-refresh'),
      }],
    });
    const enc = await squareAppointmentsService.getConnection('t1');
    expect(enc?.accessToken).toBe('sq-access');
    expect(enc?.refreshToken).toBe('sq-refresh');

    query.mockResolvedValueOnce({
      rows: [{ id: 's1', tenant_id: 't1', email: 'e', metadata: {}, access_token: 'old-a', refresh_token: null }],
    });
    const plain = await squareAppointmentsService.getConnection('t1');
    expect(plain?.accessToken).toBe('old-a');
    expect(plain?.refreshToken).toBe('');
  });

  it('Calendly reads encrypted tokens, plain tokens, and an old plain refresh token kept in metadata', async () => {
    const row = {
      id: 'k1', tenant_id: 't1', email: 'e', status: 'active', expires_at: FAR_FUTURE,
    };
    query.mockResolvedValueOnce({
      rows: [{
        ...row,
        access_token: encryptCalendarToken('cal-access'),
        refresh_token: encryptCalendarToken('cal-refresh'),
        metadata: { organizationUri: 'o', userUri: 'u' },
      }],
    });
    const enc = await calendlyService.getConnection('t1');
    expect(enc?.accessToken).toBe('cal-access');
    expect(enc?.refreshToken).toBe('cal-refresh');

    query.mockResolvedValueOnce({
      rows: [{ ...row, access_token: 'old-a', refresh_token: null, metadata: { refreshToken: 'old-meta-refresh' } }],
    });
    const legacy = await calendlyService.getConnection('t1');
    expect(legacy?.accessToken).toBe('old-a');
    expect(legacy?.refreshToken).toBe('old-meta-refresh');

    query.mockResolvedValueOnce({
      rows: [{ ...row, access_token: 'a', refresh_token: null, metadata: { refreshToken: encryptCalendarToken('meta-refresh') } }],
    });
    expect((await calendlyService.getConnection('t1'))?.refreshToken).toBe('meta-refresh');
  });

  it('an unreadable encrypted value gives an empty token instead of throwing', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(decryptCalendarTokenOrEmpty(`${GOOGLE_TOKEN_PREFIX}AAAA.BBBB.CCCC`)).toBe('');
  });
});
