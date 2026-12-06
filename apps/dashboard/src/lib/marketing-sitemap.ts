import { localizedPath, pagePath } from "@/lib/marketing-routes";
import { arabicPageText } from "@/lib/marketing-arabic";
import { extractPageHtml } from "@/lib/marketing-ssr";

/** Pages that must never be listed for search engines: private links, sign-in and the sign-up hand-off. */
const PRIVATE_PAGES = new Set(["audit", "audit-pay", "audit-paid", "consult-signup", "signup", "login"]);

/** Every public marketing page in marketing-body.html that has a web address, as an id and a path, in a stable order. */
export function sitemapPages(bodyHtml: string): { id: string; path: string }[] {
  const ids = [...bodyHtml.matchAll(/<div id="page-([a-z0-9-]+)"/g)].map((m) => m[1]);
  const pages: { id: string; path: string }[] = [];
  for (const id of ids) {
    if (PRIVATE_PAGES.has(id)) continue;
    const path = pagePath(id);
    if (path && !pages.some((p) => p.path === path)) pages.push({ id, path });
  }
  return pages;
}

/** Every public marketing page path, in a stable order. */
export function sitemapPaths(bodyHtml: string): string[] {
  return sitemapPages(bodyHtml).map((p) => p.path);
}

export interface SitemapEntry {
  path: string;
  /** The page id in marketing-body.html, used to look up when its content last changed. */
  pageId: string;
  /** English and Arabic addresses of the same page, when Arabic pages are open to search. */
  languages?: { en: string; ar: string; "x-default": string };
}

/** The sitemap list. With `arabic` on, every page that has Arabic text also gets its /ar address, and the two point at each other (with an x-default). English-only pages (some articles) get none. */
export function sitemapEntries(bodyHtml: string, arabic: boolean): SitemapEntry[] {
  const pages = sitemapPages(bodyHtml);
  if (!arabic) return pages.map(({ id, path }) => ({ path, pageId: id }));
  return pages.flatMap(({ id, path }) => {
    if (!arabicPageText(extractPageHtml(bodyHtml, id)).title) return [{ path, pageId: id }];
    const en = localizedPath(path, "en");
    const ar = localizedPath(path, "ar");
    const languages = { en, ar, "x-default": en };
    return [{ path, pageId: id, languages }, { path: ar, pageId: id, languages }];
  });
}
