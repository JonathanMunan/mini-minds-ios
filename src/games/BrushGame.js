import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { T } from "../theme";
import { M, resting } from "../minimal";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Toothbrush, Toothpaste, Cup } from "../art";

/* GAME 4: BRUSH THEIR TEETH

     paste:  pick the brush up and dab it on the toothpaste
     brush:  scrub every tooth clean
     rinse:  take the cup up for a drink
     swish:  wiggle it side to side, and watch the cheeks puff

   Then the next friend hops up.

   This used to be the whole dental routine in seven stages: floss,
   brush, turn the tap, fill the cup, carry it up, swish, spit. Four of
   those seven existed only to rinse, and flossing asked a two-year-old
   to hit the gap between two named teeth, the smallest target anywhere
   in the app.

   Four beats is the size that works. Each one is a single gesture and
   none of them needs precision: pick up and dab, scrub, carry, wiggle.
   What is gone is the machinery around the rinsing, not the routine.
   Picking the brush up off the sink and touching it to the paste is
   also how the brush gets into your hand, so the first beat doubles as
   the hand-off into the second. */

const FRIENDS = [
  /* Every skin has to hold its own against sand now that no face has an
     outline round it, so these are a step deeper than the old pastels. */
  { name: "Milo", skin: "#F3D06B", teeth: 7, ears: null },
  { name: "Bunny", skin: "#E9D6D0", teeth: 6, ears: "bunny", earColor: "#D6BBB4" },
  { name: "Dino", skin: M.green.fill, teeth: 8, ears: "spikes", earColor: M.green.deep },
  { name: "Bear", skin: M.tan.fill, teeth: 7, ears: "round", earColor: M.tan.deep },
];

/* Fewer teeth than before, so each one is a wider target and the whole
   mouth comes clean in a reasonable number of strokes. */
const SCRUB = 0.13; // plaque removed per brush stroke: ~8 strokes a tooth
const SWISHES = 3; // side-to-side changes; low enough that a wiggle does it

export function BrushGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [friendIdx, setFriendIdx] = useState(0);
  const friend = FRIENDS[friendIdx % FRIENDS.length];
  const N = friend.teeth;

  const [stage, setStage] = useState("paste");
  const [teeth, setTeeth] = useState(() => Array.from({ length: N }, (_, i) => ({ id: i, plaque: 1 })));
  const [tool, setTool] = useState(null); // null = still resting on the sink
  const [pasted, setPasted] = useState(false);
  const [swishes, setSwishes] = useState(0);
  const [busy, setBusy] = useState(false); // suds flag while scrubbing
  const [cupFull, setCupFull] = useState(true);
  const [cup, setCup] = useState(null); // {x,y} while being carried
  const puff = useRef(new Animated.Value(0)).current;

  const cyclingRef = useRef(false);
  const cleanRef = useRef(0);
  const busyTO = useRef(null);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const grabRef = useRef(null);
  const cupRef = useRef(null);
  cupRef.current = cup;
  const toolRef = useRef(null);
  toolRef.current = tool;
  const pastedRef = useRef(false);
  const lastXRef = useRef(null);
  const swishDirRef = useRef(0);
  const swishRef = useRef(0);
  swishRef.current = swishes;

  /* ---------- geometry ---------- */
  const cx = dims.w / 2;
  const faceSize = Math.min(dims.w * 0.74, s(310));
  const faceCy = dims.h * 0.36;
  const mouthW = faceSize * 0.64;
  const mouthH = faceSize * 0.36;
  const mouthTop = faceCy + faceSize * 0.03;
  const mouthLeft = cx - mouthW / 2;
  const toothW = (mouthW - 24) / N;
  const teethTop = mouthTop + 16;
  const teethH = mouthH * 0.4;
  const toothCenterY = teethTop + teethH / 2;

  /* Everything the child touches lives along the basin, left to right in
     the order it gets used: brush, paste, cup. */
  const basin = { x: dims.w * 0.16, y: dims.h * 0.7, w: dims.w * 0.68, h: dims.h * 0.15 };
  const brushHome = { x: dims.w * 0.28, y: basin.y - s(6) };
  const pasteSpot = { x: dims.w * 0.5, y: basin.y + s(10) };
  const cupHome = { x: dims.w * 0.72, y: basin.y - s(2) };
  const mouthPoint = { x: cx, y: mouthTop + mouthH * 0.55 };

  const geo = useRef({});
  geo.current = { mouthLeft, toothW, toothCenterY, teethTop, teethH, brushHome, pasteSpot, cupHome, mouthPoint, basin };

  /* ---------- set up each friend ---------- */
  const startFriend = (n) => {
    setTeeth(Array.from({ length: n }, (_, i) => ({ id: i, plaque: 1 })));
    setStage("paste");
    setCupFull(true);
    setCup(null);
    setTool(null);
    setPasted(false);
    pastedRef.current = false;
    setSwishes(0);
    swishDirRef.current = 0;
    cleanRef.current = 0;
  };

  // Each stage advances exactly once. Without this the completion
  // chime and haptic re-fired on every finger move during the 500 ms
  // hand-off, because the teeth array is a new object each event.
  const advancingRef = useRef(false);
  useEffect(() => {
    advancingRef.current = false;
  }, [stage]);

  const initedRef = useRef(false);
  useEffect(() => {
    if (dims.w > 1 && !initedRef.current) {
      initedRef.current = true;
      startFriend(N);
    }
  }, [dims, N]);

  const flash = () => {
    setBusy(true);
    if (busyTO.current) clearTimeout(busyTO.current);
    busyTO.current = setTimeout(() => setBusy(false), 170);
  };

  const puffOnce = () =>
    Animated.sequence([
      Animated.timing(puff, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(puff, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();

  /* the cup has arrived at the mouth: drink, then swish */
  const drink = () => {
    setCup(geo.current.mouthPoint);
    setCupFull(false);
    fx("water");
    setStage("swish");
  };

  const finishFriend = () => {
    cyclingRef.current = true;
    fx("complete");
    onDone("brush");
    setStage("cheer");
    setCup(null);
    setTimeout(() => {
      const nextIdx = friendIdx + 1;
      setFriendIdx(nextIdx);
      startFriend(FRIENDS[nextIdx % FRIENDS.length].teeth);
      cyclingRef.current = false;
    }, 1700);
  };

  const pan = useStagePan(
    (x, y) => {
      const st = stageRef.current;
      const g = geo.current;
      const first = !grabRef.current;
      if (cyclingRef.current) return;

      /* ---- paste: pick the brush up and dab it on the tube ---- */
      if (st === "paste") {
        if (first) {
          const b = toolRef.current || g.brushHome;
          grabRef.current = Math.hypot(x - b.x, y - b.y) < s(96) ? true : null;
          if (grabRef.current) fx("pop");
        }
        if (!grabRef.current) return;
        setTool({ x, y, rot: -30 });
        // a generous dab: anywhere over the tube counts
        if (Math.hypot(x - g.pasteSpot.x, y - g.pasteSpot.y) < s(86)) {
          pastedRef.current = true;
          setPasted(true);
          fx("sparkle");
          setStage("brush");
        }
        return;
      }

      /* ---- brush: scrub the plaque off ---- */
      if (st === "brush") {
        setTool((b) => ({ x, y, rot: b && x < b.x - 2 ? -16 : b && x > b.x + 2 ? -44 : b ? b.rot : -30 }));
        fx("swish");
        flash();
        setTeeth((ts) =>
          ts.map((t, i) => {
            if (t.plaque <= 0) return t;
            const tcx = g.mouthLeft + 12 + (i + 0.5) * g.toothW;
            const d = Math.hypot(tcx - x, g.toothCenterY - y);
            return d < s(60) ? { ...t, plaque: Math.max(0, t.plaque - SCRUB) } : t;
          })
        );
        return;
      }

      /* ---- rinse: carry the full cup up to their mouth ---- */
      if (st === "rinse") {
        if (first) {
          const c = cupRef.current || g.cupHome;
          grabRef.current = Math.hypot(x - c.x, y - c.y) < s(90) ? true : null;
          if (grabRef.current) fx("pop");
        }
        if (!grabRef.current) return;
        setCup({ x, y });
        return;
      }

      /* ---- swish: wiggle it side to side ---- */
      if (st === "swish") {
        const b = lastXRef.current;
        lastXRef.current = x;
        if (b == null || Math.abs(x - b) < 3) return;
        const dir = x > b ? 1 : -1;
        if (swishDirRef.current !== 0 && dir !== swishDirRef.current) {
          setSwishes(swishRef.current + 1);
          fx("pop");
          puffOnce();
        }
        swishDirRef.current = dir;
      }
    },
    () => {
      setBusy(false);
      lastXRef.current = null;
      const st = stageRef.current;
      const g = geo.current;
      const held = grabRef.current;
      grabRef.current = null;
      if (st === "paste" && held) {
        // Let go without reaching the tube and the brush goes back on the
        // sink. Checked against a ref, not the stage: a dab followed by a
        // quick lift releases before React has re-rendered, so stageRef
        // still says "paste" and the brush was being sent home with its
        // paste already on it.
        if (!pastedRef.current) setTool(null);
        return;
      }
      if (st !== "rinse" || !held || cyclingRef.current) return;

      const c = cupRef.current;
      if (!c) return;
      // A generous target: the cup only has to arrive somewhere near the face
      if (Math.hypot(c.x - g.mouthPoint.x, c.y - g.mouthPoint.y) < s(130)) drink();
      else setCup(g.cupHome);
    }
  );

  /* enough swishes → the round is done */
  useEffect(() => {
    if (stage !== "swish" || cyclingRef.current) return;
    if (swishes < SWISHES) return;
    if (advancingRef.current) return;
    advancingRef.current = true;
    setTimeout(finishFriend, 260);
  }, [swishes, stage]);

  /* brushing done → rinse */
  useEffect(() => {
    if (stage !== "brush" || cyclingRef.current) return;
    const clean = teeth.filter((t) => t.plaque <= 0).length;
    if (clean > cleanRef.current) {
      cleanRef.current = clean;
      fx("sparkle");
    }
    if (teeth.length > 0 && teeth.every((t) => t.plaque <= 0)) {
      if (advancingRef.current) return;
      advancingRef.current = true;
      fx("complete");
      setTimeout(() => setStage("rinse"), 500);
    }
  }, [teeth, stage]);

  const allClean = teeth.every((t) => t.plaque <= 0);
  const avgClean = 1 - teeth.reduce((a, t) => a + t.plaque, 0) / Math.max(1, N);
  const hint = {
    paste: "Dip the brush in the toothpaste",
    brush: `Brush ${friend.name}'s teeth`,
    rinse: "Take the cup up for a drink",
    swish: "Swish it side to side",
    cheer: `${friend.name} has a clean smile`,
  }[stage];

  const puffScale = puff.interpolate({ inputRange: [0, 1], outputRange: [1, 1.16] });
  const cupPos = cup || cupHome;
  // the brush rests on the sink until it is picked up
  const brushPos = tool || brushHome;
  const onSink = stage !== "brush"; // the cup and the tube step aside while scrubbing

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >

      {/* ---- ears ---- */}
      {friend.ears === "bunny" && (
        <>
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx - faceSize * 0.3, top: faceCy - faceSize * 0.70, backgroundColor: friend.earColor }]} />
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx + faceSize * 0.12, top: faceCy - faceSize * 0.70, backgroundColor: friend.earColor }]} />
        </>
      )}
      {friend.ears === "round" && (
        <>
          <View pointerEvents="none" style={[styles.roundEar, { left: cx - faceSize * 0.48, top: faceCy - faceSize * 0.58, backgroundColor: friend.earColor }]} />
          <View pointerEvents="none" style={[styles.roundEar, { left: cx + faceSize * 0.2, top: faceCy - faceSize * 0.58, backgroundColor: friend.earColor }]} />
        </>
      )}
      {friend.ears === "spikes" && (
        <View pointerEvents="none" style={{ position: "absolute", left: cx - faceSize * 0.36, top: faceCy - faceSize * 0.62, flexDirection: "row", gap: 10 }}>
          {[0, 1, 2].map((k) => (
            <View key={k} style={[styles.spike, { borderBottomColor: friend.earColor }]} />
          ))}
        </View>
      )}

      {/* ---- face ---- */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx - faceSize / 2,
          top: faceCy - faceSize / 2,
          width: faceSize,
          height: faceSize,
          borderRadius: faceSize / 2,
          backgroundColor: friend.skin,
          transform: [{ scaleX: puffScale }],
        }}
      >
        {allClean ? (
          <>
            <View style={[styles.happyEye, { left: faceSize * 0.24, top: faceSize * 0.32 }]} />
            <View style={[styles.happyEye, { right: faceSize * 0.24, top: faceSize * 0.32 }]} />
          </>
        ) : (
          <>
            <View style={[styles.eye, { left: faceSize * 0.26, top: faceSize * 0.3 }]} />
            <View style={[styles.eye, { right: faceSize * 0.26, top: faceSize * 0.3 }]} />
          </>
        )}
        <View style={[styles.cheek, { left: faceSize * 0.12, top: faceSize * 0.48, opacity: avgClean * 0.7 }]} />
        <View style={[styles.cheek, { right: faceSize * 0.12, top: faceSize * 0.48, opacity: avgClean * 0.7 }]} />
      </Animated.View>

      {/* ---- mouth ---- */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: mouthLeft,
          top: mouthTop,
          width: mouthW,
          height: mouthH,
          backgroundColor: T.clayDeep,
          borderTopLeftRadius: mouthW * 0.2,
          borderTopRightRadius: mouthW * 0.2,
          borderBottomLeftRadius: mouthW * 0.5,
          borderBottomRightRadius: mouthW * 0.5,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: mouthW * 0.2,
            right: mouthW * 0.2,
            bottom: 0,
            height: mouthH * 0.4,
            backgroundColor: T.blush,
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
          }}
        />
      </View>

      {/* ---- teeth ---- */}
      {teeth.map((t, i) => {
        const tx = mouthLeft + 12 + i * toothW;
        const p = t.plaque;
        const r = Math.round(255 + (216 - 255) * p);
        const g2 = Math.round(255 + (200 - 255) * p);
        const b = Math.round(255 + (150 - 255) * p);
        return (
          <View
            key={`${friendIdx}-${t.id}`}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: tx + 2,
              top: teethTop,
              width: toothW - 4,
              height: teethH,
              backgroundColor: `rgb(${r},${g2},${b})`,
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3,
            }}
          >
          </View>
        );
      })}

      {/* ---- the basin the cup stands on ---- */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: basin.x,
          top: basin.y,
          width: basin.w,
          height: basin.h,
          backgroundColor: "#E4EAED",
          ...resting,
          borderBottomLeftRadius: basin.w * 0.24,
          borderBottomRightRadius: basin.w * 0.24,
          borderTopLeftRadius: s(14),
          borderTopRightRadius: s(14),
        }}
      >
        <View style={{ position: "absolute", left: basin.w * 0.44, bottom: s(12), width: s(24), height: s(8), borderRadius: s(4), backgroundColor: "#CFD8DE" }} />
      </View>
      {/* ---- the tube and the cup, waiting on the basin ---- */}
      {onSink && (
        <View pointerEvents="none" style={{ position: "absolute", left: pasteSpot.x - s(46), top: pasteSpot.y - s(46) }}>
          <Toothpaste size={s(92)} />
        </View>
      )}
      {onSink && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: cupPos.x - s(38), top: cupPos.y - s(44) }}
        >
          <Cup size={s(76)} fill={cupFull ? 1 : 0} tilt={cup ? 10 : 0} />
        </View>
      )}

      {/* ---- suds while scrubbing ---- */}
      {busy && stage === "brush" && tool && !cyclingRef.current && (
        <View pointerEvents="none" style={{ position: "absolute", left: tool.x - 26, top: tool.y - 26, width: 52, height: 52 }}>
          {[[0, 0, 20], [16, 8, 14], [-12, 10, 12], [8, -14, 12], [-14, -6, 10]].map(([dx2, dy2, sz], k) => (
            <View
              key={k}
              style={{
                position: "absolute",
                left: 26 + dx2 - sz / 2,
                top: 26 + dy2 - sz / 2,
                width: sz,
                height: sz,
                borderRadius: sz / 2,
                backgroundColor: T.card,
                opacity: 0.9,
              }}
            />
          ))}
        </View>
      )}

      {/* ---- the brush: on the sink, then in hand ---- */}
      {(stage === "paste" || stage === "brush") && (
        <View pointerEvents="none" style={{ position: "absolute", left: brushPos.x - s(40), top: brushPos.y - s(46) }}>
          <Toothbrush size={s(84)} tilt={(brushPos.rot ?? -30) + 30} paste={pasted} />
        </View>
      )}

      <Prompt>{hint}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { position: "absolute", width: s(20), height: s(28), borderRadius: s(11), backgroundColor: T.line },
  happyEye: {
    position: "absolute",
    width: 32,
    height: 15,
    borderRadius: 10,
    borderTopWidth: 6,
    borderTopColor: T.line,
    backgroundColor: "transparent",
  },
  cheek: { position: "absolute", width: s(42), height: s(28), borderRadius: s(15), backgroundColor: T.blushDeep },
  bunnyEar: { position: "absolute", width: s(58), height: s(118), borderRadius: s(29) },
  roundEar: { position: "absolute", width: 96, height: 96, borderRadius: 48 },
  spike: {
    width: 0,
    height: 0,
    borderLeftWidth: 26,
    borderRightWidth: 26,
    borderBottomWidth: 44,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
});
