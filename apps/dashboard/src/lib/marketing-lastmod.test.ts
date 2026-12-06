import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import store from "@/content/page-lastmod.json";
import { lastmodFor, pageFingerprint, refreshStore, type LastmodStore } from "@/lib/marketing-lastmod";
import { sitemapPages } from "@/lib/marketing-sitemap";

const body = readFileSync(path.resolve(__dirname, "../../public/marketing-body.html"), "utf8");
const ids = sitemapPages(body).map((p) => p.id);
const file = path.resolve(__dirname, "../content/page-lastmod.json");

describe("sitemap lastmod", () => {
  it("is refreshed on request: UPDATE_PAGE_LASTMOD=1 npx vitest run src/lib/marketing-lastmod.test.ts", () => {
    if (process.env.UPDATE_PAGE_LASTMOD === "1") {
      const next = refreshStore(body, ids, store as LastmodStore, new Date().toISOString().slice(0, 10));
      writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
    }
  });
  it("is up to date: every public page's content matches its recorded fingerprint", () => {
    const fresh = JSON.parse(readFileSync(file, "utf8")) as LastmodStore;
    const stale = ids.filter((id) => fresh[id]?.hash !== pageFingerprint(body, id));
    expect(stale, "page content changed: run UPDATE_PAGE_LASTMOD=1 npx vitest run src/lib/marketing-lastmod.test.ts and commit page-lastmod.json").toEqual([]);
  });
  it("keeps the old date while content is unchanged and moves it when content changes", () => {
    const hash = pageFingerprint(body, ids[0]);
    const s: LastmodStore = { [ids[0]]: { hash, lastmod: "2026-01-02" } };
    expect(lastmodFor(body, ids[0], s, "2026-12-07")).toBe("2026-01-02");
    expect(lastmodFor(body, ids[0], { [ids[0]]: { hash: "old", lastmod: "2026-01-02" } }, "2026-12-07")).toBe("2026-12-07");
    expect(refreshStore(body, [ids[0]], s, "2026-12-07")[ids[0]].lastmod).toBe("2026-01-02");
  });
});
