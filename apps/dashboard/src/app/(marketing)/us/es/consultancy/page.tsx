import type { Metadata } from "next";

import { HeroSection } from "@/components/marketing/HeroSection";
import { StatBar, type Stat } from "@/components/marketing/StatBar";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { StepList } from "@/components/marketing/StepList";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { UsHeader } from "@/components/marketing/us/UsHeader";
import { UsFooter } from "@/components/marketing/us/UsFooter";
import { Marquee } from "@/components/magic-ui/marquee";
import type { ServiceItem, TimelineStep } from "@/content/types";

export const metadata: Metadata = {
  title: "Consultoría Halla AI — No Vendemos IA. La Instalamos.",
};

const STATS: Stat[] = [
  { value: "20", label: "horas/semana recuperadas" },
  { value: "3", label: "sistemas conectados" },
  { value: "1°", label: "en responder gana el cliente", accent: true },
];

const CAPABILITIES = ["Mapeo de Procesos", "Automatización de Flujos", "Integración con CRM", "Recepcionista IA", "Paneles en Vivo"];

const SERVICES: ServiceItem[] = [
  {
    label: "Eficiencia",
    icon: "settings",
    title: "Automatización de Operaciones",
    description:
      "Encontramos el trabajo manual y repetitivo que consume el tiempo de tu equipo y se lo entregamos a la IA — incluyendo el manejo de llamadas con Halla AI.",
    bullets: [
      "Automatización de flujos y procesos",
      "Manejo de documentos y datos",
      "Recepcionista IA y agendamiento",
      "Reportes internos y paneles",
    ],
    href: "/us/es/consultancy",
    exploreLabel: "Operaciones",
  },
];

const STEPS: TimelineStep[] = [
  {
    number: "01",
    title: "Llamada de diagnóstico",
    description: "Rastreamos dónde se escapan el tiempo y los ingresos — sin jerga, sin 40 diapositivas. Te vas con una lista clara de prioridades.",
  },
  {
    number: "02",
    title: "Mapear, luego construir",
    description: "Nuestro ingeniero de IA mapea tus operaciones reales y construye un sistema funcional en producción — no una demo.",
  },
  {
    number: "03",
    title: "Un responsable, un equipo completo",
    description: "Trabajas directamente con un punto de contacto desde el alcance hasta la entrega. Un equipo de IA dedicado trabaja detrás de escena.",
  },
  {
    number: "04",
    title: "Medir y ajustar",
    description: "El éxito se mide en horas ahorradas, clientes potenciales generados e ingresos agendados. Si un sistema no da resultado, lo arreglamos o lo eliminamos.",
  },
];

const COMPARISON_ROWS = [
  {
    need: "Sistemas conectados, no herramientas sueltas",
    hallaAi: "Una sola capa para operaciones, ventas y redes",
    diy: "Apps desconectadas, trabajo manual de por medio",
    agency: "A menudo aislado por departamento",
  },
  {
    need: "Tiempo en ver resultados",
    hallaAi: "Semanas, en producción",
    diy: "Prueba y error constante",
    agency: "Meses de fases de descubrimiento",
  },
  {
    need: "Con quién hablas",
    hallaAi: "Un contacto directo, respaldado por un equipo de IA completo",
    diy: "Tú, además de todo lo demás",
    agency: "Gerente de cuenta, equipo junior",
  },
  {
    need: "Costo continuo si no funciona",
    hallaAi: "Sin tarifas fijas por sistemas que no entregan resultados",
    diy: "Tu tiempo, indefinidamente",
    agency: "A menudo atado a contratos",
  },
];

export default function UsConsultancyPageEs() {
  return (
    <div data-brand="consultancy" className="min-h-screen bg-background" lang="es">
      <UsHeader
        lang="es"
        homeHref="/us/es"
        links={[
          { label: "Recepcionista", href: "/us/es" },
          { label: "Precios", href: "/us/es/pricing" },
        ]}
        altHref="/us/consultancy"
        altLabel="English"
      />

      <HeroSection
        eyebrow="Consultoría Halla AI"
        headline={
          <>
            No Vendemos IA.
            <br />
            La Instalamos.
          </>
        }
        subcopy="Un socio de implementación para pequeñas empresas — construyendo sistemas conectados para operaciones, adquisición de clientes y visibilidad de marca. Un solo punto de contacto directo, respaldado por un equipo completo de ingeniería de IA."
        ctas={[
          { label: "Reservar una Llamada de Diagnóstico", href: "/consult-signup" },
          { label: "Ver el Recepcionista IA", href: "/us/es", variant: "outline" },
        ]}
      >
        <div className="mt-4 w-full max-w-xl">
          <StatBar stats={STATS} />
        </div>
      </HeroSection>

      <div className="border-y border-border bg-card py-4">
        <Marquee pauseOnHover className="[--duration:30s]">
          {CAPABILITIES.map((capability) => (
            <span key={capability} className="mx-6 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
              {capability}
            </span>
          ))}
        </Marquee>
      </div>

      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2 md:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Por qué importa</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              La mayoría de las pequeñas empresas operan con trabajo manual que no deberían hacer
            </h2>
          </div>
          <p className="text-foreground-secondary">
            Cada hora dedicada a tareas administrativas repetitivas, clientes potenciales sin responder o una página
            de redes sociales inactiva es una hora que no va hacia el trabajo que realmente hace crecer el negocio.
            Esa es la brecha que cierra la consultoría — con sistemas que siguen funcionando después de que nos vamos.
          </p>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Qué Construimos</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Una sola capa operativa conectada.</h2>
            <p className="mt-3 text-foreground-secondary">
              Cada proyecto se define según tu negocio, empezando por el cuello de botella que más te cuesta.
            </p>
          </div>
          <div className="mt-12">
            <FeatureGrid items={SERVICES} />
          </div>
        </div>
      </section>

      <section className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Cómo Trabajamos</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Cada proyecto empieza igual</h2>
            <p className="mt-3 text-foreground-secondary">
              Mapeamos el flujo de trabajo real. Construimos sistemas en producción. Medimos resultados — no actividad.
            </p>
          </div>
          <div className="mt-12">
            <StepList steps={STEPS} />
          </div>
        </div>
      </section>

      <section className="border-t border-border px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Por Qué Consultoría Halla AI</span>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              La alternativa a las presentaciones y herramientas desconectadas
            </h2>
          </div>
          <div className="mt-12 overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 font-semibold text-foreground-secondary">Lo que necesitas</th>
                  <th className="p-4 font-semibold text-primary">Consultoría Halla AI</th>
                  <th className="p-4 font-semibold text-foreground-secondary">Hacerlo tú mismo</th>
                  <th className="p-4 font-semibold text-foreground-secondary">Agencia tradicional</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.need} className="border-b border-border last:border-0">
                    <td className="p-4 font-medium text-foreground">{row.need}</td>
                    <td className="p-4 text-foreground">{row.hallaAi}</td>
                    <td className="p-4 text-foreground-secondary">{row.diy}</td>
                    <td className="p-4 text-foreground-secondary">{row.agency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <CtaBanner
            eyebrow="Cuando Tú Digas"
            headline="Veamos dónde la IA puede marcar la diferencia en tu negocio"
            subcopy="Reserva una llamada de diagnóstico. Sin presentaciones, sin jerga — solo una mirada clara a dónde estás perdiendo tiempo e ingresos, y qué construiríamos primero."
            ctas={[
              { label: "Reservar tu Llamada de Diagnóstico", href: "/consult-signup" },
              { label: "Ver el Recepcionista IA", href: "/us/es", variant: "outline" },
            ]}
          />
        </div>
      </section>

      <UsFooter lang="es" />
    </div>
  );
}
