import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Ellipse, Rect } from "react-native-svg";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { RoomScene } from "../scenes";

/* GAME 9 — TIE THE SHOE (v2)
   Real motions all the way through:
   1. Drag the lace tip from eyelet to eyelet to thread the shoe.
   2. Drag each lace end UP to pull out a bunny ear.
   3. Wiggle the loops to snug the bow tight.
   A new sneaker colour every time. */
/* Pastels but a notch stronger than the theme tints, so the toe cap,
   collar and heel band actually read against the body colour. */
const SHOES = [
  { body: "#A5CBE7", deep: "#5B8DB8" },
  { body: "#F2BBAA", deep: "#CE7B62" },
  { body: "#B5D8A8", deep: "#7BA96B" },
  { body: "#F6DE9C", deep: "#D4A94E" },
];
const LACE = "#FFFDF8";
const ROWS = 5; // eyelet rows → 4 zig-zag segments
const SEGS = ROWS - 1;
const EAR_MIN = 46; // drag height needed to keep a bunny ear

/* The sneaker seen from above — the kid's own view while tying. Collar
   (ankle opening) at the top where the bow goes, lacing panel down the
   instep, rounded toe at the bottom. viewBox is 228×330; callers map
   shoeTop→y56 and shoeTop+bodyH→y256 so the eyelet grid lands on the
   vamp panel. */
function SneakerBody({ left, top, w, h, tilt, body, deep }) {
  return (
    <Svg
      pointerEvents="none"
      width={w}
      height={h}
      viewBox="0 0 228 330"
      preserveAspectRatio="none"
      style={{ position: "absolute", left, top, transform: [{ rotate: `${tilt}deg` }] }}
    >
      {/* rubber sole rim peeking out around the upper */}
      <Path
        d="M58 24 C72 0 156 0 170 24 C188 46 198 68 203 96 C212 142 216 192 216 236 C216 280 204 310 168 320 Q114 330 60 320 C24 310 12 280 12 236 C12 192 16 142 25 96 C30 68 40 46 58 24 Z"
        fill={LACE}
        stroke={deep}
        strokeWidth={4}
      />
      {/* upper: narrow heel widening to the ball, flat rounded toe */}
      <Path
        d="M66 34 C78 14 150 14 162 34 C178 54 188 72 193 96 C201 140 206 190 206 234 C206 272 196 300 162 308 Q114 316 66 308 C32 300 22 272 22 234 C22 190 27 140 35 96 C40 72 50 54 66 34 Z"
        fill={body}
        stroke={deep}
        strokeWidth={5}
      />
      {/* heel band around the collar */}
      <Path
        d="M66 34 C78 14 150 14 162 34 C170 44 176 54 180 66 Q114 84 48 66 C52 54 58 44 66 34 Z"
        fill={deep}
        opacity={0.3}
      />
      {/* toe cap */}
      <Path
        d="M25 244 Q114 212 203 244 C202 272 194 298 162 307 Q114 315 66 307 C34 298 24 272 25 244 Z"
        fill={deep}
        opacity={0.5}
      />
      {/* stitching around the toe cap */}
      <Path
        d="M30 252 Q114 220 198 252"
        fill="none"
        stroke={LACE}
        strokeWidth={3}
        strokeDasharray="9 7"
        strokeLinecap="round"
        opacity={0.8}
      />
      {/* vamp — the lacing panel the eyelets sit on */}
      <Path
        d="M76 70 L152 70 C166 70 174 80 176 96 L190 220 C192 240 180 250 164 252 L64 252 C48 250 36 240 38 220 L52 96 C54 80 62 70 76 70 Z"
        fill={LACE}
        opacity={0.5}
      />
      <Path
        d="M76 70 L152 70 C166 70 174 80 176 96 L190 220 C192 240 180 250 164 252 L64 252 C48 250 36 240 38 220 L52 96 C54 80 62 70 76 70 Z"
        fill="none"
        stroke={deep}
        strokeWidth={3}
        opacity={0.65}
      />
      {/* tongue peeking out above the panel */}
      <Rect x={86} y={50} width={56} height={30} rx={14} fill={deep} opacity={0.6} />
      {/* heel tab */}
      <Rect x={102} y={8} width={24} height={14} rx={7} fill={deep} />
      {/* collar — the ankle opening */}
      <Ellipse cx={114} cy={44} rx={48} ry={17} fill={T.card} stroke={deep} strokeWidth={4.5} />
      <Ellipse cx={114} cy={46} rx={33} ry={10} fill={deep} opacity={0.4} />
    </Svg>
  );
}

/* a lace segment drawn between two points */
function LaceBar({ from, to, opacity = 1 }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (from.x + to.x) / 2 - len / 2,
        top: (from.y + to.y) / 2 - 6,
        width: len,
        height: s(12),
        borderRadius: s(6),
        backgroundColor: LACE,
        opacity,
        transform: [{ rotate: `${ang}deg` }],
        shadowColor: T.ink,
        shadowOpacity: 0.1,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
      }}
    />
  );
}

export function ShoeGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [shoeIdx, setShoeIdx] = useState(0);
  const [seg, setSeg] = useState(0); // committed zig-zag segments
  const [live, setLive] = useState(null); // finger pos while threading
  const [earL, setEarL] = useState(0); // 0 = none, else loop height
  const [earR, setEarR] = useState(0);
  const [earDrag, setEarDrag] = useState(null); // { side, h }
  const [cinch, setCinch] = useState(0);
  const cyclingRef = useRef(false);
  const dragModeRef = useRef(null); // "thread" | "earL" | "earR" | "cinch"
  const lastXRef = useRef(null);

  const shoe = SHOES[shoeIdx % SHOES.length];
  const phase =
    seg < SEGS ? "thread" : !(earL && earR) ? "ears" : cinch < 1 ? "cinch" : "done";

  // ---- geometry ----
  const { w, h } = dims;
  const cx = w / 2;
  const SHOE_W = Math.min(w * 0.84, s(330));
  const shoeTop = h * 0.36;
  const bodyH = s(230);
  const Lx = cx - SHOE_W / 2 + s(100);
  const Rx = cx + SHOE_W / 2 - s(100);
  // Sneaker art frame: eyelet columns sit at viewBox x 48/180 (66 units
  // off center) and the grid spans viewBox y 56→256, so px-per-unit is
  // derived per axis and the Svg stretches (preserveAspectRatio="none").
  const shoeUX = (SHOE_W / 2 - s(100)) / 66; // horizontal px per unit
  const shoeUY = bodyH / 200; // vertical px per unit
  // The whole sneaker sits tilted like a shoe dropped on the floor; the
  // Svg rotates around its own center, so every gameplay point rotates
  // around that same center to stay glued to the art.
  const TILT = 18;
  const tiltRad = (TILT * Math.PI) / 180;
  const tiltC = { x: cx, y: shoeTop + (330 / 2 - 56) * shoeUY };
  const tiltP = (p) => ({
    x: tiltC.x + (p.x - tiltC.x) * Math.cos(tiltRad) - (p.y - tiltC.y) * Math.sin(tiltRad),
    y: tiltC.y + (p.x - tiltC.x) * Math.sin(tiltRad) + (p.y - tiltC.y) * Math.cos(tiltRad),
  });
  const rowY = (i) => shoeTop + s(30) + i * ((bodyH - s(60)) / (ROWS - 1));
  const eyelet = (i) => tiltP(i % 2 === 0 ? { x: Lx, y: rowY(i) } : { x: Rx, y: rowY(i) }); // zig-zag L→R→L→R
  const collarTop = tiltP({ x: cx, y: shoeTop - 6 });
  const collarY = collarTop.y;
  const anchorL = tiltP({ x: cx - 46, y: shoeTop - 6 });
  const anchorR = tiltP({ x: cx + 46, y: shoeTop - 6 });

  const geomRef = useRef({});
  geomRef.current = { eyelet, anchorL, anchorR, seg, earL, earR, phase };

  const tip = seg < SEGS ? eyelet(seg) : null; // where the lace tip rests
  const target = seg < SEGS ? eyelet(seg + 1) : null;

  const pan = useStagePan(
    (x, y) => {
      if (cyclingRef.current) return;
      const g = geomRef.current;
      const mode = dragModeRef.current;
      if (!mode) {
        // decide what this touch is grabbing
        if (g.phase === "thread") {
          const t = g.eyelet(g.seg);
          if (Math.hypot(t.x - x, t.y - y) < 84) dragModeRef.current = "thread";
        } else if (g.phase === "ears") {
          const dL = Math.hypot(g.anchorL.x - x, g.anchorL.y - y);
          const dR = Math.hypot(g.anchorR.x - x, g.anchorR.y - y);
          if (!g.earL && dL < 90 && dL <= dR) dragModeRef.current = "earL";
          else if (!g.earR && dR < 90) dragModeRef.current = "earR";
        } else if (g.phase === "cinch") {
          dragModeRef.current = "cinch";
          lastXRef.current = x;
        }
        if (!dragModeRef.current) return;
      }
      if (dragModeRef.current === "thread") {
        setLive({ x, y });
      } else if (dragModeRef.current === "earL" || dragModeRef.current === "earR") {
        const anchor = dragModeRef.current === "earL" ? geomRef.current.anchorL : geomRef.current.anchorR;
        const hgt = Math.max(0, Math.min(96, anchor.y - y));
        setEarDrag({ side: dragModeRef.current, h: hgt });
      } else if (dragModeRef.current === "cinch") {
        const dx = Math.abs(x - (lastXRef.current ?? x));
        lastXRef.current = x;
        setCinch((c) => {
          const next = Math.min(1, c + dx / 260);
          if (Math.floor(next * 4) !== Math.floor(c * 4) && next < 1) fx("drop");
          return next;
        });
      }
    },
    () => {
      const mode = dragModeRef.current;
      dragModeRef.current = null;
      lastXRef.current = null;
      if (cyclingRef.current) return;
      if (mode === "thread") {
        setLive((pos) => {
          if (pos) {
            const g = geomRef.current;
            const t = g.eyelet(g.seg + 1);
            if (Math.hypot(t.x - pos.x, t.y - pos.y) < 56) {
              fx("pop");
              setSeg((n) => n + 1);
            }
          }
          return null;
        });
      } else if (mode === "earL" || mode === "earR") {
        setEarDrag((d) => {
          if (d && d.h >= EAR_MIN) {
            fx("pop");
            if (d.side === "earL") setEarL(d.h);
            else setEarR(d.h);
          }
          return null;
        });
      }
    }
  );

  // bow snug → celebrate → fresh sneaker
  useEffect(() => {
    if (cinch >= 1 && !cyclingRef.current) {
      cyclingRef.current = true;
      fx("complete");
      onDone("shoe");
      setTimeout(() => {
        setSeg(0);
        setEarL(0);
        setEarR(0);
        setEarDrag(null);
        setCinch(0);
        setShoeIdx((i) => i + 1);
        cyclingRef.current = false;
      }, 1800);
    }
  }, [cinch, onDone]);

  const done = phase === "done";
  const prompts = {
    thread: "Drag the lace to the next hole",
    ears: earL || earR ? "Now pull up the other ear" : "Pull a lace end up — bunny ears!",
    cinch: "Wiggle the loops to make it snug",
    done: "You tied the shoe! 👟",
  };

  // committed zig-zag segments
  const committed = [];
  for (let i = 0; i < seg; i++) committed.push([eyelet(i), eyelet(i + 1)]);

  // ear rendering values (live drag or committed, snugged by cinch)
  const earHgt = (side) => {
    if (earDrag && earDrag.side === side) return earDrag.h;
    const base = side === "earL" ? earL : earR;
    return base * (1 - cinch * 0.3);
  };
  const earShift = cinch * 20; // loops settle toward the knot as it snugs

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <RoomScene w={w} h={h} floorY={shoeTop + bodyH + s(30)} wall={T.pink} decor="hooks" />
      {/* shoe body — top-down sneaker; viewBox maps shoeTop→y56, shoeTop+bodyH→y256 */}
      <SneakerBody
        left={cx - 114 * shoeUX}
        top={shoeTop - 56 * shoeUY}
        w={228 * shoeUX}
        h={330 * shoeUY}
        tilt={TILT}
        body={shoe.body}
        deep={shoe.deep}
      />

      {/* committed lace segments */}
      {committed.map(([a, b], i) => (
        <LaceBar key={i} from={a} to={b} />
      ))}

      {/* live threading segment + tip */}
      {phase === "thread" && tip && (
        <>
          {live && <LaceBar from={tip} to={live} opacity={0.8} />}
          {/* target eyelet glow */}
          <View
            pointerEvents="none"
            style={[styles.targetGlow, { left: target.x - 20, top: target.y - 20, borderColor: shoe.deep }]}
          />
          {/* the lace tip (aglet) */}
          <View
            pointerEvents="none"
            style={[
              styles.aglet,
              { left: (live ? live.x : tip.x) - 15, top: (live ? live.y : tip.y) - 15 },
            ]}
          />
        </>
      )}

      {/* eyelets on top */}
      {Array.from({ length: ROWS }).map((_, i) => {
        const e = eyelet(i);
        return (
          <View
            key={i}
            pointerEvents="none"
            style={[styles.eyelet, { left: e.x - 9, top: e.y - 9, borderColor: shoe.deep }]}
          />
        );
      })}

      {/* lace ends / bunny ears at the collar */}
      {phase !== "thread" && (
        <>
          {["earL", "earR"].map((side) => {
            const anchor = side === "earL" ? anchorL : anchorR;
            const hgt = earHgt(side);
            const madeOrDragging = hgt > 2;
            const shift = side === "earL" ? earShift : -earShift;
            return (
              <View key={side} pointerEvents="none">
                {madeOrDragging ? (
                  <View
                    style={[
                      styles.earLoop,
                      {
                        left: anchor.x - 26 + shift,
                        top: anchor.y - hgt,
                        height: hgt + 8,
                        transform: [{ rotate: side === "earL" ? "-10deg" : "10deg" }],
                      },
                    ]}
                  />
                ) : (
                  /* dangling lace end, waiting to be pulled up */
                  <View style={[styles.dangleEnd, { left: anchor.x - 5, top: anchor.y - 4 }]}>
                    <View style={styles.dangleLace} />
                    <View style={styles.dangleAglet} />
                  </View>
                )}
              </View>
            );
          })}
          {/* knot forms as the bow snugs */}
          {(phase === "cinch" || done) && (
            <View
              pointerEvents="none"
              style={[styles.knot, { left: collarTop.x - 13, top: collarY - 12, opacity: 0.35 + cinch * 0.65 }]}
            />
          )}
          {done && (
            <>
              <Text pointerEvents="none" style={{ position: "absolute", left: collarTop.x - 92, top: collarY - 96, fontSize: 26 }}>✨</Text>
              <Text pointerEvents="none" style={{ position: "absolute", left: collarTop.x + 62, top: collarY - 80, fontSize: 22 }}>✨</Text>
            </>
          )}
        </>
      )}

      <Prompt>{prompts[phase]}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  eyelet: {
    position: "absolute",
    width: s(18),
    height: s(18),
    borderRadius: s(9),
    backgroundColor: T.card,
    borderWidth: 4,
  },
  targetGlow: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderStyle: "dashed",
    opacity: 0.75,
  },
  aglet: {
    position: "absolute",
    width: s(30),
    height: s(30),
    borderRadius: s(15),
    backgroundColor: T.clayDeep,
    borderWidth: 5,
    borderColor: LACE,
    shadowColor: T.ink,
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 5,
  },
  earLoop: {
    position: "absolute",
    width: s(52),
    borderRadius: s(26),
    borderWidth: s(11),
    borderColor: LACE,
    backgroundColor: "transparent",
    shadowColor: T.ink,
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  dangleEnd: { position: "absolute", alignItems: "center" },
  dangleLace: { width: 10, height: 34, borderRadius: 5, backgroundColor: LACE },
  dangleAglet: { width: 14, height: 14, borderRadius: 7, backgroundColor: T.clayDeep, marginTop: -2 },
  knot: {
    position: "absolute",
    width: 26,
    height: 24,
    borderRadius: 9,
    backgroundColor: LACE,
    borderWidth: 3,
    borderColor: "rgba(76,67,58,0.3)",
    zIndex: 4,
  },
});
