// Guide metadata. Each body lives in src/data/posts/<slug>.js and is registered in postBodies.js.
// The build reads `slug` and `updated` from here for the sitemap and the prerendered pages.
export const BLOG_CATEGORIES = ['All', 'Applying', 'Visas', 'Scholarships', 'Money', 'Life abroad']

export const POSTS = [
  {
    slug: 'apply-to-italy-and-france-from-pakistan',
    author: 'kashan',
    title: 'How to apply to a university in Italy or France from Pakistan',
    seoTitle: 'Apply to Italy or France from Pakistan',
    description:
      'A step by step guide for Pakistani students: documents, attestation, Universitaly and Campus France, deadlines and the student visa, in the order you meet them.',
    excerpt:
      'The whole route, from the day you decide to go to the day you get your visa, written for a student applying from Pakistan rather than from anywhere else.',
    category: 'Applying',
    image: 'blogApply',
    date: '2026-08-04',
    updated: '2026-12-21',
    read: 9,
    keywords: [
      'apply to italy from pakistan',
      'apply to france from pakistan',
      'study in europe from pakistan',
      'universitaly',
      'campus france pakistan',
    ],
    related: [
      'hec-ibcc-mofa-attestation-order',
      'fully-funded-scholarships-for-pakistani-students',
      'intake-deadlines-italy-france',
    ],
  },

  {
    slug: 'hec-ibcc-mofa-attestation-order',
    author: 'kashan',
    title: 'HEC, IBCC and MOFA apostille, in the right order',
    seoTitle: 'HEC, IBCC and MOFA Apostille: Right Order',
    description:
      'Which documents go to IBCC, which go to HEC, and why Italy now accepts only the MOFA apostille. The exact order and timings for study abroad from Pakistan.',
    excerpt:
      'Matric to IBCC, degree to HEC, both to MOFA for the apostille, then translation. Get the order wrong and you start again.',
    category: 'Applying',
    image: 'blogAttestation',
    date: '2026-07-21',
    updated: '2026-12-21',
    read: 7,
    keywords: [
      'hec attestation for study abroad',
      'ibcc attestation',
      'mofa attestation pakistan',
      'document attestation for italy student visa',
    ],
    related: [
      'apply-to-italy-and-france-from-pakistan',
      'italy-student-visa-from-pakistan',
      'france-student-visa-from-pakistan',
    ],
  },

  {
    slug: 'fully-funded-scholarships-for-pakistani-students',
    author: 'kashan',
    title: 'Fully funded scholarships in Italy and France for Pakistani students',
    seoTitle: 'Fully Funded Scholarships in Italy & France',
    description:
      'Which scholarships in Italy and France actually cover tuition and living costs, who qualifies, and what a Pakistani student needs to apply for each one.',
    excerpt:
      'The difference between a scholarship that covers your life and one that trims your fee, and the handful in Italy and France that genuinely do the first.',
    category: 'Scholarships',
    image: 'blogScholarships',
    date: '2026-07-07',
    updated: '2026-12-23',
    read: 8,
    keywords: [
      'fully funded scholarships for pakistani students',
      'dsu scholarship italy',
      'eiffel excellence scholarship',
      'scholarships in italy for pakistani students',
      'scholarships in france for pakistani students',
    ],
    related: [
      'cost-of-studying-in-italy-and-france',
      'apply-to-italy-and-france-from-pakistan',
      'intake-deadlines-italy-france',
    ],
  },

  {
    slug: 'italy-student-visa-from-pakistan',
    author: 'kashan',
    title: 'The Italy student visa from Pakistan, step by step',
    seoTitle: 'Italy Student Visa Requirements from Pakistan',
    description:
      'The June 2026 checklist from the Italian Embassy in Islamabad: €10,179.85 in your own account, a B2 certificate, apostilled documents, and how long it takes.',
    excerpt:
      'Pre enrolment, the Declaration of Value, the funds question and the appointment in Islamabad, in the order a Pakistani applicant meets them.',
    category: 'Visas',
    image: 'blogItalyVisa',
    date: '2026-06-16',
    updated: '2026-12-21',
    read: 8,
    keywords: [
      'italy student visa from pakistan',
      'italy study visa requirements pakistan',
      'universitaly pre enrolment',
      'declaration of value italy',
      'italy student visa bank statement',
    ],
    related: [
      'hec-ibcc-mofa-attestation-order',
      'france-student-visa-from-pakistan',
      'cost-of-studying-in-italy-and-france',
    ],
  },

  {
    slug: 'france-student-visa-from-pakistan',
    author: 'kashan',
    title: 'The France student visa from Pakistan, and the Campus France step',
    seoTitle: 'France Student Visa Requirements from Pakistan',
    description:
      'How Campus France and Études en France fit into the French student visa, what the interview asks, and how much money a Pakistani student needs to show.',
    excerpt:
      'France runs its applications through a government platform and interviews you before your file reaches a university. Here is how that works from Pakistan.',
    category: 'Visas',
    image: 'blogFranceVisa',
    date: '2026-06-02',
    updated: '2026-12-21',
    read: 7,
    keywords: [
      'france student visa from pakistan',
      'campus france pakistan',
      'etudes en france',
      'france study visa requirements',
      'france student visa interview',
    ],
    related: [
      'italy-student-visa-from-pakistan',
      'fully-funded-scholarships-for-pakistani-students',
      'study-without-ielts',
    ],
  },

  {
    slug: 'cost-of-studying-in-italy-and-france',
    author: 'umer',
    title: 'What it costs to study in Italy or France',
    seoTitle: 'Cost of Studying in Italy and France',
    description:
      'Tuition, rent, food, transport and the one off costs nobody budgets for, laid out for a Pakistani student comparing Italy and France on a real budget.',
    excerpt:
      'Tuition is the small number. Rent is the big one. Here is a realistic monthly budget for both countries, plus the one off costs that catch families out.',
    category: 'Money',
    image: 'blogCost',
    date: '2026-05-19',
    updated: '2026-12-21',
    read: 7,
    keywords: [
      'cost of studying in italy for pakistani students',
      'cost of studying in france',
      'italy tuition fees for international students',
      'france tuition fees',
      'study abroad budget pakistan',
    ],
    related: [
      'fully-funded-scholarships-for-pakistani-students',
      'italy-student-visa-from-pakistan',
      'choosing-a-university-in-italy-or-france',
    ],
  },

  {
    slug: 'study-without-ielts',
    author: 'umer',
    title: 'Can you study in Italy or France without IELTS?',
    seoTitle: 'Study in Italy or France Without IELTS',
    description:
      'You can often get admission with a Medium of Instruction letter, but the Italian visa now needs a B2 certificate. What to do in each case from Pakistan.',
    excerpt:
      'For admission, often yes. For the Italian visa, no longer: since June 2026 the embassy asks for a B2 certificate. Here is how to plan around both.',
    category: 'Applying',
    image: 'blogIelts',
    date: '2026-05-05',
    updated: '2026-12-21',
    read: 5,
    keywords: [
      'study in italy without ielts',
      'study in france without ielts',
      'medium of instruction letter',
      'study abroad without ielts from pakistan',
    ],
    related: [
      'apply-to-italy-and-france-from-pakistan',
      'france-student-visa-from-pakistan',
      'choosing-a-university-in-italy-or-france',
    ],
  },

  {
    slug: 'choosing-a-university-in-italy-or-france',
    author: 'umer',
    title: 'How to choose a university in Italy or France, and not regret it',
    seoTitle: 'Choosing a University in Italy or France',
    description:
      'Rankings are the least useful way to pick. What actually decides three good years abroad: city, cost, language of teaching, housing and life after graduation.',
    excerpt:
      'The ranking is the least useful number on the page. Five things matter more, and four of them are things you can check in an afternoon.',
    category: 'Applying',
    image: 'blogChoosing',
    date: '2026-04-14',
    updated: '2026-07-12',
    read: 6,
    keywords: [
      'best universities in italy for pakistani students',
      'best universities in france for international students',
      'how to choose a university abroad',
      'english taught programmes italy',
    ],
    related: [
      'cost-of-studying-in-italy-and-france',
      'apply-to-italy-and-france-from-pakistan',
      'study-without-ielts',
    ],
  },

  {
    slug: 'intake-deadlines-italy-france',
    author: 'umer',
    title: 'Italy and France intake deadlines, month by month',
    seoTitle: 'Italy and France Intake Deadlines',
    description:
      'When applications open and close for Italian and French universities, when scholarship deadlines fall, and what you should be doing in each month of the year.',
    excerpt:
      'The calendar most students see too late: the published deadlines for September 2027, and what should be finished in each month before them.',
    category: 'Applying',
    image: 'blogDeadlines',
    date: '2026-04-02',
    updated: '2026-12-21',
    read: 6,
    keywords: [
      'italy university deadlines',
      'france application deadline',
      'september intake italy',
      'campus france deadline pakistan',
      'study abroad intake 2027',
    ],
    related: [
      'apply-to-italy-and-france-from-pakistan',
      'fully-funded-scholarships-for-pakistani-students',
      'hec-ibcc-mofa-attestation-order',
    ],
  },

  {
    slug: 'dsu-scholarship-italy-for-pakistani-students',
    author: 'kashan',
    title: 'DSU scholarship in Italy: what it pays and how to apply',
    seoTitle: 'DSU Scholarship Italy for Pakistani Students',
    description:
      'What the DSU scholarship in Italy pays, the income limit in each region, when to apply and which family papers Pakistani students need. 2026/27 figures.',
    excerpt:
      'DSU is not one national scholarship with one fixed amount. Each region publishes its own call. Here is how Pakistani students should approach it.',
    category: 'Scholarships',
    image: 'scholarshipGuide',
    date: '2026-10-01',
    updated: '2026-12-21',
    read: 9,
    keywords: [
      'dsu scholarship italy for pakistani students',
      'dsu scholarship requirements pakistan',
      'italy regional scholarship',
      'italy scholarship for pakistani students',
    ],
    related: [
      'fully-funded-scholarships-for-pakistani-students',
      'cost-of-studying-in-italy-and-france',
      'italy-student-visa-from-pakistan',
    ],
  },
  {
    slug: 'eiffel-scholarship-france-for-pakistani-students',
    author: 'umer',
    title: 'Eiffel Excellence Scholarship for Pakistani students: how the application works',
    seoTitle: 'Eiffel Scholarship France for Pakistani Students',
    description:
      'How the France Excellence Eiffel scholarship works, who can apply, what it pays and why Pakistani students must be nominated by a French institution.',
    excerpt:
      'The Eiffel scholarship is not a direct student application. A French university or institution must submit the candidate, so the university conversation comes first.',
    category: 'Scholarships',
    image: 'eiffelGuide',
    date: '2026-10-01',
    updated: '2026-10-01',
    read: 8,
    keywords: [
      'eiffel scholarship france for pakistani students',
      'france excellence eiffel scholarship',
      'eiffel scholarship requirements',
      'fully funded scholarship france',
    ],
    related: [
      'fully-funded-scholarships-for-pakistani-students',
      'france-student-visa-from-pakistan',
      'france-student-visa-from-pakistan',
    ],
  },
  {
    slug: 'italy-vs-france-for-pakistani-students',
    author: 'kashan',
    title: 'Italy vs France for Pakistani students: compare the route before you apply',
    seoTitle: 'Italy vs France for Pakistani Students',
    description:
      'Compare Italy and France for Pakistani students across tuition, scholarships, applications, documents, language and student visa steps.',
    excerpt:
      'There is no universal answer. The right country depends on your qualification, subject, budget and how much paperwork you can manage before the intake.',
    category: 'Life abroad',
    image: 'italyLife',
    date: '2026-10-01',
    updated: '2026-12-21',
    read: 8,
    keywords: [
      'italy vs france for pakistani students',
      'italy or france for masters',
      'study in italy or france',
      'europe study abroad pakistan',
    ],
    related: [
      'choosing-a-university-in-italy-or-france',
      'cost-of-studying-in-italy-and-france',
      'apply-to-italy-and-france-from-pakistan',
    ],
  },
]

export const POST_BY_SLUG = Object.fromEntries(POSTS.map((p) => [p.slug, p]))

export function formatPostDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
