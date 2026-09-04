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
};
