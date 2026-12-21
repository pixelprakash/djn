# Design System

Single source of truth for this site's visual language. Tokens live in
[`src/styles/tokens.css`](src/styles/tokens.css) — read them from there,
don't redeclare colors/type/spacing in page CSS.

## Typography

- **One typeface everywhere: DM Sans.** Both `--serif` and `--body` point to
  it — the names are legacy from an earlier two-font system, kept only so
  existing `font-family: var(--serif)` / `var(--body)` call sites didn't
  all need renaming.
- **Page title (`--fs-h1`):** `clamp(36px, 5vw, 72px)`, weight 400.
  Every page's `<h1>` uses this token so titles read as the same size
  across Home/Work/Resume/Lab/Blog/Contact — don't hardcode a page-specific
  title size. `--fs-h1-sm` is a slightly smaller floor applied at ≤640px
  on a few pages for extra-tight mobile layouts.
- **Subtitle (`--fs-subtitle`):** `1.25rem` under every page title.
- **Body copy (`--fs-body`):** `1.05rem` — the floor for anything a visitor
  is meant to actually *read* (bios, card/list descriptions), as opposed to
  small metadata (category tags, dates, uppercase eyebrow labels), which
  stays intentionally smaller. If a description/paragraph reads smaller
  than this, it's usually a bug, not a deliberate hierarchy choice.
- **Letter-spacing (`--title-tracking` / `--title-tracking-sm`):** every
  page title — Home, Work, Resume, Lab, Blog, Contact, CvPage — uses the
  same literal `-5px` tracking, stepping down to `-2px` (`--title-tracking-sm`)
  wherever the page already drops to `--fs-h1-sm` (or smaller) at a mobile
  breakpoint. Always pair a `--fs-h1-sm`-or-smaller override with the `-sm`
  tracking token — `-5px` at a ~24–32px size will visibly overlap letters.
- **Title entrance (`titleReveal`, defined once in `index.css`):** every
  page's `<h1>` animates in with the same keyframe — a soft blur+slide,
  not a fade alone, and not a letter-by-letter/typewriter effect (that
  reads as a template gimmick, not a deliberate choice). Apply it as
  `animation: titleReveal .7s cubic-bezier(.16,1,.3,1) .08s both;` directly
  on the title selector; don't redefine the keyframe per page.

## Color

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f5f3ee` | Page background |
| `--ink` | `#1a1814` | Primary text |
| `--sub` | `#4a4540` | Secondary text |
| `--muted` | `#6b6660` | Tertiary/label text (kept ≥4.5:1 on `--bg`, don't lighten) |
| `--rule` | `#dbd6ce` | Borders, dividers |
| `--accent` | `#1c5d8c` (brand blue) | **The** primary/interactive color — links, focus rings, active nav state, CTA buttons, hover states. Everything should route through this token, not a hardcoded hex, so a future rebrand is a one-line change. |
| `--accent-rgb` | `28, 93, 140` | Same color as r,g,b, for `rgba(var(--accent-rgb), .2)`-style glows/borders that need partial opacity — `rgba()` can't take a hex custom property directly. **Never hardcode a literal `rgba(r,g,b,a)` for an accent-tinted glow** — that's exactly how a page-wide accent-color change (orange → blue, done once already) leaves stale-colored shadows behind on individual pages that someone forgot to grep for. |
| `--green` | `#024F46` | Used sparingly for the About-page dark-green treatment |

The Home page (`About.jsx`/`About.css`) additionally scopes two local
palettes for its Works/Research panels: `--hp-blue`/`--hp-blue-card` and
`--hp-purple`/`--hp-purple-card`, plus `--hp-accent` (a light cyan) for
the panel headings. These are page-specific accents on top of the shared
palette, not replacements for `--accent`.

## Spacing & Layout

- **Page gutter (`--g`):** `clamp(20px, 6vw, 60px)`. Fluid by design —
  every page reads this one token instead of setting its own breakpoint
  overrides. If a page needs a different gutter at some width, that's a
  sign the token itself needs adjusting, not that the page should
  override `--g` locally (we removed ~20 duplicate `:root { --g: Npx }`
  overrides across page CSS files for exactly this reason).
- **Bottom breathing room (`--nav-safe`):** `48px`, applied as
  `padding-bottom` on long pages.

## Radius scale

- `--radius-lg` (12px) — outer containers (e.g. the Home Works/Research panels)
- `--radius-md` (10px) — cards/elements nested inside a `--radius-lg` container
- `--radius-sm` (6px) — small chips, inputs

Nested radius should always be ≤ its parent's, per the scale above.

## Motion

- **Spring/bounce easing:** `cubic-bezier(.34, 1.56, .64, 1)` — used for
  anything that should feel like it settles with a little overshoot
  (hover lifts, toggle thumbs, icon rotations). This is the site's
  signature easing; reach for it before inventing a new curve.
- **Underline/reveal sweeps:** plain `ease-out`, ~0.25s.
- Respect `prefers-reduced-motion: reduce` — decorative
  animations/transitions should no-op, not just run faster.

## Navbar

- **Gutter:** `.tn-inner` padding is `var(--g)`, same as every page — the
  navbar's left/right edges always line up with page content below it.
- **Contact is a CTA, not a nav link:** it's excluded from `NAV_ITEMS` in
  `TopNav.jsx` and rendered separately as `.tn-cta` — a solid `--accent`
  pill, pinned to the right via `margin-left: auto` (which works whether
  or not `.tn-links` is visible, since `.tn-links` itself is `flex:1` on
  desktop). It stays visible at every breakpoint, including alongside the
  mobile hamburger — don't add Contact back into the link list or the
  mobile dropdown, that would duplicate it.

## Page header pattern -- the "title card"

Work, Blogs, Resume and Contact open with the shared `PageHero`
(`src/components/PageHero.jsx` + `PageHero.css`):

```
<PageHero title="…" sub="…" />          // Work, Blog
<PageHero title="…" sub="…" aside={<Portrait … />}>…extra lines…</PageHero>   // Resume
```

- **One full-width tinted band** (`#e8eef3` → `#dce6ee`), not a left/right
  split. The title is oversized Literata (`clamp(3.25rem, 10.5vw, 9.5rem)`)
  sitting on the band's lower edge, the subtitle under it.
- **The page overlaps the band.** The hero scrolls away normally (it is NOT
  pinned -- a pinned hero made the title and portrait look stuck while the
  page covered them). It sits at `z-index: -1` and the page root must set
  `isolation: isolate`; every following sibling gets the page background,
  and the first one rises 28px over the hero's lower edge with rounded top
  corners and a soft shadow.
- **Nothing from further down the page is repeated in the hero** -- no cover
  photos, thumbnails, counts or stats. The only imagery allowed is the
  person's own cut-out portrait (`aside`), which stands on the band's bottom
  edge in front of the title; the sheet covers its cropped lower edge.
- No eyebrow line, no decorative grid or frames.
- **One title size for all four pages** (Work, Blogs, Resume, Contact): the
  `--fs-hero` token (`clamp(3rem, 7vw, 6.5rem)`, `--fs-hero-sm` on phones), with
  the same line height (1.1, enough clearance that a descender never touches the
  next line) and tracking (-0.02em). Don't size a hero title per page. The About
  page keeps its own hero. `--fs-h1` still applies to ordinary page titles.

## Custom cursor

`src/components/CustomCursor.jsx` replaces the OS cursor sitewide with a
small camera-viewfinder (corner brackets + center dot, `--accent`
colored) — a nod to the photography side of the profile. It only
activates on `(pointer: fine)` devices (checked via `matchMedia`, so
touch is completely untouched) and has four states, driven by
`element.closest()` against selector lists in that file:
`default` (resting), `interactive` (links/buttons/nav — brackets relax
outward), `view` (photos, project/blog cards, videos — brackets pull in
tight around a small expand glyph — "focus lock"), and `text`
(inputs/textareas — cursor hides entirely, native caret takes over).
A brief scale-down on mousedown gives click feedback (a shutter-click
squeeze). When adding a new "this opens something bigger" element
(another card type, a lightbox trigger, etc.), add its class to
`VIEW_SELECTOR` in CustomCursor.jsx rather than inventing a separate
per-page cursor — that's what used to exist for the ProjectDetail photo
grid (`.pd-cursor`) before it was folded into this shared component.

## Card pattern — universal, not just Home

Every card-like surface on the site (Home Works/Research marquee cards,
Work's `.proj-card` list, Blog's `.bl-card`/`.bl-featured`, Lab's
`.lab-video`) follows the same physical language:

- **Resting shadow**, always — `box-shadow: 0 1px 2px rgba(26,24,20,.06), 0
  8px 24px rgba(26,24,20,.08)` (or the equivalent on a dark surface like
  `.lab-video`). A card with *zero* shadow until hover is a tell that it
  was added later without checking what the rest of the site does — every
  card should feel picked-up-off-the-table even before you touch it.
- **Hover**: shadow deepens substantially and the card lifts (`-5px` to
  `-7px` via `transform: translateY()`), using the spring easing above.
- **Radius**: `--radius-lg` for standalone cards, `--radius-md` for a card
  nested inside another `--radius-lg` container (the Home marquee panels).

Don't add a new card type with only a hover shadow and no resting one —
that inconsistency is exactly what made the site feel like disconnected
pages rather than one product before this pass.

## Footer

`src/components/Footer.jsx` renders once in `App.jsx`, after `<main>`, on
every route — not per-page. It's a dark (`--ink`) surface, a deliberate
break from the cream page background so it reads as a definite end-of-page
bookend. Contains: logo + identity tagline, a flat list of the main nav
links (excluding the Contact CTA — Contact is still reachable via the
navbar CTA), the same `SOCIALS` list as the Home hero (imported from
`src/data/socials.js`, not redeclared), and a copyright line. If the nav
structure changes, update `LINKS` in `Footer.jsx` to match — it's a
separate array from `TopNav.jsx`'s `NAV_ITEMS` by necessity (the footer
doesn't need the CV dropdown children), but the top-level pages listed
should stay in sync.

## Voice & persona

Copy on this site — especially the Home hero, which is the one place the
site talks about *him* rather than his CV — is grounded in a workshop
conducted with the professor specifically to get this right. Two things
from it should keep steering future copy decisions:

- **Self-identity**: asked which single word he'd want a student to use,
  he said "Designer and Researcher and a creative artist" — not
  "Professor." Lead with that framing over an institutional title when
  writing about who he is (see the Home hero bio).
- **Values**: Curiosity, Mentorship, Innovation, Friendly, Experimentation,
  and Rigour are strongly-him; Strict is explicitly *not* him. Copy should
  read warm and curious, never stiff or authoritative-for-its-own-sake —
  but "Rigour" being strongly-him is exactly why the site itself shouldn't
  expose its own process (no literal workshop mechanics, sticky-note
  language, or values-sorting UI on the actual pages — that reads as
  internal scaffolding, not a finished, considered site).
- **Audience**: students and designers are primary; academics/researchers
  secondary; general public/gallerists occasional. When in doubt about
  which reader a piece of copy is for, write for a student first.

## Accessibility (target: WCAG 2.2 Level AA)

Conventions every page and component follows -- keep them when adding to the site:

- **Every page sets its title** with `usePageTitle('Page name')` (`src/hooks/usePageTitle.js`).
  Detail pages pass their own name (project, article, CV section).
- **Page changes are announced.** `PageTransition` fires `route-shown` after each swap;
  `RouteAnnouncer` (App.jsx) reads the new title in a live region and focuses `#main-content`.
  Only one `<main>` per page -- it lives in App.jsx, never in a page.
- **Tabs use the real tabs pattern** (`role=tablist/tab/tabpanel`, roving tabindex, arrow keys):
  see Work.jsx. `aria-selected` is invalid on plain buttons.
- **Modals are real dialogs** (`role=dialog`, `aria-modal`, focus in on open, Tab kept inside,
  Escape closes, focus returned to the opener): see `Slideshow` in PhotoGallery.jsx. They sit above
  the navbar (z-index 99999).
- **Forms:** a visible `<label>` per field, `autoComplete` where it applies, validation messages
  tied to fields with `aria-describedby` + `aria-invalid`, focus moved to the first problem
  (Contact.jsx). Field borders must be >= 3:1 (`#86817a`), placeholders >= 4.5:1.
- **Target size:** >= 24px always, 44px on touch / <= 860px (`src/styles/a11y.css`). Add new small
  links/buttons to that list.
- **Text:** nothing under 14px; body copy >= 1.05rem; `--muted` is #534e48 (7.4:1).
- **Motion:** respect `prefers-reduced-motion` (intro, page transitions, stacking and the Lab strip
  all switch off); anything that moves by itself for more than 5s can be paused or skipped
  (the intro has a "Skip intro" button and Escape).
- **Focus is never hidden:** `#root` has `scroll-padding-top` for the fixed navbar and pinned tabs.
- **Names:** an accessible name must contain the visible text (e.g. "Slide Show", not an unrelated
  aria-label).

**How to test:** `npm install --no-save axe-core`, then in the browser load
`/node_modules/axe-core/axe.min.js` on a page (after skipping the intro) and run
`axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})`.

## Performance & search (SEO)

**Load less, later**
- The intro and GSAP are lazy chunks: the intro plays once per browsing session (not for reduced motion), and GSAP
  loads in the background after first paint. Pages swap without animation if a click beats it.
- Fonts are bundled (`@fontsource-variable/dm-sans` and `/literata`, imported in `main.jsx`), not fetched from Google;
  the two latin files are preloaded by a small plugin in `vite.config.js`. Use `var(--display)` for headlines.
- Background route preloading waits until the page has loaded plus ~2.5s, and is skipped on data-saver / 2G.
- The portrait ships as 560w / 900w / 1380w (`Portrait.jsx` srcset). New large photos need a `srcset` + intrinsic
  `width`/`height`; article covers use `src/utils/imageSizes.js`.
- CMS content is cached in localStorage (`djm-cms:v1:*`) and refreshed in the background; bump the version in
  `src/lib/cms.js` if a mapped shape changes. `prefetchFor()` starts the request before React mounts.
- Loading placeholders are full-screen tall so the footer never shows and then jumps (layout shift).
- `vercel.json` sets long-lived caching for `/assets/*` and a week for images/fonts.

**Search & sharing**
- `src/seo/routes.js` is the single source for every page's title, description, canonical path, social image and
  structured data. Pages call `usePageTitle(xxxMeta(...))`; `scripts/prerender.mjs` (run by `npm run build`) uses the
  same builders to write a real HTML file per page (`dist/<route>.html`, served at clean URLs), a `<noscript>`
  summary, an image preload for the hero/cover, and `sitemap.xml`. New static pages must be added to `routes.js`
  and to the `pages` list in the script.
- Blog articles published in Sanity after a deploy work immediately in the browser but only get their own static
  HTML on the next deploy (a Vercel deploy hook fired on publish would automate that).
- Unknown addresses render `NotFound` (`noindex`).
- Share image: `public/og-image.jpg` (1200x630).

**How to measure:** `npx lighthouse <url> --form-factor=mobile --only-categories=performance,seo` (needs Chrome).
- **Routing on Vercel (`vercel.json`):** with `cleanUrls` on, a rewrite destination must not end in `.html`. Only `/news/:slug` and `/blogs/:slug` are rewritten (to `/app`), because they can be published after a deploy; every other unknown address gets `404.html` with a real 404 status. A new client-only route needs either a prerendered page (add it to `scripts/prerender.mjs`) or its own rewrite, or it will 404 when opened directly.
- A post page may say "not found" only after this visit's own content request has answered (`fresh` from `useCms`), never from the saved copy.
- Spoken names (`aria-label`) must contain the words visible on the control (WCAG 2.5.3).
- The home page preloads the slideshow's first image (`originalUpload()` in `src/utils/imageSizes.js`, shared by the slider and the prerender step).
- **Address:** the site is `https://www.deepakjohnmathew.com` (domain and DNS on Vercel; the bare domain and `djn.vercel.app` forward to it). The address lives in `SITE` (`src/seo/routes.js`), `index.html`, `public/robots.txt` and the host redirect in `vercel.json`. Any new address must also be added to Sanity's CORS origins, or News and Blogs come up empty.

## Home page redesign (Oct 2026): work first

The professor asked for the portfolio to lead with his work, not a portrait. The home page now opens with a
large photograph (`src/assets/djteaching-*.webp`, from his own photo) with an offset gradient plate behind it,
a quiet text column (grey intro lines with ink highlights, plain text links), then **Selected work**: a typographic
index of the projects with a stepped gradient filling the space between each title and its year (`WorkIndex`).

- **Palette:** off-white `--bg #f7f7f7`; the signature gradient `--gradient-soft` (lavender `--g-lavender`, peach
  `--g-peach`, cream `--g-cream`, salmon `--g-salmon`), sampled from the design reference. Use it pale and sparingly.
- **Type:** `--grotesk` (Inter Tight) for the hero text and the index; Literata for headlines with one italic word in
  `--accent` ("Selected *work*", "News & *Updates*"). Body stays DM Sans.
- **Corners:** cards and panels stay square (see tokens.css).
- **Rules of thumb:** image-led, few elements per block, muted grey text with the key words in ink, tiny uppercase
  column labels, no decorative geometric shapes.


## Whole-site redesign (Oct 2026, branch `redesign`)

The home page language now covers every page. Summary of what changed from the old (cream, serif, dark) site:

- **Type:** one family, Inter. Inter Tight (`--display`, `--grotesk`) sets every headline, the index and big numerals;
  Inter (`--body`, `--serif`) sets text. DM Sans and Literata are gone. Headlines are plain ink, one colour.
- **Colour:** neutral off-white `--bg #f7f7f7`, ink `#141414`, neutral greys; the pastel signature gradient
  (`--gradient-soft`) is the only decoration.
- **Page heroes (`PageHero`):** a soft pastel wash fading into the page, a large grotesque title bottom-left, a grey subtitle.
- **Footer:** light, a 3px gradient edge, text links, no grid animation.
- **Transitions:** pages use a flat gradient sheet that rises, sets the destination's title bottom-left (where the
  next page's hero title sits), and leaves upward; projects use the camera shutter with pale gradient blades and a
  centred wall label; blog articles use the quiet crossfade; news update pages swap instantly.
- **Corners / shadows:** square cards, soft layered shadows (see tokens.css).


## Page transitions (Oct 2026 revision)

- **Pages (default):** two gradient sheets rise (a paler one leads, the main one follows 70 ms later, top edge softly arced), the old page steps back (dims, scales to .985), the destination's name sets itself bottom-left where the next hero title sits, then the sheets leave upward one after the other.
- **Staged arrivals:** the new page's own entrance animations would play unseen under the cover, so at the swap its heading, subtitle and picture are held (`animation: none`, hidden) and brought up in turn (`stagger .08`) as the cover lifts. Selectors are the `ENTER` list in `App.jsx` (pages) and the `.pd-hero-*` list (projects).
- **Projects:** camera shutter with pale-gradient blades, wall label, arrivals as the blades part. **Blog articles:** quiet crossfade + accent line. **News update pages:** instant swap. Reduced motion: instant swap.
- **Robustness:** the swap waits (up to 2.5 s) for the new page's code, so a slow connection holds the cover instead of flashing a loading screen; a second click mid-transition retargets cleanly.


## Accent colour (Oct 2026)

The old brand blue (`#1c5d8c`) is gone. The one accent is now a deep indigo, `--accent: #4338ca` (`--accent-rgb: 67, 56, 202`),
taken from the lavender end of the signature gradient. It is used for link/title hovers, focus rings, the active nav
underline, progress fills and the hover state of ink buttons (darker step `#3730a3`). Contrast: 7.4:1 on `--bg`,
5.7:1 on the peach. Everything else stays ink on off-white. To change it, edit the two tokens in `tokens.css`.

## Home Option 2 spacing

`.hp--work` sets one rhythm: every section ends with the same gap `--S` (about 104-184 px, 80-120 px on phones) and the
next starts flush, so the white space between any two blocks is identical. The slideshow stage height is
`100vh - 430px` so its title and controls still fit in the first screen from 720 px tall screens upward.


## Home type scale (Oct 2026): one clear order

The page's largest text is the name (the h1), then the project title, then the section headings, so the eye starts in the right place:

| Level | Element | Size (desktop / phone) |
|---|---|---|
| 1 | Name (h1) | 48 px / 28 px, weight 600 |
| 2 | Project title (slideshow) | 40 px / 25.6 px |
| 2 | Section headings (News & Updates, About, At work, Selected work) | 40 px / 25.6 px, weight 400 |

Section headings are the same size as the project title and lighter than the name, so they never outrank the person or the work. Both home layouts use it. A check in `scratchpad/pp/hier.mjs` (name > title >= headings at five screen sizes) passes.

## Dark theme (Oct 2026)

- **Default is light**, for everyone. Dark applies only when a visitor picks it with the switch in the navbar (beside Contact, same height and radius). The device's own dark-mode setting is deliberately not followed. The choice is saved in `localStorage` under `djm-theme`; a small script in `index.html` sets `<html data-theme>` before first paint, so there is no flash.
- The light theme declares `color-scheme: only light` (meta tag and `:root`), so a phone browser's forced dark mode leaves it alone. Keep the `only`.
- **Everything is tokens.** Components use `--bg --ink --sub --muted --rule --accent --surface --surface-2 --text-soft --on-ink --on-accent --accent-deep --danger` and the `--*-rgb` triplets (for `rgba(var(--ink-rgb), .3)` lines and shadows). `:root[data-theme="dark"]` in `src/styles/tokens.css` overrides the values. Never write a literal `#fff`/`#000` for a surface or text. Literal colours are only for things dark by design (text on photographs, the white buttons over images).
- Pastel layers (gradient plate, page-top washes) use `--g-*` and `--wash-*`, deepened in dark. Derive tints with `color-mix()` from tokens.
- **Changeover:** `hooks/useTheme.js` uses the View Transitions API: the page cross-fades (opacity only, 550 ms, GPU-run) from the old theme to the new. A growing clip-path circle was tried first and stuttered on large screens (it repaints every frame). While it runs, `html.theme-switching` turns off every element's own CSS transition, otherwise ~30 links, chips and buttons start `.2s` colour fades under the fade and shimmer. Reduced motion or no API support: instant swap.
- Don't put `backdrop-filter` on an ancestor of a `position: fixed` overlay (it becomes the containing block). The navbar blur lives on `.tn::before` for this reason.
