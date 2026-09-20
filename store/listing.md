# MiniMinds: App Store Listing (paste-ready)

Everything below is drafted to fit Apple's character limits. Fields marked
**(you host)** need a public URL you provide. Recommended primary choice is
listed first where there are options.

---

## App Name: *max 30 chars*
**`MiniMinds: Toddler Skills`**  (25)

Alternatives:
- `MiniMinds` (9, cleanest, weaker for search)
- `MiniMinds: Calm Kids Games` (26)
- `MiniMinds: Practical Life` (26)

## Subtitle: *max 30 chars*
**`Calm real-life games, ages 2–5`**  (30)

Alternatives:
- `Quiet games for little hands` (28)
- `Montessori-inspired play` (24)

## Promotional Text: *max 170 chars, editable anytime without review*
> Nine calm, open-ended activities for little hands: sweeping, folding,
> gardening, shoe-tying, bed-making. No ads, no points, no fail states, plus
> a gentle built-in screen-time bell for parents.

## Keywords: *max 100 chars total, comma-separated, no spaces after commas*
```
toddler,preschool,montessori,fine motor,practical life,chores,quiet,calm,ad free,autism
```
Notes:
- Don't repeat words already in the App Name/Subtitle (Apple already indexes
  "games", "skills", "real-life", "ages"), which wastes keyword space.
- "montessori" is fine as a descriptor; the copy says *Montessori-inspired*
  (no claim of official affiliation).

---

## Description: *max 4000 chars*

> **MiniMinds is a calm corner of the App Store for your youngest child.**
>
> No ads. No points, stars, or streaks. No losing, ever. Just nine gentle,
> hands-on activities that let 2–5 year-olds practice the real-life skills they
> see grown-ups doing every day.
>
> **Nine things to do, endlessly**
> • 🧹 Sweep the mess: push crumbs, leaves, and confetti into the bin
> • 🧺 Fold the laundry: towels, shirts, washcloths, and one big blanket
> • 🪥 Brush their teeth: a kid, a bunny, a dinosaur, and a bear take turns
> • 🎨 Sort by color: shapes, fruit, and little bugs into their baskets
> • 🪴 Water the garden: carry the can to each sprout and watch it bloom
> • 🐶 Feed the animals: each friend asks for the snack they'd like
> • 🧥 Get dressed: button the coat, then pull the zip all the way up
> • 👟 Tie the shoe: lace it up, make bunny ears, pull the bow snug
> • 🛏️ Make the bed: smooth the sheet, fluff the pillow, tuck Teddy in
>
> **Open-ended, never hooking**
> Every activity gently replenishes, so children can potter for as long as they
> like, but there are no reward loops, no levels, and nothing designed to pull
> them back. Play simply flows until it's time to stop.
>
> **A kind screen-time bell**
> Grown-ups can set a daily limit (15 minutes to 1½ hours) behind a grown-ups-only
> parent gate. When time is up, a soft bell rings and MiniMinds drifts into a
> starry sleep screen, with no alarms and no tears, just "time for a rest."
>
> **Made for little hands**
> Big, forgiving touch targets. Soft, low-stimulation colors. Simple one-step
> prompts. No reading required.
>
> **For grown-ups**
> MiniMinds collects no data. None. No accounts, no analytics, no third-party
> advertising, no outside links. It works fully offline. What happens on the
> screen stays on the screen.
>
> Every activity is part of MiniMinds Plus. There are no ads, no data
> collection and no other purchases: one subscription, the whole app.
>
> Montessori-inspired, parent-tested, and deliberately gentle in all the right
> ways. Hand your child the tablet without the knot in your stomach.

*(~2,000 chars, well within the 4,000 limit.)*

---

## What's New: *release notes for v1.2.0*
> A 7-day free trial, so your child can try every activity before you decide.
>
> Also in this update:
> • Fixed a Wash Day snag where the dress could get stuck after the wash
> • The daily screen-time limit now resets at your local midnight
> • The grown-up gate is a little sturdier against curious taps
> • New sounds, gentler artwork throughout, and a shorter teeth routine
>
> Still no ads, no points, no losing, and no data collected. Thank you for
> the kind notes since launch.

## What's New: *release notes for v1.0.0 (shipped)*
> Hello world! This is the very first release of MiniMinds: nine calm
> practical-life activities for ages 2–5. We'd love your feedback.

---

## Category
- **Primary:** Education
- **Secondary:** *(optional)* Games → Family, or leave blank

## Age Rating: *questionnaire answers*
Answer **None / No** to every content question (violence, mature/suggestive
themes, horror, gambling, contests, etc.). Result: **4+**.

## Kids Category, *a real decision, read this*
MiniMinds qualifies for the **Kids** category (Ages 5 & Under) and it fits the
audience perfectly. Requirements, all of which this app already meets:
- ✅ A privacy policy URL (drafted in `privacy-policy.md`)
- ✅ No behavioral/third-party advertising
- ✅ No data collection from kids
- ✅ No external links / purchases without a parental gate (this app has none at all)

**Trade-off:** the Kids category gets you strong discovery with parents, but
Apple reviews Kids apps more strictly. If you'd rather minimize review friction
for your first submission, you can ship as **Education, 4+** *without* opting
into the Kids age band, then add it later. Either is legitimate; I recommend
**Kids category**, since discovery is the whole game for a title like this.

---

## App Privacy ("nutrition label")
Select **"Data Not Collected."** MiniMinds has no analytics, no accounts, no
network calls, no tracking. This is a genuine selling point, so lean on it.

## URLs you must provide
- **Privacy Policy URL** *(you host; required, especially for Kids)*: draft text
  is in `store/privacy-policy.md`. Host it free on GitHub Pages, Notion (public),
  or any static page.
- **Support URL** *(you host; required)*: a simple page with a contact email is
  enough. A bare `mailto:` is not accepted; it must be a URL.
- **Marketing URL** *(optional)*.

## Pricing

Prices below are the United States storefront prices, which is what the
English (U.S.) description must state. Other storefronts follow Apple's
equalised price tiers and differ (Canada was CA$3.99 / CA$24.99 at the old
prices; check the storefront after the change). The app itself never
hardcodes a price or a trial length: it reads both from StoreKit, so it
always shows the viewer's own storefront price and only promises a trial
to an Apple Account that is still eligible for one.

**v1.2 pricing: $6.99 per month or $39.99 per year, each with a 7-day free
trial.** Set in App Store Connect, not in code:
1. Subscriptions → MiniMinds Plus (Monthly) → Subscription Prices → plan a
   price change to $6.99 (US), let Apple equalise the other storefronts.
   Same for Yearly at $39.99. Existing subscribers keep the old price until
   Apple's price-increase consent flow runs; new subscribers get the new
   price immediately.
2. Each subscription → Subscription Prices → Introductory Offers → add an
   offer: type Free, duration 1 week, all countries, no end date.
3. Both subscriptions and the group must be re-added to the 1.2 submission
   if App Store Connect flags them as changed.

**Free to download with a MiniMinds Plus subscription** (v1.1)

Apple requires subscription terms in the description itself. Add this block
to the end of the Description field:

> MiniMinds Plus unlocks all nine activities. Start with a 7-day free trial.
> • Monthly: $6.99 per month after the free trial
> • Yearly: $39.99 per year after the free trial
>
> Payment is charged to your Apple Account when the free trial ends, or at
> confirmation of purchase if no trial is offered. The subscription renews
> automatically unless cancelled at least 24 hours before the end of the
> current period, including the trial period. Manage or cancel in your
> device's App Store settings at any time.
> Privacy policy: https://dynamic-cat-925d7f.netlify.app/privacy.html
> Terms of use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

MiniMinds Plus (subscription) is built but intentionally switched OFF for
this release, see `PLUS_ENABLED` in `src/premium.js`. The paywall, parental
gate and lock badges all work; only the StoreKit call is stubbed.

To turn it on for v1.1:
1. App Store Connect → Agreements, Tax, and Banking → complete (required
   before any paid product can exist).
2. Create two auto-renewable subscriptions in one group: monthly $2.99 and
   yearly $19.99.
3. Replace the stubbed `subscribe()` / `restore()` in `src/premium.js` with
   real StoreKit (react-native-iap or RevenueCat), needs a dev build, it
   cannot run in Expo Go.
4. Sandbox-test a purchase and a restore on a real device.
5. Flip `PLUS_ENABLED` to `true`.
6. Note: adding an IAP SDK may change the App Privacy answers, plain
   StoreKit keeps "Data Not Collected" defensible, RevenueCat does not.


## App Review notes: *helps the reviewer, reduces rejections*
> MiniMinds is fully offline with no accounts, no login, and no data collection.
> By design there is no failure state or score, each activity simply ends when
> the task is completed (e.g. all crumbs swept). Nothing is gated or hidden.

## Copyright
`© 2026 Jonathan Munan`  *(adjust to your legal name/entity)*

---

## Screenshots: *captured and ready*
- **iPhone 6.9"** (1320×2868), `store/screenshots/`
  `00-welcome`, `01-home`, `02-sweep`, `03-fold`, `04-brush`, `05-sort`,
  `06-water`, `07-feed`, `08-dress`, `09-shoe`, `10-bed`
  Plus optional extras: `parent-gate`, `parent-settings`, `sleep-mode` -
  the screen-time shots are strong with parents, worth using one slot.
- **iPad 13"** (2064×2752), `store/screenshots-ipad/` (required because
  the app supports tablets).

Note: sweep / sort / water now contain more items than their current shots
show (rounds were lengthened), worth a quick retake before upload.
