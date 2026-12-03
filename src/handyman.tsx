import { createRoot } from 'react-dom/client';
import { handymanSeo } from './handymanContent';
import { useContent } from './hooks/useContent';
import { HandymanPage } from './pages/Handyman';

export function HandymanApp() {
  const { content } = useContent();
  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const quoteEndpoint = localPreview ? '/api/handyman-quote' : import.meta.env.VITE_HANDYMAN_QUOTE_ENDPOINT?.trim();
  const seo = handymanSeo(content.handyman);
  return (
    <>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <link rel="canonical" href={seo.canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_AU" />
      <meta property="og:site_name" content="UrbanPro Group" />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:url" content={seo.canonical} />
      <meta property="og:image" content={seo.image} />
      <script type="application/ld+json">{JSON.stringify(seo.schema).replaceAll('<', '\\u003c')}</script>
      <HandymanPage content={content.handyman} abn={content.settings.abn} quoteEndpoint={quoteEndpoint} localPreview={localPreview} />
    </>
  );
}

document.head.querySelectorAll('[data-handyman-seo]').forEach(tag => tag.remove());
createRoot(document.getElementById('root')!).render(<HandymanApp />);
