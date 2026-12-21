/* Words about the professor that are shown on the site AND written into the static
   HTML and llms.txt by the build (scripts/content.mjs). Edit them here only.
   Plain data, no React, so Node can load it. */

export const ROLE = 'Professor & Founding head of Design Dept at IIT Hyderabad.'

// The home page's intro sentence; the parts in [brackets] are set in bold.
export const INTRO = ['A ', ['designer'], ', ', ['researcher'], ' and ', ['creative artist'], ' at heart: driven by curiosity, mentorship and a hands-on love of experimentation.']

export const INTERESTS = [
  'Photography',
  'Painting & Printmaking',
  'Design Education',
  'Heritage Preservation',
  'Design Research',
  'VR & Immersive World',
  'Sustainable Design',
]

/* The full biography (/about/me). The text is the professor's own, from the "About"
   page of his earlier site (deepakjohnmathew.net/index.php/author/); the short side
   headings are ours, to help a reader find the part they came for. */
export const BIO = [
  {
    id: 'am-now',
    heading: 'At IIT Hyderabad',
    text: 'Professor Deepak John Mathew is a distinguished academic and practitioner in design, currently a Professor (HAG) at the Department of Design at the Indian Institute of Technology (IIT) Hyderabad. His diverse interests include digital heritage preservation, augmented and virtual reality (AR/VR), photography and imaging, design education, and design innovation. He played a pivotal role in establishing the design department at IIT Hyderabad and significantly contributed to developing the design education curriculum. Additionally, he serves as the Principal Design Investigator at the Design Innovation Centre at IIT Hyderabad, funded by the Ministry of Education. Here, he focuses on merging design and technology to address real-world challenges through innovative solutions.',
  },
  {
    id: 'am-background',
    heading: 'Background & practice',
    text: 'Dr. Mathew holds a Ph.D. in Design Education and a Master’s in Fine Arts (Graphic Arts) from the M.S. University, Vadodara. His expertise encompasses photography, design innovation, AR/VR, and digital heritage preservation. With a rich teaching background in subjects like Analytical Drawing, Composition, Photography, Art History, Color and Form, Illustration, Printmaking, and Painting, he has influenced many students. Beyond academia, Dr. Mathew has curated numerous exhibitions and exhibited his work internationally. He is the author of “Principles of Design through Photography” and a regular contributor to magazines such as Indian Architecture and Builder and Better Photography.',
  },
  {
    id: 'am-drones',
    heading: 'Drone research',
    text: 'Dr. Mathew is also deeply engaged in research on autonomous drones, focusing on their design and application. His work includes developing autonomous passenger drones, using advanced technologies like VR and AR to enhance their functionality and usability. His research at IIT Hyderabad explores innovative drone applications in digital heritage preservation and design education. He aims to leverage drone technology to address real-world challenges, fostering creative entrepreneurial cooperation and collaboration between designers and engineers.',
  },
]
