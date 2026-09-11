# Running MiniMinds on a new Mac

For anyone (or any Claude) picking this up on a machine that has not run it
before. Written for Michele, but it is the general recipe.

The short version: **there is nothing to share from Jonathan's Mac.** The iOS
Simulator only runs on the Mac it is installed on, and this is an Expo
managed-workflow project, so there is no Xcode project in the repo either.
You need your own Mac with Xcode on it, and read access to the repo. That is
the whole list.

## What you need

- A Mac. Apple Silicon or Intel both work.
- **Xcode** from the Mac App Store. Free, large (~12 GB), takes a while.
  It is only here to provide the simulator; you will not open the project in it.
- **Node** (LTS). `brew install node` if you have Homebrew, else nodejs.org.
- **Git access** to `github.com/JonathanMunan/mini-minds-ios`. It is private,
  so Jonathan has to add you as a collaborator first.

You do **not** need: an Expo/EAS account, Apple Developer access, or any
certificates. Those are only for building the store binary.

## One-time setup

1. Install Xcode, open it once, accept the licence, and let it finish
   installing components. Then in **Xcode → Settings → Components** (older
   versions: Platforms) download an **iOS** simulator runtime. Quit Xcode.
2. Point the command-line tools at it (usually already done, harmless to repeat):
   ```
   sudo xcode-select -s /Applications/Xcode.app
   ```
3. Clone and install:
   ```
   git clone https://github.com/JonathanMunan/mini-minds-ios.git
   cd mini-minds-ios
   npm install
   ```

## Running it

```
npx expo start
```

Then press **`i`**. Expo boots a simulator, installs Expo Go into it on the
first run, and opens the app. That is it. Fast refresh is on: edit a file and
the simulator updates.

If you already have a simulator booted and Expo Go installed, the equivalent by
hand is:

```
xcrun simctl launch booted host.exp.Exponent
xcrun simctl openurl booted "exp://localhost:8081"
```

(`localhost` always works because the simulator runs on the same machine.
If Expo prints a LAN IP and a phone cannot reach it, that is a different
problem and does not affect the simulator.)

## Letting Claude drive the simulator

If you run Claude Code inside the **Claude desktop app (Code tab)**, it has an
iOS Simulator tool: `attach` opens a live panel, and it can tap, drag,
screenshot and type. It needs a **booted** simulator, so start Expo and press
`i` first, then attach.

If you use the plain `claude` CLI instead, there is no panel, but everything
still works through the shell:

```
xcrun simctl list devices booted          # find the UDID
xcrun simctl io <UDID> screenshot out.png # look at the screen
```

## Things that will bite you (all learned the hard way)

- **Port 8081.** Metro must own it. If Expo says it is in use:
  `pkill -f "expo start"` and start again.
- **After changing dependencies** (anything in package.json), start with
  `npx expo start --clear` or you will get stale-module errors.
- **Expo Go has no StoreKit**, so the paywall cannot complete a purchase in
  the simulator. There is a dev-only switch in the grown-ups panel
  (timer button top-left → answer the gate → "[dev] MiniMinds Plus: tap to
  turn on"). It only appears in `__DEV__`.
- **The grown-up gate** asks for a number as a word ("eleven") and needs two
  correct answers in a row.
- **The simulator tool drops its connection** every so often (it says the
  simulator "likely rebooted" or `machPortNotConnected`). `detach`, then
  `attach` again. If the simulator has actually shut down,
  `xcrun simctl boot <UDID>` and relaunch Expo Go. The `simctl io ...
  screenshot` fallback always works.
- **Fast refresh keeps game state.** If you edit a game's starting state
  (e.g. which level it opens on) you will not see it until you leave the
  game and re-enter it.
- **Everything is on `main`.** Do not look for a feature branch.

## What is where

- `src/games/*.js` — one file per activity.
- `src/minimal.js` — the visual language (palette, prompt, back chevron, bin,
  the two shadows). Read this before drawing anything.
- `src/artMin.js` — flat character art (Momo, the teddy, the garments, toys).
- `src/art/index.js` — the older shared illustration set, now also flat.
- `src/screens/` — home, paywall, parent settings, onboarding.
- `docs/HANDOFF.md` — project state, build recipe, open suggestions.
- `docs/PROJECT-NOTES.md` — the longer history.

## Do not

- Do not try to share or screen-mirror a simulator between two Macs. It does
  not work and there is no need.
- Do not commit an `ios/` or `android/` folder. If you ever run
  `expo prebuild` to inspect something, `rm -rf ios android` afterwards.
