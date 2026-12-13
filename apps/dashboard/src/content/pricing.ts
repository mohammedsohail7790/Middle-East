export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  priceSuffix: string;
  minutesLabel: string;
  ctaLabel: string;
  ctaVariant: "default" | "outline";
  popular?: boolean;
  features: string[];
  missingFeatures: string[];
};

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "essential",
    name: "Essential",
    price: 150,
    priceSuffix: "/mo",
    minutesLabel: "250 min · AED 0.40/min overage",
    ctaLabel: "Start Free Trial",
    ctaVariant: "outline",
    features: [
      "24/7 AI receptionist",
      "7 Languages",
      "Call forwarding",
      "Voicemail-to-text",
      "Appointment booking",
      "Email summaries",
      "Live chat (7am–3pm ET)",
      "1 phone number",
    ],
    missingFeatures: ["CRM integration", "Native calendar sync", "Custom AI voice"],
  },
  {
    id: "professional",
    name: "Professional",
    price: 550,
    priceSuffix: "/mo",
    minutesLabel: "750 min · AED 0.40/min overage",
    ctaLabel: "Start Free Trial",
    ctaVariant: "default",
    popular: true,
    features: [
      "Everything in Essential",
      "CRM (HubSpot, Salesforce, Pipedrive)",
      "Google Calendar + Outlook sync",
      "Custom AI voice training",
      "3 phone numbers",
    ],
    missingFeatures: [],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 1850,
    priceSuffix: "/mo",
    minutesLabel: "4,000 min · AED 0.40/min overage",
    ctaLabel: "Start Free Trial",
    ctaVariant: "outline",
    features: [
      "Everything in Professional",
      "Increased minutes (4,000 included)",
    ],
    missingFeatures: [],
  },
];

export type AnnualSavingsRow = {
  plan: string;
  annualPrice: string;
  effectiveMonthly: string;
  savings: string;
};

export const ANNUAL_SAVINGS_ROWS: AnnualSavingsRow[] = [
  { plan: "Essential", annualPrice: "AED 1,440/year", effectiveMonthly: "AED 120", savings: "Save AED 360/year" },
  { plan: "Professional", annualPrice: "AED 5,280/year", effectiveMonthly: "AED 440", savings: "Save AED 1,320/year" },
  { plan: "Enterprise", annualPrice: "AED 17,760/year", effectiveMonthly: "AED 1,480", savings: "Save AED 4,440/year" },
];

export type FeatureComparisonRow = {
  feature: string;
  essential: string;
  professional: string;
  enterprise: string;
};

export const FEATURE_COMPARISON_ROWS: FeatureComparisonRow[] = [
  { feature: "Monthly price", essential: "AED 150", professional: "AED 550", enterprise: "AED 1,850" },
  { feature: "Included minutes", essential: "250", professional: "750", enterprise: "4,000" },
  { feature: "Overage rate", essential: "AED 0.40/min", professional: "AED 0.40/min", enterprise: "AED 0.40/min" },
  { feature: "24/7 AI receptionist", essential: "✓", professional: "✓", enterprise: "✓" },
  { feature: "7 Languages", essential: "✓", professional: "✓", enterprise: "✓" },
  { feature: "Spam blocking", essential: "✓", professional: "✓", enterprise: "✓" },
  { feature: "CRM integration", essential: "Basic (Zapier)", professional: "Full (Native + Zapier)", enterprise: "Full (Native + Zapier)" },
  { feature: "Native calendar sync", essential: "—", professional: "✓", enterprise: "✓" },
  { feature: "Custom AI voice", essential: "—", professional: "✓", enterprise: "✓" },
  { feature: "Phone numbers", essential: "1", professional: "3", enterprise: "3" },
  { feature: "Call recording", essential: "Optional, opt-in", professional: "Optional, opt-in", enterprise: "Optional, opt-in" },
];

export type RoiPlanOption = { label: string; value: number };

export const ROI_PLAN_OPTIONS: RoiPlanOption[] = [
  { label: "Essential — AED 150/mo", value: 150 },
  { label: "Professional — AED 550/mo", value: 550 },
];
