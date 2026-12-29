// Content for the About page.

export const ABOUT_STATS = [
  { v: '3+', l: 'Years of experience' },
  { v: '20+', l: 'Students placed' },
  { v: '2', l: 'Countries we cover' },
]

export const ABOUT_VALUES = [
  {
    icon: 'advice',
    t: 'You hear the truth early',
    d: 'If a university or an intake is out of reach, we tell you on the first call.',
  },
  {
    icon: 'process',
    t: 'You know what comes next',
    d: 'Set fees, set timelines and a way to track your applications any time.',
  },
  {
    icon: 'local',
    t: 'We know both systems',
    d: 'We only work with Italy and France, so we know Universitaly, DSU, Campus France and CROUS well.',
  },
  {
    icon: 'departure',
    t: 'We stay until you settle in',
    d: 'From the first call to your first week on campus, including housing, permits and a bank account.',
  },
]

export const FOUNDERS = [
  {
    key: 'kashan',
    slug: 'kashan-nazeer',
    name: 'Kashan Nazeer',
    role: 'Co-founder and Consultant',
    // The profile page's search description (up to 160 characters) and when its facts last changed.
    seoDescription:
      'Kashan Nazeer is co-founder and consultant at VL Study Abroad, advising students from Pakistan on admissions, funding and visa files for Italy and France.',
    updated: '2026-12-29',
    // The one line version used under an article headline, where there is no room for the bio.
    credential:
      'Co-founder of VL Study Abroad. Three years in Pakistan\u2019s visa and education sector, advising students on admissions, funding and visa files for Italy and France.',
    // What the profile page and search data say he advises on. Taken from the bio below: change both together.
    knowsAbout: [
      'Studying in Italy',
      'Studying in France',
      'University admissions',
      'Scholarships and funding',
      'Student visa files',
      'University selection',
    ],
    initials: 'KN',
    tone: 'gold',
    image: 'founderKashan',
    linkedin: 'https://www.linkedin.com/in/kashan-nazeer-a72475369',
    bio: [
      'Kashan has spent three years in Pakistan\u2019s visa and education sector, the last of them running VL, working directly with students on counselling, university selection, admissions support and planning the year.',
      'He handles most of the counselling side of VL: working out what a student can realistically get into, which funding routes are open to them, and what their documents need before anything is submitted.',
    ],
    quote:
      'Global education can transform careers and lives. My job is to help students confidently take the next step towards a brighter future.',
  },
  {
    key: 'umer',
    slug: 'umer-sattar',
    name: 'Umer Sattar',
    role: 'Educator and Co-founder',
    seoDescription:
      'Umer Sattar is co-founder of VL Study Abroad and a working teacher, helping students from Pakistan choose a country, a programme and a realistic plan.',
    updated: '2026-12-29',
    credential:
      'Co-founder of VL Study Abroad and a working teacher, advising students on choosing a country, a programme and a realistic plan.',
    knowsAbout: [
      'Studying in Italy',
      'Studying in France',
      'Choosing a study destination',
      'Choosing a degree programme',
      'Study abroad planning',
      'University admissions',
    ],
    initials: 'US',
    tone: 'green',
    image: 'founderUmer',
    linkedin: 'https://www.linkedin.com/in/umer-sattar-76221942b/',
    bio: [
      'Umer came to study abroad consultancy from teaching, and still teaches alongside his work at VL. Being in a classroom and in a counselling session in the same week gives him an unusually direct view of what students actually struggle with when they start planning.',
      'He works with students on understanding their options, choosing a destination and a programme that fit them, and moving through admissions with more confidence than they started with.',
    ],
    quote:
      'Good guidance is about more than paperwork. It starts with understanding the student and giving honest, practical advice.',
  },
]

export const AUTHOR_BY_KEY = Object.fromEntries(FOUNDERS.map((f) => [f.key, f]))
export const FOUNDER_BY_SLUG = Object.fromEntries(FOUNDERS.map((f) => [f.slug, f]))

/** Each founder's own page. */
export const profilePath = (f) => `/team/${f.slug}`

export const ABOUT_STORIES = [
  {
    personKey: 'ayesha',
    name: 'Ayesha K.',
    flag: '🇫🇷',
    tag: 'Studying in France',
    quote:
      'The visa guidance made all the difference. Every document was explained clearly, and my appointment went smoothly from start to finish. I never felt like I was figuring it out alone.',
  },
  {
    personKey: 'hamza',
    name: 'Hamza R.',
    flag: '🇮🇹',
    tag: 'Studying in Italy',
    quote:
      "VL helped me find a scholarship I had no idea existed. It's genuinely what made studying in Italy possible for me, and they stayed in touch well after I landed.",
  },
  {
    personKey: 'sana',
    name: 'Sana M.',
    flag: '🎓',
    tag: 'Admissions client',
    quote:
      'Honest, patient and genuinely helpful from the very first call. They walked me through every step of my application and never made me feel rushed.',
  },
]
