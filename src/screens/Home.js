import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Image } from "react-native";
import { T, F, heading, logoType, OUTLINE, RADIUS } from "../theme";
import { fx, isSoundOn, setSoundOn } from "../feedback";
import * as Speech from "expo-speech";
import { usePremium, isFreeGame } from "../premium";
import { MomoIdle, HOUSE } from "../momo";
import {
  Broom,
  Basket,
  Toothbrush,
  Palette,
  PottedPlant,
  Dog,
  Coat,
  Sneaker,
  Bed,
  Flower,
} from "../art";
import { s, fs } from "../layout";

/* ------------------------------------------------------------------
   HOME — Momo's house. The activity list became a storybook cutaway
   dollhouse: each room holds the activities that really happen there,
   and tapping a room either starts its activity or opens a little
   chooser. Momo waits in the garden.
------------------------------------------------------------------- */
const GAME_META = {
  sweep: { name: "Sweep the mess", Icon: Broom },
  fold: { name: "Fold the laundry", Icon: Basket },
  brush: { name: "Brush their teeth", Icon: Toothbrush },
  sort: { name: "Sort by color", Icon: Palette },
  water: { name: "Water the garden", Icon: PottedPlant },
  feed: { name: "Feed the animals", Icon: Dog },
  button: { name: "Get dressed", Icon: Coat },
  shoe: { name: "Tie the shoe", Icon: Sneaker },
  bed: { name: "Make the bed", Icon: Bed },
};

/* Room hotspots as fractions of the house image. */
const ROOMS = [
  { id: "bathroom", games: ["brush"], x: 0.08, y: 0.24, w: 0.395, h: 0.285 },
  { id: "bedroom", games: ["bed", "button"], x: 0.475, y: 0.24, w: 0.445, h: 0.285 },
  { id: "kitchen", games: ["feed", "sweep"], x: 0.08, y: 0.525, w: 0.42, h: 0.29 },
  { id: "playroom", games: ["fold", "sort", "shoe"], x: 0.5, y: 0.525, w: 0.42, h: 0.29 },
  { id: "garden", games: ["water"], x: 0.0, y: 0.815, w: 1.0, h: 0.185 },
];

/* The soft glow that says "this room is tappable" — each room breathes
   once in turn, then the cycle rests and repeats. */
function RoomGlow({ rect, index }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const seq = Animated.loop(
      Animated.sequence([
        Animated.delay(900 + index * 700),
        Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: 700, useNativeDriver: true }),
        Animated.delay(3500 - index * 700 > 0 ? 3500 - index * 700 : 0),
      ])
    );
    seq.start();
    return () => seq.stop();
  }, [a, index]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: 18,
        backgroundColor: "#FFFFFF",
        opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0, 0.16] }),
      }}
    />
  );
}

function ChooserCard({ id, locked, completed, onPress }) {
  const meta = GAME_META[id];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chooserCard, pressed && { transform: [{ translateY: 2 }] }]}
    >
      <meta.Icon size={s(56)} />
      <Text style={styles.chooserName}>{meta.name}</Text>
      {locked ? (
        <View style={styles.lockBadge}>
          <Text style={{ fontSize: 14 }}>🔒</Text>
          <Text style={styles.lockText}>Plus</Text>
        </View>
      ) : (
        completed.has(id) && (
          <View style={styles.chooserFlower}>
            <Flower size={s(22)} />
          </View>
        )
      )}
    </Pressable>
  );
}

export function Home({ onPick, completed, onOpenParent, onLockedPick }) {
  const { isPlus } = usePremium();
  const [sound, setSound] = useState(isSoundOn());
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [roomOpen, setRoomOpen] = useState(null); // room object while chooser is up

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundOn(next);
    if (next) fx("pop");
  };

  const pick = (id) => {
    fx("tap");
    setRoomOpen(null);
    if (!isPlus && !isFreeGame(id)) onLockedPick();
    else onPick(id);
  };

  const tapRoom = (room) => {
    fx("tap");
    setRoomOpen(room);
  };

  // Momo invites the child to pick a room — spoken once per visit home
  useEffect(() => {
    const t = setTimeout(() => {
      if (isSoundOn()) {
        Speech.speak("Pick a room!", { rate: 0.92, pitch: 1.5 });
      }
    }, 700);
    return () => {
      clearTimeout(t);
      Speech.stop();
    };
  }, []);

  // aspect-fit the house against the space below the header,
  // anchored to the bottom so the garden meets the screen edge
  const headerH = s(92);
  const availH = Math.max(0, dims.h - headerH);
  const imgW = Math.min(dims.w, (availH * HOUSE.w) / HOUSE.h);
  const imgH = (imgW * HOUSE.h) / HOUSE.w;
  const imgLeft = (dims.w - imgW) / 2;
  const imgTop = dims.h - imgH;

  const roomRect = (r) => ({
    left: imgLeft + r.x * imgW,
    top: imgTop + r.y * imgH,
    width: r.w * imgW,
    height: r.h * imgH,
  });

  // one small bloom on the grass for every activity mastered
  const blooms = Math.min(completed.size, 9);

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {dims.w > 0 && (
        <>
          <Image
            source={HOUSE.src}
            style={{ position: "absolute", left: imgLeft, top: imgTop, width: imgW, height: imgH }}
            resizeMode="cover"
          />

          {/* soft tappable-room glows */}
          {ROOMS.map((r, i) => (
            <RoomGlow key={r.id} rect={roomRect(r)} index={i} />
          ))}

          {/* Momo's speech bubble */}
          <View
            pointerEvents="none"
            style={[
              styles.bubble,
              {
                left: imgLeft + imgW * 0.06,
                top: imgTop + imgH * 0.975 - imgH * 0.115 - s(46),
              },
            ]}
          >
            <Text style={styles.bubbleText}>Pick a room!</Text>
            <View style={styles.bubbleTail} />
          </View>

          {/* Momo waits by the garden path */}
          <MomoIdle
            pose="front"
            height={imgH * 0.115}
            style={{
              position: "absolute",
              left: imgLeft + imgW * 0.175,
              top: imgTop + imgH * 0.975 - imgH * 0.115,
            }}
          />

          {/* blooms earned so far, planted along the fence */}
          {Array.from({ length: blooms }).map((_, i) => (
            <View
              key={i}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: imgLeft + imgW * (0.63 + (i % 5) * 0.062),
                top: imgTop + imgH * (i < 5 ? 0.895 : 0.935),
              }}
            >
              <Flower size={s(20)} />
            </View>
          ))}

          {/* room hotspots */}
          {ROOMS.map((r) => {
            const rect = roomRect(r);
            return (
              <Pressable
                key={r.id}
                onPress={() => tapRoom(r)}
                style={({ pressed }) => [
                  {
                    position: "absolute",
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                    borderRadius: 18,
                  },
                  pressed && { backgroundColor: "rgba(255,255,255,0.22)" },
                ]}
                accessibilityLabel={r.id}
              />
            );
          })}
        </>
      )}

      {/* header */}
      <Pressable onPress={onOpenParent} hitSlop={12} style={styles.parentBtn} accessibilityLabel="For grown-ups">
        <Text style={{ fontSize: 20 }}>⏱️</Text>
      </Pressable>
      <Pressable
        onPress={toggleSound}
        hitSlop={12}
        style={styles.soundBtn}
        accessibilityRole="switch"
        accessibilityLabel={sound ? "Sound on" : "Sound off"}
        accessibilityState={{ checked: sound }}
      >
        <Text style={{ fontSize: 22 }}>{sound ? "🔊" : "🔈"}</Text>
      </Pressable>
      <View pointerEvents="none" style={styles.headerWrap}>
        <Text style={styles.logo}>
          mini<Text style={{ color: T.accent }}> minds</Text>
        </Text>
      </View>

      {/* room chooser */}
      {roomOpen && (
        <View style={styles.overlay}>
          <Pressable style={styles.dim} onPress={() => setRoomOpen(null)} />
          <View pointerEvents="box-none" style={styles.chooserWrap}>
            {roomOpen.games.map((id) => (
              <ChooserCard
                key={id}
                id={id}
                locked={!isPlus && !isFreeGame(id)}
                completed={completed}
                onPress={() => pick(id)}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  soundBtn: {
    position: "absolute",
    top: 14,
    right: 22,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: T.card,
    alignItems: "center",
    justifyContent: "center",
    ...OUTLINE,
    zIndex: 20,
  },
  parentBtn: {
    position: "absolute",
    top: 14,
    left: 22,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: T.card,
    alignItems: "center",
    justifyContent: "center",
    ...OUTLINE,
    zIndex: 20,
  },
  headerWrap: { position: "absolute", top: 18, left: 0, right: 0, alignItems: "center", zIndex: 10 },
  bubble: {
    position: "absolute",
    backgroundColor: T.card,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: T.ink,
    paddingVertical: 7,
    paddingHorizontal: 13,
    zIndex: 5,
  },
  bubbleText: { fontFamily: F.display, fontSize: fs(15), color: T.ink },
  bubbleTail: {
    position: "absolute",
    bottom: -8,
    right: 22,
    width: 14,
    height: 14,
    backgroundColor: T.card,
    borderRightWidth: 2.5,
    borderBottomWidth: 2.5,
    borderColor: T.ink,
    transform: [{ rotate: "45deg" }],
  },
  logo: { ...logoType(fs(34)) },
  overlay: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 30 },
  dim: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "rgba(76,67,58,0.4)" },
  chooserWrap: {
    position: "absolute", left: 0, right: 0, top: 0, bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: s(14),
    padding: 24,
  },
  chooserCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: T.card,
    borderRadius: RADIUS.card,
    paddingVertical: s(16),
    alignItems: "center",
    gap: 8,
    ...OUTLINE,
    shadowColor: T.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  chooserName: { ...heading(fs(18)) },
  chooserFlower: { position: "absolute", top: 10, right: 12 },
  lockBadge: {
    position: "absolute",
    top: 10,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: T.bg,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: T.ink,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  lockText: { fontSize: 12, fontFamily: F.bodyBold, color: T.ink },
});
