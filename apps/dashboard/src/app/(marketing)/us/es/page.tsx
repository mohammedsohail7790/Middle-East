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
  title: "Halla AI — Tu Negocio Merece una IA Que Nunca Duerme",
  description:
    "Halla AI responde cada llamada y mensaje de texto 24/7 en inglés o español, agenda citas, captura cada cliente potencial y enruta emergencias — desde $39/mes.",
};

const STATS: Stat[] = [
  { value: "24/7", label: "Siempre Disponible", accent: true },
  { value: "EN + ES", label: "Inglés y Español" },
  { value: "$39", label: "Desde / Mes" },
  { value: "15 min", label: "Tiempo de Instalación" },
];

const FEATURES: ServiceItem[] = [
  {
    label: "01 · Qué Hace",
    icon: "sparkles",
    title: "Responde cada llamada y mensaje, 24/7.",
    description:
      "Respuesta instantánea, sin música de espera, sin buzón de voz, los 365 días del año — 100% IA, sin agentes humanos. Detecta el idioma de quien llama automáticamente y responde con fluidez en inglés o español.",
    bullets: ["Cero tiempo de espera, a cualquier hora", "Inglés y español desde el primer día", "Sin agentes humanos, nunca"],
    href: "#precios",
    exploreLabel: "Precios",
  },
  {
    label: "02 · Reservas",
    icon: "settings",
    title: "Reserva, captura y filtra.",
    description:
      "Agenda, reprograma y cancela citas en Google Calendar, Calendly u Outlook, hace tus preguntas de calificación y puntúa cada cliente potencial. Las llamadas no deseadas se descartan en segundos y nunca se cobran.",
    bullets: ["Se sincroniza con tu calendario real", "Califica cada cliente potencial automáticamente", "Filtrado de spam incluido"],
    href: "#precios",
    exploreLabel: "Precios",
  },
  {
    label: "03 · Reportes",
    icon: "trending-up",
    title: "Te cuenta todo lo que importa.",
    description:
      "Después de cada llamada recibes un resumen por correo: quién llamó, qué necesitaba, qué se agendó. Si una llamada se vuelve urgente, tu equipo recibe una alerta por correo mientras aún está ocurriendo.",
    bullets: ["Un resumen después de cada llamada", "Alertas en tiempo real para llamadas urgentes", "Nada se te escapa"],
    href: "#preguntas",
    exploreLabel: "Preguntas",
  },
];

const STEPS: TimelineStep[] = [
  {
    number: "01",
    title: "Desvía tu número",
    description: "Desvía tus llamadas en minutos desde cualquier operador — AT&T, Verizon, T-Mobile y más.",
  },
  {
    number: "02",
    title: "Configura tu agente",
    description:
      "Nombra a tu agente, elige su tono, escribe su saludo y define qué debe y no debe decir — todo desde tu panel de control. Los cambios se aplican en la siguiente llamada.",
  },
  {
    number: "03",
    title: "Conecta tus herramientas",
    description:
      "Se sincroniza con HubSpot, Salesforce, Pipedrive, Google Calendar, Outlook y Calendly, y llega a más de 5,000 aplicaciones adicionales mediante Zapier.",
  },
];

const FAQS: Faq[] = [
  {
    question: "¿Usan agentes humanos?",
    answer:
      "No. Cada llamada es atendida completamente por nuestra IA. Si una llamada necesita una persona, la IA toma un mensaje detallado y te lo envía por correo.",
  },
  {
    question: "¿Se graban las llamadas?",
    answer: "La grabación de llamadas está desactivada por defecto. Puedes activarla, con el consentimiento de quien llama.",
  },
  {
    question: "¿Dónde se alojan mis datos?",
    answer:
      "Por defecto, todo funciona sobre infraestructura en la nube estándar de EE. UU. y OpenAI, y tus datos se procesan y almacenan en Estados Unidos.",
  },
  {
    question: "¿De verdad responde en español?",
    answer:
      "Sí. Halla AI detecta automáticamente el idioma de quien llama y responde con fluidez en inglés o español, sin ninguna configuración adicional.",
  },
];

const PLANS = PRICING_PLANS.filter((plan) => plan.id !== "enterprise");

export default function UsHomePageEs() {
  return (
    <div data-brand="receptionist" className="min-h-screen bg-background" lang="es">
      <UsHeader
        lang="es"
        homeHref="/us/es"
        links={[
          { label: "Precios", href: "/us/es/pricing" },
          { label: "Consultoría", href: "/us/es/consultancy" },
          { label: "Preguntas", href: "#preguntas" },
        ]}
        altHref="/us"
        altLabel="English"
      />

      <HeroSection
        align="center"
        eyebrow="Prueba Gratis de 14 Días — Sin Tarjeta de Crédito"
        headline={
          <>
            Tu Negocio Merece
            <br />
            una IA Que Nunca Duerme
          </>
        }
        subcopy="Halla AI responde cada llamada y mensaje de texto 24/7, agenda citas, captura cada cliente potencial y enruta emergencias a tu equipo — en inglés o español. Desde $39/mes."
        ctas={[
          { label: "Iniciar Prueba Gratis de 14 Días", href: "/signup" },
          { label: "Ver Precios", href: "#precios", variant: "outline" },
        ]}
      >
        <div className="mt-4 w-full max-w-2xl">
          <StatBar stats={STATS} />
        </div>
      </HeroSection>

      <section id="funciones" className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Qué Hace</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Una recepcionista que nunca pierde una llamada, sin la nómina.
            </h2>
          </div>
          <div className="mt-12">
            <FeatureGrid items={FEATURES} />
          </div>
        </div>
      </section>

      <section id="como-funciona" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Cómo Funciona</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Listo en tres pasos. Sin desarrollador.</h2>
          </div>
          <div className="mt-12">
            <StepList steps={STEPS} />
          </div>
        </div>
      </section>

      <section id="precios" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Precios</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Precios simples. Empieza gratis por 14 días.</h2>
          </div>
          <div className="mt-12">
            <PricingTable plans={PLANS} />
          </div>
          <p className="mt-6 text-center text-sm text-foreground-secondary">
            Los planes anuales ahorran 20%. Prueba gratis de 14 días, sin tarjeta de crédito, cancela cuando quieras.
          </p>
        </div>
      </section>

      <section id="preguntas" className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Respuestas Directas</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Preguntas que hacen los dueños antes de empezar.</h2>
          </div>
          <div className="mt-12">
            <FaqAccordion items={FAQS} />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <CtaBanner
            eyebrow="Cuando Tú Digas"
            headline="No pierdas otra llamada."
            subcopy="Gratis por 14 días. Sin tarjeta de crédito."
            ctas={[{ label: "Iniciar Prueba Gratis de 14 Días", href: "/signup" }]}
          />
        </div>
      </section>

      <UsFooter lang="es" />
    </div>
  );
}
