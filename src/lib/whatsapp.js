import { CONTACT } from '../data/site'
import { UNIVERSITIES } from '../data/universities'
import { slugify } from './slug'

const TOPICS = {
  '/italy': 'studying in Italy',
  '/france': 'studying in France',
  '/ielts-practice': 'IELTS and the band I need',
  '/scholarships': 'scholarships in Italy and France',
  '/universities': 'universities in Italy and France',
  '/universities/bachelors': 'a Bachelor in Italy or France',
  '/universities/masters': 'a Master in Italy or France',
  '/about': 'working with VL Study Abroad',
}

function topicFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (TOPICS[path]) return TOPICS[path]
  const university = UNIVERSITIES.find((u) => path === `/universities/${slugify(u.name)}`)
  return university ? university.name : 'studying in Italy or France'
}

const INTAKE = { 'Sep 2027': 'September 2027' }

/**
 * The first message of a WhatsApp chat, written from what the student was looking at. Nothing is sent:
 * WhatsApp opens with the text in the box and the student can change it. Unset values are left out,
 * and no name, number or marks ever go in.
 */
export function whatsappText({ pathname = '/', topic, university, degree, country, intake } = {}) {
  if (university || degree || country) {
    const what = degree ? `a ${degree.toLowerCase()}'s degree` : 'studying'
    const where = university ? ` at ${university}` : country ? ` in ${country}` : ''
    const when = intake && INTAKE[intake] ? ` for ${INTAKE[intake]}` : ''
    return `Hello VL, I'm considering ${what}${where}${when}. Could you help me check which courses are still accepting applications and what the first year may cost?`
  }
  return `Hello VL, I have a question about ${topic || topicFor(pathname)}.`
}

/** A WhatsApp link with that first message. */
export function whatsappLink(pathname = '/', context = {}) {
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(whatsappText({ pathname, ...context }))}`
}
