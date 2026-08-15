import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import Svg, { Rect, Circle, Ellipse, Path, Line, Defs, LinearGradient, Stop } from "react-native-svg";
import { T } from "./theme";
import { s } from "./layout";

/* ------------------------------------------------------------------
   MINI MINDS — scene system

   Full illustrated environments behind every game, in the brand
   language: pastel walls, wood floors, 2px ink accents, white window
   frames. One generic RoomScene covers all indoor games (decor picks
   the room); GardenScene is the outdoor world.

   Scenes are pure backdrops: absolute-fill, pointerEvents="none",
   drawn once per mount. Games pass their measured {w,h} plus the
   floor line their existing physics already use, so the artwork
   always agrees with the gameplay geometry.
------------------------------------------------------------------- */

const INK = T.ink;
const PLANK = 72;

/* ---------- shared pieces ---------- */

function Window({ x, y, w, h, curtain = T.pink, night = false }) {
  const px = w / 2;
  return (
    <>
      {/* frame */}
      <Rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      {/* panes */}
      <Rect x={x} y={y} width={w} height={h} rx={6} fill={night ? "#3B4A63" : T.blue} />
      <Line x1={x + px} y1={y} x2={x + px} y2={y + h} stroke="#FFFFFF" strokeWidth={4} />
      <Line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#FFFFFF" strokeWidth={4} />
      {night ? (
        <>
          <Circle cx={x + w * 0.3} cy={y + h * 0.3} r={w * 0.12} fill={T.yellow} />
          <Circle cx={x + w * 0.72} cy={y + h * 0.62} r={2.5} fill="#FFFFFF" />
          <Circle cx={x + w * 0.6} cy={y + h * 0.25} r={2} fill="#FFFFFF" />
        </>
      ) : (
        <>
          <Circle cx={x + w * 0.68} cy={y + h * 0.3} r={w * 0.14} fill={T.yellow} />
          <Ellipse cx={x + w * 0.32} cy={y + h * 0.6} rx={w * 0.2} ry={w * 0.1} fill="#FFFFFF" opacity={0.9} />
        </>
      )}
      {/* curtains */}
      <Path d={`M ${x - 8} ${y - 8} q 14 ${h * 0.55} 0 ${h + 14} l -10 0 l 0 ${-h - 14} z`} fill={curtain} stroke={INK} strokeWidth={2} />
      <Path d={`M ${x + w + 8} ${y - 8} q -14 ${h * 0.55} 0 ${h + 14} l 10 0 l 0 ${-h - 14} z`} fill={curtain} stroke={INK} strokeWidth={2} />
      {/* sill */}
      <Rect x={x - 14} y={y + h + 6} width={w + 28} height={9} rx={4.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
    </>
  );
}

function Floor({ w, floorY, h }) {
  const planks = Math.ceil(w / PLANK) + 1;
  return (
    <>
      <Rect x={0} y={floorY} width={w} height={h - floorY} fill={T.wood} />
      {Array.from({ length: planks }).map((_, i) => (
        <Line
          key={i}
          x1={i * PLANK + (i % 2 ? PLANK / 2 : 0)}
          y1={floorY}
          x2={i * PLANK}
          y2={h}
          stroke={T.woodDeep}
          strokeWidth={1.5}
          opacity={0.35}
        />
      ))}
      {/* skirting */}
      <Rect x={0} y={floorY - 8} width={w} height={8} fill="#FFFFFF" opacity={0.7} />
      <Line x1={0} y1={floorY} x2={w} y2={floorY} stroke={INK} strokeWidth={2} opacity={0.5} />
    </>
  );
}

function Rug({ cx, cy, rx, ry, color = T.yellow }) {
  return (
    <>
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} stroke={INK} strokeWidth={2} opacity={0.9} />
      <Ellipse cx={cx} cy={cy} rx={rx * 0.66} ry={ry * 0.62} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.35} />
    </>
  );
}

function Bunting({ w, y = 26 }) {
  const cols = [T.pink, T.blue, T.yellow, T.purple];
  const n = Math.ceil(w / 74);
  return (
    <>
      <Path d={`M -4 ${y} Q ${w / 2} ${y + 26} ${w + 4} ${y}`} fill="none" stroke={INK} strokeWidth={2} />
      {Array.from({ length: n }).map((_, i) => {
        const fx = (i + 0.5) * (w / n);
        const fy = y + 10 + Math.sin((i / n) * Math.PI) * 15;
        return (
          <Path
            key={i}
            d={`M ${fx - 13} ${fy} L ${fx + 13} ${fy} L ${fx} ${fy + 25} Z`}
            fill={cols[i % 4]}
            stroke={INK}
            strokeWidth={2}
          />
        );
      })}
    </>
  );
}

function WashingMachine({ x, y, size = 108 }) {
  return (
    <>
      <Rect x={x} y={y} width={size} height={size * 1.12} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <Circle cx={x + size / 2} cy={y + size * 0.62} r={size * 0.34} fill={T.blue} stroke={INK} strokeWidth={2} />
      <Circle cx={x + size / 2} cy={y + size * 0.62} r={size * 0.22} fill={T.blueDeep} opacity={0.5} />
      <Circle cx={x + size * 0.2} cy={y + size * 0.14} r={5} fill={T.accent} />
      <Rect x={x + size * 0.42} y={y + size * 0.09} width={size * 0.42} height={9} rx={4.5} fill={T.yellow} stroke={INK} strokeWidth={1.5} />
    </>
  );
}

function Mirror({ cx, cy, r }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={r + 8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <Circle cx={cx} cy={cy} r={r} fill={T.blue} opacity={0.45} />
      <Path d={`M ${cx - r * 0.5} ${cy - r * 0.62} q ${r * 0.34} ${-r * 0.26} ${r * 0.66} 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
    </>
  );
}

function Hooks({ x, y }) {
  return (
    <>
      <Rect x={x} y={y} width={150} height={10} rx={5} fill={T.woodDeep} stroke={INK} strokeWidth={2} />
      {[26, 75, 124].map((dx) => (
        <Path key={dx} d={`M ${x + dx} ${y + 10} q 0 16 10 18`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ))}
      {/* a little hat on the first hook */}
      <Ellipse cx={x + 32} cy={y + 44} rx={22} ry={7} fill={T.yellow} stroke={INK} strokeWidth={2} />
      <Path d={`M ${x + 18} ${y + 42} a 14 13 0 0 1 28 0 z`} fill={T.yellow} stroke={INK} strokeWidth={2} />
    </>
  );
}

function Wardrobe({ w, y }) {
  return (
    <>
      <Line x1={w * 0.12} y1={y} x2={w * 0.88} y2={y} stroke={T.woodDeep} strokeWidth={7} strokeLinecap="round" />
      <Line x1={w * 0.12} y1={y} x2={w * 0.88} y2={y} stroke={INK} strokeWidth={1.5} opacity={0.4} />
      {[0.24, 0.76].map((fx) => (
        <React.Fragment key={fx}>
          <Path d={`M ${w * fx} ${y + 4} q 6 -12 12 0`} stroke={INK} strokeWidth={2.5} fill="none" />
          <Path
            d={`M ${w * fx - 26} ${y + 30} q 32 -30 64 0 z`}
            fill={fx < 0.5 ? T.pink : T.blue}
            stroke={INK}
            strokeWidth={2}
            transform={`translate(${-13},0)`}
          />
        </React.Fragment>
      ))}
    </>
  );
}

function Counter({ x, y, w }) {
  return (
    <>
      <Rect x={x} y={y} width={w} height={12} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <Rect x={x + 8} y={y + 12} width={w - 16} height={54} rx={8} fill={T.pink} stroke={INK} strokeWidth={2} />
      <Circle cx={x + w / 2} cy={y + 40} r={4.5} fill={INK} opacity={0.55} />
    </>
  );
}

/* ---------- the generic room ---------- */
export function RoomScene({
  w,
  h,
  floorY,
  wall = T.yellow,
  tiles = false,
  decor = null, // "bunting" | "machine" | "mirror" | "hooks" | "wardrobe" | "counter"
  window: win = null, // { x, y, w, h, night }
  rug = null, // { cx, cy, rx, ry, color }
  mirror = null, // { cx, cy, r } when decor === "mirror"
}) {
  if (w <= 1) return null;
  const tileN = tiles ? Math.ceil(w / 56) : 0;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
      <Svg width={w} height={h}>
        {/* wall */}
        <Rect x={0} y={0} width={w} height={floorY} fill={wall} />
        {/* subtle wall texture: dots or tiles */}
        {tiles
          ? Array.from({ length: tileN }).map((_, i) => (
              <Line key={`v${i}`} x1={i * 56} y1={0} x2={i * 56} y2={floorY} stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
            ))
          : Array.from({ length: Math.ceil(w / 110) * 3 }).map((_, i) => {
              const gx = ((i * 97) % w) + 18;
              const gy = ((i * 61) % Math.max(1, floorY - 60)) + 24;
              return <Circle key={`d${i}`} cx={gx} cy={gy} r={3} fill="#FFFFFF" opacity={0.55} />;
            })}
        {tiles &&
          Array.from({ length: Math.ceil(floorY / 56) + 1 }).map((_, i) => (
            <Line key={`h${i}`} x1={0} y1={i * 56} x2={w} y2={i * 56} stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
          ))}

        <Floor w={w} floorY={floorY} h={h} />

        {rug && <Rug {...rug} />}
        {win && <Window {...win} />}
        {decor === "bunting" && <Bunting w={w} />}
        {decor === "machine" && <WashingMachine x={w - s(130)} y={floorY - s(122)} size={s(104)} />}
        {decor === "mirror" && mirror && <Mirror {...mirror} />}
        {decor === "hooks" && <Hooks x={w * 0.08} y={h * 0.1} />}
        {decor === "wardrobe" && <Wardrobe w={w} y={h * 0.13} />}
        {decor === "counter" && <Counter x={w * 0.05} y={floorY - 66} w={w * 0.34} />}
      </Svg>
    </View>
  );
}

/* ---------- the garden ---------- */
export function GardenScene({ w, h, soilY }) {
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: 14000, useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 14000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [drift]);

  if (w <= 1) return null;
  const fenceY = soilY - s(64);
  const posts = Math.ceil(w / s(46));
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="mmSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={T.blue} />
            <Stop offset="1" stopColor={T.bg} />
          </LinearGradient>
        </Defs>
        {/* sky */}
        <Rect x={0} y={0} width={w} height={soilY} fill="url(#mmSky)" />
        {/* sun */}
        <Circle cx={w * 0.85} cy={h * 0.12} r={s(34)} fill={T.yellow} stroke={INK} strokeWidth={2} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const r1 = s(42);
          const r2 = s(52);
          const rad = (a * Math.PI) / 180;
          return (
            <Line
              key={a}
              x1={w * 0.85 + Math.cos(rad) * r1}
              y1={h * 0.12 + Math.sin(rad) * r1}
              x2={w * 0.85 + Math.cos(rad) * r2}
              y2={h * 0.12 + Math.sin(rad) * r2}
              stroke={T.yellowDeep}
              strokeWidth={4}
              strokeLinecap="round"
            />
          );
        })}
        {/* hills */}
        <Ellipse cx={w * 0.14} cy={soilY + s(30)} rx={w * 0.5} ry={s(96)} fill={T.purple} opacity={0.8} />
        <Ellipse cx={w * 0.9} cy={soilY + s(40)} rx={w * 0.55} ry={s(110)} fill={T.blueDeep} opacity={0.45} />
        {/* fence */}
        {Array.from({ length: posts }).map((_, i) => (
          <Rect key={i} x={i * s(46) + s(8)} y={fenceY} width={s(11)} height={s(58)} rx={s(5)} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
        ))}
        <Rect x={0} y={fenceY + s(14)} width={w} height={s(8)} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
        {/* soil */}
        <Rect x={0} y={soilY} width={w} height={h - soilY} fill={T.soil} />
        <Rect x={0} y={soilY - s(6)} width={w} height={s(6)} fill={T.blueDeep} opacity={0.5} />
      </Svg>
      {/* drifting clouds */}
      {[{ y: h * 0.07, sc: 1, from: -60, to: 40 }, { y: h * 0.2, sc: 0.7, from: 30, to: -50 }].map((c, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: w * (i === 0 ? 0.14 : 0.5),
            top: c.y,
            transform: [
              { translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [c.from, c.to] }) },
              { scale: c.sc },
            ],
          }}
        >
          <Svg width={110} height={50}>
            <Ellipse cx={40} cy={32} rx={38} ry={17} fill="#FFFFFF" />
            <Ellipse cx={68} cy={24} rx={28} ry={15} fill="#FFFFFF" />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}
