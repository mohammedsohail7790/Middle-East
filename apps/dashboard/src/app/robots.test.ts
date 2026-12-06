import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";

describe("design previews stay out of search", () => {
  it("are disallowed in robots.txt, and the sitemap stays listed", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rules.disallow).toContain("/design-preview");
    expect(r.sitemap).toMatch(/sitemap\.xml$/);
  });

  it("carry a noindex tag from their own layout", () => {
    const layout = readFileSync(path.resolve(__dirname, "(marketing)/design-preview/layout.tsx"), "utf8");
    expect(layout).toContain("index: false");
  });
});
