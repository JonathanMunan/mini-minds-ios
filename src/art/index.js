import React from "react";
import Svg, { Path, Circle, Rect, Ellipse, G, Line } from "react-native-svg";
import { T } from "../theme";

/* ------------------------------------------------------------------
   MINI MINDS — illustration set

   One visual language for every object in the app: soft flat shapes,
   a single darker tone for depth, rounded caps, no outlines. Drawn on
   a 100×100 grid so any icon can be dropped in at any size.

   Replaces emoji (which rendered as glossy 3-D blobs and clashed with
   the flat pastel scenes) and stacked <View> rectangles.
------------------------------------------------------------------- */

const WOOD = "#C69A6D";
const WOOD_DARK = "#A67C50";
const STRAW = "#E8C87E";
const STRAW_DARK = "#CFA857";

function Art({ size = 64, children, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      {children}
    </Svg>
  );
}

/* ---------- broom ---------- */
export function Broom({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 50">
        <Rect x="46" y="8" width="8" height="48" rx="4" fill={WOOD} />
        <Rect x="46" y="8" width="3.5" height="48" rx="2" fill={WOOD_DARK} opacity={0.5} />
        <Rect x="38" y="50" width="24" height="10" rx="5" fill={WOOD_DARK} />
        <Path d="M34 60 H66 L72 90 Q50 96 28 90 Z" fill={STRAW} />
        <Path d="M40 62 L37 88 M50 62 L50 90 M60 62 L63 88" stroke={STRAW_DARK} strokeWidth="3" strokeLinecap="round" />
      </G>
    </Art>
  );
}

/* ---------- toothbrush ---------- */
export function Toothbrush({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt + 30} origin="50, 50">
        {/* handle, tapering into the neck */}
        <Rect x="43" y="34" width="14" height="58" rx="7" fill={T.skyDeep} />
        <Rect x="43" y="34" width="5" height="58" rx="2.5" fill={T.card} opacity={0.3} />
        {/* head */}
        <Rect x="38" y="18" width="24" height="24" rx="10" fill={T.sky} />
        {/* one solid bristle pad */}
        <Rect x="36" y="8" width="28" height="14" rx="6" fill={T.card} />
        <Path d="M42 9 V21 M50 9 V21 M58 9 V21" stroke={T.sky} strokeWidth="2" opacity={0.5} />
      </G>
    </Art>
  );
}

/* ---------- watering can ---------- */
export function WateringCan({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 55">
        <Path d="M8 46 L30 38 L34 52 L12 58 Z" fill={T.blueDeep} stroke={T.ink} strokeWidth="2.5" />
        <Circle cx="10" cy="50" r="7" fill={T.blueDeep} stroke={T.ink} strokeWidth="2.5" />
        <Rect x="28" y="34" width="52" height="42" rx="12" fill="#FFFFFF" stroke={T.ink} strokeWidth="3" />
        <Path d="M56 34 Q78 30 78 16 L70 16 Q70 26 54 28 Z" fill={T.blueDeep} stroke={T.ink} strokeWidth="2.5" />
        <Rect x="34" y="42" width="9" height="18" rx="4.5" fill={T.blue} />
      </G>
    </Art>
  );
}

/* ---------- sneaker ---------- */
export function Sneaker({ size, style, color = T.sky, deep = T.skyDeep }) {
  return (
    <Art size={size} style={style}>
      <Path d="M12 46 Q12 30 26 30 L44 30 Q52 44 72 50 Q88 54 88 66 L88 72 L12 72 Z" fill={color} />
      <Path d="M12 62 H88 V72 Q88 78 82 78 H18 Q12 78 12 72 Z" fill={T.card} />
      <Path d="M12 74 H88" stroke={WOOD} strokeWidth="4" strokeLinecap="round" />
      <Path d="M30 40 L46 48 M30 50 L44 57" stroke={T.card} strokeWidth="5" strokeLinecap="round" />
      <Path d="M26 30 Q40 34 46 48" stroke={deep} strokeWidth="4" fill="none" strokeLinecap="round" />
    </Art>
  );
}

/* ---------- folded laundry / basket ---------- */
export function Basket({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Rect x="26" y="20" width="48" height="16" rx="6" fill={T.card} />
      <Rect x="32" y="12" width="36" height="14" rx="6" fill={T.blush} />
      <Path d="M16 38 H84 L76 84 Q50 90 24 84 Z" fill={WOOD} />
      <Path d="M16 38 H84 L82 50 H18 Z" fill={WOOD_DARK} opacity={0.45} />
      <Path d="M32 40 L30 82 M50 40 L50 86 M68 40 L70 82" stroke={WOOD_DARK} strokeWidth="3" opacity={0.5} />
    </Art>
  );
}

/* ---------- coat / get dressed ---------- */
export function Coat({ size, style, color = T.lav, deep = T.lavDeep }) {
  return (
    <Art size={size} style={style}>
      <Path d="M32 20 L50 30 L68 20 L84 30 L80 84 H20 L16 30 Z" fill={color} />
      <Path d="M50 30 L50 84" stroke={deep} strokeWidth="3" opacity={0.6} />
      <Path d="M32 20 L50 30 L40 38 Z" fill={deep} />
      <Path d="M68 20 L50 30 L60 38 Z" fill={deep} />
      <Circle cx="50" cy="48" r="4" fill={T.butter} />
      <Circle cx="50" cy="64" r="4" fill={T.butter} />
    </Art>
  );
}

/* ---------- bed ---------- */
export function Bed({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Rect x="10" y="34" width="10" height="46" rx="5" fill={WOOD_DARK} />
      <Rect x="80" y="48" width="10" height="32" rx="5" fill={WOOD_DARK} />
      <Rect x="16" y="52" width="70" height="20" rx="8" fill={T.card} />
      <Rect x="16" y="58" width="70" height="14" rx="7" fill={T.sky} />
      <Rect x="22" y="42" width="30" height="16" rx="8" fill={T.card} />
      <Path d="M16 72 H86" stroke={T.skyDeep} strokeWidth="4" strokeLinecap="round" opacity={0.6} />
    </Art>
  );
}

/* ---------- palette / sort ---------- */
export function Palette({ size, style }) {
  return (
    <Art size={size} style={style}>
      {/* cream board so it reads on any card colour */}
      <Path
        d="M50 12 Q86 12 86 46 Q86 68 66 66 Q55 65 55 73 Q55 86 42 87 Q14 88 14 50 Q14 12 50 12 Z"
        fill={T.card}
      />
      <Circle cx="34" cy="52" r="9" fill={T.clayDeep} />
      <Circle cx="40" cy="30" r="9" fill={T.skyDeep} />
      <Circle cx="62" cy="26" r="9" fill={T.sageDeep} />
      <Circle cx="72" cy="46" r="9" fill={T.lavDeep} />
      {/* thumb hole */}
      <Ellipse cx="47" cy="70" rx="8" ry="6" fill={T.wood} opacity={0.45} />
    </Art>
  );
}

/* ---------- dog ---------- */
export function Dog({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="20" cy="44" rx="11" ry="20" fill={WOOD_DARK} />
      <Ellipse cx="80" cy="44" rx="11" ry="20" fill={WOOD_DARK} />
      <Circle cx="50" cy="48" r="30" fill="#F6E7D2" />
      <Circle cx="62" cy="42" r="11" fill={WOOD} opacity={0.55} />
      <Circle cx="39" cy="44" r="4.5" fill={T.ink} />
      <Circle cx="61" cy="44" r="4.5" fill={T.ink} />
      <Ellipse cx="50" cy="58" rx="7" ry="5" fill={T.ink} />
      <Path d="M50 63 Q50 70 43 70 M50 63 Q50 70 57 70" stroke={T.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M46 72 Q50 82 54 72 Z" fill={T.blushDeep} />
    </Art>
  );
}

/* ---------- flower / plant ---------- */
export function Flower({ size, style, petal = T.blush, center = T.butter }) {
  return (
    <Art size={size} style={style}>
      <Path d="M50 52 V88" stroke={T.sageDeep} strokeWidth="7" strokeLinecap="round" />
      <Ellipse cx="66" cy="68" rx="13" ry="8" fill={T.sage} transform="rotate(-24 66 68)" />
      <Ellipse cx="34" cy="76" rx="12" ry="7" fill={T.sage} transform="rotate(22 34 76)" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <Ellipse key={a} cx="50" cy="30" rx="9" ry="13" fill={petal} transform={`rotate(${a} 50 44)`} />
      ))}
      <Circle cx="50" cy="44" r="9" fill={center} />
    </Art>
  );
}

/* ---------- potted plant (home card) ---------- */
export function PottedPlant({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M50 46 V70" stroke={T.sageDeep} strokeWidth="6" strokeLinecap="round" />
      <Ellipse cx="34" cy="36" rx="15" ry="9" fill={T.sage} transform="rotate(-28 34 36)" />
      <Ellipse cx="66" cy="34" rx="15" ry="9" fill={T.sageDeep} transform="rotate(28 66 34)" />
      <Circle cx="50" cy="22" r="7" fill={T.sageDeep} />
      <Path d="M28 68 H72 L66 90 Q50 94 34 90 Z" fill={T.clay} />
      <Rect x="24" y="62" width="52" height="10" rx="5" fill={T.clayDeep} />
    </Art>
  );
}

/* ---------- teddy ---------- */
export function Teddy({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="24" cy="26" r="12" fill={WOOD_DARK} />
      <Circle cx="76" cy="26" r="12" fill={WOOD_DARK} />
      <Circle cx="24" cy="26" r="6" fill={T.blush} />
      <Circle cx="76" cy="26" r="6" fill={T.blush} />
      <Circle cx="50" cy="40" r="26" fill={WOOD} />
      <Ellipse cx="50" cy="52" rx="13" ry="10" fill="#F0DCC0" />
      <Circle cx="41" cy="36" r="4" fill={T.ink} />
      <Circle cx="59" cy="36" r="4" fill={T.ink} />
      <Ellipse cx="50" cy="49" rx="5" ry="3.5" fill={T.ink} />
      <Path d="M50 53 Q50 58 45 58 M50 53 Q50 58 55 58" stroke={T.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Path d="M30 66 Q50 78 70 66 L74 88 Q50 96 26 88 Z" fill={WOOD} />
    </Art>
  );
}

/* ---------- dustbin ---------- */
export function Bin({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Rect x="14" y="20" width="72" height="12" rx="6" fill={T.skyDeep} />
      <Rect x="42" y="10" width="16" height="10" rx="5" fill={T.skyDeep} />
      <Path d="M20 34 H80 L74 88 Q50 94 26 88 Z" fill={T.sky} />
      <Path d="M36 42 V82 M50 42 V84 M64 42 V82" stroke={T.skyDeep} strokeWidth="4" strokeLinecap="round" opacity={0.6} />
    </Art>
  );
}

/* ---------- sun (garden backdrop) ---------- */
export function Sun({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="50" cy="50" r="26" fill={T.butter} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <Line
          key={a}
          x1="50"
          y1="14"
          x2="50"
          y2="4"
          stroke={T.butter}
          strokeWidth="7"
          strokeLinecap="round"
          transform={`rotate(${a} 50 50)`}
        />
      ))}
    </Art>
  );
}

/* ---------- butterfly ---------- */
export function Butterfly({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="30" cy="34" rx="19" ry="15" fill={T.lav} transform="rotate(-18 30 34)" />
      <Ellipse cx="70" cy="34" rx="19" ry="15" fill={T.lav} transform="rotate(18 70 34)" />
      <Ellipse cx="34" cy="64" rx="15" ry="12" fill={T.blush} transform="rotate(14 34 64)" />
      <Ellipse cx="66" cy="64" rx="15" ry="12" fill={T.blush} transform="rotate(-14 66 64)" />
      <Rect x="46" y="26" width="8" height="50" rx="4" fill={T.ink} opacity={0.75} />
      <Path d="M48 26 Q42 12 34 12 M52 26 Q58 12 66 12" stroke={T.ink} strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.7} />
    </Art>
  );
}

/* ---------- mouse (sweep reward) ---------- */
export function Mouse({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="26" cy="34" r="14" fill={T.blush} />
      <Circle cx="74" cy="34" r="14" fill={T.blush} />
      <Circle cx="50" cy="54" r="26" fill="#CFC6BD" />
      <Circle cx="41" cy="50" r="4" fill={T.ink} />
      <Circle cx="59" cy="50" r="4" fill={T.ink} />
      <Ellipse cx="50" cy="62" rx="5" ry="4" fill={T.blushDeep} />
      <Path d="M76 66 Q92 70 88 84" stroke="#CFC6BD" strokeWidth="5" fill="none" strokeLinecap="round" />
    </Art>
  );
}

/* ==================================================================
   FOODS — used by Feed the animals and Sort by colour
   Each is drawn on the same 100×100 grid as the objects above.
================================================================== */

export function Bone({ size, style }) {
  return (
    <Art size={size} style={style}>
      <G rotation={-20} origin="50, 50">
        {/* outline first so the bone reads on cream backgrounds */}
        <Rect x="20" y="40" width="60" height="20" rx="10" fill={WOOD_DARK} />
        <Circle cx="24" cy="38" r="14" fill={WOOD_DARK} />
        <Circle cx="24" cy="62" r="14" fill={WOOD_DARK} />
        <Circle cx="76" cy="38" r="14" fill={WOOD_DARK} />
        <Circle cx="76" cy="62" r="14" fill={WOOD_DARK} />
        <Rect x="23" y="43" width="54" height="14" rx="7" fill="#FBF6EC" />
        <Circle cx="25" cy="39" r="11" fill="#FBF6EC" />
        <Circle cx="25" cy="61" r="11" fill="#FBF6EC" />
        <Circle cx="75" cy="39" r="11" fill="#FBF6EC" />
        <Circle cx="75" cy="61" r="11" fill="#FBF6EC" />
      </G>
    </Art>
  );
}

export function Meat({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M26 30 Q50 16 74 30 Q88 40 82 60 Q74 82 50 84 Q26 82 18 60 Q12 40 26 30 Z" fill={T.clayDeep} />
      <Path d="M34 40 Q50 30 66 40 Q76 48 70 60 Q62 72 50 72 Q38 72 30 60 Q24 48 34 40 Z" fill={T.blushDeep} />
      <Rect x="44" y="76" width="12" height="20" rx="6" fill={T.card} />
    </Art>
  );
}

export function Drumstick({ size, style }) {
  return (
    <Art size={size} style={style}>
      <G rotation={-25} origin="50, 50">
        <Circle cx="42" cy="38" r="26" fill={T.clayDeep} />
        <Circle cx="36" cy="32" r="10" fill={T.clay} opacity={0.55} />
        <Rect x="52" y="52" width="14" height="38" rx="7" fill={T.card} />
        <Circle cx="62" cy="88" r="10" fill={T.card} />
      </G>
    </Art>
  );
}

export function Carrot({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M50 92 L34 34 Q50 26 66 34 Z" fill="#E28B45" />
      <Path d="M42 48 H58 M40 62 H60" stroke={T.clayDeep} strokeWidth="3" strokeLinecap="round" opacity={0.5} />
      <Path d="M50 30 Q40 10 26 12 Q34 26 48 30 Z" fill={T.sageDeep} />
      <Path d="M52 30 Q62 8 76 12 Q68 26 54 30 Z" fill={T.sage} />
    </Art>
  );
}

export function Lettuce({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="50" cy="56" r="32" fill={T.sageDeep} />
      <Path d="M50 24 Q28 34 26 60 Q40 50 50 56 Z" fill={T.sage} />
      <Path d="M50 24 Q72 34 74 60 Q60 50 50 56 Z" fill={T.sage} opacity={0.75} />
      <Path d="M50 56 Q40 74 50 86 Q60 74 50 56 Z" fill={T.sage} opacity={0.6} />
    </Art>
  );
}

export function Apple({ size, style, color = T.clayDeep }) {
  return (
    <Art size={size} style={style}>
      <Path d="M50 30 Q30 22 22 42 Q14 64 30 82 Q42 92 50 82 Q58 92 70 82 Q86 64 78 42 Q70 22 50 30 Z" fill={color} />
      <Path d="M36 40 Q30 48 32 58" stroke={T.card} strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.45} />
      <Rect x="47" y="16" width="6" height="16" rx="3" fill={WOOD_DARK} />
      <Path d="M53 22 Q68 12 74 20 Q64 30 53 26 Z" fill={T.sage} />
    </Art>
  );
}

export function Banana({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M20 26 Q22 62 52 78 Q78 90 86 72 Q66 74 48 60 Q30 46 32 24 Z" fill={T.butter} />
      <Path d="M20 26 Q22 58 48 74 Q40 54 32 24 Z" fill={T.butterDeep} opacity={0.55} />
      <Rect x="18" y="16" width="14" height="14" rx="6" fill={T.sageDeep} />
    </Art>
  );
}

export function Grapes({ size, style }) {
  const dots = [
    [50, 34], [36, 46], [64, 46], [26, 60], [50, 58], [74, 60],
    [38, 72], [62, 72], [50, 84],
  ];
  return (
    <Art size={size} style={style}>
      <Rect x="47" y="12" width="6" height="16" rx="3" fill={WOOD_DARK} />
      <Path d="M53 18 Q66 10 72 18 Q62 26 53 22 Z" fill={T.sage} />
      {dots.map(([cx, cy], i) => (
        <Circle key={i} cx={cx} cy={cy} r="12" fill={T.lavDeep} />
      ))}
    </Art>
  );
}

export function Fish({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M74 50 L94 32 L94 68 Z" fill={T.skyDeep} />
      <Ellipse cx="46" cy="50" rx="38" ry="24" fill={T.sky} />
      <Path d="M46 26 Q56 40 46 74" stroke={T.skyDeep} strokeWidth="4" fill="none" opacity={0.5} />
      <Circle cx="22" cy="44" r="5" fill={T.ink} />
      <Path d="M40 30 Q52 18 62 30" stroke={T.skyDeep} strokeWidth="5" fill="none" strokeLinecap="round" />
    </Art>
  );
}

export function Milk({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M28 32 H72 V88 Q50 94 28 88 Z" fill={T.skyDeep} />
      <Path d="M32 32 L41 12 H59 L68 32 Z" fill={T.skyDeep} />
      <Path d="M31 35 H69 V85 Q50 90 31 85 Z" fill="#FBF6EC" />
      <Path d="M35 35 L43 16 H57 L65 35 Z" fill="#FBF6EC" />
      <Path d="M34 34 L42 14 H50 V34 Z" fill={T.sky} opacity={0.35} />
      <Rect x="30" y="52" width="40" height="18" rx="4" fill={T.sky} opacity={0.6} />
    </Art>
  );
}

/* ---------- creatures ---------- */
export function Bunny({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="34" cy="20" rx="9" ry="20" fill="#F0E4E0" />
      <Ellipse cx="66" cy="20" rx="9" ry="20" fill="#F0E4E0" />
      <Ellipse cx="34" cy="22" rx="4" ry="13" fill={T.blush} />
      <Ellipse cx="66" cy="22" rx="4" ry="13" fill={T.blush} />
      <Circle cx="50" cy="58" r="28" fill="#F6EDE9" />
      <Circle cx="40" cy="54" r="4.5" fill={T.ink} />
      <Circle cx="60" cy="54" r="4.5" fill={T.ink} />
      <Path d="M50 64 L46 68 H54 Z" fill={T.blushDeep} />
      <Path d="M50 68 Q50 74 44 74 M50 68 Q50 74 56 74" stroke={T.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Circle cx="30" cy="66" r="6" fill={T.blush} opacity={0.7} />
      <Circle cx="70" cy="66" r="6" fill={T.blush} opacity={0.7} />
    </Art>
  );
}

export function Monkey({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="18" cy="48" r="13" fill={WOOD_DARK} />
      <Circle cx="82" cy="48" r="13" fill={WOOD_DARK} />
      <Circle cx="18" cy="48" r="7" fill={T.blush} />
      <Circle cx="82" cy="48" r="7" fill={T.blush} />
      <Circle cx="50" cy="50" r="30" fill={WOOD_DARK} />
      <Ellipse cx="50" cy="58" rx="22" ry="19" fill="#F0DCC0" />
      <Circle cx="40" cy="46" r="4.5" fill={T.ink} />
      <Circle cx="60" cy="46" r="4.5" fill={T.ink} />
      <Circle cx="44" cy="58" r="2.5" fill={T.ink} />
      <Circle cx="56" cy="58" r="2.5" fill={T.ink} />
      <Path d="M42 66 Q50 74 58 66" stroke={T.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
    </Art>
  );
}

export function Cat({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M24 34 L26 10 L46 26 Z" fill="#B9A99B" />
      <Path d="M76 34 L74 10 L54 26 Z" fill="#B9A99B" />
      <Circle cx="50" cy="54" r="30" fill="#CFC1B4" />
      <Ellipse cx="39" cy="50" rx="4" ry="6" fill={T.ink} />
      <Ellipse cx="61" cy="50" rx="4" ry="6" fill={T.ink} />
      <Path d="M50 60 L45 65 H55 Z" fill={T.blushDeep} />
      <Path d="M50 65 Q50 71 43 70 M50 65 Q50 71 57 70" stroke={T.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Path d="M16 56 H32 M16 64 H32 M84 56 H68 M84 64 H68" stroke={T.ink} strokeWidth="2" opacity={0.45} strokeLinecap="round" />
    </Art>
  );
}

export function Ladybug({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="50" cy="54" r="32" fill={T.clayDeep} />
      <Path d="M50 22 A32 32 0 0 0 50 86 Z" fill="#C0724F" />
      <Rect x="47" y="22" width="6" height="64" rx="3" fill={T.ink} opacity={0.7} />
      <Circle cx="50" cy="24" r="14" fill={T.ink} />
      <Circle cx="34" cy="46" r="6" fill={T.ink} opacity={0.75} />
      <Circle cx="66" cy="46" r="6" fill={T.ink} opacity={0.75} />
      <Circle cx="36" cy="68" r="5" fill={T.ink} opacity={0.75} />
      <Circle cx="64" cy="68" r="5" fill={T.ink} opacity={0.75} />
    </Art>
  );
}

export function Snail({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M14 76 Q14 62 34 62 H70 Q80 62 80 70 Q80 78 70 78 H20 Z" fill={T.butter} />
      <Circle cx="46" cy="46" r="28" fill={T.clay} />
      <Circle cx="46" cy="46" r="18" fill={T.clayDeep} />
      <Circle cx="46" cy="46" r="8" fill={T.clay} />
      <Path d="M76 62 V40 M86 62 V46" stroke={T.butterDeep} strokeWidth="4" strokeLinecap="round" />
      <Circle cx="76" cy="36" r="4" fill={T.ink} />
      <Circle cx="86" cy="42" r="4" fill={T.ink} />
    </Art>
  );
}

export function Bee({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="38" cy="34" rx="18" ry="13" fill={T.sky} opacity={0.75} transform="rotate(-22 38 34)" />
      <Ellipse cx="64" cy="32" rx="18" ry="13" fill={T.sky} opacity={0.75} transform="rotate(20 64 32)" />
      <Ellipse cx="50" cy="58" rx="26" ry="22" fill={T.butter} />
      <Path d="M38 42 Q50 38 62 42 L62 50 Q50 46 38 50 Z" fill={T.ink} opacity={0.7} />
      <Path d="M32 58 H68 L68 66 H32 Z" fill={T.ink} opacity={0.7} />
      <Circle cx="42" cy="54" r="3.5" fill={T.ink} />
      <Circle cx="58" cy="54" r="3.5" fill={T.ink} />
    </Art>
  );
}

/* ---------- autumn leaf ---------- */
export function Leaf({ size, style, color = T.clayDeep, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 50">
        <Path d="M50 12 Q84 34 74 66 Q64 92 50 92 Q36 92 26 66 Q16 34 50 12 Z" fill={color} />
        <Path d="M50 20 V88" stroke={T.ink} strokeWidth="3" opacity={0.28} strokeLinecap="round" />
        <Path d="M50 40 L34 32 M50 40 L66 32 M50 58 L32 52 M50 58 L68 52" stroke={T.ink} strokeWidth="2.5" opacity={0.22} strokeLinecap="round" />
      </G>
    </Art>
  );
}

/* ---------- heart (fullness meter) ---------- */
export function Heart({ size, style, filled = true }) {
  return (
    <Art size={size} style={style}>
      <Path
        d="M50 84 Q18 62 18 40 Q18 22 34 22 Q46 22 50 34 Q54 22 66 22 Q82 22 82 40 Q82 62 50 84 Z"
        fill={filled ? T.blushDeep : "transparent"}
        stroke={filled ? "none" : T.inkSoft}
        strokeWidth="6"
        opacity={filled ? 1 : 0.4}
      />
    </Art>
  );
}

/* ---------- sprout (a plant just breaking soil) ---------- */
export function Sprout({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Path d="M50 92 V54" stroke={T.sageDeep} strokeWidth="8" strokeLinecap="round" />
      <Ellipse cx="28" cy="48" rx="20" ry="12" fill={T.sage} transform="rotate(-30 28 48)" />
      <Ellipse cx="72" cy="44" rx="20" ry="12" fill={T.sageDeep} transform="rotate(30 72 44)" />
    </Art>
  );
}
