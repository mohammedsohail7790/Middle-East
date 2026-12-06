import type { Metadata } from "next";
import { localizedPath, splitLocale } from "@/lib/marketing-routes";
import { arabicPageText, arabicPagesIndexable, languageAlternates } from "@/lib/marketing-arabic";

import { PAGE_META, PRIVATE_IDS } from "@/lib/marketing-page-meta";

const DEFAULT_TITLE = "HallaAI - AI Receptionist, Automation & Consultancy";
const DEFAULT_DESCRIPTION = PAGE_META.consultancy[1];

/** Metadata for a marketing route. `path` is the public path (for example "/en"); `pageId` is what resolveMarketingPage chose for it. */
function baseMarketingMetadata(pageId: string, path: string): Metadata {
  if (PRIVATE_IDS.has(pageId)) {
    // Private pages (audit questionnaire, payment, confirmation, consultation sign-up): never in search results.
    const title = pageId === "consult-signup" ? "Book a Diagnostic Call - HallaAI Consultancy" : "Opportunity Audit - HallaAI Consultancy";
    return { title: { absolute: title }, robots: { index: false, follow: false } };
  }
  const meta = PAGE_META[pageId];
  if (meta) {
    const [title, description] = meta;
    return { title: { absolute: title }, description, alternates: { canonical: path.replace(/\/$/, "") || "/" }, openGraph: { title, description, type: "website", url: path } };
  }
  return { title: { absolute: DEFAULT_TITLE }, description: DEFAULT_DESCRIPTION };
}

/** Link-preview images (1200x630) for WhatsApp, LinkedIn and X. Made by scripts/make-share-images.mjs. */
const SHARE_IMAGE_RECEPTIONIST = { url: "/og-halla-receptionist.png", width: 1200, height: 630, alt: "HallaAI receptionist: every call and WhatsApp message answered, in Arabic and English" };
const SHARE_IMAGE_CONSULTANCY = { url: "/og-halla-consultancy.png", width: 1200, height: 630, alt: "HallaAI consultancy: custom software and AI automation, fixed price and timeline" };
/** Pages about the consultancy and automation offers use the consultancy card; the rest use the receptionist card. */
const CONSULTANCY_PAGE_IDS = new Set(["consultancy", "ai-consultancy", "intelligence", "svc-operations", "consult-signup", "fit-check", "audit-info"]);

function withShareImage(pageId: string, m: Metadata): Metadata {
  // Private pages that open from an emailed link are not shared or indexed, so they get no preview.
  if (m.robots && typeof m.robots === "object" && "index" in m.robots && m.robots.index === false) return m;
  const image = CONSULTANCY_PAGE_IDS.has(pageId) ? SHARE_IMAGE_CONSULTANCY : SHARE_IMAGE_RECEPTIONIST;
  return {
    ...m,
    openGraph: { type: "website", ...m.openGraph, images: [image] },
    twitter: { card: "summary_large_image", ...m.twitter, images: [image.url] },
  };
}

/** Metadata for a marketing route. `path` is the public path (for example "/en"); `pageId` is what resolveMarketingPage chose for it. */
export function marketingMetadata(pageId: string, path: string): Metadata {
  return withShareImage(pageId, baseMarketingMetadata(pageId, path));
}

/** The search/tab title for a page, when one is set for it. */
export function pageTitle(pageId: string): string | null {
  const t = marketingMetadata(pageId, "/").title;
  if (t && typeof t === "object" && "absolute" in t && typeof t.absolute === "string") return t.absolute;
  return null;
}

/**
 * Metadata for a marketing address including its language. `rawPath` is the address as visited ("/solutions", "/ar/solutions", "/en/solutions");
 * `pageHtml` is that page's HTML from marketing-body.html, used to read the Arabic headline for Arabic pages.
 */
export function localizedMarketingMetadata(pageId: string, rawPath: string, pageHtml = "", indexable = arabicPagesIndexable()): Metadata {
  const { lang, path } = splitLocale(rawPath);
  const base = marketingMetadata(pageId, path);
  if (PRIVATE_IDS.has(pageId)) return base;
  const canonical = localizedPath(path, lang === "ar" ? "ar" : "en");
  const languages = indexable ? languageAlternates(path) : undefined;
  if (lang === "en") {
    return { ...base, alternates: { ...base.alternates, canonical, ...(languages ? { languages } : {}) } };
  }
  const arabic = arabicPageText(pageHtml);
  // An Arabic address for a page that has no Arabic text (some articles) shows the English page: keep it out of search and point at the English one.
  if (!arabic.title && pageHtml) {
    return { ...base, alternates: { ...base.alternates, canonical: localizedPath(path, "en") }, robots: { index: false, follow: true } };
  }
  const title = arabic.title ? `${arabic.title} | HallaAI` : undefined;
  const description = arabic.description ?? undefined;
  return {
    ...base,
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    alternates: { ...base.alternates, canonical, ...(languages ? { languages } : {}) },
    openGraph: { ...base.openGraph, locale: "ar_AR", url: canonical, ...(title ? { title } : {}), ...(description ? { description } : {}) },
    robots: indexable ? base.robots : { index: false, follow: true },
  };
}
