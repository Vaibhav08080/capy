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

## v3 — story, feel, sound

- **Story** (`src/data/story.ts`, `src/app/story.tsx`): Mochi starts on a cold, foggy sandbar. 6 chapters, each unlocked by something real (3 checks → first focus → first decoration → first friend → level 4 → 4 friends). Each plays a short tap-through cutscene, the island grows (`IslandScene stage`), and you get oranges. Replay any chapter from Journey → "The story so far".
- **Soothing motion**: slow sine easing + soft springs everywhere, memoized island layers (no full-SVG re-renders), calmer steam, smoother friend walk.
- **Goofy Mochi** (`Mochi.tsx`): idle acts every ~15s (yawn, look around, hum, bubbles, orange balancing), eyes follow your taps, tap 4× fast → orange falls off, long-press → he sinks and blows bubbles.
- **Interactive island**: tap water/sand (ripple + Mochi looks), palms (shake + coconut), boat, critters (hop), friends (hop + say their line).
- **Sound** (`src/lib/sound.ts`, `assets/sounds/`): soft generated plok/pop/chime/purr/bubbles + rain loop during focus. Toggles in Journey and in the session.
- **Reminders** (`src/lib/reminders.ts`): optional daily nudge (9am/1pm/7pm) and a "focus done" notification.

## v4 phase 2 — one Mochi, alive

- `src/lib/mochiLines.ts`: Mochi's line engine. Picks by priority (saved warm day → welcome back by days away → milestones → your note from yesterday → all done → cold island → time of day / musings / capybara facts) and never repeats recent lines (`recentLines` in the store). Tap Mochi for a new line.
- Welcome back: first open of the day after time away → happy hop + a line that fits how long you were gone.
- One voice: toasts, celebrations, sheets, notifications and empty states all speak as Mochi (no XP/streak talk).
- Friends have real names (Tanku, Professor Nib, Nemu, Auntie Yuzu, Hana, Kage, Mitten, Cosmo) and rotating lines; tap-to-meet reveal, no rarity labels; an unmet friend is never lost.
- Default face is the half-lidded "unbothered" capybara look; Mochi sits deeper in the spring with wispy steam.

## v4 phase 3 — the relationship layer

- **While you were away** (`src/data/diary.ts`): first open of a day shows 1–3 things Mochi did (seeded by date, so it's "what really happened").
- **Mailbox + postcards** (`src/data/postcards.ts`, `src/app/postcard.tsx`): a postcard arrives the morning after any day you did something. Special cards for moments (first day, 7/30 days, first friend, Nemu, Auntie Yuzu, the epilogue). Some carry **found objects** you can't buy (flat rock, shell, sea glass, sock, grass crown, message bottle). Album in Journey.
- **One question a day** (`src/data/questions.ts`): tap answers; Mochi replies, then brings your answer up again 2+ days later.
- **Tally post**: a wooden post by the palm gets a line for every day you show up.
- **Story rewritten**: Cold Toes → Still Water → Driftwood (3 different days) → Someone Saw the Steam (first 15-min focus after ch.3 always brings a friend) → A Light for the Nights (7 days, kind branch if you missed days) → The Festival of Small Things (14 days + 3 friends, with a recap of *your* numbers) → epilogue postcard.

## v4 phase 4 — a world with time

- **Island calendar** (`src/data/events.ts`): Yuzu Day (Dec 21–22, yuzu float in the spring), Diwali (diyas), Holi (colours), monsoon rain (some days in Jul–Aug), New Year (fireworks), and your island anniversary. Each has a Mochi line and most bring a postcard.
- **Sky** (`src/components/island/WorldLife.tsx`): stars + moon + fireflies at night, warm sunset glow in the evening.
- **Ambient life**: a gull crossing the sky, a crab on the sand, fish jumping, cloud shadows; sometimes a little bird lands on Pip.
- **Friends use decorations**: they gather around a campfire after dark; one naps in the hammock.
- **Mochi's wish**: each week he dreams about one shop item ("Mochi's wish" badge, first in the shop). Buying it gets a special reaction.
- **The island on more screens**: onboarding starts on the foggy sandbar; the reward screen shows Mochi in his spring.
- Hand-drawn tab icons; rounded Fredoka font for titles and big numbers.

## Pre-launch features

- **Backup & restore** (`src/lib/backup.ts`): Journey → "Keep your island safe" saves a .json (share to Drive/WhatsApp); "Restore" or onboarding's "Coming back?" link brings it back.
- **Per-habit reminders**: habit editor → Reminder (15-min steps). Synced in `_layout` whenever habits change.
- **Focus running notification**: a quiet sticky note with the end time while the app is in the background.
- **Stats**: Journey calendar heatmap; tap a habit (or long-press → See stats) for `/habit-stats` (streaks, totals, 30/90-day consistency, its own calendar).
- **Pomodoro breaks**: reward screen → "Take a 5-minute break" (`/break`), then "Another round". Length in Journey.
- **Reorder habits**: Habits tab → ⇅ → drag the handle.
- **Daily challenge** (`src/data/challenges.ts`): one bonus goal a day, checked automatically.
- **To-do list**: Habits tab → To-do. 2 oranges each, max 5/day.
- **Dark mode**: Journey → Look (Auto / Light / Dark). Colours are picked at startup (`src/theme/mode.ts`), so switching restarts the app.
- **Android widget** (`src/widget/`): "Capy · Today" home-screen widget. Needs a development/production build (not Expo Go).

## Launch prep

- `eas.json`: `preview` (installable APK for testing) and `production` (.aab, versionCode auto-increments, remote app version)
- Android package: `com.vaibhav08080.capy`
- Permissions: only notifications, vibrate, boot (for reminders). Microphone, storage, media, overlay and media-playback foreground service are blocked
- Notification icon + Android 13 themed (monochrome) icon
- Notification permission is asked once, on the first focus session
- Keyboard no longer covers inputs on Focus, Reward and Onboarding
- All dependency versions pinned
- Privacy policy: `docs/index.html` (GitHub Pages from `/docs`)
- Store kit: `store/LISTING.md`, icon, feature graphic and 7 screenshots in `store/`
