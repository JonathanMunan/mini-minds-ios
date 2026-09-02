# Picking MiniMinds up from a cloud-hosted assistant

Paste the block below as the first message to the new assistant, then answer
its questions. Everything it needs is in this repo; nothing lives only on the
old laptop any more.

---

You are taking over an iOS app called MiniMinds (Expo SDK 57 / React Native,
Kids Category, auto-renewable subscription "MiniMinds Plus" via expo-iap).
Repo: github.com/JonathanMunan/mini-minds-ios, branch `plus-subscriptions`.

Read, in this order:
1. `docs/HANDOFF.md` (current state, facts that cost time, build commands)
2. `docs/PROJECT-NOTES.md` (every gotcha and decision, newest first)
3. `docs/momos-house.md` (the next product: Momo's House, a second app)
4. `docs/session-logs/2026-08-miniminds-launch-session.md` only if you need
   the story behind a decision (it is long)

Ground rules from the owner: no em dashes anywhere (code, copy, docs, replies);
no text-to-speech voices; the app stays calm and low-stimulation; MiniMinds and
the owner's other projects never share files or commits.

Current state: v1.1 (build 12) is approved on the App Store. Everything committed
after build 12 belongs in v1.2 (build 13) and includes two real bug fixes users
will hit (a Wash Day soft-lock and a screen-time day boundary bug), so v1.2
should ship soon.

What you cannot do from the cloud, so ask the owner:
- run the iOS Simulator (all in-app verification was done there)
- log into App Store Connect or Apple (the owner logs in and drives, or you
  guide them click by click)
- run `eas build` unless the owner gives you an Expo access token
  (`EXPO_TOKEN`) for their account `jonathanmunan`

First, confirm you can see the repo and the three docs, then propose the v1.2
plan.

---
