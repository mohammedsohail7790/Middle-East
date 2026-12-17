import { localizedPath, pagePath, type MarketingLang } from "@/lib/marketing-routes";

/**
 * Structured data for the marketing pages (HallaAI SEO and AI-bot setup, December 2026), and real links for the page HTML.
 * The text in the markup matches the visible page text. No Review, AggregateRating or testimonial markup: the site has no reviews.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_MARKETING_URL || "https://www.hallaai.com").replace(/\/$/, "");
const ORG_ID = `${SITE_URL}/#org`;
const GCC = ["AE", "SA", "QA", "KW", "OM", "BH"];

/** JSON for a script tag. "<" is escaped so no text can close the tag. */
export const ldScript = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

/** Organization and WebSite, on every page. The founder and LinkedIn fields are left out until the founder supplies them. */
export function organizationGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "HallaAI",
        alternateName: ["Halla AI", "هالا AI", "Vertex Connect"],
        legalName: "Clean Room LLC",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/logo-halla-light.png`,
        email: "hello@hallaai.com",
        foundingDate: "2025",
        address: { "@type": "PostalAddress", addressRegion: "NC", addressCountry: "US" },
        areaServed: GCC,
        knowsLanguage: ["en", "ar"],
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: `${SITE_URL}/`, name: "HallaAI", inLanguage: ["en", "ar"], publisher: { "@id": ORG_ID } },
    ],
  };
}

const offer = (name: string, price: string) => ({
  "@type": "Offer",
  name,
  priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "AED", unitCode: "MON", valueAddedTaxIncluded: false },
});

const flatOffer = (name: string, spec: Record<string, unknown>) => ({
  "@type": "Offer",
  name,
  priceSpecification: { "@type": "PriceSpecification", ...spec, priceCurrency: "AED", valueAddedTaxIncluded: false },
});

const RECEPTIONIST_SERVICE = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "HallaAI AI Receptionist",
  serviceType: "AI receptionist for voice calls and WhatsApp",
  description: "A 24/7 AI receptionist that answers calls and WhatsApp messages in Arabic and English, books appointments and emails call summaries. 14-day free trial, no credit card.",
  provider: { "@id": ORG_ID },
  areaServed: GCC,
  availableLanguage: ["English", "Arabic", "Urdu", "French", "Mandarin Chinese", "Russian", "Persian"],
  offers: [
    offer("Essential: 250 minutes per month", "150"),
    offer("Professional: 750 minutes per month", "550"),
    offer("Enterprise: 4,000 minutes per month", "1850"),
  ],
};

const AUTOMATION_SERVICE = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "HallaAI AI Business Automation",
  serviceType: "Business workflow automation",
  description: "Automations built around one job in your business and connected to your CRM, calendar and invoicing tools. The client owns the workflow after delivery.",
  provider: { "@id": ORG_ID },
  areaServed: GCC,
  offers: [
    flatOffer("Ready-made automation, about 80% ready and 20% customised, delivered in about 10 days", { price: "5000" }),
    flatOffer("Custom automation build, delivered in 2 to 6 weeks", { minPrice: "8000", maxPrice: "60000" }),
  ],
};

const CONSULTANCY_SERVICE = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "HallaAI AI Consultancy: Opportunity Audit",
  serviceType: "AI consultancy and operations audit",
  description: "A fixed-price audit of how a business runs today, delivered within 1 week, with a prioritised roadmap, payoff estimates and a fixed build price for every opportunity. The audit fee is credited toward a consultancy build.",
  provider: { "@id": ORG_ID },
  areaServed: GCC,
  offers: flatOffer("Opportunity Audit", { price: "5000" }),
};

/** Country-page variant of the receptionist Service: same offers, areaServed narrowed to the one country the page targets. */
const countryReceptionistService = (country: string) => ({ ...RECEPTIONIST_SERVICE, areaServed: [country] });

/** Service and Offer markup per page: receptionist (and pricing), automation, consultancy (and the audit page). It does not create rich results; it makes the offers machine-readable. */
const SERVICE_BY_PAGE: Record<string, object> = {
  home: RECEPTIONIST_SERVICE,
  pricing: RECEPTIONIST_SERVICE,
  intelligence: AUTOMATION_SERVICE,
  "ai-consultancy": CONSULTANCY_SERVICE,
  "audit-info": CONSULTANCY_SERVICE,
  uae: countryReceptionistService("AE"),
  "saudi-arabia": countryReceptionistService("SA"),
};

export function serviceJsonLd(pageId: string): object | null {
  return SERVICE_BY_PAGE[pageId] ?? null;
}

/** Visible names used in breadcrumbs. */
const CRUMB_NAME: Record<string, string> = {
  home: "AI Receptionist", pricing: "Pricing", "how-it-works": "How it works", features: "Features", integrations: "Integrations", compliance: "Compliance", security: "Security",
  faq: "FAQ", intelligence: "AI Automation", "ai-consultancy": "AI Consultancy", "audit-info": "Opportunity Audit", "fit-check": "Fit Check", about: "About", contact: "Contact",
  "industries-all": "Industries", solutions: "Solutions", blog: "Blog", roi: "ROI Calculator", privacy: "Privacy Policy", terms: "Terms of Use", forwarding: "Call forwarding",
  "ai-vs-human": "AI vs Human Receptionist", "vs-smith": "HallaAI vs Smith.ai", "vs-ruby": "HallaAI vs Ruby", "svc-operations": "AI Business Automation",
  "compare-gcc": "GCC AI Receptionist Comparison", "case-study-medluxe": "Medluxe Travel Case Study", uae: "UAE", "saudi-arabia": "Saudi Arabia",
  "industry-clinics": "Clinics", "industry-legal": "Legal", "industry-insurance": "Insurance", "industry-realtors": "Real estate", "industry-education": "Education",
  "industry-hospitality": "Hospitality", "industry-automotive": "Automotive", "industry-hvac": "Facilities and AC maintenance",
  "solutions-answering": "24/7 AI answering service", "solutions-scheduling": "AI appointment scheduling", "solutions-messages": "AI message taking", "solutions-routing": "AI call routing",
  "solutions-multilingual": "Multilingual AI answering", "solutions-afterhours": "After-hours call handling", "solutions-screening": "Call screening and spam blocking", "solutions-leads": "AI lead capture",
  "blog-emergency": "Emergency calls", "blog-ai-disclosure": "AI disclosure and call recording", "blog-crm-integrations": "CRM integrations", "blog-per-minute": "Per-minute pricing",
};

/** The page above this one in the breadcrumb trail, if it is not Home. */
function parentOf(pageId: string): string | null {
  if (pageId.startsWith("industry-")) return "industries-all";
  if (pageId.startsWith("solutions-")) return "solutions";
  if (pageId.startsWith("blog-")) return "blog";
  return null;
}

/** BreadcrumbList for every page below the home page (null for the home page and for pages with no name). */
export function breadcrumbJsonLd(pageId: string): object | null {
  if (pageId === "consultancy" || !CRUMB_NAME[pageId]) return null;
  const trail = ["consultancy", ...(parentOf(pageId) ? [parentOf(pageId) as string] : []), pageId];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((id, i) => {
      const path = pagePath(id) ?? "/";
      return { "@type": "ListItem", position: i + 1, name: id === "consultancy" ? "Home" : CRUMB_NAME[id], item: `${SITE_URL}${path === "/" ? "/" : path}` };
    }),
  };
}

/** Blog posts: headline, dates and byline. The byline and date are also printed on the page. */
export const BLOG_POSTS: Record<string, { headline: string; published: string; modified: string }> = {
  "blog-emergency": { headline: "How to Handle Emergency Calls with an AI Receptionist", published: "2025-03-01", modified: "2025-03-01" },
  "blog-ai-disclosure": { headline: "AI Disclosure and Call Recording: What to Tell Callers", published: "2026-10", modified: "2026-10" },
  "blog-crm-integrations": { headline: "7 CRM Integrations for an AI Receptionist: What Each One Does", published: "2025-02-20", modified: "2026-12-07" },
  "blog-per-minute": { headline: "Per-Minute vs Per-Call Pricing for AI Receptionists", published: "2025-01-25", modified: "2026-12-07" },
  // Not a blog post, but reuses this plumbing to get an Article block with dateModified, as the GCC comparison page's own spec asks for.
  "compare-gcc": { headline: "AI Receptionist in the UAE & Saudi: How HallaAI Compares", published: "2026-12-17", modified: "2026-12-17" },
  "case-study-medluxe": { headline: "Medluxe Travel Case Study: AI Business Automation", published: "2026-12-17", modified: "2026-12-17" },
};

export function articleJsonLd(pageId: string, description: string): object | null {
  const post = BLOG_POSTS[pageId];
  if (!post) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.headline,
    description,
    datePublished: post.published,
    dateModified: post.modified,
    mainEntityOfPage: `${SITE_URL}${pagePath(pageId)}`,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

/** Every JSON-LD block a page carries besides its FAQ: the sitewide graph first, then (English pages only) breadcrumbs, service and article. */
export function pageJsonLd(pageId: string, lang: MarketingLang, description = ""): string[] {
  const blocks: object[] = [organizationGraph()];
  if (lang === "en") {
    for (const b of [breadcrumbJsonLd(pageId), serviceJsonLd(pageId), articleJsonLd(pageId, description)]) if (b) blocks.push(b);
  }
  return blocks.map(ldScript);
}

/**
 * Menu and button links are written as script calls (href="javascript:void(0)" onclick="go('pricing')"), which a crawler reading the raw HTML cannot follow.
 * Give each its real web address in the HTML the server sends. The onclick stays; a plain click is still handled by the page script, so there is no reload.
 */
export function linkifySource(html: string, lang: MarketingLang = "en"): string {
  // Which page holds a section id, for the "scroll to section" links.
  const pageOfSection = (id: string): string | null => {
    const at = html.indexOf(`id="${id}"`);
    if (at === -1) return null;
    const pages = [...html.slice(0, at).matchAll(/<div id="page-([a-z0-9-]+)"/g)];
    return pages.length ? pages[pages.length - 1][1] : null;
  };
  return html.replace(/<a\b([^>]*?)href="javascript:void\(0\)"([^>]*?)>/g, (m, before: string, after: string) => {
    const call = /onclick="(go|goSol|switchSection|scrollTo(?:Home|Intel|Consult)Section)\('([a-z0-9-]+)'\)/.exec(before + after);
    if (!call) return m;
    const [, fn, arg] = call;
    let page: string | null;
    let hash = "";
    if (fn === "go") page = arg === "industries" ? "industries-all" : arg;
    else if (fn === "goSol") page = `solutions-${arg}`;
    else if (fn === "switchSection") page = ({ consultancy: "consultancy", receptionist: "home", intelligence: "intelligence" } as Record<string, string>)[arg] ?? null;
    else {
      page = pageOfSection(arg);
      hash = `#${arg}`;
    }
    if (!page) return m;
    const bare = page === "signup" || page === "login";
    const path = bare ? `/${page}` : pagePath(page);
    if (!path) return m;
    return `<a${before}href="${bare ? path : localizedPath(path, lang)}${hash}"${after}>`;
  });
}
