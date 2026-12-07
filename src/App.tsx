import { groupPage, handymanPage, pageLanguage, translate as t } from './i18n';
import { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ClipboardList, Mail, Phone } from 'lucide-react';
import type { SiteContent } from './hooks/useContent';
import { usePublicContent } from './hooks/usePublicContent';
import { scrollToServiceQuote } from './components/ServiceQuoteForm';
import { formatAustralianPhone } from './services/contactPhone';

// Pages
import Home from './pages/Home';
import Building from './pages/Building';
import Plumbing from './pages/Plumbing';
import Electrical from './pages/Electrical';
import About from './pages/About';
import Admin from './pages/Admin';

const Header = () => {
  const location = useLocation();
  const path = location.pathname;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  let urbanColor = 'var(--color-text)';
  let proColor = 'var(--color-accent)';

  if (path === '/building-reno') {
    proColor = 'var(--color-text-muted)';
  } else if (path === '/electrical') {
    proColor = '#eab308';
  } else if (path === '/plumbing' || path === '/about') {
    urbanColor = 'var(--color-plumbing)';
    proColor = 'var(--color-electrical)';
  }

  const headerBg = isScrolled ? 'rgba(15, 23, 42, 0.95)' : 'transparent';
  const headerBorder = isScrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent';
  const headerPadding = isScrolled ? '1rem 0' : '2rem 0';
  const headerBackdrop = isScrolled ? 'blur(10px)' : 'none';

  return (
    <>
      <header style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        zIndex: 100, 
        padding: headerPadding, 
        backgroundColor: headerBg,
        borderBottom: headerBorder,
        backdropFilter: headerBackdrop, 
        WebkitBackdropFilter: headerBackdrop, 
        transition: 'all 0.4s ease',
        willChange: 'padding, background-color'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', zIndex: 101 }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, transition: 'color 0.8s cubic-bezier(0.16, 1, 0.3, 1)', zIndex: 101 }}>
              <span style={{ color: urbanColor, transition: 'color 0.8s ease' }}>URBAN</span>
              <span style={{ color: proColor, transition: 'color 0.8s ease' }}>PRO</span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="desktop-nav" style={{ display: 'flex', gap: 'clamp(1rem, 2.6vw, 3rem)', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            <Link to="/" className="nav-link">{t("Home")}</Link>
            <Link to="/building-reno" className="nav-link">{t("Building")}</Link>
            <Link to="/plumbing" className="nav-link">{t("Plumbing")}</Link>
            <Link to="/electrical" className="nav-link">{t("Electrical")}</Link>
            <a href={handymanPage()} className="nav-link">{t("Handyman")}</a>
            <Link to="/about" className="nav-link">{t("About")}</Link>
          </nav>

          <div className="site-header-actions">
            <a className="language-switch" href={groupPage(path, pageLanguage() === 'zh' ? 'en' : 'zh')}
              hrefLang={pageLanguage() === 'zh' ? 'en' : 'zh-Hans'} lang={pageLanguage() === 'zh' ? 'en' : 'zh-Hans'}>
              {pageLanguage() === 'zh' ? 'English' : '中文'}
            </a>

          {/* Mobile Navigation Toggle */}
          <button 
            aria-label={t(mobileMenuOpen ? 'Close navigation' : 'Open navigation')}
            aria-expanded={mobileMenuOpen}
            className="mobile-nav-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', zIndex: 101, display: 'none' }}
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'rgba(15, 23, 42, 0.98)', borderBottom: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}
            >
              <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'center', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                <Link to="/" className="nav-link" style={{ fontSize: '1rem' }}>{t("Home")}</Link>
                <Link to="/building-reno" className="nav-link" style={{ fontSize: '1rem' }}>{t("Building & Reno")}</Link>
                <Link to="/plumbing" className="nav-link" style={{ fontSize: '1rem' }}>{t("Plumbing")}</Link>
                <Link to="/electrical" className="nav-link" style={{ fontSize: '1rem' }}>{t("Electrical")}</Link>
                <a href={handymanPage()} className="nav-link" style={{ fontSize: '1rem' }}>{t("Handyman")}</a>
                <Link to="/about" className="nav-link" style={{ fontSize: '1rem' }}>{t("About")}</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <style>{`
          .nav-link {
            color: rgba(255,255,255,0.6);
            text-decoration: none;
            transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .nav-link:hover {
            color: white;
            opacity: 1;
          }
          
          @media (max-width: 768px) {
            .desktop-nav {
              display: none !important;
            }
            .mobile-nav-toggle {
              display: block !important;
            }
          }
        `}</style>
      </header>
    </>
  );
};

const contactEmail = (content: SiteContent, path: string) => {
  if (path === '/plumbing') return content.plumbing.email;
  if (path === '/electrical') return content.electrical.email;
  return content.settings.email;
};

const Footer = () => {
  const location = useLocation();
  const path = location.pathname;
  const { content } = usePublicContent();
  const email = contactEmail(content, path);
  const emailSubject = path === '/electrical' ? '?subject=Electrical%20enquiry' : '';
  
  let urbanColor = 'var(--color-text)';
  let proColor = 'var(--color-accent)';

  if (path === '/building-reno') {
    proColor = 'var(--color-text-muted)';
  } else if (path === '/electrical') {
    proColor = 'var(--color-electrical)';
  } else if (path === '/plumbing' || path === '/about') {
    urbanColor = 'var(--color-plumbing)';
    proColor = 'var(--color-electrical)';
  }

  return (
    <footer style={{ backgroundColor: 'var(--color-bg)', color: 'white', padding: '6rem 0 3rem', marginTop: 'auto', borderTop: '1px solid var(--color-border)' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4rem' }}>
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>
            <span style={{ color: urbanColor }}>URBAN</span>
            <span style={{ color: proColor }}>PRO</span>
          </div>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: '300px', lineHeight: 1.8, fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
            {t("Your trusted architectural, plumbing, and electrical master craftsmen across Greater Sydney.")}
          </p>
          <div style={{ marginTop: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', lineHeight: 2 }}>
            <div>UrbanPro Group Pty Ltd</div>
            <div>ABN: {content.settings.abn}</div>
          </div>
        </div>
        <div style={{ flex: '1 1 200px' }}>
          <h4 style={{ color: 'white', marginBottom: '1.5rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{t("Services")}</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--color-text-muted)', padding: 0 }}>
            <li><Link to="/building-reno" style={{ color: 'inherit', textDecoration: 'none' }}>{t("Building & Renovation")}</Link></li>
            <li><Link to="/plumbing" style={{ color: 'inherit', textDecoration: 'none' }}>{t("Plumbing Services")}</Link></li>
            <li><Link to="/electrical" style={{ color: 'inherit', textDecoration: 'none' }}>{t("Electrical Services")}</Link></li>
            <li><a href={handymanPage()}>{t("Handyman Services")}</a></li>
          </ul>
        </div>
        <div style={{ flex: '1 1 250px' }}>
          <h4 style={{ color: 'white', marginBottom: '1.5rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{t("Contact")}</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--color-text-muted)', padding: 0 }}>
            {content.settings.phone1 && (
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Phone size={16} style={{ flexShrink: 0, color: (path === '/plumbing' || path === '/about') ? 'var(--color-plumbing)' : 'var(--color-accent)' }} />
                <a href={`tel:${content.settings.phone1}`} style={{ color: 'inherit', textDecoration: 'none' }}>{formatAustralianPhone(content.settings.phone1)} ({content.settings.phone1Name})</a>
              </li>
            )}
            {content.settings.phone2 && (
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Phone size={16} style={{ flexShrink: 0, color: (path === '/plumbing' || path === '/about') ? 'var(--color-plumbing)' : 'var(--color-accent)' }} />
                <a href={`tel:${content.settings.phone2}`} style={{ color: 'inherit', textDecoration: 'none' }}>{formatAustralianPhone(content.settings.phone2)} ({content.settings.phone2Name})</a>
              </li>
            )}
            {email && (
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Mail size={16} style={{ flexShrink: 0, color: (path === '/plumbing' || path === '/about') ? 'var(--color-plumbing)' : 'var(--color-accent)' }} />
                <a href={`mailto:${email}${emailSubject}`} style={{ color: 'inherit', textDecoration: 'none' }}>{email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="container" style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--color-border)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
        &copy; {new Date().getFullYear()}{' '}{t("UrbanPro. All rights reserved.")}
      </div>
      <div className="container" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
        <a href="mailto:MINQZ2009@gmail.com?subject=Website%20Inquiry" style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', textDecoration: 'none', opacity: 0.7, fontWeight: 500 }}
           onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
           onMouseLeave={e => (e.currentTarget.style.opacity = '0.7')}>
          {t("Made by Minqz Studio — Get a site like this for your business")}
        </a>
      </div>
    </footer>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/building-reno" element={<Building />} />
        <Route path="/plumbing" element={<Plumbing />} />
        <Route path="/electrical" element={<Electrical />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </AnimatePresence>
  );
};

const quoteRoutes = [
  { path: '/building-reno', label: 'Building' },
  { path: '/plumbing', label: 'Plumbing' },
  { path: '/electrical', label: 'Electrical' },
];

const FloatingContact = () => {
  const { pathname } = useLocation();
  const { content } = usePublicContent();
  const [isOpen, setIsOpen] = useState(false);
  const [chooseService, setChooseService] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const hasQuoteSection = quoteRoutes.some(route => route.path === pathname);
  const contacts = {
    '/building-reno': content.building,
    '/plumbing': content.plumbing,
    '/electrical': content.electrical,
    '/about': content.about,
  };
  const pageContact = contacts[pathname as keyof typeof contacts];
  const phone = pageContact?.phone1 || pageContact?.phone2 || content.settings.phone1 || content.settings.phone2 || '';

  function close() {
    setIsOpen(false);
    setChooseService(false);
  }

  function requestQuote() {
    if (hasQuoteSection) {
      close();
      scrollToServiceQuote();
    } else {
      setChooseService(true);
    }
  }

  return (
    <div className="floating-contact" data-electrical={pathname === '/electrical' || undefined}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !isOpen) return;
        close();
        toggle.current?.focus();
      }}>
      <button type="button" ref={toggle} className="floating-contact-toggle"
        aria-label={t(isOpen ? "Close contact options" : "Contact options")}
        aria-expanded={isOpen} aria-controls={isOpen ? 'floating-contact-options' : undefined}
        onClick={() => isOpen ? close() : setIsOpen(true)}>
        {isOpen ? <X size={23} aria-hidden="true" /> : <Phone size={23} aria-hidden="true" />}
      </button>
      {isOpen && (
        <div id="floating-contact-options" className="floating-contact-options" role="region" aria-label={t("Contact options")}>
          {phone && (
            <a className="floating-contact-action" href={`tel:${phone.replace(/\s/g, '')}`}>
              <Phone size={19} aria-hidden="true" />
              <span>{t("Call us")} <small>{formatAustralianPhone(phone)}</small></span>
            </a>
          )}
          <button type="button" className="floating-contact-action floating-contact-quote"
            aria-expanded={hasQuoteSection ? undefined : chooseService} onClick={requestQuote}>
            <ClipboardList size={19} aria-hidden="true" />
            {t("Send Us a Quote")}
          </button>
          {chooseService && (
            <div className="floating-contact-services">
              {quoteRoutes.map(route => (
                <Link key={route.path} to={route.path} state={{ quoteRequested: true }}>{t(route.label)}</Link>
              ))}
              <a href={handymanPage() + '#contact'}>{t("Handyman")}</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SiteLayout = () => {
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';
  if (isAdmin) return <Admin />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <Header />
      <main style={{ flex: 1 }}>
        <AnimatedRoutes />
      </main>
      <Footer />
      <FloatingContact key={location.pathname} />
    </div>
  );
};

function App() {
  return (
    <Router>
      <SiteLayout />
    </Router>
  );
}

export default App;
