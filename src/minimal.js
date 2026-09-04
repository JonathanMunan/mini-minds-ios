/* ------------------------------------------------------------------
   MINI MINDS: the minimal language

   A deliberate reduction of the original look. The rules:

     1. Sand is the whole background. No rooms, no floors, no walls.
     2. Nothing gets an outline. Shape and colour do the work.
     3. Colour is the label. A two-year-old cannot read "red".
     4. One focal point per screen, and generous space around it.
     5. Chrome is quiet: thin marks, soft grey, never a button that
        competes with the toy.

   Shadows are soft and only appear while something is held, so the
   screen is flat at rest and lifts only where a finger is.
------------------------------------------------------------------- */

import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { fs, s } from "./layout";

export const M = {
  bg: "#FAF7F0",       // sand, the only background there is
  ink: "#141414",      // reserved for the few places text must be firm
  hint: "#7A7468",     // prompts and chrome: readable, never loud
  faint: "#ECE6DA",    // the one surface tone, for empty states

  /* Object colours. Flat fills; `deep` is for the second plane of a
     two-tone piece (a wheel, a wing, a rim), never for an outline. */
  red: { key: "red", fill: "#E27D62", deep: "#C4634A" },
  blue: { key: "blue", fill: "#6FA6C9", deep: "#4E85A8" },
  green: { key: "green", fill: "#8CBE84", deep: "#6B9C63" },
  yellow: { key: "yellow", fill: "#EDBF5D", deep: "#CC9E3C" },
  tan: { key: "tan", fill: "#D9B48F", deep: "#B08A63" },   // fur, wood, anything warm
  cloth: { key: "cloth", fill: "#FFFFFF", deep: "#E6DFD2" }, // sheets and pillows
};

/* Two shadows, and only two. `resting` separates a big pale object from
   the sand it sits on, since nothing has an outline to do that job any
   more. `lifted` is stronger and appears only while a child is holding
   something, so the screen stays flat until a finger touches it. */
export const resting = {
  shadowColor: "#3A342B",
  shadowOpacity: 0.1,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
};

export const lifted = {
  shadowColor: "#3A342B",
  shadowOpacity: 0.2,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 10 },
  elevation: 8,
};

/* The instruction. Plain text on sand: no pill, no border, no shadow.
   It reads as a caption rather than a sign, which keeps the toys as
   the only thing on the screen that looks touchable. */
export function MPrompt({ children, tone }) {
  return (
    <View style={styles.prompt} pointerEvents="none">
      <Text style={[styles.promptText, tone === "done" && styles.promptDone]}>{children}</Text>
    </View>
  );
}

/* Back: a thin chevron with a big invisible target. No circle, no
   outline, no shadow. Parents find it, children ignore it. */
export function MBack({ onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.45 }]}
      hitSlop={18}
      accessibilityRole="button"
      accessibilityLabel="Back to home"
    >
      <Svg width={s(22)} height={s(22)} viewBox="0 0 24 24">
        <Path
          d="M15 4 L7 12 L15 20"
          stroke={M.hint}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </Pressable>
  );
}

/* A bin. Tapered tub, flat fill, one darker band at the rim. That band
   is the entire amount of depth in the design. */
export function Bin({ width, height, fill, deep }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none">
      <Path
        d="M7 8 L93 8 L86 84 Q85 100 70 100 L30 100 Q15 100 14 84 Z"
        fill={fill}
      />
      <Rect x="0" y="0" width="100" height="16" rx="7" fill={deep} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  prompt: { position: "absolute", top: s(64), alignSelf: "center", maxWidth: "80%", zIndex: 10 },
  promptText: {
    fontFamily: "Nunito-SemiBold",
    fontSize: fs(16.5),
    color: M.hint,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  promptDone: { color: M.green.deep },
  back: {
    position: "absolute",
    top: s(20),
    left: s(20),
    width: s(40),
    height: s(40),
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
});
