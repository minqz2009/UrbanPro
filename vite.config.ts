import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { merge } from './src/hooks/useContent'
import { handymanSeo } from './src/handymanContent'
import { HandymanPage } from './src/pages/Handyman'
import { groupOrigin, handymanPage, localizeContent, pageLanguage } from './src/i18n'
import { quotePreviewPlugin } from './handyman/quote-preview'

const contentFile = new URL('./public/data/content.json', import.meta.url)

export default defineConfig({
  base: '/',
  build: {
    rollupOptions: {
      input: { main: 'index.html', handyman: 'handyman/index.html', chinese: 'zh/index.html', chineseHandyman: 'zh/handyman/index.html' },
    },
  },
  plugins: [
    react(),
    quotePreviewPlugin(),
    {
      name: 'handyman-static-html',
      transformIndexHtml(html, context) {
        if (!html.includes('<!--handyman-content-->')) return
        const site = merge(JSON.parse(readFileSync(contentFile, 'utf8')))
        const language = pageLanguage(context.path)
        const copy = localizeContent(site.handyman, language)
        const content = language === 'zh' ? { ...copy, canonical: groupOrigin + handymanPage('zh') } : copy
        const seo = handymanSeo(content)
        const marker = { 'data-handyman-seo': '' }
        return {
          html: html.replace('<!--handyman-content-->', () =>
            renderToString(createElement(HandymanPage, { content, abn: site.settings.abn, staticRender: true, language }))),
          tags: [
            { tag: 'title', attrs: marker, children: seo.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;') },
            { tag: 'meta', attrs: { ...marker, name: 'description', content: seo.description } },
            { tag: 'link', attrs: { ...marker, rel: 'canonical', href: seo.canonical } },
            { tag: 'link', attrs: { ...marker, rel: 'alternate', hreflang: 'en-AU', href: groupOrigin + handymanPage('en') } },
            { tag: 'link', attrs: { ...marker, rel: 'alternate', hreflang: 'zh-Hans', href: groupOrigin + handymanPage('zh') } },
            ...Object.entries({
              type: 'website', locale: language === 'zh' ? 'zh_CN' : 'en_AU', site_name: 'UrbanPro Group',
              title: seo.title, description: seo.description, url: seo.canonical, image: seo.image,
            }).map(([key, value]) => ({
              tag: 'meta', attrs: { ...marker, property: `og:${key}`, content: value },
            })),
            { tag: 'script', attrs: { ...marker, type: 'application/ld+json' }, children: JSON.stringify(seo.schema).replaceAll('<', '\\u003c') },
          ],
        }
      },
    },
  ],
})
