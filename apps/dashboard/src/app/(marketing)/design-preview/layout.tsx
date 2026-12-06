import type { Metadata } from "next";

/**
 * The design previews are work-in-progress pages with old US prices. They are not part of the public site, so they stay out of search
 * (this tag, and /design-preview in robots.txt).
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DesignPreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
