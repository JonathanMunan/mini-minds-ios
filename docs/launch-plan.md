# MiniMinds launch plan

From 3 September 2026, the day the app went live. This is the plan for the
first sale, the first hundred downloads, and the channels beyond Instagram,
written for one person with an evening a week. The Instagram calendar, all
six captions and both ad creatives are in `docs/instagram-launch.md` and
`docs/instagram/`; this page says which of them to use first and what else
to do.

- **Live:** v1.1 (build 12). MiniMinds Plus at US $2.99 a month or $19.99 a year.
  From v1.2: US $6.99 a month or $39.99 a year, each with a 7-day free trial.
- **The funnel:** listing → download → any room → grown-up gate → paywall → Plus.
- **First sale target:** one paying stranger inside 14 days, not a friend.

## What has to be true for a stranger to pay

Every activity is behind Plus, so a parent who downloads the app sees the
house, taps a room, and meets the gate and the paywall inside a minute. That
is a clean path, but it means the sale rests on three things: the App Store
page has to convince them to download, the paywall has to feel fair, and
something has to bring them to the page in the first place. The plan works
those three in order, cheapest first.

### The one product change worth making this week

**Add a free trial to the yearly plan** (App Store Connect, the
subscription's Introductory Offers: 7 days free, all territories). Right now
a parent has to pay before their child touches a single activity. A trial
turns "is this worth it?" into "let's see", and for a calm, no-tricks app the
trial is also the proof. It ships without a new build: Apple applies the
offer at purchase for eligible accounts. The paywall should say "7 days free,
then the yearly price" once the offer exists, which is a small change to read
the introductory offer from StoreKit; it belongs in v1.2 with the two bug
fixes.

## Fourteen days to the first sale

1. **Today. Fix the page.** In App Store Connect confirm the listing shows
   the nine activities and the privacy label "Data Not Collected". Create an
   Apple campaign link for Instagram and one for "friends" (App Analytics,
   Campaigns), so you know later where each download came from. Nominate the
   app for featuring (the Featuring Nominations page in App Store Connect):
   Made for Kids, launched this week, no ads, no data. Apple editors read
   those, and Kids is a category they curate by hand.
2. **Today. Post 1 and the four stories**, with the "friends" campaign link
   in the bio. Message twenty parents you know personally, one at a time,
   not a broadcast: "It's out. If you try it with your kid, tell me the first
   thing they did." You want their honest first reactions more than their
   money.
3. **Day 1 to 3. Ratings.** Ask the three or four of those parents whose
   child actually played to leave a rating, and only them. A new Kids app
   with five honest ratings converts far better than one with none. Never
   ask inside the app; the Kids category rules and the calm are both against
   it.
4. **Day 2 and 4. Posts 2 and 3** on schedule. Reply to every comment within
   a day.
5. **Day 5. Offer codes for reviewers.** In App Store Connect create a
   one-time-use offer code batch for the yearly plan (Subscriptions, Offer
   Codes: 25 codes, free for one year). Send one each to five people who
   review kids' apps or run Montessori-at-home accounts, with two sentences
   and no ask beyond "have a look". A free year costs you nothing and a
   single honest mention from one of them is worth more than the first month
   of ads.
6. **Day 7. Start the ad** (below) at $5 a day, and post 4. From here the
   strangers arrive. Check App Analytics daily for page views, downloads and
   the conversion rate from page to download; that last number tells you
   whether the listing is working.
7. **Day 10 and 14. Posts 5 and 6.** Read Sales and Trends for the first
   subscription. It usually shows within a day of the purchase. When it
   lands, that parent is the first person to interview: ask what nearly
   stopped them.

If there is no sale by Day 14 but downloads are arriving, the paywall is the
suspect, not the marketing: that is when the free trial matters most. If
there are no downloads either, the page is the suspect: try a different
first screenshot (the house, then the bell).

## The ad to run

Run **Ad A** first, on its own, for seven days. It sells the thing every
parent already wants, relief, and it puts the whole product on screen. Ad B
(the bell) is the second test once A has a baseline; running both on day one
splits $10 a day into two answers you cannot trust.

| | Ad A · Instagram feed · 1080×1350 |
|---|---|
| Creative | `docs/instagram/ad-a-feed.png`: the home-screen house in a phone, three chips (No ads · No data collected · No losing), an orange "Get MiniMinds" button. |
| Objective | **Traffic**, to the Instagram campaign link. Not App promotion: that objective needs the Meta SDK in the app, which would end the "Data Not Collected" label. |
| Primary text | Calm real-life games for ages 2 to 5. No ads, no points, no losing, and no data collected. Hand over the tablet without the knot in your stomach. |
| Headline | MiniMinds: Toddler Skills |
| Description | Free to download. One subscription unlocks everything. |
| Button | Download |
| Placement | Instagram feed only; Advantage+ placements off. |
| Audience | Parents, 25 to 45, Canada and the United States. Interests: Montessori, toddler activities, parenting. No lookalikes yet. |
| Budget | $5 a day for 7 days. Then, if cost per link click is under $0.60, keep it running and add Ad B at $5 a day for its own 7-day test. |
| Stop if | Cost per link click is above $1.00 after 4 days. Change the audience before touching the creative. |

## The first six posts

Ready to post from `docs/instagram/`; full captions and hashtags are in
`docs/instagram-launch.md`. Post 1 needs Apple's official App Store badge in
place of the black pill before it goes out.

| Day | Post | What it says | File |
|---|---|---|---|
| 0 | Now on the App Store | The house, the wordmark, "nine calm, real-life activities for little hands". Free to download, link in bio. | post-1-app-store.png |
| 2 | What we left out | No ads. No points, stars or streaks. No losing, ever. "We built the opposite." | post-2-what-we-left-out.png |
| 4 | Nine things to do | The nine activities as tiles, named exactly as in the app. Ends on "which one would yours pick first?" | post-3-nine-things.png |
| 7 | The bell | The screen-time bell and the starry sleep screen. "No alarms, no countdown, no tears." | post-4-the-bell.png |
| 10 | Meet Momo | The mouse who never says a word. "He is very small right now. He has plans." | post-5-meet-momo.png |
| 14 | Stays on the screen | No accounts, no analytics, no ads, no outside links, fully offline. The privacy label as the whole list. | post-6-stays-on-screen.png |

## Other ways to sell it

Ranked by how much one evening buys you. The first three cost nothing and
reach parents who are already looking.

### 1 · The App Store itself

- **Featuring nomination** (above). Resubmit it with each version; v1.2 is a
  second chance.
- **Keywords.** The current set is good. After two weeks, App Analytics shows
  which search terms brought page views; move the winners into the subtitle
  if they are not there already.
- **Screenshot order.** House first, bell second, then activities. The first
  two decide the download; test swapping them in a month using product page
  optimization in App Store Connect.
- **Ratings.** Ask real users in person or by message, never in the app.
  Reply to every review in App Store Connect; replies are public and parents
  read them.

### 2 · Kids' app reviewers and directories

They exist to find exactly this app and they are starved of calm, ad-free
submissions. Send each a two-line note, the App Store link, and an offer
code for a free year.

- Common Sense Media (app reviews; a "no ads, no data" app is the kind they
  rate well).
- Educational App Store, Best Apps for Kids, Smart Apps for Kids, The iMums,
  Kids App Tips. Some charge for expedited review; do not pay.
- Newsletters for parents of toddlers (Lucie's List, Fatherly, local
  parenting newsletters in Calgary). Pitch the screen-time bell, not the app.

### 3 · Communities where parents already ask "what app?"

- **Facebook groups**: Montessori at Home, gentle parenting, Calgary parent
  groups. Answer the "any calm apps for a 3 year old?" question when it comes
  up. Most groups allow makers to answer a question but ban cold posts; read
  the rules once.
- **Reddit**: r/Montessori, r/toddlers, r/ScreenFreeKids for answering;
  r/SideProject and r/iOSProgramming for an "I built this" post, where
  self-promotion is welcome and the story (one parent, Expo, Apple review
  twice) is the content.
- **Product Hunt**: one launch day, best on a Tuesday. It brings tech
  parents, not toddlers' parents, but it produces a page that ranks in
  Google for years.

### 4 · The people parents trust: educators and therapists

A preschool teacher or occupational therapist who likes the app will
recommend it to dozens of families a year, and keep doing it. They also want
practical-life activities and hate ads.

- Ten daycares and Montessori preschools in Calgary: a short email to the
  director with an offer code for the staff iPad. Ask nothing in return.
- Pediatric OTs and speech-language pathologists on Instagram and LinkedIn:
  the sorting, shoe-tying and buttoning activities are the hook. Describe
  what the activities are, never what they treat.
- The public library's early-years programs sometimes list apps; ask the
  children's librarian.

### 5 · Short video, with the app's own sound

Fifteen seconds of a toddler's hand sweeping crumbs into the dustpan, no
music, no voice, works on TikTok and YouTube Shorts as well as Instagram
Reels, and it is the cheapest content you have: record it once from build
13. Post the same clip to all three. Silent, calm gameplay stands out on
feeds built for noise, and a clip needs no design work at all.

### 6 · Micro-influencers, paid in years not dollars

Parents with 2,000 to 20,000 followers in the Montessori and
gentle-parenting space. Offer a free year (an offer code) and ask for
nothing; the ones who post will post because they used it. Five a week,
tracked in a spreadsheet, for a month. A paid post is not worth it until a
subscription is worth more than the post.

### 7 · Press, only with a story

Local press likes "Calgary parent builds an app with no ads and no data for
their own toddler", especially with the Apple review saga. One pitch to CBC
Calgary and the Calgary Herald's tech or family desk, one to indie-app
newsletters (Indie Hackers, The Sample). Attach the house image and the
privacy label screenshot. Press moves the needle once; do it after the page
and the ratings are ready to receive people.

## Pricing levers you already have

| Lever | Where | Use it for |
|---|---|---|
| Free trial | Subscription → Introductory Offers | The main conversion lever. 7 days on yearly; leave monthly without one so yearly stays the obvious choice. |
| Offer codes | Subscription → Offer Codes | Reviewers, educators, influencers, giveaways. One-time-use, trackable, free to you. |
| Promotional offers | Subscription → Promotional Offers | Win back lapsed subscribers later; not now. |
| One free activity | v1.2, code change | The open suggestion in the handoff. Lets a child touch the app before the parent decides. Do it if the trial alone does not move conversion. |
| Yearly as the default | Paywall, already built | The "best" badge is on yearly. Keep it; at $39.99 the first sale is worth almost six monthly ones. |

## What to read, and when to stop spending

- **Weekly, App Analytics:** impressions, product page views, downloads, and
  the page-to-download conversion rate, split by campaign link. Under 20%
  page-to-download means the page; over 30% means the traffic is the
  bottleneck.
- **Weekly, Sales and Trends:** new subscriptions and trials started. The
  first ten paying subscribers are the whole first month's goal.
- **Ads:** stop the moment a subscription costs more in ad spend than a
  year of Plus pays after Apple's 15%, which is about $34 at the v1.2 price. Until there are
  subscriptions to count, judge by cost per link click only.
- **Everything else:** keep the free channels going indefinitely; they
  compound and cost only evenings.

## This week, in order

1. Campaign links and the featuring nomination in App Store Connect.
2. Add the 7-day trial to the yearly plan.
3. Swap Apple's badge into post 1, set the bio and link, post 1 plus the
   four stories.
4. Message twenty parents, one at a time.
5. Create 25 offer codes and send the first five.
6. Post 2 on Day 2, post 3 on Day 4, then start Ad A on Day 7.

Placeholders still to fill from the Instagram plan: `[@handle]`,
`[APP STORE LINK]`, `[city]`.
