/** The Halla footer, as data. marketing-chrome.ts turns it into HTML, so a link is added or renamed here and nowhere else. */
export type FooterLink = {
  en: string;
  ar: string;
  onclick?: string;
  href?: string;
  accent?: boolean;
};
export type FooterColumn = { h: { en: string; ar: string }; links: FooterLink[] };
export type FooterSection = 'receptionist' | 'consultancy' | 'intelligence';

export const FOOTER_SECTIONS: Record<FooterSection, FooterColumn[]> = {
  receptionist: [
    {
      h: { en: 'Solutions', ar: 'الحلول' },
      links: [
        { en: 'Plans & Pricing', ar: 'الخطط والأسعار', onclick: "go('pricing')" },
        { en: 'How It Works', ar: 'كيف يعمل', onclick: "go('how-it-works')" },
        { en: 'What We Do', ar: 'ماذا نقدم', onclick: "go('features')" },
        {
          en: 'AI vs. Live Agents',
          ar: 'الذكاء الاصطناعي مقابل الموظفين المباشرين',
          onclick: "go('ai-vs-human')",
        },
        { en: 'Integrations', ar: 'التكاملات', onclick: "go('integrations')" },
        { en: 'Compliance', ar: 'الامتثال', onclick: "go('compliance')" },
        { en: 'FAQ', ar: 'الأسئلة الشائعة', onclick: "go('faq')" },
      ],
    },
    {
      h: { en: 'Features', ar: 'الميزات' },
      links: [
        { en: 'Answering Service', ar: 'خدمة الرد على المكالمات', onclick: "goSol('answering')" },
        { en: 'Scheduling', ar: 'جدولة المواعيد', onclick: "goSol('scheduling')" },
        { en: 'Message Taking', ar: 'تدوين الرسائل', onclick: "goSol('messages')" },
        { en: 'Lead Capture', ar: 'جمع العملاء المحتملين', onclick: "goSol('leads')" },
        { en: 'Call Routing', ar: 'توجيه المكالمات', onclick: "goSol('routing')" },
        { en: 'Multi-Lingual', ar: 'متعدد اللغات', onclick: "goSol('multilingual')" },
        { en: 'After Hours', ar: 'خارج ساعات العمل', onclick: "goSol('afterhours')" },
        { en: 'Call Screening', ar: 'فرز المكالمات', onclick: "goSol('screening')" },
      ],
    },
    {
      h: { en: 'Industries', ar: 'القطاعات' },
      links: [
        {
          en: 'Clinics & Medical',
          ar: 'العيادات والمنشآت الطبية',
          onclick: "go('industry-clinics')",
        },
        { en: 'Real Estate', ar: 'العقارات', onclick: "go('industry-realtors')" },
        {
          en: 'Legal & Business Setup',
          ar: 'المحاماة وتأسيس الشركات',
          onclick: "go('industry-legal')",
        },
        {
          en: 'Facilities & AC Maintenance',
          ar: 'صيانة المرافق والتكييف',
          onclick: "go('industry-hvac')",
        },
        {
          en: 'Hotels & Restaurants',
          ar: 'الفنادق والمطاعم',
          onclick: "go('industry-hospitality')",
        },
        { en: 'Automotive', ar: 'السيارات', onclick: "go('industry-automotive')" },
        { en: 'Schools & Training', ar: 'المدارس والتدريب', onclick: "go('industry-education')" },
        {
          en: 'Insurance & Mortgage',
          ar: 'التأمين والتمويل العقاري',
          onclick: "go('industry-insurance')",
        },
        {
          en: 'See All Industries →',
          ar: 'عرض جميع القطاعات ←',
          onclick: "goInd('all')",
          accent: true,
        },
      ],
    },
    {
      h: { en: 'Resources', ar: 'الموارد' },
      links: [
        { en: 'ROI Calculator', ar: 'حاسبة العائد على الاستثمار', onclick: "go('roi')" },
        { en: 'Blog', ar: 'المدونة', onclick: "go('blog')" },
        { en: 'Call Forwarding', ar: 'تحويل المكالمات', onclick: "go('forwarding')" },
        { en: 'Compare AI Receptionists', ar: 'قارن موظفي الاستقبال الذكيين', onclick: "go('compare-gcc')" },
        { en: 'Case Study: Medluxe Travel', ar: 'دراسة حالة: Medluxe Travel', onclick: "go('case-study-medluxe')" },
        { en: 'AI Receptionist in the UAE', ar: 'موظف استقبال ذكي في الإمارات', onclick: "go('uae')" },
        { en: 'AI Receptionist in Saudi Arabia', ar: 'موظف استقبال ذكي في السعودية', onclick: "go('saudi-arabia')" },
      ],
    },
  ],
  consultancy: [
    {
      h: { en: 'Services', ar: 'الخدمات' },
      links: [
        { en: 'AI Business Automation', ar: 'أتمتة الأعمال بالذكاء الاصطناعي', onclick: "go('svc-operations')" },
        { en: 'Opportunity Audit', ar: 'تدقيق الفرص', onclick: "go('audit-info')" },
        { en: 'Case Study: Medluxe Travel', ar: 'دراسة حالة: Medluxe Travel', onclick: "go('case-study-medluxe')" },
        { en: 'AI Receptionist in the UAE', ar: 'موظف استقبال ذكي في الإمارات', onclick: "go('uae')" },
        { en: 'AI Receptionist in Saudi Arabia', ar: 'موظف استقبال ذكي في السعودية', onclick: "go('saudi-arabia')" },
        { en: 'How We Work', ar: 'كيف نعمل', onclick: "scrollToConsultSection('consult-how')" },
      ],
    },
    {
      h: { en: 'Why Halla', ar: 'لماذا هالة' },
      links: [
        {
          en: 'vs. Doing It Yourself',
          ar: 'مقارنة بالقيام بذلك بنفسك',
          onclick: "scrollToConsultSection('consult-why')",
        },
        {
          en: 'vs. Traditional Agencies',
          ar: 'مقارنة بالوكالات التقليدية',
          onclick: "scrollToConsultSection('consult-why')",
        },
        {
          en: 'Our AI Receptionist',
          ar: 'موظف الاستقبال الذكي لدينا',
          onclick: "switchSection('receptionist')",
        },
      ],
    },
    {
      h: { en: 'Get Started', ar: 'ابدأ الآن' },
      links: [{ en: 'Book a Call', ar: 'احجز مكالمة', onclick: "go('consult-signup')" }],
    },
  ],
  intelligence: [
    {
      h: { en: 'Product', ar: 'المنتج' },
      links: [
        { en: 'Features', ar: 'الميزات', onclick: "scrollToIntelSection('intel-features')" },
        { en: 'Pricing', ar: 'الأسعار', onclick: "scrollToIntelSection('intel-pricing')" },
        { en: 'FAQ', ar: 'الأسئلة الشائعة', onclick: "scrollToIntelSection('intel-faq')" },
      ],
    },
    {
      h: { en: 'Why HallaAI', ar: 'لماذا HallaAI' },
      links: [
        { en: 'How It Works', ar: 'كيف يعمل', onclick: "scrollToIntelSection('intel-how')" },
        {
          en: 'Our AI Receptionist',
          ar: 'موظف الاستقبال الذكي لدينا',
          onclick: "switchSection('receptionist')",
        },
        {
          en: 'HallaAI Consultancy',
          ar: 'استشارات HallaAI',
          onclick: "switchSection('consultancy')",
        },
      ],
    },
    {
      h: { en: 'Get Started', ar: 'ابدأ الآن' },
      links: [
        { en: 'Book a Call', ar: 'احجز مكالمة', onclick: "go('consult-signup')" },
        { en: 'Sign In', ar: 'تسجيل الدخول', href: 'https://meetklaros.com/login' },
      ],
    },
  ],
};

/** Shown in every section, in the last column. */
export const FOOTER_COMPANY: FooterColumn = {
  h: { en: 'Company', ar: 'الشركة' },
  links: [
    { en: 'About Us', ar: 'من نحن', onclick: "go('about')" },
    { en: 'Privacy Policy', ar: 'سياسة الخصوصية', onclick: "go('privacy')" },
    { en: 'Security', ar: 'الأمان', onclick: "go('security')" },
    { en: 'Terms of Use', ar: 'شروط الاستخدام', onclick: "go('terms')" },
    { en: 'Contact Us', ar: 'تواصل معنا', onclick: "go('contact')" },
  ],
};
