# Mini Minds — iOS App (Expo / React Native)

This folder contains `App.js` — the complete Mini Minds app, ready to drop into a
fresh Expo project. Expo lets you run the app on your actual iPhone in about 10
minutes, with no Mac and no Apple Developer account needed for testing.

## Part 1 — See it on your iPhone (free, ~10 min)

1. **Install Node.js** on your computer: download the LTS version from
   https://nodejs.org and run the installer.

2. **Create the project.** Open Terminal (Mac) or PowerShell (Windows) and run:

   ```
   npx create-expo-app@latest MiniMinds --template blank
   cd MiniMinds
   ```

3. **Replace the App file.** Delete the `App.js` that was generated and copy
   this folder's `App.js` into the project in its place.
   (If the template created an `app/` folder instead of an `App.js`, choose the
   "blank" template as shown above — it uses a single App.js.)

4. **Start it:**

   ```
   npx expo start
   ```

   A QR code appears in the terminal.

5. **On your iPhone**, install the free **Expo Go** app from the App Store,
   then scan the QR code with the iPhone camera. Mini Minds opens on your
   phone. Edits to App.js reload live.

## Part 2 — Hand it to test families (free)

- Run `npx expo start --tunnel` and anyone with Expo Go can open it from
  anywhere via the link — good for sending to friends with kids for feedback
  before spending any money.

## Part 3 — Real App Store release (when you're ready)

1. **Apple Developer Program** — US$99/year: https://developer.apple.com/programs/
2. **Expo Application Services (EAS)** builds the iOS binary in the cloud
   (no Mac required):

   ```
   npm install -g eas-cli
   eas login
   eas build --platform ios
   eas submit --platform ios
   ```

3. Before submitting, you'll need:
   - App icon + splash screen (set in `app.json`)
   - App Store screenshots and description
   - A privacy policy URL (required for the Kids Category)
   - **Kids Category compliance**: no third-party ads, no external links
     without a parental gate, minimal data collection (COPPA)
   - For the $/month subscription: Apple **In-App Purchase** via StoreKit —
     the `react-native-purchases` (RevenueCat) library is the easiest way and
     handles both the monthly and yearly plans. Apple takes 15% of
     subscription revenue for small developers (<$1M/year).

## What's in this build

- Home screen with four games: Sweep the mess, Pour the water, Fold the
  towel, Brush your teeth
- Calm design system: muted natural palette, big touch targets, no timers,
  no points, no failure states
- Completion = a quiet "all clean" moment and a small flower on the home
  screen — deliberately the entire reward system

## Suggested next steps

1. Test with real 2–5 year olds via Expo Go and watch what they do
2. Add games: make the bed, get dressed, letter tracing, pack the backpack
3. Replace emoji placeholders with commissioned illustrations
4. Add gentle sound design (expo-av)
5. Add the subscription paywall with a parental gate
