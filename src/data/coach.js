// The AI speaking coach on /ielts-practice: its modes, settings and practice material. Everything here
// is our own writing, not taken from IELTS or Cambridge papers. Used by the page and by the server
// (lib/coach.js), so the two always agree.

// Turns a student may use each day, shared by every coach mode. A normal conversation is 8 to 12 turns,
// so this is three or four conversations. The server has its own limits on top (lib/tutor.js).
export const COACH_PER_DAY = 40

export const LEVELS = [
  { id: 'beginner', name: 'Beginner', note: 'Short, simple sentences, spoken slowly', rate: 0.85, words: 35 },
  { id: 'elementary', name: 'Elementary', note: 'Simple sentences and everyday words', rate: 0.9, words: 45 },
  {
    id: 'intermediate',
    name: 'Intermediate',
    note: 'Normal conversation, some new words',
    rate: 0.95,
    words: 55,
  },
  {
    id: 'upper',
    name: 'Upper intermediate',
    note: 'Longer answers and better vocabulary',
    rate: 1,
    words: 65,
  },
  { id: 'advanced', name: 'Advanced', note: 'Harder questions and detailed feedback', rate: 1.05, words: 75 },
]

// Target bands. 8 means "8 or more".
export const BANDS = [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8]
export const bandName = (b) => (b >= 8 ? '8+' : String(b))
/** Reading, listening and words have tests for bands 5, 6 and 7: the nearest one. */
export const contentBand = (b) => (b <= 5.5 ? 5 : b <= 6.5 ? 6 : 7)

export const LANGUAGES = [
  { id: 'en', name: 'English only' },
  { id: 'ur', name: 'English with Urdu explanations' },
  { id: 'roman', name: 'English with Roman Urdu explanations' },
]

export const CORRECTIONS = [
  { id: 'gentle', name: 'Gentle', note: 'Only important mistakes, so you keep talking' },
  { id: 'balanced', name: 'Balanced', note: 'Useful mistakes with a short reason' },
  { id: 'detailed', name: 'Detailed', note: 'Grammar, better words and other ways to say it' },
]

export const DEFAULT_SETTINGS = { level: 'intermediate', band: 6, language: 'en', correction: 'balanced' }

/** The coach's modes. `voice: false` modes start with the keyboard but can still use the microphone. */
export const MODES = {
  talk: {
    name: 'Talk with AI',
    intro: 'A natural conversation about everyday things.',
    hello:
      "Hello! I'm your VL English Coach, an AI. Let's practise English together. What should I call you?",
  },
  part1: {
    name: 'IELTS Speaking Part 1',
    intro: 'Short questions about you, one at a time.',
  },
  part3: {
    name: 'IELTS Speaking Part 3',
    intro: 'Deeper questions. Give an opinion, a reason and an example.',
  },
  mock: {
    name: 'Mock speaking test',
    intro: 'All three parts, like the real test. Feedback comes at the end.',
  },
  grammar: {
    name: 'Grammar coach',
    intro: 'Say a sentence. The coach corrects it and explains why.',
    hello:
      "Hi, I'm your AI grammar coach. Tell me about something you did yesterday, in one or two sentences, and I'll check the grammar.",
  },
  vocab: {
    name: 'Vocabulary coach',
    intro: 'Learn useful words by using them in your own sentences.',
    hello:
      "Hi, I'm your AI vocabulary coach. Which topic would you like words for: studies, travel, work or daily life?",
  },
  ask: {
    name: 'Ask the AI teacher',
    intro: 'Ask anything about English or IELTS, by voice or keyboard.',
    hello:
      'Hello. I am the AI teacher. Ask me about grammar, words or any part of IELTS. You can ask in English or in Urdu.',
    keyboard: true,
  },
}

export const ASK_STARTERS = [
  'Ask me 5 grammar questions',
  'Teach me 5 useful words for essays',
  'Correct my sentence: I am living here since 2020',
  'How do I plan an essay in 5 minutes?',
]

// Part 1: the first question for each topic. The coach asks the next ones from what the student says.
export const PART1_TOPICS = [
  {
    topic: 'Your hometown',
    first: "Let's talk about where you live. Where is your hometown, and what is it like?",
  },
  { topic: 'Studies', first: "Let's talk about your studies. What are you studying at the moment?" },
  { topic: 'Work', first: "Let's talk about work. Do you work, or are you a student?" },
  { topic: 'Family', first: "Let's talk about your family. Do you have a big family or a small one?" },
  {
    topic: 'Hobbies',
    first: "Let's talk about free time. What do you like to do when you are not studying?",
  },
  { topic: 'Technology', first: "Let's talk about technology. Which app do you use most on your phone?" },
  { topic: 'Food', first: "Let's talk about food. What is your favourite meal, and who usually cooks it?" },
  { topic: 'Travel', first: "Let's talk about travel. Which city would you most like to visit, and why?" },
  { topic: 'Education', first: "Let's talk about school. What was your favourite subject at school?" },
  {
    topic: 'Daily routine',
    first: "Let's talk about your day. What does a normal morning look like for you?",
  },
  {
    topic: 'Future plans',
    first: "Let's talk about the future. What would you like to be doing in five years?",
  },
]

export const PART3_TOPICS = [
  {
    topic: 'International education',
    first: 'Why do you think more young people now choose to study in another country?',
  },
  {
    topic: 'Artificial intelligence',
    first: 'In what ways could artificial intelligence change how students learn?',
  },
  {
    topic: 'The environment',
    first: 'Whose job is it to protect the environment: governments or ordinary people?',
  },
  { topic: 'Jobs and work', first: 'What makes a job satisfying, apart from the salary?' },
  { topic: 'Technology', first: 'Has technology made people closer to each other, or further apart?' },
  {
    topic: 'Cultural differences',
    first: 'What can people learn from living with someone from a different culture?',
  },
  {
    topic: 'Social change',
    first: 'How is life for young people today different from your parents’ generation?',
  },
  { topic: 'Education systems', first: 'Should schools focus more on exams or on practical skills?' },
]

// Part 2 cue cards, our own. `follow` is the short question an examiner might ask after the long turn.
export const CUE_CARDS = [
  {
    id: 'cue-country',
    part: 2,
    q: 'Describe a country where you would like to study.',
    points: ['which country it is', 'what you would like to study there', 'why you chose it'],
    last: 'and explain how studying there could change your future.',
    follow: 'Would your family be happy for you to study so far away?',
    theme: 'International education',
  },
  {
    id: 'cue-skill',
    part: 2,
    q: 'Describe a skill you would like to learn.',
    points: ['what the skill is', 'how you would learn it', 'how long it might take'],
    last: 'and explain why this skill matters to you.',
    follow: 'Is it easier to learn a new skill when you are young?',
    theme: 'Education systems',
  },
  {
    id: 'cue-help',
    part: 2,
    q: 'Describe a time when you helped someone.',
    points: ['who you helped', 'what the problem was', 'what you did'],
    last: 'and explain how you felt afterwards.',
    follow: 'Do people help each other more in villages or in cities?',
    theme: 'Social change',
  },
  {
    id: 'cue-place',
    part: 2,
    q: 'Describe a place in Pakistan you would recommend to a visitor.',
    points: ['where it is', 'what a visitor can see or do there', 'when is the best time to go'],
    last: 'and explain why you would recommend it.',
    follow: 'Should famous places limit the number of visitors?',
    theme: 'Cultural differences',
  },
  {
    id: 'cue-goal',
    part: 2,
    q: 'Describe a goal you are working towards.',
    points: ['what the goal is', 'when you decided on it', 'what you are doing to reach it'],
    last: 'and explain how you will feel when you reach it.',
    follow: 'Do you think it is important to share your goals with other people?',
    theme: 'Jobs and work',
  },
  {
    id: 'cue-tech',
    part: 2,
    q: 'Describe a piece of technology you use every day.',
    points: ['what it is', 'when you started using it', 'what you use it for'],
    last: 'and explain how your life would change without it.',
    follow: 'Do older people in your family use this technology too?',
    theme: 'Technology',
  },
]

export const CUE_BY_ID = Object.fromEntries(CUE_CARDS.map((c) => [c.id, c]))

// The mock test: number of questions in parts 1 and 3, for a short or a full practice.
export const MOCK_LENGTHS = {
  short: { name: 'Short practice, about 7 minutes', p1: 3, p3: 2, prep: 60, talk: 90 },
  full: { name: 'Full length, about 12 minutes', p1: 6, p3: 4, prep: 60, talk: 120 },
}

// What the screen says in each state.
export const STATUS = {
  ready: 'Tap to start speaking',
  asking: 'Allow the microphone to start',
  listening: 'I’m listening…',
  processing: 'Let me think…',
  speaking: 'AI is speaking',
  paused: 'Conversation paused',
  completed: 'Here’s what you improved today',
}
