import { Link } from 'react-router-dom'
import { useRef } from 'react'
import Reveal from '../components/Reveal'
import PageHero from '../components/PageHero'
import Portrait from '../components/Portrait'
import { SOCIALS } from '../data/socials'
import { BIO } from '../data/aboutData'
import usePageTitle from '../hooks/usePageTitle'
import { aboutMeMeta } from '../seo/routes'
import useStackedLayers from '../hooks/useStackedLayers'
import { preloadForPath } from '../routePreload'
import './AboutMe.css'

/* The full biography (/about/me), linked from the About band on the home page.
   The words are in src/data/aboutData.js. */
const NEXT = [
  ['/resume', 'Full résumé'],
  ['/work', 'Selected work'],
  ['/contact', 'Get in touch'],
]

export default function AboutMe() {
  usePageTitle(aboutMeMeta())
  const pageRef = useRef(null)
  useStackedLayers(pageRef)

  return (
    <div className="am" ref={pageRef}>
      <PageHero
        title="About Me"
        sub="Prof. Deepak John Mathew, Department of Design, IIT Hyderabad."
        aside={
          <Portrait
            className="ph-portrait"
            src="/profliepicnobg.webp"
            alt="Portrait of Prof. Deepak John Mathew"
            draggable="false"
            loading="eager"
            decoding="async"
          />
        }
      />

      <div className="am-body">
        {BIO.map(part => (
          <Reveal as="section" className="am-part" key={part.id} aria-labelledby={part.id}>
            <h2 className="am-h" id={part.id}>{part.heading}</h2>
            <p className="am-text">{part.text}</p>
          </Reveal>
        ))}

        <div className="am-more">
          <nav className="am-next" aria-label="Continue reading">
            {NEXT.map(([to, label]) => (
              <Link key={to} to={to} className="am-next-link" onMouseEnter={() => preloadForPath(to)} onFocus={() => preloadForPath(to)}>
                {label} <span aria-hidden="true">&rarr;</span>
              </Link>
            ))}
          </nav>
          <nav className="am-profiles" aria-label="Profiles">
            {SOCIALS.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label} <span aria-hidden="true">&#8599;</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}
