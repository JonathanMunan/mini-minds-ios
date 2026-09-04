import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, Animated, PanResponder } from "react-native";
import { M, MPrompt, MBack, Bin, lifted } from "../minimal";
import { MIN_ART } from "../artMin";
import { fx } from "../feedback";
import { s } from "../layout";

/* GAME 6: SORT IT OUT
   Levels get harder as you go: three colours, then four, then a
   different idea altogether, sorting the same colour by size.

   Drawn in the minimal language. There is no room, no floor and no
   label on any bin, because the colour IS the label: a two-year-old
   cannot read "red", so the word was only ever decoration.

   Every object takes its colour from the bin it belongs in, so what a
   child sees always matches what they are being asked to match. */

const COLORS = { red: M.red, blue: M.blue, green: M.green, yellow: M.yellow };

const SIZES = {
  big: { key: "big", label: "big", scale: 1 },
  medium: { key: "medium", label: "middle", scale: 0.7 },
  small: { key: "small", label: "small", scale: 0.46 },
};

const SHAPES = ["circle", "square", "triangle"];

const LEVELS = [
  { id: "shapes", mode: "color", bins: ["red", "blue", "green"], kinds: SHAPES, n: 9, label: "shape" },
  { id: "toys", mode: "color", bins: ["red", "blue", "green"], arts: ["ball", "block", "car", "duck"], n: 9, label: "toy" },
  { id: "garden", mode: "color", bins: ["red", "blue", "green"], arts: ["bird", "beetle", "flower"], n: 9, label: "little friend" },
  { id: "four", mode: "color", bins: ["red", "blue", "green", "yellow"], arts: ["ball", "balloon", "block", "duck"], n: 12, label: "thing" },
  { id: "size", mode: "size", bins: ["big", "medium", "small"], n: 9, label: "ball" },
];

/* One object, always wearing its bin's colour. A flower keeps a yellow
   middle whatever colour its petals are, because that is the one part
   of a flower a child expects not to change. */
function Piece({ item, size }) {
  const c = COLORS[item.color] || M.blue;
  const Comp = MIN_ART[item.kind || item.art] || MIN_ART.ball;
  const deep = item.art === "flower" ? M.yellow.fill : c.deep;
  return <Comp size={size} color={c.fill} deep={deep} />;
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
        // wrong bin (or nowhere), wobble and go home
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

  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] });
  const rot = shake.interpolate({ inputRange: [-1, 1], outputRange: ["-9deg", "9deg"] });
  // The screen is flat at rest; a shadow appears only under the finger.
  const shadow = lift.interpolate({ inputRange: [0, 1], outputRange: [0, lifted.shadowOpacity] });

  return (
    <Animated.View
      style={[
        styles.item,
        lifted,
        {
          left: home.x,
          top: home.y,
          width: itemSize,
          height: itemSize,
          zIndex: 5,
          shadowOpacity: shadow,
          transform: [...pan.getTranslateTransform(), { scale }, { rotate: rot }],
        },
      ]}
      {...responder.panHandlers}
    >
      <Piece item={item} size={itemSize * (item.sizeScale || 1)} />
    </Animated.View>
  );
}

/* deal a level: every bin gets a fair share, order shuffled */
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
  // shuffle so the same bin is not always next in line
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

  const nBins = level.bins.length;
  const binW = Math.min(s(110), (dims.w - s(40)) / nBins - s(14));
  const binH = binW * 0.9;
  const binGap = (dims.w - nBins * binW) / (nBins + 1);
  const binTop = dims.h * 0.15;
  // The frame is the bin BODY. The rendered column stacks a peek strip
  // of half a bin above it, so the container top sits at y - h/2.
  const frameOf = (i) => ({
    x: binGap + i * (binW + binGap),
    y: binTop + binH * 0.5,
    w: binW,
    h: binH,
  });
  const framesRef = useRef([]);
  framesRef.current = level.bins.map((_, i) => frameOf(i));

  /* The tray of loose pieces sits on the same column grid as the bins,
     one directly under the other. Nothing about the layout hints at the
     answer (the deal is shuffled), but the eye reads an ordered grid as
     calm, and calm is most of what the minimal look is buying. */
  const itemSize = level.n > 9 ? s(60) : s(70);
  const cols = nBins;
  const rows = Math.ceil(level.n / cols);
  const colGap = binW + binGap;
  const startX = binGap + binW / 2 - itemSize / 2;
  /* The tray is centred in whatever room is left under the bins, so the
     slack is shared top and bottom instead of pooling at the foot of a
     tall screen. The cap stops an iPad from spreading the pieces so far
     apart that they stop reading as one group. */
  // The bin COLUMN starts half a bin above its body (that strip is where
  // sorted pieces peek out), so the free space begins at f.y + f.h, not
  // at binTop + binH. Measuring from the wrong one tipped the whole tray
  // upwards and pooled the slack under the last row.
  const trayArea = binTop + binH * 1.5;
  const trayRoom = dims.h * 0.96 - trayArea;
  const rowGap = rows > 1 ? Math.min(s(160), (trayRoom - itemSize) / (rows - 1)) : 0;
  const trayTop = trayArea + (trayRoom - ((rows - 1) * rowGap + itemSize)) / 2;
  const homeFor = (slot) => ({
    x: startX + (slot % cols) * colGap,
    y: trayTop + Math.floor(slot / cols) * rowGap,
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

  /* A level is finished only once every one of its pieces is in a bin.
     Testing `items.length === 0` alone fired on the very first render
     (before the opening deal had landed) and silently skipped a level. */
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

  const done = items.length === 0 && pottedCount >= level.n;
  const hint = done
    ? "All sorted"
    : level.mode === "size"
    ? "Big, middle and small"
    : "Match each colour";

  return (
    <View
      style={styles.stage}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {/* ---- bins ---- */}
      {level.bins.map((binKey, i) => {
        const f = frameOf(i);
        const isSize = level.mode === "size";
        const c = isSize ? M.blue : COLORS[binKey];
        const inside = potted[binKey] || [];
        const mark = f.w * 0.4 * (isSize ? SIZES[binKey].scale : 1);
        return (
          <View key={binKey} pointerEvents="none" style={[styles.at, { left: f.x, top: f.y - f.h * 0.5, width: f.w }]}>
            {/* What is already in it. The row is pulled down so the rim
                (drawn after this, and therefore over it) crops each piece
                about halfway. Sitting them ON the rim made a single piece
                look like a lid balanced on the bin. */}
            <View style={[styles.peek, { height: f.h * 0.5, marginBottom: -f.h * 0.13 }]}>
              {inside.slice(-4).map((it, k) => (
                /* A little sideways scatter, keyed off the piece's own id
                   so it never jumps: a single piece landing dead centre
                   read as a handle rather than as something in the bin. */
                <View key={k} style={{ marginHorizontal: 1, transform: [{ translateX: ((it.id % 5) - 2) * f.w * 0.07 }] }}>
                  <Piece item={it} size={f.w * 0.3 * (it.sizeScale || 1)} />
                </View>
              ))}
            </View>
            {/* the bin itself */}
            <View style={{ width: "100%", height: f.h }}>
              <Bin width={f.w} height={f.h} fill={c.fill} deep={c.deep} />
              {/* on the size round the bin shows the size it wants, cut
                  out of it in sand rather than drawn on top of it */}
              {isSize ? (
                <View
                  style={[
                    styles.sizeMark,
                    { width: mark, height: mark, borderRadius: mark / 2, marginLeft: -mark / 2 },
                  ]}
                />
              ) : null}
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

      <MPrompt tone={done ? "done" : undefined}>{hint}</MPrompt>
      <MBack onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: M.bg },
  at: { position: "absolute" },
  sizeMark: { position: "absolute", top: "38%", left: "50%", backgroundColor: M.bg },
  peek: { flexDirection: "row", justifyContent: "center", alignItems: "flex-end" },
  item: { position: "absolute", alignItems: "center", justifyContent: "center" },
});
