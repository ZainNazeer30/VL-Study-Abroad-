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
}

function topicFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (TOPICS[path]) return TOPICS[path]
  const university = UNIVERSITIES.find((u) => path === `/universities/${slugify(u.name)}`)
  return university ? university.name : 'studying in Italy or France'
}

/** A WhatsApp link that opens with a first message, so the team can see what the student was reading. */
export function whatsappLink(pathname = '/') {
  const text = `Hi VL Study Abroad, I have a question about ${topicFor(pathname)}. My last qualification and marks are: `
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
}
