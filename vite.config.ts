import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { merge } from './src/hooks/useContent'
import { handymanSeo } from './src/handymanContent'
import { HandymanPage } from './src/pages/Handyman'
import { quotePreviewPlugin } from './handyman/quote-preview'

const contentFile = new URL('./public/data/content.json', import.meta.url)

export default defineConfig({
  base: '/',
  build: {
    rollupOptions: {
      input: { main: 'index.html', handyman: 'handyman/index.html' },
    },
  },
  plugins: [
    react(),
    quotePreviewPlugin(),
    {
      name: 'handyman-static-html',
      transformIndexHtml(html) {
        if (!html.includes('<!--handyman-content-->')) return
        const site = merge(JSON.parse(readFileSync(contentFile, 'utf8')))
        const content = site.handyman
        const seo = handymanSeo(content)
        const marker = { 'data-handyman-seo': '' }
        return {
          html: html.replace('<!--handyman-content-->', () =>
            renderToString(createElement(HandymanPage, { content, abn: site.settings.abn, staticRender: true }))),
          tags: [
            { tag: 'title', attrs: marker, children: seo.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;') },
            { tag: 'meta', attrs: { ...marker, name: 'description', content: seo.description } },
            { tag: 'link', attrs: { ...marker, rel: 'canonical', href: seo.canonical } },
            ...Object.entries({
              type: 'website', locale: 'en_AU', site_name: 'UrbanPro Group',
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
