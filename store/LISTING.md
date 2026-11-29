# Capy – Play Store launch kit

Everything below is copy-paste ready for Play Console.

---

## 1. Main store listing

**App name (max 30)**
```
Capy Island: Habits & Focus
```
> "Capy: Self-Care Pet & Planner" already exists on Play in the same category, so the store title adds "Island" to stand apart. The icon label on the phone stays "Capy".

**Short description (max 80)**
```
Tiny habits, a calm focus timer, and a capybara whose island grows with you.
```

**Full description (max 4000)**
```
Meet Mochi. He's a capybara with an orange on his head, and he lives in a hot spring on a very small, very cold island.

Every small thing you do warms the water a little. Check off a habit, finish a focus session, come back tomorrow, and the island slowly comes to life: driftwood, lanterns, friends who row over when they see the steam, and a festival when you've stuck with it long enough.

No guilt, no red streak counters yelling at you. Miss a day and Mochi just says he missed you.

🌱 HABITS THAT FEEL LIGHT
• Add habits in seconds, or pick from suggestions based on your goals
• Daily or specific days, morning / afternoon / evening
• Each habit gets its own little capybara drawing
• Streak freezes, so one off day doesn't erase your progress
• Per-habit reminders at the time you choose
• A simple to-do list for one-off tasks

⏳ A FOCUS TIMER THAT'S ACTUALLY CALM
• Timer (5 to 120 minutes) or stopwatch
• Mochi soaks quietly in the spring while you work
• Optional strict mode: leave the app and the session ends
• Pomodoro breaks with a gentle nudge to start the next round
• A small notification shows how long is left

🏝️ AN ISLAND THAT GROWS WITH YOU
• Earn oranges for habits and focus time
• 47 things to decorate with, many in different colours
• A six-chapter story that unfolds as you keep showing up
• 8 capybara friends to meet, each with their own personality
• Day and night, fireflies, rain in the monsoon, and island festivals like Diwali, Holi and New Year
• Postcards, small questions from Mochi, and a diary of your days

📊 SEE HOW FAR YOU'VE COME
• Calendar heatmap of every day you came back
• Per-habit stats: current and best streak, last 30 / 90 days
• Daily challenges for bonus oranges

🌙 ALSO
• Dark mode
• Home-screen widget with today's habits
• Back up your island to a file and restore it on a new phone
• Works fully offline

🔒 PRIVATE BY DESIGN
No account. No ads. No tracking. Everything stays on your phone.

Capy is free. Mochi would like you to drink some water now.
```

**Category:** Productivity (alternative: Health & Fitness)
**Tags:** Habit tracker, Productivity, Self-care
**Contact email:** your email (required)
**Privacy policy URL:** see section 5

---

## 2. Graphics (all in this `store/` folder)

| Asset | File | Size |
|---|---|---|
| App icon | `icon-512.png` | 512×512 |
| Feature graphic | `feature-graphic-1024x500.png` | 1024×500 |
| Phone screenshots | `screenshots/1-home.png` … `7-night.png` | 1080×1920 |

---

## 3. App content → Data safety

- Does your app collect or share any of the required user data types? → **No**
- Is all user data encrypted in transit? → Not applicable (no data leaves the device)
- Do you provide a way for users to request deletion? → Data is on-device only; uninstalling deletes it

Result shown on Play: **"No data collected · No data shared"**

---

## 4. App content → other forms

- **Ads:** No, my app does not contain ads
- **App access:** All functionality is available without special access
- **Target audience:** 13–15, 16–17, 18+ (do NOT tick under-13, it pulls in the Families policy)
- **Content rating questionnaire:** Category "All other app types" → answer **No** to everything (violence, sexuality, language, controlled substances, gambling, user interaction/chat, sharing location, digital purchases) → expected rating: **Everyone / 3+**
- **News app:** No
- **Health apps:** No (it's a habit tracker, not a medical app)
- **Government app:** No
- **Financial features:** None
- **Foreground service / exact alarm declarations:** Not needed (none used)

---

## 5. Privacy policy hosting

The policy is at `docs/index.html` in this repo. Before hosting, replace `CONTACT_EMAIL` with your email.

**Option A: GitHub Pages (repo must be public)**
GitHub → repo → Settings → Pages → Source: "Deploy from a branch" → Branch `main`, folder `/docs` → Save.
URL: `https://vaibhav08080.github.io/capy/`

**Option B: your portfolio**
Copy `docs/index.html` to your portfolio as `/capy/privacy` → `https://actualbuild.tech/capy/privacy`

---

## 6. Release checklist

1. `npm install -g eas-cli` → `eas login` → `eas init` (links the project, adds projectId to app.json)
2. Test build on your Android phone: `eas build -p android --profile preview` → install the APK
   - check: widget, notifications, backup/restore, dark mode restart, keyboard on Focus/Reward
3. Play Console → create app (free, app) → fill sections 1–5
4. Store build: `eas build -p android --profile production` (makes the .aab, versionCode auto-increments)
5. Testing → Closed testing → create track → upload .aab → add 12+ tester emails (Google Group is easiest)
6. Share the opt-in link; testers must stay opted in for **14 days**
7. After 14 days: Dashboard → "Apply for production" → answer the questions about your test
8. Later uploads: `eas submit -p android --profile production` (needs a Play service-account JSON)
