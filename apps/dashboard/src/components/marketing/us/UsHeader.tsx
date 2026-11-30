import Link from "next/link";
import { HallaAiLogo } from "@/components/brand/HallaAiLogo";

export type UsNavLink = { label: string; href: string };

/** Shared header for the US-market (/us, /us/es) pages: logo, a few nav links, and a link to the page's counterpart in the other language. */
export function UsHeader({
  lang,
  homeHref,
  links,
  altHref,
  altLabel,
}: {
  lang: "en" | "es";
  homeHref: string;
  links: UsNavLink[];
  altHref: string;
  altLabel: string;
}) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4 sm:px-10 lg:px-16" lang={lang}>
      <HallaAiLogo href={homeHref} />
      <div className="flex items-center gap-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="hidden text-sm font-medium text-foreground-secondary hover:text-foreground sm:inline"
          >
            {link.label}
          </Link>
        ))}
        <Link href={altHref} className="text-sm font-semibold text-primary hover:underline">
          {altLabel}
        </Link>
      </div>
    </header>
  );
}
