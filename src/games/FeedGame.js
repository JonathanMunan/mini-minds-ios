import React, { useState, useRef, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Animated, PanResponder } from "react-native";
import { T } from "../theme";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Dog, Bunny, Monkey, Cat, Bone, Meat, Drumstick, Carrot, Lettuce, Apple, Banana, Grapes, Fish, Milk, Heart } from "../art";

import { RoomScene } from "../scenes";

const ANIMAL_ART = { dog: Dog, bunny: Bunny, monkey: Monkey, cat: Cat };
const FOOD_ART = { bone: Bone, meat: Meat, drumstick: Drumstick, carrot: Carrot, lettuce: Lettuce, apple: Apple, banana: Banana, grapes: Grapes, fish: Fish, milk: Milk };

/* GAME 7 — FEED THE ANIMALS
   Hungry friends visit one by one, and each *asks* for a food in a
   thought bubble. Find it on the tray and bring it up — the wrong
   snack just gets a gentle head-shake, never a fail. */
const GUESTS = [
  { animal: "dog", name: "the puppy", likes: ["bone", "meat", "drumstick"] },
  { animal: "bunny", name: "the bunny", likes: ["carrot", "lettuce", "apple"] },
  { animal: "monkey", name: "the monkey", likes: ["banana", "grapes", "apple"] },
  { animal: "cat", name: "the kitten", likes: ["fish", "milk", "drumstick"] },
];
const ALL_FOODS = ["bone", "meat", "drumstick", "carrot", "lettuce", "apple", "banana", "grapes", "fish", "milk"];
const REQUESTS_PER_GUEST = 5;

function makeTray(wanted) {
  const others = ALL_FOODS.filter((f) => f !== wanted).sort(() => Math.random() - 0.5).slice(0, 3);
  return [...others, wanted].sort(() => Math.random() - 0.5).map((f, i) => ({ id: i, food: f }));
}

function Treat({ item, home, onDrop }) {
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
      style={{ position: "absolute", left: home.x, top: home.y, transform: pan.getTranslateTransform() }}
      {...responder.panHandlers}
    >
      {React.createElement(FOOD_ART[item.food], { size: s(58) })}
    </Animated.View>
  );
}

export function FeedGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [guestIdx, setGuestIdx] = useState(0);
  const guest = GUESTS[guestIdx % GUESTS.length];
  const [wanted, setWanted] = useState(guest.likes[0]);
  const [tray, setTray] = useState(() => makeTray(GUESTS[0].likes[0]));
  const [fed, setFed] = useState(0);
  const [munch, setMunch] = useState(false);
  const cyclingRef = useRef(false);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const bounce = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  const wantedRef = useRef(wanted);
  wantedRef.current = wanted;
  const fedRef = useRef(0);
  fedRef.current = fed;
  const guestIdxRef = useRef(0);
  guestIdxRef.current = guestIdx;

  const sayNo = useCallback(() => {
    fx("tap");
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]).start();
  }, [shake]);

  const eat = useCallback(() => {
    fx("drop");
    setMunch(true);
    setTimeout(() => setMunch(false), 240);
    Animated.sequence([
      Animated.timing(bounce, { toValue: 1.12, duration: 110, useNativeDriver: true }),
      Animated.spring(bounce, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();

    const nextFed = fedRef.current + 1;
    if (nextFed >= REQUESTS_PER_GUEST) {
      // this guest is full and happy — the next one pads in
      cyclingRef.current = true;
      setFed(nextFed);
      fx("complete");
      onDone("feed");
      setTimeout(() => {
        const nIdx = guestIdxRef.current + 1;
        const nGuest = GUESTS[nIdx % GUESTS.length];
        const nWant = nGuest.likes[Math.floor(Math.random() * nGuest.likes.length)];
        setGuestIdx(nIdx);
        setFed(0);
        setWanted(nWant);
        setTray(makeTray(nWant));
        cyclingRef.current = false;
      }, 1500);
    } else {
      setFed(nextFed);
      const g = GUESTS[guestIdxRef.current % GUESTS.length];
      const nWant = g.likes[Math.floor(Math.random() * g.likes.length)];
      setWanted(nWant);
      setTray(makeTray(nWant));
    }
  }, [bounce, onDone]);

  const handleDrop = useCallback(
    (item, g) => {
      if (cyclingRef.current) return false;
      if (g.dy < -dimsRef.current.h * 0.2) {
        if (item.food === wantedRef.current) {
          eat();
          return true;
        }
        sayNo();
        return false;
      }
      return false;
    },
    [eat, sayNo]
  );

  const { w, h } = dims;
  const cx = w / 2;
  const full = fed >= REQUESTS_PER_GUEST;
  const gap = Math.min(s(88), w * 0.2);
  const startX = cx - gap * 1.5 - s(25);
  const homeFor = (id) => ({ x: startX + id * gap, y: h * 0.685 });

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <RoomScene
        w={w}
        h={h}
        floorY={h * 0.6}
        wall={T.pink}
        window={{ x: w * 0.07, y: h * 0.05, w: w * 0.3, h: h * 0.17, curtain: T.yellow }}
        rug={{ cx: cx, cy: h * 0.75, rx: w * 0.44, ry: h * 0.12, color: T.yellow }}
      />
      {/* animal */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: h * 0.14,
          alignSelf: "center",
          alignItems: "center",
          transform: [
            { scale: bounce },
            { rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ["-7deg", "7deg"] }) },
          ],
        }}
      >
        <View style={{ transform: [{ scale: munch ? 1.06 : 1 }] }}>
          {React.createElement(ANIMAL_ART[guest.animal], { size: s(150) })}
        </View>
      </Animated.View>

      {/* thought bubble with the wish */}
      {!full && (
        <View pointerEvents="none" style={[styles.bubble, { left: cx + s(54), top: h * 0.1 }]}>
          {React.createElement(FOOD_ART[wanted], { size: s(42) })}
          <View style={styles.bubbleDot1} />
          <View style={styles.bubbleDot2} />
        </View>
      )}

      {/* fullness hearts */}
      <View pointerEvents="none" style={{ position: "absolute", top: h * 0.34, alignSelf: "center", flexDirection: "row", gap: 6 }}>
        {Array.from({ length: REQUESTS_PER_GUEST }).map((_, i) => (
          <Heart key={i} size={s(26)} filled={i < fed} />
        ))}
      </View>

      {/* tray */}
      <View pointerEvents="none" style={[styles.tray, { left: cx - s(170), top: h * 0.705, width: s(340) }]} />

      {/* foods */}
      {!full &&
        tray.map((it) => (
          <Treat key={`${guestIdx}-${fed}-${it.id}`} item={it} home={homeFor(it.id)} onDrop={handleDrop} />
        ))}

      <Prompt>
        {full
          ? `${guest.name[0].toUpperCase() + guest.name.slice(1)} is full — thank you!`
          : `What does ${guest.name} want?`}
      </Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    width: s(74),
    height: s(66),
    borderRadius: s(26),
    backgroundColor: T.card,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: T.ink,
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  bubbleDot1: {
    position: "absolute",
    bottom: -8,
    left: 8,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: T.card,
  },
  bubbleDot2: {
    position: "absolute",
    bottom: -18,
    left: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: T.card,
  },
  tray: {
    position: "absolute",
    height: s(88),
    borderRadius: s(22),
    backgroundColor: T.wood,
    opacity: 0.55,
  },
});
