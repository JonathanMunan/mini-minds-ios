import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, Pressable, LayoutAnimation, Animated, useWindowDimensions } from "react-native";
import { T } from "../theme";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { Basket } from "../art";
import { s } from "../layout";

/* GAME 3 — FOLD THE LAUNDRY
   A whole basket to work through: towel, shirt, washcloth, socks,
   trousers and a big blanket.
   Each folds differently, and the folded pile grows on the shelf. */
const ITEMS = [
  {
    name: "towel",
    color: T.blue,
    stripe: "#FFFFFF",
    hem: T.yellowDeep,
    steps: [
      { w: 300, h: 220, prompt: "Fold the towel in half" },
      { w: 300, h: 112, prompt: "Now fold it across" },
      { w: 156, h: 112, prompt: "And once more" },
      { w: 156, h: 62, prompt: "Give it a little pat" },
    ],
  },
  {
    name: "shirt",
    color: T.sky,
    stripe: null,
    hem: T.skyDeep,
    sleeves: true,
    steps: [
      { w: 210, h: 230, prompt: "Tuck the sleeves in" },
      { w: 210, h: 230, prompt: "Fold the shirt down" },
      { w: 210, h: 118, prompt: "Pat it flat" },
    ],
  },
  {
    name: "washcloth",
    color: T.sage,
    stripe: T.card,
    hem: T.sageDeep,
    steps: [
      { w: 180, h: 180, prompt: "Fold the little washcloth" },
      { w: 180, h: 92, prompt: "Fold it again" },
      { w: 94, h: 92, prompt: "Pat it — so neat!" },
    ],
  },
  {
    name: "socks",
    color: T.butter,
    stripe: T.card,
    hem: T.butterDeep,
    steps: [
      { w: 230, h: 120, prompt: "Match the little socks" },
      { w: 120, h: 120, prompt: "Fold them together" },
      { w: 120, h: 66, prompt: "Pat the socks" },
    ],
  },
  {
    name: "trousers",
    color: T.sky,
    stripe: null,
    hem: T.skyDeep,
    steps: [
      { w: 150, h: 280, prompt: "Fold the trousers over" },
      { w: 150, h: 148, prompt: "Fold them in half" },
      { w: 150, h: 80, prompt: "Pat them flat" },
    ],
  },
  {
    name: "blanket",
    color: T.lav,
    stripe: T.card,
    hem: T.lavDeep,
    steps: [
      { w: 320, h: 250, prompt: "The big blanket! Fold it down" },
      { w: 320, h: 128, prompt: "Fold it across" },
      { w: 165, h: 128, prompt: "One more fold" },
      { w: 165, h: 66, prompt: "Pat the blanket" },
    ],
  },
];

import { RoomScene } from "../scenes";

export function FoldGame({ onDone, onHome }) {
  const { width: winW, height: winH } = useWindowDimensions();
  const [itemIdx, setItemIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [pile, setPile] = useState([]); // colors of folded items on the shelf
  const cyclingRef = useRef(false);
  const pat = useRef(new Animated.Value(1)).current;

  const item = ITEMS[itemIdx % ITEMS.length];
  const step_ = item.steps[Math.min(step, item.steps.length - 1)];
  const lastStep = step >= item.steps.length - 1;
  const showSleeves = item.sleeves && step === 0;

  const advance = () => {
    if (cyclingRef.current) return;
    LayoutAnimation.configureNext(LayoutAnimation.create(300, "easeInEaseOut", "scaleXY"));
    if (!lastStep) {
      fx("pop");
      setStep(step + 1);
      return;
    }
    // patted — item is done, onto the shelf it goes
    cyclingRef.current = true;
    fx("complete");
    Animated.sequence([
      Animated.timing(pat, { toValue: 0.9, duration: 110, useNativeDriver: true }),
      Animated.spring(pat, { toValue: 1, friction: 4, tension: 90, useNativeDriver: true }),
    ]).start();
    onDone("fold");
    setTimeout(() => {
      LayoutAnimation.configureNext(LayoutAnimation.create(300, "easeInEaseOut", "scaleXY"));
      setPile((p) => {
        const next = [...p, item.color];
        return next.length > 4 ? [] : next; // shelf full → put away, start fresh
      });
      setItemIdx((i) => i + 1);
      setStep(0);
      cyclingRef.current = false;
    }, 1100);
  };

  return (
    <View style={{ flex: 1, backgroundColor: T.bg, alignItems: "center", justifyContent: "center" }}>
      <RoomScene w={winW} h={winH} floorY={winH * 0.8} wall={T.pink} decor="machine" />
      {/* shelf with the folded pile */}
      <View pointerEvents="none" style={styles.shelfWrap}>
        <View style={styles.shelfStack}>
          {pile.map((c, i) => (
            <View key={i} style={[styles.folded, { backgroundColor: c }]} />
          ))}
        </View>
        <View style={styles.shelf} />
      </View>

      {/* laundry basket hint (what's coming) */}
      <View pointerEvents="none" style={styles.basket}>
        <Basket size={68} />
      </View>

      <Animated.View style={{ transform: [{ scale: pat }] }}>
        {/* thickness layers */}
        {Array.from({ length: Math.min(step, 2) }).map((_, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: -3 - i * 3,
              right: 3 + i * 3,
              top: 3 + i * 3,
              bottom: -3 - i * 3,
              backgroundColor: item.hem,
              opacity: 0.25,
              borderRadius: 18,
            }}
          />
        ))}

        <Pressable
          onPress={advance}
          style={[
            styles.garment,
            { width: s(step_.w), height: s(step_.h), backgroundColor: item.color, borderColor: item.hem },
          ]}
        >
          {/* stripes for cloth items */}
          {item.stripe && (
            <View style={[StyleSheet.absoluteFill, { flexDirection: "row" }]}>
              {Array.from({ length: 8 }).map((_, i) => (
                <View key={i} style={{ flex: 1, backgroundColor: i % 2 ? item.stripe : "transparent" }} />
              ))}
            </View>
          )}
          {/* shirt collar */}
          {item.sleeves && step < item.steps.length && (
            <View style={[styles.collar, { backgroundColor: item.hem }]} />
          )}
          {/* creases */}
          {step >= 1 && <View style={styles.creaseH} />}
          {step >= 2 && <View style={styles.creaseV} />}
        </Pressable>

        {/* sleeves stick out until tucked */}
        {showSleeves && (
          <>
            <View style={[styles.sleeve, { left: -46, backgroundColor: item.color, borderColor: item.hem }]} />
            <View style={[styles.sleeve, { right: -46, backgroundColor: item.color, borderColor: item.hem }]} />
          </>
        )}
      </Animated.View>

      <Prompt>{step_.prompt}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  garment: { borderRadius: 18, overflow: "hidden", borderWidth: 6 },
  sleeve: {
    position: "absolute",
    top: 18,
    width: 60,
    height: 110,
    borderRadius: 18,
    borderWidth: 6,
    transform: [{ rotate: "18deg" }],
  },
  collar: {
    position: "absolute",
    alignSelf: "center",
    top: -4,
    width: 84,
    height: 26,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    opacity: 0.85,
    zIndex: 2,
  },
  creaseH: {
    position: "absolute",
    top: 7,
    left: 10,
    right: 10,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(76,67,58,0.28)",
    zIndex: 2,
  },
  creaseV: {
    position: "absolute",
    left: 7,
    top: 10,
    bottom: 10,
    width: 3,
    borderRadius: 2,
    backgroundColor: "rgba(76,67,58,0.28)",
    zIndex: 2,
  },
  shelfWrap: { position: "absolute", top: "13%", right: 24, alignItems: "center", width: 120 },
  shelfStack: { flexDirection: "column-reverse", alignItems: "center", minHeight: 10 },
  folded: { width: 92, height: 20, borderRadius: 7, marginTop: 3, opacity: 0.95 },
  shelf: { width: 120, height: 10, borderRadius: 5, backgroundColor: T.wood, marginTop: 4 },
  basket: { position: "absolute", top: "14%", left: 26 },
});
