---
name: Capy Wholesome Habit Tracker
colors:
  surface: '#fff8f1'
  surface-dim: '#e7d9bb'
  surface-bright: '#fff8f1'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fff2db'
  surface-container: '#fcecce'
  surface-container-high: '#f6e7c9'
  surface-container-highest: '#f0e1c3'
  on-surface: '#221b08'
  on-surface-variant: '#51443c'
  inverse-surface: '#38301b'
  inverse-on-surface: '#feefd1'
  outline: '#83746b'
  outline-variant: '#d5c3b8'
  surface-tint: '#7f5534'
  primary: '#7c5331'
  on-primary: '#ffffff'
  primary-container: '#986b47'
  on-primary-container: '#fffbff'
  inverse-primary: '#f3bb92'
  secondary: '#8f4e00'
  on-secondary: '#ffffff'
  secondary-container: '#fc9d41'
  on-secondary-container: '#6b3900'
  tertiary: '#006763'
  on-tertiary: '#ffffff'
  tertiary-container: '#00827e'
  on-tertiary-container: '#f3fffd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdcc4'
  primary-fixed-dim: '#f3bb92'
  on-primary-fixed: '#2f1400'
  on-primary-fixed-variant: '#643e1f'
  secondary-fixed: '#ffdcc2'
  secondary-fixed-dim: '#ffb77a'
  on-secondary-fixed: '#2e1500'
  on-secondary-fixed-variant: '#6d3a00'
  tertiary-fixed: '#8af4ee'
  tertiary-fixed-dim: '#6dd7d1'
  on-tertiary-fixed: '#00201e'
  on-tertiary-fixed-variant: '#00504d'
  background: '#fff8f1'
  on-background: '#221b08'
  surface-variant: '#f0e1c3'
typography:
  display-lg:
    fontFamily: Nunito Sans
    fontSize: 36px
    fontWeight: '900'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Nunito Sans
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Nunito Sans
    fontSize: 22px
    fontWeight: '800'
    lineHeight: 28px
  headline-sm:
    fontFamily: Nunito Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  body-lg:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  body-sm:
    fontFamily: Nunito Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  label-lg:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '800'
    lineHeight: 18px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Nunito Sans
    fontSize: 12px
    fontWeight: '800'
    lineHeight: 16px
    letterSpacing: 0.03em
  label-sm:
    fontFamily: Nunito Sans
    fontSize: 10px
    fontWeight: '900'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.875rem
  space-lg: 1.25rem
  space-xl: 1.75rem
---

## Brand & Style

This design system establishes a warm, gamified, and deeply comforting digital sanctuary tailored for mindful productivity. Designed for habit builders, neurodivergent planners, and individuals seeking low-friction wellness, the aesthetic balances the playful pastoral charm of Animal Crossing and Stardew Valley with the rewarding mechanical clarity of Finch and Duolingo.

The visual style embraces a **Tactile Illustrated & Soft Skeuomorphic** approach:
- **Tactility:** Chunky, pushable buttons featuring physical extrusion-like drop shadows (3D bottom lip), satisfying press states, and bouncy spring micro-interactions.
- **Atmosphere:** Relaxing, low-stress, and organic. Floating HUD containers overlay picturesque island landscapes and ambient pixel or vector illustrations without visual clutter.
- **Emotion:** Safety, steady companionship, low anxiety, and rewarding small wins through warm earthy tones and delightful micro-rewards.

## Colors

The palette is rooted in cozy natural environments: sunny riverbanks, lush hot-spring greenery, and sun-dried wood.

- **Primary (`#A47551` - Capybara Brown):** Anchors core actions, structural framing, character accessories, and supportive ground containers.
- **Secondary (`#FF9F43` - Tangerine Accent):** High-energy motivational accent used strictly for streak flames, orange coin currencies, primary celebration states, and immediate call-to-actions.
- **Tertiary (`#5CC8C2` - Soft Lagoon Teal):** Dedicated to focus sessions, deep breath timers, restorative water breaks, and completed progress fills.
- **Success / Nature Accent (`#7BC47F` - Sprout Leaf Green):** Represents daily habit completion checks, XP milestones, and leveling gauges.
- **Neutral Canvas (`#F5E6C8` - Warm Sand Beige):** Grounding backdrop that removes clinical digital brightness in favor of parchment warmth.
- **Surface Elevation (`#FFFBF3` - Warm Cream Rice):** Inner floating card surface providing gentle contrast without harsh optical white glare.
- **Deep Text Base (`#3B2F2A` - Espresso Bean):** High-contrast, deeply human warm brown for headlines, labels, and iconography, entirely replacing default black.

## Typography

The type hierarchy uses **Nunito Sans** for its friendly, rounded geometry, wide counter-spaces, and comforting rhythm. 

- **Weight Allocation:** Body copy begins at bold 600 weight to sustain high legibility across organic colored surfaces. Display titles and game metrics utilize 800 and 900 weights for punchy readability.
- **Numbers & Gamification:** Focus timers, coin counts, streak tallies, and level badges lean on `label-lg` or `display-lg` with tabular figures where applicable to prevent visual jumping during active timer counts.
- **Tone:** Expressive, legible, playful, and non-intimidating.

## Layout & Spacing

Engineered specifically around a 390x844 mobile viewport, the system utilizes a 4-column layout model with 16px gutters and 20px outer margins to provide ample safe space around touch points.

- **Vertical Rhythm:** Rooted in an 8pt baseline grid with 4pt sub-intervals for tight micro-elements (coin counters, streak tags).
- **Safe Areas & HUD Integration:** The top 88px are dedicated to the status bar and character HUD bar (Coins, Level, Streaks). The bottom 96px are preserved for an organic navigation dock.
- **Card Breathing Room:** Nested elements maintain generous internal padding (`space-lg` / 20px) to prevent the chunky aesthetic from feeling claustrophobic.

## Elevation & Depth

Rather than conventional blurry digital drop shadows, depth is communicated through **Tactile Extrusion and Frosted Landscape HUDs**:

1. **3D Pressable Layers (Duolingo-Style):** Primary tactile elements carry a solid 4px base offset tinted in a darker tone of the surface color (e.g., `#E0852A` under a `#FF9F43` button). On press/tap, the element translates down by 4px, compressing the bottom border to 0px.
2. **Soft Floating Cards:** Card surfaces (`#FFFBF3`) use an ultra-diffused, ambient warm shadow: `0px 8px 24px rgba(59, 47, 42, 0.08)` paired with an inner border of `1.5px solid rgba(255, 255, 255, 0.8)`.
3. **Backdrop Frosted HUDs:** Floating top status bars and floating bottom navigation docks utilize `rgba(255, 251, 243, 0.82)` with a 16px blur (`backdrop-filter: blur(16px)`), allowing the illustrated game background to peek through gently without compromising text legibility.

## Shapes

The design system employs an ultra-rounded shape vocabulary (`roundedness: 3`) to evoke gentleness, safety, and physical cuteness.

- **Primary Cards & Modals:** 24px corner radius (`rounded-xl` equivalent in this system), mimicking rounded ceramic tiles or smooth river pebbles.
- **Buttons, Badges & Chips:** Completely pill-shaped (`9999px`), ensuring no sharp corners pierce the user's line of sight.
- **Progress Trackers & Containers:** Generously rounded internal tracks with capsule-style fill caps.

## Components

### 1. Tactile Push Buttons
- **Structure:** Pill-shaped (`rounded-full`), minimum 52px height for primary touch targets.
- **Styling:** Solid fills (Secondary `#FF9F43` or Tertiary `#5CC8C2`) featuring a solid 4px bottom border offset in a darker shade (`#D67C27` or `#45ADA7`).
- **Interactive State:** `:active` moves `translateY(4px)` with bottom offset snapping to zero and accompanied by mild haptic feedback.

### 2. Habit Cards
- **Structure:** 20-24px rounded rectangles filled with `#FFFBF3`, stacked vertically with 12px gaps.
- **Elements:** Leading chunky category icon embedded in a soft tinted circle (44px), title and frequency in Espresso Brown (`#3B2F2A`), and trailing interactive completion button.
- **Completion Check:** A 36px circular pushable toggle that pops into Leafy Green (`#7BC47F`) with a bouncy scale animation upon checking.

### 3. Floating HUD Bar (Top Navigation)
- **Structure:** Pill or rounded container anchored below the status bar, blurred translucent cream base (`#FFFBF3` at 85% opacity).
- **Items:** Coin balance chip with golden-orange coin icon, Capybara level badge, and daily streak flame with numeral count.

### 4. XP and Focus Progress Bars
- **Track:** 12px height, pill-shaped track filled with `#EAD7B5` (deepened warm sand).
- **Indicator Fill:** Leafy Green (`#7BC47F`) for XP or Lagoon Teal (`#5CC8C2`) for timer progression. Includes a subtle gloss streak along the top edge for juice and depth.

### 5. Focus Timer Dial
- **Structure:** 240px circular cream container elevated with soft ambient shadow.
- **Graphic:** Circular scrub/fill track with a tiny floating duck or yuzu orange marking the current elapsed head. Center displays `display-lg` digits and a resting Capybara avatar.

### 6. Chips and Filter Pills
- **Styling:** Pill-shaped 32px height, `#F5E6C8` inactive state with `#3B2F2A` text; active state toggles to `#A47551` with `#FFFBF3` text and a subtle 2px solid bottom shelf.