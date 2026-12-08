import { Router } from 'express';
import { asyncHandler } from '../../middleware/error-handler.js';
import { createRateLimit } from '../../middleware/rate-limit-factory.js';
import { validate } from '../../middleware/validation.js';
import { logger } from '../logger.js';
import { renderBrandedEmail, renderCallout, renderDetailList, renderQuote, renderSummaryStrip, stripToPlainText } from '../automation/email-template.js';
import { Resend } from 'resend';
import { recordLead } from '../consultancy/lead-store.js';
import { throwIfRejected } from '../email-delivery.js';
import { brand, fromAddress } from '../brand.js';
const SUPPORT = brand().supportEmail;

/** What the team calls this request: Halla's is a "diagnostic call", Klaros's is "Book a Call". */
const CALL_WORDING = brand().id === 'klaros'
  ? { headline: 'A visitor asked to book a call', label: 'Book a Call', eyebrow: 'New Book a Call request', wants: 'wants to book a call', subject: 'New Book a Call Request' }
  : { headline: 'A visitor asked for a free diagnostic call', label: 'Diagnostic call', eyebrow: 'New diagnostic call request', wants: 'wants a diagnostic call', subject: 'New Diagnostic Call Request' };

// Public, unauthenticated endpoint — throttle per IP to prevent spam/cost-exhaustion abuse.
const consultRequestRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many requests. Please try again later or email ' + SUPPORT + ' directly.',
});

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
// CONSULT_LEAD_EMAIL takes one or more addresses separated by commas (so Hk and the owner both get the mail); Resend needs them as a list, not one text.
const LEAD_NOTIFICATION_TO = (process.env.CONSULT_LEAD_EMAIL || brand().supportEmail)
  .split(',')
  .map((address) => address.trim())
  .filter((address) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address));

const consultRequestBodySchema = {
  body: {
    name: { type: 'string', required: true, minLength: 1, maxLength: 200 },
    email: { type: 'email', required: true },
    phone: { type: 'string', required: false, maxLength: 40 },
    business: { type: 'string', required: false, maxLength: 200 },
    priority: { type: 'string', required: false, maxLength: 200 },
    notes: { type: 'string', required: false, maxLength: 2000 },
  },
  allowOnlyBody: ['name', 'email', 'phone', 'business', 'priority', 'notes'],
};

/**
 * Public (unauthenticated) endpoint for the Halla AI Consultancy marketing
 * site's "Book a Diagnostic Call" form. No tenant context exists yet — this
 * is a pre-signup lead, so the only side effect is an email notification.
 */
export function createPublicConsultRequestRouter(): Router {
  const router = Router();

  router.post(
    '/',
    consultRequestRateLimit,
    validate(consultRequestBodySchema),
    asyncHandler(async (req: any, res: any) => {
      const { name, email, phone, business, priority, notes } = req.body as {
        name: string;
        email: string;
        phone?: string;
        business?: string;
        priority?: string;
        notes?: string;
      };

      if (!resend) {
        logger.error('[ConsultRequest] RESEND_API_KEY not configured — cannot deliver lead');
        res.status(503).json({
          error: 'Email delivery is not configured. Please email ' + SUPPORT + ' directly.',
        });
        return;
      }

      // Keep the prospect in the pipeline too, in the background; a failure is logged and never affects the visitor.
      void recordLead({ source: 'consult_request', company: business, contact_name: name, email, phone, answers: { business, priority, notes }, notes: null });

      // The website's Contact page posts here too, marking itself with a "General enquiry" priority.
      const isContactMessage = typeof priority === 'string' && priority.startsWith('General enquiry');

      const contactRows = [
        { label: 'Name', value: name },
        { label: 'Email', value: email },
        { label: 'Phone', value: phone || '—' },
        { label: 'Business', value: business || '—' },
      ];
      const headline = isContactMessage ? 'A visitor sent a message from the website' : CALL_WORDING.headline;
      const bodyHtml =
        renderCallout({ tone: 'info', label: isContactMessage ? 'Contact page' : CALL_WORDING.label, headline, points: ['Reply within one working day.'] })
        + (isContactMessage ? '' : renderSummaryStrip([
          { label: 'Business', value: business || 'Not given' },
          { label: 'Main priority', value: priority || 'Not given' },
          { label: 'Phone', value: phone || 'Not given' },
        ]))
        + (notes ? renderQuote(isContactMessage ? 'Their message' : 'What they told us', notes) : '')
        + renderDetailList(contactRows, 'Contact details');

      const html = renderBrandedEmail({
        eyebrow: isContactMessage ? 'New contact message' : CALL_WORDING.eyebrow,
        title: isContactMessage
          ? `${name} sent a message`
          : business ? `${business} ${CALL_WORDING.wants}` : `${name} ${CALL_WORDING.wants}`,
        preheader: `${name}, ${email}${business ? `, ${business}` : ''}`,
        bodyHtml,
        ctaLabel: `Reply to ${name.split(/\s+/)[0]}`,
        ctaUrl: `mailto:${encodeURIComponent(email)}`,
      });

      try {
        throwIfRejected(await resend.emails.send({
          from: fromAddress(),
          to: LEAD_NOTIFICATION_TO,
          replyTo: email,
          subject: isContactMessage ? `New Contact Message — ${name}` : `${CALL_WORDING.subject} — ${business || name}`,
          html,
          text: stripToPlainText(html),
        }));
      } catch (error) {
        logger.error(
          '[ConsultRequest] Failed to send lead notification email',
          undefined,
          error instanceof Error ? error : new Error(String(error))
        );
        res.status(502).json({ error: 'Could not deliver your request. Please email ' + SUPPORT + ' directly.' });
        return;
      }

      res.status(200).json({ ok: true });
    })
  );

  return router;
}
