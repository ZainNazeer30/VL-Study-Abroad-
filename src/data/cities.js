// The city picker on the home page. `photo` is an entry in images.js, `x` is where the subject sits
// (0 left, 1 right) for narrow crops, and `fee` is the short form of the fees in universities.js.
export const CITIES = [
  {
    name: 'Rome',
    university: 'Sapienza University of Rome',
    photo: 'uniRome',
    x: 0.36,
    fee: '€300 to €1,500',
  },
  { name: 'Milan', university: 'Politecnico di Milano', photo: 'uniMilan', x: 0.5, fee: 'About €3,900' },
  { name: 'Turin', university: 'Politecnico di Torino', photo: 'uniTurin', x: 0.3, fee: 'Fixed yearly fee' },
  { name: 'Bologna', university: 'University of Bologna', photo: 'uniBologna', x: 0.28, fee: 'From €1,157' },
  { name: 'Paris', university: 'Sciences Po', photo: 'homeFrance', x: 0.66, fee: '€14,900 or €20,640' },
  { name: 'Lyon', university: 'Université de Lyon', photo: 'uniLyon', x: 0.45, fee: '€2,902 or €3,950' },
  { name: 'Nice', university: "Université Côte d'Azur", photo: 'uniNice', x: 0.6, fee: '€2,902 or €3,950' },
]
