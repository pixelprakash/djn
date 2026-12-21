// Runs after `vite build` (see package.json). The site is a single-page app, so
// every address would otherwise be served the same index.html with the same
// title and description -- which is all that search engines and link previews
// (Slack, WhatsApp, LinkedIn...) read without running JavaScript. This writes
// a copy of index.html per page with that page's own <head> filled in, plus a
// short <noscript> summary, and regenerates sitemap.xml from the same list.
//
// Vercel serves dist/about.html at /about (cleanUrls), so these are what a
// crawler receives; the app then takes over in the browser. Addresses without a
// file of their own use app.html or 404.html, written at the end of this script.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SITE, NAME, HOME_TITLE, DEFAULT_IMAGE, CV_TITLES,
  homeMeta, aboutMeMeta, workMeta, resumeMeta, blogsMeta, newsMeta, newsPostMeta, contactMeta, labMeta, cvMeta, projectMeta, postMeta,
} from '../src/seo/routes.js'
import { pageBlocks, toHtml, llmsFiles } from './content.mjs'
import { PROJECTS } from '../src/pages/projectData.js'
import { BLOG_POSTS } from '../src/pages/blogData.js'
import { srcSetFor, COVER_SIZES, originalUpload } from '../src/utils/imageSizes.js'

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Blog posts published in the CMS (Sanity) are included if it can be reached.
// A post published later is still found by the app and gets its tags in the
// browser; it joins the static pages on the next deploy.
async function cmsPosts() {
  const API = 'https://q6natj20.apicdn.sanity.io/v2025-01-01/data/query/production'
  const groq = '*[_type=="blogPost" && defined(slug.current)]|order(publishedAt desc){"slug":slug.current,title,tag,venue,publishedAt,desc,body,originalHref,externalNote,"image":images[0].asset->url}'
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    const res = await fetch(`${API}?query=${encodeURIComponent(groq)}`, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { result } = await res.json()
    return (result || []).map(p => ({
      slug: p.slug, title: p.title, desc: p.desc || '',
      tag: p.tag, venue: p.venue, body: p.body, originalHref: p.originalHref, externalNote: p.externalNote,
      iso: p.publishedAt ? p.publishedAt.slice(0, 10) : undefined,
      image: p.image ? `${p.image}?w=1200&h=630&fit=crop&auto=format` : undefined,
      cover: p.image,
    }))
  } catch (e) {
    console.warn(`[prerender] could not read the CMS (${e.message}); using the built-in posts only`)
    return []
  }
}

// News & updates published in the CMS get their own page too.
async function cmsNews() {
  const API = 'https://q6natj20.apicdn.sanity.io/v2025-01-01/data/query/production'
  const groq = '*[_type=="feedPost"]|order(publishedAt desc){"slug":coalesce(slug.current,_id),title,text,topic,closesOn,ctaLabel,ctaUrl,linkedinUrl,publishedAt,"image":images[0].asset->url}'
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    const res = await fetch(`${API}?query=${encodeURIComponent(groq)}`, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { result } = await res.json()
    return (result || []).map(p => ({
      slug: p.slug, title: p.title || '', text: p.text || '',
      topic: p.topic || '', closesOn: p.closesOn || '', url: p.linkedinUrl || '',
      cta: p.ctaUrl ? { label: p.ctaLabel || 'Learn more', url: p.ctaUrl } : null,
      iso: p.publishedAt ? p.publishedAt.slice(0, 10) : undefined,
      image: p.image ? `${p.image}?w=1200&h=630&fit=crop&auto=format` : undefined,
    }))
  } catch (e) {
    console.warn(`[prerender] could not read the news (${e.message}); /news is written without per-update pages`)
    return []
  }
}

const live = await cmsPosts()
const news = await cmsNews()
const posts = [...live, ...BLOG_POSTS.filter(p => !live.some(l => l.slug === p.slug))]

const pages = [
  homeMeta(), aboutMeMeta(), workMeta(), resumeMeta(), blogsMeta(), newsMeta(), contactMeta(), labMeta(),
  ...Object.keys(CV_TITLES).map(cvMeta),
  ...PROJECTS.map(projectMeta),
  ...posts.map(p => ({ ...postMeta(p), cover: p.cover || (p.images && p.images[0]) })),
  ...news.map(newsPostMeta),
]

// The words of every page (see scripts/content.mjs).
const content = pageBlocks({ posts, news })

function swap(html, re, value, label) {
  if (!re.test(html)) { console.warn(`[prerender] template has no ${label}`); return html }
  return html.replace(re, () => value)
}

// The hero portrait is the largest thing on Home and Resume. It is only
// discovered once the app has run, so say so up front and it downloads in
// parallel with the app's code instead of after it.
const PORTRAIT_PAGES = new Set(['/resume'])
const portraitPreload = `    <link rel="preload" as="image" href="/profliepicnobg-900.webp" imagesrcset="/profliepicnobg-560.webp 560w, /profliepicnobg-900.webp 900w, /profliepicnobg.webp 1380w" imagesizes="(max-width: 860px) 300px, 560px" fetchpriority="high" />\n`

// The largest thing on the home page's first screen is the first slide of the
// slideshow (components/HeroSlider.jsx). Name exactly the same file.
const slidePreload = `    <link rel="preload" as="image" href="${esc(originalUpload(PROJECTS[0].cover))}" fetchpriority="high" />\n`

function render(meta) {
  const title = meta.title ? `${meta.title} — ${NAME}` : HOME_TITLE
  const url = SITE + meta.path
  const image = meta.image ? (meta.image.startsWith('http') ? meta.image : SITE + meta.image) : DEFAULT_IMAGE
  const kind = meta.type === 'article' ? 'article' : meta.type === 'profile' ? 'profile' : 'website'
  let h = template
  h = swap(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`, '<title>')
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`, 'description')
  h = swap(h, /<meta name="robots"[^>]*>/, `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`, 'robots')
  h = swap(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`, 'canonical')
  h = swap(h, /<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${kind}" />`, 'og:type')
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`, 'og:title')
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(meta.description)}" />`, 'og:description')
  h = swap(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`, 'og:url')
  h = swap(h, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(image)}" />`, 'og:image')
  h = swap(h, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`, 'twitter:title')
  h = swap(h, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(meta.description)}" />`, 'twitter:description')
  h = swap(h, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(image)}" />`, 'twitter:image')

  // An article's cover is its largest element: start fetching it with the HTML.
  const coverSet = meta.cover && srcSetFor(meta.cover)
  if (coverSet) {
    h = h.replace('</head>', () => `    <link rel="preload" as="image" imagesrcset="${esc(coverSet)}" imagesizes="${COVER_SIZES}" fetchpriority="high" />\n  </head>`)
  }

  if (PORTRAIT_PAGES.has(meta.path)) h = h.replace('</head>', () => portraitPreload + '  </head>')
  if (meta.path === '/about') h = h.replace('</head>', () => slidePreload + '  </head>')

  if (meta.ld && meta.ld.length) {
    const json = JSON.stringify(meta.ld.length === 1 ? meta.ld[0] : meta.ld).replace(/</g, '\\u003c')
    h = h.replace('</head>', () => `    <script id="ld-page" type="application/ld+json">${json}</script>\n  </head>`)
  }

  // Visible only with JavaScript off (and read by crawlers that don't run it).
  const nav = [['About', '/about'], ['Work', '/work'], ['Resume', '/resume'], ['News', '/news'], ['Blogs', '/blogs'], ['Contact', '/contact']]
    .map(([n, p]) => `<a href="${p}">${n}</a>`).join(' · ')
  const words = content[meta.path] ? toHtml(content[meta.path]) : `<h1>${esc(meta.title || NAME)}</h1>\n<p>${esc(meta.description)}</p>`
  // Without JavaScript the app's container stays empty but still fills the screen and the
  // page can't scroll (index.css makes #root the scroller), so the words would be out of
  // reach: hide the container and let the page scroll normally.
  const body = `<noscript><style>#root{display:none}html,body{height:auto;overflow:auto}</style><main style="max-width:46rem;margin:0 auto;padding:24px 16px;line-height:1.6"><nav>${nav}</nav>\n${words}</main></noscript>`
  h = h.replace('<div id="root"></div>', () => `<div id="root"></div>\n    ${body}`)
  return h
}

let written = 0
for (const meta of pages) {
  const html = render(meta)
  if (meta.path === '/about') writeFileSync(join(DIST, 'index.html'), html) // "/" redirects to /about
  const file = join(DIST, meta.path.replace(/^\//, '') + '.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  written++
}

// Two plain copies of the app for addresses that have no page of their own (see
// vercel.json). Neither claims to be the home page: no canonical address; the app
// writes the right tags once it knows what it is showing.
//  - app.html: news and blog addresses published after this build (served as 200).
//  - 404.html: everything else unknown (Vercel serves it with a 404 status; the
//    app then shows its own "Page not found" screen).
const bare = template.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '')
writeFileSync(join(DIST, 'app.html'), bare)
writeFileSync(join(DIST, '404.html'), bare
  .replace(/<title>[\s\S]*?<\/title>/, `<title>Page not found — ${NAME}</title>`)
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow" />'))

const llms = llmsFiles(pages, content)
writeFileSync(join(DIST, 'llms.txt'), llms.index)
writeFileSync(join(DIST, 'llms-full.txt'), llms.full)

const today = new Date().toISOString().slice(0, 10)
const urls = pages.map(m => `  <url><loc>${SITE}${m.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)

console.log(`[prerender] wrote ${written} pages and sitemap.xml (${posts.length} blog posts, ${news.length} news updates, ${PROJECTS.length} projects, ${Object.keys(CV_TITLES).length} CV pages)`)
