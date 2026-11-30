"use client";

import { useState } from "react";

import { ROI_PLAN_OPTIONS } from "@/content/pricing";

function formatCurrency(value: number): string {
  return "$" + Math.round(value).toLocaleString("en-US");
}

/** Spanish-language copy of RoiCalculator, for the /us/es pricing page. Same calculation, translated labels. */
export function RoiCalculatorEs() {
  const [missedCalls, setMissedCalls] = useState(20);
  const [jobValue, setJobValue] = useState(500);
  const [conversionRate, setConversionRate] = useState(30);
  const [plan, setPlan] = useState(149);

  const monthly = Math.round(missedCalls * (conversionRate / 100) * jobValue);
  const annual = monthly * 12;
  const cost = plan * 12;
  const net = Math.max(0, annual - cost);
  const multiplier = cost > 0 ? (annual / cost).toFixed(1) : "∞";

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-foreground">Tu Negocio</h3>

        <label className="flex flex-col gap-1.5 text-sm text-foreground-secondary">
          Llamadas Mensuales Que Pierdes Actualmente
          <input
            type="number"
            aria-label="Llamadas Mensuales Que Pierdes Actualmente"
            value={missedCalls}
            onChange={(e) => setMissedCalls(Number(e.target.value) || 0)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-foreground-secondary">
          Valor Promedio del Trabajo / Venta ($)
          <input
            type="number"
            aria-label="Valor Promedio del Trabajo / Venta ($)"
            value={jobValue}
            onChange={(e) => setJobValue(Number(e.target.value) || 0)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-foreground-secondary">
          % de Llamadas Contestadas Que Se Convierten
          <input
            type="number"
            min={1}
            max={100}
            aria-label="% de Llamadas Contestadas Que Se Convierten"
            value={conversionRate}
            onChange={(e) => setConversionRate(Number(e.target.value) || 0)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-foreground-secondary">
          Plan
          <select
            aria-label="Plan"
            value={plan}
            onChange={(e) => setPlan(Number(e.target.value))}
            className="rounded-lg border border-border bg-card px-3 py-2 text-foreground"
          >
            {ROI_PLAN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <div className="rounded-xl border border-primary bg-primary/10 p-5">
          <p className="text-2xl font-bold text-foreground">{formatCurrency(monthly)}</p>
          <p className="text-sm text-foreground-secondary">Ingresos Mensuales Recuperados</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-2xl font-bold text-foreground">{formatCurrency(annual)}</p>
          <p className="text-sm text-foreground-secondary">Ingresos Anuales Recuperados</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-2xl font-bold text-foreground-secondary">{formatCurrency(cost)}</p>
          <p className="text-sm text-foreground-secondary">Costo Anual de Halla AI</p>
        </div>
        <div className="rounded-xl border border-primary bg-primary/10 p-5">
          <p className="text-2xl font-bold text-foreground">{formatCurrency(net)}</p>
          <p className="text-sm text-foreground-secondary">ROI Anual Neto — {multiplier}x tu inversión</p>
        </div>
      </div>
    </div>
  );
}
