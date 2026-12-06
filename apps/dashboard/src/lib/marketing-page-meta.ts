/**
 * Search title and description for every public marketing page (HallaAI SEO and AI-bot setup, December 2026).
 * Titles are 60 characters or fewer and descriptions 155 or fewer; marketing-metadata.test.ts checks every pair.
 * Facts match the FAQ master copy: prices are in AED excluding VAT, and no service is refundable.
 */
export const PAGE_META: Record<string, [string, string]> = {
  consultancy: ["HallaAI - AI Receptionist, Automation & Consultancy", "HallaAI builds AI systems for GCC businesses: a 24/7 Arabic and English AI receptionist, workflow automation and a fixed-price AI audit."],
  home: ["AI Receptionist in Arabic & English for GCC Businesses", "A 24/7 AI receptionist that answers calls and WhatsApp in Arabic and English, books appointments and emails summaries. 14-day free trial."],
  pricing: ["AI Receptionist Pricing in AED - HallaAI", "Plans from AED 150 per month, excluding VAT. 14-day free trial, no credit card. Extra minutes AED 0.40 on every plan."],
  "how-it-works": ["How the AI Receptionist Works: Live in 15 Minutes", "Forward your number, set your hours and rules, and the AI receptionist starts answering in Arabic and English in under 15 minutes."],
  features: ["AI Receptionist Features: Calls, WhatsApp, Booking", "Answering, appointment booking, message taking and call routing in Arabic and English, with a summary emailed after every call."],
  integrations: ["AI Receptionist Integrations: Calendar, CRM, Zapier", "Connect Calendly, Google Calendar, Outlook, HubSpot and Salesforce, plus 5,000+ more apps through Zapier."],
  compliance: ["AI Call Recording & Data Protection in the UAE and KSA", "How HallaAI handles call recording consent, AI disclosure and personal data under UAE and Saudi law. General information, not legal advice."],
  security: ["Data Security at HallaAI: Encryption and Access", "Encryption in transit and at rest, restricted staff access, and in-country data storage where the law requires it."],
  faq: ["HallaAI FAQ: Pricing, Languages, Data and Setup", "Answers on HallaAI's AI receptionist, automation and consultancy: prices in AED, languages, data location, free trial and refunds."],
  intelligence: ["AI Business Automation for GCC Companies - HallaAI", "Automations built around one job: leads into your CRM, invoice reminders, lead scoring. AED 5,000 for ready-made builds, about 10 days."],
  "ai-consultancy": ["AI Consultancy and Opportunity Audit - HallaAI", "A fixed-price AI audit in 1 week for AED 5,000, then a roadmap with a fixed build price for every opportunity. Credited toward your build."],
  "audit-info": ["AI Opportunity Audit: AED 5,000, Delivered in 1 Week", "A prioritised AI roadmap with payoff estimates and fixed build prices, valid for 30 days. Start with a free 3-minute fit check."],
  about: ["About HallaAI - AI Systems for Middle East Businesses", "HallaAI is operated by Vertex Connect, a trading name of Clean Room LLC in North Carolina, USA, serving businesses across the GCC."],
  contact: ["Contact HallaAI - Talk to the Team", "Email hello@hallaai.com. We reply within 1 business day. Live chat 9am to 5pm UAE time, Monday to Friday."],
  "industry-clinics": ["AI Receptionist for Clinics in the UAE and Saudi Arabia", "Book patients, answer fees and hours, and route urgent calls in Arabic and English. No medical advice. In-country data storage available."],
  "industry-legal": ["AI Receptionist for Law and Business-Setup Firms", "Capture matter details and conflict-check names, flag urgent hearings, and book consultations in Arabic and English."],
  "industry-insurance": ["AI Receptionist for Insurance and Mortgage Brokers", "Collect cover type, renewal date and mortgage details 24/7 in Arabic and English. Quotes and advice stay with your licensed team."],
  "industry-realtors": ["AI Receptionist for Real Estate Brokerages, Gulf", "Qualify buyers and tenants by area, budget and timeline, then book viewings into your agents' calendars in Arabic and English."],
  "industry-education": ["AI Receptionist for Schools and Training Institutes", "Capture admissions enquiries, book school tours and answer fee and curriculum questions in Arabic and English, at any hour."],
  "industry-hospitality": ["AI Receptionist for Hotels and Restaurants in the GCC", "Take reservations and route group and event enquiries 24/7 in Arabic and English, with details captured for your team."],
  "industry-automotive": ["AI Receptionist for Car Dealers, Rental and Service", "Book test drives, rental enquiries and service slots in Arabic and English, and flag breakdown calls to your team."],
  // Pages the SEO document does not list: written the same way.
  "industries-all": ["AI Receptionist by Industry - HallaAI", "Set up for clinics, law firms, insurance brokers, real estate, schools, hotels, car dealers and facilities teams, answering in Arabic and English."],
  "industry-hvac": ["AI Receptionist for Facilities and AC Maintenance", "Answer service requests, separate contract and one-off jobs, and route emergency call-outs to your on-call team in Arabic and English."],
  solutions: ["AI Receptionist Solutions: Eight Ways It Helps - HallaAI", "Answering service, appointment booking, message taking, call routing, multilingual answering, after-hours handling, call screening and lead capture."],
  "solutions-answering": ["24/7 AI Answering Service in Arabic & English - HallaAI", "An AI receptionist that answers every call day and night in Arabic and English, with no hold music and no voicemail. 14-day free trial."],
  "solutions-scheduling": ["AI Appointment Scheduling for Calls - HallaAI", "Books, reschedules and cancels appointments in your calendar while the caller is on the line. 14-day free trial, no credit card."],
  "solutions-messages": ["AI Message Taking and Voicemail Transcription - HallaAI", "Takes detailed messages, transcribes them and sends a summary to your team by email and phone after every call."],
  "solutions-routing": ["AI Call Routing and Forwarding - HallaAI", "Routes calls by intent, time of day and urgency, so an emergency reaches your team at once and routine calls are handled for you."],
  "solutions-multilingual": ["Multilingual AI Call Answering in Arabic & English - HallaAI", "Detects the caller's language and switches between Arabic, English, Urdu, French, Mandarin, Russian and Farsi without a transfer."],
  "solutions-afterhours": ["After-Hours Call Handling with AI - HallaAI", "Keeps answering when your office is closed: takes messages, books appointments and escalates urgent cases to your team."],
  "solutions-screening": ["AI Call Screening and Spam Blocking - HallaAI", "Detects spam and robocalls and drops them in seconds. Spam calls are never charged. 14-day free trial, no credit card."],
  "solutions-leads": ["AI Lead Capture and Qualification for Calls - HallaAI", "Asks your qualifying questions, scores each caller and sends the lead to your CRM, day and night, in Arabic and English."],
  "svc-operations": ["Operations Automation by HallaAI Consultancy", "An AI engineer maps how a job runs today, builds the automation around it and connects it to your tools. About 10 days, AED 5,000."],
  "fit-check": ["Free 3-Minute Fit Check for Your Business - HallaAI", "Answer a few quick questions about your company and we reply by email. No account, no password, no obligation."],
  blog: ["HallaAI Blog: AI Receptionist and Automation in the GCC", "Guides on AI receptionists, call handling, pricing, CRM integrations and AI disclosure for GCC businesses."],
  "blog-emergency": ["How to Handle Emergency Calls with an AI Receptionist", "How to define an emergency, set up emergency routing and make sure urgent calls reach your on-call team within minutes."],
  "blog-ai-disclosure": ["AI Disclosure and Call Recording: What to Tell Callers", "What to say to callers about AI and call recording, and how to stay transparent with customers in the UAE and Saudi Arabia."],
  "blog-crm-integrations": ["7 CRM Integrations for an AI Receptionist - HallaAI", "What each of seven CRM integrations does for an AI receptionist, and how captured leads reach your pipeline, directly or through Zapier."],
  "blog-per-minute": ["Per-Minute vs Per-Call Pricing for AI Receptionists", "A worked example in AED of why per-minute pricing can be fairer than per-call pricing for an AI receptionist."],
  forwarding: ["Set Up Call Forwarding to HallaAI in Minutes", "Step-by-step instructions for forwarding your calls to HallaAI from your carrier or phone system, so the AI receptionist can start answering."],
  "ai-vs-human": ["AI vs Human Receptionist: Cost and Coverage - HallaAI", "A cost and coverage comparison of an AI receptionist and a human receptionist, with prices in AED."],
  "vs-smith": ["HallaAI vs Smith.ai: Pricing, Languages, Coverage", "How HallaAI compares with Smith.ai on pricing, languages, Arabic support and 24/7 coverage."],
  "vs-ruby": ["HallaAI vs Ruby Receptionists: Pricing and Languages", "How HallaAI compares with Ruby on pricing, languages, Arabic support and 24/7 coverage."],
  roi: ["AI Receptionist ROI Calculator - HallaAI", "Estimate what missed calls cost your business each month and what an AI receptionist could return, in AED."],
  privacy: ["Privacy Policy - HallaAI", "How HallaAI collects, uses and protects personal data across the AI receptionist, automation and consultancy services."],
  terms: ["Terms of Use - HallaAI", "The terms that cover all three HallaAI services: AI receptionist, AI business automation and AI consultancy."],
};

/** Pages that must stay out of search whatever the language: private links that open from an email, and the consultation sign-up. */
export const PRIVATE_IDS = new Set(["audit", "audit-pay", "audit-paid", "consult-signup"]);
