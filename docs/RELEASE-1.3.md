# MiniMinds 1.3 release review

> **Why this says 1.3, not 1.2.** This document was drafted as the 1.2
> release, from a cloud session that could not see App Store Connect.
> 1.2 (build 13) had in fact already been built on 3 September, from a
> commit that predates the art rebuild, and it was approved and went live.
> So everything below ships as **1.3, build 14**. The contents are
> unchanged; only the numbers were wrong.

Everything that ships in v1.3 (build 14), what has been verified, what has
not, and the exact order of steps to get it to the App Store. Written for
the owner's pre-submission review.

## What v1.3 contains

Every commit after build 12 (`9444c01`, 28 Aug). Grouped by what a parent
or child would notice.

### 1. Free trial and new prices

- **7-day free trial** on both plans, read live from StoreKit. The paywall
  only shows a trial that App Store Connect actually offers, and only to an
  Apple Account still eligible for one (`isEligibleForIntroOfferIOS` on the
  subscription group; if that check fails the offer is kept, since Apple's
  own payment sheet states the final terms).
- **Paywall copy changes:** each plan row now leads with "7 days free" in
  the accent colour with "then $X per month/year" beneath it; the button
  reads "Start free trial"; the fine print states "7 days free, then $X per
  year. Auto-renews until cancelled. Cancel anytime, including during the
  trial." All of this is what Guideline 3.1.2 asks for.
- **Prices move to US $6.99 monthly and $39.99 yearly.** Nothing in code:
  the app has never hardcoded a price. They are set in App Store Connect
  (steps below). `store/listing.md` carries the new subscription-terms block
  for the description.
- Without a trial configured (or for an ineligible account) the paywall
  renders exactly as it did in 1.1, price on the right, "Start Plus".

### 2. Bugs a family hits (the review pass, 30 Aug to 2 Sep)

- **Wash Day soft-lock:** the dress dealt first after the wash could get
  stuck. Routed by fold count now.
- **Screen-time day boundary:** the daily limit keyed on the UTC date, so
  it reset at 5pm or 6pm in Calgary. Local date now.
- **Parent gate:** needs two correct taps in a row, 1.1 s lockout after a
  miss, taps ignored during the shake.
- **Sort:** basket hit-zone was offset by half a basket; drops land where
  they look like they land.
- **Brush:** stage advance is one-shot, so "complete" no longer fires
  repeatedly.
- **Make the bed:** blanket must be grabbed near the hem; creases snap
  clean below 0.3; pillow only pressable in the pillow phase.
- **Gestures (`useStagePan`):** no longer steals child presses; follows the
  first finger only.
- **Entitlement:** an empty StoreKit answer only downgrades on the second
  consecutive miss, so a network blip no longer locks a paying family out.
  Restore syncs with the App Store first. Purchase promise is the primary
  success signal with a 90 s backstop.
- **Paywall:** "Plus is active" state with Manage subscription when opened
  as a subscriber; auto-closes when Plus becomes active; plain-language
  outcome notes for cancel, deferred, offline and failure.
- Momo does not cheer on merely entering a game; lock-screen loop stops on
  unmount; mute persists; audio plays in silent mode and mixes with others.
- Water: growth judged at the spout, not the can body. Dress: buttons align
  with their holes; cycle timers cleared on unmount.
- `ios.requireFullScreen: true`, so iPad stays portrait.

### 3. Sound

Ten short WAVs (bell, complete, drop, pop, sparkle, squeak, swish, washer,
water, zip). No voice, per the standing rule. Mute toggle on the home
screen, persisted.

### 4. Art: the minimal rebuild (3 Sep)

The whole app moved from the outlined pastel look to a flat, outline-free
"minimal" language (`src/minimal.js`, `src/artMin.js`). Every scene was
stripped of its room backdrop (`src/scenes.js` deleted), and every prop was
either restyled or redrawn: Sort, the bed, the coat, the bathroom, the
garden, the kitchen, the laundry, Momo in-game, the shoe, the watering can,
the dustpan, the vacuum. The grown-up screens (gate, settings, paywall,
onboarding, sleep screen) followed. Every emoji in rendered code is gone.
The painted Momo and house remain on the home screen.

**This is the biggest visual change since the brand rebuild in August, and
it is the part of this release that most needs eyes on a device.**

### 5. Teeth routine: four beats

Went from seven stages to two and back to four: paste, brush, rinse, swish.
Flossing, the tap, filling the cup and the separate spit are gone. Fewer,
wider teeth per friend. One real bug fixed in the release handler (stale
`stageRef` after a quick dab-and-lift).

### 6. Wash Day colours

Whites and colours sort at a glance: stronger, unambiguous garment colours.

## What has been verified, and by whom

| Check | Result | Where |
|---|---|---|
| Full iOS Metro bundle builds with the trial changes | **Pass**, 2 MB Hermes bundle, no errors | This session, `expo export --platform ios` |
| Every relative import in `src/` resolves after the `scenes.js` deletion | **Pass** | This session, static check |
| Teeth routine, two friends end to end | Pass | Owner's local session, simulator (commit `95bacef`) |
| Shoe threading after the geometry change | Pass | Owner's local session, simulator (`71a4f5a`) |
| Review-pass fixes in the simulator | Pass at the time | Owner's local session, 30 Aug |
| Paywall with a live introductory offer | **Not verified.** Needs a device (or sandbox tester) with the offer configured in App Store Connect | Nobody yet |
| Trial eligibility check on a device that has used a trial | **Not verified** | Nobody yet |
| The minimal art on a physical iPhone and iPad | **Not verified** since the rebuild | Nobody yet |
| Any activity on real hardware since 3 Sep | **Not verified** | Nobody yet |

The simulator cannot run StoreKit, and this cloud session cannot run the
simulator at all. The three "not verified" rows are the release risk.

## Your review, in order

Do this on a real iPhone with a TestFlight build 14, not in Expo Go, so
StoreKit and the offer are real. Sandbox Apple Account, so the trial can be
started without paying.

1. **Home screen.** The painted house and Momo still render; all nine rooms
   tap through to the gate. Mute toggle works and survives a relaunch.
2. **Grown-up gate.** Wrong tap shakes and re-rolls; taps during the shake
   are ignored; two right in a row opens.
3. **Paywall, not yet subscribed.** Both rows show "7 days free" on the
   right and "then $6.99 per month" / "then $39.99 per year, save NN%"
   beneath. Button says "Start free trial". Fine print states the trial
   and the price. Terms of Use and Privacy links open. If the rows show a
   plain price instead, the offer is not configured in App Store Connect
   yet, or the sandbox account has already used one.
4. **Start the trial.** Apple's sheet shows "7 days free, then $X". Confirm.
   The paywall closes on its own, every room unlocks, Settings says
   "Active" and "View plan" opens the "Plus is active" state with Manage
   subscription.
5. **Restore.** Delete and reinstall, tap a room, Restore purchases:
   unlocks without a sheet.
6. **Every activity once, on the phone.** You are looking at the minimal
   art for the first time on glass. Specifically: the shoe reads as a shoe,
   the watering can as a can, the vacuum as a vacuum; the whites in Wash Day
   have an edge on sand; Bunny's ears do not run into the prompt; nothing
   is the pale-on-pale trap the project notes warn about three times.
7. **Teeth, two friends.** Paste, brush, rinse, swish. Quick dab-and-lift
   leaves the paste on the brush.
8. **Screen time.** Set 15 minutes, let it ring; the bell plays with the
   ringer switch off; the sleep screen appears; "Grown-up? Tap here" opens
   the gate from the sleep screen. Then check the limit resets at midnight
   local, not at 6pm.
9. **iPad.** Portrait only, nothing marooned in the corners.
10. **Two fingers on the sweep floor** and a wobbly pillow tap: the two
    device checks the handoff says are still owed.

Anything wrong in 6 is a code fix before submission. Anything wrong in 3 or
4 is almost certainly App Store Connect configuration, not code.

## App Store Connect, in order

> **Done on 20 September, from the Mac:** the price changes (Sep 22,
> existing subscribers preserved), both 7-day free trials (live), the
> 1.3 version record, the description, promo text and What's New, both
> screenshot sets, and build 14 attached. What remains is the on-device
> review and Add for Review, which is Jonathan's call.

**Screenshot uploads, and the trap in them.** Upload from *View All Sizes
in Media Manager*, not the version page. Deleting a size's set collapses
that panel and makes the next size down its own upload target, so the
first file input on the page is then the wrong one: check which panel
the input sits in before uploading (a 1320x2868 file sent to the 6.5"
panel is rejected for size). Upload one file at a time to keep the order.
A red "dimensions are wrong" banner left over from a mis-sent file is
stale once the panel is back to "Using 6.9" Display"; a reload clears it.

Only you can do these. The order matters because the trial and the prices
have to exist before Apple reviews the build that displays them.

1. **Prices.** Subscriptions → MiniMinds Plus (Monthly) → Subscription
   Prices → Plan a price change → $6.99 US, let Apple equalise the rest,
   effective now. Same for Yearly at $39.99. You have few or no existing
   subscribers, so the price-increase consent flow is a formality; new
   subscribers see the new price at once.
2. **Trial.** Each subscription → Subscription Prices → Introductory Offers
   → Create: type **Free**, duration **1 week**, all countries, no end date.
   Save. Apple applies it at purchase for eligible accounts; nothing in the
   build changes.
3. **Build 14.** From the Mac:
   `EAS_SKIP_AUTO_FINGERPRINT=1 npx eas-cli build --platform ios --profile production --non-interactive --no-wait`
   then `npx eas-cli submit --platform ios --id <buildId>`. Build numbers
   auto-increment. Version is 1.3.0 in `app.json`.
4. **TestFlight.** Install build 14 on your phone, run the review above with
   a sandbox account.
5. **Version 1.3 record.** App Store → + Version → 1.3. Attach build 14.
   Paste the What's New from `store/listing.md`. **Replace the
   subscription-terms block at the end of the description** with the new
   one in `store/listing.md` (old prices in the description are a rejection
   reason). Promotional text: mention the free trial; it is the strongest
   line you have and it needs no review.
6. **Screenshots: a decision.** The current set is from 26 Aug, before the
   minimal rebuild. Apple does not require new ones, and "screenshots can
   carry over" is in the handoff. But a parent who downloads sees an app
   that does not match the pictures. Retake the ten iPhone and ten iPad
   shots from build 14. Do not ship the old set: every screenshot is from
   before the art rebuild, and a listing that shows an app that no longer
   exists is the kind of mismatch App Review flags.
7. **Submit.** Add for Review. Subscription items only need re-adding if
   App Store Connect flags them as changed.
8. **After approval:** the featuring nomination again, the Instagram post
   about the trial, and the ad copy changes to "7 days free".

## Not in this release

- One free activity (the handoff's open suggestion). The trial covers the
  same need for now; revisit if trial-to-paid conversion is weak.
- VoiceOver labels. Sort re-grab mid-spring. Brush spit cup following the
  finger. Sweep crumbs spawning under the dustpan.
- Momo's House.
