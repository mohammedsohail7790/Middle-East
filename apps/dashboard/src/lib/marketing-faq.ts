import faqMaster from "@/content/faq-master.json";
import { extractPageHtml } from "@/lib/marketing-ssr";
import type { MarketingLang } from "@/lib/marketing-routes";

/**
 * The FAQ master copy (HallaAI FAQ master copy, EN + AR, December 2026) is the one source for every FAQ on the site.
 * marketing-body.html only says which questions a page shows, with a marker such as <!--faq:B1,B2,P6--> (a letter and * means a whole group, for example P*).
 * The visible answers and the FAQPage markup that search engines and AI crawlers read are both built from this file,
 * so they cannot disagree. Prices in the answers are written in AED, not converted by a script in the browser.
 */
export type FaqEntry = { id: string; group: string; en: { q: string; a: string }; ar: { q: string; a: string } };

export const FAQ_MASTER = faqMaster as FaqEntry[];

/** D1 to D5 (data, security, AI disclosure, recording, data-protection law) were flagged for legal review. The founder approved publishing them on 7 Dec 2026; set to false to hold them back again. */
export const LEGAL_REVIEWED = true;
const LEGAL_GROUP = "D";

export const escapeHtml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The entries a marker names, in the order named. Entries on hold for legal review are left out. */
export function entriesFor(spec: string): FaqEntry[] {
  const out: FaqEntry[] = [];
  for (const token of spec.split(",").filter(Boolean)) {
    const found = token.endsWith("*") ? FAQ_MASTER.filter((e) => e.group === token[0]) : FAQ_MASTER.filter((e) => e.id === token);
    if (!found.length) throw new Error(`FAQ marker names an unknown entry: ${token}`);
    for (const e of found) if (!out.includes(e)) out.push(e);
  }
  return LEGAL_REVIEWED ? out : out.filter((e) => e.group !== LEGAL_GROUP);
}

function renderBlock(spec: string, dark: boolean): string {
  const entries = entriesFor(spec);
  const both = (en: string, ar: string) => `<span class="lang-en">${escapeHtml(en)}</span><span class="lang-ar">${escapeHtml(ar)}</span>`;
  const items = entries
    .map((e) => `<div class="cx-faq" data-faq="${e.id}"><h3>${both(e.en.q, e.ar.q)}</h3><p>${both(e.en.a, e.ar.a)}</p></div>`)
    .join("");
  return `<div class="cx-faqs${dark ? " cx-faqs-dark" : ""}">${items}</div>`;
}

/** Replaces every FAQ marker in the page body with its visible questions and answers. Adding |dark before the closing arrows (for example <!--faq:P*|dark-->) uses the dark-section look. */
export function expandFaqMarkers(bodyHtml: string): string {
  return bodyHtml.replace(/<!--faq:([A-Za-z0-9*,]+?)(?:\|dark)?-->/g, (m, spec: string) => renderBlock(spec, m.includes("|dark")));
}

/** The questions one page shows (empty when it has none), taken from the markers in that page's block of the unexpanded body. */
export function faqEntriesForPage(rawBodyHtml: string, pageId: string): FaqEntry[] {
  const block = extractPageHtml(rawBodyHtml, pageId);
  const out: FaqEntry[] = [];
  for (const m of block.matchAll(/<!--faq:([A-Za-z0-9*,]+?)(?:\|dark)?-->/g)) for (const e of entriesFor(m[1])) if (!out.includes(e)) out.push(e);
  return out;
}

/** FAQPage structured data for the questions visible on a page, in the page's language. The text is exactly the visible text. Null when the page has no FAQ. */
export function faqJsonLd(entries: FaqEntry[], lang: MarketingLang): string | null {
  if (!entries.length) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: entries.map((e) => ({ "@type": "Question", name: e[lang].q, acceptedAnswer: { "@type": "Answer", text: e[lang].a } })),
  };
  // "<" is escaped so answer text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
