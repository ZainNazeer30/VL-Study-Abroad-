// Brand, navigation and contact details in one place.
// Update the WhatsApp number, email and website here and it changes across the whole site.

export const BRAND = {
  name: 'VL Study Abroad',
  suffix: 'Consultants',
  fullName: 'VL Study Abroad Consultants',
  blurb:
    'Three years in Pakistan\u2019s visa and education sector, and VL Study Abroad since 2025, helping students find their place at universities across Italy and France.',
}

export const CONTACT = {
  email: 'vlstudy.online@gmail.com',
  website: 'www.vlstudy.online',
  websiteUrl: 'https://www.vlstudy.online',
  phone: '+92 321 5208625',
  // The same number for a tel: link (a normal phone call).
  tel: '+923215208625',
  hoursText: '10:00 am to 4:30 pm, Monday to Saturday',
  hoursShort: '10:00 am – 4:30 pm',
  hoursOpens: '10:00',
  hoursCloses: '16:30',
  hoursDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  // Real number, in international format with no spaces or symbols, used to build the wa.me link below.
  whatsapp: 'https://wa.me/923215208625',
}

export const SOCIAL = [
  { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/share/1YUPTvTdaB/' },
  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/vl.study.abroad/' },
  {
    label: 'LinkedIn',
    icon: 'linkedin',
    href: 'https://www.linkedin.com/company/vl-study-abroad-consultants/',
  },
]

export const FORMS = {
  endpoint: '',
}

export const NAV_ITEMS = [
  { label: 'Italy', to: '/italy' },
  { label: 'France', to: '/france' },
  {
    label: 'Universities',
    to: '/universities',
    children: [
      { label: 'All universities', to: '/universities' },
      { label: 'Bachelor degrees', to: '/universities/bachelors' },
      { label: 'Master degrees', to: '/universities/masters' },
    ],
  },
  { label: 'Scholarships', to: '/scholarships' },
  { label: 'IELTS practice', to: '/ielts-practice' },
  { label: 'Guides', to: '/blog' },
  { label: 'About', to: '/about' },
]

export const FOOTER_LINKS = {
  quick: [
    { label: 'Home', to: '/' },
    { label: 'Study in Italy', to: '/italy' },
    { label: 'Study in France', to: '/france' },
    { label: 'Universities', to: '/universities' },
    { label: 'Bachelor degrees', to: '/universities/bachelors' },
    { label: 'Master degrees', to: '/universities/masters' },
    { label: 'Scholarships', to: '/scholarships' },
    { label: 'Free IELTS practice', to: '/ielts-practice' },
    { label: 'Guides and answers', to: '/blog' },
  ],
  company: [
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'Free profile review', to: '/apply' },
  ],
  guides: [
    { label: 'Applying from Pakistan', to: '/blog/apply-to-italy-and-france-from-pakistan' },
    { label: 'HEC, IBCC and MOFA order', to: '/blog/hec-ibcc-mofa-attestation-order' },
    { label: 'Fully funded scholarships', to: '/blog/fully-funded-scholarships-for-pakistani-students' },
    { label: 'DSU scholarship in Italy', to: '/blog/dsu-scholarship-italy-for-pakistani-students' },
    { label: 'Eiffel scholarship in France', to: '/blog/eiffel-scholarship-france-for-pakistani-students' },
    { label: 'Italy student visa', to: '/blog/italy-student-visa-from-pakistan' },
    { label: 'France student visa', to: '/blog/france-student-visa-from-pakistan' },
  ],
}

export const TILE = { bg: 'bg-surface', fg: 'text-navy' }

export const GUIDE_PDFS = {
  italy: {
    title: 'The Italy student visa from Pakistan',
    blurb: 'The June 2026 embassy checklist, the money to show and the steps in order.',
    file: '/guides/italy-student-visa-guide.pdf',
    pages: '2 pages',
  },
  france: {
    title: 'The France student visa from Pakistan',
    blurb: 'Campus France, the interview, the file and a document checklist.',
    file: '/guides/france-student-visa-guide.pdf',
    pages: '2 pages',
  },
  scholarships: {
    title: 'Scholarships in Italy and France',
    blurb: 'DSU by region, Eiffel, and which ones Pakistani students can actually apply for.',
    file: '/guides/scholarships-italy-france-guide.pdf',
    pages: '2 pages',
  },
}

export const STATUS = {
  green: { bg: 'bg-green-soft', fg: 'text-green' },
  rust: { bg: 'bg-rust-soft', fg: 'text-rust' },
  neutral: { bg: 'bg-surface', fg: 'text-ink' },
}
