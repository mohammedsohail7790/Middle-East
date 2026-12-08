/**
 * Which brand this gateway runs as. The same code serves Halla AI (the default) and Klaros AI: set BRAND=klaros on a Klaros deployment.
 *
 * With BRAND unset everything keeps its Halla value exactly as before (names, e-mail addresses, URLs, AED prices, Arabic reports). A Klaros deployment gets Klaros names and
 * addresses, US-dollar prices, English-only reports and the Klaros audit rates. Every value can still be overridden by the same environment variables as before
 * (PUBLIC_SITE_URL, GATEWAY_PUBLIC_URL, EMAIL_FROM, AUDIT_REPLY_TO, AUDIT_PRICES_JSON, AUDIT_RATE_*), so a deployment can change one thing without a code change.
 */
export type BrandId = 'halla' | 'klaros';

export interface Brand {
  id: BrandId;
  /** The name in e-mails, the PDF and the Stripe product, for example "Halla AI". */
  name: string;
  /** The name of the consultancy side, for example "HallaAI Consultancy". */
  consultancyName: string;
  /** The web domain without "https://", for example "hallaai.com". */
  domain: string;
  /** The address people write to when something goes wrong. */
  supportEmail: string;
  /** The default sender address (EMAIL_FROM overrides it). */
  noreplyEmail: string;
  siteUrl: string;
  gatewayUrl: string;
  /** The logo in the header of automated e-mails, relative to the dashboard base URL. */
  logoPath: string;
  /** The currency the audit is quoted and paid in when nothing else says otherwise. */
  currency: 'AED' | 'USD';
  /** True when audit reports may be written and printed in Arabic. */
  arabic: boolean;
  /** Who the AI draft writes as, and for whom (one sentence). */
  consultantIntro: string;
  /** The fee of the audit in whole currency units, used in the AI prompt. */
  auditFee: number;
  /** Local-hosting wording in the fit check. */
  hostingRegion: string;
}

const HALLA: Brand = {
  id: 'halla',
  name: 'Halla AI',
  consultancyName: 'HallaAI Consultancy',
  domain: 'hallaai.com',
  supportEmail: 'hello@hallaai.com',
  noreplyEmail: 'noreply@hallaai.com',
  siteUrl: 'https://hallaai.com',
  gatewayUrl: 'https://gateway.hallaai.com',
  logoPath: '/logo-halla-dark.png',
  currency: 'AED',
  arabic: true,
  consultantIntro: 'a consultancy in the UAE that designs and builds AI automation for small and medium companies in the Gulf',
  auditFee: 5000,
  hostingRegion: 'the UAE/GCC',
};

const KLAROS: Brand = {
  id: 'klaros',
  name: 'Klaros AI',
  consultancyName: 'Klaros AI Consultancy',
  domain: 'meetklaros.com',
  supportEmail: 'hello@meetklaros.com',
  noreplyEmail: 'noreply@meetklaros.com',
  siteUrl: 'https://meetklaros.com',
  gatewayUrl: 'https://api.meetklaros.com',
  logoPath: '/logo-klaros-dark.png',
  currency: 'USD',
  arabic: false,
  consultantIntro: 'a consultancy in the United States that designs and builds AI automation for small and medium businesses',
  auditFee: 1500,
  hostingRegion: 'the United States',
};

/** The brand named by BRAND. Anything other than "klaros" is Halla, so a typo never turns Halla into something else. */
export function brandFrom(env: NodeJS.ProcessEnv = process.env): Brand {
  return (env.BRAND ?? '').trim().toLowerCase() === 'klaros' ? KLAROS : HALLA;
}

/** Read each time so a test can change process.env.BRAND. */
export const brand = (): Brand => brandFrom();

/** The address in the "From" line: "Halla AI <noreply@hallaai.com>" unless EMAIL_FROM is set. */
export function fromAddress(env: NodeJS.ProcessEnv = process.env): string {
  const b = brandFrom(env);
  return `${b.name} <${env.EMAIL_FROM || b.noreplyEmail}>`;
}

export const siteUrl = (env: NodeJS.ProcessEnv = process.env): string => env.PUBLIC_SITE_URL || brandFrom(env).siteUrl;
export const gatewayUrl = (env: NodeJS.ProcessEnv = process.env): string => env.GATEWAY_PUBLIC_URL || brandFrom(env).gatewayUrl;
