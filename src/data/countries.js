import { BOUTMY, sciencesPoFees } from './fees.js'

// Content for the Study in Italy and Study in France pages.

export const COUNTRIES = {
  italy: {
    key: 'italy',
    name: 'Italy',
    flag: '🇮🇹',
    badge: { bg: 'bg-green-soft', fg: 'text-green' },
    seoTitle: 'Study in Italy from Pakistan 2027: Fees, DSU & Visa',
    metaDescription:
      'Study in Italy from Pakistan in September 2027: open deadlines, fees from €300 a year, the DSU scholarship, English rules and the study visa from Islamabad.',
    heroKey: 'italyHero',
    lifeKey: 'italyLife',
    heroTitle: 'Study in Italy from Pakistan',
    heroText:
      'Public universities with fees many families can manage, hundreds of degrees taught in English, and scholarships based on family income. This page takes you from the first shortlist to the visa.',
    figures: [
      { v: '€300 to €3,900', l: 'tuition a year at public universities' },
      { v: '€7,171', l: 'where a full DSU grant starts, with tuition waived' },
      { v: '€10,179.85', l: 'to show for the visa, in your own account' },
      { v: '20 hours', l: 'of paid work allowed each week' },
    ],
    boardIntro:
      'Italian universities run separate calls, so several are still open. A visa takes time, so the earlier call is nearly always the better one.',
    whoCan: [
      'For a Bachelor you need twelve years of schooling: FSc, FA, ICS, A Levels or an equivalent. Some courses also have an admission test, and English-taught Bachelor degrees are fewer, so the shortlist is smaller.',
      'For a Master you need a Bachelor degree in a related subject. This is where Italy is strongest for students from Pakistan, because most English-taught degrees are at Master level. Many universities consider applicants from about 60 percent or a CGPA of 2.5, and the technical universities ask for more.',
      'A study gap does not stop you. Say what you did in that time, in one honest sentence, and add a letter or certificate if you have one.',
    ],
    unis: [
      {
        name: 'University of Bologna',
        city: 'Bologna',
        known: 'The oldest university in the world, with strong departments in almost every field.',
      },
      {
        name: 'Politecnico di Milano',
        city: 'Milan',
        known: 'One of the top technical universities anywhere for engineering, architecture and design.',
      },
      {
        name: 'Sapienza University of Rome',
        city: 'Rome',
        known: 'One of the largest universities in Europe, with excellent science and humanities.',
      },
      {
        name: 'University of Padua',
        city: 'Padua',
        known: 'A historic research university where Galileo once taught, strong in medicine and psychology.',
      },
      {
        name: 'Politecnico di Torino',
        city: 'Turin',
        known: 'Engineering and architecture in a city where rent is much lower than in Milan.',
      },
    ],
    courses: [
      'Engineering',
      'Architecture',
      'Design and Fashion',
      'Business and Management',
      'Computer Science',
      'Medicine',
      'Economics',
      'International Relations',
    ],
    costs: [
      { l: 'Tuition, Sapienza University of Rome', v: '€300 to €1,500 a year' },
      { l: 'Tuition, University of Bologna', v: '€1,157 (Bachelor) or €1,357 (Master)' },
      { l: 'Tuition, University of Padua', v: '€2,790 to about €2,990 a year' },
      { l: 'Tuition, Politecnico di Milano, Master', v: 'About €3,900 a year' },
      { l: 'Room in a shared flat', v: '€250 to €500 a month' },
      { l: 'Food and groceries', v: '€200 to €300 a month' },
      { l: 'Transport and extras', v: '€50 to €120 a month' },
    ],
    costNote:
      'Tuition is the 2026/27 amount for students whose family lives outside Italy. Milan and Rome are the dearest cities for rent. Padua, Turin and most smaller cities cost less.',
    scholarships: [
      {
        name: 'DSU regional scholarship',
        fullyFunded: true,
        d: 'Based on family income. In 2026/27 a full grant started at €7,171 a year for a student living away from home and reached about €8,250 with services in some regions. Tuition is waived, and many regions add a room or canteen meals. Each region has its own form, income limit and deadline, usually between June and September.',
      },
      {
        name: 'University awards',
        fullyFunded: false,
        label: 'Varies',
        d: 'Some universities give a grant or a fee waiver to strong applicants, often only to those who apply in the first call. Check the scholarship page of each university on your list.',
      },
    ],
    requirements: [
      'FSc, A Levels or an equivalent twelve years of schooling for a Bachelor, or a related Bachelor degree for a Master',
      'Transcripts and certificates for every level you have finished',
      'Proof of English in the form the course accepts, such as IELTS 6.0. Some universities take a Medium of Instruction letter, but see the visa section before you rely on one',
      'A passport that is valid for the whole application year',
      'A motivation letter and CV for most Master programmes',
      'A CIMEA statement or a Declaration of Value for your qualification, whichever your university asks for',
    ],
    visaIntro:
      'You apply for a national (type D) study visa through the Italian Embassy in Islamabad, or the Consulate in Karachi if you live in its area. The embassy published a new checklist in June 2026 and it is stricter than most guides online.',
    visaDocs: [
      'Your Universitaly pre-enrolment, validated by the university, and the admission letter',
      '€10,179.85 for the year in a bank account in your own name. Cash and guarantees from outside the family are not accepted. If a parent supports you, add an affidavit, apostilled and translated into Italian',
      'A B2 language certificate that covers all four skills, such as IELTS or TOEFL, or a B2 certificate from the Italian university',
      'Your degrees and certificates, apostilled by MOFA and translated into Italian',
      'A CIMEA statement or a Declaration of Value',
      'A NADRA Family Registration Certificate, apostilled and less than six months old',
      'Health insurance of at least €30,000, a place to stay and a flight reservation',
      'A letter that explains why you chose this course in Italy',
    ],
    visaNote:
      'A Medium of Instruction letter can be enough for admission and still not be enough for the visa. If you plan to study in English, book IELTS or TOEFL early.',
    timeline: [
      {
        t: 'Choose courses and apply',
        when: 'Now to March 2027',
        d: 'Six to eight applications, with the first deadlines on 28 January.',
      },
      {
        t: 'Get your documents apostilled',
        when: 'At the same time',
        d: 'IBCC for Matric and FSc, HEC for a degree, then MOFA. Start now, because the queues are the slowest part.',
      },
      {
        t: 'Accept an offer and pre-enrol on Universitaly',
        when: 'April to July',
        d: 'Universitaly is the government portal that links your admission to your visa. It is not the admission itself.',
      },
      {
        t: 'Apply for the DSU scholarship',
        when: 'June to September',
        d: 'On the website of the region where your university is. Family income papers take weeks to prepare.',
      },
      {
        t: 'Hand in the visa file',
        when: 'June to August',
        d: 'Decisions usually take two to six weeks, and longer in the busy season.',
      },
      {
        t: 'Arrive and register',
        when: 'September 2027',
        d: 'Apply for your residence permit within eight working days of arriving, and get your tax code (codice fiscale).',
      },
    ],
    sources: [
      {
        label: 'Italian Embassy in Islamabad: study visa checklist, June 2026',
        url: 'https://ambislamabad.esteri.it/wp-content/uploads/2026/06/ME10_Study-visa-D.pdf',
      },
      {
        label: 'Universitaly: procedures for international students',
        url: 'https://www.universitaly.it/it/studenti-stranieri',
      },
      {
        label: 'Sapienza University of Rome: fees',
        url: 'https://www.uniroma1.it/en/pagina/tuition-fees-and-benefits',
      },
      { label: 'University of Padua: fees', url: 'https://www.unipd.it/en/tuition-fees' },
      {
        label: 'DiSCo Lazio: right to study call 2026/27',
        url: 'https://laziodisco.it/wp-content/uploads/2026/07/BANDO-DIRITTO-ALLO-STUDIO-ENG-26-27.pdf',
      },
    ],
    lifestyle:
      'Studying in Italy is real work, but the day to day is genuinely nice. A coffee between lectures, dinner with classmates, a weekend trip from Florence to the mountains. Student cities like Bologna and Padua are safe, easy to get around and not expensive.',
    faqs: [
      {
        q: 'Do I need to speak Italian?',
        a: 'Not for the English-taught programs. A little Italian makes daily life easier, and most universities run free classes for international students.',
      },
      { q: 'Can I work while I study?', a: 'Yes. A student permit lets you work up to 20 hours a week.' },
      {
        q: 'How much money do I need to show for the Italy study visa?',
        a: '€10,179.85 for the academic year, in a bank account in your own name. It replaced the older figure of €6,947.33, so anything written before 2026 shows too little. The embassy looks at the balance and also at how steadily the money came in. If your parents support you, an affidavit has to state how much, from what income and for how long, and it must be apostilled and translated into Italian.',
      },
      {
        q: 'Can I study in Italy without IELTS?',
        a: 'You can often be admitted without it, because several universities accept a Medium of Instruction letter. The visa is different. The Italian Embassy in Islamabad asks for a B2 certificate, such as IELTS or TOEFL, or one issued by the Italian university, so plan to take a test.',
      },
      {
        q: 'Is the DSU scholarship really within reach?',
        a: 'For many students, yes. It looks at family income first, and the income limit in 2026/27 was between €25,000 and €28,339.88 depending on the region. What decides it in practice is whether your family income papers are complete, translated and in on time.',
      },
      {
        q: 'Is a visa guaranteed once I have an admission letter?',
        a: 'No. Admission and Universitaly support your visa file, but the embassy makes its own decision on your documents, your funds and your reasons for studying.',
      },
      {
        q: 'Does a study gap stop me from applying to Italy?',
        a: 'No. A gap is normal in Pakistani academic records and Italian universities are used to seeing them. Just say what you did. A year of work, a language course, a certificate, a family situation or an illness is all fine if you say it clearly and, where you can, add a letter or a certificate. Put it in your motivation letter in one honest sentence.',
      },
      {
        q: 'Can I stay in Italy after I graduate?',
        a: 'There is a route. Italy lets a graduate move from a student permit to a permit to look for work, and then to a work permit once you have a job. The duration and the conditions are set nationally and have changed more than once in recent years, so treat any figure you read anywhere as needing confirmation for the year you finish. Plan for it early in your final year, because you apply from inside Italy before your student permit ends.',
      },
      {
        q: 'Can I travel to other European countries on an Italian student visa?',
        a: 'Yes. Once you hold a valid Italian visa and residence permit you can travel in the Schengen area as a visitor, within the usual short stay limits, without applying separately to each country. It is one of the quieter advantages of Italy over the UK, and worth knowing before you compare the two on cost alone.',
      },
      {
        q: 'What do I have to do in my first weeks in Italy?',
        a: 'Two things, and both are easy to leave too late. You apply for your residence permit, the permesso di soggiorno, within eight working days of arriving. The kit is collected and submitted at a designated post office counter, and you are then given an appointment at the questura for fingerprints. You also need a codice fiscale, the tax code, before you can open a bank account, sign a rental contract or register with a doctor. Neither is difficult. Both cause real problems when a student assumes they can wait until term settles down.',
      },
      {
        q: 'Can I study medicine in Italy in English?',
        a: 'Yes, several public universities teach medicine in English, and you get in through the IMAT admission test. It is competitive and runs on its own timetable, separate from ordinary applications, so it needs planning well ahead. If you want medicine, tell us on the first call so we can plan for IMAT.',
      },
    ],
  },

  france: {
    key: 'france',
    name: 'France',
    flag: '🇫🇷',
    badge: { bg: 'bg-gold-soft', fg: 'text-navy' },
    seoTitle: 'Study in France from Pakistan 2027: Fees & Campus France',
    metaDescription:
      'Study in France from Pakistan: what is still open for September 2027, the Campus France process, public fees, the Eiffel scholarship and the student visa.',
    heroKey: 'franceHero',
    lifeKey: 'franceLife',
    heroTitle: 'Study in France from Pakistan',
    heroText:
      'Well known universities, one fixed public fee, and a year to look for work after a Master. Most students from Pakistan go through Campus France, and its dates come earlier than people expect. Here is how it works.',
    figures: [
      { v: '€2,902', l: 'a year for a public Bachelor degree' },
      { v: '€3,950', l: 'a year for a public Master degree' },
      { v: '€877.50', l: 'to show for each month, for the visa' },
      { v: '1 year', l: 'to look for work after a Master' },
    ],
    boardIntro:
      'The main Campus France round for September 2027 closed on 15 December 2026. These schools take applications on their own websites, so they are the way in that is left.',
    whoCan: [
      'For a Bachelor you need twelve years of schooling: FSc, FA, ICS, A Levels or an equivalent. Most public Bachelor degrees are taught in French, so without B2 French your choice is small.',
      'For a Master you need a Bachelor degree in a related subject. English-taught Masters are common in science, engineering, business and public policy, and they usually ask for IELTS 6.0 to 6.5.',
      'French selection reads more than your marks. Your motivation letter, and for most students an interview with Campus France, have to show why this course follows from what you studied.',
    ],
    unis: [
      {
        name: 'Sorbonne University',
        city: 'Paris',
        known: 'A famous research university, strong in the humanities and sciences.',
      },
      {
        name: 'Sciences Po',
        city: 'Paris',
        known:
          'One of the most respected schools for political science and public policy, judged on your essays as much as your transcript.',
      },
      {
        name: 'Université PSL',
        city: 'Paris',
        known: 'The highest ranked university in France, selective and research led.',
        opens: 'Dates differ by Master, so check psl.eu',
      },
      {
        name: 'Université Paris-Saclay',
        city: 'Paris (Saclay)',
        known: 'Among the best in the world for mathematics and physics, with English-taught Masters.',
      },
      {
        name: 'Université Grenoble Alpes',
        city: 'Grenoble',
        known: 'A leading science and engineering hub with a big international community.',
      },
      {
        name: 'Université de Lyon',
        city: 'Lyon',
        known: 'A major student city with strong business and science faculties.',
      },
      {
        name: "Université Côte d'Azur",
        city: 'Nice',
        known: 'Data science and AI, next to the Sophia Antipolis technology park.',
      },
    ],
    courses: [
      'Business and Management',
      'Computer Science',
      'Data Science and AI',
      'Engineering',
      'Fashion and Luxury',
      'Hospitality',
      'Political Science',
      'Finance',
    ],
    costs: [
      { l: 'Public tuition, Bachelor', v: '€2,902 a year' },
      { l: 'Public tuition, Master', v: '€3,950 a year' },
      { l: 'CROUS or shared housing', v: '€250 to €600 a month' },
      { l: 'Food, transport and extras', v: '€300 to €450 a month' },
    ],
    costNote:
      'Tuition is the 2026/27 rate for non-EU students. Rent in Paris is well above Lyon, Grenoble or Nice.',
    scholarships: [
      {
        name: 'Eiffel Excellence scholarship',
        fullyFunded: false,
        label: 'Monthly allowance',
        d: '€1,200 a month for Master students, plus travel and insurance. Eiffel does not pay tuition, so ask the university what it charges Eiffel students. The university nominates you, and the national deadline for 2027 is 6 January.',
      },
      {
        name: 'Émile Boutmy scholarship',
        fullyFunded: false,
        d: `A Sciences Po scholarship that lowers the fixed non-EU fee (${sciencesPoFees()}). It is not automatic: ask for it in the "Financial information" part of your Sciences Po application. For September 2027 the Bachelor deadline is ${BOUTMY.bachelorDeadline}; the Master deadlines have passed. It does not pay living costs.`,
      },
      {
        name: 'Tuition fee waivers',
        fullyFunded: false,
        d: 'A decree of May 2026 limits how many non-EU students a public university can exempt. Budget for the full fee unless you have an exemption in writing.',
      },
      {
        name: 'Campus France and embassy grants',
        fullyFunded: false,
        d: 'Country specific grants arranged through the French embassy where you live. Worth checking, but the amount varies.',
      },
    ],
    requirements: [
      'FSc, A Levels or an equivalent twelve years of schooling for a Bachelor, or a related Bachelor degree for a Master',
      'An Études en France file with Campus France Pakistan. Most universities take applications through it, and you need it for the visa in any case',
      'Transcripts and diplomas, with IBCC or HEC attestation and then MOFA, and translated as the university asks',
      'Proof of English, usually IELTS 6.0 to 6.5, or French at B2 for courses taught in French',
      'A motivation letter written for each course, and a CV',
    ],
    visaIntro:
      'From Pakistan you apply for the long stay student visa (VLS-TS), and the Études en France file has to be finished first. If a school accepted you directly, you open a pre-consular file, which Campus France Pakistan lists as due by 30 August 2027 for a September to November start.',
    visaDocs: [
      'Your Campus France confirmation and the admission letter',
      'At least €877.50 for each month of study, in your own name or a sponsor’s. The amount went up on 1 August 2026',
      'Academic documents and your English or French certificate',
      'A place to stay for the first weeks',
      'The France-Visas form, passport and photographs',
    ],
    visaNote:
      'Do not count on the French housing allowance (APL). Since 1 July 2026 most non-EU students without a French need-based scholarship no longer receive it.',
    timeline: [
      {
        t: 'Choose courses and apply',
        when: 'October to mid December',
        d: 'Through Campus France for most universities. For September 2027 this round is over, so the direct route below is what is left.',
      },
      {
        t: 'Or apply directly to a school',
        when: 'Now to spring 2027',
        d: 'Sciences Po takes most Master applications until 21 February 2027. Paris-Saclay sets a date for each Master.',
      },
      {
        t: 'Campus France interview',
        when: 'December to March',
        d: 'A short conversation about your studies, your course and your plans. We practise it with you.',
      },
      {
        t: 'Accept an offer',
        when: 'April to June',
        d: 'Inside Études en France, or by opening the pre-consular file if a school accepted you directly.',
      },
      {
        t: 'Visa appointment',
        when: 'June to August',
        d: 'With your acceptance letter and proof of funds.',
      },
      {
        t: 'Arrive and validate your visa',
        when: 'September 2027',
        d: 'Validate it online, register for health cover and start classes.',
      },
    ],
    sources: [
      {
        label: 'Campus France Pakistan: Études en France rules',
        url: 'https://www.pakistan.campusfrance.org/eef-application-rules',
      },
      {
        label: 'Campus France Pakistan: dates for 2027/28',
        url: 'https://www.pakistan.campusfrance.org/apply-to-french-higher-education-institutions-through-etudes-en-france-candidature-campaign',
      },
      {
        label: 'Campus France Pakistan: student questions and proof of funds',
        url: 'https://www.pakistan.campusfrance.org/frequently-asked-questions-students',
      },
      {
        label: 'French public service: tuition for non-EU students',
        url: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
      },
      {
        label: 'Campus France: Eiffel scholarship',
        url: 'https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program',
      },
    ],
    lifestyle:
      'France gives you a proper international student life. Meals at the campus canteen run between €1 and €3.30 through CROUS, student discounts are everywhere, and fast trains take you across the country and into the rest of Europe. Paris cafés, food markets in Lyon, the mountains around Grenoble, take your pick.',
    faqs: [
      {
        q: 'Do I need to speak French?',
        a: 'Not for the English-taught programs. Even basic French makes daily life and job hunting a lot easier, so it is worth starting early.',
      },
      {
        q: 'What is Campus France?',
        a: 'It is the official route, called Études en France, that most students outside the EU use to apply and get a visa. We manage it with you.',
      },
      {
        q: 'Can I still apply to France for September 2027?',
        a: 'The main Campus France Pakistan round closed on 15 December 2026, so universities that recruit only through it are closed for this year. Schools that take applications on their own website are different. Most two-year Masters at Sciences Po are open until 21 February 2027, and Paris-Saclay sets its own dates for each Master. If one of them accepts you, you then open a pre-consular file with Campus France, which it lists as due by 30 August 2027 for a September to November start.',
      },
      {
        q: 'Can I stay after I graduate?',
        a: 'Yes, for a time. Master graduates can ask for a one year permit to look for work or start a business. It cannot be renewed, so the usual next step is a work permit once you have a job offer.',
      },
      { q: 'Can I work while I study?', a: 'Yes, up to 964 hours a year, which is about 20 hours a week.' },
    ],
  },
}
