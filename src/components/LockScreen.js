import React, { useEffect, useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Modal } from "react-native";
import { F, heading } from "../theme";

/* Sleep mode — shown when the daily screen-time limit is reached.
   A calm night scene the child can't dismiss; grown-ups tap through
   the gate to add time or change the limit. */
const STARS = [
  [0.16, 0.16, 8], [0.78, 0.13, 6], [0.3, 0.26, 5], [0.86, 0.3, 7],
  [0.12, 0.36, 6], [0.68, 0.4, 5], [0.5, 0.12, 6], [0.9, 0.5, 5],
  [0.2, 0.62, 6], [0.82, 0.68, 7], [0.4, 0.72, 5],
];

export function LockScreen({ onGrownup }) {
  const fade = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 1400, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 2800, useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 2800, useNativeDriver: true }),
      ])
    ).start();
  }, [fade, breathe]);

  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const glow = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.85] });

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={() => {}}>
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      {STARS.map(([x, y, s], i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            width: s,
            height: s,
            borderRadius: s / 2,
            backgroundColor: "#FBF7EE",
            opacity: 0.7,
          }}
        />
      ))}

      <Animated.Text style={{ fontSize: 120, opacity: glow, transform: [{ scale }] }}>🌙</Animated.Text>
      <Text style={styles.title}>Time for a rest</Text>
      <Text style={styles.sub}>See you soon 💤</Text>

      <Pressable onPress={onGrownup} hitSlop={12} style={styles.grown}>
        <Text style={styles.grownText}>Grown-up? Tap here</Text>
      </Pressable>
    </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#3B4A63",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...heading(28), color: "#FAF7F0", marginTop: 20 },
  sub: { fontSize: 16, color: "#C9D2E0", marginTop: 8, fontFamily: F.bodyMedium },
  grown: {
    position: "absolute",
    bottom: 54,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "rgba(251,247,238,0.4)",
  },
  grownText: { color: "#C9D2E0", fontSize: 14, fontFamily: F.bodySemi },
});
