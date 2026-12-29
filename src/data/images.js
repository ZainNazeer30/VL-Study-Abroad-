const WIDTHS = [480, 768, 1200, 1800]
const FOUNDER_WIDTHS = [400, 640, 900]

// Builds the set of sizes for one of your own photos in public/img.
function own(slug, alt, { widths = WIDTHS, sizes = '100vw', position = 'center', width, height } = {}) {
  return {
    // The largest file's size, for search data. Only set where it is known.
    ...(width && height && { width, height }),
    src: `/img/${slug}-${widths[widths.length - 1]}.jpg`,
    srcSet: widths.map((w) => `/img/${slug}-${w}.jpg ${w}w`).join(', '),
    webpSet: widths.map((w) => `/img/${slug}-${w}.webp ${w}w`).join(', '),
    sizes,
    position,
    alt,
  }
}

// Asks Unsplash for a wide landscape crop at a fixed photo ID.
const u = (id, w = 1600, h = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

// A tall crop, centred on the part of the photo that matters (0 is the left edge, 1 the right).
const tall = (id, x) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=0.5&w=900&h=1200&q=80`

// Look at every new photo at full size before adding it, and say in `alt` what it really shows.

// Page header photos fill half the page on a computer and the full width on a phone.
const HALF = '(min-width: 1024px) 50vw, 100vw'

export const IMAGES = {
  // The two ways in from the home page.
  homeItaly: {
    src: tall('photo-1541370976299-4d24ebbc9077', 0.82),
    sizes: '(min-width: 900px) 30vw, 50vw',
    alt: 'The dome of Florence Cathedral above the red roofs of the city',
  },
  homeFrance: {
    src: tall('photo-1502602898657-3e91760cbb34', 0.66),
    sizes: '(min-width: 900px) 30vw, 50vw',
    alt: 'The Eiffel Tower beside the Seine at dusk',
  },

  scholarshipsHero: {
    src: u('photo-1523240795612-9a054b0db644'),
    sizes: HALF,
    alt: 'Students laughing around a laptop in a university library',
  },
  blogHero: own('life-reading-room', 'Readers at long wooden tables in a large library', { sizes: HALF }),

  italyHero: {
    src: u('photo-1555992828-ca4dbe41d294'),
    sizes: HALF,
    alt: 'Rome from the air, with the Colosseum in the centre',
  },
  franceHero: {
    src: u('photo-1526821799652-2dc51675628e'),
    sizes: HALF,
    alt: 'Paris from the air at sunset, with the Eiffel Tower and Les Invalides',
  },

  italyLife: {
    src: u('photo-1513581166391-887a96ddeafd'),
    sizes: '(min-width: 1024px) 46rem, 100vw',
    alt: 'The Navigli canals in Milan on a summer evening, lined with lights',
  },
  franceLife: {
    src: u('photo-1499856871958-5b9627545d1a'),
    sizes: '(min-width: 1024px) 46rem, 100vw',
    alt: 'The Pont Alexandre III bridge in Paris at dusk',
  },

  universitiesHero: {
    src: u('photo-1704151101872-6888b508cf7c'),
    sizes: HALF,
    alt: 'The arched courtyard of the University of Milan',
  },

  aboutTeam: own(
    'graduates-raising-caps',
    'International graduates in gowns raising their caps outside their university',
    {
      sizes: '(min-width: 1024px) 50vw, 100vw',
    },
  ),

  founderUmer: own(
    'founder-umer',
    'Umer Sattar, co-founder of VL Study Abroad Consultants, at his desk in a navy suit',
    {
      widths: FOUNDER_WIDTHS,
      sizes: '(min-width: 1024px) 300px, 100vw',
      position: 'center 22%',
    },
  ),
  // Made with generative AI (ChatGPT, then Google). The files keep the IPTC label that says so:
  // do not strip it when making new sizes. See docs/FOUNDER-PROFILES.md.
  founderKashan: own(
    'kashan-nazeer-vl-study-abroad',
    'Kashan Nazeer, co-founder and consultant at VL Study Abroad, in a navy blazer and white shirt at the office',
    {
      widths: [400, 640, 900, 1200],
      sizes: '(min-width: 1024px) 300px, 100vw',
      position: 'center 15%',
      width: 1200,
      height: 1500,
    },
  ),

  blogApply: {
    src: u('photo-1741637335289-c99652d3155f'),
    fallback: u('photo-1616428394230-ba242d33e3ba'),
    alt: 'Students walking past a university building on campus',
  },
  blogAttestation: {
    src: u('photo-1683319598210-d70486f2f996'),
    fallback: u('photo-1501503069356-3c6b82a17d89'),
    alt: 'Students working through papers at tables in a university library',
  },
  blogScholarships: own(
    'graduation-caps-throw',
    'Graduates celebrating and throwing their caps outside their university',
    {
      sizes: '(min-width: 768px) 50vw, 100vw',
    },
  ),
  blogItalyVisa: {
    src: u('photo-1578262634053-eead874052be'),
    alt: 'The towers and rooftops of Florence with green hills behind',
  },
  scholarshipGuide: own('life-study-desk', 'People working at library desks under brass lamps', {
    sizes: '(min-width: 768px) 50vw, 100vw',
  }),

  eiffelGuide: {
    src: u('photo-1511739001486-6bfe10ce785f'),
    alt: 'The Eiffel Tower against a pale blue sky',
  },

  blogFranceVisa: {
    src: u('photo-1531686669028-c55493110d74'),
    alt: 'The entrance of a University of Paris building',
  },
  blogCost: {
    src: u('photo-1531572753322-ad063cecc140'),
    alt: 'Rome from above, looking over St Peter\u2019s Square to the city',
  },
  blogIelts: {
    src: u('photo-1758270704787-615782711641'),
    fallback: u('photo-1758270704384-9df36d94a29d'),
    alt: 'Students talking and studying together in a university lecture hall',
  },
  blogChoosing: {
    src: u('photo-1564981797816-1043664bf78d'),
    alt: 'A bright library with glass walls and red chairs',
  },
  blogDeadlines: {
    src: u('photo-1776536025707-9a0a915f85a5'),
    alt: 'One campus from the air, half in summer and half under snow',
  },

  // One photo of the city for each university. UniversityDetail and the home page use these.
  uniBologna: {
    src: u('photo-1598814828588-53e86798baa7'),
    alt: 'The skyline of Bologna with its medieval towers at sunset',
  },
  uniMilan: {
    src: u('photo-1520440229-6469a149ac59'),
    alt: 'The front of Milan Cathedral',
  },
  uniRome: {
    src: u('photo-1552832230-c0197dd311b5'),
    alt: 'The Colosseum in Rome in the early evening',
  },
  uniPadua: {
    src: u('photo-1523906834658-6e24ef2386f9'),
    alt: 'The Rialto Bridge in Venice, close to Padua by train',
    note: 'Photo: Venice, a short train ride from Padua',
  },
  uniTurin: {
    src: u('photo-1645703697898-67ea1e0e11ec'),
    alt: 'Turin with the spire of the Mole Antonelliana',
  },
  uniSorbonne: {
    src: u('photo-1774526993562-abc3f2afac0f'),
    alt: 'The Sorbonne building in Paris with French and European flags',
  },
  uniSaclay: {
    src: u('photo-1431274172761-fca41d930114'),
    alt: 'The Eiffel Tower in Paris on a clear summer day',
  },
  uniGrenoble: {
    src: u('photo-1745323193093-763059f1eb8c'),
    alt: 'A tree lined path to a modern campus building in autumn',
  },
  uniLyon: {
    src: u('photo-1682249301492-c117bddca579'),
    alt: 'Lyon from the air, where the Sa\u00f4ne curves around the old town',
  },
  uniNice: {
    src: u('photo-1503696967350-ad1874122058'),
    alt: 'The seafront and beach in Nice from above',
  },
  uniSciencesPo: {
    src: u('photo-1524396309943-e03f5249f002'),
    alt: 'Paris rooftops with the Eiffel Tower',
  },
}
