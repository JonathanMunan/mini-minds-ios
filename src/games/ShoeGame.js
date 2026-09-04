import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Ellipse, Rect } from "react-native-svg";
import { T } from "../theme";
import { M } from "../minimal";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";

/* GAME 9: TIE THE SHOE (v2)
   Real motions all the way through:
   1. Drag the lace tip from eyelet to eyelet to thread the shoe.
   2. Drag each lace end UP to pull out a bunny ear.
   3. Wiggle the loops to snug the bow tight.
   A new sneaker colour every time. */
/* The shoe wears the same four colours as everything else. They are a
   good deal stronger than the pastels this used to use, which is what a
   single flat shape needs to hold a screen on its own. */
const SHOES = [
  { body: M.blue.fill, deep: M.blue.deep },
  { body: M.red.fill, deep: M.red.deep },
  { body: M.green.fill, deep: M.green.deep },
  { body: M.yellow.fill, deep: M.yellow.deep },
];
const LACE = "#FFFDF8";
const SOLE = "#DFD8C9";  // the rubber rim, one tone off the sand
const PANEL = "#FBF7EE"; // the lacing panel the eyelets sit on
const ROWS = 5; // eyelet rows → 4 zig-zag segments
const SEGS = ROWS - 1;
const EAR_MIN = 46; // drag height needed to keep a bunny ear

/* The sneaker seen from above, the kid's own view while tying. Collar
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
      {/* Six flat shapes, no outlines and no stitching. The old sneaker
          carried a stroke on every layer plus a dashed toe seam, and all
          that line work read as noise rather than as detail. */}

      {/* the sole, as a rim just proud of the upper all the way round */}
      <Path
        d="M61 31 C75 3 153 3 167 31 C182 53 190 77 194 104 C198 138 196 169 196 193 C200 219 209 237 212 259 C215 296 201 315 167 323 Q114 333 60 323 C25 316 10 296 13 257 C17 231 28 208 34 178 C32 157 28 132 32 102 C36 76 45 53 61 31 Z"
        fill={SOLE}
      />
      {/* The upper. A shoe from above is narrow at the heel, pulled in at
          the arch and widest at the ball; putting that waist back is most
          of what makes this read as a shoe rather than as a case. */}
      <Path
        d="M70 40 C82 16 146 16 158 40 C172 60 180 80 184 106 C188 138 186 168 186 192 C190 218 199 236 202 258 C205 290 193 306 160 312 Q114 320 66 312 C32 306 19 288 22 256 C26 230 38 208 44 178 C42 156 38 132 42 104 C46 80 55 60 70 40 Z"
        fill={body}
      />
      {/* toe cap, a band across the front rather than half the shoe */}
      <Path
        d="M48 268 Q114 246 180 268 C182 290 172 304 156 309 Q114 316 72 309 C56 304 46 290 48 268 Z"
        fill={deep}
      />
      {/* The tongue. This used to be a broad pale panel filling most of
          the shoe, with the eyelets sitting on it; on a real shoe that
          pale strip is the tongue, it is narrow, and the eyelets sit on
          the coloured upper either side of it. That one correction is
          what stopped this reading as a case with a lid. */}
      <Path
        d="M96 50 L132 50 C138 50 141 56 141 64 L143 198 C143 208 138 214 130 214 L98 214 C90 214 85 208 85 198 L87 64 C87 56 90 50 96 50 Z"
        fill={PANEL}
      />
      {/* The ankle opening. Filled with sand it merged with the cream
          tongue below and the two read as one keyhole. It is the dark
          inside of the shoe, and the tongue coming out from under it is
          what settles what the whole picture is. */}
      <Ellipse cx={114} cy={46} rx={44} ry={18} fill={deep} />
      <Ellipse cx={114} cy={48} rx={33} ry={12} fill="#39352F" opacity={0.4} />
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
  const shoeTop = h * 0.36;
  const bodyH = s(230);
  /* Sneaker art frame. This used to derive the scale FROM the eyelet
     spacing, which meant the eyelets always sat 66 units off centre and
     the lacing panel had to be wide enough to hold them: two thirds of
     the shoe's width, so the shoe read as a case with a lid rather than
     as a shoe. Scale now comes from the shoe's own width, and the eyelet
     columns are placed from it, so the panel can be a strip down the
     instep the way it is on a real shoe.

     The grid spans viewBox y 56→256, so px-per-unit is derived per axis
     and the Svg stretches (preserveAspectRatio="none"). */
  const shoeUY = bodyH / 200; // vertical px per unit
  /* Uniform. The art is drawn 228x330 and has to keep that shape: taking
     the horizontal scale from a separate target width stretched the shoe
     sideways, which is what made it squat and lumpy. */
  const shoeUX = shoeUY;
  const EYE_U = 36; // eyelet columns, in viewBox units either side of centre
  const Lx = cx - EYE_U * shoeUX;
  const Rx = cx + EYE_U * shoeUX;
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
    ears: earL || earR ? "Now pull up the other ear" : "Pull a lace end up for bunny ears!",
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
      {/* shoe body, top-down sneaker; viewBox maps shoeTop→y56, shoeTop+bodyH→y256 */}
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
