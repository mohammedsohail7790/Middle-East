import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ_MASTER, LEGAL_REVIEWED, expandFaqMarkers, faqEntriesForPage, faqJsonLd } from "@/lib/marketing-faq";
import { extractPageHtml } from "@/lib/marketing-ssr";

const raw = readFileSync(path.resolve(__dirname, "../../public/marketing-body.html"), "utf8");
const expanded = expandFaqMarkers(raw);
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const PAGE_IDS: Record<string, string[]> = {
  consultancy: ["B1", "B2", "B4", "B5"],
  home: ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "R1", "R2", "R3", "R4", "R5", "R6", "R7"],
  pricing: ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "R1", "R2", "R3", "R4", "R5", "R6", "R7"],
  intelligence: ["A1", "A2", "A3", "A4", "A5", "A6", "A7"],
  "ai-consultancy": ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "P6"],
  compliance: ["D1", "D2", "D3", "D4", "D5"],
  security: ["D1", "D2", "D3", "D4", "D5"],
  "industry-clinics": ["I1", "I2"],
  "industry-legal": ["I3", "I4"],
  "industry-insurance": ["I5", "I6"],
  "industry-realtors": ["I7", "I8"],
  "industry-education": ["I9", "I10"],
  "industry-hospitality": ["I11", "I12"],
  "industry-automotive": ["I13", "I14"],
};

describe("FAQ master copy", () => {
  it("has all 56 questions in both languages, each with an answer", () => {
    expect(FAQ_MASTER).toHaveLength(56);
    for (const e of FAQ_MASTER) for (const l of ["en", "ar"] as const) expect(e[l].q && e[l].a, `${e.id} ${l}`).toBeTruthy();
  });

  it("states every price in AED (dirhams in Arabic), never in dollars", () => {
    for (const e of FAQ_MASTER) {
      expect(e.en.a + e.en.q, e.id).not.toMatch(/\$|\bUSD\b/);
      expect(e.ar.a + e.ar.q, e.id).not.toMatch(/\$|\bUSD\b/);
    }
    const all = FAQ_MASTER.map((e) => e.en.a).join(" ");
    expect(all).toContain("AED 550");
    expect(all).toContain("AED 1,850");
    expect(all).toContain("AED 0.40");
  });

  it("does not carry the superseded answers", () => {
    const all = FAQ_MASTER.map((e) => e.en.a + e.ar.a).join(" ");
    expect(all).not.toMatch(/7 days' notice|indemnity/i);
  });
});

describe("FAQ markers on the pages", () => {
  for (const [page, ids] of Object.entries(PAGE_IDS)) {
    it(`${page} shows exactly ${ids.join(",")}`, () => {
      expect(faqEntriesForPage(raw, page).map((e) => e.id)).toEqual(ids);
    });
  }

  it("shows the whole of groups B, P, R, A, C and D on /faq, and the audit page shows the consultancy set", () => {
    const ids = faqEntriesForPage(raw, "faq").map((e) => e.id);
    for (const id of ["B1", "P8", "R7", "A7", "C8", "D5"]) expect(ids).toContain(id);
    expect(faqEntriesForPage(raw, "audit-info").map((e) => e.id)).toEqual(PAGE_IDS["ai-consultancy"]);
  });

  it("leaves no unexpanded marker behind and keeps the old site-wide markup out of the source", () => {
    expect(expanded).not.toContain("<!--faq:");
    expect(raw).not.toContain('"@type": "FAQPage"');
  });

  it("publishes D1 to D5 (founder approved on 7 Dec 2026) on /faq and on the compliance and security pages", () => {
    expect(LEGAL_REVIEWED).toBe(true);
    expect(faqEntriesForPage(raw, "faq").filter((e) => e.group === "D")).toHaveLength(5);
    expect(expanded).toContain('data-faq="D1"');
  });
});

describe("FAQPage markup matches what the page shows", () => {
  for (const lang of ["en", "ar"] as const) {
    for (const page of [...Object.keys(PAGE_IDS), "faq", "audit-info"]) {
      it(`${page} (${lang}): markup text equals the visible ${lang} text, question by question`, () => {
        const entries = faqEntriesForPage(raw, page);
        const ld = JSON.parse(faqJsonLd(entries, lang)!);
        const block = extractPageHtml(expanded, page);
        const visible = [...block.matchAll(/<div class="cx-faq" data-faq="[A-Z]\d+"><h3><span class="lang-en">(.*?)<\/span><span class="lang-ar">(.*?)<\/span><\/h3><p><span class="lang-en">(.*?)<\/span><span class="lang-ar">(.*?)<\/span><\/p><\/div>/g)].map((m) =>
          lang === "en" ? { q: decode(m[1]), a: decode(m[3]) } : { q: decode(m[2]), a: decode(m[4]) },
        );
        expect(visible.length).toBe(entries.length);
        expect(ld["@type"]).toBe("FAQPage");
        expect(ld.mainEntity.map((x: { name: string; acceptedAnswer: { text: string } }) => ({ q: x.name, a: x.acceptedAnswer.text }))).toEqual(visible);
      });
    }
  }

  it("gives pages with no FAQ no markup, and escapes anything that could close the script tag", () => {
    expect(faqJsonLd(faqEntriesForPage(raw, "pricing").slice(0, 0), "en")).toBeNull();
    expect(faqJsonLd(faqEntriesForPage(raw, "blog"), "en")).toBeNull();
    const evil = [{ id: "X1", group: "X", en: { q: "</script>", a: "a" }, ar: { q: "q", a: "a" } }];
    expect(faqJsonLd(evil, "en")).not.toContain("</script>");
  });
});

describe("Arabic pages and search (founder approved on 7 Dec 2026)", () => {
  it("are open to search engines by default, and can be hidden again with ARABIC_PAGES_INDEXABLE=0", async () => {
    const { arabicPagesIndexable } = await import("@/lib/marketing-arabic");
    expect(arabicPagesIndexable({} as NodeJS.ProcessEnv)).toBe(true);
    expect(arabicPagesIndexable({ ARABIC_PAGES_INDEXABLE: "1" } as unknown as NodeJS.ProcessEnv)).toBe(true);
    expect(arabicPagesIndexable({ ARABIC_PAGES_INDEXABLE: "0" } as unknown as NodeJS.ProcessEnv)).toBe(false);
  });
});
