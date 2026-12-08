import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { expandChromeMarkers, renderFooter } from "@/lib/marketing-chrome";
import { FOOTER_COMPANY, FOOTER_SECTIONS } from "@/lib/marketing-chrome-data";
import { linkifySource } from "@/lib/marketing-seo";

const body = readFileSync(join(process.cwd(), "public", "marketing-body.html"), "utf8");
const pageIds = new Set([...body.matchAll(/id="page-([a-z0-9-]+)"/g)].map((m) => m[1]));
const allLinks = [...Object.values(FOOTER_SECTIONS).flat(), FOOTER_COMPANY].flatMap((c) => c.links);

describe("footer chrome", () => {
  it("the body holds one footer marker and no hand-written footer", () => {
    expect(body.match(/<!--chrome:footer-->/g)).toHaveLength(1);
    expect(body).not.toContain("<footer");
  });
  it("expands to one footer with the three section groups, the CTA and the legal strip", () => {
    const html = expandChromeMarkers(body);
    expect(html.match(/<footer>/g)).toHaveLength(1);
    for (const s of Object.keys(FOOTER_SECTIONS)) expect(html).toContain(`data-section="${s}"`);
    expect(html).toContain('id="footerPrimaryCta"');
    expect(html).toContain("Clean Room LLC");
    expect(html).toContain("Data location:");
  });
  it("every link has English and Arabic text", () => {
    for (const l of allLinks) {
      expect(l.en, l.onclick).toBeTruthy();
      expect(l.ar, l.en).toBeTruthy();
    }
  });
  it("every in-page link points at a page that exists", () => {
    for (const l of allLinks) {
      const m = l.onclick?.match(/^go\('([a-z0-9-]+)'\)$/);
      if (m) expect(pageIds.has(m[1]), l.onclick).toBe(true);
    }
  });
  it("crawlers get a real href for the in-page links", () => {
    const html = linkifySource(renderFooter(), "en");
    expect(html).toMatch(/href="\/pricing"/);
    expect(html).toMatch(/href="\/contact"/);
  });
  it("uses the HallaAI spelling", () => {
    expect(renderFooter()).not.toMatch(/Halla AI/);
  });
  it("the header and mobile menu have no language span nested inside another", () => {
    const nav = body.slice(body.indexOf("<nav"), body.indexOf("<!--chrome:footer-->"));
    expect(nav).not.toMatch(/<span class="lang-(en|ar)"><span class="lang-/);
  });
});
