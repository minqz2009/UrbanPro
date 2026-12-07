import { groupOrigin, handymanPage, localizeContent, pageLanguage } from './i18n';
import { createRoot } from 'react-dom/client';
import { handymanSeo } from './handymanContent';
import { useContent } from './hooks/useContent';
import { HandymanPage } from './pages/Handyman';

export function HandymanApp() {
  const { content } = useContent();
  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const quoteEndpoint = localPreview ? '/api/handyman-quote' : import.meta.env.VITE_HANDYMAN_QUOTE_ENDPOINT?.trim();
  const language = pageLanguage();
  const copy = localizeContent(content.handyman, language);
  const seo = handymanSeo(language === 'zh' ? { ...copy, canonical: groupOrigin + handymanPage('zh') } : copy);
  return (
    <>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <link rel="canonical" href={seo.canonical} />
      <link rel="alternate" hrefLang="en-AU" href={groupOrigin + handymanPage('en')} />
      <link rel="alternate" hrefLang="zh-Hans" href={groupOrigin + handymanPage('zh')} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content={language === 'zh' ? 'zh_CN' : 'en_AU'} />
      <meta property="og:site_name" content="UrbanPro Group" />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:url" content={seo.canonical} />
      <meta property="og:image" content={seo.image} />
      <script type="application/ld+json">{JSON.stringify(seo.schema).replaceAll('<', '\\u003c')}</script>
      <HandymanPage content={copy} language={language} abn={content.settings.abn} quoteEndpoint={quoteEndpoint} localPreview={localPreview} />
    </>
  );
}

document.head.querySelectorAll('[data-handyman-seo]').forEach(tag => tag.remove());
createRoot(document.getElementById('root')!).render(<HandymanApp />);
