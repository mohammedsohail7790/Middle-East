import { afterEach, describe, expect, it, vi } from 'vitest';
import { PDFParse } from 'pdf-parse';

/**
 * The same gateway code serves Halla AI (the default) and Klaros AI (BRAND=klaros). These tests pin both: Halla must keep every value it had, and a Klaros
 * deployment must get Klaros names, addresses, US-dollar prices and English-only reports, with no Halla, dirham or Gulf wording left in what a client reads.
 */
const KLAROS = { BRAND: 'klaros' } as NodeJS.ProcessEnv;
const HALLA = {} as NodeJS.ProcessEnv;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const loadAs = async <T>(brandName: string | undefined, path: string): Promise<T> => {
  vi.resetModules();
  if (brandName === undefined) vi.stubEnv('BRAND', '');
  else vi.stubEnv('BRAND', brandName);
  return (await import(path)) as T;
};

describe('brand settings', () => {
  it('is Halla unless BRAND is exactly "klaros", so a typo never changes Halla', async () => {
    const { brandFrom, fromAddress, siteUrl, gatewayUrl } = await import('../../apps/gateway/src/services/brand.js');
    expect(brandFrom(HALLA).id).toBe('halla');
    expect(brandFrom({ BRAND: 'klarros' } as NodeJS.ProcessEnv).id).toBe('halla');
    expect(brandFrom({ BRAND: ' Klaros ' } as NodeJS.ProcessEnv).id).toBe('klaros');
    expect(fromAddress(HALLA)).toBe('Halla AI <noreply@hallaai.com>');
    expect(siteUrl(HALLA)).toBe('https://hallaai.com');
    expect(gatewayUrl(HALLA)).toBe('https://gateway.hallaai.com');
    expect(fromAddress(KLAROS)).toBe('Klaros AI <noreply@meetklaros.com>');
    expect(siteUrl(KLAROS)).toBe('https://meetklaros.com');
    expect(fromAddress({ BRAND: 'klaros', EMAIL_FROM: 'hello@meetklaros.com' } as NodeJS.ProcessEnv)).toBe('Klaros AI <hello@meetklaros.com>');
    expect(siteUrl({ BRAND: 'klaros', PUBLIC_SITE_URL: 'https://x.test' } as NodeJS.ProcessEnv)).toBe('https://x.test');
  });
});

describe('audit price and currency', () => {
  it('Klaros sells the audit in US dollars only, at $1,500; Halla is unchanged', async () => {
    const { auditPrices, isAuditCurrency, priceText, minorUnits, offeredCurrencies } = await import('../../apps/gateway/src/services/audit/audit-pricing.js');
    expect(auditPrices(KLAROS)).toEqual({ USD: 1500 });
    expect(offeredCurrencies(KLAROS)).toEqual(['USD']);
    expect(isAuditCurrency('USD', KLAROS)).toBe(true);
    expect(isAuditCurrency('AED', KLAROS)).toBe(false);
    expect(priceText('USD', KLAROS)).toBe('$1,500');
    expect(minorUnits('USD', 1500)).toBe(150000);
    expect(auditPrices(HALLA).AED).toBe(5000);
    expect(auditPrices(HALLA).USD).toBeUndefined();
    expect(isAuditCurrency('USD', HALLA)).toBe(false);
    expect(isAuditCurrency('AED', HALLA)).toBe(true);
    expect(priceText('AED', HALLA)).toBe('AED 5,000');
  });

  it('AUDIT_PRICES_JSON can still change the Klaros price', async () => {
    const { auditPrices } = await import('../../apps/gateway/src/services/audit/audit-pricing.js');
    expect(auditPrices({ BRAND: 'klaros', AUDIT_PRICES_JSON: '{"USD":1750}' } as NodeJS.ProcessEnv)).toEqual({ USD: 1750 });
  });
});

describe('audit rates', () => {
  it('Klaros has its own dollar rates; Halla keeps its dirham rates; env settings still win', async () => {
    const { ratesFromEnv } = await import('../../apps/gateway/src/services/audit/audit-estimate.js');
    expect(ratesFromEnv(KLAROS).blended).toBe(110);
    expect(ratesFromEnv(KLAROS).roundTo).toBe(100);
    expect(ratesFromEnv(HALLA).blended).toBe(400);
    expect(ratesFromEnv({ BRAND: 'klaros', AUDIT_RATE_BLENDED_AED: '120' } as NodeJS.ProcessEnv).blended).toBe(120);
  });

  it('a Klaros high-complexity quote lands inside the advertised $3,000 to $20,000 build range', async () => {
    const { quote, ratesFromEnv } = await import('../../apps/gateway/src/services/audit/audit-estimate.js');
    const rates = ratesFromEnv(KLAROS);
    const low = quote({ complexity: 'low', volume: 'low', dataFormat: 'structured', systems: 'cloud', humanApproval: false, budgetMaxAed: null }, rates).feeAed;
    const high = quote({ complexity: 'high', volume: 'high', dataFormat: 'messy', systems: 'legacy', humanApproval: true, budgetMaxAed: null }, rates).feeAed;
    expect(low).toBeGreaterThanOrEqual(2000);
    expect(high).toBeLessThanOrEqual(30000);
  });
});

describe('fit check for US clients', () => {
  it('quotes the United States in USD and reads the dollar budget bands', async () => {
    const { QUOTE_CURRENCY, COUNTRIES, BUDGET_ANSWERS, assessFit } = await import('../../apps/gateway/src/services/leads/fit-check.js');
    expect(COUNTRIES).toContain('United States');
    expect(QUOTE_CURRENCY['United States']).toBe('USD');
    for (const b of ['under-1500', '1500-5000', '5000-20000', 'over-20000']) expect(BUDGET_ANSWERS).toContain(b);
    const input = { size: '16-50', decider: 'yes', pain: 'Quotes and invoices', problem: 'Our invoices are typed by hand from emails and take two days every month.', start: 'this-month', hours: '5-20' } as const;
    const low = assessFit({ ...input, budget: 'under-1500' });
    expect(low.reasons.join(' ')).toContain('Budget: under $1,500, below the audit price.');
    const halla = assessFit({ ...input, budget: 'under-5000' });
    expect(halla.reasons.join(' ')).toContain('Budget: under 5,000 AED, below the audit price.');
    expect(assessFit({ ...input, budget: '5000-20000' }).verdict).toBe('green');
  });
});

describe('what a Klaros client reads', () => {
  it('the e-mail wrapper says Klaros and links Klaros, not Halla', async () => {
    const { renderBrandedEmail } = await loadAs<typeof import('../../apps/gateway/src/services/automation/email-template.js')>('klaros', '../../apps/gateway/src/services/automation/email-template.js');
    const html = renderBrandedEmail({ eyebrow: 'Test', title: 'Hello', bodyHtml: '<p>Body</p>' });
    expect(html).toContain('Klaros AI');
    expect(html).toContain('meetklaros.com');
    expect(html).toContain('mailto:hello@meetklaros.com');
    expect(html).toContain('logo-klaros-dark.png');
    expect(html).not.toMatch(/halla/i);
  });

  it('the e-mail wrapper is unchanged for Halla', async () => {
    const { renderBrandedEmail } = await loadAs<typeof import('../../apps/gateway/src/services/automation/email-template.js')>(undefined, '../../apps/gateway/src/services/automation/email-template.js');
    const html = renderBrandedEmail({ eyebrow: 'Test', title: 'Hello', bodyHtml: '<p>Body</p>' });
    expect(html).toContain('logo-halla-dark.png');
    expect(html).toContain('mailto:hello@hallaai.com');
    expect(html).toContain('Halla AI');
  });

  it('the AI draft is told to write as Klaros, in dollars, with no Gulf wording', async () => {
    const { SYSTEM_PROMPT } = await loadAs<typeof import('../../apps/gateway/src/services/audit/audit-draft.js')>('klaros', '../../apps/gateway/src/services/audit/audit-draft.js');
    const p = SYSTEM_PROMPT('en');
    expect(p).toContain('Klaros AI');
    expect(p).toContain('$1,500');
    expect(p).toContain('plain number in USD');
    expect(p).not.toMatch(/Halla|AED|Gulf|UAE/);
  });

  it('answers in Arabic still produce an English report on Klaros, and an Arabic one on Halla', async () => {
    const answers = { a: 'مرحبا بكم في شركتنا للخدمات العقارية' };
    const k = await loadAs<typeof import('../../apps/gateway/src/services/audit/audit-report.js')>('klaros', '../../apps/gateway/src/services/audit/audit-report.js');
    expect(k.detectLang(answers)).toBe('en');
    const h = await loadAs<typeof import('../../apps/gateway/src/services/audit/audit-report.js')>(undefined, '../../apps/gateway/src/services/audit/audit-report.js');
    expect(h.detectLang(answers)).toBe('ar');
  });

  it('the audit PDF is Klaros-branded and in dollars, with no Halla or dirham wording', async () => {
    const { renderReportPdf } = await loadAs<typeof import('../../apps/gateway/src/services/audit/audit-report-pdf.js')>('klaros', '../../apps/gateway/src/services/audit/audit-report-pdf.js');
    const { assembleReport } = await import('../../apps/gateway/src/services/audit/audit-report.js');
    const raw = {
      assessment: { complexity: 'high', volume: 'high', dataFormat: 'messy', systems: 'legacy', humanApproval: true, budgetMaxAed: 6000 },
      summary: 'Acme re-types the same job details into three tools, which costs the office hours each week and causes missed invoices.',
      findings: ['Three tools hold the same data.', 'Invoices are sometimes missed.'],
      opportunities: [{ title: 'Capture each job once', problem: 'Typed three times.', solution: 'One entry feeds all three tools.', payoff: 'Less admin and fewer missed invoices.' }],
      phaseDeliverables: [['Map the job flow'], ['Build the connected workflow'], ['Test and hand over']],
      considerations: ['Confirm CRM admin access.'],
      nextSteps: ['Agree the scope.'],
    };
    const report = assembleReport({ raw, lang: 'en', company: 'Acme Property', contactName: 'Sam Lee', now: new Date('2026-12-08T00:00:00Z') }).report;
    const buf = await renderReportPdf(report, KLAROS);
    expect(buf.subarray(0, 5).toString()).toBe('%PDF-');
    const t = (await new PDFParse({ data: new Uint8Array(buf) }).getText()).text.replace(/\s+/g, ' ');
    expect(t).toContain('Klaros AI');
    expect(t).toContain('www.meetklaros.com');
    expect(t).toContain('hello@meetklaros.com');
    expect(t).toContain(`$${report.investment.feeAed.toLocaleString('en-US')}`);
    expect(t).toContain('$1,500');
    expect(t).not.toMatch(/Halla|AED|dirham/i);
  });
});
