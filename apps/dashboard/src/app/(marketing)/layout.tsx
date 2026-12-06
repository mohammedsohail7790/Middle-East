import type { Metadata } from "next";
import { MarketingProviders } from "@/components/marketing/MarketingProviders";
import "../globals.css";
import "@/styles/apple-dashboard.css";

export const metadata: Metadata = {
  title: {
    default: "HallaAI - AI Receptionist, Automation & Consultancy",
    template: "%s | HallaAI",
  },
  description:
    "HallaAI builds AI systems for GCC businesses: a 24/7 Arabic and English AI receptionist, workflow automation and a fixed-price AI audit.",
  // The marketing site's own address. NEXT_PUBLIC_SITE_URL is the app's address on production (used for sign-in redirects), so it must not decide where search engines send visitors.
  metadataBase: new URL(process.env.NEXT_PUBLIC_MARKETING_URL || "https://www.hallaai.com"),
  openGraph: {
    title: "HallaAI - AI Receptionist, Automation & Consultancy",
    description:
      "HallaAI builds AI systems for GCC businesses: a 24/7 Arabic and English AI receptionist, workflow automation and a fixed-price AI audit.",
    type: "website",
    siteName: "HallaAI",
    images: [{ url: "/og-halla-consultancy.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HallaAI - AI Receptionist, Automation & Consultancy",
    description:
      "HallaAI builds AI systems for GCC businesses: a 24/7 Arabic and English AI receptionist, workflow automation and a fixed-price AI audit.",
    images: ["/og-halla-consultancy.png"],
  },
  // Meta Business domain verification for hallaai.com.
  other: { "facebook-domain-verification": "jagyh6pbbt1oj4qxuvi8ubtn365ok6" },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/logo-consultancy-favicon.jpg", type: "image/jpeg" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#121417",
};

// Prevent FOUC on theme toggle
const themeInitScript = `(function(){try{var t=localStorage.getItem('halla_theme')||localStorage.getItem('calliq_theme');document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(t==='dark'?'dark':'light');}catch(e){document.documentElement.classList.add('light');}})();`;

// Marketing & auth pages share the Apple blue action color with the dashboard and meetklaros.com;
// /marketing-apple.css (loaded last) is the Apple surface layer over halla_styles.css.

export default function MarketingRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Marketing SPA styles — body HTML strips <head>; SSR link required for first paint. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link id="halla-styles" rel="stylesheet" href="/halla_styles.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link id="marketing-premium" rel="stylesheet" href="/marketing-premium.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link id="marketing-apple" rel="stylesheet" href="/marketing-apple.css" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          id="halla-gcc-fonts"
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
        {/* GCC theme: charcoal / off-white / champagne. Must load after marketing-apple.css. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link id="halla-gcc-theme" rel="stylesheet" href="/halla-gcc-theme.css" />
        <link
          id="tabler-icons"
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.46.0/dist/tabler-icons.min.css"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          id="halla-fonts"
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Cairo:wght@300;400;500;600;700;800;900&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <MarketingProviders>{children}</MarketingProviders>
      </body>
    </html>
  );
}
