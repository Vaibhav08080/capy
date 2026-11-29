# 🦫 Capy v2: a cozy habit & focus island

A free, offline habit tracker + focus timer. A capybara lives on your island.
Do habits and focus sessions to earn 🍊 oranges, decorate the island, and meet capybara friends.

**Expo SDK 58 · Expo Router · TypeScript · zustand · Reanimated · react-native-svg**

Every character, the island and every decoration is **drawn in code (SVG)**. There are no image
files, so every part can animate (Mochi's eyes, mouth, ears, the orange on his head…).

---

## ▶️ Run it

```bash
cd ~/Desktop/capy-app
npm install
npx expo start --tunnel     # then open it in Expo Go on your phone
```

Press `w` in the terminal to open it in the browser.

---

## 🗂️ Structure

```
src/
├── app/                       ← screens (Expo Router: every file = a route)
│   ├── _layout.tsx            fonts, splash, daily rollover, global effects layer
│   ├── onboarding.tsx         4 steps: meet → name → pick habits → first check-in
│   ├── (tabs)/                Island · Habits · Focus
│   ├── session.tsx            running focus timer (full screen)
│   ├── reward.tsx             "25 minutes done!" + oranges fly into the counter
│   ├── friend-reveal.tsx      silhouette → new friend
│   ├── decorate.tsx           shop + drag & drop placement in one screen
│   ├── journey.tsx            level, streaks, stats, friends, settings
│   └── habit-editor.tsx       add / edit a habit
│
├── components/
│   ├── mochi/
│   │   ├── MochiArt.tsx       the capybara drawn in SVG (eyes, mouths, accessories, fur colours)
│   │   ├── Mochi.tsx          ⭐ the living Mochi: moods, reactions, blinking, breathing, pet-to-love
│   │   └── Particles.tsx      hearts, sparkles, Zzz
│   ├── island/
│   │   ├── IslandScene.tsx    the island: water, onsen, steam, palms, boat, friends wandering
│   │   └── ItemArt.tsx        every decoration drawn in SVG
│   ├── fx/                    flying oranges + celebration overlay (rendered once at the root)
│   └── …                      TopBar, TabBar, HabitRow, OrangeCounter, PushButton, ActionSheet, Toast, ui
│
├── store/
│   ├── useGameStore.ts        ⭐ all data + actions (saved on the phone, with migrations)
│   ├── selectors.ts           level, streaks, today's habits
│   ├── mochiBus.ts            mochiReact('happy') → Mochi reacts from anywhere
│   └── types.ts
│
├── lib/
│   ├── progress.ts            game rules: rewards, levels, schedules, streaks, consistency
│   ├── useHabitToggle.ts      everything that happens when you tick a habit
│   ├── mochiLines.ts          Mochi's voice (authored, context-aware lines)
│   ├── feedback.ts            haptics (respects the setting)
│   └── dates.ts
│
├── data/                      shop items, friends, habit templates
└── theme/                     colours (60/30/10), 5 type sizes, spacing
```

**Where do I change…?**

| I want to… | File |
|---|---|
| Rewards, XP per level, friend chance, streak rules | `src/lib/progress.ts` |
| Mochi's expressions / reactions | `src/components/mochi/Mochi.tsx` |
| How Mochi looks, or add an accessory | `src/components/mochi/MochiArt.tsx` |
| Add a decoration | `src/data/items.ts` + a drawing in `src/components/island/ItemArt.tsx` |
| Add a friend | `src/data/friends.ts` (pick an accessory + fur colour) |
| What Mochi says | `src/lib/mochiLines.ts` |

---

## 🎭 How Mochi comes alive

- **Moods** (resting face): neutral, happy, curious, thinking, cozy, sleepy, asleep, proud, sad
- **Reactions** (short animations): `mochiReact('happy' | 'excited' | 'loved' | 'surprised' | 'proud' | 'sad')`
- **Idle life**: breathing, random blinks every 2.5–6s, the orange bobs, Zzz when sleepy
- **Tap Mochi** to pet him: hearts and a squish. The first pet each day raises your bond.
- All motion runs on the UI thread (Reanimated), so it stays smooth on low-end Android.
  Respects the system **Reduce motion** setting.

## 🎮 Economy v2

| Action | Reward |
|---|---|
| Habit (today) | +5 🍊 +10 XP |
| All of today's habits | +20 🍊 bonus (once a day) |
| Fixing a past day (max 2 days back) | +10 XP, no oranges |
| Focus | +1 🍊 +2 XP per minute (max 120 min), ×1.5 in Strict mode |
| Friend | 1% per 5 focus minutes (max 15%), guaranteed after 8 sessions without one |
| Hot-Spring Days | 2 to start. A missed day is covered automatically. Earn 1 back every 7 days (max 3). |

Un-ticking takes back exactly what that tick gave, so there's no orange farming.

---

## 🛣️ Next

- [ ] Reminders + an Android foreground notification for the timer (`expo-notifications`)
- [ ] Sounds (plok, chime, purr) with a toggle
- [ ] Dark "Evening Island" theme
- [ ] Home-screen widget
- [ ] Rive version of Mochi (needs a development build, not Expo Go)
- [ ] Visit a friend's island (Supabase)
