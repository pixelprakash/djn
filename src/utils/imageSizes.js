/* Responsive sizes for big photographs that live on someone else's image
   service. Shared by the article page (BlogPost) and the build step that writes
   a <link rel="preload"> into each article's HTML (scripts/prerender.mjs), so
   both name exactly the same files and the browser reuses the early download.

   Sanity's image CDN and Blogger's both resize from the URL. Anything else
   (e.g. an old WordPress photo) returns undefined and is used as it is. */
export const COVER_WIDTHS = [640, 1024, 1600]
export const COVER_SIZES = '(max-width: 860px) 94vw, 1300px'

const isSanity = url => url.includes('cdn.sanity.io')
const isBlogger = url => /googleusercontent\.com\/.*\/s\d+\//.test(url)

// The same picture at (at most) `w` pixels wide. `fit=max` matters on Sanity: without
// it a small original is blown up to the requested width, which doubles the download
// and adds no detail.
export function resized(url, w) {
  if (!url) return url
  if (isSanity(url)) return `${url.split('?')[0]}?w=${w}&fit=max&auto=format&q=75`
  if (isBlogger(url)) return url.replace(/\/s\d+\//, `/s${w}/`)
  return url
}

export function srcSetFor(url, widths = COVER_WIDTHS) {
  if (!url || !(isSanity(url) || isBlogger(url))) return undefined
  return widths.map(w => `${resized(url, w)} ${w}w`).join(', ')
}

// <img {...responsive(url, sizes)} src={url} />: the browser picks the width that
// suits the slot and the screen. Nothing is added for pictures that can't be resized.
export function responsive(url, sizes, widths = [360, 540, 800, 1200, 1600]) {
  const srcSet = srcSetFor(url, widths)
  return srcSet ? { sizes, srcSet } : {}
}

// WordPress keeps the original upload next to the resized copies ("name-1024x681.jpg" ->
// "name.jpg", 1200-1600 px wide). The home slideshow is large, so it uses the original.
// Shared with the build step, which preloads the first slide.
export const originalUpload = url => url.replace(/-\d{2,5}x\d{2,5}(\.\w+)$/, '$1')
