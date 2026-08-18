# Momo's House — the v2 world design

## The idea in one line

MiniMinds stops being a list of activity cards and becomes **one small
house where Momo the mouse lives**. The child wanders the house and
helps Momo through an ordinary day. Same nine activities, no new
mechanics — but now there is a *someone* and a *why*.

## Momo

- A small, round, dove-grey mouse with big ears, pink inner-ears, a
  cream tummy and a curly tail. Toddler-proportioned: big head, tiny
  body. Wears nothing (keeps every activity's clothing focus on the
  wardrobe, not on Momo).
- Never speaks in words — reacts with squeaks, bounces, sparkles and
  face changes. (No reading, no language barrier.)
- Already exists in miniature: the mouse who says thanks in Sweep. This
  is a promotion, not a new hire.

## The house

The home screen is a **cutaway dollhouse** seen straight-on, two
floors plus a garden strip:

```
┌─────────────────────────────┐
│  bathroom   │   bedroom     │   upstairs
├─────────────┼───────────────┤
│  kitchen    │  laundry +    │   downstairs
│             │  playroom     │
└─────────────┴───────────────┘
   garden strip along the bottom
```

Each room glows softly when tappable. Momo stands in whichever room
matches the time of the child's day (see arc below) — but every room
stays open; the arc is a suggestion, never a gate.

Room → activity mapping:

| Room      | Activities                          |
|-----------|-------------------------------------|
| Bedroom   | Make the bed · Get dressed          |
| Bathroom  | Brush teeth (full routine)          |
| Kitchen   | Sweep (crumbs world) · Feed friends |
| Laundry   | Wash day (sort/wash/fold/put away)  |
| Playroom  | Sort it out · Tie the shoe          |
| Garden    | Water the garden · Sweep (leaves)   |

## The day arc (cohesion without a story to "follow")

A soft sun/moon dial in the sky above the house advances as activities
are completed — morning light → midday → golden afternoon → dusk:

1. **Morning** — Momo wakes up: make the bed, brush teeth, get dressed
2. **Midday** — kitchen: feed the animal friends, sweep the crumbs
3. **Afternoon** — chores & play: laundry, sorting, shoes, garden
4. **Evening** — the house dims; tucking Momo into bed ends the day
   with the same soft bell as the screen-time sleep screen

Finishing a day plants one flower in the garden window box — the
existing blooms system, made visible in the world instead of as badges.

## Art direction (the brief every generated image follows)

- **Style**: soft flat 2-D children's-book illustration, gentle grain
  texture, rounded everything, thick-and-thin storybook outlines in
  warm dark brown (not black)
- **Palette**: keep the brand — sand `#FAF7F0` base, pastels
  `#D7E8F1` / `#F2D4C2` / `#E3D0E2` / `#FFF4C7`, hot orange `#FC6629`
  reserved for tiny accents; plants stay leaf-green
- **Light**: warm, low, late-morning; soft shadow under everything
- **Reference feel**: Pok Pok / Sago Mini / classic Richard Scarry
  warmth, never glossy 3-D, never neon

### Asset shopping list (generation order)

1. **Momo character sheet** — front, side, sleeping, cheering,
   holding-broom poses on one sheet (consistency anchor for all else)
2. **House exterior/cutaway** — the home screen hero image
3. Nine **room scenes** (empty of interactive props, which stay code)
4. **Prop sheet** — broom, basket, cup, watering can, hanger, etc. in
   the same style, on transparent/plain background for cut-out
5. **Sky states** — morning / midday / dusk gradients + sun/moon

## Tech plan

- **Lottie** (already in the Expo SDK, works in Expo Go): ambient life
  — drifting steam, sparkle bursts, Momo idle bounce (LottieFiles free
  assets or simple bespoke JSON)
- **Skia** (also Expo Go compatible): grain texture overlay + soft
  shadows so generated PNG art and code-drawn props sit in one world
- **Rive** (later, dev-build only): interactive Momo — eyes that track
  the finger, reactive squeaks. Deferred until the art world is in.

## Budget

$300 ceiling. Phase 1 spends $0 (ChatGPT generation + free Lottie
assets). Reserve is for: a commissioned Momo character sheet if
generation can't hold consistency (~$150–250 on Fiverr), or a
texture/sound pack (~$20–60).
