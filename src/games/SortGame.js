import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, PanResponder } from "react-native";
import { T, F } from "../theme";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Ball, Block, ToyCar, Duck, Bird, Beetle, Flower, Balloon } from "../art";
import { RoomScene } from "../scenes";

/* GAME 6: SORT IT OUT
   Levels get harder as you go: three colours, then four, then a
   different idea altogether, sorting the same colour by size.

   Every object takes its colour from the basket it belongs in, so what
   a child sees always matches what they are being asked to match. */

const COLORS = {
  red: { key: "red", label: "red", fill: "#EE9C8A", deep: "#C86F5B" },
  blue: { key: "blue", label: "blue", fill: "#8CBFE2", deep: "#5A90B8" },
  green: { key: "green", label: "green", fill: "#9BCB8B", deep: "#6B9C5E" },
  yellow: { key: "yellow", label: "yellow", fill: "#F2CE68", deep: "#C9A33A" },
};

const SIZES = {
  big: { key: "big", label: "big", scale: 1 },
  medium: { key: "medium", label: "middle", scale: 0.7 },
  small: { key: "small", label: "small", scale: 0.46 },
};

const SHAPES = ["circle", "square", "triangle"];
const ART = { ball: Ball, block: Block, car: ToyCar, duck: Duck, bird: Bird, beetle: Beetle, balloon: Balloon };

const LEVELS = [
  { id: "shapes", mode: "color", bins: ["red", "blue", "green"], kinds: SHAPES, n: 9, label: "shape" },
  { id: "toys", mode: "color", bins: ["red", "blue", "green"], arts: ["ball", "block", "car", "duck"], n: 9, label: "toy" },
  { id: "garden", mode: "color", bins: ["red", "blue", "green"], arts: ["bird", "beetle", "flower"], n: 9, label: "little friend" },
  { id: "four", mode: "color", bins: ["red", "blue", "green", "yellow"], arts: ["ball", "balloon", "block", "duck"], n: 12, label: "thing" },
  { id: "size", mode: "size", bins: ["big", "medium", "small"], n: 9, label: "ball" },
];

/* one object, always wearing its bin's colour */
function Piece({ item, size }) {
  const c = COLORS[item.color] || COLORS.blue;
  if (item.kind) {
    if (item.kind === "circle")
      return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.fill, borderWidth: 3, borderColor: T.ink }} />;
    if (item.kind === "square")
      return <View style={{ width: size, height: size, borderRadius: size * 0.2, backgroundColor: c.fill, borderWidth: 3, borderColor: T.ink }} />;
    return (
      <View style={{ width: size, height: size * 0.9, alignItems: "center", justifyContent: "flex-end" }}>
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: size / 2,
            borderRightWidth: size / 2,
            borderBottomWidth: size * 0.86,
            borderLeftColor: "transparent",
            borderRightColor: "transparent",
            borderBottomColor: c.fill,
          }}
        />
      </View>
    );
  }
  if (item.art === "flower") return <Flower size={size} petal={c.fill} center={COLORS.yellow.fill} />;
  const Comp = ART[item.art] || Ball;
  return <Comp size={size} color={c.fill} deep={c.deep} />;
}

function DragItem({ item, home, itemSize, onDrop }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const lift = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Animated.spring(lift, { toValue: 1, useNativeDriver: false, friction: 6 }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        Animated.spring(lift, { toValue: 0, useNativeDriver: false, friction: 6 }).start();
        if (onDrop(item, g)) return;
        // wrong basket (or nowhere), wobble and go home
        shake.setValue(0);
        Animated.sequence([
          Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: false }),
          Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: false }),
          Animated.timing(shake, { toValue: 0, duration: 70, useNativeDriver: false }),
        ]).start();
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false, friction: 6 }).start();
      },
    })
  ).current;

  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.16] });
  const rot = shake.interpolate({ inputRange: [-1, 1], outputRange: ["-9deg", "9deg"] });

  return (
    <Animated.View
      style={[
        styles.item,
        {
          left: home.x,
          top: home.y,
          width: itemSize,
          height: itemSize,
          zIndex: 5,
          transform: [...pan.getTranslateTransform(), { scale }, { rotate: rot }],
        },
      ]}
      {...responder.panHandlers}
    >
      <Piece item={item} size={itemSize * (item.sizeScale || 1)} />
    </Animated.View>
  );
}

/* deal a level: every basket gets a fair share, order shuffled */
function deal(level) {
  const bins = level.bins;
  const out = [];
  for (let i = 0; i < level.n; i++) {
    const bin = bins[i % bins.length];
    const base = { id: i, bin };
    if (level.mode === "size") {
      out.push({ ...base, art: "ball", color: "blue", sizeScale: SIZES[bin].scale });
    } else if (level.kinds) {
      out.push({ ...base, color: bin, kind: level.kinds[i % level.kinds.length] });
    } else {
      out.push({ ...base, color: bin, art: level.arts[i % level.arts.length] });
    }
  }
  // shuffle so the same basket is not always next in line
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.map((it, i) => ({ ...it, slot: i }));
}

export function SortGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx % LEVELS.length];
  const [items, setItems] = useState([]);
  const [potted, setPotted] = useState({});
  const cyclingRef = useRef(false);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const nBins = level.bins.length;
  const basketW = Math.min(s(100), (dims.w - s(28)) / nBins - s(8));
  const basketH = basketW * 0.94;
  const basketGap = (dims.w - nBins * basketW) / (nBins + 1);
  const basketTop = dims.h * 0.1;
  // The frame is the basket BODY. The rendered column stacks a peek strip
  // of half a basket above it, so the container top sits at y - h/2.
  const frameOf = (i) => ({
    x: basketGap + i * (basketW + basketGap),
    y: basketTop + basketH * 0.5,
    w: basketW,
    h: basketH,
  });
  const framesRef = useRef([]);
  framesRef.current = level.bins.map((_, i) => frameOf(i));

  const itemSize = level.n > 9 ? s(50) : s(58);
  const cols = level.n > 9 ? 4 : 3;
  const rowGap = s(96);
  const colGap = Math.min(s(104), (dims.w - s(40)) / cols);
  const startX = (dims.w - (cols - 1) * colGap) / 2 - itemSize / 2;
  const homeFor = (slot) => ({
    x: startX + (slot % cols) * colGap,
    y: dims.h * 0.46 + Math.floor(slot / cols) * rowGap,
  });
  const homeRef = useRef(homeFor);
  homeRef.current = homeFor;

  const initedRef = useRef(false);
  useEffect(() => {
    if (dims.w > 1 && !initedRef.current) {
      initedRef.current = true;
      setItems(deal(LEVELS[levelIdx % LEVELS.length]));
    }
  }, [dims, levelIdx]);

  /* Drop test in stage coordinates: the item's own home plus how far it
     was dragged. Gesture page coordinates would include the safe-area
     inset, which is what made drops feel unreliable before. */
  const handleDrop = (item, g) => {
    const home = homeRef.current(item.slot);
    const cx = home.x + itemSize / 2 + g.dx;
    const cy = home.y + itemSize / 2 + g.dy;
    const pad = s(18);
    const frames = framesRef.current;
    // sideways forgiveness stops at half the gap so neighbours never overlap
    const gap = frames.length > 1 ? frames[1].x - (frames[0].x + frames[0].w) : pad * 2;
    const padX = Math.min(pad, gap / 2);
    const hit = frames.findIndex(
      (f) => cx > f.x - padX && cx < f.x + f.w + padX && cy > f.y - pad && cy < f.y + f.h + pad
    );
    if (hit < 0) return false; // dropped on the floor: just go home, no telling-off
    if (level.bins[hit] !== item.bin) {
      fx("drop");
      return false;
    }
    fx("pop");
    setItems((its) => its.filter((i) => i.id !== item.id));
    setPotted((p) => ({ ...p, [item.bin]: [...(p[item.bin] || []), item] }));
    return true;
  };

  /* A level is finished only once every one of its pieces is in a
     basket. Testing `items.length === 0` alone fired on the very first
     render (before the opening deal had landed) and silently skipped
     a level. */
  const pottedCount = Object.values(potted).reduce((a, b) => a + b.length, 0);
  useEffect(() => {
    if (cyclingRef.current || dims.w <= 1 || !initedRef.current) return;
    if (items.length !== 0 || pottedCount < level.n) return;
    cyclingRef.current = true;
    fx("complete");
    onDone("sort");
    setTimeout(() => {
      const nextIdx = levelIdx + 1;
      setLevelIdx(nextIdx);
      setPotted({});
      setItems(deal(LEVELS[nextIdx % LEVELS.length]));
      cyclingRef.current = false;
    }, 1300);
  }, [items, pottedCount, level.n, dims, onDone, levelIdx]);

  const done = items.length === 0;
  const hint = done
    ? "All sorted!"
    : level.mode === "size"
    ? "Sort the balls: big, middle and small"
    : `Put each ${level.label} in its colour`;

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <RoomScene
        w={dims.w}
        h={dims.h}
        floorY={dims.h * 0.42}
        wall={T.yellow}
        decor="bunting"
        rug={{ cx: dims.w / 2, cy: dims.h * 0.78, rx: dims.w * 0.44, ry: dims.h * 0.14, color: T.blue }}
      />

      {/* ---- baskets ---- */}
      {level.bins.map((binKey, i) => {
        const f = frameOf(i);
        const isSize = level.mode === "size";
        const c = isSize ? COLORS.blue : COLORS[binKey];
        const inside = potted[binKey] || [];
        return (
          <View key={binKey} pointerEvents="none" style={[styles.at, { left: f.x, top: f.y - f.h * 0.5, width: f.w }]}>
            {/* what is already in it, peeking over the rim */}
            <View style={[styles.peek, { height: f.h * 0.5 }]}>
              {inside.slice(-4).map((it, k) => (
                <View key={k} style={{ marginHorizontal: 1 }}>
                  <Piece item={it} size={f.w * 0.26 * (it.sizeScale || 1)} />
                </View>
              ))}
            </View>
            {/* the basket itself */}
            <View style={[styles.basket, { height: f.h, backgroundColor: c.fill, borderColor: T.ink }]}>
              <View style={[styles.rim, { backgroundColor: c.deep }]} />
              <View style={[styles.weave, { borderColor: c.deep }]} />
              {isSize ? (
                <View style={styles.sizeMark}>
                  <View
                    style={{
                      width: f.w * 0.42 * SIZES[binKey].scale,
                      height: f.w * 0.42 * SIZES[binKey].scale,
                      borderRadius: f.w,
                      backgroundColor: "#FFFFFF",
                      borderWidth: 2,
                      borderColor: T.ink,
                    }}
                  />
                </View>
              ) : null}
              <Text style={styles.tag}>{isSize ? SIZES[binKey].label : c.label}</Text>
            </View>
          </View>
        );
      })}

      {/* ---- the things to sort ---- */}
      {items.map((it) => (
        <DragItem
          key={`${levelIdx}-${it.id}`}
          item={it}
          home={homeFor(it.slot)}
          itemSize={itemSize}
          onDrop={handleDrop}
        />
      ))}

      <Prompt>{hint}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  at: { position: "absolute" },
  basket: {
    width: "100%",
    borderWidth: 2.5,
    borderTopWidth: 0,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: s(7),
    overflow: "hidden",
  },
  rim: { position: "absolute", top: 0, left: 0, right: 0, height: s(11) },
  weave: {
    position: "absolute",
    top: s(20),
    left: s(8),
    right: s(8),
    bottom: s(26),
    borderWidth: 1.5,
    borderRadius: s(8),
    opacity: 0.45,
  },
  sizeMark: { position: "absolute", top: "34%", alignSelf: "center" },
  tag: { fontFamily: F.bodyBold, fontSize: s(12.5), color: T.ink, opacity: 0.85 },
  peek: { flexDirection: "row", justifyContent: "center", alignItems: "flex-end" },
  item: { position: "absolute", alignItems: "center", justifyContent: "center" },
});
