const WIDTHS = [480, 768, 1200, 1800]
const WIDE = [640, 1024, 1600, 2000]
const FOUNDER_WIDTHS = [400, 640, 900]

// Builds the set of sizes for one of your own photos in public/img.
function own(slug, alt, { widths = WIDTHS, sizes = '100vw', position = 'center' } = {}) {
  return {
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

export const IMAGES = {
  homeHero: own('graduate-campus-path', 'Graduate standing on a university campus path in cap and gown', {
    widths: WIDE,
    sizes: '(min-width: 1024px) 50vw, 100vw',
  }),

  homeItaly: {
    src: u('photo-1578262634053-eead874052be'),
    fallback: u('photo-1555992828-ca4dbe41d294'),
    alt: 'The historic rooftops and domes of Florence, Italy, seen from above',
  },
  homeFrance: {
    src: u('photo-1526821799652-2dc51675628e'),
    fallback: u('photo-1524396309943-e03f5249f002'),
    alt: 'Paris from the air at golden hour with the Eiffel Tower and Les Invalides',
  },

  scholarshipsHero: {
    src: u('photo-1523240795612-9a054b0db644'),
    fallback: u('photo-1523050854058-8df90110c9f1'),
    alt: 'University students walking together across campus',
  },
  contactHero: {
    src: u('photo-1516321318423-f06f85e504b3'),
    fallback: u('photo-1521737711867-e3b97375f902'),
    alt: 'Students and an advisor discussing university plans together',
  },
  applyHero: {
    src: u('photo-1562774053-701939374585'),
    fallback: u('photo-1498243691581-b145c3f54a5a'),
    alt: 'European university campus building',
  },
  blogHero: {
    src: u('photo-1541339907198-e08756dedf3f'),
    fallback: u('photo-1519452575417-564c1401ecc0'),
    alt: 'Graduating students celebrating on a university campus',
  },

  italyHero: {
    src: u('photo-1745323193093-763059f1eb8c'),
    fallback: u('photo-1510758588288-aa8cf9445f5b'),
    alt: 'A tree lined path leading up to a university building in Italy',
  },
  franceHero: {
    src: u('photo-1531686669028-c55493110d74'),
    fallback: u('photo-1755812970802-20776879c785'),
    alt: 'The Université de Paris building seen in full from across the street',
  },

  italyLife: own('life-reading-room', 'Students working at long desks in a university reading room', {
    sizes: '(min-width: 1024px) 50vw, 100vw',
  }),
  franceLife: own('life-study-desk', 'Students working at library desks under brass reading lamps', {
    sizes: '(min-width: 1024px) 50vw, 100vw',
  }),

  universitiesHero: own('museum-hall', 'Students and visitors inside a historic European university hall', {
    widths: WIDTHS,
    sizes: '(min-width: 1024px) 50vw, 100vw',
    position: 'center 35%',
  }),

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
  founderKashan: own(
    'founder-kashan',
    'Kashan Nazeer, founder of VL Study Abroad Consultants, in a navy suit and tie at the office',
    {
      widths: FOUNDER_WIDTHS,
      sizes: '(min-width: 1024px) 300px, 100vw',
      position: 'center 12%',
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
    src: u('photo-1698153870091-5f2891c73362'),
    fallback: u('photo-1704151101872-6888b508cf7c'),
    alt: 'A university building with stone columns and a gated entrance',
  },
  italyGuide: own(
    'campus-courtyard-gothic',
    'Historic university campus courtyard used as editorial photography for the Italy study guide',
    { sizes: '(min-width: 768px) 50vw, 100vw' },
  ),
  franceGuide: {
    src: u('photo-1513635269975-59663e0ac1ad'),
    alt: 'Students walking through a historic French university district',
  },
  scholarshipGuide: {
    src: u('photo-1535982330050-f1c2fb1c5b3c'),
    fallback: u('photo-1523580846011-d3a5bc25702b'),
    alt: 'International students studying together on campus',
  },

  blogFranceVisa: {
    src: u('photo-1774526993562-abc3f2afac0f'),
    fallback: u('photo-1650211233816-53d4e13a8817'),
    alt: 'The Sorbonne in Paris with French flags above the entrance',
  },
  blogCost: {
    src: u('photo-1509062522246-3755977927d7'),
    fallback: u('photo-1577896851231-70ef18881754'),
    alt: 'Students walking between university buildings',
  },
  blogIelts: {
    src: u('photo-1758270704787-615782711641'),
    fallback: u('photo-1758270704384-9df36d94a29d'),
    alt: 'Students talking and studying together in a university lecture hall',
  },
  blogChoosing: {
    src: u('photo-1564981797816-1043664bf78d'),
    fallback: u('photo-1592280771190-3e2e4d571952'),
    alt: 'Students walking through a European university courtyard',
  },
  blogDeadlines: {
    src: u('photo-1776536025707-9a0a915f85a5'),
    fallback: u('photo-1567760855784-589f09ed5dc6'),
    alt: 'An aerial view of a whole university campus',
  },
}
