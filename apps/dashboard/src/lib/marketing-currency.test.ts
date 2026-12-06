import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractPageHtml } from "@/lib/marketing-ssr";

const body = readFileSync(path.resolve(__dirname, "../../public/marketing-body.html"), "utf8");
const noScripts = body.replace(/<script\b[\s\S]*?<\/script>/g, "");
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("prices in the page source (what search engines and AI crawlers read)", () => {
  it("has no dollar figure anywhere outside scripts, so the raw HTML never disagrees with the AED a visitor sees", () => {
    expect(noScripts.match(/\$\s?\d|\d\$/g)).toBeNull();
  });

  it("writes every price as a span holding its AED text, with the AED value and a USD reference as data", () => {
    const spans = [...body.matchAll(/<span class="px" data-aed="([\d.]+)" data-usd="([\d.]+)">([^<]*)<\/span>/g)];
    expect(spans.length).toBeGreaterThan(100);
    for (const [, aed, usd, shown] of spans) {
      const n = Number(aed).toLocaleString("en-US", { minimumFractionDigits: Number(aed) % 1 ? 2 : 0, maximumFractionDigits: 2 });
      expect(Number(usd)).not.toBeNaN();
      expect([`AED ${n}`, `${n} د.إ`]).toContain(shown);
    }
  });

  it("shows the founder-confirmed plan prices and one extra-minute rate on the pricing page", () => {
    const t = text(extractPageHtml(body, "pricing"));
    for (const s of ["AED 150", "AED 550", "AED 1,850", "250 min · AED 0.40/min extra", "750 min · AED 0.40/min extra", "4,000 min · AED 0.40/min extra"]) expect(t).toContain(s);
    expect(t).not.toMatch(/AED 0\.75|AED 0\.55|0\.20|0\.15/);
  });

  it("agrees with the FAQ on the same page (Professional AED 550, extra minutes AED 0.40)", () => {
    const t = text(extractPageHtml(body, "pricing"));
    expect(t).toContain("AED 550");
    expect(t).toContain("AED 0.40");
  });

  it("keeps the comparison tables consistent with Professional AED 550 + AED 0.40 per extra minute", () => {
    const t = text(extractPageHtml(body, "vs-ruby"));
    expect(t).toContain("AED 650 (AED 550 + 250×AED 0.40)");
    expect(t).toContain("AED 1,050 (AED 550 + 1250×AED 0.40)");
    expect(t).toContain("AED 2,650 (AED 1,850 + 2000×AED 0.40)");
  });

  it("starts the calculators from AED figures that the scripts reproduce", () => {
    expect(body).toMatch(/id="r-monthly" data-live-price>AED 10,800</);
    expect(body).toMatch(/id="ruby-calliq-cost" data-live-price="">AED 1,050</);
    expect(body).toContain("var PLAN={AED:{base:550,over:0.40}");
  });

  it("says Ruby costs 2-3x more, which the comparison table supports (founder decision, 7 Dec 2026)", () => {
    const t = text(extractPageHtml(body, "vs-ruby"));
    expect(t).toContain("Significantly more expensive (2-3x higher)");
    expect(t).toContain("willing to pay 2–3x more for it");
    expect(t).not.toMatch(/3[-–]5x|3 إلى 5 أضعاف/);
  });
});
