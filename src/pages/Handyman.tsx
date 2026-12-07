import { groupPage, handymanPage, translate, type Language } from '../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ClipboardCheck, Drill, Home, Mail, MapPin, Menu, Pause, Phone, Play, X } from 'lucide-react';
import { HANDYMAN_LINKS, handymanImage } from '../handymanContent';
import type { HandymanContent } from '../handymanContent';
import { Icon } from '../icons';

const ease = [0.22, 1, 0.36, 1] as const;

export function HandymanPage({ content, abn, quoteEndpoint, localPreview = false, staticRender = false, language = 'en' }: {
  content: HandymanContent;
  abn: string;
  quoteEndpoint?: string;
  localPreview?: boolean;
  staticRender?: boolean;
  language?: Language;
}) {
  const t = (value: string) => translate(value, language);
  const otherLanguage = language === 'zh' ? 'en' : 'zh';
  const groupLinks = HANDYMAN_LINKS.map(({ label, href }) => ({
    label: t(label), href: groupPage(href.replace('/#', '') || '/', language),
  }));
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 48);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [phoneMissing, setPhoneMissing] = useState(false);
  const [quoteStatus, setQuoteStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const quoteInFlight = useRef(false);
  const quoteConfirmation = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = quoteConfirmation.current;
    if (quoteStatus !== 'sent' || !heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [quoteStatus]);

  const reduceMotion = useReducedMotion();
  const animate = !reduceMotion && !staticRender;
  const reveal = {
    initial: animate ? { opacity: 0, y: 28 } : false as const,
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.85, ease },
  };
  const projectGroups = new Map<string, HandymanContent['projects']>();
  for (const project of content.projects.filter(project => project.title.trim())) {
    const category = project.category?.trim() ?? '';
    const group = projectGroups.get(category) ?? [];
    group.push(project);
    projectGroups.set(category, group);
  }
  const projects = Array.from(projectGroups.values()).flat();
  const headingParts = content.heroHeading.split(language === 'zh' ? /(房屋维修)/ : /(\bhandyman\b)/i);
  const callLink = `tel:${content.phone.replaceAll(' ', '')}`;
  const nav = [
    { href: '#services', label: t("Services") },
    ...(projects.length ? [{ href: '#projects', label: t("Projects") }] : []),
  ];

  async function requestQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quoteEndpoint || quoteInFlight.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (!String(values.phone).trim()) {
      setPhoneMissing(true);
      setQuoteStatus('idle');
      return;
    }
    setPhoneMissing(false);
    quoteInFlight.current = true;
    setQuoteStatus('sending');
    try {
      const response = await fetch(quoteEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Quote was not accepted');
      const receipt = await response.json();
      if (receipt?.success !== true && receipt?.ok !== true) throw new Error('Quote was not accepted');
      setQuoteStatus('sent');
    } catch {
      setQuoteStatus('error');
    } finally {
      quoteInFlight.current = false;
    }
  }

  return (
    <div className="handyman">
      <header className={scrolled || menuOpen ? 'hm-header hm-header-elevated' : 'hm-header'}>
        <div className="container hm-header-inner">
          <a className="hm-brand" href="#top">
            Urban<span>Pro</span>
          </a>
          <nav aria-label={t("Handyman")} className="hm-desktop-nav">
            {nav.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
            <a href={groupLinks[0].href}>{t("UrbanPro Group")}</a>
          </nav>
          <a className="hm-button hm-header-phone" href={callLink} aria-label={`${t("Call")} ${content.phone}`}>
            <span aria-hidden="true">{t("CALL")}</span>
            <span className="hm-header-phone-number" aria-hidden="true">
              {content.phone.split('').map((character, index) =>
                /[0-9]/.test(character)
                  ? <span className="hm-phone-digit" key={index}
                      style={{ '--digit-delay': `${index * 60}ms` } as CSSProperties}>{character}</span>
                  : character
              )}
            </span>
          </a>
          <a className="language-switch" href={handymanPage(otherLanguage)}
            hrefLang={otherLanguage === 'zh' ? 'zh-Hans' : 'en'} lang={otherLanguage === 'zh' ? 'zh-Hans' : 'en'}>
            {otherLanguage === 'zh' ? '中文' : 'English'}
          </a>
          <button type="button" className="hm-menu-toggle"  aria-label={menuOpen ? t("Close navigation") : t("Open navigation")}
            aria-expanded={menuOpen} aria-controls={menuOpen ? 'hm-mobile-nav' : undefined} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && <motion.nav id="hm-mobile-nav" className="hm-mobile-nav" aria-label={t("Handyman")}
            initial={animate ? { opacity: 0, height: 0 } : false} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            {[...nav, groupLinks[0]].map(link => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}
          </motion.nav>}
        </AnimatePresence>
      </header>

      <main id="top">
        <section className="hm-hero" aria-labelledby="hm-title">
          <div className="container hm-hero-layout">
            <motion.div className="hm-hero-copy" initial={animate ? { opacity: 0, y: 24 } : false}
              animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>
              <h1 id="hm-title">
                {headingParts.map((part, index) =>
                  index % 2 ? <span key={index}>{language === 'zh' ? part : 'Handyman'}</span> : part
                )}
              </h1>
              {content.heroSlogan && <p className="hm-hero-slogan">{content.heroSlogan}</p>}
              <p>{content.heroSubtitle}</p>
              <div className="hm-actions">
                <a className="hm-button" href="#contact">{content.quoteLabel}<ArrowRight size={18} /></a>
                <a className="hm-button hm-secondary" href={callLink}><Phone size={18} /> {' '}{t("Call")}{' '}{content.phone}</a>
              </div>
            </motion.div>
            <motion.div className="hm-hero-photo" initial={animate ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.12, ease }}>
              <img className="hm-hero-image" src={handymanImage(content.heroImage)} alt="" fetchPriority="high" />
            </motion.div>
          </div>
        </section>

        <div className="hm-job-promises">
          <ul className="container">
            <li><MapPin size={23} /><span><strong>{t("Across")}{' '}{content.areaServed}</strong><small>{t("Home, rental and strata repairs")}</small></span></li>
            <li><Drill size={24} /><span><strong>{t("No call-out fee for quotes")}</strong><small>{t("On-site quote visits at no charge")}</small></span></li>
            <li><ClipboardCheck size={23} /><span><strong>{t("Fixed-price quotes")}</strong><small>{t("Know the price before work starts")}</small></span></li>
          </ul>
        </div>

        <section id="services" className="hm-services">
          <div className="hm-section container">
            <motion.h2 {...reveal}>{content.servicesHeading}</motion.h2>
            <div className="hm-grid">
              {content.services.filter(service => service.title).map(service => (
                <motion.article key={service.id} {...reveal}>
                  <button className="hm-card" type="button" aria-pressed={activeService === service.id}
                    onClick={() => setActiveService(current => current === service.id ? null : service.id)}>
                    <Icon name={service.icon} size={30} />
                    <span className="hm-card-title">{service.title}</span>
                    {service.subtitle && <span className="hm-card-description">{service.subtitle}</span>}
                  </button>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {content.tradeAdvice && <section id="trade-advice" className="hm-trade-advice"
          aria-labelledby={content.tradeAdviceHeading ? 'hm-trade-heading' : undefined}>
          <motion.div className="container hm-trade-layout" {...reveal}>
            {content.tradeAdviceHeading && <h2 id="hm-trade-heading">{content.tradeAdviceHeading}</h2>}
            <div className="hm-trade-copy">
              {content.tradeAdvice.split(/\r?\n\s*\r?\n/).filter(paragraph => paragraph.trim()).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              <a className="hm-button" href="#contact">{content.quoteLabel}<ArrowRight size={18} /></a>
            </div>
          </motion.div>
        </section>}

        {projects.length > 0 && <section id="projects" className="hm-projects">
          <div className="hm-section container">
            <motion.div {...reveal}>
              <h2>{content.projectsHeading}</h2>
              {content.projectsIntro && <p>{content.projectsIntro}</p>}
            </motion.div>
            <ProjectGallery projects={projects} reduceMotion={!!reduceMotion} language={language} />
          </div>
        </section>}

        <section id="contact" className="hm-quote-area">
          {quoteStatus === 'sent' ? (
            <div className="hm-section container hm-quote-confirmation">
              <h2 ref={quoteConfirmation} tabIndex={-1}>
                {localPreview ? t("Test request saved locally.") : t("Thanks, we’ve received your quote request.")}
              </h2>
            </div>
          ) : <div className="hm-section container hm-contact">
            <motion.div {...reveal}>
              <h2>{content.contactHeading}</h2>
              <p>{content.contactSubtitle}</p>
              {content.teamNote && <p className="hm-team-note">{content.teamNote}</p>}
              <div className="hm-contact-links">
                <a href={callLink}><Phone size={18} />{content.phone}</a>
                <a href={`mailto:${content.email}`}><Mail size={18} />{content.email}</a>
              </div>
            </motion.div>
            {quoteEndpoint ? <motion.form className="hm-form" onSubmit={requestQuote} aria-busy={quoteStatus === 'sending'} {...reveal}>
              <label>{t("Name")}<input name="name" maxLength={100} autoComplete="name" placeholder={t("Your name")} /></label>
              <label>{t("Phone number")}<input name="phone" maxLength={32} autoComplete="tel" type="tel" placeholder={t("e.g. 0400 123 456")} required /></label>
              <label>{t("Suburb")}<input name="suburb" maxLength={100} autoComplete="address-level2" placeholder={t("Your suburb")} required /></label>
              <label>{t("Email")}<input name="email" maxLength={254} autoComplete="email" type="email" placeholder="you@example.com" /></label>
              {phoneMissing && <p className="hm-wide" role="alert">{t("Please enter your phone number.")}</p>}
              <label className="hm-wide">{t("What needs doing?")}<textarea name="details" maxLength={2000} rows={4} required /></label>
              <button type="submit" className="hm-button hm-wide" disabled={quoteStatus === 'sending'}>
                {quoteStatus === 'sending' ? t("Submitting…") : t("Submit quote request")}<ArrowRight size={18} />
              </button>
              {quoteStatus === 'error' && <p className="hm-wide" role="alert">
                {t("The request could not be submitted. Try again or call")}{' '}{content.phone}.
              </p>}
            </motion.form> : !staticRender && <p>{t("To request a quote, call")}{' '}{content.phone} {' '}{t("or email our team.")}</p>}
          </div>}
        </section>
      </main>
      <footer className="hm-footer">
        <nav className="container" aria-label={t("UrbanPro Group services")}>
          {groupLinks.map((link, index) => <a key={link.href} href={link.href}>{index === 0 && <Home size={18} />}{link.label}</a>)}
        </nav>
        {abn && <p className="container hm-business">UrbanPro Group Pty Ltd · ABN {abn}</p>}
      </footer>
    </div>
  );
}

function ProjectGallery({ projects, reduceMotion, language }: { projects: HandymanContent['projects']; reduceMotion: boolean; language: Language }) {
  const t = (value: string) => translate(value, language);
  const gallery = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [playOverride, setPlayOverride] = useState<boolean | null>(null);
  const playing = playOverride ?? !reduceMotion;
  const resumeAfter = useRef(0);

  const getLoopWidth = useCallback((track: HTMLDivElement) => {
    const first = track.firstElementChild;
    const copy = track.children[projects.length];
    return first && copy ? copy.getBoundingClientRect().left - first.getBoundingClientRect().left : 0;
  }, [projects.length]);

  function scrollGallery(direction: number) {
    const track = gallery.current;
    const first = track?.firstElementChild;
    if (!track || !first) return;
    const column = first.getBoundingClientRect().width + Number.parseFloat(getComputedStyle(track).columnGap);
    const loopWidth = getLoopWidth(track);
    if (loopWidth && direction < 0 && track.scrollLeft < column) {
      track.scrollLeft += loopWidth;
    } else if (loopWidth && direction > 0 && track.scrollLeft >= loopWidth) {
      track.scrollLeft %= loopWidth;
    }
    track.scrollBy({ left: direction * column, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  useEffect(() => {
    const track = gallery.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = gallery.current;
    if (!track || !playing || !visible || focused) return;
    let frame: number;
    let previousTime: number | undefined;
    let distance = 0;

    const glide = (time: number) => {
      if (previousTime !== undefined && !document.hidden && Date.now() >= resumeAfter.current) {
        distance += Math.min(time - previousTime, 40) * 0.034;
        if (distance >= 1) {
          const loopWidth = getLoopWidth(track);
          const step = Math.floor(distance);
          if (loopWidth) track.scrollLeft = (Math.max(0, track.scrollLeft) + step) % loopWidth;
          distance -= step;
        }
      }
      previousTime = time;
      frame = requestAnimationFrame(glide);
    };

    frame = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(frame);
  }, [focused, getLoopWidth, playing, visible]);

  function pauseAfterInteraction() {
    resumeAfter.current = Date.now() + 3000;
  }

  return (
    <div className="hm-gallery">
      <button type="button" className="hm-gallery-arrow" aria-label={t("Previous project photos")} aria-controls="hm-project-gallery"
        onClick={() => { pauseAfterInteraction(); scrollGallery(-1); }}><ArrowLeft size={19} /></button>
      <div id="hm-project-gallery" ref={gallery} className="hm-project-grid" tabIndex={0} role="region" aria-label={t("Before and after project photos")}
        onFocus={event => setFocused(event.target.matches(':focus-visible'))} onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }} onTouchStart={pauseAfterInteraction} onTouchEnd={pauseAfterInteraction}>
        {(projects.length > 3 ? [...projects, ...projects] : projects).map((project, index) => (
          <article key={`${project.id}-${index >= projects.length ? 'copy' : 'original'}`} className="hm-project"
            aria-hidden={index >= projects.length || undefined}>
            {project.image && <a className="hm-project-photo" href={handymanImage(project.image)} target="_blank"
              rel="noopener noreferrer" tabIndex={index >= projects.length ? -1 : undefined} aria-label={`${t("View full-size photo of")} ${project.title}`}>
              <img src={handymanImage(project.image)} alt={project.imageAlt} loading="lazy" />
            </a>}
            <div>
              {project.category && <p className="hm-project-category">{project.category}</p>}
              <h3>{project.title}</h3>
              <p>{project.description}</p>
            </div>
          </article>
        ))}
      </div>
      <button type="button" className="hm-gallery-arrow" aria-label={t("Next project photos")} aria-controls="hm-project-gallery"
        onClick={() => { pauseAfterInteraction(); scrollGallery(1); }}><ArrowRight size={19} /></button>
      <button type="button" className="hm-gallery-pause" onClick={() => setPlayOverride(!playing)}>
        {playing ? <><Pause size={15} /> {' '}{t("Pause slideshow")}</> : <><Play size={15} /> {' '}{t("Play slideshow")}</>}
      </button>
    </div>
  );
}
