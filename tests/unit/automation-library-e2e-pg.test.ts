/**
 * Every ready-made automation, run through the REAL engine, the REAL store on a real Postgres, the REAL template library and the REAL step executors.
 * Only the outside world is captured: outgoing email, web hooks, the CRM dispatcher, the team's Slack, and the AI reading service. Nothing is really sent.
 * For each one: switch it on in "ask first" mode, fire its trigger, check it pauses and sends nothing, approve, check exactly what would have gone out and to whom.
 * Needs migration 085 and a voice_tenants table (see automation-engine-pg.test.ts):
 *   AUTOMATION_TEST_DATABASE_URL=postgres://postgres@127.0.0.1:54398/postgres npx vitest run tests/unit/automation-library-e2e-pg.test.ts
 * Skipped when the variable is not set (as in CI).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import pg from 'pg';

const m = vi.hoisted(() => ({ ownerEmails: vi.fn(), deliverEmail: vi.fn(), safePost: vi.fn(), listConnections: vi.fn(), voiceQuery: vi.fn(), sendRealtime: vi.fn(), slackConn: vi.fn() }));
vi.mock('../../apps/gateway/src/services/automation/automation.service.js', () => ({ automationService: { getOwnerNotificationEmails: m.ownerEmails, deliverEmail: m.deliverEmail } }));
vi.mock('../../apps/gateway/src/security/safe-http.js', () => ({ safePostJson: m.safePost }));
vi.mock('../../apps/gateway/src/services/integrations/connection-store.service.js', () => ({ connectionStore: { listConnections: m.listConnections } }));
vi.mock('../../apps/gateway/src/services/voice/tenant-scope.js', () => ({ voiceDb: { query: m.voiceQuery } }));
vi.mock('../../apps/gateway/src/services/integrations/integration.service.js', () => ({ integrationService: { sendRealtime: m.sendRealtime } }));
vi.mock('../../apps/gateway/src/services/slack/slack.service.js', () => ({ slackService: { getConnection: m.slackConn } }));
// the real SSRF guard runs; name lookups are answered locally with a public address
vi.mock('node:dns/promises', async (orig) => ({ ...(await orig<typeof import('node:dns/promises')>()), lookup: vi.fn(async () => [{ address: '93.184.216.34', family: 4 }]) }));

import * as store from '../../apps/gateway/src/services/automation-engine/store.js';
import { createEngine } from '../../apps/gateway/src/services/automation-engine/engine.js';
import { listTemplates } from '../../apps/gateway/src/services/automation-engine/registry.js';

const URL = process.env.AUTOMATION_TEST_DATABASE_URL;
const run = URL ? describe : describe.skip;
const HOOK = 'https://hooks.zapier.com/hooks/catch/123/abc';
const OWNER = 'owner@biz.co';

const call = { callerName: 'Sam Caller', callerPhone: '+15551234567', summary: 'Wants a quote for a kitchen refit.', score: 90, outcome: 'completed', callSid: 'CA1' };
const lead = { name: 'Lee Lead', phone: '+15557654321', email: 'lee@customer.co', score: 80, source: 'website' };
const appointment = { name: 'Pat Patient', phone: '+15559998888', email: 'pat@customer.co', service: 'Consultation', scheduledTime: '2026-12-20T10:00:00Z' };

type Case = { key: string; trigger: string; payload: Record<string, unknown>; config: Record<string, unknown>; check: () => void };
const sentTo = () => m.deliverEmail.mock.calls.map((c) => c[0]);
const webhookBody = () => JSON.parse(m.safePost.mock.calls[0][2].body as string) as Record<string, unknown>;

const CASES: Case[] = [
  { key: 'call-summary-email', trigger: 'call.ended', payload: call, config: { ownerEmail: OWNER }, check: () => { expect(sentTo()).toEqual([OWNER]); expect(m.deliverEmail.mock.calls[0][2]).toContain('kitchen refit'); } },
  { key: 'missed-call-followup', trigger: 'call.missed', payload: { ...call, outcome: 'missed' }, config: { ownerEmail: OWNER }, check: () => { expect(sentTo()).toContain(OWNER); expect(m.deliverEmail.mock.calls.map((c) => c[2]).join('')).toContain('+15551234567'); } },
  { key: 'hot-lead-alert', trigger: 'call.ended', payload: call, config: { ownerEmail: OWNER, minScore: 70 }, check: () => { expect(sentTo()).toContain(OWNER); } },
  { key: 'new-booking-alert', trigger: 'appointment.created', payload: appointment, config: { ownerEmail: OWNER }, check: () => { expect(sentTo()).toContain(OWNER); expect(m.deliverEmail.mock.calls.map((c) => c[2]).join('')).toContain('Consultation'); } },
  { key: 'appointment-confirmation', trigger: 'appointment.created', payload: appointment, config: { businessName: 'Acme Plumbing' }, check: () => { expect(sentTo()).toEqual(['pat@customer.co']); expect(m.deliverEmail.mock.calls[0][2]).toContain('Acme Plumbing'); } },
  { key: 'lead-welcome-email', trigger: 'lead.created', payload: lead, config: { businessName: 'Acme Plumbing' }, check: () => { expect(sentTo()).toEqual(['lee@customer.co']); expect(m.deliverEmail.mock.calls[0][2]).toContain('Acme Plumbing'); } },
  { key: 'lead-to-crm', trigger: 'lead.created', payload: lead, config: { crmTag: 'Halla AI' }, check: () => { expect(m.sendRealtime).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ type: 'lead', lead: expect.objectContaining({ name: 'Lee Lead', email: 'lee@customer.co' }) })); } },
  { key: 'lead-to-spreadsheet', trigger: 'lead.created', payload: lead, config: { webhookUrl: HOOK }, check: () => { expect(m.safePost.mock.calls[0][0].toString()).toContain('hooks.zapier.com'); expect(JSON.stringify(webhookBody())).toContain('Lee Lead'); } },
  { key: 'appointment-to-spreadsheet', trigger: 'appointment.created', payload: appointment, config: { webhookUrl: HOOK }, check: () => { expect(JSON.stringify(webhookBody())).toContain('Consultation'); } },
  { key: 'call-log-to-spreadsheet', trigger: 'call.ended', payload: call, config: { webhookUrl: HOOK }, check: () => { expect(JSON.stringify(webhookBody())).toContain('Sam Caller'); } },
  {
    key: 'document-intake', trigger: 'document.received', payload: { text: 'Invoice 4471 for Acme Ltd, total 1,250.00, dated 2 Dec 2026.', name: 'invoice.pdf' },
    config: { fields: 'customer name, total amount, reference number', webhookUrl: HOOK },
    check: () => { const b = JSON.stringify(webhookBody()); expect(b).toContain('Acme Ltd'); expect(b).toContain('1,250.00'); expect(b).toContain('4471'); },
  },
];

run('every ready-made automation, end to end on a real database', () => {
  let db: pg.Pool;
  let T: string;
  const realFetch = globalThis.fetch;
  const engine = () => createEngine({ db: async () => db });

  beforeAll(async () => {
    process.env.OPENAI_API_KEY = 'test-key-not-real';
    db = new pg.Pool({ connectionString: URL, max: 3 });
    T = (await db.query(`INSERT INTO public.voice_tenants (company_name) VALUES ('Library e2e') RETURNING id`)).rows[0].id;
  });
  afterAll(async () => {
    globalThis.fetch = realFetch;
    await db.query(`DELETE FROM public.voice_tenants WHERE id = $1`, [T]);
    await db.end();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    m.ownerEmails.mockResolvedValue([OWNER]);
    m.deliverEmail.mockResolvedValue(undefined);
    m.safePost.mockResolvedValue({ status: 200, body: '' });
    m.listConnections.mockResolvedValue([{ integration_id: 'hubspot', status: 'connected' }]);
    m.voiceQuery.mockResolvedValue({ rows: [{ connected: true }] });
    m.slackConn.mockResolvedValue(null);
    globalThis.fetch = (async (url: string) => {
      if (String(url).startsWith('https://api.openai.com/')) {
        const reply = { f1: { value: 'Acme Ltd', confidence: 'clearly stated' }, f2: { value: '1,250.00', confidence: 'clearly stated' }, f3: { value: '4471', confidence: 'clearly stated' } };
        return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(reply) } }] }), { status: 200 });
      }
      return realFetch(url);
    }) as typeof fetch;
  });

  it('covers every template in the library, so a new one cannot be added untested', async () => {
    await createEngine({ db: async () => db }).processTrigger(T, 'lead.created', 'warm-up', {}); // loads the library
    expect(listTemplates().map((t) => t.key).sort()).toEqual(CASES.map((c) => c.key).sort());
  });

  for (const c of CASES) {
    it(`${c.key}: pauses for the owner's yes, sends nothing, then does exactly its job after approval`, async () => {
      await store.upsertAutomation(db, T, c.key, { name: c.key, enabled: true, approvalMode: 'ask', config: c.config });
      const ref = `ref-${c.key}`;
      await engine().processTrigger(T, c.trigger as never, ref, c.payload);

      const runs = (await store.listRuns(db, T)).filter((r) => r.automationKey === c.key || (r as { templateKey?: string }).templateKey === c.key);
      const mine = runs.length ? runs : await store.listRuns(db, T);
      const waiting = mine.find((r) => r.status === 'waiting_approval');
      expect(waiting, 'the run should wait for approval').toBeDefined();
      expect(m.deliverEmail).not.toHaveBeenCalled();
      expect(m.safePost).not.toHaveBeenCalled();
      expect(m.sendRealtime).not.toHaveBeenCalled();

      // Approve every pause until the run finishes (an automation can have two outside steps).
      for (let i = 0; i < 4; i++) {
        const pending = (await store.listApprovals(db, T, 'pending')).filter((a) => a.runId === waiting!.id);
        if (!pending.length) break;
        expect((await store.decideApproval(db, T, pending[0].id, 'approved', 'owner')).ok).toBe(true);
        expect((await engine().resume(T, pending[0].id)).ok).toBe(true);
      }
      const done = (await store.getRun(db, T, waiting!.id))!;
      expect(done.status, JSON.stringify(done.steps)).toBe('succeeded');
      expect(done.steps.some((s) => s.status === 'failed')).toBe(false);
      c.check();
      await store.upsertAutomation(db, T, c.key, { name: c.key, enabled: false });
    });
  }
});
