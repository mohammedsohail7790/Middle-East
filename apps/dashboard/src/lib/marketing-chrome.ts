import { FOOTER_COMPANY, FOOTER_SECTIONS, type FooterColumn, type FooterLink, type FooterSection } from "@/lib/marketing-chrome-data";
import { escapeHtml } from "@/lib/marketing-faq";

/**
 * The header and footer of the Halla marketing site, built from typed data (marketing-chrome-data.ts) instead of being hand-copied into marketing-body.html.
 * marketing-body.html holds a marker, <!--chrome:footer-->, and expandChromeMarkers replaces it with the finished footer, in the same way the FAQ markers work.
 * Every link keeps its onclick handler, so the in-page navigation, language switch and currency switch in halla_main.js behave exactly as before;
 * linkifySource then gives each one a real href for search engines.
 */
const both = (en: string, ar: string) => `<span class="lang-en">${escapeHtml(en)}</span><span class="lang-ar">${escapeHtml(ar)}</span>`;

function renderLink(l: FooterLink): string {
  const attrs = l.href
    ? `href="${escapeHtml(l.href)}" target="_blank" rel="noopener"`
    : `href="javascript:void(0)" onclick="${escapeHtml(l.onclick ?? "")}"`;
  return `<a class="flink${l.accent ? " flink-accent" : ""}" ${attrs}>${both(l.en, l.ar)}</a>`;
}

function renderColumn(c: FooterColumn): string {
  return `<div class="footer-col"><h5>${both(c.h.en, c.h.ar)}</h5>${c.links.map(renderLink).join("")}</div>`;
}

export function renderFooter(): string {
  const groups = (Object.keys(FOOTER_SECTIONS) as FooterSection[])
    .map((s) => `<div class="footer-group" data-section="${s}">${FOOTER_SECTIONS[s].map(renderColumn).join("")}</div>`)
    .join("");
  return `<footer>
<div class="container">
<div class="footer-cta">
<div class="footer-cta-copy"><h3>${both("Ready to put your business on autopilot?", "هل أنت مستعد لتشغيل أعمالك تلقائيًا؟")}</h3><p>${both("Tell us how your business runs today. We will show you what can be automated, in a 30-minute call.", "أخبرنا كيف تعمل شركتك اليوم، وسنريك ما يمكن أتمتته خلال مكالمة مدتها 30 دقيقة.")}</p></div>
<a class="btn btn-blue" id="footerPrimaryCta" href="javascript:void(0)" onclick="navPrimaryCtaClick()">${both("Book a Call", "احجز مكالمة")} →</a>
</div>
<div class="footer-grid">
<div class="footer-brand">
<div class="footer-logo"><img class="brand-logo-img" src="/logo-halla-light.png" alt="HallaAI" width="275" height="150"></div>
<p>${both("End-to-end AI systems for businesses: AI consultancy, business automation and a 24/7 AI receptionist.", "أنظمة ذكاء اصطناعي متكاملة للشركات: استشارات، وأتمتة أعمال، وموظف استقبال ذكي على مدار الساعة.")}</p>
</div>
${groups}
${renderColumn(FOOTER_COMPANY)}
</div>
<div class="footer-bottom">
<div class="footer-legal">
<div>${both("© 2026 HallaAI – End-to-End AI Systems & Implementation Agency. All rights reserved.", "© 2026 HallaAI – وكالة أنظمة ذكاء اصطناعي متكاملة وتنفيذ. جميع الحقوق محفوظة.")}</div>
<div class="footer-powered">${both("Powered by Clean Room LLC (dba Vertex Connect)", "بدعم من Clean Room LLC (وتعمل باسم Vertex Connect)")}</div>
<div class="footer-data"><strong>${both("Data location:", "موقع البيانات:")}</strong> ${both("By default, everything runs on standard cloud infrastructure and OpenAI, outside the UAE. UAE hosting is available on request, set up separately for your business with a UAE-based AI provider.", "افتراضيًا، يعمل كل شيء على بنية سحابية قياسية وOpenAI خارج الإمارات. والاستضافة داخل الإمارات متاحة عند الطلب، وتُعدّ بشكل منفصل لشركتك مع مزوّد ذكاء اصطناعي في الإمارات.")}</div>
</div>
</div>
</div>
</footer>`;
}

/** Replaces <!--chrome:footer--> in the page body with the footer. */
export function expandChromeMarkers(bodyHtml: string): string {
  return bodyHtml.replace(/<!--chrome:footer-->/g, () => renderFooter());
}
