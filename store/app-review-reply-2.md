# Reply 2: answers to the 28 August review

## Guideline 2.1 (Guideline 1.3 questions)

**Does the app include third-party analytics?**
No. The app contains no analytics of any kind, first-party or third-party.
No usage, event or diagnostic data is gathered.

**Does the app include third-party advertising?**
No. There is no advertising in the app, and no ad network SDK is linked.

**Will the data be shared with any third parties?**
No. No data is shared with anyone, because none is collected or
transmitted. The app makes no network requests at all and functions
entirely offline. There is no server, no account system and no
analytics or advertising endpoint.

**Is the app collecting any user or device data for purposes beyond
third-party analytics or advertising?**
No. The only information the app writes is stored locally on the device
and never leaves it:
- which activities the child has completed, to show a small flower on
  the activity card
- the grown-up's chosen daily screen-time limit and today's elapsed time
- a cached flag recording whether the MiniMinds Plus subscription is
  active, so the app keeps working offline between StoreKit checks

All three are held in on-device storage. No identifiers are generated,
read or transmitted, which is why the app's privacy label is Data Not
Collected. The only network activity attributable to the app at all is
Apple's own StoreKit handling the subscription.

## Guideline 2.5.4 (background audio)

Fixed in build 12. The audio entry in UIBackgroundModes was added
automatically by a default in the expo-audio library's build
configuration, not deliberately. The app has no background audio
feature; it plays only short interface sounds while in the foreground.

Build 12 removes the audio value from UIBackgroundModes entirely. It
also removes the microphone permission that the same default had added,
which the app never used and which does not belong in a Kids Category
app.

## Guideline 2.1(b) (locating the In-App Purchases)

The two screenshots attached to your message show version 1.0.0 of the
app, which can be identified by its uppercase logo and its scrolling
list of activity cards. In that version the subscription was
intentionally disabled and every activity was free, so there were
correctly no purchases to find.

Please review build 12, which has a different home screen: an
illustrated cutaway house. In build 12 every activity requires
MiniMinds Plus. To reach the purchase:

1. Launch the app. The home screen is the cutaway house.
2. Tap any room, then any activity card. A parental gate appears,
   followed by the paywall.
3. The parental gate shows a number word, for example "four", beside
   four numerals. Tap the numeral matching the word. This gate is
   required by the Kids Category and protects both the purchase and the
   screen-time settings.
4. The paywall lists Monthly and Yearly with their duration and price,
   with links to the Terms of Use and the privacy policy. "Start Plus"
   begins the purchase.

There is also a route that works even when the Apple Account signed in
on the device already holds an active subscription: tap the stopwatch
button at the top left of the home screen, pass the same parental gate,
then tap "View plan" in the MiniMinds Plus section. This does not
require an activity to be locked, so the paywall is always reachable
during review.

No storefront or device restrictions are applied to the purchases.

## Guideline 2.1(b) (In-App Purchase products not submitted)

Understood, and this was our oversight. Both subscriptions have now
been submitted for review together with build 12:

- MiniMinds Plus Monthly, com.jonathanmunan.miniminds.plus.monthly
- MiniMinds Plus Yearly, com.jonathanmunan.miniminds.plus.yearly

Each now carries an App Review screenshot and review notes. The Paid
Apps Agreement is active on the account.

The prices shown in the app are read from StoreKit at runtime rather
than hardcoded, so each customer sees their own storefront's price. The
United States prices, which the English (U.S.) description states, are
$2.99 per month and $19.99 per year.
