import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { T, F } from "../theme";

export function BackButton({ onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.backBtn, pressed && { transform: [{ translateY: 2 }] }]}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Back to home"
    >
      <Text style={styles.arrow}>←</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    position: "absolute",
    top: 14,
    left: 14,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: T.ink,
    shadowColor: T.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    zIndex: 20,
  },
  arrow: { fontSize: 22, color: T.ink, fontFamily: F.bodyBold },
});
