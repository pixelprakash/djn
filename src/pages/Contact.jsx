import { useRef } from 'react'
import PageHero from '../components/PageHero'
import usePageTitle from '../hooks/usePageTitle'
import { contactMeta } from '../seo/routes'
import useStackedLayers from '../hooks/useStackedLayers'
import { EMAIL, PLACE, links, MAP_URL } from '../data/contactData'
// import ContactForm from '../components/ContactForm' // switched off: the email address is shown instead
import './Contact.css'

export default function Contact() {
  usePageTitle(contactMeta())
  const pageRef = useRef(null)
  useStackedLayers(pageRef)
  return (
    <div className="contact-page" ref={pageRef}>

      <PageHero
        title="Get in Touch"
        sub="For research collaborations, speaking engagements, and academic partnerships."
      />

      <div className="contact-body">

        {/* -- EMAIL (the form is switched off; see components/ContactForm.jsx) -- */}
        {/* <ContactForm /> */}
        <section className="contact-main" aria-labelledby="ce-title">
          <h2 className="contact-section-title" id="ce-title">Email me</h2>
          <p className="contact-intro">
            Write to me about your enquiry and I will follow up as soon as I can.
          </p>

          <div className="contact-card">
            <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
        </section>

        {/* -- BESIDE THE FORM: where, and elsewhere -- */}
        <aside className="contact-aside" aria-label="Other ways to reach and find me">

          <section className="contact-block">
            <h2 className="contact-block-title">Based at</h2>
            <p className="contact-place">{PLACE.name}</p>
            <p className="contact-address">{PLACE.lines[0]}<br />{PLACE.lines[1]}</p>
            <a className="contact-maplink" href={MAP_URL} target="_blank" rel="noreferrer">
              View on map <span aria-hidden="true">&#8599;</span>
            </a>
          </section>

          <section className="contact-block">
            <h2 className="contact-block-title">Elsewhere online</h2>
            <ul className="contact-links">
              {links.map(l => (
                <li key={l.label}>
                  <a className="contact-link" href={l.href} target="_blank" rel="noreferrer">
                    <span className="contact-link-label">{l.label}</span>
                    <span className="contact-link-value">{l.value}</span>
                    <span className="contact-link-arrow" aria-hidden="true">&#8599;</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

        </aside>
      </div>
    </div>
  )
}
