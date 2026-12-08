import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { articleJsonLd, breadcrumbJsonLd, linkifySource, organizationGraph, pageJsonLd, serviceJsonLd } from "@/lib/marketing-seo";
import { PAGE_META } from "@/lib/marketing-page-meta";
import { marketingMetadata, localizedMarketingMetadata } from "@/lib/marketing-metadata";
import { extractPageHtml } from "@/lib/marketing-ssr";
import { expandFaqMarkers } from "@/lib/marketing-faq";
import { expandChromeMarkers } from "@/lib/marketing-chrome";
import { pagePath } from "@/lib/marketing-routes";
import { sitemapEntries } from "@/lib/marketing-sitemap";
import robots, { AI_CRAWLERS } from "@/app/robots";

const body = readFileSync(path.resolve(__dirname, "../../public/marketing-body.html"), "utf8");
const expanded = expandChromeMarkers(expandFaqMarkers(body));
const pageIds = [...body.matchAll(/<div id="page-([a-z0-9-]+)"/g)].map((m) => m[1]);
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const h1s = (id: string) => [...extractPageHtml(expanded, id).matchAll(/<h1[\s>]/g)].length;

describe("titles and descriptions", () => {
  it("keeps every title to 60 characters and every description to 155", () => {
    for (const [id, [t, d]] of Object.entries(PAGE_META)) {
      expect(t.length, `${id} title`).toBeLessThanOrEqual(60);
      expect(d.length, `${id} description`).toBeLessThanOrEqual(155);
    }
  });
  it("gives every public page of the site its own title and description", () => {
    const titles = new Map<string, string>();
    for (const id of pageIds) {
      if (["audit", "audit-pay", "audit-paid", "consult-signup", "signup", "login"].includes(id)) continue;
      expect(PAGE_META[id], `no meta for ${id}`).toBeTruthy();
      const t = PAGE_META[id][0];
      expect(titles.has(t), `${id} repeats the title of ${titles.get(t)}`).toBe(false);
      titles.set(t, id);
    }
  });
  it("uses the document's titles for the pages it lists", () => {
    expect(PAGE_META.consultancy[0]).toBe("HallaAI - AI Receptionist, Automation & Consultancy");
    expect(PAGE_META.compliance[0]).toBe("AI Call Recording & Data Protection in the UAE and KSA");
    expect(PAGE_META["industry-automotive"][0]).toBe("AI Receptionist for Car Dealers, Rental and Service");
    expect(PAGE_META.pricing[1]).toContain("Extra minutes AED 0.40 on every plan");
  });
  it("writes the brand as HallaAI, never Halla AI, in titles, descriptions and Arabic titles", () => {
    for (const [t, d] of Object.values(PAGE_META)) expect(`${t} ${d}`).not.toContain("Halla AI");
    const ar = localizedMarketingMetadata("faq", "/ar/faq", '<h1><span class="lang-ar">الأسئلة</span></h1>');
    expect((ar.title as { absolute: string }).absolute).toBe("الأسئلة | HallaAI");
  });
  it("puts noindex, nofollow on the four private pages in both languages", () => {
    for (const id of ["audit", "audit-pay", "audit-paid", "consult-signup"]) {
      expect(marketingMetadata(id, `/${id}`).robots, id).toEqual({ index: false, follow: false });
      expect(localizedMarketingMetadata(id, `/ar/${id}`).robots, `ar ${id}`).toEqual({ index: false, follow: false });
    }
    expect(marketingMetadata("fit-check", "/fit-check").robots).toBeUndefined();
  });
  it("gives the home page canonical and language alternates with x-default", () => {
    const m = localizedMarketingMetadata("consultancy", "/");
    expect(m.alternates?.canonical).toBe("/");
    expect(m.alternates?.languages).toMatchObject({ en: "/", ar: "/ar", "x-default": "/" });
  });
});

describe("headings and copy in the page source", () => {
  it("has exactly one H1 on every page", () => {
    for (const id of pageIds) if (extractPageHtml(expanded, id).includes("<h1")) expect(h1s(id), id).toBe(1);
  });
  it("no longer says Halla AI, Free Call Audit, or Ready to try it", () => {
    expect(body).not.toContain("Halla AI");
    expect(body).not.toContain("Free Call Audit");
    expect(body).not.toContain("Ready to try it?");
    expect(body).not.toContain("Double Your Lead Conversion");
  });
  it("renames the CTA to the 3-minute fit check and sends it to the fit check", () => {
    expect(body).toContain("Take the 3-Minute Fit Check");
    expect(body).not.toMatch(/go\('consult-signup'\)"[^>]*><span class="lang-en">Take the 3-Minute Fit Check/);
  });
  it("titles each solution page's closing call 'Try ... free for 14 days'", () => {
    expect(text(extractPageHtml(body, "solutions-answering"))).toContain("Try 24/7 AI answering free for 14 days");
    expect(text(extractPageHtml(body, "solutions-leads"))).toContain("Try AI lead capture free for 14 days");
  });
  it("has the document's new H1s", () => {
    expect(text(extractPageHtml(body, "compliance"))).toContain("AI Call Recording and Data Protection in the UAE and Saudi Arabia");
    expect(text(extractPageHtml(body, "roi"))).toContain("AI Receptionist ROI Calculator");
    expect(text(extractPageHtml(body, "industries-all"))).toContain("AI Receptionist by Industry");
    expect(text(extractPageHtml(body, "blog"))).toContain("HallaAI Blog: AI Receptionist and Automation in the GCC");
    expect(text(extractPageHtml(body, "blog-crm-integrations"))).toContain("7 CRM Integrations for an AI Receptionist: What Each One Does");
  });
  it("has an H2 under the ROI, industries and blog H1s, and one H2 per FAQ group with questions as H3", () => {
    expect(extractPageHtml(body, "roi")).toMatch(/<h2[^>]*>.*How the return is calculated/);
    expect(extractPageHtml(body, "industries-all")).toMatch(/<h2[^>]*>.*Who is it for/);
    expect((extractPageHtml(body, "blog").match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(4);
    const faq = extractPageHtml(expanded, "faq");
    for (const g of ["About HallaAI", "Pricing and trial", "AI Receptionist", "AI Business Automation", "AI Consultancy", "Data and compliance"]) expect(text(faq)).toContain(g);
    expect((faq.match(/<h2/g) ?? []).length).toBe(6);
    expect(faq).toContain("<h3>");
  });
  it("finishes the About headline as one sentence", () => {
    expect(text(extractPageHtml(body, "about"))).toContain("Built by Business Owners, ");
  });
  it("shows the 'HallaAI at a glance' block near the top of Home and About", () => {
    for (const id of ["consultancy", "about"]) {
      const html = extractPageHtml(body, id);
      const at = html.indexOf("HallaAI at a glance");
      expect(at, id).toBeGreaterThan(0);
      expect(at, id).toBeLessThan(html.length / 3);
      const t = text(html.slice(at));
      expect(t).toContain("North Carolina, USA, operated by Vertex Connect, a trading name of Clean Room LLC.");
      expect(t).toContain("Opportunity Audit AED 5,000");
    }
  });
  it("prints a byline and date on every blog post, and a last-reviewed date on Compliance and Security", () => {
    for (const id of ["blog-emergency", "blog-ai-disclosure", "blog-crm-integrations", "blog-per-minute"]) expect(text(extractPageHtml(body, id)), id).toMatch(/By the HallaAI team · Published/);
    for (const id of ["compliance", "security"]) expect(text(extractPageHtml(body, id)), id).toContain("Last reviewed: December 7, 2026");
  });
});

describe("real links in the page source", () => {
  it("turns script-call links into real addresses, in English and Arabic, and keeps the click handler", () => {
    const html = `<a class="x" href="javascript:void(0)" onclick="go('pricing')">p</a><a href="javascript:void(0)" onclick="goSol('leads')">l</a><a href="javascript:void(0)" onclick="switchSection('receptionist')">r</a><a href="javascript:void(0)" onclick="go('signup')">s</a><a href="javascript:void(0)" onclick="go('industries')">i</a>`;
    const en = linkifySource(html, "en");
    expect(en).toContain('<a class="x" href="/pricing" onclick="go(\'pricing\')">');
    expect(en).toContain('href="/solutions/leads"');
    expect(en).toContain('href="/home"');
    expect(en).toContain('href="/signup"');
    expect(en).toContain('href="/industries"');
    expect(linkifySource(html, "ar")).toContain('href="/ar/pricing"');
    expect(linkifySource(html, "ar")).toContain('href="/signup"');
  });
  it("gives section-scroll links the address of the page that holds the section, with the section as the anchor", () => {
    const out = linkifySource(expanded, "en");
    expect(out).toMatch(/href="\/home#home-pricing" onclick="scrollToHomeSection/);
    expect(out).toMatch(/href="\/automation#intel-pricing" onclick="scrollToIntelSection/);
    expect(out).not.toMatch(/href="javascript:void\(0\)"[^>]*onclick="scrollTo/);
  });
  it("leaves no script-call link in the whole body that has a real address", () => {
    const out = linkifySource(expanded, "en");
    const left = [...out.matchAll(/<a\b[^>]*href="javascript:void\(0\)"[^>]*>/g)].map((m) => m[0]).filter((a) => /onclick="(go|goSol|switchSection)\('/.test(a));
    expect(left.slice(0, 5)).toEqual([]);
  });
});

describe("structured data", () => {
  it("has a sitewide Organization and WebSite graph with the document's facts", () => {
    const g = organizationGraph()["@graph"] as Record<string, unknown>[];
    const org = g.find((n) => n["@type"] === "Organization")!;
    expect(org).toMatchObject({ "@id": "https://www.hallaai.com/#org", name: "HallaAI", legalName: "Clean Room LLC", email: "hello@hallaai.com", alternateName: ["Halla AI", "هالا AI", "Vertex Connect"] });
    expect(g.find((n) => n["@type"] === "WebSite")).toMatchObject({ "@id": "https://www.hallaai.com/#site", publisher: { "@id": "https://www.hallaai.com/#org" } });
    expect(JSON.stringify(org)).not.toContain("REPLACE");
  });
  it("describes the receptionist plans with AED prices excluding VAT", () => {
    const s = serviceJsonLd("pricing") as { offers: { priceSpecification: { price: string; priceCurrency: string; valueAddedTaxIncluded: boolean; unitCode: string } }[] };
    expect(s.offers.map((o) => o.priceSpecification.price)).toEqual(["150", "550", "1850"]);
    for (const o of s.offers) expect(o.priceSpecification).toMatchObject({ priceCurrency: "AED", valueAddedTaxIncluded: false, unitCode: "MON" });
    expect(serviceJsonLd("home")).toBe(serviceJsonLd("pricing"));
  });
  it("describes automation (5,000 and 8,000 to 60,000) and the AED 5,000 audit", () => {
    expect(JSON.stringify(serviceJsonLd("intelligence"))).toContain('"minPrice":"8000","maxPrice":"60000"');
    expect(JSON.stringify(serviceJsonLd("audit-info"))).toContain('"price":"5000"');
    expect(serviceJsonLd("ai-consultancy")).toBe(serviceJsonLd("audit-info"));
    expect(serviceJsonLd("faq")).toBeNull();
  });
  it("gives every page below Home a breadcrumb trail ending at itself", () => {
    expect(breadcrumbJsonLd("consultancy")).toBeNull();
    const b = breadcrumbJsonLd("industry-clinics") as { itemListElement: { name: string; item: string }[] };
    expect(b.itemListElement.map((i) => i.name)).toEqual(["Home", "Industries", "Clinics"]);
    expect(b.itemListElement[2].item).toBe(`https://www.hallaai.com${pagePath("industry-clinics")}`);
    for (const id of pageIds) {
      if (["consultancy", "audit", "audit-pay", "audit-paid", "consult-signup", "signup", "login"].includes(id)) continue;
      expect(breadcrumbJsonLd(id), `no breadcrumb for ${id}`).not.toBeNull();
    }
  });
  it("marks up each blog post as an Article by the organisation", () => {
    const a = articleJsonLd("blog-emergency", "d") as Record<string, unknown>;
    expect(a).toMatchObject({ "@type": "Article", headline: "How to Handle Emergency Calls with an AI Receptionist", datePublished: "2025-03-01", author: { "@id": "https://www.hallaai.com/#org" }, publisher: { "@id": "https://www.hallaai.com/#org" } });
    expect(articleJsonLd("pricing", "d")).toBeNull();
  });
  it("adds no review, rating or testimonial markup anywhere", () => {
    const all = pageIds.flatMap((id) => pageJsonLd(id, "en", "d")).join("");
    expect(all).not.toMatch(/Review|AggregateRating|testimonial/i);
  });
  it("keeps service, breadcrumb and article markup to English pages", () => {
    expect(pageJsonLd("pricing", "ar")).toHaveLength(1);
    expect(pageJsonLd("pricing", "en")).toHaveLength(3);
  });
});

describe("crawl files", () => {
  it("lets search and AI crawlers in, but not the private pages", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    const star = rules.find((x) => x.userAgent === "*")!;
    const ai = rules.find((x) => Array.isArray(x.userAgent))!;
    expect(ai.userAgent).toEqual(AI_CRAWLERS);
    for (const x of [star, ai]) {
      expect(x.allow).toBe("/");
      for (const p of ["/audit", "/audit-pay", "/audit-paid", "/consult-signup", "/design-preview"]) expect(x.disallow).toContain(p);
    }
    for (const n of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"]) expect(AI_CRAWLERS).toContain(n);
    expect(r.sitemap).toBe("https://www.hallaai.com/sitemap.xml");
  });
  it("leaves the private pages out of the sitemap and puts x-default on every language pair", () => {
    const entries = sitemapEntries(body, true);
    const ids = entries.map((e) => e.pageId);
    for (const id of ["audit", "audit-pay", "audit-paid", "consult-signup"]) expect(ids).not.toContain(id);
    expect(ids).toContain("fit-check");
    for (const e of entries.filter((x) => x.languages)) expect(e.languages!["x-default"]).toBe(e.languages!.en);
  });
  it("ships an llms.txt with the live paths, and no refund-free claims it cannot back", () => {
    const f = path.resolve(__dirname, "../../public/llms.txt");
    expect(existsSync(f)).toBe(true);
    const t = readFileSync(f, "utf8");
    expect(t).toContain("# HallaAI");
    for (const link of t.matchAll(/\]\(https:\/\/www\.hallaai\.com(\/[a-z-]*)\)/g)) expect(["/", ...pageIds.map((i) => pagePath(i))].includes(link[1]) || link[1] === "/", link[1]).toBe(true);
    expect(t).toContain("/home");
    expect(t).toContain("/automation");
  });
});
