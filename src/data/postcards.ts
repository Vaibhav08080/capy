/**
 * Postcards in the dock mailbox. One arrives on the morning after any day you did something.
 * Special cards come first when their moment is "ripe" (first friend, milestones, the end of
 * the story). Some carry a found object you can't buy anywhere.
 */
export type MailCtx = {
  stage: number;
  friendIds: string[];
  activeDays: number;
  received: string[]; // postcard ids already received
  userHabit?: string; // the habit you did most
};

export type Postcard = {
  id: string;
  from: string;
  text: (c: MailCtx) => string;
  gift?: string; // found item id
  ripe?: (c: MailCtx) => boolean; // special: arrives as soon as this is true
};

export const POSTCARDS: Postcard[] = [
  // ── special moments ──
  {
    id: 'first',
    from: 'Mochi',
    ripe: () => true,
    text: (c) =>
      `Dear you,\nYesterday was the first day the spring moved. I think it was because of ${c.userHabit ? `"${c.userHabit}"` : 'you'}. Is that how it works? I'm going to say yes.\nI found this rock. It's very flat. It's yours now.\n— Mochi (and Pip)`,
    gift: 'flatrock',
  },
  {
    id: 'days7',
    from: 'Mochi',
    ripe: (c) => c.activeDays >= 7,
    text: () => 'Dear you,\nSeven lines on the palm now. I counted twice. Both times I got 7, which has never happened before.\nThis shell looks like an ear. I told it about you.\n— Mochi',
    gift: 'shell',
  },
  {
    id: 'friend1',
    from: 'Mochi',
    ripe: (c) => c.friendIds.length >= 1,
    text: () => 'Dear you,\nSomeone else is here now. We sat by the spring and didn\'t talk. It was the best not-talking I\'ve ever done.\nThank you for the steam. That\'s how they found us.\n— Mochi',
  },
  {
    id: 'nemu',
    from: 'Nemu',
    ripe: (c) => c.friendIds.includes('sleepy'),
    text: () => 'hi. it\'s 2am. your island glows a little at night now. i can see it from the dock. i was going to sleep but i watched it instead. ok bye. zzz',
  },
  {
    id: 'yuzu',
    from: 'Auntie Yuzu',
    ripe: (c) => c.friendIds.includes('chef'),
    text: () => 'Dear dear,\nI made soup. You weren\'t here, so Mochi had yours. And his. He says thank you.\nCome back hungry.\n— Auntie Yuzu',
  },
  {
    id: 'days30',
    from: 'Mochi',
    ripe: (c) => c.activeDays >= 30,
    text: () => 'Dear you,\nThirty days. I made you a crown out of grass. I chewed it a little while making it. Sorry. It\'s still a crown.\n— Mochi',
    gift: 'crown',
  },
  {
    id: 'epilogue',
    from: 'Mochi',
    ripe: (c) => c.stage >= 6,
    text: () =>
      'Dear you,\nThe festival\'s over. Auntie Yuzu made too much soup. Nemu fell asleep in it.\nI\'ve been thinking about the barge I came from. Maybe there are other cold places out there. Other springs.\nI\'m not going anywhere. But I\'ve started looking at the horizon a lot.\nThe water\'s warm. Come by tomorrow?\n— Mochi (and Pip)',
    gift: 'bottle',
  },

  // ── everyday cards (in this order, one per active morning) ──
  {
    id: 'turtle',
    from: 'A passing turtle',
    text: () => 'To whoever lives on the island with the steam:\nI was lost at sea and followed it. I didn\'t stop, I was shy. But thank you.\n— a turtle',
  },
  {
    id: 'warm',
    from: 'Mochi',
    text: () => 'Dear you,\nThe spring was extra warm this morning. I tested it with one toe, then just got in. No regrets.\n— Mochi',
  },
  {
    id: 'seaglass',
    from: 'Mochi',
    text: () => 'Dear you,\nThe sea left something green and smooth on the beach. It took the sea a very long time to make it smooth. I thought of you.\n— Mochi',
    gift: 'seaglass',
  },
  {
    id: 'gull',
    from: 'A gull',
    text: () => 'SQUAWK.\n(Mochi here. The gull wanted to say hi. I think. It also tried to eat Pip.)',
  },
  {
    id: 'sock',
    from: 'Mochi',
    text: () => 'Dear you,\nThe tide brought a sock. Just one. I don\'t know whose it is, so now it\'s yours.\n— Mochi',
    gift: 'sock',
  },
  {
    id: 'cloud',
    from: 'Mochi',
    text: () => 'Dear you,\nA cloud looked exactly like Pip today. I waved. It didn\'t wave back. Clouds are like that.\nHope your day had a nice cloud in it.\n— Mochi',
  },
  {
    id: 'rain',
    from: 'Mochi',
    text: () => 'Dear you,\nIt rained for ten minutes. Hot spring plus rain is the best feeling in the world. I checked. Twice.\n— Mochi',
  },
  {
    id: 'stars',
    from: 'Mochi',
    text: () => 'Dear you,\nI tried to count the stars for you. I got to 4. Then I fell asleep. I\'ll try again tonight.\n— Mochi',
  },
];

/** Which postcard should arrive now, if any. */
export function nextPostcard(c: MailCtx): Postcard | undefined {
  const fresh = POSTCARDS.filter((p) => !c.received.includes(p.id));
  return fresh.find((p) => p.ripe?.(c)) ?? fresh.find((p) => !p.ripe);
}

export function getPostcard(id: string) {
  return POSTCARDS.find((p) => p.id === id);
}
