# 🦫 Capy — cozy habit & focus island

A free, offline gamified habit tracker. Do habits and focus sessions → earn 🍊 oranges + XP →
decorate your capybara's hot-spring island → attract capybara friends.

Built with **Expo SDK 58 + Expo Router + TypeScript**. Design comes from Google Stitch (see `design/`).

---

## ▶️ Run it

```bash
cd ~/Desktop/capy-app
npm install          # first time only
npx expo start       # then scan the QR code with the Expo Go app on your Android phone
```

- Press `w` in the terminal to open it in the browser.
- Press `a` to open it in an Android emulator (if you have one).
- `npm run typecheck` checks for TypeScript errors.

> Everything runs in **Expo Go**, so no Android Studio is needed while developing.

---

## 🗂️ Folder structure

```
src/
├── app/                    ← every file here is a SCREEN (Expo Router)
│   ├── _layout.tsx         root: fonts, splash, navigation stack
│   ├── onboarding.tsx      3 welcome slides
│   ├── (tabs)/             the 5 bottom tabs
│   │   ├── _layout.tsx     tab navigator + custom TabBar
│   │   ├── index.tsx       🏝️ Island (home)
│   │   ├── habits.tsx      ✅ Habits (tap past days to fix check-ins)
│   │   ├── focus.tsx       ⏱️ Focus (switches between setup / running)
│   │   ├── shop.tsx        🏮 Island Bazaar
│   │   └── stats.tsx       📊 Journey / stats
│   ├── add-habit.tsx       "Plant a New Habit" sheet
│   ├── edit-island.tsx     drag & drop decorations
│   ├── friends.tsx         Capybara Club collection
│   ├── reward.tsx          session complete 🎉
│   └── settings.tsx        rename capy, reset
│
├── components/             reusable UI
│   ├── ui.tsx              Card, Pill, Chip, ProgressBar, ProgressRing, IconBubble…
│   ├── PushButton.tsx      chunky 3D button with press animation
│   ├── IslandScene.tsx     island image + floating decorations
│   ├── HabitCard.tsx       one habit row
│   ├── focus/              FocusSetup, FocusRunning, TimerRing, QuitWarning
│   └── …                   AppText, AppHeader, Screen, TabBar, Toast, ConfirmSheet
│
├── store/                  app state (zustand, saved with AsyncStorage)
│   ├── useGameStore.ts     ⭐ ALL data + actions live here
│   ├── selectors.ts        derived values: level, streaks, today's progress
│   └── types.ts            Habit, FocusSession, PlacedItem…
│
├── lib/                    pure logic (no React) → easy to read & test
│   ├── dates.ts            "YYYY-MM-DD" day keys, formatting
│   └── progress.ts         XP/levels, rewards, habit schedule, streaks
│
├── data/                   static content
│   ├── items.ts            shop items (price, level lock)
│   ├── friends.ts          capybara friends + rarity drop logic
│   ├── habitPresets.ts     templates, emoji, tints, starter habits
│   └── images.ts           every illustration in one place
│
└── theme/                  colors, fonts, spacing (from Stitch DESIGN.md)
```

**Where do I change…?**

| I want to… | Edit |
|---|---|
| Change rewards / XP per level / friend drop chance | `src/lib/progress.ts` |
| Add a shop item | `src/data/items.ts` |
| Add a capybara friend | `src/data/friends.ts` (+ image in `assets/images/friends/`) |
| Change colours / fonts | `src/theme/colors.ts`, `src/theme/typography.ts` |
| Add new saved data | `src/store/useGameStore.ts` (add field + action) |

---

## ⚙️ How the important parts work

- **State** — one zustand store, persisted to the phone. Components select only what they need
  (`useGameStore((s) => s.oranges)`), so they only re-render when that value changes.
- **Focus timer** — we store `startedAt` + paused time, not a ticking counter. Remaining time is
  always calculated from the clock, so the timer is correct even if the app is closed and reopened.
  Only the running-timer screen re-renders each second.
- **Hardcore mode** — if the app goes to the background, the session ends (no rewards).
- **Smooth animations** — button presses, the timer ring, dragging items, floating bubbles all use
  Reanimated and run on the UI thread, so they stay 60fps even when JS is busy.
- **Edit island** — item positions are saved as percentages (0–1) of the island frame, so they
  look the same on every screen size.

---

## 🛣️ Next steps (v2 ideas)

- [ ] Split the island into layers (sand, onsen, trees…) and replace emoji items with real PNG sprites
- [ ] Capybara mascot in **Rive** with moods (happy / sad / sleepy / focused)
- [ ] Code animations: palm sway, onsen steam particles, boat bobbing, day/night tint
- [ ] Ambient sounds (rain, waves) with `expo-audio`
- [ ] Reminder notifications with `expo-notifications`
- [ ] Home-screen widget
- [ ] Optional Supabase login → cloud backup, weekly leaderboard, visit friends' islands
- [ ] Publish: `npx eas-cli@latest build -p android` → upload to Play Console

---

## 🎨 Design

`design/` has the original Stitch export (screens as PNG + HTML, and `DESIGN.md` with all tokens).
