import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { readFileSync } from "fs";
import { join } from "path";
import MarketingSPA from "@/components/marketing/MarketingSPA";
import { isKnownMarketingPath, plainAppPath, resolveMarketingPage, splitLocale } from "@/lib/marketing-routes";
import { localizedMarketingMetadata } from "@/lib/marketing-metadata";
import { PAGE_META } from "@/lib/marketing-page-meta";
import { extractPageHtml } from "@/lib/marketing-ssr";
import { expandFaqMarkers, faqEntriesForPage, faqJsonLd } from "@/lib/marketing-faq";
import { expandChromeMarkers } from "@/lib/marketing-chrome";
import { linkifySource, pageJsonLd } from "@/lib/marketing-seo";

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const path = slug?.length ? `/${slug.join("/")}` : "/";
  const pageId = resolveMarketingPage(path);
  // An Arabic address takes its title and description from the page's own Arabic text.
  const pageHtml = splitLocale(path).lang === "ar" ? extractPageHtml(getMarketingBodyHtml(), pageId) : "";
  return localizedMarketingMetadata(pageId, path, pageHtml);
}

function getMarketingBodyHtml(): string {
  try {
    const filePath = join(process.cwd(), "public", "marketing-body.html");
    const html = readFileSync(filePath, "utf8");
    const bodyStart = html.indexOf("<body");
    const bodyContentStart = html.indexOf(">", bodyStart) + 1;
    const bodyEnd = html.lastIndexOf("</body>");
    if (bodyStart === -1 || bodyEnd === -1) return "<p>Marketing site loading…</p>";
    return html.slice(bodyContentStart, bodyEnd);
  } catch {
    return "<p>Marketing site loading…</p>";
  }
}

const descriptionFor = (pageId: string): string => PAGE_META[pageId]?.[1] ?? "";

/** Catch-all for marketing SPA routes (/pricing, /faq, /industries/…, etc.). */
export default async function MarketingCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const path = slug?.length ? `/${slug.join("/")}` : "/";
  const plain = plainAppPath(path);
  if (plain) redirect(plain);
  const bodyHtml = getMarketingBodyHtml();
  const pageIds = new Set(Array.from(bodyHtml.matchAll(/<div id="page-([\w-]+)"/g), (m) => m[1]));
  if (!isKnownMarketingPath(path, pageIds)) notFound();
  const pageId = resolveMarketingPage(path);
  const { lang, explicit } = splitLocale(path);
  // FAQPage data for exactly the questions this page shows, in the page's language (English unless the address is /ar/...).
  const faqLd = faqJsonLd(faqEntriesForPage(bodyHtml, pageId), lang);
  const expanded = linkifySource(expandChromeMarkers(expandFaqMarkers(bodyHtml)), lang);
  return (
    <>
      {pageJsonLd(pageId, lang, descriptionFor(pageId)).map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLd }} />}
      <MarketingSPA bodyHtml={expanded} initialPage={pageId} initialLang={explicit ? lang : undefined} ssrHtml={extractPageHtml(expanded, pageId)} />
    </>
  );
}
