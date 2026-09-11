# MiniMinds handoff

Everything a fresh session (on any machine) needs to continue. Kept short;
the detail lives in `docs/session-logs/`.

## Where things stand (30 Aug 2026)

- **App Store**: **v1.1 (build 12) APPROVED on 31 Aug 2026**, together with the
  subscription group and both subscriptions (submission
  `ea9b72b2-67b2-48e0-a179-33aa7ca3bc78`). Up to 24 h to appear after release. The earlier
  submission `c1ac82c0` shows "Removed"; its message thread (Apple's two
  rounds of questions and our replies) is still readable under App Review.
- **Branch**: all work is on `plus-subscriptions` (PR #1 open against main).
  Head at the time of writing: review-pass fixes + brand assets.
- **Build 12 is frozen with Apple.** Every commit after it (sounds, laundry
  colours, the review-pass fixes) ships in build 13. Build 13 as soon as the
  review resolves either way.
- **Bank compliance**: ID submitted, warning cleared, Apple verifying.
- **Momo's House**: designed and art-anchored, not started. See
  `docs/momos-house.md`, `assets/momo/`, `assets/art-src/`.

## Setting up on another Mac

See `docs/RUN-ON-A-NEW-MAC.md`. Nothing is shared from an existing machine;
you need your own Xcode for the simulator and read access to this repo.

## Facts that cost time to learn

- Prices: **US $2.99/month, $19.99/year.** Canada shows CA$3.99 / CA$24.99.
  The app reads prices from StoreKit, never hardcodes them. The App Store
  description states the US prices.
- Subscriptions need: availability set (all regions), a review screenshot
  (App Store Connect's uploader rejects programmatic uploads; attach by
  hand), review notes, then "Add for Review". The subscription *group* is a
  separate item that must also be added. First subscription must ride with
  an app version.
- To swap a build while a version is "Ready for Review": remove the version
  item from the submission, swap on the version page, re-add.
- `expo-audio` plugin defaults add background-audio mode and a microphone
  permission. Both are switched off in `app.json`; do not remove those options.
- `ios.requireFullScreen: true` keeps iPad portrait-only.
- Simulator work runs in Expo Go 57 from `~/.expo/ios-simulator-app-cache`
  against Metro on 8081. A dev-only Plus switch lives in the grown-ups panel
  (`__DEV__` only) because Expo Go has no StoreKit.
- Reviewer-facing routes: any room → gate → paywall; or stopwatch → gate →
  "View plan" (works even when already subscribed).
- Owner style rules: no em dashes anywhere; no TTS voice; keep everything
  calm and low-stimulation.

## Builds

```bash
EAS_SKIP_AUTO_FINGERPRINT=1 npx eas-cli build --platform ios --profile production --non-interactive --no-wait
npx eas-cli submit --platform ios --id <buildId> --non-interactive --no-wait
```
Build numbers auto-increment (remote version source). Poll with
`eas-cli build:view <id>` (status is lowercase "finished").

## Open suggestions (not done)

One free activity or an onboarding mention of Plus; VoiceOver labels; Sort
re-grab mid-spring; Brush spit cup following the finger; Sweep crumbs that
spawn under the dustpan. Device checks still owed: a wobbly pillow tap, two
fingers on the sweep floor, the bedtime bell with the ringer off.
