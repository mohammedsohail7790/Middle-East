import type { Metadata } from "next";

import { PricingTable } from "@/components/marketing/PricingTable";
import { RoiCalculator } from "@/components/marketing/RoiCalculator";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { UsHeader } from "@/components/marketing/us/UsHeader";
import { UsFooter } from "@/components/marketing/us/UsFooter";
import { ANNUAL_SAVINGS_ROWS, FEATURE_COMPARISON_ROWS, PRICING_PLANS } from "@/content/pricing";

export const metadata: Metadata = {
  title: "Pricing — Halla AI",
  description: "Simple, honest pricing for the Halla AI receptionist. 14-day free trial, no credit card required.",
};

const PLANS = PRICING_PLANS.filter((plan) => plan.id !== "enterprise");
const SAVINGS_ROWS = ANNUAL_SAVINGS_ROWS.filter((row) => row.plan !== "Enterprise");
const FEATURE_ROWS = FEATURE_COMPARISON_ROWS.map(({ feature, essential, professional }) => ({
  feature,
  essential,
  professional,
}));

export default function UsPricingPage() {
  return (
    <div data-brand="receptionist" className="min-h-screen bg-background">
      <UsHeader
        lang="en"
        homeHref="/us"
        links={[
          { label: "Consultancy", href: "/us/consultancy" },
          { label: "FAQ", href: "/us#faq" },
        ]}
        altHref="/us/es/pricing"
        altLabel="Español"
      />

      <div className="mx-auto max-w-5xl px-6 py-16 sm:px-10 lg:px-16">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">Pricing</span>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Simple, Honest Pricing</h1>
          <p className="mt-3 text-foreground-secondary">14-day free trial. No credit card required. Cancel anytime.</p>
        </div>

        <div className="mt-12">
          <PricingTable plans={PLANS} />
        </div>

        <div className="mx-auto mt-16 max-w-2xl rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Save 20% — Annual Billing</h2>
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 font-semibold text-foreground-secondary">Plan</th>
                <th className="py-2 font-semibold text-foreground-secondary">Annual</th>
                <th className="py-2 font-semibold text-foreground-secondary">Effective / Month</th>
                <th className="py-2 font-semibold text-foreground-secondary">You Save</th>
              </tr>
            </thead>
            <tbody>
              {SAVINGS_ROWS.map((row) => (
                <tr key={row.plan} className="border-b border-border last:border-0">
                  <td className="py-2 font-medium text-foreground">{row.plan}</td>
                  <td className="py-2 text-foreground-secondary">{row.annualPrice}</td>
                  <td className="py-2 text-foreground-secondary">{row.effectiveMonthly}</td>
                  <td className="py-2 text-primary">{row.savings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-16">
          <h2 className="mb-6 text-center text-lg font-semibold text-foreground">Full Feature Comparison</h2>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 font-semibold text-foreground-secondary">Feature</th>
                  <th className="p-4 font-semibold text-foreground-secondary">Essential</th>
                  <th className="p-4 font-semibold text-primary">Professional</th>
                </tr>
              </thead>
              <tbody>
                {FEATURE_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b border-border last:border-0">
                    <td className="p-4 font-medium text-foreground">{row.feature}</td>
                    <td className="p-4 text-foreground-secondary">{row.essential}</td>
                    <td className="p-4 text-foreground">{row.professional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-16 rounded-2xl border border-border bg-card p-8">
          <h2 className="mb-2 text-center text-lg font-semibold text-foreground">Calculate Your Return</h2>
          <p className="mb-8 text-center text-foreground-secondary">See exactly how fast Halla AI pays for itself.</p>
          <RoiCalculator />
        </div>

        <div className="mt-16">
          <CtaBanner
            eyebrow="Try It Risk-Free"
            headline="Try Halla AI Risk-Free"
            subcopy="14-day free trial. No credit card. Cancel anytime."
            ctas={[{ label: "Start Free Trial", href: "/signup" }]}
          />
        </div>
      </div>

      <UsFooter lang="en" />
    </div>
  );
}
