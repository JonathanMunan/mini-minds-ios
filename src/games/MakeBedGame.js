import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import Svg, { Path, G, Rect, Defs, LinearGradient, Stop } from "react-native-svg";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Teddy } from "../art";
import { RoomScene } from "../scenes";

/* GAME 10: MAKE THE BED
   Rub the wrinkles smooth, pull the blanket up, fluff the pillow, and
   tuck Teddy in. A new blanket colour every time. */
const BLANKETS = [
  { color: T.sky, deep: T.skyDeep },
  { color: T.blush, deep: T.blushDeep },
  { color: T.lav, deep: T.lavDeep },
  { color: T.sage, deep: T.sageDeep },
];
const WRINKLES = 12;
const CREASE = "#9AA7B4"; // cool shadow: cloth shadows lean blue, not grey
const FLUFFS = 5;

function makeWrinkles() {
  return Array.from({ length: WRINKLES }, (_, i) => ({
    id: i,
    fx: 0.12 + Math.random() * 0.76, // fraction across sheet
    fy: 0.34 + Math.random() * 0.55, // fraction down sheet
    rot: -24 + Math.random() * 48,
    curve: -1 + Math.random() * 2, // which way the crease bows
    len: 0.75 + Math.random() * 0.5,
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
  const blanketRef = useRef(0);
  blanketRef.current = blanket;
  const blanketGrabRef = useRef(null); // { y0, h0 } while the hem is held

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
        fx("swish");
        setWrinkles((ks) =>
          ks.map((k) => {
            if (k.left <= 0) return k;
            const kx = g.bedLeft + k.fx * g.bedW;
            const ky = g.bedTop + k.fy * g.bedH;
            const d = Math.hypot(kx - x, ky - y);
            if (d >= 68) return k;
            // a crease under a third is invisible on the sheet, so call it smooth
            const nl = k.left - 0.08;
            return { ...k, left: nl < 0.3 ? 0 : nl };
          })
        );
      } else if (p === "blanket") {
        const bedBottom = g.bedTop + g.bedH;
        const span = g.bedH * 0.62;
        // The blanket must be picked up at its hem and pulled. Reading the
        // absolute finger height let a poke at the window finish the job.
        if (!blanketGrabRef.current) {
          const hemY = bedBottom - blanketRef.current * span;
          if (Math.abs(y - hemY) > s(70)) return;
          blanketGrabRef.current = { y0: y, h0: blanketRef.current };
          fx("pop");
        }
        const gr = blanketGrabRef.current;
        const next = Math.max(0, Math.min(1, gr.h0 + (gr.y0 - y) / span));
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
      blanketGrabRef.current = null;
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
      />
      {/* Creases live in their own overlay rather than inside the sheet's
          border box, so what the child sees lines up exactly with what the
          rub gesture hit-tests. */}
      <Svg
        pointerEvents="none"
        width={bedW}
        height={bedH}
        style={{ position: "absolute", left: bedLeft, top: bedTop }}
      >
        <Defs>
          <LinearGradient id="mattress" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={CREASE} stopOpacity="0.3" />
            <Stop offset="0.13" stopColor={CREASE} stopOpacity="0.04" />
            <Stop offset="0.87" stopColor={CREASE} stopOpacity="0.04" />
            <Stop offset="1" stopColor={CREASE} stopOpacity="0.3" />
          </LinearGradient>
          <LinearGradient id="tuck" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={CREASE} stopOpacity="0.26" />
            <Stop offset="1" stopColor={CREASE} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {/* the mattress rounds off at its edges */}
        <Rect x={0} y={0} width={bedW} height={bedH} rx={10} fill="url(#mattress)" />
        {/* the top sheet is turned down below the pillow, which is the
            cue that reads as "bed" rather than "white rectangle" */}
        <Rect x={0} y={bedH * 0.2} width={bedW} height={s(26)} fill="url(#tuck)" />
        <Path
          d={`M ${s(8)} ${bedH * 0.2} Q ${bedW / 2} ${bedH * 0.2 + s(9)} ${bedW - s(8)} ${bedH * 0.2}`}
          stroke={CREASE}
          strokeWidth={s(4)}
          strokeLinecap="round"
          fill="none"
          opacity={0.45}
        />
        {/* shadow the pillow casts down the sheet */}
        <Rect x={bedW * 0.12} y={s(6)} width={bedW * 0.76} height={s(30)} rx={s(15)} fill={CREASE} opacity={0.16} />
        {wrinkles.map((k) => {
          if (k.left <= 0) return null;
          const L = s(66) * k.len * (0.55 + k.left * 0.45);
          const c = k.curve * (5 + 9 * k.left);
          const t = s(3.6) * (0.55 + k.left * 0.45); // half-thickness at the belly
          return (
            <G
              key={k.id}
              transform={`translate(${k.fx * bedW}, ${k.fy * bedH}) rotate(${k.rot})`}
              opacity={k.left}
            >
              {/* A crease tapers to nothing at both ends, which a stroke
                  cannot do, so each one is a filled lens: shadow above,
                  a thinner lit ridge tucked just below it. */}
              <Path
                d={`M ${-L / 2} 0 Q 0 ${-c - t} ${L / 2} 0 Q 0 ${-c + t} ${-L / 2} 0 Z`}
                fill={CREASE}
                opacity={0.58}
              />
              <Path
                d={`M ${-L / 2 + t} ${t * 1.5} Q 0 ${-c + t * 0.4} ${L / 2 - t} ${t * 1.5} Q 0 ${
                  -c + t * 1.9
                } ${-L / 2 + t} ${t * 1.5} Z`}
                fill="#FFFFFF"
                opacity={0.5}
              />
            </G>
          );
        })}
      </Svg>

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
        {blanket > 0.15 && (
          <>
            <View style={[styles.blanketHem, { backgroundColor: "#FFFDF8" }]} />
            <View style={[styles.blanketStitch, { backgroundColor: cover.deep }]} />
          </>
        )}
        {blanketH > s(70) && (
          <Svg
            pointerEvents="none"
            width={bedW + 12}
            height={blanketH + 8}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            {[0.28, 0.52, 0.76].map((f, i) => (
              <Path
                key={i}
                d={`M ${(bedW + 12) * f} ${s(34)} Q ${(bedW + 12) * f + (i % 2 ? 7 : -7)} ${
                  (blanketH + 8) * 0.55
                } ${(bedW + 12) * f} ${blanketH + 8}`}
                stroke={cover.deep}
                strokeWidth={s(5)}
                strokeLinecap="round"
                fill="none"
                opacity={0.22}
              />
            ))}
          </Svg>
        )}
      </View>

      {/* pillow */}
      <Pressable
        onPress={fluff}
        disabled={phase !== "pillow"}
        pointerEvents={phase === "pillow" ? "auto" : "none"}
        style={[styles.pillowWrap, { left: cx - 80, top: bedTop + 10 }]}
        hitSlop={14}
      >
        <Animated.View style={[styles.pillow, { transform: [{ scale: pillowScale }] }]}>
          <Svg width={s(160)} height={s(56)} pointerEvents="none">
            <Path
              d={`M ${s(30)} ${s(20)} Q ${s(80)} ${s(30)} ${s(130)} ${s(20)}`}
              stroke={CREASE}
              strokeWidth={s(3)}
              strokeLinecap="round"
              fill="none"
              opacity={0.3}
            />
            <Path
              d={`M ${s(38)} ${s(40)} Q ${s(80)} ${s(33)} ${s(122)} ${s(40)}`}
              stroke={CREASE}
              strokeWidth={s(3)}
              strokeLinecap="round"
              fill="none"
              opacity={0.22}
            />
          </Svg>
        </Animated.View>
      </Pressable>

      {/* bed frame legs */}
      <View pointerEvents="none" style={[styles.leg, { left: bedLeft - 8, top: bedTop + bedH }]} />
      <View pointerEvents="none" style={[styles.leg, { left: bedLeft + bedW - 8, top: bedTop + bedH }]} />

      {/* Teddy, waits on the floor, then gets tucked in */}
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

  blanket: {
    position: "absolute",
    borderWidth: 4,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  blanketHem: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 6,
    height: s(22),
    borderRadius: 10,
    opacity: 0.9,
  },
  blanketStitch: {
    position: "absolute",
    top: s(30),
    left: 14,
    right: 14,
    height: 3,
    borderRadius: 2,
    opacity: 0.3,
  },
  pillowWrap: { position: "absolute", zIndex: 5 },
  pillow: {
    width: s(160),
    height: s(56),
    borderRadius: 26,
    backgroundColor: "#FFFDF8",
    borderWidth: 4,
    borderColor: "#E4DCCB",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  leg: { position: "absolute", width: 16, height: 30, borderRadius: 5, backgroundColor: "#C4AC88" },
});
