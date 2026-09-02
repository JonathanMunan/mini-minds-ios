import React, { useRef, useState, useCallback } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Modal } from "react-native";
import { T, F, heading } from "../theme";
import { fx } from "../feedback";

/* A parental gate, read the number word and tap the matching numeral.
   Taps only (no press-and-hold), so it behaves identically with a thumb
   or a simulator mouse, and it needs reading to pass: little fingers
   can't get through by mashing. */
const WORDS = {
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  11: "eleven",
  12: "twelve",
};
const POOL = Object.keys(WORDS).map(Number);
const NEED = 2; // correct answers in a row to pass

function makeChallenge() {
  const target = POOL[Math.floor(Math.random() * POOL.length)];
  const options = [target];
  while (options.length < 4) {
    const n = POOL[Math.floor(Math.random() * POOL.length)];
    if (!options.includes(n)) options.push(n);
  }
  return { target, options: options.sort(() => Math.random() - 0.5) };
}

export function ParentGate({ onPass, onCancel }) {
  const [challenge, setChallenge] = useState(makeChallenge);
  const [streak, setStreak] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;
  // Taps are ignored while a miss is being shaken off and for a beat
  // after, so a mashing toddler cannot brute-force a one-in-four guess.
  const lockedRef = useRef(false);

  const wrong = useCallback(() => {
    fx("tap");
    lockedRef.current = true;
    setStreak(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 70, useNativeDriver: true }),
    ]).start(() => {
      setChallenge(makeChallenge());
      setTimeout(() => {
        lockedRef.current = false;
      }, 1100);
    });
  }, [shake]);

  const pick = (n) => {
    if (lockedRef.current) return;
    if (n === challenge.target) {
      fx("pop");
      if (streak + 1 >= NEED) {
        onPass();
      } else {
        setStreak(streak + 1);
        setChallenge(makeChallenge());
      }
    } else {
      wrong();
    }
  };

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.card,
            {
              transform: [
                { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-11, 11] }) },
              ],
            },
          ]}
        >
          <Text style={styles.title}>For grown-ups</Text>
          <Text style={styles.sub}>{streak > 0 ? "One more" : "Tap the number"}</Text>
          <Text style={styles.word}>{WORDS[challenge.target]}</Text>

          <View style={styles.grid}>
            {challenge.options.map((n) => (
              <Pressable
                key={n}
                onPress={() => pick(n)}
                style={({ pressed }) => [styles.numBtn, pressed && styles.numBtnPressed]}
                accessibilityRole="button"
                accessibilityLabel={`${n}`}
              >
                <Text style={styles.numText}>{n}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onCancel} hitSlop={14} style={{ marginTop: 20, paddingVertical: 6 }}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(76,67,58,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: T.bg,
    borderRadius: 30,
    paddingVertical: 32,
    paddingHorizontal: 28,
    alignItems: "center",
    width: "100%",
    maxWidth: 400,
  },
  title: { ...heading(23) },
  sub: { fontSize: 14, color: T.inkSoft, marginTop: 8, fontFamily: F.body },
  word: {
    ...heading(42),
    color: T.accent,
    marginTop: 6,
    marginBottom: 24,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    justifyContent: "center",
    maxWidth: 180, // forces a tidy 2 × 2 grid
  },
  numBtn: {
    width: 82,
    height: 76,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: T.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  numBtnPressed: { backgroundColor: T.yellow, transform: [{ translateY: 2 }] },
  numText: { fontSize: 30, fontFamily: F.bodyBold, color: T.ink },
  cancel: { fontSize: 15, color: T.inkSoft, fontFamily: F.bodySemi },
});
