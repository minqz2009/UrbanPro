import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ClipboardList, Mail, PhoneCall } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { translate as t } from '../i18n';
import { formatAustralianPhone } from '../services/contactPhone';
import { hasQuoteContact, quoteDelivery, sendQuoteRequest } from '../services/quotes';
import { quoteReveal } from './ServiceMotion';
import './ServiceQuoteForm.css';

type Service = 'Building' | 'Plumbing' | 'Electrical';

const quoteSectionId = 'service-quote-request';

export function scrollToServiceQuote() {
  const section = document.getElementById(quoteSectionId);
  if (!section) return;
  section.querySelector('h2')?.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}

export function ServiceQuoteButton() {
  return (
    <button type="button" className="service-quote-trigger" onClick={scrollToServiceQuote} aria-controls={quoteSectionId}>
      <ClipboardList size={20} aria-hidden="true" />
      {t("Send Us a Quote")}
      <ArrowDown size={18} aria-hidden="true" />
    </button>
  );
}

export function ServiceQuoteForm({ service, phones, email, intro, business }: {
  service: Service;
  phones: string[];
  email: string;
  intro?: ReactNode;
  business?: ReactNode;
}) {
  const label = t("Get a quote");
  const animate = !useReducedMotion();
  const location = useLocation();
  const { endpoint, localPreview } = quoteDelivery();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'contact' | 'invalid' | 'error'>('idle');
  const inFlight = useRef(false);
  const confirmation = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus();
  }, [status]);

  useEffect(() => {
    if (!location.state?.quoteRequested) return;
    const frame = requestAnimationFrame(scrollToServiceQuote);
    return () => cancelAnimationFrame(frame);
  }, [location.key, location.state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endpoint || inFlight.current) return;

    const values = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([key, value]) => [key, String(value).trim()]),
    );
    if (!hasQuoteContact(values.phone, values.email)) {
      setStatus('contact');
      event.currentTarget.querySelector<HTMLInputElement>('[name="phone"]')?.focus();
      return;
    }
    if (!values.name || !values.suburb || !values.details) {
      setStatus('invalid');
      return;
    }

    inFlight.current = true;
    setStatus('sending');
    try {
      await sendQuoteRequest(endpoint, { ...values, service, subject: `UrbanPro ${service} quote request` });
      setStatus('sent');
    } catch {
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <section id={quoteSectionId} className="service-quote" data-service={service} aria-labelledby="service-quote-heading">
      <div className="container service-quote-layout">
        <motion.div className="service-quote-contact" {...quoteReveal(animate)}>
          <h2 id="service-quote-heading" tabIndex={-1}>{label}</h2>
          <p>{intro ?? t("Tell us what you need and where the job is. We’ll get in touch to discuss it.")}</p>
          <div className="service-quote-links">
            {Array.from(new Set(phones.filter(Boolean))).map(phone => (
              <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`}><PhoneCall size={19} aria-hidden="true" />{formatAustralianPhone(phone)}</a>
            ))}
            {email && <a href={`mailto:${email}${service === 'Electrical' ? '?subject=Electrical%20enquiry' : ''}`}><Mail size={19} aria-hidden="true" />{email}</a>}
          </div>
          {business && <p className="service-quote-business">{business}</p>}
        </motion.div>
        {status === 'sent' ? (
        <p className="service-quote-notice" ref={confirmation} tabIndex={-1}>
          {t(localPreview ? "Test request saved locally." : "Thanks, we’ve received your quote request.")}
        </p>
      ) : endpoint ? (
        <motion.form className="service-quote-form" onSubmit={submit} aria-label={label} aria-busy={status === 'sending'} {...quoteReveal(animate, 0.18)}>
          <label>{t("Name")}<input name="name" autoComplete="name" maxLength={100} placeholder={t("Your name")} required /></label>
          <label>{t("Phone number")}<input name="phone" type="tel" autoComplete="tel" maxLength={32} placeholder={t("e.g. 0400 123 456")} aria-describedby="service-quote-contact-rule" /></label>
          <label>{t("Suburb")}<input name="suburb" autoComplete="address-level2" maxLength={100} placeholder={t("Your suburb")} required /></label>
          <label>{t("Email")}<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" aria-describedby="service-quote-contact-rule" /></label>
          <p id="service-quote-contact-rule" className="service-quote-wide service-quote-rule" role={status === 'contact' ? 'alert' : undefined}>{t("Enter a phone number or email address.")}</p>
          <label className="service-quote-wide">{t("What needs doing?")}<textarea name="details" maxLength={2000} rows={4} required /></label>
          {status === 'invalid' && <p className="service-quote-wide" role="alert">{t("Please fill in all required fields.")}</p>}
          {status === 'error' && <p className="service-quote-wide" role="alert">{t("Your request could not be submitted. Please try again or use Email Us.")}</p>}
          <button className="service-quote-submit service-quote-wide" type="submit" disabled={status === 'sending'}>
            {t(status === 'sending' ? "Submitting…" : "Submit quote request")} <ArrowRight size={19} aria-hidden="true" />
          </button>
        </motion.form>
        ) : <p className="service-quote-notice">{t("Online quotes are unavailable. Please call or use Email Us.")}</p>}
      </div>
    </section>
  );
}
