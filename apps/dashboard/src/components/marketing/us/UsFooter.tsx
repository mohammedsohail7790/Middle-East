/** Shared footer for the US-market (/us, /us/es) pages. */
export function UsFooter({ lang }: { lang: "en" | "es" }) {
  const text =
    lang === "es"
      ? "© 2026 Halla AI. Todos los derechos reservados."
      : "© 2026 Halla AI. All rights reserved.";
  return (
    <footer className="border-t border-border px-6 py-10 text-center text-sm text-foreground-secondary sm:px-10 lg:px-16" lang={lang}>
      <p>
        {text} · <a href="mailto:hello@hallaai.com" className="hover:text-foreground">hello@hallaai.com</a>
      </p>
    </footer>
  );
}
