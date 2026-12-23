import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui'
import { CONTACT, BRAND } from '../data/site'
import { readChoice, saveChoice, clearChoice, applyConsent } from '../lib/consent'
import { useSeo, graph } from '../hooks/useSeo'

const LAST_UPDATED = 'December 2026'

export default function Legal({ which }) {
  const page = which === 'terms' ? TERMS : PRIVACY

  useSeo(page.title, page.description, {
    path: page.path,
    jsonLd: graph({ '@type': 'WebPage', name: page.title, description: page.description }),
  })

  return (
    <div>
      <section className="px-5 pt-6 pb-5 lg:pt-12">
        <Container className="lg:max-w-3xl">
          <h1 className="text-3xl sm:text-4xl text-navy m-0 mb-2">{page.title}</h1>
          <p className="text-sm text-mist m-0">Last updated {LAST_UPDATED}</p>
        </Container>
      </section>

      <section className="px-5 pt-6 pb-10 lg:pb-16">
        <Container className="lg:max-w-3xl">
          {page.sections.map((s, i) => (
            <div key={i} className="mb-6">
              <h2 className="text-lg sm:text-xl text-navy m-0 mb-2.5">{s.h}</h2>
              {s.p?.map((para, j) => (
                <p key={j} className="text-base leading-relaxed text-ink m-0 mb-3">
                  {para}
                </p>
              ))}
              {s.ul && (
                <ul className="m-0 mb-3 pl-0 list-none flex flex-col gap-2">
                  {s.ul.map((li, j) => (
                    <li key={j} className="flex gap-2.5 text-base leading-relaxed text-ink">
                      <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              )}
              {/* Paragraphs that belong after the list rather than before it. */}
              {s.p2?.map((para, j) => (
                <p key={j} className="text-base leading-relaxed text-ink m-0 mb-3">
                  {para}
                </p>
              ))}
            </div>
          ))}

          {/* A policy that says "you can change your mind" has to give you a way to do it. */}
          {which === 'privacy' && <ConsentControl />}

          <div className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-base text-navy m-0 mb-1.5">Questions about this page</h2>
            <p className="text-sm leading-relaxed m-0 mb-2">
              Email{' '}
              <a href={`mailto:${CONTACT.email}`} className="link">
                {CONTACT.email}
              </a>{' '}
              or message us on{' '}
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="link">
                WhatsApp
              </a>
              . We answer every message about data or fees personally.
            </p>
            <Link to="/contact" className="link">
              Contact us
            </Link>
          </div>
        </Container>
      </section>
    </div>
  )
}

const PRIVACY = {
  title: 'Privacy Policy',
  path: '/privacy',
  description:
    'What VL Study Abroad Consultants collects when you fill in a form, what we do with it, how long we keep it and how to have it deleted.',
  sections: [
    {
      h: 'The short version',
      p: [
        `${BRAND.fullName} collects the details you type into a form here so that a counsellor can write back to you. That is the whole purpose. We do not sell your details, we do not pass them to anyone who is not working on your application, and if you ask us to delete them, we delete them.`,
      ],
    },
    {
      h: 'What we collect',
      p: ['Only what you type in. Depending on which form you used, that is:'],
      ul: [
        'Your name, email address and phone or WhatsApp number.',
        'Your current qualification, and the country, university, intake and programme you have in mind.',
        'How you would like us to contact you: a WhatsApp message, a voice call or a video call.',
        'Whatever you choose to write in a message or notes box.',
        'If you booked a call, the day and time you picked.',
      ],
    },
    {
      h: 'Cookies and how we measure the site',
      p: [
        'The first time you open the site we ask whether we may measure how it gets used. Google’s measuring script is not even loaded until you press Accept, so before you answer, and if you decline, nothing is sent to Google and no analytics cookie is set. The site behaves exactly the same either way, and the forms work whatever you choose.',
        'A few small preferences are kept in your own browser only and never sent to us: your answer to that question (vl-cookie-choice), so we do not ask again, the study choices you make on the home page during a visit, and the document checklist you tick.',
        'If you say yes, we use Google Analytics. It sets a cookie and records which pages you open, roughly how long you stay, the rough area you are in (worked out from your IP address, which is shortened before it is stored) and what device and browser you are on. We look at it for one reason: to see which pages are actually helping students, so we know what to write more of.',
        'It also counts a few actions, such as pressing a WhatsApp or call button, moving through a form, or a form reaching us, with the country, degree or university you chose. It never receives your name, phone number, email, marks or anything you type.',
        'Your answer is saved in your browser so you are not asked again on every visit. You can change it whenever you like, using the buttons at the bottom of this page. If you turn measurement off, nothing more is sent from that moment and the analytics cookies are removed. Clearing your browser data clears your answer too, and you will simply be asked again next time.',
        'We do not run ads, we do not build a profile of you, and we do not share anything with advertisers. The advertising and personalisation features in Google Analytics are switched off.',
      ],
    },
    {
      h: 'If you use the IELTS practice and the AI speaking coach',
      p: [
        'You do not need an account, and we do not ask for your name. Reading, listening and word cards work inside your browser and nothing you answer there is sent to us.',
        'The speaking coach is an AI, not a person. The microphone is only switched on after you press “Start conversation” and allow it in your browser. It then records only one answer at a time, while the page shows a red “Recording” sign, never in the background and never while the coach is speaking. It is switched off completely when you pause, end the conversation, switch to typing or leave the page.',
        'When you speak to the coach, ask it a question, or ask it to mark an essay or a spoken answer, your recording or your text goes through our website to Groq, an AI company in the United States. Groq turns your speech into text and writes the coach’s reply, which comes back to your browser. To keep the conversation going, your browser sends the last few messages again with each new turn. We do not save your recordings, your transcripts or your conversations on our side.',
        'Groq says it does not use this data to train AI models and does not normally keep it, but it may store it for up to 30 days to solve errors or stop misuse. Please do not say or write your full name, phone number, address, CNIC or passport number to the coach.',
        'The coach’s voice is made by your own browser’s built-in speech, so we pay nothing for it and we do not send its replies anywhere to be spoken. Some browsers, such as Chrome, may use an online voice from their own maker (for example Google) when your device has no English voice of its own. In that case your browser sends the coach’s reply text, not your recording, to that company to be spoken.',
        'Your browser remembers your settings (level, target band, explanation language and correction style), how many turns you used today, and keeps an unfinished essay until you close the tab. If you finish a conversation, it also keeps a short summary on this device for “My progress”: the date, the activity, how long it took, how many answers, new words and the kinds of mistakes. It never keeps your recordings or the conversation itself. You can delete it at any time with “Delete my progress”, or by clearing your browser data.',
        'The measurement described above, if you accept it, only counts that a practice activity was opened, started or finished. It never receives what you said or wrote, your corrections or your scores.',
        'The coach’s marks are AI-generated practice estimates. They are not official IELTS results, and your real result may differ. The coach does not grade pronunciation.',
        'The coach is written for students, including school students under 18. It is told to keep every conversation suitable for school and to steer away from personal topics. If you are under 18, please use it with a parent or teacher’s knowledge, and do not share personal details with it.',
      ],
    },
    {
      h: 'What we never collect',
      ul: [
        'We never ask for your passport number, CNIC, bank details or card details through this website.',
        'There are no advertising trackers, retargeting pixels or profiling cookies anywhere on the site.',
        'If you say no to the measurement above and do not send a form, we hold nothing at all about your visit.',
      ],
      p: [
        'One line worth reading twice. If somebody contacts you claiming to be us and asks for a bank transfer or a card number through a web form, it is not us. Call the number on the contact page before you pay anybody anything.',
      ],
    },
    {
      h: 'Where it goes, and who else sees it',
      p: [
        'When you send a form it arrives as an email in our own inbox, a counsellor reads it and replies. It stays in that inbox, and for students who go on to become clients, in our own working notes for the application. We work entirely online and keep no paper files, so there is no filing cabinet in an office somewhere with your documents in it.',
        'We do not sell your details and we do not hand them to other consultancies, agents or lead buying services. If your information needs to reach a university, a scholarship body or an embassy, that happens only for a student who has asked us to make that application, and it goes to that institution and nowhere else.',
      ],
      ul: [
        'Our website host, which serves these pages and runs the small program that emails your form to us.',
        'Google, which carries and stores that email in Gmail, and Google Analytics if you agreed to the measurement above.',
        'WhatsApp, owned by Meta, if you choose to message us there. That conversation is covered by WhatsApp\u2019s own privacy terms.',
      ],
      p2: [
        'Some of these companies are based outside Pakistan, so your details may sit on servers in other countries, including the United States and the European Union.',
      ],
    },
    {
      h: 'How long we keep it',
      p: [
        'If you enquire and then decide not to go ahead, we keep the enquiry for as long as it is still useful to you. Students often come back a year later for the next intake. Ask us to delete it at any point and we will.',
        'If you become a client, we keep the records tied to your application while we are working on it and for a reasonable period afterwards, because a question about a visa or an enrolment can turn up months later.',
      ],
    },
    {
      h: 'Your choices',
      ul: [
        'Ask what we hold about you and we will tell you.',
        'Ask us to correct anything that is wrong.',
        'Ask us to delete your details and we will, unless we are in the middle of an application you asked us to run.',
        'Ask us to stop contacting you and we stop.',
        'Ask for a copy of what you gave us, in a form you can pass to someone else.',
        'Change your mind about the measurement cookie whenever you like, using the buttons at the bottom of this page.',
      ],
      p: [
        'Email us and say what you want. There is no form to fill in for this. We will not ask you to prove anything beyond enough for us to be sure it is really you, and we answer within 30 days, usually much sooner.',
        'If you are in the European Union or the United Kingdom, the law there gives you these rights directly, and you can complain to your national data protection authority if you think we have handled your details badly. We would far rather you told us first, so we can put it right.',
      ],
    },
    {
      h: 'Photographs on this site',
      p: [
        'The photographs of Umer and Kashan on the About page are really them. The quotes on the success story cards come from students we have worked with, but the portraits beside those quotes are illustrations, so no student is identifiable from a picture they never agreed to. If a student does agree to appear with their real name and photograph, we ask them in writing first, and they can change their mind at any time.',
      ],
    },
    {
      h: 'Children',
      p: [
        'This site is for students applying to university. If you are under 18, go through the enquiry with a parent or guardian. They will need to be part of the funding and the visa file anyway.',
      ],
    },
    {
      h: 'Changes',
      p: [
        'If this policy changes we update the date at the top of the page. This page describes how we work. It is not legal advice.',
      ],
    },
  ],
}

const TERMS = {
  title: 'Terms of Use',
  path: '/terms',
  description:
    'The terms for using the VL Study Abroad Consultants website: what our guidance is and is not, no guarantee of admission or visa, and how fees are agreed.',
  sections: [
    {
      h: 'What this website is',
      p: [
        `This site describes what ${BRAND.fullName} does and gives general guidance to students applying to universities in Italy and France from Pakistan. Reading it does not put you under contract with us. That happens separately and in writing, when you engage us for a specific piece of work.`,
      ],
    },
    {
      h: 'Guidance, not a decision',
      p: [
        'Nothing here is legal or immigration advice, and we are not a law firm. Universities decide admissions. Embassies and consulates decide visas. Awarding bodies decide scholarships. We prepare your file, advise you and represent you as well as we can, and none of that lets us decide the outcome.',
        'So we do not guarantee admission, a scholarship or a visa, and we would ask you to be careful with any consultant who does.',
      ],
    },
    {
      h: 'How we work with you',
      p: [
        'We operate online. Consultations happen by call, video or WhatsApp, and documents are shared and reviewed digitally. There is no office to visit and no walk in service. That is what lets us charge the same fee to a student in Karachi as to one in Gilgit.',
        'It also means you should be sure you are talking to us. Our number and email address are on the contact page. A message from any other number, or an offer made in our name by somebody else, is not us.',
      ],
    },
    {
      h: 'Accuracy and dates',
      p: [
        'Fees, deadlines, scholarship amounts and visa requirements change, sometimes in the middle of an application cycle. We keep these pages as current as we can and mark when each guide was last updated. Even so, before you make a decision based on a figure here, check it against the university, the embassy or the awarding body for your own intake year. Where a page names an amount, treat it as a guide only.',
      ],
    },
    {
      h: 'Fees and refunds',
      p: [
        'What we charge, what it covers and when it is payable are agreed with you directly and in writing before any paid work begins, along with where you stand on refunds. Nothing is charged through this website, and we will never ask for card details or a bank transfer through a web form.',
      ],
    },
    {
      h: 'What we ask of you',
      ul: [
        'Give us accurate information and genuine documents. We will not submit anything we believe to be false, and doing so puts your own future travel at far more risk than it puts ours.',
        'Meet the deadlines we give you. Most of them belong to somebody else and cannot be moved.',
        'Tell us quickly if your circumstances, your funding or your plans change.',
      ],
    },
    {
      h: 'Other websites',
      p: [
        'We link to university, government and embassy pages so you can check things at the source. We do not control those sites and are not responsible for what is on them, though we would rather you checked them than took our word for it.',
      ],
    },
    {
      h: 'The content on this site',
      p: [
        'The text, the guides and the design here are our own work. Read it, print it and share the links, all of that is welcome. Please do not republish whole articles as your own. A link back is always fine.',
      ],
    },
    {
      h: 'Law',
      p: [
        'These terms are governed by the law of Pakistan. If anything here does not match what we agreed with you in writing for your own case, the written agreement is what counts.',
      ],
    },
  ],
}

function ConsentControl() {
  const [choice, setChoice] = useState(() => readChoice())

  const set = (value) => {
    saveChoice(value)
    applyConsent(value === 'accepted')
    setChoice(value)
  }
  const reset = () => {
    clearChoice()
    setChoice(null)
  }

  const label =
    choice === 'accepted'
      ? 'You have allowed us to measure how the site is used.'
      : choice === 'declined'
        ? 'You have asked us not to measure how the site is used. Nothing is being stored.'
        : 'You have not been asked yet, so nothing is being stored.'

  return (
    <div className="rounded-lg border border-line bg-white p-5 mb-5">
      <h2 className="text-base text-navy m-0 mb-1.5">Your cookie choice</h2>
      <p role="status" aria-live="polite" className="text-sm leading-relaxed text-ink m-0 mb-3">
        {label}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {choice !== 'accepted' && (
          <button type="button" onClick={() => set('accepted')} className="btn-primary btn-sm">
            Allow measurement
          </button>
        )}
        {choice !== 'declined' && (
          <button
            type="button"
            onClick={() => set('declined')}
            className="border border-line bg-white text-navy font-semibold text-sm px-5 py-2.5 rounded-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Turn measurement off
          </button>
        )}
        {choice && (
          <button
            type="button"
            onClick={reset}
            className="link text-sm px-2 py-2.5 cursor-pointer underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Ask me again
          </button>
        )}
      </div>
    </div>
  )
}
