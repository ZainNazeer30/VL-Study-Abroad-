// Article body for /blog/intake-deadlines-italy-france
import { UNIVERSITIES, DATES_CHECKED } from '../universities'
import { allWindows, shortDate } from '../../lib/dates'

export default {
  body: [
    {
      p: 'Deadlines move year to year and university to university, so treat this as the shape of the year rather than a list of dates. What does not change is the shape: the work that decides your outcome happens six to twelve months before the deadline everyone talks about.',
    },

    { h2: 'The two intakes' },
    {
      ul: [
        'September or October, the main intake in both countries, with the widest choice of programmes and almost all of the scholarship money.',
        'January to March, a smaller intake at some universities, with a narrower choice and much less funding. In Italy it is often limited to people who already live there.',
      ],
    },
    {
      p: 'If you can make the September intake work, make it work. From Pakistan it is usually the only realistic one.',
    },

    { h2: 'Published deadlines for September 2027' },
    {
      p: `These are the dates we could confirm on the official pages on ${DATES_CHECKED}. Each university page on this site links to its source. Single programmes can close earlier.`,
    },
    {
      table: {
        head: ['Closes', 'University', 'For', 'Opened or opens'],
        rows: allWindows(UNIVERSITIES).map((w) => [
          shortDate(w.closes, { year: true }),
          w.university.name,
          w.for,
          shortDate(w.opens, { year: true }),
        ]),
      },
    },

    { h2: 'The year, working backwards from a September start' },
    {
      table: {
        head: ['Month', 'Italy', 'France'],
        rows: [
          [
            'Aug to Sep, a year ahead',
            'Start IBCC and HEC attestation. Book IELTS if needed.',
            'Same. Begin looking at programmes.',
          ],
          [
            'Oct to Nov',
            'Early university rounds start opening. Shortlist programmes.',
            'Études en France opens on 1 October. Submit, do not only prepare.',
          ],
          [
            'Dec to Jan',
            'Many university deadlines fall here. Motivation letters written.',
            'Campus France submissions close, on 15 December for 2027. Interviews follow. Universities send Eiffel nominations by early January.',
          ],
          [
            'Feb to Mar',
            'Further university deadlines. Regional DSU information published.',
            'Institution decisions begin. Later programme deadlines close.',
          ],
          [
            'Mar to May',
            'Universitaly pre enrolment window. DSU applications.',
            'Offers arrive. Accept and begin CROUS housing applications.',
          ],
          [
            'May to Jul',
            'Offers, accommodation, insurance, funds evidence.',
            'Visa appointment booking and the file.',
          ],
          [
            'Jun to Aug',
            'Visa appointment in Islamabad and the decision.',
            'Visa appointment and decision. Flights after approval.',
          ],
          [
            'Sep',
            'Arrive. Permesso di soggiorno within eight working days.',
            'Arrive. Validate the visa online.',
          ],
        ],
      },
    },

    { h2: 'The three dates that actually decide it' },
    {
      ol: [
        'The day you start attestation. Everything downstream waits on this, and it is entirely within your control.',
        'The scholarship deadline, which usually sits before the admission deadline rather than after it. Students who wait for an offer before applying for funding have already missed it.',
        'The date you book the visa appointment. Slots compress badly in the summer, and a file that is ready in June with a September appointment has still lost.',
      ],
    },

    { h2: 'If you are starting late' },
    {
      p: 'Late is a spectrum. Starting in October for the following September is comfortable. Starting in January is tight but workable if your documents are already attested. Starting in April for that September usually means the following year, and anyone who tells you otherwise while taking your money should be treated with suspicion.',
    },
    {
      p: 'We will tell you which intake is realistic on the first call, before you have paid anything. Sometimes the honest answer is to spend six months getting the file right and target the next round properly, and that produces better outcomes than rushing a weak application into a closing window.',
    },
  ],
  faqs: [
    {
      q: 'When do applications for Italian universities open?',
      a: 'It varies. For September 2027, Padua opened on 15 September 2026, Politecnico di Milano on 1 October and Politecnico di Torino on 18 December, with deadlines from 28 January to 31 March 2027. The separate Universitaly pre enrolment window usually falls in the spring.',
    },
    {
      q: 'When is the Campus France deadline for Pakistan?',
      a: 'For September 2027 it was 15 December 2026, moved from a first date of 18 November. The next round should open in the autumn of 2027. If a school has already accepted you directly, the pre-consular date is separate: Campus France Pakistan lists 30 August 2027 for a September to November 2027 start.',
    },
    {
      q: 'Is the February intake worth it?',
      a: 'Usually not from Pakistan. Some Italian universities keep it for people already in Europe: at Politecnico di Torino, second-semester enrolment is only for EU applicants and non EU applicants who live in Italy. Before you plan around a February start, check that the university takes applicants from abroad and that the visa cut-off for that academic year has not passed.',
    },
  ],
}
