# App Review Information: Notes

Reply to Apple's Guideline 2.1 request of 14 August 2026, and the standing
text for the App Review Information > Notes field.

---

**1. Screen recording**

Attached. Recorded on a physical iPhone (see item 2). It begins with the app
launching and shows the typical user flow: the home screen, opening the
grown-ups area through the parental gate, the MiniMinds Plus paywall with
both subscription options and the Terms of Use and Privacy Policy links,
completing a subscription purchase through the App Store sheet, and then
playing several activities (feeding the animals, sorting by colour, watering
the garden, making the bed).

The app has no account registration, login or account deletion flow, no
user-generated content, and requests no permissions or access to sensitive
data or device capabilities.

**2. Devices and operating systems tested**

- DEVICE_PRIMARY, iOS OS_PRIMARY. Primary test device and the device used
  for the attached recording.
- iPhone 15 Pro, iOS OS_TESTER. External tester via TestFlight.
- iPhone 17 Pro Max simulator, iOS 26.5.
- iPad Pro 13-inch (M5) simulator, iPadOS 26.5.

**3. Functions and target audience**

MiniMinds is a practical-life activity app for children aged 2 to 5. Each of
its nine activities is one everyday task a toddler watches adults do: sweeping
crumbs, folding laundry, brushing teeth, sorting by colour, watering plants,
feeding animals, getting dressed, tying a shoe and making a bed. The child
carries the task out with direct touch gestures such as dragging, rubbing and
tapping. No reading is required.

The problem it addresses: apps for this age group typically hold attention
with reward loops, streaks and escalating difficulty. MiniMinds has no score,
no levels, no fail state and no reward loop. Activities simply replenish, so a
session ends when the caregiver decides rather than when the app decides. A
caregiver-set daily limit of 15 to 90 minutes sits behind a parental gate and
closes the session with a calm sleep screen.

Its value is unhurried practice of fine-motor control and sequencing, with
screen-time control that belongs to the parent.

**4. Setting up and accessing the main features**

No account, login, credentials or sample files are required, and there is
nothing to set up.

- A short onboarding appears on first launch. Tap through it.
- The home screen is a cutaway house. Tapping a room opens a card for each
  activity that belongs to that room.
- All nine activities are part of MiniMinds Plus. Tapping any of them opens
  the parental gate (read the number word aloud, tap the matching numeral),
  and then the paywall.
- The paywall is also reachable at any time, including for an existing
  subscriber: tap the timer button at the top left of the home screen, pass
  the parental gate, then tap "View plan" in the MiniMinds Plus section.
- The screen-time controls sit in that same panel.

**5. External services, tools and platforms**

None. The app makes no network requests of any kind. It contains no
analytics, advertising, tracking, authentication or third-party content
services, and works fully offline.

The only external system it uses is Apple's own StoreKit, for the
auto-renewable subscription. All state (activity progress and screen-time
settings) is stored locally on the device and never leaves it.

**6. Regional differences**

None. The app behaves identically in every region and is available in English
only. The single regional variation is subscription price and currency, which
the App Store determines; the app displays whatever price StoreKit returns for
the user's storefront.

**7. Regulated industry and third-party material**

Not applicable. The app does not operate in a regulated industry and includes
no protected third-party material. Its artwork, audio and text are original.
