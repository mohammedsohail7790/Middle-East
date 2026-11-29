import { describe, expect, it, vi } from 'vitest';
import { PDFParse } from 'pdf-parse';
import { ArabicFontMissingError, arabicFonts, renderReportPdf, weeksRange, weeksText } from '../../../apps/gateway/src/services/audit/audit-report-pdf.js';
import { assembleReport } from '../../../apps/gateway/src/services/audit/audit-report.js';

const raw = {
  assessment: { complexity: 'high', volume: 'high', dataFormat: 'messy', systems: 'legacy', humanApproval: true, budgetMaxAed: 20000 },
  summary: 'Acme re-types the same job details into three tools, which costs the office hours each week and causes missed invoices.',
  findings: ['Three tools hold the same data.', 'Invoices are sometimes missed.'],
  opportunities: [{ title: 'Capture each job once', problem: 'Typed three times.', solution: 'One entry feeds all three tools.', payoff: 'Less admin and fewer missed invoices.' }],
  phaseDeliverables: [['Map the job flow'], ['Build the connected workflow'], ['Test and hand over']],
  considerations: ['Confirm CRM admin access.'],
  nextSteps: ['Agree the scope.'],
};
const make = (r: any, lang: 'en' | 'ar' = 'en') => assembleReport({ raw: r, lang, company: 'Acme Property', contactName: 'Sam Lee', now: new Date('2026-11-12T00:00:00Z') }).report;
const text = async (buf: Buffer) => (await new PDFParse({ data: new Uint8Array(buf) }).getText()).text.replace(/\s+/g, ' ');

describe('audit report PDF', () => {
  it('renders a real PDF with the content, the fixed fee and a Phase 1 offer when over budget', async () => {
    const report = make(raw);
    const buf = await renderReportPdf(report);
    expect(buf.subarray(0, 5).toString()).toBe('%PDF-');
    const t = await text(buf);
    expect(t).toContain('Opportunity Audit');
    expect(t).toContain('Acme Property');
    expect(t).toContain('Sam Lee');
    expect(t).toContain(`AED ${report.investment.feeAed.toLocaleString('en-US')}`);
    expect(t).toContain('Phase 1: Architecture & API Discovery');
    expect(t).toContain('Phase 1 (Discovery & Architecture) engagement for AED 20,000');
    expect(t).toContain('Executive Summary');
    expect(t).toContain('Key Assumptions & Risks');
    expect(t).toContain('www.hallaai.com');
    expect(t).toContain('audit fee is credited toward your implementation');
    expect(t).not.toContain('Clean Room');
    expect(t).not.toContain('Vertex Connect');
  });

  it('never prints hours, rates or the internal section', async () => {
    const report = make(raw);
    const t = await text(await renderReportPdf(report));
    expect(t).not.toMatch(/\d\s?-?\s?\d*\s?(hours?|hrs?)\b|per hour|\/hr|hourly|blended|rate|tier|complexity|legacy or on-premise/i);
    expect(t).not.toContain(String(report.internal.hoursMax) + ' hours');
  });

  it('renders an Arabic report with the bundled font, with the fixed fee', async () => {
    const report = make({ ...raw, summary: 'تقوم شركة الأمل بإدخال بيانات الأعمال نفسها يدوياً في ثلاثة أنظمة مختلفة، مما يستهلك ساعات من وقت الفريق كل أسبوع.' }, 'ar');
    const buf = await renderReportPdf(report);
    expect(buf.subarray(0, 5).toString()).toBe('%PDF-');
    const t = await text(buf);
    expect(t).toContain(report.investment.feeAed.toLocaleString('en-US'));
    expect(t).toMatch(/[\u0600-\u06FF\uFB50-\uFEFF]/); // Arabic letters (or their shaped forms) made it into the file
  });

  it('refuses to render Arabic when no font file can be found, instead of printing boxes', async () => {
    const cwd = process.cwd();
    const spy = vi.spyOn(process, 'cwd').mockReturnValue('/nonexistent');
    try {
      await expect(renderReportPdf(make(raw, 'ar'), { AUDIT_PDF_ARABIC_FONT: '/nope/missing.ttf' } as any)).rejects.toBeInstanceOf(ArabicFontMissingError);
    } finally {
      spy.mockRestore();
    }
    expect(process.cwd()).toBe(cwd);
  });

  it('finds the bundled font from the repository root', () => {
    expect(arabicFonts({} as any)?.regular).toMatch(/NotoNaskhArabic-Regular\.ttf$/);
    expect(arabicFonts({ AUDIT_PDF_ARABIC_FONT: '/nope/missing.ttf' } as any)).toBeNull();
  });

  it('spreads a long report over several pages with page numbers', async () => {
    const long = make({ ...raw, opportunities: Array.from({ length: 5 }, (_, i) => ({ title: `Opportunity ${i}`, problem: 'p '.repeat(120), solution: 's '.repeat(120), payoff: 'x '.repeat(60) })) });
    const t = await text(await renderReportPdf(long));
    expect(t).toMatch(/Page 2 of [3-9]/);
  });

  it('does not add blank pages for the footer', async () => {
    const t = await text(await renderReportPdf(make(raw)));
    expect(t).toMatch(/Page 2 of [23]\b/);
    expect(t).not.toMatch(/Page [4-9] of/);
  });

  it('shows the estimated time frame with a line per phase, and never the hours', async () => {
    const report = make(raw);
    const tl = report.timeline!;
    const txt = await text(await renderReportPdf(report));
    expect(txt).toContain(`Estimated timeline: ${weeksRange(tl.weeksMin, tl.weeksMax, 'en')}`);
    expect(txt).toContain(`Phase 1: Architecture & API Discovery (${weeksText(tl.phaseWeeks[0], 'en')})`);
    expect(txt).toContain('The clock starts once we have access to your systems');
    expect(txt).not.toMatch(/\d\s?-?\s?\d*\s?(hours?|hrs?)\b/i);
  });

  it('leaves the time frame out of an older report that has none', async () => {
    const old = make(raw);
    delete (old as any).timeline;
    expect(await text(await renderReportPdf(old))).not.toContain('Estimated timeline');
  });

  it('renders the Arabic time frame', async () => {
    const buf = await renderReportPdf(make(raw, 'ar'));
    expect(buf.subarray(0, 5).toString()).toBe('%PDF-');
  });
});

describe('weeks wording', () => {
  it('writes English and Arabic week counts correctly', () => {
    expect(weeksText(1, 'en')).toBe('1 week');
    expect(weeksText(6, 'en')).toBe('6 weeks');
    expect(weeksText(1, 'ar')).toBe('أسبوع واحد');
    expect(weeksText(2, 'ar')).toBe('أسبوعان');
    expect(weeksText(5, 'ar')).toBe('5 أسابيع');
    expect(weeksText(12, 'ar')).toBe('12 أسبوعاً');
    expect(weeksRange(6, 9, 'en')).toBe('6 to 9 weeks');
    expect(weeksRange(3, 3, 'en')).toBe('3 weeks');
    expect(weeksRange(6, 9, 'ar')).toBe('من 6 إلى 9 أسابيع');
    expect(weeksRange(8, 12, 'ar')).toBe('من 8 إلى 12 أسبوعاً');
  });
});
