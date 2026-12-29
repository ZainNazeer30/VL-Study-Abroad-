// One search-data record for each founder, so Google sees the same person on the About page, on
// their profile page, under every guide they wrote and as the organisation's founder.
import { profilePath } from '../data/about'
import { IMAGES } from '../data/images'
import { absolute } from '../hooks/useSeo'

/** The founder's identity in search data: their profile page address plus #person. */
export const personId = (f) => `${absolute(profilePath(f))}#person`

/** The full record. Only facts the site already shows: name, title, bio line, photo, LinkedIn. */
export function personSchema(f) {
  const img = IMAGES[f.image]
  return {
    '@type': 'Person',
    '@id': personId(f),
    name: f.name,
    url: absolute(profilePath(f)),
    jobTitle: f.role,
    description: f.credential,
    image: img
      ? {
          '@type': 'ImageObject',
          url: absolute(img.src),
          ...(img.width && img.height && { width: img.width, height: img.height }),
          caption: img.alt,
        }
      : undefined,
    sameAs: [f.linkedin],
    knowsAbout: f.knowsAbout,
    worksFor: { '@id': absolute('/#organisation') },
  }
}

/** A short pointer to the full record, for places that only need to say who. */
export const personRef = (f) => ({
  '@type': 'Person',
  '@id': personId(f),
  name: f.name,
  url: absolute(profilePath(f)),
})
