import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Animated } from "react-native";
import { T, F, heading, logoType, OUTLINE, RADIUS } from "../theme";
import { fx, isSoundOn, setSoundOn } from "../feedback";
import { usePremium, isFreeGame } from "../premium";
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
import { s, fs, isTablet } from "../layout";

/* Cards cycle the four brand pastels — the same trick a printed
   workbook uses to colour-code pages into a cohesive set. */
const GAMES = [
  { id: "sweep", name: "Sweep the mess", Icon: Broom, color: T.blue },
  { id: "fold", name: "Fold the laundry", Icon: Basket, color: T.pink },
  { id: "brush", name: "Brush their teeth", Icon: Toothbrush, color: T.purple },
  { id: "sort", name: "Sort by color", Icon: Palette, color: T.yellow },
  { id: "water", name: "Water the garden", Icon: PottedPlant, color: T.blue },
  { id: "feed", name: "Feed the animals", Icon: Dog, color: T.pink },
  { id: "button", name: "Get dressed", Icon: Coat, color: T.purple },
  { id: "shoe", name: "Tie the shoe", Icon: Sneaker, color: T.yellow },
  { id: "bed", name: "Make the bed", Icon: Bed, color: T.blue },
];

function GameCard({ game, index, onPick, onLockedPick, locked, completed }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      delay: 60 + index * 55,
      useNativeDriver: true,
    }).start();
  }, [anim, index]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [
          { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
        ],
      }}
    >
      <Pressable
        onPress={() => {
          fx("tap");
          if (locked) onLockedPick();
          else onPick(game.id);
        }}
        style={({ pressed }) => [
          styles.gameCard,
          { backgroundColor: game.color },
          pressed && { transform: [{ translateY: 3 }] },
        ]}
      >
        {/* Cards stay full-strength even though every activity is Plus:
            dimming all nine made the whole shelf look broken rather than
            inviting. The badge alone says it needs unlocking. */}
        <game.Icon size={s(84)} />
        <Text style={styles.gameName}>{game.name}</Text>
        {locked ? (
          <View style={styles.lockBadge}>
            <Text style={{ fontSize: 16 }}>🔒</Text>
            <Text style={styles.lockText}>Plus</Text>
          </View>
        ) : (
          completed.has(game.id) && (
            <View style={styles.flower}>
              <Flower size={s(26)} />
            </View>
          )
        )}
      </Pressable>
    </Animated.View>
  );
}

export function Home({ onPick, completed, onOpenParent, onLockedPick }) {
  const { isPlus } = usePremium();
  const [sound, setSound] = useState(isSoundOn());
  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundOn(next);
    if (next) fx("pop");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 20 }}
    >
      <Pressable
        onPress={onOpenParent}
        hitSlop={12}
        style={styles.parentBtn}
        accessibilityLabel="For grown-ups"
      >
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

      <Text style={styles.logo}>
        mini<Text style={{ color: T.accent }}> minds</Text>
      </Text>
      <Text style={styles.tagline}>little hands, real skills</Text>

      <View style={{ width: "100%", maxWidth: isTablet ? 720 : 520, gap: s(18) }}>
        {GAMES.map((g, i) => (
          <GameCard
            key={g.id}
            game={g}
            index={i}
            onPick={onPick}
            onLockedPick={onLockedPick}
            locked={!isPlus && !isFreeGame(g.id)}
            completed={completed}
          />
        ))}
      </View>

      <Text style={styles.parentNote}>
        For grown-ups: no ads, no rewards loops, no fail states. Play is
        open-ended and calm — and the ⏱ button sets a gentle daily limit.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  soundBtn: {
    position: "absolute",
    top: 44,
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
    top: 44,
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
  logo: { ...logoType(fs(48)) },
  tagline: {
    color: T.accent,
    fontFamily: F.bodyBold,
    fontSize: fs(12),
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginTop: 10,
    marginBottom: 32,
  },
  gameCard: {
    borderRadius: RADIUS.card,
    paddingVertical: s(26),
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
    ...OUTLINE,
    shadowColor: T.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  gameName: { ...heading(fs(20)), marginTop: 2 },
  flower: { position: "absolute", top: 12, right: 14, fontSize: 22 },
  lockBadge: {
    position: "absolute",
    top: 10,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: T.card,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: T.ink,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  lockText: { fontSize: 13, fontFamily: F.bodyBold, color: T.ink },
  parentNote: {
    marginTop: 36,
    color: T.inkSoft,
    fontFamily: F.body,
    fontSize: 12.5,
    textAlign: "center",
    maxWidth: 420,
    lineHeight: 19,
  },
});
