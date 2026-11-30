import type { Metadata } from "next";

import { HeroSection } from "@/components/marketing/HeroSection";
import { StatBar, type Stat } from "@/components/marketing/StatBar";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { StepList } from "@/components/marketing/StepList";
import { PricingTable } from "@/components/marketing/PricingTable";
import { FaqAccordion, type Faq } from "@/components/marketing/FaqAccordion";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { UsHeader } from "@/components/marketing/us/UsHeader";
import { UsFooter } from "@/components/marketing/us/UsFooter";
import { PRICING_PLANS } from "@/content/pricing";
import type { ServiceItem, TimelineStep } from "@/content/types";

export const metadata: Metadata = {
  title: "Halla AI — Your Business Deserves an AI That Never Sleeps",
  description:
    "Halla AI answers every call and text 24/7 in English or Spanish, books appointments, captures every lead and routes emergencies — starting at $39/month.",
};

const STATS: Stat[] = [
  { value: "24/7", label: "Always Answering", accent: true },
  { value: "EN + ES", label: "English & Spanish" },
  { value: "$39", label: "Starting / Month" },
  { value: "15 min", label: "Setup Time" },
];

const FEATURES: ServiceItem[] = [
  {
    label: "01 · What It Does",
    icon: "sparkles",
    title: "Answers every call and text, 24/7.",
    description:
      "Instant answers, no hold music, no voicemail, 365 days a year — 100% AI, no live agents. It detects the caller's language automatically and responds fluently in English or Spanish.",
    bullets: ["Zero hold time, any time of day", "English and Spanish out of the box", "No live agents, ever"],
    href: "#pricing",
    exploreLabel: "Pricing",
  },
  {
    label: "02 · Booking",
    icon: "settings",
    title: "Books, captures and filters.",
    description:
      "It books, reschedules and cancels appointments in Google Calendar, Calendly or Outlook, asks your qualifying questions, and scores each lead. Spam calls are dropped in seconds and never charged.",
    bullets: ["Syncs with your real calendar", "Qualifies every lead automatically", "Spam filtered for free"],
    href: "#pricing",
    exploreLabel: "Pricing",
  },
  {
    label: "03 · Reporting",
    icon: "trending-up",
    title: "Tells you everything that matters.",
    description:
      "After every call you get a summary by email: who called, what they needed, what was booked. If a call turns urgent, your team is alerted by email while it is still happening.",
    bullets: ["A summary after every call", "Real-time alerts on urgent calls", "Nothing falls through the cracks"],
    href: "#faq",
    exploreLabel: "FAQ",
  },
];

const STEPS: TimelineStep[] = [
  {
    number: "01",
    title: "Forward your number",
    description: "Forward calls in minutes from any carrier — AT&T, Verizon, T-Mobile and more.",
  },
  {
    number: "02",
    title: "Set up your agent",
    description:
      "Name your agent, pick its tone, write its greeting, and set what it should and shouldn't say — all from your dashboard. Changes go live on the next call.",
  },
  {
    number: "03",
    title: "Connect your tools",
    description:
      "It syncs with HubSpot, Salesforce, Pipedrive, Google Calendar, Outlook and Calendly, and reaches 5,000+ other apps through Zapier.",
  },
];

const FAQS: Faq[] = [
  {
    question: "Do you use live agents?",
    answer:
      "No. Every call is handled entirely by our AI. If a call needs a person, the AI takes a detailed message and emails it to you.",
  },
  {
    question: "Are calls recorded?",
    answer: "Call recording is off by default. You can turn it on, with the caller's consent.",
  },
  {
    question: "Where does my data live?",
    answer:
      "By default, everything runs on standard U.S. cloud infrastructure and OpenAI, with your data processed and stored in the United States.",
  },
  {
    question: "Does it really answer in Spanish?",
    answer:
      "Yes. Halla AI detects the caller's language automatically and responds fluently in English or Spanish, with no extra setup required.",
  },
];

const PLANS = PRICING_PLANS.filter((plan) => plan.id !== "enterprise");

export default function UsHomePage() {
  return (
    <div data-brand="receptionist" className="min-h-screen bg-background">
      <UsHeader
        lang="en"
        homeHref="/us"
        links={[
          { label: "Pricing", href: "/us/pricing" },
          { label: "Consultancy", href: "/us/consultancy" },
          { label: "FAQ", href: "#faq" },
        ]}
        altHref="/us/es"
        altLabel="Español"
      />

      <HeroSection
        align="center"
        eyebrow="14-Day Free Trial — No Credit Card Required"
        headline={
          <>
            Your Business Deserves
            <br />
            an AI That Never Sleeps
          </>
        }
        subcopy="Halla AI answers every call and text 24/7, books appointments, captures every lead, and routes emergencies to your team — in English or Spanish. Starting at $39/month."
        ctas={[
          { label: "Start 14-Day Free Trial", href: "/signup" },
          { label: "See Pricing", href: "#pricing", variant: "outline" },
        ]}
      >
        <div className="mt-4 w-full max-w-2xl">
          <StatBar stats={STATS} />
        </div>
      </HeroSection>

      <section id="features" className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">What It Does</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              A receptionist that never misses a call, without the payroll.
            </h2>
          </div>
          <div className="mt-12">
            <FeatureGrid items={FEATURES} />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">How It Works</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Live in three steps. No developer.</h2>
          </div>
          <div className="mt-12">
            <StepList steps={STEPS} />
          </div>
        </div>
      </section>

      <section id="pricing" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Pricing</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Simple pricing. Start free for 14 days.</h2>
          </div>
          <div className="mt-12">
            <PricingTable plans={PLANS} />
          </div>
          <p className="mt-6 text-center text-sm text-foreground-secondary">
            Annual plans save 20%. 14-day free trial, no credit card, cancel anytime.
          </p>
        </div>
      </section>

      <section id="faq" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Straight Answers</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Questions owners ask before they start.</h2>
          </div>
          <div className="mt-12">
            <FaqAccordion items={FAQS} />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <CtaBanner
            eyebrow="Ready When You Are"
            headline="Never miss a call again."
            subcopy="Free for 14 days. No credit card required."
            ctas={[{ label: "Start 14-Day Free Trial", href: "/signup" }]}
          />
        </div>
      </section>

      <UsFooter lang="en" />
    </div>
  );
}
