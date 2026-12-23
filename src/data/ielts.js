// Everything on /ielts-practice. All of it was written for this site: do not paste questions from real
// IELTS papers or Cambridge books here, they are copyrighted.
// api/tutor.js looks up writing tasks and speaking questions by `id`, so keep ids unique.

export const IELTS_REVIEWED = '2026-12-21'

export const TARGETS = [
  { band: 5, text: 'A good first goal. Most universities will still ask for more.' },
  { band: 6, text: 'Enough for most Bachelor courses, and a sensible goal for the Italian visa.' },
  { band: 7, text: 'More than most English-taught Masters ask for.' },
]

const T = 'True'
const F = 'False'
const NG = 'Not given'

/** Question types: `tf` (true, false, not given), `mc` (choose one) and `gap` (type the missing word). */
export const READING = {
  5: {
    title: 'Finding a room in a new city',
    minutes: 12,
    text: [
      'Every September, thousands of students arrive in university cities and look for a place to live. Many of them start too late. The best rooms near the university are usually taken by the end of June, so it is a good idea to begin in spring.',
      'There are two main choices. The first is a room in a student residence. It is often cheaper, and the price includes water, electricity and internet. However, there are not enough of these rooms for everyone, and the university usually gives them to students from families with a low income. The second choice is a private flat that you share with two or three other people. This costs more, but you can cook when you like and invite your friends.',
      'Before you pay any money, ask for a video call. A real owner will be happy to show you the rooms, the kitchen and the street outside. Never send money to someone who says they are in another country and cannot show you the flat. You should also read the contract slowly. It must say how much the rent is, how long you can stay, and when you will get your deposit back. The deposit is normally one to three months of rent.',
      'Finally, think about travel. A cheap room far from the city can become expensive if you have to buy a train ticket every day.',
    ],
    questions: [
      {
        type: 'tf',
        q: 'The best rooms near the university are normally gone by the end of June.',
        a: T,
        why: 'Paragraph 1: they are "usually taken by the end of June".',
      },
      {
        type: 'tf',
        q: 'Every student can get a room in a student residence.',
        a: F,
        why: 'Paragraph 2: "there are not enough of these rooms for everyone".',
      },
      {
        type: 'tf',
        q: 'Student residences close their doors at midnight.',
        a: NG,
        why: 'The text never talks about opening or closing times.',
      },
      {
        type: 'mc',
        q: 'What does the price of a residence room include?',
        options: ['Meals', 'Water, electricity and internet', 'A train ticket'],
        a: 'Water, electricity and internet',
        why: 'Paragraph 2 lists these three things.',
      },
      {
        type: 'mc',
        q: 'Why does the writer tell you to ask for a video call?',
        options: ['To practise the language', 'To get a lower price', 'To check that the flat is real'],
        a: 'To check that the flat is real',
        why: 'Paragraph 3: a real owner can show you the flat. Someone who is lying cannot.',
      },
      {
        type: 'gap',
        q: 'A private flat is usually shared with two or three other ___.',
        a: ['people'],
        why: 'Paragraph 2: "share with two or three other people".',
      },
      {
        type: 'gap',
        q: 'The contract must say when you will get your ___ back.',
        a: ['deposit'],
        why: 'Paragraph 3: "when you will get your deposit back".',
      },
      {
        type: 'mc',
        q: 'What is the main idea of the last paragraph?',
        options: [
          'Trains are the best way to travel',
          'A cheap room can cost more in the end',
          'Students should live outside the city',
        ],
        a: 'A cheap room can cost more in the end',
        why: 'If you pay for a train every day, the cheap room becomes expensive.',
      },
    ],
  },
  6: {
    title: 'Small forests in big cities',
    minutes: 15,
    text: [
      'In many large cities there is little space for a park, but there is often a corner that nobody uses: a strip of land behind a school, an empty plot beside a road, or the edge of a car park. Over the past few decades, some cities have begun to fill these corners with very small, very dense forests. Some are no larger than a tennis court.',
      'The idea comes from the Japanese botanist Akira Miyawaki, who developed his method in the 1970s. Miyawaki noticed that the old trees around temples and shrines were species that had always grown in that area, while most city parks were full of trees brought from elsewhere. He concluded that a new forest should copy the original one. His team studied which plants naturally belonged to a place, improved the soil, and then planted many different young trees extremely close together, about three for every square metre.',
      'This crowding is deliberate. Because the young trees compete for light, they grow upwards quickly instead of spreading out. Supporters say that such a forest becomes dense within a few years, whereas a traditional plantation may need decades. Volunteers have to water the trees and remove weeds for the first two or three years, but after that the forest is expected to look after itself.',
      'Not everyone is convinced. Planting so many trees in a small area is expensive, and some scientists point out that a number of the young trees die as they compete with one another. Others warn that a tiny forest cannot replace a large, old one, and that city leaders should not use it as an excuse to cut mature trees down.',
      'Even so, small forests bring benefits that are easy to notice. They cool the streets around them, soak up rainwater during storms, and give birds and insects somewhere to live. For the schoolchildren who planted them, they also offer something harder to measure: the chance to watch a forest grow up at the same time as they do.',
    ],
    questions: [
      {
        type: 'tf',
        q: 'Some of these forests are as small as a tennis court.',
        a: T,
        why: 'Paragraph 1: "no larger than a tennis court".',
      },
      {
        type: 'tf',
        q: 'Miyawaki found that city parks mostly contained local trees.',
        a: F,
        why: 'Paragraph 2: most parks "were full of trees brought from elsewhere".',
      },
      {
        type: 'tf',
        q: 'Miyawaki planted his first forest next to a school.',
        a: NG,
        why: 'Schools are mentioned, but the text does not say where his first forest was.',
      },
      {
        type: 'mc',
        q: 'Why are the young trees planted so close together?',
        options: [
          'To save money on land',
          'So that they grow upwards quickly',
          'To keep people out of the forest',
        ],
        a: 'So that they grow upwards quickly',
        why: 'Paragraph 3: they "compete for light", so they "grow upwards quickly".',
      },
      {
        type: 'gap',
        q: 'For the first two or three years, people must water the trees and remove ___.',
        a: ['weeds'],
        why: 'Paragraph 3: "water the trees and remove weeds".',
      },
      {
        type: 'mc',
        q: 'What do some scientists criticise?',
        options: [
          'Some of the young trees die',
          'The forests attract too many insects',
          'The method only works in Japan',
        ],
        a: 'Some of the young trees die',
        why: 'Paragraph 4: "a number of the young trees die as they compete".',
      },
      {
        type: 'gap',
        q: 'During storms, small forests take in ___.',
        a: ['rainwater', 'rain water', 'rain'],
        why: 'Paragraph 5: they "soak up rainwater during storms".',
      },
      {
        type: 'mc',
        q: 'Which sentence matches the opinion of the writer?',
        options: [
          'Cities should stop planting small forests',
          'Small forests are useful, although they have limits',
          'Only schools should plant small forests',
        ],
        a: 'Small forests are useful, although they have limits',
        why: 'Paragraph 4 gives the limits. Paragraph 5 starts with "Even so" and gives the benefits.',
      },
    ],
  },
  7: {
    title: 'What taxi drivers taught scientists about memory',
    minutes: 18,
    text: [
      'To drive one of London’s black cabs, a person must first master what is known simply as "the Knowledge". Candidates are expected to memorise roughly 25,000 streets, together with the landmarks along them, and to describe the shortest legal route between any two points without looking at a map. Preparation typically takes three to four years, and many of those who begin never finish.',
      'In 2000, a team led by Eleanor Maguire at University College London used brain scans to ask whether such demanding study left a physical trace. The researchers compared taxi drivers with people of a similar age who did not drive taxis, and concentrated on the hippocampus, a structure deep in the brain that is essential for memory and for finding one’s way. The rear part of the hippocampus was, on average, larger in the drivers. Moreover, the difference was greatest in those who had been driving the longest.',
      'The finding attracted wide attention, yet it left an obvious question open. Had the training changed the drivers’ brains, or had people with an unusually large hippocampus simply been more likely to choose the job and succeed at it? A single set of scans could not settle the matter.',
      'The answer came from a study published in 2011, which followed trainees over several years. At the outset, the scans of all the participants looked much the same. By the end, those who had qualified showed growth in the rear hippocampus, whereas those who had given up or failed did not. Since the groups had started from the same point, the training itself appeared to be responsible.',
      'The gain was not free of charge, however. On certain tests that required learning new visual information, the qualified drivers did slightly worse than the others. The brain, it seems, can be reshaped by effort well into adult life, but improvement in one area may be paid for in another.',
      'What this means for the rest of us is less certain. Few people now need to carry a map in their heads, and a phone will guide us through a strange city without any effort on our part. Whether something is lost when we hand over that task is a question that researchers are still trying to answer.',
    ],
    questions: [
      {
        type: 'tf',
        q: 'Most candidates complete the Knowledge within two years.',
        a: F,
        why: 'Paragraph 1: it "typically takes three to four years", and many never finish.',
      },
      {
        type: 'tf',
        q: 'In the first study, the difference was larger in drivers with a longer career.',
        a: T,
        why: 'Paragraph 2: it "was greatest in those who had been driving the longest".',
      },
      {
        type: 'tf',
        q: 'The drivers in the first study were paid to take part.',
        a: NG,
        why: 'The text says nothing about payment.',
      },
      {
        type: 'mc',
        q: 'Why did the first study leave a question open?',
        options: [
          'It examined the wrong part of the brain',
          'It could not show if the difference existed before the training',
          'Too few drivers agreed to be scanned',
        ],
        a: 'It could not show if the difference existed before the training',
        why: 'Paragraph 3: perhaps people with a large hippocampus were more likely to choose the job.',
      },
      {
        type: 'mc',
        q: 'What made the 2011 study more convincing?',
        options: [
          'It followed the same people over time',
          'It used more modern scanners',
          'It included drivers from other cities',
        ],
        a: 'It followed the same people over time',
        why: 'Paragraph 4: it "followed trainees over several years".',
      },
      {
        type: 'gap',
        q: 'At the start of the 2011 study, the ___ of all the trainees were similar.',
        a: ['scans', 'brain scans', 'brains'],
        why: 'Paragraph 4: "the scans of all the participants looked much the same".',
      },
      {
        type: 'mc',
        q: 'What does the writer mean by "not free of charge"?',
        options: [
          'The training was expensive',
          'The drivers became better at one thing but slightly worse at another',
          'The drivers had to pay for their scans',
        ],
        a: 'The drivers became better at one thing but slightly worse at another',
        why: 'Paragraph 5: improvement in one area "may be paid for in another".',
      },
      {
        type: 'mc',
        q: 'What does the writer say about using a phone to find your way?',
        options: [
          'It clearly damages memory',
          'It is better than learning a map',
          'We do not know yet if we lose something',
        ],
        a: 'We do not know yet if we lose something',
        why: 'Paragraph 6: researchers "are still trying to answer" this.',
      },
    ],
  },
}

/** `script` is [speaker, line]. scripts/make-ielts-audio.py reads it to record /audio/ielts/<band>.mp3. */
export const LISTENING = {
  5: {
    title: 'A phone call about a room',
    who: 'You will hear a student call an office that rents rooms.',
    script: [
      ['Anna', 'Good morning, Riverside Student Rooms. How can I help you?'],
      ['Bilal', 'Hello. I saw a room on your website, and I would like some information, please.'],
      ['Anna', 'Of course. Can I take your name first?'],
      ['Bilal', 'Yes, it’s Bilal Ahmed.'],
      ['Anna', 'Thank you, Bilal. Which room are you interested in?'],
      ['Bilal', 'The single room on Park Street. Is it still free?'],
      ['Anna', 'Yes, it is. You can move in from the first of October.'],
      ['Bilal', 'Great. How much is the rent?'],
      [
        'Anna',
        'It’s three hundred and forty euros a month. That includes water and internet, but you pay for electricity yourself.',
      ],
      ['Bilal', 'OK. And is there a deposit?'],
      ['Anna', 'Yes, it’s two months’ rent. You get it back when you leave, if nothing is broken.'],
      ['Bilal', 'I see. Is the room far from the university?'],
      [
        'Anna',
        'No, it’s about fifteen minutes on foot. There’s also a bus, number twelve, which stops in front of the building.',
      ],
      ['Bilal', 'That’s good. Can I cook there?'],
      [
        'Anna',
        'Yes. You share the kitchen with three other students. There’s a washing machine in the basement as well.',
      ],
      ['Bilal', 'Perfect. Can I visit the room this week?'],
      ['Anna', 'Let me see. Tomorrow is difficult. What about Thursday, at half past four?'],
      ['Bilal', 'Thursday is fine, thank you.'],
      ['Anna', 'Good. Please bring your passport, because we need to make a copy.'],
      ['Bilal', 'No problem. See you on Thursday.'],
    ],
    questions: [
      { type: 'gap', q: 'The room is on ___ Street.', a: ['park'], why: '"The single room on Park Street."' },
      {
        type: 'gap',
        q: 'Bilal can move in from 1 ___.',
        a: ['october', 'oct'],
        why: '"You can move in from the first of October."',
      },
      {
        type: 'gap',
        q: 'The rent is €___ a month.',
        a: ['340', 'three hundred and forty', 'three hundred forty'],
        why: '"It’s three hundred and forty euros a month."',
      },
      {
        type: 'mc',
        q: 'What does Bilal have to pay for himself?',
        options: ['Water', 'Internet', 'Electricity'],
        a: 'Electricity',
        why: '"You pay for electricity yourself."',
      },
      {
        type: 'mc',
        q: 'How far is the university?',
        options: ['12 minutes by bus', '15 minutes on foot', '50 minutes on foot'],
        a: '15 minutes on foot',
        why: '"About fifteen minutes on foot." Twelve is the number of the bus.',
      },
      {
        type: 'mc',
        q: 'How many other students use the kitchen?',
        options: ['Two', 'Three', 'Four'],
        a: 'Three',
        why: '"You share the kitchen with three other students."',
      },
      {
        type: 'gap',
        q: 'Bilal will visit the room on ___ at 4.30.',
        a: ['thursday', 'thurs'],
        why: '"What about Thursday, at half past four?"',
      },
      { type: 'gap', q: 'He must bring his ___.', a: ['passport'], why: '"Please bring your passport."' },
    ],
  },
  6: {
    title: 'Welcome to the library',
    who: 'You will hear a librarian talk to new students.',
    script: [
      [
        'Helen',
        'Welcome, everyone, and thank you for coming to the library so early in the term. My name is Helen, and I’ll tell you how things work before you start walking around.',
      ],
      [
        'Helen',
        'The library is open every day. From Monday to Friday we open at eight in the morning and close at ten at night. At the weekend we open later, at nine thirty, and we close at six. In the exam months, January and June, the ground floor stays open all night.',
      ],
      [
        'Helen',
        'Now, your student card. You need it to enter, to borrow books and to print. If you lose it, please don’t come to us. Go to the student office in the main building, where a new card costs fifteen euros.',
      ],
      [
        'Helen',
        'You can borrow up to eight books at a time, and you can keep most of them for three weeks. Books with a red label are different. You can only use those inside the library. People often think that the red label means the book is old, but it simply means that many students need it.',
      ],
      [
        'Helen',
        'Let me say a word about the floors. The ground floor is for group work, so you may talk there. The first floor is for quiet conversation only. The second floor is completely silent, and we ask you to turn your phone off, not just put it on silent, because even the light disturbs people.',
      ],
      [
        'Helen',
        'A lot of new students ask me about computers. You can borrow a laptop for four hours from the machine near the stairs. You don’t have to book it, but by eleven o’clock they are usually all gone, so come early.',
      ],
      [
        'Helen',
        'Finally, every Wednesday afternoon we run a short class on how to find articles for your essays. It’s free, but the room is small, so please put your name on the list at the front desk before you leave today.',
      ],
    ],
    questions: [
      {
        type: 'gap',
        q: 'At the weekend, the library opens at ___.',
        a: ['9.30', '9:30', '0930', '930', 'nine thirty', 'half past nine', '9.30 am', '9:30 am'],
        why: '"At the weekend we open later, at nine thirty."',
      },
      {
        type: 'mc',
        q: 'What is different in January and June?',
        options: [
          'The library closes at six',
          'The ground floor stays open all night',
          'Students can borrow more books',
        ],
        a: 'The ground floor stays open all night',
        why: '"In the exam months, January and June, the ground floor stays open all night."',
      },
      {
        type: 'gap',
        q: 'A new student card costs ___ euros.',
        a: ['15', 'fifteen'],
        why: '"A new card costs fifteen euros."',
      },
      {
        type: 'gap',
        q: 'Students can keep most books for three ___.',
        a: ['weeks'],
        why: '"You can keep most of them for three weeks."',
      },
      {
        type: 'mc',
        q: 'What does a red label mean?',
        options: ['The book is old', 'Many students need the book', 'The book is for teachers'],
        a: 'Many students need the book',
        why: 'She says people think it means old, "but it simply means that many students need it".',
      },
      {
        type: 'mc',
        q: 'What must students do on the second floor?',
        options: ['Turn their phones off', 'Put their phones on silent', 'Speak quietly'],
        a: 'Turn their phones off',
        why: '"Turn your phone off, not just put it on silent."',
      },
      {
        type: 'gap',
        q: 'A laptop can be borrowed for ___ hours.',
        a: ['4', 'four'],
        why: '"You can borrow a laptop for four hours."',
      },
      {
        type: 'mc',
        q: 'How do students join the Wednesday class?',
        options: ['They pay online', 'They write to Helen', 'They put their name on a list'],
        a: 'They put their name on a list',
        why: '"Please put your name on the list at the front desk."',
      },
    ],
  },
  7: {
    title: 'Planning a project',
    who: 'You will hear a tutor talk to two students, Sara and Daniel.',
    script: [
      [
        'Tutor',
        'So, Sara and Daniel, you’ve had two weeks to think about your project. Have you settled on a topic?',
      ],
      [
        'Sara',
        'More or less. We want to look at food waste in the university canteen. At first we were going to compare three different canteens, but we’ve decided that one will be enough.',
      ],
      ['Tutor', 'That sounds sensible. What changed your minds?'],
      [
        'Daniel',
        'Mainly time. Each canteen would need its own permission letter, and we were told that could take a month.',
      ],
      ['Tutor', 'I see. And how will you collect your data?'],
      ['Sara', 'Well, I’d assumed we would use a questionnaire. Everybody does.'],
      [
        'Daniel',
        'I wasn’t so sure. People don’t like to admit that they throw food away. If you ask them, they’ll say they finish everything.',
      ],
      [
        'Sara',
        'Which is a fair point, actually. So instead we’re going to weigh what’s left on the plates, every lunchtime, for two weeks.',
      ],
      [
        'Tutor',
        'I like that. It’s more work, but you’ll be measuring what people do, rather than what they say. What will you compare?',
      ],
      [
        'Daniel',
        'In the first week nothing will change. In the second week, the canteen has agreed to offer a smaller plate at the same price.',
      ],
      ['Tutor', 'The same price? Won’t students complain?'],
      [
        'Sara',
        'That’s what I expected, but the manager says people can come back for more if they’re still hungry. So nobody loses anything.',
      ],
      [
        'Tutor',
        'Good. One thing does worry me, though. You’ve chosen the last two weeks of November. Isn’t there a public holiday in the second week?',
      ],
      ['Daniel', 'Oh. I hadn’t checked that. There’d be fewer students, so there’d be less waste anyway.'],
      ['Tutor', 'Exactly, and you wouldn’t know whether the plates had made the difference.'],
      ['Sara', 'Then we should start a week earlier.'],
      [
        'Tutor',
        'That would solve it. Now, what about the report? The first draft is due on the tenth of December.',
      ],
      [
        'Daniel',
        'I’ll write the introduction and the method, because I’ve already done most of the reading. Sara’s better with numbers, so she’ll do the results.',
      ],
      ['Sara', 'And we’ll write the conclusion together.'],
      [
        'Tutor',
        'Excellent. Before you start, send me your plan, on one page. I don’t need the whole reading list, just the plan.',
      ],
    ],
    questions: [
      {
        type: 'mc',
        q: 'Why did the students choose only one canteen?',
        options: [
          'Getting permission would take too long',
          'The other canteens refused',
          'The tutor told them to',
        ],
        a: 'Getting permission would take too long',
        why: 'Daniel: "Mainly time." Each letter "could take a month".',
      },
      {
        type: 'mc',
        q: 'Why did Daniel not want a questionnaire?',
        options: [
          'It takes too long to write',
          'People may not tell the truth',
          'Everybody uses questionnaires',
        ],
        a: 'People may not tell the truth',
        why: '"People don’t like to admit that they throw food away."',
      },
      {
        type: 'gap',
        q: 'The students will ___ the food that is left on the plates.',
        a: ['weigh'],
        why: '"We’re going to weigh what’s left on the plates."',
      },
      {
        type: 'mc',
        q: 'What will change in the second week?',
        options: ['The price of lunch', 'The size of the plates', 'The number of dishes'],
        a: 'The size of the plates',
        why: '"A smaller plate at the same price."',
      },
      {
        type: 'mc',
        q: 'What problem does the tutor notice?',
        options: [
          'Students will complain about the price',
          'A holiday will reduce the number of students',
          'The report is due too early',
        ],
        a: 'A holiday will reduce the number of students',
        why: 'With fewer students there is less waste, so the plates may not be the reason.',
      },
      {
        type: 'mc',
        q: 'How will they solve this problem?',
        options: ['Begin one week earlier', 'Use another canteen', 'Finish in December'],
        a: 'Begin one week earlier',
        why: 'Sara: "Then we should start a week earlier."',
      },
      {
        type: 'gap',
        q: 'The results will be written by ___.',
        a: ['sara', 'sarah'],
        why: '"Sara’s better with numbers, so she’ll do the results."',
      },
      {
        type: 'gap',
        q: 'First, the students must send the tutor their ___.',
        a: ['plan', 'one page plan', 'one-page plan'],
        why: '"Send me your plan, on one page."',
      },
    ],
  },
}

/** `task` 2 is an essay of 250 words, `task` 1 a report of 150 words about the table. */
export const WRITING = [
  {
    id: 'w-home',
    band: 5,
    task: 2,
    name: 'Live at home or move?',
    text: 'Some students live with their parents while they study. Others move to another city. Which is better, in your opinion? Give reasons and examples.',
  },
  {
    id: 'w-phones',
    band: 5,
    task: 2,
    name: 'Young people and phones',
    text: 'Many young people spend several hours a day on their phones. Is this a good or a bad thing? Give reasons and examples.',
  },
  {
    id: 'w-free',
    band: 6,
    task: 2,
    name: 'Should university be free?',
    text: 'Some people believe that university should be free for everyone. Others think that students should pay for it. Discuss both views and give your own opinion.',
  },
  {
    id: 'w-towns',
    band: 6,
    task: 2,
    name: 'Leaving small towns',
    text: 'In many countries, young people leave small towns to work in big cities. What problems does this cause, and what can be done about them?',
  },
  {
    id: 'w-abroad',
    band: 7,
    task: 2,
    name: 'Who gains from study abroad?',
    text: 'Some people say that studying abroad mainly helps the student. Others claim that it helps the student’s whole country. Discuss both views and give your own opinion.',
  },
  {
    id: 'w-places',
    band: 7,
    task: 2,
    name: 'Equal places for every region',
    text: 'Universities should accept equal numbers of students from every region of a country, even if some of them have lower marks. To what extent do you agree or disagree?',
  },
  {
    id: 'w-travel',
    task: 1,
    name: 'Table: travel to university',
    text: 'The table shows how students in four cities travelled to university last year. Summarise the main features and make comparisons.',
    table: {
      caption: 'Students by type of travel (%)',
      head: ['', 'Bus or metro', 'Car', 'Bicycle', 'On foot'],
      rows: [
        ['City A', 58, 12, 9, 21],
        ['City B', 24, 47, 6, 23],
        ['City C', 31, 8, 44, 17],
        ['City D', 40, 25, 11, 24],
      ],
    },
  },
  {
    id: 'w-spending',
    task: 1,
    name: 'Table: what students spend',
    text: 'The table shows what students in one country spent each month in 2005, 2015 and 2025. Summarise the main features and make comparisons.',
    table: {
      caption: 'Average monthly spending (euros)',
      head: ['', '2005', '2015', '2025'],
      rows: [
        ['Rent', 210, 290, 430],
        ['Food', 180, 200, 245],
        ['Transport', 45, 40, 35],
        ['Phone and internet', 40, 30, 20],
        ['Free time', 95, 90, 110],
      ],
    },
  },
]

export const MIN_WORDS = { 1: 150, 2: 250 }

/** Seconds to speak in each part. */
export const SPEAKING_TIME = { 1: 45, 2: 120, 3: 75 }

export const SPEAKING = [
  {
    topic: 'Home and places',
    questions: [
      { id: 's-home-1', part: 1, q: 'Where are you from, and what is it like there?' },
      { id: 's-home-2', part: 1, q: 'What do you like most about your home town?' },
      { id: 's-home-3', part: 1, q: 'Has your town changed in the last few years?' },
      {
        id: 's-home-4',
        part: 2,
        q: 'Describe a place you like to go when you have free time.',
        points: ['where it is', 'how often you go there', 'what you do there', 'and why you like it'],
      },
      { id: 's-home-5', part: 3, q: 'Why do so many people move from small towns to big cities?' },
      { id: 's-home-6', part: 3, q: 'How could cities become better places to live?' },
    ],
  },
  {
    topic: 'Studies',
    questions: [
      { id: 's-study-1', part: 1, q: 'What do you study, or what did you study?' },
      { id: 's-study-2', part: 1, q: 'Which subject did you enjoy most at school?' },
      { id: 's-study-3', part: 1, q: 'Do you prefer to study alone or with other people?' },
      {
        id: 's-study-4',
        part: 2,
        q: 'Describe a teacher who helped you.',
        points: [
          'who this teacher was',
          'what they taught you',
          'how they helped you',
          'and why you still remember them',
        ],
      },
      { id: 's-study-5', part: 3, q: 'What makes a good teacher?' },
      { id: 's-study-6', part: 3, q: 'Will online lessons replace classrooms one day?' },
    ],
  },
  {
    topic: 'Going abroad',
    questions: [
      { id: 's-abroad-1', part: 1, q: 'Have you ever travelled to another city or country?' },
      { id: 's-abroad-2', part: 1, q: 'Would you like to live in another country?' },
      { id: 's-abroad-3', part: 1, q: 'What do you usually take with you on a long journey?' },
      {
        id: 's-abroad-4',
        part: 2,
        q: 'Describe a journey that you remember well.',
        points: [
          'where you went',
          'who you travelled with',
          'what happened on the way',
          'and why you remember it',
        ],
      },
      { id: 's-abroad-5', part: 3, q: 'What can young people learn by studying in another country?' },
      {
        id: 's-abroad-6',
        part: 3,
        q: 'When someone moves abroad, is it harder for them or for their family?',
      },
    ],
  },
]

/** [word, meaning in simple English, Urdu, example, the same word missing from a new sentence] */
export const WORDS = {
  5: [
    [
      'afford',
      'to have enough money for something',
      'خرچ اٹھا سکنا',
      'We cannot afford a flat in the city centre.',
      'My family can ___ the rent if I share a room.',
    ],
    [
      'borrow',
      'to take something and give it back later',
      'ادھار لینا',
      'You can borrow this book for a week.',
      'Can I ___ your pen for a minute?',
    ],
    [
      'deadline',
      'the last day to do something',
      'آخری تاریخ',
      'The deadline for the scholarship is Friday.',
      'I sent my form one day before the ___.',
    ],
    [
      'improve',
      'to get better, or make something better',
      'بہتر کرنا',
      'Reading every day will improve your English.',
      'I watch the news in English to ___ my listening.',
    ],
    [
      'journey',
      'a trip from one place to another',
      'سفر',
      'The journey from Lahore to Milan took fourteen hours.',
      'It was a long ___, so I slept on the train.',
    ],
    [
      'reduce',
      'to make something smaller or less',
      'کم کرنا',
      'The city wants to reduce traffic.',
      'You can ___ your costs if you cook at home.',
    ],
    [
      'popular',
      'liked by many people',
      'مقبول',
      'Cricket is the most popular sport in Pakistan.',
      'This course is very ___, so apply early.',
    ],
    [
      'advice',
      'what someone tells you to help you decide',
      'مشورہ',
      'My teacher gave me good advice.',
      'I asked my uncle for ___ about my studies.',
    ],
    [
      'environment',
      'the air, water, land and plants around us',
      'ماحول',
      'Plastic is bad for the environment.',
      'Cycling is better for the ___ than driving.',
    ],
    [
      'opportunity',
      'a chance to do something good',
      'موقع',
      'Studying abroad is a great opportunity.',
      'The job gave her an ___ to travel.',
    ],
    [
      'experience',
      'what you learn by doing something',
      'تجربہ',
      'He has two years of work experience.',
      'She got the job because of her ___ in a bank.',
    ],
    [
      'suitable',
      'right for a person or a situation',
      'موزوں',
      'This film is not suitable for children.',
      'We need a ___ room for forty students.',
    ],
  ],
  6: [
    [
      'significant',
      'large or important enough to notice',
      'نمایاں، اہم',
      'There was a significant rise in rents.',
      'The new law made a ___ difference to small shops.',
    ],
    [
      'decline',
      'to become less or worse',
      'کم ہونا',
      'The number of visitors declined in winter.',
      'Sales began to ___ after the price went up.',
    ],
    [
      'provide',
      'to give something that is needed',
      'فراہم کرنا',
      'The university provides free internet.',
      'Schools should ___ a safe place to study.',
    ],
    [
      'require',
      'to need, or to say something is necessary',
      'درکار ہونا',
      'The course requires a good level of maths.',
      'Most jobs ___ some knowledge of computers.',
    ],
    [
      'access',
      'the chance or right to use something',
      'رسائی',
      'Not every village has access to clean water.',
      'Students have ___ to the library at night.',
    ],
    [
      'consequence',
      'a result of something, often a bad one',
      'نتیجہ',
      'Lost forests are one consequence of building new roads.',
      'He missed the exam, and the ___ was another year of study.',
    ],
    [
      'widespread',
      'happening in many places',
      'وسیع پیمانے پر پھیلا ہوا',
      'There is widespread support for the plan.',
      'The use of phones in class is now ___.',
    ],
    [
      'efficient',
      'working well without wasting time or money',
      'کم وقت یا خرچ میں مؤثر',
      'Trains are an efficient way to cross the city.',
      'The new lamps are more ___ and use less power.',
    ],
    [
      'contribute',
      'to help something happen, or give a part',
      'حصہ ڈالنا',
      'Cars contribute to air pollution.',
      'Volunteers ___ their time to help new students.',
    ],
    [
      'encourage',
      'to give someone the confidence to do something',
      'حوصلہ افزائی کرنا',
      'My parents encouraged me to apply.',
      'Good teachers ___ their students to ask questions.',
    ],
    [
      'benefit',
      'something good that you get',
      'فائدہ',
      'One benefit of living at home is the cost.',
      'The main ___ of the bus pass is that it saves money.',
    ],
    [
      'attitude',
      'the way you think or feel about something',
      'رویہ',
      'Her attitude to failure helped her succeed.',
      'He has a positive ___ to hard work.',
    ],
  ],
  7: [
    [
      'substantial',
      'large in amount or value',
      'خاصا زیادہ',
      'The project needs a substantial amount of money.',
      'A ___ part of the budget is spent on transport.',
    ],
    [
      'inevitable',
      'certain to happen',
      'ناگزیر',
      'Some mistakes are inevitable when you learn a language.',
      'With so many cars, traffic jams are ___.',
    ],
    [
      'mitigate',
      'to make something bad less serious',
      'شدت کم کرنا',
      'Trees can mitigate the effects of heat in cities.',
      'New walls were built to ___ the damage from floods.',
    ],
    [
      'detrimental',
      'harmful',
      'نقصان دہ',
      'Lack of sleep is detrimental to memory.',
      'Too much screen time can be ___ to children’s health.',
    ],
    [
      'undermine',
      'to make something weaker, often slowly',
      'کمزور کرنا',
      'Constant criticism can undermine confidence.',
      'False news can ___ trust in the media.',
    ],
    [
      'allocate',
      'to give money or time to a particular use',
      'مختص کرنا',
      'The government allocated more funds to schools.',
      'You should ___ forty minutes to the essay.',
    ],
    [
      'disparity',
      'an unfair difference between groups',
      'عدم مساوات',
      'There is a disparity in income between the regions.',
      'The report shows a ___ between rich and poor schools.',
    ],
    [
      'sustainable',
      'able to continue without causing damage',
      'پائیدار',
      'Cities need sustainable forms of transport.',
      'Cutting so many trees every year is not ___.',
    ],
    [
      'reluctant',
      'not wanting to do something',
      'ہچکچانے والا',
      'He was reluctant to leave his home town.',
      'Many people are ___ to change their habits.',
    ],
    [
      'fluctuate',
      'to go up and down often',
      'گھٹنا بڑھنا',
      'Prices fluctuate during the year.',
      'The numbers ___ from month to month, so look at the average.',
    ],
    [
      'compelling',
      'strong enough to make you believe or act',
      'قائل کر دینے والا',
      'She gave compelling reasons for her choice.',
      'There is ___ evidence that exercise improves mood.',
    ],
    [
      'prevalent',
      'common in a place or at a time',
      'عام، رائج',
      'Online shopping is prevalent among young adults.',
      'This view is more ___ in large cities than in villages.',
    ],
  ],
}

export const CHAT_STARTERS = [
  'Ask me 5 grammar questions',
  'Teach me 5 useful words for essays',
  'Correct my sentence: I am living here since 2020',
  'How do I plan an essay in 5 minutes?',
]

export const IELTS_FAQS = [
  {
    q: 'Is the band score real?',
    a: 'No. It is an estimate from a computer that follows the public IELTS marking points. It can be wrong by a full band. Only a trained IELTS examiner can give you a real score.',
  },
  {
    q: 'Which band do I need for Italy or France?',
    a: 'Most English-taught courses ask for 6.0 to 6.5, and some ask for more. For the Italian study visa you need a B2 certificate that covers all four skills. A 6.0 with no weak part is a sensible goal. Always check the page of your course.',
  },
  {
    q: 'Is it really free?',
    a: 'Yes, and you do not need an account. Reading, listening and words have no limit. The AI coach, marking and the teacher use a free AI service with a daily limit, so each student has 40 coach turns a day (about three or four conversations), and sometimes you may have to come back the next day.',
  },
  {
    q: 'How does the AI speaking coach work?',
    a: 'You press Start and allow the microphone. The coach speaks to you, you answer, and it replies with a short correction and the next question, out loud and in writing. It uses the microphone only while you are answering. It is an AI, not a person or an IELTS examiner, and it reads your words, so it cannot judge pronunciation.',
  },
  {
    q: 'Do you keep my essays or my voice?',
    a: 'We do not save them. When you speak to the coach or ask for marking, your recording or text goes to Groq, an AI company in the United States, which turns speech into text and writes the reply. The coach’s voice comes from your own browser. Your progress (numbers and words, never what you said) stays in your browser, and you can delete it. Do not write or say private details such as your passport number.',
  },
]
