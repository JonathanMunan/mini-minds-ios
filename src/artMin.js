/* ------------------------------------------------------------------
   MINI MINDS: flat art

   The same cast as `art.js`, redrawn with no outlines and at most two
   tones each. Every piece is built in a 100x100 box so they can be
   swapped for one another at any size without re-tuning a layout.

   The rule while drawing these: if a detail can be removed and the
   thing is still recognisable to a two-year-old, remove it.
------------------------------------------------------------------- */

import React from "react";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

const box = (size, children) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    {children}
  </Svg>
);

/* --- the three primitives ---------------------------------------
   Corners are softened by a hair. A perfectly sharp triangle reads
   as a warning sign; a rounded one reads as a wooden block. */

export const MCircle = ({ size, color }) => box(size, <Circle cx="50" cy="50" r="46" fill={color} />);

export const MSquare = ({ size, color }) => (
  box(size, <Rect x="6" y="6" width="88" height="88" rx="16" fill={color} />)
);

export const MTriangle = ({ size, color }) =>
  box(
    size,
    <Path
      d="M44 10 Q50 4 56 10 L94 84 Q99 94 88 94 L12 94 Q1 94 6 84 Z"
      fill={color}
    />
  );

/* --- the toys ---------------------------------------------------- */

export const MBall = MCircle;

export const MBlock = ({ size, color }) => (
  box(size, <Rect x="10" y="22" width="80" height="62" rx="14" fill={color} />)
);

export const MCar = ({ size, color, deep }) =>
  box(
    size,
    <>
      <Path d="M27 48 L37 30 Q39 26 44 26 L64 26 Q69 26 71 30 L81 48 Z" fill={color} />
      <Rect x="5" y="44" width="90" height="30" rx="14" fill={color} />
      <Circle cx="28" cy="80" r="13" fill={deep} />
      <Circle cx="72" cy="80" r="13" fill={deep} />
    </>
  );

export const MDuck = ({ size, color, deep }) =>
  box(
    size,
    <>
      <Ellipse cx="44" cy="64" rx="38" ry="25" fill={color} />
      <Circle cx="74" cy="36" r="19" fill={color} />
      <Path d="M89 33 L100 38 L89 44 Z" fill={deep} />
      <Circle cx="78" cy="31" r="3" fill="#2E2A25" />
    </>
  );

export const MBird = ({ size, color, deep }) =>
  box(
    size,
    <>
      <Path d="M18 50 L1 40 L6 62 Z" fill={deep} />
      <Ellipse cx="48" cy="56" rx="34" ry="23" fill={color} />
      <Circle cx="76" cy="36" r="16" fill={color} />
      <Path d="M90 33 L100 38 L90 43 Z" fill={deep} />
      <Ellipse cx="44" cy="58" rx="18" ry="10" fill={deep} />
      <Circle cx="80" cy="32" r="3" fill="#2E2A25" />
    </>
  );

/* The beetle needs its spots. Without them a coloured oval with a bar
   down it reads as a padlock; four dots and a wing split and a
   two-year-old calls it a ladybird straight away. The split is drawn in
   sand because that is what it is: the gap between two wings. */
export const MBeetle = ({ size, color, deep }) =>
  box(
    size,
    <>
      <Ellipse cx="50" cy="24" rx="17" ry="14" fill={deep} />
      <Ellipse cx="50" cy="60" rx="37" ry="34" fill={color} />
      <Rect x="48.4" y="28" width="3.2" height="65" fill="#FAF7F0" />
      <Circle cx="33" cy="52" r="6.5" fill={deep} />
      <Circle cx="67" cy="52" r="6.5" fill={deep} />
      <Circle cx="37" cy="75" r="5" fill={deep} />
      <Circle cx="63" cy="75" r="5" fill={deep} />
    </>
  );

export const MFlower = ({ size, color, deep }) =>
  box(
    size,
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return (
          <Circle key={i} cx={50 + Math.cos(a) * 26} cy={50 + Math.sin(a) * 26} r="19" fill={color} />
        );
      })}
      <Circle cx="50" cy="50" r="15" fill={deep} />
    </>
  );

export const MBalloon = ({ size, color, deep }) =>
  box(
    size,
    <>
      <Path d="M50 3 Q85 3 85 37 Q85 66 50 84 Q15 66 15 37 Q15 3 50 3 Z" fill={color} />
      <Path d="M45 82 L55 82 L50 92 Z" fill={deep} />
      <Path d="M50 92 Q57 96 50 100" stroke={deep} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </>
  );

export const MTeddy = ({ size, color = "#D9B48F", deep = "#B08A63" }) =>
  box(
    size,
    <>
      <Circle cx="24" cy="20" r="13" fill={color} />
      <Circle cx="76" cy="20" r="13" fill={color} />
      <Circle cx="24" cy="20" r="6.5" fill={deep} />
      <Circle cx="76" cy="20" r="6.5" fill={deep} />
      <Ellipse cx="50" cy="76" rx="30" ry="23" fill={color} />
      <Ellipse cx="50" cy="80" rx="16" ry="13" fill={deep} />
      <Circle cx="50" cy="42" r="27" fill={color} />
      <Ellipse cx="50" cy="50" rx="14" ry="11" fill={deep} />
      <Circle cx="50" cy="45" r="4" fill="#2E2A25" />
      <Circle cx="40" cy="36" r="3.4" fill="#2E2A25" />
      <Circle cx="60" cy="36" r="3.4" fill="#2E2A25" />
    </>
  );

/* Momo, flat.

   The painted Momo still lives on the home screen, but she also pops up
   to cheer INSIDE the games, and a watercolour mouse landing on a screen
   of flat shapes was the loudest thing left in the app. This is the same
   character in the same language as everything she is standing on:
   warm grey, one cream belly, two dots and a tail. */
export const MMomo = ({ size, cheering = true, asleep = false }) => {
  const grey = "#B9B4AC";
  const deep = "#9A948B";
  return box(
    size,
    <>
      {/* Ears sit higher and closer in than they first did, because at
          the old size and spread they swallowed the raised paws. */}
      <Circle cx="28" cy="20" r="16" fill={grey} />
      <Circle cx="72" cy="20" r="16" fill={grey} />
      <Circle cx="28" cy="20" r="10" fill="#E9BFB8" />
      <Circle cx="72" cy="20" r="10" fill="#E9BFB8" />
      <Path
        d="M86 78 Q98 78 96 66 Q94 58 88 60"
        stroke={deep}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <Ellipse cx="50" cy="60" rx="30" ry="34" fill={grey} />
      <Ellipse cx="50" cy="70" rx="18" ry="22" fill="#F6EFE2" />
      {/* arms: up when cheering, tucked in when not */}
      <Circle cx={cheering && !asleep ? 12 : 22} cy={cheering && !asleep ? 48 : 66} r="10" fill={grey} />
      <Circle cx={cheering && !asleep ? 88 : 78} cy={cheering && !asleep ? 48 : 66} r="10" fill={grey} />
      {asleep ? (
        <Path
          d="M35 50 q6 6 12 0 M53 50 q6 6 12 0"
          stroke="#2E2A25"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <>
          <Circle cx="41" cy="50" r="4.5" fill="#2E2A25" />
          <Circle cx="59" cy="50" r="4.5" fill="#2E2A25" />
        </>
      )}
      <Ellipse cx="50" cy="61" rx="4.5" ry="3.4" fill="#D79E96" />
    </>
  );
};

/* --- laundry ------------------------------------------------------
   Wash Day draws a garment as a rounded rectangle because folding it
   halves its width or height, and only a rectangle survives that. But
   before the first fold there is no reason for a t-shirt to look like a
   card, so these silhouettes stand in until a fold is made.

   Each keeps its own box rather than a shared 100x100 one, so trousers
   are not squashed into a square. */
const garment = (w, h, children) => (
  <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`}>
    {children}
  </Svg>
);

export const MTee = ({ color, trim }) =>
  garment(
    120,
    112,
    <>
      <Path
        d="M42 8 L30 13 L6 34 L22 53 L32 44 L32 100 Q60 107 88 100 L88 44 L98 53 L114 34 L90 13 L78 8 Q60 25 42 8 Z"
        fill={color}
      />
      <Path d="M42 8 Q60 25 78 8 L71 4 Q60 17 49 4 Z" fill={trim} />
    </>
  );

export const MTrousers = ({ color, trim }) =>
  garment(
    100,
    130,
    <>
      <Path d="M15 16 L85 16 L79 124 Q79 128 75 128 L57 128 Q53 128 53 124 L50 66 L47 124 Q47 128 43 128 L25 128 Q21 128 21 124 Z" fill={color} />
      <Rect x="13" y="4" width="74" height="15" rx="5" fill={trim} />
    </>
  );

export const MDress = ({ color, trim }) =>
  garment(
    110,
    132,
    <>
      <Path d="M34 16 L44 9 Q55 20 66 9 L76 16 L81 46 L97 118 Q55 130 13 118 L29 46 Z" fill={color} />
      <Path d="M44 9 Q55 20 66 9 L60 5 Q55 11 50 5 Z" fill={trim} />
      <Rect x="28" y="48" width="54" height="9" rx="4.5" fill={trim} opacity="0.55" />
    </>
  );

export const MSocks = ({ color, trim }) =>
  garment(
    116,
    78,
    <>
      <Path d="M12 8 H38 V42 Q38 56 52 58 H60 V72 H44 Q18 70 14 42 Z" fill={color} />
      <Path d="M64 8 H90 V42 Q90 56 104 58 H112 V72 H96 Q70 70 66 42 Z" fill={color} />
      <Rect x="12" y="6" width="26" height="10" rx="4" fill={trim} />
      <Rect x="64" y="6" width="26" height="10" rx="4" fill={trim} />
    </>
  );

/* Towels and washcloths really are rectangles, so they keep the plain
   card and are not listed here. */
export const GARMENT_ART = { tee: MTee, trousers: MTrousers, dress: MDress, socks: MSocks };

/* The moon on the sleep screen, which was the 🌙 emoji: a glossy,
   gradient-shaded thing on a screen of flat shapes. */
export const MMoon = ({ size, color = "#F0DFA6", ground = "#3B4A63" }) =>
  box(
    size,
    <>
      {/* Carved from two circles rather than drawn as one crescent path:
          an arc pair whose second radius is smaller than half the chord
          gets its radius scaled up by the spec, which quietly collapsed
          the shape. This always works, and it costs one more circle. */}
      <Circle cx="46" cy="52" r="42" fill={color} />
      <Circle cx="74" cy="40" r="38" fill={ground} />
    </>
  );

export const MIN_ART = {
  circle: MCircle,
  square: MSquare,
  triangle: MTriangle,
  ball: MBall,
  block: MBlock,
  car: MCar,
  duck: MDuck,
  bird: MBird,
  beetle: MBeetle,
  flower: MFlower,
  balloon: MBalloon,
  teddy: MTeddy,
  momo: MMomo,
};
