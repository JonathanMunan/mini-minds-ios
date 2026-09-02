import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { T, F } from "../theme";
import { fs } from "../layout";

/* The instruction pill, white sticker with the 2px ink outline and a
   hard offset shadow, Nunito for easy reading aloud. */
export function Prompt({ children }) {
  return (
    <View style={styles.prompt} pointerEvents="none">
      <Text style={styles.promptText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  prompt: {
    position: "absolute",
    top: 22,
    alignSelf: "center",
    maxWidth: "74%",
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: T.ink,
    shadowColor: T.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    zIndex: 10,
  },
  promptText: {
    fontFamily: F.bodySemi,
    fontSize: fs(16),
    color: T.ink,
    textAlign: "center",
  },
});
