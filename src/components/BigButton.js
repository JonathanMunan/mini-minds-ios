import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { T } from "../theme";

export function BigButton({ children, color, deep, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bigBtn,
        { backgroundColor: color, shadowColor: deep },
        pressed && { transform: [{ translateY: 2 }] },
      ]}
    >
      <Text style={styles.bigBtnText}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bigBtn: {
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 22,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  bigBtnText: { fontSize: 19, fontWeight: "700", color: T.ink },
});
