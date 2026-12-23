import { SCIENCES_PO, euro } from './fees.js'

// The city picker on the home page. `photo` is an entry in images.js, `x` is where the subject sits
// (0 left, 1 right) for narrow crops, and `fee` is the short form of the fees in universities.js.
// `ph` are colours taken from the photo, shown while it loads instead of a flat navy box:
// [phone top, phone bottom, wide top, wide bottom, thumbnail].
export const CITIES = [
  {
    name: 'Rome',
    ph: ['#57a9d8', '#51444a', '#63aad2', '#54545c', '#696b75'],
    university: 'Sapienza University of Rome',
    photo: 'uniRome',
    x: 0.36,
    fee: '€300 to €1,500',
  },
  {
    name: 'Milan',
    ph: ['#a2bbd4', '#8d7f70', '#afb3b7', '#a69a8b', '#aaa39d'],
    university: 'Politecnico di Milano',
    photo: 'uniMilan',
    x: 0.5,
    fee: 'About €3,900',
  },
  {
    name: 'Turin',
    ph: ['#b0a5d5', '#6e565a', '#a999c9', '#725c6e', '#897ca6'],
    university: 'Politecnico di Torino',
    photo: 'uniTurin',
    x: 0.3,
    fee: 'Fixed yearly fee',
  },
  {
    name: 'Bologna',
    ph: ['#084a7d', '#62383b', '#446a8a', '#624750', '#4f6280'],
    university: 'University of Bologna',
    photo: 'uniBologna',
    x: 0.28,
    fee: 'From €1,157',
  },
  {
    name: 'Paris',
    ph: ['#72718e', '#5c5763', '#858199', '#918389', '#d2b2b0'],
    university: 'Sciences Po',
    photo: 'homeFrance',
    x: 0.66,
    fee: `${euro(SCIENCES_PO.Bachelor)} or ${euro(SCIENCES_PO.Master)}`,
  },
  {
    name: 'Lyon',
    ph: ['#797976', '#886d5f', '#837e79', '#94786c', '#95857d'],
    university: 'Université de Lyon',
    photo: 'uniLyon',
    x: 0.45,
    fee: '€2,902 or €3,950',
  },
  {
    name: 'Nice',
    ph: ['#c2c7ce', '#8a8a82', '#8f9ca1', '#7e999d', '#8c9ea0'],
    university: "Université Côte d'Azur",
    photo: 'uniNice',
    x: 0.6,
    fee: '€2,902 or €3,950',
  },
]
