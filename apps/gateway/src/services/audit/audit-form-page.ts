import { AUDIT_SECTIONS, type Question, type Section } from './audit-form-definition.js';
import { escapeHtml } from '../automation/email-template.js';
import { AUDIT_AR } from './audit-form-ar.js';

/**
 * The website pages for the paid audit, generated from the question list so the page and the gateway cannot drift apart.
 * `npx tsx apps/gateway/scripts/build-audit-pages.ts` writes the result into apps/dashboard/public/marketing-body.html between the AUDIT PAGES markers,
 * and a test fails if the file is out of date.
 */
/** Both languages side by side; the site's language switch shows one. Throws if a string has no Arabic, so nothing ships half translated. */
function ar(en: string): string {
  const text = AUDIT_AR[en];
  if (text === undefined) throw new Error(`No Arabic for: ${en}`);
  return text;
}
export const bi = (en: string): string => `<span class="lang-en">${escapeHtml(en)}</span><span class="lang-ar">${escapeHtml(ar(en))}</span>`;
/** The strings of the generated pages that need Arabic: used by the test that checks none is missing. */
export const PAGE_STRINGS = [
  'Halla AI Consultancy', 'Opportunity Audit questionnaire', 'Send my answers →', 'Choose…', 'Process', 'System', 'Add another process', 'Add another system',
  'The details we need to study your business. It takes about 20 minutes. Your answers are saved on this device as you type, so you can close the page and come back.',
  'Answer what you can and leave the rest blank; "not sure" is a fine answer. Please do not type passwords, card numbers or ID numbers. We treat everything you send as confidential. If you would like an NDA signed before you send it, write to hello@hallaai.com first.',
  'Your audit is ready', 'Pay the audit fee and we send you the full audit.', 'Checking your link…', 'Pay securely →',
  'Card payment is handled by Stripe. If you confirm your project within 30 days of receiving the audit, the audit fee is credited toward the implementation. Once we deliver your audit, the fee cannot be refunded.',
  'Required. Everything else is optional.', 'What you get: a prioritised roadmap with payoff estimates and a fixed build price for every opportunity, valid for 30 days.', 'Questions? Write to hello@hallaai.com.',
  'Thank you, payment received', 'We will send your audit to the email address you gave us. If you do not see it within one business day, write to hello@hallaai.com.',
];

const LABEL = 'font-size:0.83rem;font-weight:600;color:var(--gray-700);display:block;margin-bottom:8px';
const HINT = 'font-weight:400;color:var(--gray-500)';

const REQUIRED_IDS = new Set(['a_company', 'b_process']);

function field(question: Question): string {
  const required = REQUIRED_IDS.has(question.id);
  const star = required ? ' <span style="color:var(--red)" aria-hidden="true">*</span>' : '';
  const hint = question.hint ? ` <span style="${HINT}">(${bi(question.hint)})</span>` : '';
  const label = `<label style="${LABEL}">${bi(question.label)}${star}${hint}</label>`;
  let input: string;
  if (question.type === 'textarea') input = `<textarea class="roi-input" name="${question.id}" rows="3" maxlength="4000"${required ? ' aria-required="true"' : ''}></textarea>`;
  else if (question.type === 'select') input = `<select class="roi-select" name="${question.id}"><option value="" data-en="Choose…" data-ar="${escapeHtml(ar('Choose…'))}">Choose…</option>${(question.options ?? []).map((o) => `<option value="${escapeHtml(o)}" data-en="${escapeHtml(o)}" data-ar="${escapeHtml(ar(o))}">${escapeHtml(o)}</option>`).join('')}</select>`;
  else input = `<input class="roi-input" type="text" name="${question.id}" maxlength="4000"${required ? ' aria-required="true"' : ''}>`;
  return `<div data-q="${question.id}">${label}${input}</div>`;
}

function section(s: Section): string {
  const head = `<h4 style="margin:28px 0 0;font-size:1.05rem;color:var(--gray-800)">${bi(s.title)}</h4>${s.intro ? `<p style="font-size:0.85rem;margin:4px 0 0">${bi(s.intro)}</p>` : ''}`;
  if (!s.repeat) return `<div>${head}<div style="display:grid;gap:16px;margin-top:12px">${s.questions.map(field).join('')}</div></div>`;
  const { noun, count } = s.repeat;
  const perBlock = s.questions.length / count;
  const blocks = Array.from({ length: count }, (_, i) => {
    const qs = s.questions.slice(i * perBlock, (i + 1) * perBlock);
    const hidden = i > 0 ? ' style="display:none" data-extra="1"' : '';
    return `<div data-block="${s.id}"${hidden}><h5 style="margin:18px 0 0;font-size:0.95rem;color:var(--gray-800)">${bi(noun[0].toUpperCase() + noun.slice(1))} ${i + 1}</h5><div style="display:grid;gap:16px;margin-top:10px">${qs.map(field).join('')}</div></div>`;
  }).join('');
  return `<div>${head}${blocks}<button type="button" class="btn btn-secondary" style="margin-top:16px" data-add="${s.id}" data-noun="${escapeHtml(noun)}">+ ${bi('Add another ' + noun.toLowerCase())}</button></div>`;
}

const hero = (title: string, text: string) => `<section class="cx cx-light cx-head"><div class="cx-wrap"><div class="cx-eyebrow cx-ey-light">${bi('Halla AI Consultancy')}</div><h1 class="cx-h1 cx-h1-sm">${bi(title)}</h1><p class="cx-lead">${bi(text)}</p></div></section>`;

export function renderAuditPages(): string {
  const form2 = `<div id="page-audit" class="page">
  ${hero('Opportunity Audit questionnaire', 'The details we need to study your business. It takes about 20 minutes. Your answers are saved on this device as you type, so you can close the page and come back.')}
  <section class="section"><div class="container" style="max-width:720px">
    <div class="card" style="padding:40px">
      <div id="auditLinkNote" role="status" style="font-size:0.9rem;margin-bottom:16px"></div>
      <p style="font-size:0.875rem;margin-bottom:8px">${bi('Answer what you can and leave the rest blank; "not sure" is a fine answer. Please do not type passwords, card numbers or ID numbers. We treat everything you send as confidential. If you would like an NDA signed before you send it, write to hello@hallaai.com first.')}</p>
      <p style="font-size:0.875rem;margin-bottom:8px">${bi('After you send your answers, we conduct the audit. If we need more detail to complete it, we will ask you for a short virtual meeting. You do not need to prepare anything.')}</p>
      <form id="auditForm" onsubmit="return false" novalidate style="display:grid;gap:22px">
        <p style="font-size:0.85rem;margin:0"><span style="color:var(--red)" aria-hidden="true">*</span> ${bi('Required. Everything else is optional.')}</p>
        ${AUDIT_SECTIONS.map(section).join('\n        ')}
        <button type="button" class="btn btn-primary btn-lg" style="width:100%;font-size:1rem" id="auditSubmitBtn">${bi('Send my answers →')}</button>
        <div class="audit-saved" role="status" aria-live="polite" style="font-size:0.8rem;color:var(--gray-500);min-height:1.2em"></div>
        <div class="audit-status" role="status" aria-live="polite" style="font-size:0.9rem"></div>
      </form>
    </div>
  </div></section>
</div>`;
  const pay = `<div id="page-audit-pay" class="page">
  ${hero('Your audit is ready', 'Pay the audit fee and we send you the full audit.')}
  <section class="section"><div class="container" style="max-width:560px">
    <div class="card" style="padding:40px;text-align:center">
      <div id="auditPayInfo" style="font-size:1rem">${bi('Checking your link…')}</div>
      <p style="font-size:0.9rem;margin-top:14px">${bi('What you get: a prioritised roadmap with payoff estimates and a fixed build price for every opportunity, valid for 30 days.')}</p>
      <button type="button" class="btn btn-primary btn-lg" style="width:100%;font-size:1rem;margin-top:20px;display:none" id="auditPayBtn">${bi('Pay securely →')}</button>
      <div class="audit-pay-status" role="status" aria-live="polite" style="font-size:0.9rem;margin-top:12px"></div>
      <p style="font-size:0.78rem;color:var(--gray-400);margin-top:16px">${bi('Card payment is handled by Stripe. If you confirm your project within 30 days of receiving the audit, the audit fee is credited toward the implementation. Once we deliver your audit, the fee cannot be refunded.')} ${bi('Questions? Write to hello@hallaai.com.')}</p>
    </div>
  </div></section>
</div>`;
  const paid = `<div id="page-audit-paid" class="page">
  ${hero('Thank you, payment received', 'We will send your audit to the email address you gave us. If you do not see it within one business day, write to hello@hallaai.com.')}
</div>`;
  return `<!-- AUDIT PAGES: generated by apps/gateway/scripts/build-audit-pages.ts. Do not edit by hand. -->\n${form2}\n${pay}\n${paid}\n<!-- END AUDIT PAGES -->`;
}
