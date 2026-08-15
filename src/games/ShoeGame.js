import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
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
const SHOES = [
  { body: T.sky, deep: T.skyDeep },
  { body: T.blush, deep: T.blushDeep },
  { body: T.sage, deep: T.sageDeep },
  { body: T.butter, deep: T.butterDeep },
];
const LACE = "#FFFDF8";
const ROWS = 5; // eyelet rows → 4 zig-zag segments
const SEGS = ROWS - 1;
const EAR_MIN = 46; // drag height needed to keep a bunny ear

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
  const shoeTop = h * 0.38;
  const bodyH = s(190);
  const Lx = cx - SHOE_W / 2 + s(56);
  const Rx = cx + SHOE_W / 2 - s(56);
  const rowY = (i) => shoeTop + s(30) + i * ((bodyH - s(60)) / (ROWS - 1));
  const eyelet = (i) => (i % 2 === 0 ? { x: Lx, y: rowY(i) } : { x: Rx, y: rowY(i) }); // zig-zag L→R→L→R
  const collarY = shoeTop - 6;
  const anchorL = { x: cx - 46, y: collarY };
  const anchorR = { x: cx + 46, y: collarY };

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
      {/* shoe body */}
      <View
        pointerEvents="none"
        style={[
          styles.body,
          {
            left: cx - SHOE_W / 2,
            top: shoeTop,
            width: SHOE_W,
            height: bodyH,
            backgroundColor: shoe.body,
            borderColor: shoe.deep,
          },
        ]}
      >
        <View style={[styles.tongue, { backgroundColor: shoe.deep }]} />
        <View style={[styles.toeCap, { backgroundColor: shoe.deep }]} />
      </View>
      {/* sole */}
      <View
        pointerEvents="none"
        style={[styles.sole, { left: cx - SHOE_W / 2 - 8, top: shoeTop + bodyH - 6, width: SHOE_W + 16 }]}
      >
        <View style={styles.soleTread} />
      </View>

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
              style={[styles.knot, { left: cx - 13, top: collarY - 12, opacity: 0.35 + cinch * 0.65 }]}
            />
          )}
          {done && (
            <>
              <Text pointerEvents="none" style={{ position: "absolute", left: cx - 92, top: collarY - 96, fontSize: 26 }}>✨</Text>
              <Text pointerEvents="none" style={{ position: "absolute", left: cx + 62, top: collarY - 80, fontSize: 22 }}>✨</Text>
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
  body: {
    position: "absolute",
    borderTopLeftRadius: 64,
    borderTopRightRadius: 64,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 5,
    overflow: "hidden",
  },
  tongue: { position: "absolute", alignSelf: "center", top: 0, width: 130, height: "100%", opacity: 0.25 },
  toeCap: {
    position: "absolute",
    bottom: -20,
    alignSelf: "center",
    width: "92%",
    height: 58,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
    opacity: 0.4,
  },
  sole: {
    position: "absolute",
    height: 38,
    borderRadius: 19,
    backgroundColor: T.wood,
    borderWidth: 4,
    borderColor: "#C4AC88",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  soleTread: { height: 5, borderRadius: 3, backgroundColor: "#C4AC88", opacity: 0.7 },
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
