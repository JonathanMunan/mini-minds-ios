import React from "react";
import Svg, { Path, Circle, Rect, Ellipse, G, Line } from "react-native-svg";
import { T } from "../theme";
import { M } from "../minimal";

/* ------------------------------------------------------------------
   MINI MINDS: illustration set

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
/* ---------- toothpaste ---------- */
export function Toothpaste({ size, style }) {
  return (
    <Art size={size} style={style}>
      {/* crimped end, body, neck, cap: a tube reads from the cap more
          than anything else, so that is the part that gets the colour */}
      <Path d="M6 36 L18 41 L18 59 L6 64 Z" fill="#DCD5C6" />
      <Rect x="14" y="34" width="62" height="32" rx="15" fill="#FBF7EE" />
      <Rect x="40" y="34" width="15" height="32" fill={M.green.fill} opacity={0.85} />
      <Rect x="72" y="42" width="10" height="16" rx="3" fill="#DCD5C6" />
      <Rect x="80" y="39" width="14" height="22" rx="6" fill={M.green.deep} />
    </Art>
  );
}

export function Toothbrush({ size, style, tilt = 0, paste = false }) {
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
        {/* a stripe of paste, once it has been picked up from the tube */}
        {paste && <Rect x="37" y="2" width="26" height="9" rx="4.5" fill={M.green.fill} />}
      </G>
    </Art>
  );
}

/* ---------- watering can ---------- */
export function WateringCan({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 55">
        {/* The old can was a rounded rectangle with a stubby wedge for a
            spout and a small hook on top that was meant to be a handle;
            it read as a lunchbox. A watering can is legible from three
            things: an arched handle over the top, a long spout rising
            from LOW on the body, and a rose flaring at the end of it. */}
        <Path d="M48 38 Q62 12 80 36" stroke={M.blue.deep} strokeWidth="8" fill="none" strokeLinecap="round" />
        <Path d="M38 78 Q26 64 16 42" stroke={M.blue.deep} strokeWidth="13" fill="none" strokeLinecap="round" />
        <G rotation={-27} origin="14, 39">
          <Rect x="3" y="33" width="22" height="12" rx="6" fill={M.blue.deep} />
        </G>
        <Path d="M34 40 L88 40 L82 88 Q81 93 75 93 L45 93 Q39 93 38 88 Z" fill={M.blue.fill} />
        <Rect x="30" y="32" width="62" height="11" rx="5.5" fill={M.blue.deep} />
        <Rect x="47" y="52" width="9" height="24" rx="4.5" fill="#FFFFFF" opacity="0.28" />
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
      <Path d="M50 63 Q50 70 43 70 M50 63 Q50 70 57 70" stroke={T.line} strokeWidth="3" fill="none" strokeLinecap="round" />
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
      <Path d="M50 53 Q50 58 45 58 M50 53 Q50 58 55 58" stroke={T.line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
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
      <Path d="M48 26 Q42 12 34 12 M52 26 Q58 12 66 12" stroke={T.line} strokeWidth="3" fill="none" strokeLinecap="round" opacity={0.7} />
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
   FOODS: used by Feed the animals and Sort by colour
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
      <Path d="M26 30 Q50 16 74 30 Q88 40 82 60 Q74 82 50 84 Q26 82 18 60 Q12 40 26 30 Z" fill="#C4634A" />
      <Path d="M34 40 Q50 30 66 40 Q76 48 70 60 Q62 72 50 72 Q38 72 30 60 Q24 48 34 40 Z" fill="#E9917A" />
      <Rect x="44" y="74" width="13" height="22" rx="6.5" fill="#FBF5E6" stroke="#B08A63" strokeWidth="2.5" />
    </Art>
  );
}

export function Drumstick({ size, style }) {
  return (
    <Art size={size} style={style}>
      <G rotation={-25} origin="50, 50">
        {/* The bone was white, which vanished on both the tray and the
            sand. It keeps a tan line, the way the Bone in the thought
            bubble does, because here the line IS the drawing. */}
        <Circle cx="42" cy="38" r="26" fill="#E27D62" />
        <Circle cx="36" cy="32" r="10" fill="#FFFFFF" opacity={0.22} />
        <Rect x="52" y="52" width="14" height="38" rx="7" fill="#FBF5E6" stroke="#B08A63" strokeWidth="2.5" />
        <Circle cx="62" cy="88" r="10" fill="#FBF5E6" stroke="#B08A63" strokeWidth="2.5" />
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
      <Path d="M20 26 Q22 62 52 78 Q78 90 86 72 Q66 74 48 60 Q30 46 32 24 Z" fill="#EDBF5D" />
      <Path d="M20 26 Q22 58 48 74 Q40 54 32 24 Z" fill="#CC9E3C" opacity={0.5} />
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
      <Path d="M50 68 Q50 74 44 74 M50 68 Q50 74 56 74" stroke={T.line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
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
      <Path d="M42 66 Q50 74 58 66" stroke={T.line} strokeWidth="3" fill="none" strokeLinecap="round" />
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
      <Path d="M50 65 Q50 71 43 70 M50 65 Q50 71 57 70" stroke={T.line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Path d="M16 56 H32 M16 64 H32 M84 56 H68 M84 64 H68" stroke={T.line} strokeWidth="2" opacity={0.45} strokeLinecap="round" />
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
        <Path d="M50 20 V88" stroke={T.line} strokeWidth="3" opacity={0.28} strokeLinecap="round" />
        <Path d="M50 40 L34 32 M50 40 L66 32 M50 58 L32 52 M50 58 L68 52" stroke={T.line} strokeWidth="2.5" opacity={0.22} strokeLinecap="round" />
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

/* ------------------------------------------------------------------
   SWEEP-THE-MESS tools, one per world.
   Kitchen: broom + dustpan. Yard: rake + garden bag. Party: vacuum.
------------------------------------------------------------------- */

/* ---------- dustpan (fill 0..1 shows the crumbs riding inside) ---------- */
export function Dustpan({ size, style, fill = 0, tilt = 0, hue = T.pinkDeep }) {
  const level = Math.max(0, Math.min(1, fill));
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 62">
        {/* The handle used to be a short arc off the back-right corner,
            which read as a twig stuck in a tray. It comes straight up
            off the middle of the back edge now, with a grip on the end,
            and the pan has lost the outline it was relying on. */}
        <Path d="M46 50 L57 14" stroke={WOOD} strokeWidth="11" fill="none" strokeLinecap="round" />
        <Circle cx="58" cy="11" r="10" fill={WOOD_DARK} />
        {/* the pan: wide at the mouth, narrowing towards the back */}
        <Path d="M6 80 L84 80 L72 46 L18 46 Z" fill={M.blue.fill} />
        {/* the inside of the back wall, so an empty pan still reads as a
            scoop with a depth to it rather than as a flat trapezoid */}
        <Path d="M18 46 L72 46 L69 55 L21 55 Z" fill={M.blue.deep} opacity={0.35} />
        {/* what has been swept in, riding up the back as it fills */}
        {level > 0 && (
          <Path
            d={`M10 79 L80 79 L${76 - level * 6} ${79 - level * 30} L${14 + level * 6} ${79 - level * 30} Z`}
            fill={hue}
          />
        )}
        {/* the thin lip that lies flat on the floor */}
        <Path d="M2 80 H88 L82 90 Q45 95 8 90 Z" fill={M.blue.deep} />
      </G>
    </Art>
  );
}

/* ---------- rake (wide fan of springy tines) ---------- */
export function Rake({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 50">
        <Rect x="46" y="4" width="8" height="46" rx="4" fill={WOOD} />
        <Rect x="46" y="4" width="3.5" height="46" rx="2" fill={WOOD_DARK} opacity={0.5} />
        <Rect x="40" y="44" width="20" height="9" rx="4.5" fill={WOOD_DARK} />
        {/* tines splay out from the neck down to the ground */}
        {[-32, -21, -10, 0, 10, 21, 32].map((dx) => (
          <Path
            key={dx}
            d={`M50 53 Q${50 + dx * 0.55} 72 ${50 + dx} 90`}
            stroke={T.skyDeep}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <Path d="M18 88 Q50 80 82 88" stroke={T.skyDeep} strokeWidth="3" fill="none" opacity={0.5} />
      </G>
    </Art>
  );
}

/* ---------- garden bag (open paper sack for the leaves) ---------- */
export function GardenBag({ size, style, fill = 0 }) {
  const level = Math.max(0, Math.min(1, fill));
  return (
    <Art size={size} style={style}>
      {/* body */}
      <Path d="M22 34 H78 L72 92 Q50 97 28 92 Z" fill={STRAW} />
      <Path d="M22 34 H78 L72 92 Q50 97 28 92 Z" fill="none" stroke={STRAW_DARK} strokeWidth="3" />
      <Path d="M36 40 V88 M50 40 V90 M64 40 V88" stroke={STRAW_DARK} strokeWidth="2" opacity={0.45} />
      {/* rolled-open mouth */}
      <Ellipse cx="50" cy="34" rx="28" ry="9" fill={STRAW_DARK} />
      <Ellipse cx="50" cy="32" rx="24" ry="7" fill="#8A6B4A" opacity={0.55} />
      {/* leaves poking out once it starts filling */}
      {level > 0.15 && (
        <>
          <Ellipse cx="36" cy="27" rx="11" ry="7" fill={T.clayDeep} transform="rotate(-24 36 27)" />
          <Ellipse cx="62" cy="26" rx="11" ry="7" fill={T.sageDeep} transform="rotate(20 62 26)" />
        </>
      )}
      {level > 0.6 && <Ellipse cx="50" cy="20" rx="11" ry="7" fill="#C4762F" transform="rotate(-8 50 20)" />}
    </Art>
  );
}

/* ---------- handheld vacuum (party confetti duty) ---------- */
export function Vacuum({ size, style, tilt = 0, fill = 0 }) {
  const level = Math.max(0, Math.min(1, fill));
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 50">
        {/* Drawn flat along one axis and then tipped as a whole. The old
            one had a horizontal body with the nozzle coming off it at an
            angle, which read as a hand mirror with a spatula taped to it.
            A vacuum is one line from mouth to motor: nozzle, body, grip.
            Coral rather than lilac, because the bin it empties into is
            the blue one. */}
        <G rotation={-32} origin="50, 50">
          {/* grip, behind the body so it tucks in rather than floats */}
          <Path
            d="M69 41 L80 21"
            stroke={M.red.deep}
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
          />
          {/* nozzle: narrow where it leaves the body, flared at the mouth */}
          <Path d="M4 36 L4 64 L27 57 L27 43 Z" fill={M.red.deep} />
          {/* the intake slot runs ACROSS the mouth, not along the taper:
              drawn the other way it just looked like two scratches */}
          <Rect x="7" y="41" width="4.5" height="18" rx="2.2" fill={M.red.fill} opacity={0.55} />
          {/* body */}
          <Rect x="24" y="32" width="52" height="36" rx="18" fill={M.red.fill} />
          {/* the canister, which you can watch fill up */}
          <Rect x="34" y="41" width="25" height="18" rx="7" fill="#F3ECDD" />
          {level > 0.08 && (
            <Rect
              x="34"
              y={59 - level * 18}
              width="25"
              height={level * 18}
              rx={Math.min(6, (level * 18) / 2)}
              fill={M.yellow.fill}
            />
          )}
        </G>
      </G>
    </Art>
  );
}

/* ---------- balloon (party scene) ---------- */
export function Balloon({ size, style, color = T.pink, deep = T.pinkDeep }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="50" cy="38" rx="27" ry="33" fill={color} stroke={deep} strokeWidth="2.5" />
      <Ellipse cx="40" cy="26" rx="8" ry="11" fill="#FFFFFF" opacity={0.5} />
      <Path d="M50 71 L44 79 L56 79 Z" fill={deep} />
      <Path d="M50 79 q8 12 -2 21" stroke={deep} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </Art>
  );
}

/* ---------- birthday cake (party scene) ---------- */
export function Cake({ size, style }) {
  return (
    <Art size={size} style={style}>
      {/* plate */}
      <Ellipse cx="50" cy="88" rx="40" ry="7" fill="#FFFFFF" />
      {/* layers */}
      <Rect x="18" y="56" width="64" height="28" rx="7" fill={T.pink} stroke={T.pinkDeep} strokeWidth="2.5" />
      <Rect x="24" y="38" width="52" height="22" rx="7" fill={T.butter} stroke={T.butterDeep} strokeWidth="2.5" />
      {/* icing drips */}
      <Path d="M24 44 q8 10 16 0 q8 10 16 0 q8 10 16 0 l0 -8 H24 Z" fill="#FFFFFF" opacity={0.85} />
      {/* candle */}
      <Rect x="46" y="18" width="8" height="20" rx="3" fill={T.sky} />
      <Ellipse cx="50" cy="14" rx="5" ry="8" fill={T.accent} />
      <Ellipse cx="50" cy="16" rx="2.5" ry="4" fill={T.butter} />
      {/* sprinkles */}
      <Circle cx="34" cy="68" r="3" fill={T.lavDeep} />
      <Circle cx="52" cy="74" r="3" fill={T.skyDeep} />
      <Circle cx="68" cy="66" r="3" fill={T.sageDeep} />
    </Art>
  );
}

/* ------------------------------------------------------------------
   FOLD-THE-LAUNDRY props, sort, wash, fold, put away.
------------------------------------------------------------------- */

/* ---------- washing machine you can open, load and run ---------- */
export function Washer({ size, style, open = false, spinning = false, load = 0 }) {
  const dr = 30; // drum radius on the 100 grid
  return (
    <Art size={size} style={style}>
      <Rect x="8" y="8" width="84" height="88" rx="16" fill="#EAECEA" />
      {/* control panel */}
      <Rect x="16" y="14" width="68" height="14" rx="7" fill={T.blue} stroke={T.blueDeep} strokeWidth="1.5" />
      <Circle cx="26" cy="21" r="4" fill={spinning ? T.accent : T.blueDeep} />
      <Rect x="38" y="18" width="34" height="6" rx="3" fill="#FFFFFF" opacity={0.8} />
      {/* drum */}
      <Circle cx="50" cy="62" r={dr + 5} fill={T.blueDeep} opacity={0.35} />
      <Circle cx="50" cy="62" r={dr} fill={open ? T.bg : T.blue} stroke={T.blueDeep} strokeWidth="2.5" />
      {/* what is inside */}
      {load > 0 && (
        <>
          <Ellipse cx="44" cy="70" rx="16" ry="10" fill={T.pink} opacity={0.9} />
          <Ellipse cx="58" cy="64" rx="14" ry="9" fill="#FFFFFF" opacity={0.95} />
        </>
      )}
      {spinning && (
        <>
          <Path d="M50 40 A22 22 0 0 1 72 62" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.9} />
          <Path d="M50 84 A22 22 0 0 1 28 62" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.9} />
        </>
      )}
      {/* glass door, swings open to the right */}
      {!open && (
        <>
          <Circle cx="50" cy="62" r={dr} fill="#FFFFFF" opacity={0.35} />
          <Path d="M36 50 A18 18 0 0 1 48 44" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.9} />
        </>
      )}
      {open && <Path d={`M82 62 a ${dr} ${dr} 0 0 1 -2 -18`} stroke={T.blueDeep} strokeWidth="4" fill="none" strokeLinecap="round" />}
    </Art>
  );
}

/* ---------- chest of drawers (folded things live here) ---------- */
export function Dresser({ size, style, open = false }) {
  return (
    <Art size={size} style={style}>
      <Rect x="10" y="20" width="80" height="70" rx="8" fill={T.wood} />
      <Rect x="6" y="14" width="88" height="10" rx="5" fill="#FFFFFF" />
      {/* top drawer, slides out when something is going in */}
      <Rect
        x={open ? 2 : 16}
        y="30"
        width={open ? 96 : 68}
        height="24"
        rx="6"
        fill={T.woodDeep}
      />
      <Rect x={open ? 40 : 42} y="40" width="20" height="5" rx="2.5" fill="#FFFFFF" opacity={0.85} />
      {open && <Rect x="8" y="34" width="84" height="9" rx="4" fill={T.bg} opacity={0.9} />}
      {/* bottom drawer */}
      <Rect x="16" y="60" width="68" height="24" rx="6" fill={T.woodDeep} />
      <Rect x="42" y="70" width="20" height="5" rx="2.5" fill="#FFFFFF" opacity={0.85} />
      {/* legs */}
      <Rect x="16" y="90" width="8" height="8" rx="3" fill={T.woodDeep} />
      <Rect x="76" y="90" width="8" height="8" rx="3" fill={T.woodDeep} />
    </Art>
  );
}

/* ---------- clothes rail (hung things live here) ---------- */
export function ClothesRack({ size, style }) {
  return (
    <Art size={size} style={style}>
      <Rect x="6" y="20" width="88" height="7" rx="3.5" fill="#FFFFFF" />
      <Path d="M14 24 V92 M86 24 V92" stroke={T.woodDeep} strokeWidth="6" strokeLinecap="round" />
      <Path d="M8 94 H30 M70 94 H92" stroke={T.woodDeep} strokeWidth="6" strokeLinecap="round" />
    </Art>
  );
}

/* ---------- coat hanger, optionally wearing something ---------- */
export function Hanger({ size, style, garment = null, trim = T.blueDeep }) {
  return (
    <Art size={size} style={style}>
      {garment && (
        <Path d="M26 44 L40 34 Q50 40 60 34 L74 44 L68 52 L64 48 V86 Q50 91 36 86 V48 L32 52 Z" fill={garment} stroke={trim} strokeWidth="2.5" strokeLinejoin="round" />
      )}
      <Path d="M50 18 q10 0 10 8 t-10 8" stroke={T.line} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <Path d="M50 34 L20 50 H80 Z" fill="none" stroke={T.line} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
    </Art>
  );
}

/* ---------- the fold arrow that shows which way to drag ---------- */
export function FoldArrow({ size, style, dir = "right" }) {
  const rot = { right: 0, left: 180, up: -90, down: 90 }[dir] ?? 0;
  return (
    <Art size={size} style={style}>
      <G rotation={rot} origin="50, 50">
        <Path
          d="M14 50 H62"
          stroke={T.accent}
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
          opacity={0.92}
        />
        <Path d="M58 28 L88 50 L58 72 Z" fill={T.accent} opacity={0.92} />
      </G>
    </Art>
  );
}

/* ------------------------------------------------------------------
   BRUSH-THE-TEETH props, floss, tap, cup.
------------------------------------------------------------------- */

/* ---------- floss pick (the little Y-shaped one kids can hold) ---------- */
export function FlossPick({ size, style, tilt = 0 }) {
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 50">
        {/* handle tapering to a point */}
        <Path d="M46 96 L54 96 L56 52 L44 52 Z" fill={T.blue} />
        <Path d="M46 96 L50 96 L51 52 L44 52 Z" fill={T.blueDeep} opacity={0.45} />
        {/* the two prongs */}
        <Path d="M44 52 L34 18" stroke={T.blue} strokeWidth="7" strokeLinecap="round" />
        <Path d="M56 52 L66 18" stroke={T.blue} strokeWidth="7" strokeLinecap="round" />
        {/* the thread between them */}
        <Path d="M34 18 L66 18" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        <Path d="M34 18 L66 18" stroke={T.line} strokeWidth="1" strokeLinecap="round" opacity={0.35} />
      </G>
    </Art>
  );
}

/* ---------- tap: spout, turnable handle, and a stream when it runs ---------- */
export function Faucet({ size, style, running = false, turn = 0 }) {
  return (
    <Art size={size} style={style}>
      {/* wall plate + spout */}
      <Rect x="8" y="18" width="18" height="26" rx="7" fill="#CFD8DE" />
      <Path d="M20 26 H56 Q70 26 70 40 V50" stroke="#DDE4E9" strokeWidth="13" fill="none" strokeLinecap="round" />
      <Path d="M20 26 H56 Q70 26 70 40 V50" stroke={T.line} strokeWidth="2" fill="none" strokeLinecap="round" opacity={0.35} />
      {/* handle, turns as it opens */}
      <G rotation={turn} origin="20, 16">
        <Rect x="6" y="12" width="28" height="8" rx="4" fill={T.blueDeep} />
        <Circle cx="20" cy="16" r="6" fill="#FFFFFF" />
      </G>
      {running && (
        <>
          <Path d="M70 52 V96" stroke={T.blue} strokeWidth="11" strokeLinecap="round" opacity={0.85} />
          <Path d="M66 60 V88" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity={0.75} />
        </>
      )}
    </Art>
  );
}

/* ---------- rinsing cup ---------- */
export function Cup({ size, style, fill = 0, tilt = 0 }) {
  const level = Math.max(0, Math.min(1, fill));
  return (
    <Art size={size} style={style}>
      <G rotation={tilt} origin="50, 60">
        {level > 0 && (
          <Path
            d={`M${30 + (1 - level) * 4} ${86 - level * 46} H${70 - (1 - level) * 4} L68 88 Q50 92 32 88 Z`}
            fill={T.blue}
            opacity={0.95}
          />
        )}
        <Path d="M28 34 H72 L68 88 Q50 93 32 88 Z" fill="none" stroke={T.line} strokeWidth="2.5" strokeLinejoin="round" />
        <Path d="M28 34 H72 L70 46 H30 Z" fill={T.pink} opacity={0.55} />
        <Ellipse cx="50" cy="34" rx="22" ry="6" fill="#FFFFFF" />
      </G>
    </Art>
  );
}

/* ------------------------------------------------------------------
   SORT-BY-COLOUR objects.

   Every one of these takes its colour from the basket it belongs to,
   so a blue duck is unmistakably blue. Objects with a colour of their
   own (a carrot, a milk carton) can never be sorted honestly.
------------------------------------------------------------------- */

export function Ball({ size, style, color = T.blue, deep = T.blueDeep }) {
  return (
    <Art size={size} style={style}>
      <Circle cx="50" cy="52" r="38" fill={color} />
      <Path d="M12 52 H88" stroke={deep} strokeWidth="7" />
      <Path d="M18 34 Q50 44 82 34 M18 70 Q50 60 82 70" stroke={deep} strokeWidth="4" fill="none" opacity={0.75} />
      <Ellipse cx="36" cy="34" rx="10" ry="7" fill="#FFFFFF" opacity={0.45} transform="rotate(-25 36 34)" />
    </Art>
  );
}

export function Block({ size, style, color = T.pink, deep = T.pinkDeep }) {
  return (
    <Art size={size} style={style}>
      <Rect x="16" y="24" width="68" height="62" rx="10" fill={color} />
      <Path d="M16 40 H84" stroke={deep} strokeWidth="4" opacity={0.6} />
      <Rect x="34" y="48" width="32" height="30" rx="6" fill="#FFFFFF" opacity={0.75} />
      <Path d="M42 72 V56 h10 a7 7 0 0 1 0 12 h-10" stroke={deep} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </Art>
  );
}

export function ToyCar({ size, style, color = T.yellow, deep = T.yellowDeep }) {
  return (
    <Art size={size} style={style}>
      <Path d="M10 66 V52 q0 -6 8 -8 l14 -3 q10 -13 24 -13 t20 14 l8 3 q6 2 6 8 v13 z" fill={color} />
      <Path d="M40 30 q10 -6 20 2 l4 10 h-28 z" fill="#FFFFFF" opacity={0.8} />
      <Circle cx="30" cy="70" r="12" fill={T.ink} />
      <Circle cx="30" cy="70" r="5" fill="#FFFFFF" />
      <Circle cx="70" cy="70" r="12" fill={T.ink} />
      <Circle cx="70" cy="70" r="5" fill="#FFFFFF" />
      <Path d="M12 58 H88" stroke={deep} strokeWidth="4" opacity={0.65} />
    </Art>
  );
}

export function Duck({ size, style, color = T.yellow, deep = T.yellowDeep }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="48" cy="64" rx="34" ry="24" fill={color} />
      <Path d="M60 46 q22 -6 22 12" fill={color} />
      <Circle cx="68" cy="36" r="18" fill={color} />
      <Path d="M84 34 q12 2 10 9 q-6 4 -12 0 z" fill={T.accent} />
      <Circle cx="72" cy="31" r="3.5" fill={T.ink} />
      <Path d="M26 60 q14 -8 26 2 q-12 12 -26 -2 z" fill={deep} opacity={0.75} />
    </Art>
  );
}

export function Bird({ size, style, color = T.blue, deep = T.blueDeep }) {
  return (
    <Art size={size} style={style}>
      <Ellipse cx="46" cy="58" rx="30" ry="26" fill={color} />
      <Circle cx="64" cy="34" r="17" fill={color} />
      <Path d="M78 32 l14 5 l-14 6 z" fill={T.accent} />
      <Circle cx="68" cy="30" r="3.5" fill={T.ink} />
      <Path d="M30 52 q16 -4 26 10 q-16 12 -26 -10 z" fill={deep} />
      <Path d="M16 62 l-12 8 l14 2 z" fill={deep} />
      <Path d="M46 84 v8 M56 84 v8" stroke={T.accent} strokeWidth="4" strokeLinecap="round" />
    </Art>
  );
}

export function Beetle({ size, style, color = T.pink, deep = T.pinkDeep }) {
  return (
    <Art size={size} style={style}>
      <Path d="M34 22 L24 10 M66 22 L76 10" stroke={T.line} strokeWidth="3.5" strokeLinecap="round" />
      <Circle cx="24" cy="9" r="4" fill={T.ink} />
      <Circle cx="76" cy="9" r="4" fill={T.ink} />
      <Path d="M18 56 L4 46 M18 68 L4 74 M82 56 L96 46 M82 68 L96 74" stroke={T.line} strokeWidth="3.5" strokeLinecap="round" />
      <Ellipse cx="50" cy="60" rx="33" ry="32" fill={color} />
      <Path d="M50 28 V92" stroke={T.line} strokeWidth="2.5" />
      <Circle cx="34" cy="50" r="6" fill={deep} />
      <Circle cx="66" cy="56" r="7" fill={deep} />
      <Circle cx="42" cy="72" r="5" fill={deep} />
      <Ellipse cx="50" cy="26" rx="17" ry="13" fill={T.ink} />
    </Art>
  );
}
