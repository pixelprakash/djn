// Tells Bing and the other IndexNow search engines that pages are new or changed
// (Google does not take part). Run after a deploy: node scripts/indexnow.mjs
import { SITE } from '../src/seo/routes.js'

const KEY = '1fc752176912307c319e01e6906b978b' // public by design: the same text is served at /<key>.txt
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text()
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
})
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} pages`)
