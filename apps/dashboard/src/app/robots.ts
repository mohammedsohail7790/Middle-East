import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_MARKETING_URL || "https://www.hallaai.com";

/** Paths no crawler should fetch: the private audit links, the consultation sign-up, the app and the design previews. */
export const DISALLOWED = ["/audit", "/audit-pay", "/audit-paid", "/consult-signup", "/dashboard", "/api/", "/onboarding", "/design-preview"];

/** AI crawlers and assistants named in the SEO document. A crawler with its own group ignores the "*" group, so each gets the same rules written out. */
export const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"];

/** The marketing site is open to search engines and AI crawlers, except the private audit links, the consultation sign-up and the design previews. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOWED },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: DISALLOWED },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
