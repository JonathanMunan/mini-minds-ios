import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, PanResponder } from "react-native";
import { T } from "../theme";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Apple, Grapes, Lettuce, Carrot, Fish, Milk, Ladybug, Bee, Snail, Butterfly } from "../art";

import { RoomScene } from "../scenes";

const ART = { apple: Apple, grapes: Grapes, lettuce: Lettuce, carrot: Carrot, fish: Fish, milk: Milk, ladybug: Ladybug, bee: Bee, snail: Snail, butterfly: Butterfly };

/* GAME 6 — SORT BY COLOR
   Rounds rotate what you're sorting: shapes, then fruit, then little
   bugs — always into the basket of the matching colour. */
const BINS = [
  { color: T.clay, deep: T.clayDeep },
  { color: T.sky, deep: T.skyDeep },
  { color: T.sage, deep: T.sageDeep },
];

const ROUNDS = [
  {
    label: "shape",
    items: [
      { id: 0, bin: 0, kind: "circle" },
      { id: 1, bin: 1, kind: "square" },
      { id: 2, bin: 2, kind: "triangle" },
      { id: 3, bin: 1, kind: "circle" },
      { id: 4, bin: 0, kind: "triangle" },
      { id: 5, bin: 2, kind: "square" },
      { id: 6, bin: 2, kind: "circle" },
      { id: 7, bin: 0, kind: "square" },
      { id: 8, bin: 1, kind: "triangle" },
    ],
  },
  {
    label: "food",
    items: [
      { id: 0, bin: 0, art: "apple" },
      { id: 1, bin: 1, art: "milk" },
      { id: 2, bin: 2, art: "lettuce" },
      { id: 3, bin: 0, art: "carrot" },
      { id: 4, bin: 2, art: "lettuce" },
      { id: 5, bin: 1, art: "fish" },
      { id: 6, bin: 0, art: "apple" },
      { id: 7, bin: 1, art: "milk" },
      { id: 8, bin: 2, art: "lettuce" },
    ],
  },
  {
    label: "little creature",
    items: [
      { id: 0, bin: 0, art: "ladybug" },
      { id: 1, bin: 1, art: "butterfly" },
      { id: 2, bin: 2, art: "bee" },
      { id: 3, bin: 2, art: "snail" },
      { id: 4, bin: 0, art: "snail" },
      { id: 5, bin: 1, art: "butterfly" },
      { id: 6, bin: 0, art: "ladybug" },
      { id: 7, bin: 2, art: "bee" },
      { id: 8, bin: 1, art: "butterfly" },
    ],
  },
];

function Shape({ bin, kind, size = s(50) }) {
  const c = BINS[bin];
  if (kind === "circle")
    return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.color, borderWidth: 5, borderColor: c.deep }} />;
  if (kind === "square")
    return <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: c.color, borderWidth: 5, borderColor: c.deep }} />;
  return (
    <View
      style={{
        width: 0,
        height: 0,
        borderLeftWidth: size / 2,
        borderRightWidth: size / 2,
        borderBottomWidth: size * 0.86,
        borderLeftColor: "transparent",
        borderRightColor: "transparent",
        borderBottomColor: c.color,
      }}
    />
  );
}

function ItemFace({ item, size = s(50) }) {
  if (item.art) return React.createElement(ART[item.art], { size });
  return <Shape bin={item.bin} kind={item.kind} size={size} />;
}

function DragItem({ item, home, onDrop }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (!onDrop(item, g)) {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false, friction: 6 }).start();
        }
      },
    })
  ).current;

  return (
    <Animated.View
      style={[styles.item, { left: home.x, top: home.y, transform: pan.getTranslateTransform() }]}
      {...responder.panHandlers}
    >
      <ItemFace item={item} />
    </Animated.View>
  );
}

export function SortGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [roundIdx, setRoundIdx] = useState(0);
  const round = ROUNDS[roundIdx % ROUNDS.length];
  const [items, setItems] = useState(round.items);
  const [counts, setCounts] = useState([[], [], []]);
  const cyclingRef = useRef(false);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const handleDrop = (item, g) => {
    const { w, h } = dimsRef.current;
    const third = Math.floor((g.moveX / w) * 3);
    if (g.dy < -h * 0.18 && third === item.bin) {
      fx("pop");
      setItems((its) => its.filter((i) => i.id !== item.id));
      setCounts((c) => {
        const n = c.map((a) => a.slice());
        n[item.bin].push(item);
        return n;
      });
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (!cyclingRef.current && items.length === 0 && dims.w > 1) {
      cyclingRef.current = true;
      fx("complete");
      onDone("sort");
      // a new kind of sorting arrives
      setTimeout(() => {
        const nextIdx = roundIdx + 1;
        setRoundIdx(nextIdx);
        setCounts([[], [], []]);
        setItems(ROUNDS[nextIdx % ROUNDS.length].items);
        cyclingRef.current = false;
      }, 1100);
    }
  }, [items, dims, onDone, roundIdx]);

  const gapX = Math.min(s(112), dims.w * 0.27);
  const startX = dims.w / 2 - gapX - s(25);
  const homeFor = (id) => ({ x: startX + (id % 3) * gapX, y: dims.h * 0.58 + Math.floor(id / 3) * s(108) });

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <RoomScene
        w={dims.w}
        h={dims.h}
        floorY={dims.h * 0.5}
        wall={T.yellow}
        decor="bunting"
        rug={{ cx: dims.w / 2, cy: dims.h * 0.72, rx: dims.w * 0.42, ry: dims.h * 0.13, color: T.blue }}
      />
      {/* baskets */}
      <View style={styles.basketRow} pointerEvents="none">
        {BINS.map((b, i) => (
          <View key={i} style={[styles.basket, { backgroundColor: b.color, borderColor: b.deep }]}>
            <View style={styles.collected}>
              {counts[i].map((it, k) => (
                <View key={k} style={{ margin: 1 }}>
                  <ItemFace item={it} size={s(17)} />
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* draggable items */}
      {items.map((it) => (
        <DragItem key={`${roundIdx}-${it.id}`} item={it} home={homeFor(it.id)} onDrop={handleDrop} />
      ))}

      <Prompt>{items.length === 0 ? "All sorted!" : `Match each ${round.label} to its colour`}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  basketRow: {
    position: "absolute",
    top: "11%",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 14,
  },
  basket: {
    width: s(96),
    height: s(92),
    borderRadius: 18,
    borderWidth: 5,
    borderTopWidth: 0,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    justifyContent: "flex-end",
    padding: 7,
  },
  collected: { flexDirection: "row", flexWrap: "wrap-reverse" },
  item: {
    position: "absolute",
    width: s(60),
    height: s(60),
    alignItems: "center",
    justifyContent: "center",
  },
});
