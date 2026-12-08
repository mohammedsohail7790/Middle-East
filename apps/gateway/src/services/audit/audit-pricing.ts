/**
 * The price of the Opportunity Audit in each currency. The audit is 5,000 AED, one week, credited toward the implementation if the client confirms within 30 days of receiving the audit.
 * Hk set the other countries' prices (SAR 5,100, QAR 5,000, OMR 525, KWD 425, BHD 515); AUDIT_PRICES_JSON can still change any of them.
 * Set AUDIT_PRICES_JSON to override or add prices, for example {"AED":5000,"SAR":5100,"OMR":520}. Amounts are in whole currency units (decimals allowed).
 */

import { brandFrom } from '../brand.js';
export const AUDIT_CURRENCIES = ['AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'USD'] as const;
export type AuditCurrency = (typeof AUDIT_CURRENCIES)[number];

const HALLA_PRICES: Partial<Record<AuditCurrency, number>> = { AED: 5000, SAR: 5100, QAR: 5000, OMR: 525, KWD: 425, BHD: 515 };

/** The currencies this deployment sells the audit in: the six Gulf ones for Halla, US dollars for Klaros. */
export function offeredCurrencies(env: NodeJS.ProcessEnv = process.env): readonly AuditCurrency[] {
  return brandFrom(env).id === 'klaros' ? ['USD'] : ['AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR'];
}

const defaultPrices = (env: NodeJS.ProcessEnv): Partial<Record<AuditCurrency, number>> => (brandFrom(env).id === 'klaros' ? { USD: brandFrom(env).auditFee } : { ...HALLA_PRICES });

/** Currencies that Stripe counts in thousandths (three decimals). */
const THREE_DECIMALS = new Set<string>(['KWD', 'BHD', 'OMR']);

export function auditPrices(env: NodeJS.ProcessEnv = process.env): Partial<Record<AuditCurrency, number>> {
  const prices: Partial<Record<AuditCurrency, number>> = defaultPrices(env);
  const raw = env.AUDIT_PRICES_JSON;
  if (!raw) return prices;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const cur of AUDIT_CURRENCIES) {
      const v = parsed[cur];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) prices[cur] = v;
    }
  } catch {
    /* an unreadable setting leaves the defaults */
  }
  return prices;
}

export function isAuditCurrency(value: unknown, env: NodeJS.ProcessEnv = process.env): value is AuditCurrency {
  return typeof value === 'string' && (offeredCurrencies(env) as readonly string[]).includes(value);
}

/** The amount Stripe expects: the smallest unit of the currency, as a whole number. For three-decimal currencies Stripe also needs the last digit to be zero. */
export function minorUnits(currency: AuditCurrency, amount: number): number {
  if (THREE_DECIMALS.has(currency)) return Math.round(amount * 100) * 10;
  return Math.round(amount * 100);
}

/** The price as a client reads it. In the Gulf currencies other than AED it also says what that is in dirhams, since the audit is priced at AED 5,000. */
export function priceText(currency: AuditCurrency, env: NodeJS.ProcessEnv = process.env): string | undefined {
  const prices = auditPrices(env);
  const amount = prices[currency];
  if (amount === undefined) return undefined;
  if (currency === 'AED' || currency === 'USD') return formatPrice(currency, amount);
  const aed = prices.AED;
  return aed === undefined ? formatPrice(currency, amount) : `${formatPrice(currency, amount)} (equivalent to ${formatPrice('AED', aed)})`;
}

export function formatPrice(currency: AuditCurrency, amount: number): string {
  const decimals = THREE_DECIMALS.has(currency) ? 3 : 2;
  const text = Number.isInteger(amount) ? amount.toLocaleString('en-US') : amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return currency === 'USD' ? `$${text}` : `${currency} ${text}`;
}
