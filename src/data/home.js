// Content for the home page.

export const COUNTRY_PANELS = [
  {
    name: 'Italy',
    to: '/italy',
    className: 'is-italy',
    photo: 'homeItaly',
    facts: [
      ['Tuition at a public university', '€300 to €3,900 a year'],
      ['Main scholarship', 'DSU, by family income. Free tuition and €7,171 or more'],
      ['Money to show for the visa', '€10,179.85, in your own account'],
      ['English', 'B2 certificate, such as IELTS, for the visa'],
      ['How you apply', 'To each university, then Universitaly'],
      ['Work while you study', '20 hours a week'],
    ],
  },
  {
    name: 'France',
    to: '/france',
    className: 'is-france',
    photo: 'franceLife',
    facts: [
      ['Tuition at a public university', '€2,902 Bachelor, €3,950 Master'],
      ['Main scholarship', 'Eiffel, €1,200 a month for a Master'],
      ['Money to show for the visa', '€877.50 a month, yours or a sponsor’s'],
      ['English', 'Usually IELTS 6.0 to 6.5'],
      ['How you apply', 'Mostly through Campus France'],
      ['Work while you study', '964 hours a year'],
    ],
  },
]

export const SOURCES = [
  {
    label: 'Italian Embassy in Islamabad (June 2026)',
    url: 'https://ambislamabad.esteri.it/wp-content/uploads/2026/06/ME10_Study-visa-D.pdf',
  },
  {
    label: 'Campus France Pakistan',
    url: 'https://www.pakistan.campusfrance.org/frequently-asked-questions-students',
  },
  {
    label: 'French public tuition',
    url: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
  },
  { label: 'Sapienza fees', url: 'https://www.uniroma1.it/en/pagina/tuition-fees-and-benefits' },
  {
    label: 'Eiffel',
    url: 'https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program',
  },
]

// The checklist, in the order a student should do things. `tip` shows while it is the next step.
export const READY = [
  {
    id: 'passport',
    name: 'Passport',
    tip: 'Get one first. You need its number for every application, and the name must match your certificates.',
  },
  {
    id: 'papers',
    name: 'All my certificates and transcripts',
    tip: 'Collect the originals: Matric, FSc or A Levels, and your degree if you have one.',
  },
  {
    id: 'attested',
    name: 'IBCC or HEC attestation',
    tip: 'Matric and FSc go to IBCC. A degree goes to HEC. Both can be done at the same time.',
    to: '/blog/hec-ibcc-mofa-attestation-order',
  },
  {
    id: 'mofa',
    name: 'MOFA apostille',
    tip: 'This comes after IBCC or HEC. For Italy, ask for the apostille and not the ordinary attestation.',
    to: '/blog/hec-ibcc-mofa-attestation-order',
  },
  {
    id: 'english',
    name: 'IELTS or TOEFL',
    tip: 'The Italian visa needs a B2 certificate, and most French courses ask for a score.',
    to: '/blog/study-without-ielts',
  },
  {
    id: 'income',
    name: 'Family income papers',
    tip: 'For the DSU scholarship you need proof of what your family earns and owns.',
    to: '/blog/dsu-scholarship-italy-for-pakistani-students',
  },
  {
    id: 'bank',
    name: 'Bank statement for the visa',
    tip: 'Italy asks for €10,179.85 in your own account. Start early, because they look at the history too.',
    to: '/blog/italy-student-visa-from-pakistan',
  },
]

// Shown on the page and given to Google as FAQ data, so both always match.
export const HOME_FAQS = [
  {
    q: 'Can I study in Italy or France without IELTS?',
    a: 'You can often get admission without it, but you may still need a certificate for the visa. Several Italian universities accept a Medium of Instruction letter. The Italian Embassy in Islamabad asks for a B2 language certificate, such as IELTS or TOEFL, with the visa file. In France each programme decides, and most English-taught ones ask for a score.',
  },
  {
    q: 'Is it free to study in Italy for Pakistani students?',
    a: 'It can come close. The regional DSU scholarship looks at family income. If you win it, tuition is waived and you receive a yearly grant, with help for housing and meals in many regions. You apply for it separately from the university, usually between June and September.',
  },
  {
    q: 'What marks do I need?',
    a: 'Many public universities in both countries consider students with about 60 percent or a CGPA of 2.5. Technical universities and the selective Paris schools usually expect 70 percent or a CGPA of 3.0. For a Master, your Bachelor subject has to match.',
  },
  {
    q: 'Can I still apply for September 2027?',
    a: 'For Italy, yes. Politecnico di Milano, Politecnico di Torino and Padua take applications between now and March 2027. For France, the main Campus France Pakistan round closed on 15 December 2026, but Sciences Po, Paris-Saclay and some other schools take applications directly.',
  },
  {
    q: 'How much bank balance do I need to show?',
    a: 'For Italy, €10,179.85 for the year in a bank account in your own name. If your parents support you, that is explained in an apostilled affidavit. For France, at least €877.50 for each month of study. In both cases they also look at how long the money has been there.',
  },
  {
    q: 'Can I apply by myself?',
    a: 'Yes, and our guides are free to help you do it. Students come to us when they want someone to check the shortlist, the order of the documents and the visa file before they send them.',
  },
]
