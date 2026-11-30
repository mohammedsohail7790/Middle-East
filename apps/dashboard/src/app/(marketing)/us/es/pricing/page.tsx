import type { Metadata } from "next";

import { PricingTableEs, type PricingPlanEs } from "@/components/marketing/us/PricingTableEs";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { UsHeader } from "@/components/marketing/us/UsHeader";
import { UsFooter } from "@/components/marketing/us/UsFooter";
import { RoiCalculatorEs } from "@/components/marketing/us/RoiCalculatorEs";
import { FEATURE_COMPARISON_ROWS } from "@/content/pricing";

export const metadata: Metadata = {
  title: "Precios — Halla AI",
  description: "Precios simples y honestos para el recepcionista de Halla AI. Prueba gratis de 14 días, sin tarjeta de crédito.",
};

const PLANS: PricingPlanEs[] = [
  {
    id: "essential",
    name: "Essential",
    price: 39,
    minutesLabel: "250 min · $0.20/min excedente",
    features: [
      "Recepcionista IA 24/7",
      "7 idiomas",
      "Desvío de llamadas",
      "Buzón de voz a texto",
      "Agendamiento de citas",
      "Resúmenes por correo",
      "Chat en vivo (7am–3pm ET)",
      "1 número telefónico",
    ],
    missingFeatures: ["Integración con CRM", "Sincronización nativa de calendario", "Voz de IA personalizada"],
  },
  {
    id: "professional",
    name: "Professional",
    price: 149,
    minutesLabel: "750 min · $0.15/min excedente",
    popular: true,
    features: [
      "Todo lo de Essential",
      "CRM (HubSpot, Salesforce, Pipedrive)",
      "Sincronización con Google Calendar + Outlook",
      "Entrenamiento de voz de IA personalizada",
      "3 números telefónicos",
    ],
    missingFeatures: [],
  },
];
const SAVINGS_ROWS = [
  { plan: "Essential", annualPrice: "$375/año", effectiveMonthly: "$31.25", savings: "Ahorra $93/año" },
  { plan: "Professional", annualPrice: "$1,430/año", effectiveMonthly: "$119.17", savings: "Ahorra $358/año" },
];
const FEATURE_ROWS = FEATURE_COMPARISON_ROWS.map(({ feature, essential, professional }) => ({
  feature,
  essential,
  professional,
}));

export default function UsPricingPageEs() {
  return (
    <div data-brand="receptionist" className="min-h-screen bg-background" lang="es">
      <UsHeader
        lang="es"
        homeHref="/us/es"
        links={[
          { label: "Consultoría", href: "/us/es/consultancy" },
          { label: "Preguntas", href: "/us/es#preguntas" },
        ]}
        altHref="/us/pricing"
        altLabel="English"
      />

      <div className="mx-auto max-w-5xl px-6 py-16 sm:px-10 lg:px-16">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">Precios</span>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Precios Simples y Honestos</h1>
          <p className="mt-3 text-foreground-secondary">Prueba gratis de 14 días. Sin tarjeta de crédito. Cancela cuando quieras.</p>
        </div>

        <div className="mt-12">
          <PricingTableEs plans={PLANS} />
        </div>

        <div className="mx-auto mt-16 max-w-2xl rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Ahorra 20% — Facturación Anual</h2>
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 font-semibold text-foreground-secondary">Plan</th>
                <th className="py-2 font-semibold text-foreground-secondary">Anual</th>
                <th className="py-2 font-semibold text-foreground-secondary">Efectivo / Mes</th>
                <th className="py-2 font-semibold text-foreground-secondary">Ahorras</th>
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
          <h2 className="mb-6 text-center text-lg font-semibold text-foreground">Comparación Completa de Funciones</h2>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 font-semibold text-foreground-secondary">Función</th>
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
          <h2 className="mb-2 text-center text-lg font-semibold text-foreground">Calcula Tu Retorno</h2>
          <p className="mb-8 text-center text-foreground-secondary">Mira exactamente qué tan rápido Halla AI se paga solo.</p>
          <RoiCalculatorEs />
        </div>

        <div className="mt-16">
          <CtaBanner
            eyebrow="Pruébalo Sin Riesgo"
            headline="Prueba Halla AI Sin Riesgo"
            subcopy="Prueba gratis de 14 días. Sin tarjeta de crédito. Cancela cuando quieras."
            ctas={[{ label: "Iniciar Prueba Gratis", href: "/signup" }]}
          />
        </div>
      </div>

      <UsFooter lang="es" />
    </div>
  );
}
