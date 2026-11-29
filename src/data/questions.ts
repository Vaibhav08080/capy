/**
 * One gentle question a day. Tap answers only (never typing). Mochi replies right away,
 * and brings your answer up again a few days later (see mochiLines "callback").
 */
export type Answer = { label: string; reply: string; later: string };
export type Question = { id: string; q: string; answers: Answer[]; night?: boolean };

export const QUESTIONS: Question[] = [
  {
    id: 'morning-person',
    q: 'Are you a morning person or a "don\'t talk to me" person?',
    answers: [
      { label: 'Morning person', reply: 'Oh good. Me too. Well, my eyes aren\'t.', later: 'You said you\'re a morning person. So: good morning! Loudly!' },
      { label: 'Don\'t talk to me', reply: 'Understood. I\'ll whisper.', later: 'You said you\'re a "don\'t talk to me" person, so: …good morning. Quietly.' },
      { label: 'Depends on the day', reply: 'Fair. Some days are soup days.', later: 'You said mornings depend on the day. Is today a good one?' },
    ],
  },
  {
    id: 'soak',
    q: 'If you were a capybara, where would you soak?',
    answers: [
      { label: 'Mountain spring', reply: 'Snow on your head, warm toes. Fancy.', later: 'I keep thinking about your mountain spring. Snowy. Nice.' },
      { label: 'Beach', reply: 'Good choice. That\'s basically here.', later: 'You picked the beach. You picked here, basically. I noticed.' },
      { label: 'A tub full of oranges', reply: 'Pip has never been so excited.', later: 'Pip is still talking about your tub full of oranges.' },
    ],
  },
  {
    id: 'drink',
    q: 'Tea or coffee? I won\'t judge. (I will a little.)',
    answers: [
      { label: 'Tea', reply: 'Warm water with leaves. Basically a spring for your mouth.', later: 'Tea person. I made a tiny spring for your mouth. It\'s imaginary.' },
      { label: 'Coffee', reply: 'Brave. I tried it once. I counted to 40.', later: 'Coffee today? I counted to 40 last time. Careful.' },
      { label: 'Water', reply: 'Correct answer. The spring agrees.', later: 'You said water. The spring has been smug about it all week.' },
    ],
  },
  {
    id: 'soft',
    night: true,
    q: 'What was the softest part of today?',
    answers: [
      { label: 'A person', reply: 'People are good. Some of them.', later: 'A few days ago the softest part was a person. I hope they\'re still soft.' },
      { label: 'Food', reply: 'Food. Correct answer. Goodnight.', later: 'Remember when food was the softest part of your day? Respect.' },
      { label: 'Quiet', reply: 'Quiet is my favourite too.', later: 'You liked the quiet that day. I saved some for you.' },
      { label: 'Nothing, and that\'s okay', reply: 'That\'s okay. Tomorrow\'s a new pond.', later: 'Some days are nothing days. You came back anyway.' },
    ],
  },
  {
    id: 'energy',
    q: 'How\'s your energy today?',
    answers: [
      { label: 'Full steam', reply: 'Ooh. Let\'s do a small thing, then a slightly bigger one.', later: 'You were full steam a few days ago. Let\'s see today.' },
      { label: 'Okay-ish', reply: 'Okay-ish is plenty. One small thing.', later: 'Okay-ish last time. Okay-ish is a perfectly good speed.' },
      { label: 'Low battery', reply: 'Then we go slow. Even a sip counts.', later: 'You were on low battery the other day. Rest counts too.' },
    ],
  },
  {
    id: 'weather',
    q: 'What\'s the weather like where you are?',
    answers: [
      { label: 'Sunny', reply: 'Sun! Pip feels seen.', later: 'Is it sunny again where you are? Pip hopes so.' },
      { label: 'Rainy', reply: 'Rain plus a hot spring is the best feeling. Trust me.', later: 'It was raining where you were. I hope you were somewhere warm.' },
      { label: 'Too hot', reply: 'Then think of me. I am always too hot. On purpose.', later: 'Still too hot over there? Drink water. Tell your habit I said hi.' },
      { label: 'Cold', reply: 'Cold toes club. Warm drink, maybe?', later: 'You were cold the other day. I kept the spring extra warm, just in case.' },
    ],
  },
  {
    id: 'win',
    night: true,
    q: 'Did anything go right today? Even a tiny thing?',
    answers: [
      { label: 'Yes!', reply: 'Tell the spring. It loves that stuff.', later: 'Something went right the other day. I\'m still happy about it.' },
      { label: 'A tiny thing', reply: 'Tiny things are how springs warm up.', later: 'A tiny thing went right last time. Tiny things add up.' },
      { label: 'Not really', reply: 'Then today was a practice day. Those count.', later: 'You had a not-really day. You came back anyway. That\'s the whole thing.' },
    ],
  },
  {
    id: 'snack',
    q: 'Important question. Favourite snack?',
    answers: [
      { label: 'Something sweet', reply: 'Like an orange. Not Pip. A different orange.', later: 'Sweet tooth, you said. Pip is nervous.' },
      { label: 'Something salty', reply: 'Like the sea. I\'ve tasted the sea. Too salty.', later: 'You like salty snacks. The sea says hi.' },
      { label: 'Grass', reply: 'A fellow capybara. Welcome.', later: 'You said grass. I think about that a lot. Kindred spirits.' },
    ],
  },
];

export function questionFor(seed: number, night: boolean, answeredIds: string[]): Question {
  const pool = QUESTIONS.filter((q) => !!q.night === night && !answeredIds.includes(q.id));
  const all = QUESTIONS.filter((q) => !!q.night === night);
  const list = pool.length ? pool : all;
  return list[seed % list.length];
}
