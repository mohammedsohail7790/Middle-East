import { createHash } from "crypto";
import lastmodStore from "@/content/page-lastmod.json";
import { expandFaqMarkers } from "@/lib/marketing-faq";
import { extractPageHtml } from "@/lib/marketing-ssr";
import { marketingMetadata } from "@/lib/marketing-metadata";

/**
 * The sitemap's lastmod must change only when a page's content changes. src/content/page-lastmod.json records, for every page, a fingerprint of what the page says
 * (its text, FAQ answers, title and description) and the date that fingerprint first appeared. If the fingerprint still matches, the old date is kept.
 * After editing a page run `npm run lastmod:update` (see marketing-lastmod.test.ts); the test fails while the file is out of date.
 */
export type LastmodStore = Record<string, { hash: string; lastmod: string }>;

const metaText = (id: string): string => {
  const m = marketingMetadata(id, "/");
  const t = m.title && typeof m.title === "object" && "absolute" in m.title ? m.title.absolute : "";
  return `${t}\n${m.description ?? ""}`;
};

/** Fingerprint of one page's content, as search engines see it. */
export function pageFingerprint(bodyHtml: string, pageId: string): string {
  const expanded = expandFaqMarkers(bodyHtml);
  return createHash("sha1").update(extractPageHtml(expanded, pageId)).update(metaText(pageId)).digest("hex").slice(0, 16);
}

/** The lastmod date (YYYY-MM-DD) for a page: the stored date while the fingerprint matches, otherwise `today`. */
export function lastmodFor(bodyHtml: string, pageId: string, store: LastmodStore = lastmodStore as LastmodStore, today = new Date().toISOString().slice(0, 10)): string {
  const known = store[pageId];
  return known && known.hash === pageFingerprint(bodyHtml, pageId) ? known.lastmod : today;
}

/** The store as it should be after the current content: unchanged pages keep their date, changed or new pages get `today`. */
export function refreshStore(bodyHtml: string, pageIds: string[], store: LastmodStore, today: string): LastmodStore {
  const out: LastmodStore = {};
  for (const id of pageIds) {
    const hash = pageFingerprint(bodyHtml, id);
    out[id] = store[id]?.hash === hash ? store[id] : { hash, lastmod: today };
  }
  return out;
}
