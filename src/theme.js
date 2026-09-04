/* ------------------------------------------------------------------
   MINI MINDS: theme

   Built on a pastel brand system: soft pastels dominate (~90%), hot
   orange is an accent only, ink-black text and 2px ink borders, sand
   as the page base. Type is Fredoka (rounded display) + Nunito (body):
   softer and bubblier than the brand's Anton/Poppins, because the app
   is for two-year-olds and their parents, not a salon window.

   Adapted for a toddler app: the pastels and chunky playful shapes
   carry over directly; the voice stays gentle rather than cheeky,
   because the reader here is a tired parent, not a stylist.
------------------------------------------------------------------- */

export const T = {
  /* --- core --- */
  bg: "#FAF7F0", // sand, page base
  card: "#FFFFFF", // white cards sit on sand, outlined in ink
  ink: "#141414", // text + 2px borders
  inkSoft: "#6B6B6B", // secondary text
  /* Eyes, mouths, whiskers. In the minimal language nothing is
     outlined, but a few strokes ARE the drawing rather than a border
     around it, and those keep a soft near-black rather than pure ink. */
  line: "#2E2A25",
  accent: "#FC6629", // hot orange: CTAs, prices, markers. SPARING.

  /* --- the four pastels --- */
  blue: "#D7E8F1",
  pink: "#F2D4C2",
  purple: "#E3D0E2",
  yellow: "#FFF4C7",

  /* Deeper pulls of each pastel, for fills that need contrast against
     their own pastel (water, plaque, shadows). Not brand-spec colours -
     derived, and used only inside illustrations. */
  blueDeep: "#9CC6DC",
  pinkDeep: "#DFA98A",
  purpleDeep: "#C0A5BE",
  yellowDeep: "#E8CE7A",

  /* --- neutrals for scenery --- */
  leaf: "#B5CFA4", // plants stay green: scenery colour, not brand pastel
  leafDeep: "#7FA477",
  wood: "#E0CBB4",
  woodDeep: "#C29B76",
  soil: "#8A6B4A",

  /* --- legacy aliases ---------------------------------------------
     The games and art were written against the old earthy palette.
     Mapping the old names onto the new brand colours keeps every
     existing screen working while shifting the whole app's look. */
  get sage() { return this.leaf; },
  get sageDeep() { return this.leafDeep; },
  get sky() { return this.blue; },
  get skyDeep() { return this.blueDeep; },
  get clay() { return this.pink; },
  get clayDeep() { return this.pinkDeep; },
  get butter() { return this.yellow; },
  get butterDeep() { return this.yellowDeep; },
  get blush() { return this.pink; },
  get blushDeep() { return this.pinkDeep; },
  get lav() { return this.purple; },
  get lavDeep() { return this.purpleDeep; },
};

/* --- type ---------------------------------------------------------
   Fredoka is the display face: round, chunky and friendly, set in
   sentence case (Anton's all-caps read as shouty on a toddler app).
   Nunito carries body copy; it has the same soft, open terminals. */
export const F = {
  display: "Fredoka-SemiBold",
  displayBold: "Fredoka-Bold",
  displaySoft: "Fredoka-Medium",
  body: "Nunito",
  bodyMedium: "Nunito-Medium",
  bodySemi: "Nunito-SemiBold",
  bodyBold: "Nunito-Bold",
};

/* Heading helper. Rounded faces have tall ascenders, so keep the
   generous line-height; letters get a touch of air rather than the
   tight tracking a condensed face wants. */
export const heading = (size) => ({
  fontFamily: F.display,
  fontSize: size,
  lineHeight: size * 1.26,
  letterSpacing: 0.2,
  color: T.ink,
});

/* The logo: bubblier still, heavier weight, a little more air. */
export const logoType = (size) => ({
  fontFamily: F.displayBold,
  fontSize: size,
  lineHeight: size * 1.2,
  letterSpacing: 0.6,
  color: T.ink,
});

/* The chunky 2px ink outline is the signature of the system. */
export const OUTLINE = { borderWidth: 2, borderColor: T.ink };
export const RADIUS = { card: 20, pill: 999, tile: 16 };
