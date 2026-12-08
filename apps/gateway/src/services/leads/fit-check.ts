/**
 * Form 1, the fit check: decides, from the answers a prospect gives on the public form, whether they look like a good client for Halla AI's consultancy.
 * The verdict is only a first read for a person (it goes at the top of the email); it never blocks a request and never sends anything to the prospect.
 *
 * Hk's direction: there is no hard limit of 50 people. A company with 30 warehouse staff may have a small office, and what matters is the ERP, the departments and the
 * processes. So company size is only a soft signal, office staff count more than total headcount, and a person decides. The first engagement is a paid audit of
 * 5,000 AED (one week, credited toward the implementation if the client confirms within 30 days), so a budget below that is the main "not yet" signal. Every threshold is a named constant here.
 */

import { brand } from '../brand.js';

export const COMPANY_SIZES = ['1-5', '6-15', '16-50', '51-150', '150+'] as const;
export const OFFICE_SIZES = ['1-5', '6-15', '16-50', '51+'] as const;
export const DECIDER_ANSWERS = ['yes', 'shared', 'no'] as const;
export const HOURS_ANSWERS = ['under-5', '5-20', '20-50', 'over-50', 'unsure'] as const;
export const START_ANSWERS = ['this-month', '1-3-months', 'later', 'exploring'] as const;
/** Bands in UAE dirhams. The audit is 5,000 AED and a build is 8,000 to 60,000 AED, so a first engagement is audit plus build: from about 13,000 AED. */
export const BUDGET_ANSWERS = ['under-5000', '5000-15000', '15000-60000', 'over-60000', 'unsure', 'under-1500', '1500-5000', '5000-20000', 'over-20000'] as const;
/** The answers that mean the budget is below the audit price: under 5,000 AED for Halla, under $1,500 for Klaros. */
const BELOW_AUDIT: Record<string, string> = { 'under-5000': 'under 5,000 AED', 'under-1500': 'under $1,500' };
/** Where the information for the task lives today. Messy paper or "not sure" means clean-up work before any automation. */
export const DATA_LOCATION_ANSWERS = ['structured', 'spreadsheets', 'documents', 'paper', 'unsure'] as const;
/** Data privacy, local hosting or security rules the company must follow. "local-hosting" means UAE/GCC hosting, which we set up separately on request. */
export const COMPLIANCE_ANSWERS = ['cloud-ok', 'local-hosting', 'unsure'] as const;
/** GCC countries, and the currency we quote in for each. Anything else is quoted in US dollars. */
export const COUNTRIES = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman', 'United States', 'Other'] as const;

export const QUOTE_CURRENCY: Record<(typeof COUNTRIES)[number], string> = {
  'United Arab Emirates': 'AED',
  'Saudi Arabia': 'SAR',
  Qatar: 'QAR',
  Kuwait: 'KWD',
  Bahrain: 'BHD',
  Oman: 'OMR',
  'United States': 'USD',
  Other: 'USD',
};

export type CompanySize = (typeof COMPANY_SIZES)[number];
export type OfficeSize = (typeof OFFICE_SIZES)[number];
export type Verdict = 'green' | 'amber' | 'red';

export interface FitInput {
  size: CompanySize;
  /** How many of those people work in an office or make decisions (not warehouse, field or shift staff). When given, this is what counts. */
  office?: OfficeSize;
  decider: (typeof DECIDER_ANSWERS)[number];
  /** Every area the prospect ticked for where time or money goes, comma separated. */
  pain: string;
  /** The prospect's own words about the problem. */
  problem: string;
  /** Departments in the company, comma separated. */
  departments?: string;
  hours?: (typeof HOURS_ANSWERS)[number];
  start: (typeof START_ANSWERS)[number];
  budget?: (typeof BUDGET_ANSWERS)[number];
  erp?: string;
  /** One or more of DATA_LOCATION_ANSWERS, separated by commas (the visitor can tick several places). */
  dataLocation?: string;
  compliance?: (typeof COMPLIANCE_ANSWERS)[number];
}

export interface FitResult {
  verdict: Verdict;
  /** Short, plain reasons in the order they matter, for the top of the email. */
  reasons: string[];
}

/** A problem described in fewer characters than this reads as vague ("we want AI"). */
export const SPECIFIC_PROBLEM_MIN_CHARS = 25;
/** This many departments or more means a bigger scoping job. */
export const MANY_DEPARTMENTS = 6;
/** Large ERPs whose integration usually needs extra scoping on the call. */
const HEAVY_ERP = /\b(sap|netsuite|oracle|dynamics)\b/i;

const SIZE_LABEL: Record<CompanySize, string> = {
  '1-5': '1 to 5 people',
  '6-15': '6 to 15 people',
  '16-50': '16 to 50 people',
  '51-150': '51 to 150 people',
  '150+': 'more than 150 people',
};

const DATA_LOCATION_LABEL: Record<(typeof DATA_LOCATION_ANSWERS)[number], string> = {
  structured: 'in business software (CRM, ERP or shop)',
  spreadsheets: 'in spreadsheets',
  documents: 'in emails and digital documents',
  paper: 'on paper or in manual files',
  unsure: 'not sure',
};

/** The valid places in a comma separated answer; null when the answer contains something that is not an option. */
export function parseDataLocations(value: string | undefined): Array<(typeof DATA_LOCATION_ANSWERS)[number]> | null {
  if (!value) return [];
  const parts = value.split(',').map((p) => p.trim()).filter(Boolean);
  const valid = parts.filter((p): p is (typeof DATA_LOCATION_ANSWERS)[number] => (DATA_LOCATION_ANSWERS as readonly string[]).includes(p));
  return valid.length === parts.length ? Array.from(new Set(valid)) : null;
}

export function assessFit(input: FitInput): FitResult {
  const reasons: string[] = [];
  const problem = (input.problem ?? '').trim();
  const departments = (input.departments ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const specific = problem.length >= SPECIFIC_PROBLEM_MIN_CHARS;
  let red = false;
  let amber = false;

  // Size is a soft signal. Office staff count more than total headcount, because warehouse or field staff do not change how many people decide or how complex the processes are.
  const officeBig = input.office === '51+';
  reasons.push(`Size: ${SIZE_LABEL[input.size]}${input.office ? `, ${input.office} of them in the office or deciding` : ''}.`);
  if (input.office === '1-5' || (!input.office && input.size === '1-5')) {
    reasons.push('Very small team: check it can afford the audit.');
    amber = true;
  }
  if (officeBig || (!input.office && input.size === '150+')) {
    reasons.push('Large office: check which departments and decision-makers are involved.');
    amber = true;
  }

  if (departments.length > 0) {
    reasons.push(`Departments (${departments.length}): ${departments.join(', ')}.`);
    if (departments.length >= MANY_DEPARTMENTS) {
      reasons.push('Many departments: a bigger audit to scope.');
      amber = true;
    }
  }

  if (input.erp && input.erp.trim() && !/^none$/i.test(input.erp.trim())) {
    reasons.push(`ERP: ${input.erp.trim()}${HEAVY_ERP.test(input.erp) ? ', needs integration scoping' : ''}.`);
    if (HEAVY_ERP.test(input.erp)) amber = true;
  } else {
    reasons.push('ERP: none.');
  }

  const places = parseDataLocations(input.dataLocation) ?? [];
  if (places.includes('paper')) {
    reasons.push('Data: messy paper or manual files, so expect clean-up work before automating.');
    amber = true;
  } else if (places.includes('unsure')) {
    reasons.push('Data: they are not sure where the information lives, so scope it on the call.');
    amber = true;
  } else if (places.length) {
    reasons.push(`Data: ${places.map((p) => DATA_LOCATION_LABEL[p]).join(', ')}.`);
  }

  if (input.compliance === 'local-hosting') {
    reasons.push(brand().id === 'klaros'
      ? 'Hosting: has specific data or hosting requirements. Standard setup runs on US cloud infrastructure; anything else is scoped on the call.'
      : 'Hosting: must be hosted in the UAE/GCC. Standard setup runs outside the UAE; local hosting is set up separately on request.');
    amber = true;
  } else if (input.compliance === 'unsure') {
    reasons.push('Hosting: not sure about data or hosting rules, so ask on the call.');
  }

  if (input.decider === 'no') {
    reasons.push('Decision: not the decision-maker, gathering information.');
    amber = true;
  } else {
    reasons.push(input.decider === 'yes' ? 'Decision: decides on projects like this.' : 'Decision: decides together with others.');
  }

  if (!specific) {
    reasons.push('Problem: described vaguely.');
    amber = true;
  } else {
    reasons.push('Problem: specific.');
  }

  // Bad signals that, together, mean "not now".
  let bad = 0;
  if (input.hours === 'under-5') {
    reasons.push('Time lost: under 5 hours a week.');
    bad++;
  } else if (!input.hours || input.hours === 'unsure') {
    reasons.push('Time lost: not sure.');
    amber = true;
  } else {
    reasons.push('Time lost: 5 hours a week or more.');
  }

  if (input.budget && BELOW_AUDIT[input.budget]) {
    reasons.push(`Budget: ${BELOW_AUDIT[input.budget]}, below the audit price.`);
    bad++;
  } else if (!input.budget || input.budget === 'unsure') {
    reasons.push('Budget: not stated.');
    amber = true;
  }

  if (input.start === 'exploring') {
    reasons.push('Timing: just exploring.');
    bad++;
  } else if (input.start === 'later') {
    reasons.push('Timing: later.');
    amber = true;
  }

  if (bad >= 2) red = true;
  else if (bad === 1) amber = true;

  const verdict: Verdict = red ? 'red' : amber ? 'amber' : 'green';
  return { verdict, reasons };
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  green: 'GREEN: a good fit. Review it, then arrange a call.',
  amber: 'AMBER: unclear. Call first.',
  red: 'RED: not a fit now. Reply politely.',
};
