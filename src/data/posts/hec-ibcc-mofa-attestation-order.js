// Article body for /blog/hec-ibcc-mofa-attestation-order

export default {
  body: [
    {
      p: 'Attestation is the part of studying abroad that nobody warns Pakistani students about until it is already late. It is not hard. It is just sequential, and each stage refuses to act until the previous one has stamped the paper.',
    },
    { h2: 'The short answer' },
    {
      table: {
        head: ['Document', 'Goes to', 'Then to'],
        rows: [
          ['Matric certificate', 'IBCC', 'MOFA'],
          ['FSc, FA or Intermediate certificate', 'IBCC', 'MOFA'],
          ['O Levels or A Levels', 'IBCC (equivalence certificate)', 'MOFA'],
          ['Bachelor degree and transcript', 'HEC', 'MOFA'],
          ['Master degree and transcript', 'HEC', 'MOFA'],
          ['Birth certificate or NADRA documents', 'Issuing authority', 'MOFA'],
        ],
      },
    },
    {
      p: 'For Italy, MOFA is now the last stamp. Pakistan has joined the Apostille Convention, and since 18 November 2024 the Italian Embassy in Islamabad accepts only documents that carry a MOFA apostille. It no longer legalises them itself. After the apostille, the documents are translated into Italian.',
    },
    {
      source: {
        label: 'Italian Embassy in Islamabad: apostille notice',
        url: 'https://ambislamabad.esteri.it/en/?p=1802',
      },
    },
    {
      p: 'For France, follow the document list in your \u00c9tudes en France file, and ask the university whether it wants the apostille or the ordinary MOFA attestation.',
    },
    {
      note: 'MOFA will not stamp anything IBCC or HEC has not already attested, so there is no way to jump the queue. When you apply to MOFA, ask for the apostille and not the ordinary attestation if the document is for Italy.',
    },

    { h2: 'IBCC, for school certificates' },
    {
      p: 'The Inter Board Committee of Chairmen handles Matric and Intermediate level documents, and issues equivalence certificates for O and A Levels. If you studied under a foreign board, the equivalence certificate is the document European universities and consulates actually want, because it states your result in terms a Pakistani board result would be understood in.',
    },
    {
      p: 'You will typically need the original certificate, the detailed marks certificate, your CNIC or B Form and passport copies, and the fee. Regional offices exist in the major cities, and the timing varies with the season. Around results time it is slower.',
    },

    { h2: 'HEC, for degrees' },
    {
      p: 'The Higher Education Commission attests degrees and transcripts from recognised Pakistani universities. HEC runs an online appointment system, and this is where students lose the most time, because appointments in the busy months fill up well in advance. Book the appointment before you have your documents in hand if the system lets you, then work backwards.',
    },
    {
      p: 'HEC will not attest a degree from an institution it does not recognise, and it will not attest a provisional certificate in place of the real one in every case. If you have only just finished, ask your university how quickly it issues the final degree, because that date, not your result date, is what governs your timeline.',
    },

    { h2: 'MOFA, after both' },
    {
      p: 'The Ministry of Foreign Affairs works on documents that already carry an IBCC or HEC stamp. It is usually the fastest of the three stages, as long as the previous stamp is there and correct. In October 2026 MOFA opened an online system for many attestation and apostille requests, so check its portal before you travel to an office.',
    },
    {
      source: { label: 'MOFA apostille portal', url: 'https://apostille.mofa.gov.pk/' },
    },

    { h2: 'How long the whole chain takes' },
    {
      p: 'With nothing going wrong and appointments available, students commonly get through the full chain in four to eight weeks. In the busy period, or if a document has to be reissued, three months is realistic. Build your plan around the slow version.',
    },
    {
      ul: [
        'Get every original document in hand first, including the final degree, not a provisional one.',
        'Make good quality copies and scans of everything before you start, because you will be asked for the same file repeatedly.',
        'Do school certificates and degrees in parallel, not one after the other. IBCC and HEC are separate queues.',
        'Book the HEC appointment as early as the system allows.',
        'Keep a single folder, physical and digital, and never break it up.',
      ],
    },

    { h2: 'Translations' },
    {
      p: 'Italy wants your academic documents translated into Italian for the visa, even when they are in English, with the translation notarised and apostilled too. France usually wants French, though English is accepted for parts of some processes. Translation happens after attestation, not before, because the translator has to translate the stamps too. Ask before you pay: a translation done at the wrong stage has to be redone.',
    },

    { h2: 'What actually goes wrong' },
    {
      ol: [
        'Starting attestation after receiving an admission offer, which leaves six weeks of work in a four week window.',
        'Attesting a provisional degree, then having to repeat the chain with the final one.',
        'A name spelled differently on the passport and on the degree. Fix this before attestation, not after.',
        'Translating before attesting.',
        'Getting only the degree attested and not the transcript, when the university asks for both.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Does IBCC or HEC come first?',
      a: 'Neither comes before the other, because they handle different documents. Matric and Intermediate go to IBCC, degrees go to HEC, and both queues can be run at the same time. What is fixed is that MOFA comes after IBCC or HEC.',
    },
    {
      q: 'How long does HEC attestation take?',
      a: 'The attestation itself is usually done on the day of your appointment. The wait is for the appointment slot, which in the busy months can be several weeks out, so book it as early as the online system allows.',
    },
    {
      q: 'Do I need MOFA attestation for an Italy or France student visa?',
      a: 'For Italy, yes, and it has to be the apostille. The Italian Embassy in Islamabad has accepted only apostilled Pakistani documents since 18 November 2024. For France, follow the list in your Campus France file, which usually includes MOFA as well.',
    },
    {
      q: 'Should documents be translated before or after attestation?',
      a: 'After. The translator needs to translate the attestation stamps as well as the document, so a translation done first has to be repeated.',
    },
  ],
}
