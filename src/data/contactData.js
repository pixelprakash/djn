/* Where to find him, shown on the Contact page and written into the static HTML and
   llms.txt by the build. */
import { social } from './socials.js'

export const EMAIL = 'djm@des.iith.ac.in'

export const PLACE = { name: 'Indian Institute of Technology Hyderabad', lines: ['Kandi, Sangareddy', 'Telangana 502284, India'] }

// Social profiles come from the shared list (src/data/socials.js); the two
// non-social links are added here.
export const links = [
  ...['LinkedIn', 'Instagram', 'Facebook', 'Google Scholar'].map(l => {
    const { href, handle } = social(l)
    return { label: l, value: handle, href }
  }),
  { label: 'ResearchGate', value: 'Deepak Mathew',        href: 'https://www.researchgate.net/profile/Deepak-Mathew-3' },
  { label: 'Old website',  value: 'deepakjohnmathew.net', href: 'https://deepakjohnmathew.net' },
]

export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Indian+Institute+of+Technology+Hyderabad+Kandi+Sangareddy'
