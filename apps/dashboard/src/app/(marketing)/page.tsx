import type { Metadata } from "next";
import { readFileSync } from "fs";
import { join } from "path";
import { localizedMarketingMetadata } from "@/lib/marketing-metadata";
import MarketingSPA from "@/components/marketing/MarketingSPA";
import { extractPageHtml } from "@/lib/marketing-ssr";
import { expandFaqMarkers, faqEntriesForPage, faqJsonLd } from "@/lib/marketing-faq";
import { expandChromeMarkers } from "@/lib/marketing-chrome";
import { linkifySource, pageJsonLd } from "@/lib/marketing-seo";

export const metadata: Metadata = localizedMarketingMetadata("consultancy", "/");

function getMarketingBodyHtml(): string {
  try {
    const filePath = join(process.cwd(), "public", "marketing-body.html");
    const html = readFileSync(filePath, "utf8");
    // Extract content between <body> and </body>
    const bodyStart = html.indexOf("<body");
    const bodyContentStart = html.indexOf(">", bodyStart) + 1;
    const bodyEnd = html.lastIndexOf("</body>");
    if (bodyStart === -1 || bodyEnd === -1) return "<p>Marketing site loading…</p>";
    return html.slice(bodyContentStart, bodyEnd);
  } catch {
    return "<p>Marketing site loading…</p>";
  }
}

export default function HomePage() {
  const bodyHtml = getMarketingBodyHtml();
  const faqLd = faqJsonLd(faqEntriesForPage(bodyHtml, "consultancy"), "en");
  const expanded = linkifySource(expandChromeMarkers(expandFaqMarkers(bodyHtml)), "en");
  return (
    <>
      {pageJsonLd("consultancy", "en").map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLd }} />}
      <MarketingSPA bodyHtml={expanded} initialPage="consultancy" ssrHtml={extractPageHtml(expanded, "consultancy")} />
    </>
  );
}
