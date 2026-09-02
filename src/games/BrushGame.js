import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Toothbrush, FlossPick, Faucet, Cup } from "../art";
import { RoomScene } from "../scenes";

/* GAME 4: LOOK AFTER YOUR TEETH
   The whole routine, in order, for each friend at the sink:

     floss:  slide the pick down between the teeth to pop the bits out
     brush:  scrub every tooth sparkling
     tap:    turn the tap on
     fill:   hold the cup under the water
     sip:    carry the cup up to their mouth
     swish:  swoosh side to side (watch the cheeks puff)
     spit:   tip it down into the basin

   Then the next friend hops up. */

const FRIENDS = [
  { name: "Milo", skin: T.butter, teeth: 9, ears: null },
  { name: "Bunny", skin: "#F3E8E5", teeth: 8, ears: "bunny", earColor: "#E8CFCB" },
  { name: "Dino", skin: T.sage, teeth: 11, ears: "spikes", earColor: T.sageDeep },
  { name: "Bear", skin: "#D9B98F", teeth: 9, ears: "round", earColor: "#C4A276" },
];

const SWISHES = 4; // side-to-side changes needed

export function BrushGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [friendIdx, setFriendIdx] = useState(0);
  const friend = FRIENDS[friendIdx % FRIENDS.length];
  const N = friend.teeth;

  const [stage, setStage] = useState("floss");
  const [teeth, setTeeth] = useState(() => Array.from({ length: N }, (_, i) => ({ id: i, plaque: 1 })));
  const [gaps, setGaps] = useState([]); // which gaps still need flossing
  const [tool, setTool] = useState({ x: -400, y: -400, rot: -30 });
  const [busy, setBusy] = useState(false); // brushing/flossing suds flag
  const [tapTurn, setTapTurn] = useState(0);
  const [cupFill, setCupFill] = useState(0);
  const [cup, setCup] = useState(null); // {x,y} while being carried
  const [swishes, setSwishes] = useState(0);
  const puff = useRef(new Animated.Value(0)).current;

  const cyclingRef = useRef(false);
  const cleanRef = useRef(0);
  const busyTO = useRef(null);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const lastRef = useRef(null);
  const grabRef = useRef(null);
  const swishDirRef = useRef(0);
  const swishRef = useRef(0);
  swishRef.current = swishes;
  const cupRef = useRef(null);
  cupRef.current = cup;
  const fillRef = useRef(0);
  fillRef.current = cupFill;

  /* ---------- geometry ---------- */
  const cx = dims.w / 2;
  const faceSize = Math.min(dims.w * 0.74, s(310));
  const faceCy = dims.h * 0.3;
  const mouthW = faceSize * 0.64;
  const mouthH = faceSize * 0.36;
  const mouthTop = faceCy + faceSize * 0.03;
  const mouthLeft = cx - mouthW / 2;
  const toothW = (mouthW - 24) / N;
  const teethTop = mouthTop + 16;
  const teethH = mouthH * 0.4;
  const toothCenterY = teethTop + teethH / 2;

  const basin = { x: dims.w * 0.06, y: dims.h * 0.68, w: dims.w * 0.88, h: dims.h * 0.17 };
  const faucet = { size: dims.w * 0.34, x: dims.w * 0.56, y: dims.h * 0.68 - dims.w * 0.28 };
  const spout = { x: faucet.x + faucet.size * 0.7, y: faucet.y + faucet.size * 0.5 };
  const handle = { x: faucet.x + faucet.size * 0.2, y: faucet.y + faucet.size * 0.16 };
  const cupHome = { x: dims.w * 0.16, y: basin.y - s(6) };
  const mouthPoint = { x: cx, y: mouthTop + mouthH * 0.55 };

  const geo = useRef({});
  geo.current = { mouthLeft, toothW, toothCenterY, teethTop, teethH, spout, handle, cupHome, mouthPoint, basin };

  /* ---------- set up each friend ---------- */
  const startFriend = (n) => {
    setTeeth(Array.from({ length: n }, (_, i) => ({ id: i, plaque: 1 })));
    // four gaps in the middle of the smile need flossing
    const mid = Math.floor((n - 1) / 2);
    const picks = [mid - 1, mid, mid + 1, mid + 2].filter((g) => g >= 0 && g < n - 1);
    setGaps(picks.map((g) => ({ id: g, done: false })));
    setStage("floss");
    setTapTurn(0);
    setCupFill(0);
    setCup(null);
    setSwishes(0);
    swishDirRef.current = 0;
    cleanRef.current = 0;
  };

  // Each stage advances exactly once. Without this the completion
  // chime and haptic re-fired on every finger move during the 500 ms
  // hand-off, because the teeth/gaps arrays are new objects each event.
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

  const gapX = (i) => geo.current.mouthLeft + 12 + (i + 1) * geo.current.toothW;

  const pan = useStagePan(
    (x, y) => {
      const st = stageRef.current;
      const g = geo.current;
      const last = lastRef.current;
      const dx = last ? x - last.x : 0;
      const dy = last ? y - last.y : 0;
      const first = !last;
      lastRef.current = { x, y };
      if (cyclingRef.current) return;

      /* ---- floss: slide the pick down through a gap ---- */
      if (st === "floss") {
        setTool({ x, y, rot: 0 });
        flash();
        if (dy > 0.5) {
          setGaps((gs) => {
            let hit = false;
            const next = gs.map((gp) => {
              if (gp.done) return gp;
              const gx = gapX(gp.id);
              if (Math.abs(x - gx) < s(30) && y > g.teethTop - s(24) && y < g.teethTop + g.teethH + s(28)) {
                hit = true;
                return { ...gp, done: true };
              }
              return gp;
            });
            if (hit) fx("sparkle");
            return next;
          });
        }
        return;
      }

      /* ---- brush: scrub the plaque off ---- */
      if (st === "brush") {
        setTool((b) => ({ x, y, rot: x < b.x - 2 ? -16 : x > b.x + 2 ? -44 : b.rot }));
        fx("swish");
        flash();
        setTeeth((ts) =>
          ts.map((t, i) => {
            if (t.plaque <= 0) return t;
            const tcx = g.mouthLeft + 12 + (i + 0.5) * g.toothW;
            const d = Math.hypot(tcx - x, g.toothCenterY - y);
            return d < s(54) ? { ...t, plaque: Math.max(0, t.plaque - 0.055) } : t;
          })
        );
        return;
      }

      /* ---- tap: give the handle a turn ---- */
      if (st === "tap") {
        if (first) {
          // anywhere near the whole faucet counts, not just the tiny handle
          grabRef.current = Math.hypot(x - g.handle.x, y - g.handle.y) < s(120) ? { x, y } : null;
          if (grabRef.current) fx("pop");
        }
        if (grabRef.current) {
          const moved = Math.hypot(x - grabRef.current.x, y - grabRef.current.y);
          setTapTurn(Math.min(100, moved * 1.6));
        }
        return;
      }

      /* ---- fill / sip: carry the cup ---- */
      if (st === "fill" || st === "sip") {
        if (first) {
          const c = cupRef.current || g.cupHome;
          grabRef.current = Math.hypot(x - c.x, y - c.y) < s(76) ? true : null;
          if (grabRef.current) fx("pop");
        }
        if (!grabRef.current) return;
        setCup({ x, y });
        if (st === "fill") {
          const underTap = Math.abs(x - g.spout.x) < s(48) && y > g.spout.y && y < g.spout.y + s(150);
          if (underTap) {
            fx("water");
            setCupFill((f) => {
              const nf = Math.min(1, f + 0.045);
              if (f < 1 && nf >= 1) fx("sparkle");
              return nf;
            });
          }
        }
        return;
      }

      /* ---- swish: side to side ---- */
      if (st === "swish") {
        if (Math.abs(dx) < 3) return;
        const dir = dx > 0 ? 1 : -1;
        if (swishDirRef.current !== 0 && dir !== swishDirRef.current) {
          const next = swishRef.current + 1;
          setSwishes(next);
          fx("pop");
          Animated.sequence([
            Animated.timing(puff, { toValue: 1, duration: 130, useNativeDriver: true }),
            Animated.timing(puff, { toValue: 0, duration: 130, useNativeDriver: true }),
          ]).start();
        }
        swishDirRef.current = dir;
        return;
      }

      /* ---- spit: tip it down into the basin ---- */
      if (st === "spit") {
        if (first) grabRef.current = { y };
        if (grabRef.current && y - grabRef.current.y > s(70) && y > g.basin.y - s(30)) {
          grabRef.current = null;
          cyclingRef.current = true;
          fx("complete");
          onDone("brush");
          setCup(null);
          setCupFill(0);
          setStage("cheer");
          setTimeout(() => {
            const nextIdx = friendIdx + 1;
            setFriendIdx(nextIdx);
            startFriend(FRIENDS[nextIdx % FRIENDS.length].teeth);
            cyclingRef.current = false;
          }, 1700);
        }
      }
    },
    () => {
      lastRef.current = null;
      setBusy(false);
      const st = stageRef.current;
      const g = geo.current;

      if (st === "tap") {
        if (tapTurn > 55) {
          fx("drop");
          setTapTurn(90);
          setStage("fill");
        } else setTapTurn(0);
        grabRef.current = null;
        return;
      }
      if (st === "fill") {
        grabRef.current = null;
        if (fillRef.current >= 1) setStage("sip");
        return;
      }
      if (st === "sip") {
        grabRef.current = null;
        const c = cupRef.current;
        if (c && Math.hypot(c.x - g.mouthPoint.x, c.y - g.mouthPoint.y) < s(96)) {
          setCup(g.mouthPoint);
          fx("sparkle");
          setStage("swish");
        } else if (c) {
          setCup(g.cupHome);
        }
        return;
      }
      grabRef.current = null;
    }
  );

  /* brushing progress → next stage */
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
      setTimeout(() => setStage("tap"), 500);
    }
  }, [teeth, stage]);

  /* flossing done → brushing */
  useEffect(() => {
    if (stage !== "floss" || gaps.length === 0) return;
    if (gaps.every((g) => g.done)) {
      if (advancingRef.current) return;
      advancingRef.current = true;
      fx("complete");
      setTimeout(() => setStage("brush"), 500);
    }
  }, [gaps, stage]);

  /* the cup fills whenever it is held under the running tap, whether or
     not a finger is still moving */
  useEffect(() => {
    if (stage !== "fill" || !cup) return;
    const g = geo.current;
    const under = Math.abs(cup.x - g.spout.x) < s(52) && cup.y > g.spout.y - s(20) && cup.y < g.spout.y + s(170);
    if (!under) return;
    const id = setInterval(() => {
      setCupFill((f) => {
        const nf = Math.min(1, f + 0.1);
        if (f < 1 && nf >= 1) fx("sparkle");
        return nf;
      });
    }, 120);
    return () => clearInterval(id);
  }, [stage, cup]);

  /* a full cup is ready to go up to the mouth */
  useEffect(() => {
    if (stage === "fill" && cupFill >= 1) setTimeout(() => setStage("sip"), 260);
  }, [cupFill, stage]);

  /* enough swishes → spit */
  useEffect(() => {
    if (stage === "swish" && swishes >= SWISHES) setTimeout(() => setStage("spit"), 260);
  }, [swishes, stage]);

  const allClean = teeth.every((t) => t.plaque <= 0);
  const avgClean = 1 - teeth.reduce((a, t) => a + t.plaque, 0) / Math.max(1, N);
  const gapsLeft = gaps.filter((g) => !g.done).length;
  const running = stage !== "floss" && stage !== "brush" && stage !== "tap";

  const hint = {
    floss: `Slide the floss down between ${friend.name}'s teeth · ${gapsLeft} left`,
    brush: `Brush ${friend.name}'s teeth`,
    tap: "Turn on the tap",
    fill: "Hold the cup under the water",
    sip: "Take the cup up to their mouth",
    swish: `Swish it side to side · ${Math.max(0, SWISHES - swishes)} more`,
    spit: "Now spit it into the basin",
    cheer: `${friend.name} has a sparkly clean smile!`,
  }[stage];

  const puffScale = puff.interpolate({ inputRange: [0, 1], outputRange: [1, 1.16] });
  const cupPos = cup || cupHome;
  const cupHeld = stage === "swish" || stage === "spit";

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <RoomScene
        w={dims.w}
        h={dims.h}
        floorY={dims.h * 0.92}
        wall={T.blue}
        tiles
        decor="mirror"
        mirror={{ cx: dims.w / 2, cy: faceCy, r: faceSize * 0.62 }}
      />

      {/* ---- ears ---- */}
      {friend.ears === "bunny" && (
        <>
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx - faceSize * 0.3, top: faceCy - faceSize * 0.88, backgroundColor: friend.earColor }]} />
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx + faceSize * 0.1, top: faceCy - faceSize * 0.88, backgroundColor: friend.earColor }]} />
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
        const r = Math.round(255 + (198 - 255) * p);
        const g2 = Math.round(255 + (168 - 255) * p);
        const b = Math.round(255 + (74 - 255) * p);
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
            {p <= 0 && <Text style={styles.sparkle}>✨</Text>}
          </View>
        );
      })}

      {/* ---- bits stuck between the teeth ---- */}
      {stage === "floss" &&
        gaps.map((gp) =>
          gp.done ? null : (
            <View
              key={`gap-${gp.id}`}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: gapX(gp.id) - s(4),
                top: teethTop + teethH * 0.45,
                width: s(8),
                height: s(13),
                borderRadius: s(3),
                backgroundColor: T.sageDeep,
                opacity: 0.95,
              }}
            />
          )
        )}

      {/* ---- basin + tap ---- */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: basin.x,
          top: basin.y,
          width: basin.w,
          height: basin.h,
          backgroundColor: "#FFFFFF",
          borderWidth: 2.5,
          borderColor: T.ink,
          borderBottomLeftRadius: basin.w * 0.24,
          borderBottomRightRadius: basin.w * 0.24,
          borderTopLeftRadius: s(14),
          borderTopRightRadius: s(14),
        }}
      >
        <View style={{ position: "absolute", left: basin.w * 0.44, bottom: s(12), width: s(24), height: s(8), borderRadius: s(4), backgroundColor: "#CFD8DE" }} />
      </View>
      <View pointerEvents="none" style={{ position: "absolute", left: faucet.x, top: faucet.y }}>
        <Faucet size={faucet.size} running={running} turn={tapTurn} />
      </View>

      {/* ---- the cup ---- */}
      {stage !== "floss" && stage !== "brush" && stage !== "tap" && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: cupPos.x - s(38), top: cupPos.y - s(44) }}
        >
          <Cup size={s(76)} fill={cupFill} tilt={stage === "spit" ? 24 : cupHeld ? 8 : 0} />
        </View>
      )}

      {/* ---- suds while scrubbing ---- */}
      {busy && (stage === "brush" || stage === "floss") && !cyclingRef.current && (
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

      {/* ---- the tool in hand ---- */}
      {stage === "brush" && (
        <View pointerEvents="none" style={{ position: "absolute", left: tool.x - s(40), top: tool.y - s(46) }}>
          <Toothbrush size={s(84)} tilt={(tool.rot ?? -30) + 30} />
        </View>
      )}
      {stage === "floss" && (
        <View pointerEvents="none" style={{ position: "absolute", left: tool.x - s(30), top: tool.y - s(58) }}>
          <FlossPick size={s(64)} />
        </View>
      )}

      <Prompt>{hint}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { position: "absolute", width: s(20), height: s(28), borderRadius: s(11), backgroundColor: T.ink },
  happyEye: {
    position: "absolute",
    width: 32,
    height: 15,
    borderRadius: 10,
    borderTopWidth: 6,
    borderTopColor: T.ink,
    backgroundColor: "transparent",
  },
  cheek: { position: "absolute", width: s(42), height: s(28), borderRadius: s(15), backgroundColor: T.blushDeep },
  sparkle: { position: "absolute", top: -4, right: -3, fontSize: 13 },
  bunnyEar: { position: "absolute", width: 64, height: 150, borderRadius: 32 },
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
