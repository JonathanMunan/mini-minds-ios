import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Teddy } from "../art";
import { RoomScene } from "../scenes";

/* GAME 10 — MAKE THE BED
   Rub the wrinkles smooth, pull the blanket up, fluff the pillow, and
   tuck Teddy in. A new blanket colour every time. */
const BLANKETS = [
  { color: T.sky, deep: T.skyDeep },
  { color: T.blush, deep: T.blushDeep },
  { color: T.lav, deep: T.lavDeep },
  { color: T.sage, deep: T.sageDeep },
];
const WRINKLES = 12;
const FLUFFS = 5;

function makeWrinkles() {
  return Array.from({ length: WRINKLES }, (_, i) => ({
    id: i,
    fx: 0.12 + Math.random() * 0.76, // fraction across sheet
    fy: 0.34 + Math.random() * 0.55, // fraction down sheet
    rot: -24 + Math.random() * 48,
    left: 1, // 1 = fully wrinkled → 0 = smooth
  }));
}

export function MakeBedGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [bedIdx, setBedIdx] = useState(0);
  const [wrinkles, setWrinkles] = useState(makeWrinkles);
  const [blanket, setBlanket] = useState(0); // 0..1 pulled up
  const [fluffs, setFluffs] = useState(0);
  const [teddyPos, setTeddyPos] = useState(null); // null = home spot
  const [tucked, setTucked] = useState(false);
  const cyclingRef = useRef(false);
  const smoothedRef = useRef(0);
  const blanketDoneRef = useRef(false);
  const pillowScale = useRef(new Animated.Value(1)).current;

  const cover = BLANKETS[bedIdx % BLANKETS.length];
  const phase = wrinkles.some((k) => k.left > 0)
    ? "smooth"
    : !blanketDoneRef.current
    ? "blanket"
    : fluffs < FLUFFS
    ? "pillow"
    : !tucked
    ? "teddy"
    : "done";

  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const lastTouchRef = useRef(null);

  // bed geometry
  const { w, h } = dims;
  const cx = w / 2;
  const bedW = Math.min(w * 0.8, s(330));
  const bedH = h * 0.42;
  const bedLeft = cx - bedW / 2;
  const bedTop = h * 0.26;
  const geom = { bedW, bedH, bedLeft, bedTop };
  const geomRef = useRef(geom);
  geomRef.current = geom;

  const pan = useStagePan(
    (x, y) => {
      lastTouchRef.current = { x, y };
      const p = phaseRef.current;
      const g = geomRef.current;
      if (p === "smooth") {
        setWrinkles((ks) =>
          ks.map((k) => {
            if (k.left <= 0) return k;
            const kx = g.bedLeft + k.fx * g.bedW;
            const ky = g.bedTop + k.fy * g.bedH;
            const d = Math.hypot(kx - x, ky - y);
            return d < 52 ? { ...k, left: Math.max(0, k.left - 0.045) } : k;
          })
        );
      } else if (p === "blanket") {
        const bedBottom = g.bedTop + g.bedH;
        const next = Math.max(0, Math.min(1, (bedBottom - y) / (g.bedH * 0.62)));
        setBlanket((prev) => {
          if (next >= 0.96 && !blanketDoneRef.current) {
            blanketDoneRef.current = true;
            fx("pop");
            return 1;
          }
          return blanketDoneRef.current ? prev : next;
        });
      } else if (p === "teddy") {
        setTeddyPos({ x, y });
      }
    },
    () => {
      const p = phaseRef.current;
      const t = lastTouchRef.current;
      const g = geomRef.current;
      if (p === "teddy" && t) {
        const onBed =
          t.x > g.bedLeft && t.x < g.bedLeft + g.bedW && t.y > g.bedTop && t.y < g.bedTop + g.bedH;
        if (onBed) {
          fx("complete");
          setTucked(true);
        } else {
          setTeddyPos(null); // teddy hops back to the floor
        }
      }
    }
  );

  // smooth-phase chimes
  useEffect(() => {
    const done = wrinkles.filter((k) => k.left <= 0).length;
    if (done > smoothedRef.current) {
      smoothedRef.current = done;
      fx("sparkle");
    }
  }, [wrinkles]);

  const fluff = () => {
    if (phaseRef.current !== "pillow" || cyclingRef.current) return;
    fx("pop");
    Animated.sequence([
      Animated.timing(pillowScale, { toValue: 1.22, duration: 130, useNativeDriver: true }),
      Animated.spring(pillowScale, { toValue: 1 + (fluffs + 1) * 0.06, friction: 4, useNativeDriver: true }),
    ]).start();
    setFluffs((f) => f + 1);
  };

  // tucked in → enjoy, then a fresh messy bed
  useEffect(() => {
    if (tucked && !cyclingRef.current) {
      cyclingRef.current = true;
      onDone("bed");
      setTimeout(() => {
        smoothedRef.current = 0;
        blanketDoneRef.current = false;
        setWrinkles(makeWrinkles());
        setBlanket(0);
        setFluffs(0);
        setTeddyPos(null);
        setTucked(false);
        pillowScale.setValue(1);
        setBedIdx((i) => i + 1);
        cyclingRef.current = false;
      }, 1900);
    }
  }, [tucked, onDone, pillowScale]);

  const prompts = {
    smooth: "Rub the sheet nice and smooth",
    blanket: "Pull the blanket up to the pillow",
    pillow: "Tap the pillow to fluff it",
    teddy: "Tuck Teddy into bed",
    done: "Night night, Teddy",
  };

  const blanketH = blanket * bedH * 0.62;
  const teddyHome = { x: cx + bedW / 2 + 4, y: bedTop + bedH + 60 };
  const teddy = teddyPos || teddyHome;

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <RoomScene
        w={w}
        h={h}
        floorY={bedTop + bedH + s(30)}
        wall={T.purple}
        window={{ x: w * 0.55, y: h * 0.045, w: w * 0.26, h: h * 0.15, curtain: T.pink }}
        rug={{ cx: cx, cy: bedTop + bedH + s(56), rx: bedW * 0.62, ry: s(24), color: T.blue }}
      />
      {/* headboard */}
      <View
        pointerEvents="none"
        style={[styles.headboard, { left: bedLeft - 12, top: bedTop - 42, width: bedW + 24 }]}
      />

      {/* mattress / sheet */}
      <View
        pointerEvents="none"
        style={[styles.sheet, { left: bedLeft, top: bedTop, width: bedW, height: bedH }]}
      >
        {/* wrinkles */}
        {wrinkles.map((k) =>
          k.left <= 0 ? null : (
            <View
              key={k.id}
              style={[
                styles.wrinkle,
                {
                  left: k.fx * bedW - 26,
                  top: k.fy * bedH,
                  opacity: k.left * 0.65,
                  transform: [{ rotate: `${k.rot}deg` }, { scaleX: 0.4 + k.left * 0.6 }],
                },
              ]}
            />
          )
        )}
      </View>

      {/* blanket rising from the foot of the bed */}
      <View
        pointerEvents="none"
        style={[
          styles.blanket,
          {
            left: bedLeft - 6,
            top: bedTop + bedH - blanketH,
            width: bedW + 12,
            height: blanketH + 8,
            backgroundColor: cover.color,
            borderColor: cover.deep,
          },
        ]}
      >
        {blanket > 0.15 && <View style={[styles.blanketFold, { backgroundColor: cover.deep }]} />}
      </View>

      {/* pillow */}
      <Pressable
        onPress={fluff}
        disabled={phase !== "pillow"}
        style={[styles.pillowWrap, { left: cx - 80, top: bedTop + 10 }]}
        hitSlop={14}
      >
        <Animated.View style={[styles.pillow, { transform: [{ scale: pillowScale }] }]} />
      </Pressable>

      {/* bed frame legs */}
      <View pointerEvents="none" style={[styles.leg, { left: bedLeft - 8, top: bedTop + bedH }]} />
      <View pointerEvents="none" style={[styles.leg, { left: bedLeft + bedW - 8, top: bedTop + bedH }]} />

      {/* Teddy — waits on the floor, then gets tucked in */}
      {(phase === "teddy" || phase === "done" || tucked) && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: tucked ? cx - s(34) : teddy.x - s(34),
            top: tucked ? bedTop + bedH * 0.32 : teddy.y - s(34),
            transform: [{ rotate: tucked ? "-8deg" : "0deg" }],
            zIndex: 6,
          }}
        >
          <Teddy size={s(68)} />
        </View>
      )}

      {/* night-night stars */}
      {phase === "done" && (
        <>
          <Text pointerEvents="none" style={{ position: "absolute", left: bedLeft + 8, top: bedTop - 70, fontSize: 26 }}>💤</Text>
          <Text pointerEvents="none" style={{ position: "absolute", left: bedLeft + bedW - 40, top: bedTop - 80, fontSize: 22 }}>✨</Text>
        </>
      )}

      <Prompt>{prompts[phase]}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  headboard: {
    position: "absolute",
    height: s(54),
    borderTopLeftRadius: s(26),
    borderTopRightRadius: 26,
    backgroundColor: T.wood,
    borderWidth: 4,
    borderColor: "#C4AC88",
  },
  sheet: {
    position: "absolute",
    backgroundColor: T.card,
    borderWidth: 4,
    borderColor: "#E4DCCB",
    borderRadius: 10,
    overflow: "hidden",
  },
  wrinkle: {
    position: "absolute",
    width: s(52),
    height: s(7),
    borderRadius: 4,
    backgroundColor: T.inkSoft,
  },
  blanket: {
    position: "absolute",
    borderWidth: 4,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  blanketFold: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    height: 8,
    borderRadius: 4,
    opacity: 0.45,
  },
  pillowWrap: { position: "absolute", zIndex: 5 },
  pillow: {
    width: s(160),
    height: s(56),
    borderRadius: 26,
    backgroundColor: "#FFFDF8",
    borderWidth: 4,
    borderColor: "#E4DCCB",
  },
  leg: { position: "absolute", width: 16, height: 30, borderRadius: 5, backgroundColor: "#C4AC88" },
});
