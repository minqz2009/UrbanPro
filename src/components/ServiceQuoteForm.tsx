import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ClipboardList } from 'lucide-react';
import { translate as t } from '../i18n';
import { quoteDelivery, sendQuoteRequest } from '../services/quotes';
import './ServiceQuoteForm.css';

type Service = 'Building' | 'Plumbing' | 'Electrical';

const quoteSectionId = 'service-quote-request';

export function ServiceQuoteButton() {
  function scrollToQuote() {
    const section = document.getElementById(quoteSectionId);
    if (!section) return;
    section.querySelector('h2')?.focus({ preventScroll: true });
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }

  return (
    <button type="button" className="service-quote-trigger" onClick={scrollToQuote} aria-controls={quoteSectionId}>
      <ClipboardList size={20} aria-hidden="true" />
      {t("Send Us a Quote")}
      <ArrowDown size={18} aria-hidden="true" />
    </button>
  );
}

export function ServiceQuoteForm({ service }: { service: Service }) {
  const label = t("Send Us a Quote Request");
  const { endpoint, localPreview } = quoteDelivery();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'invalid' | 'error'>('idle');
  const inFlight = useRef(false);
  const confirmation = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endpoint || inFlight.current) return;

    const values = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([key, value]) => [key, String(value).trim()]),
    );
    if (!values.name || !values.phone || !values.suburb || !values.details) {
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
      <h2 id="service-quote-heading" tabIndex={-1}>{label}</h2>
      {status === 'sent' ? (
        <p className="service-quote-notice" ref={confirmation} tabIndex={-1}>
          {t(localPreview ? "Test request saved locally." : "Thanks, we’ve received your quote request.")}
        </p>
      ) : endpoint ? (
        <form className="service-quote-form" onSubmit={submit} aria-label={label} aria-busy={status === 'sending'}>
          <label>{t("Name")}<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>{t("Phone number")}<input name="phone" type="tel" autoComplete="tel" maxLength={32} required /></label>
          <label>{t("Suburb")}<input name="suburb" autoComplete="address-level2" maxLength={100} required /></label>
          <label>{t("Email (optional)")}<input name="email" type="email" autoComplete="email" maxLength={254} /></label>
          <label className="service-quote-wide">{t("What needs doing?")}<textarea name="details" maxLength={2000} rows={4} required /></label>
          {status === 'invalid' && <p className="service-quote-wide" role="alert">{t("Please fill in all required fields.")}</p>}
          {status === 'error' && <p className="service-quote-wide" role="alert">{t("Your request could not be submitted. Please try again or use Email Us.")}</p>}
          <button className="service-quote-submit service-quote-wide" type="submit" disabled={status === 'sending'}>
            {t(status === 'sending' ? "Submitting…" : "Submit quote request")}
          </button>
        </form>
      ) : <p className="service-quote-notice">{t("Online quotes are unavailable. Please call or use Email Us.")}</p>}
    </section>
  );
}
