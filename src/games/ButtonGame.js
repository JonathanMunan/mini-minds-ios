import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, Pressable, Animated, LayoutAnimation, PanResponder } from "react-native";
import { T } from "../theme";
import { M } from "../minimal";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";

/* GAME 8: GET DRESSED
   First button up the coat, then zip the jacket, a real zipper you
   pull all the way up. New colours every time round. */
const COUNT = 6;
const OUTFITS = [
  { coat: M.blue.fill, deep: M.blue.deep },
  { coat: M.green.fill, deep: M.green.deep },
  { coat: M.red.fill, deep: M.red.deep },
  { coat: M.yellow.fill, deep: M.yellow.deep },
];
/* The coat cycles through every colour in the palette, so a fastened
   button cannot be one of them or it would vanish on its own coat. It
   is a pale disc; an unfastened one is an empty ring. */
const FASTENED = "#FBF3E4";

const COAT_W = s(262);
const COAT_H = s(344);
const TRACK_TOP = s(60);
const TRACK_BOTTOM = COAT_H - s(40);
const TRACK_H = TRACK_BOTTOM - TRACK_TOP;

export function ButtonGame({ onDone, onHome }) {
  const [outfitIdx, setOutfitIdx] = useState(0);
  const [stage, setStage] = useState("buttons"); // "buttons" | "zip"
  const [done, setDone] = useState(() => Array(COUNT).fill(false));
  const [zip, setZip] = useState(0); // 0..1
  const cyclingRef = useRef(false);
  const scales = useRef(Array.from({ length: COUNT }, () => new Animated.Value(1))).current;

  const outfit = OUTFITS[outfitIdx % OUTFITS.length];
  const zipOutfit = OUTFITS[(outfitIdx + 1) % OUTFITS.length];

  const zipRef = useRef(0);
  zipRef.current = zip;
  const zipStartRef = useRef(0);
  const lastTickRef = useRef(0);
  // Round timers die with the screen; a stray one used to schedule a
  // LayoutAnimation onto whatever the Home screen did next.
  const cycleTO = useRef(null);
  useEffect(() => () => cycleTO.current && clearTimeout(cycleTO.current), []);

  const zipResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        zipStartRef.current = zipRef.current;
      },
      onPanResponderMove: (_, g) => {
        if (cyclingRef.current) return;
        const next = Math.max(0, Math.min(1, zipStartRef.current + -g.dy / TRACK_H));
        // little clicks as the zip rides up
        if (Math.floor(next * 6) !== lastTickRef.current) {
          lastTickRef.current = Math.floor(next * 6);
          fx("tap");
        }
        setZip(next);
        if (next > zipRef.current) fx("zip");
        if (next >= 0.97 && !cyclingRef.current) {
          cyclingRef.current = true;
          fx("complete");
          onDone("button");
          // all dressed! next outfit
          cycleTO.current = setTimeout(() => {
            LayoutAnimation.configureNext(LayoutAnimation.create(300, "easeInEaseOut", "scaleXY"));
            setOutfitIdx((i) => i + 1);
            setStage("buttons");
            setDone(Array(COUNT).fill(false));
            setZip(0);
            lastTickRef.current = 0;
            cyclingRef.current = false;
          }, 1300);
        }
      },
    })
  ).current;

  const fasten = (i) => {
    if (done[i] || cyclingRef.current || stage !== "buttons") return;
    fx("pop");
    LayoutAnimation.configureNext(LayoutAnimation.create(280, "easeInEaseOut", "scaleXY"));
    Animated.sequence([
      Animated.timing(scales[i], { toValue: 1.3, duration: 120, useNativeDriver: true }),
      Animated.spring(scales[i], { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    const next = done.slice();
    next[i] = true;
    setDone(next);
    if (next.every(Boolean)) {
      cyclingRef.current = true;
      fx("sparkle");
      // coat done, now the zippy jacket goes on top
      cycleTO.current = setTimeout(() => {
        LayoutAnimation.configureNext(LayoutAnimation.create(300, "easeInEaseOut", "scaleXY"));
        setStage("zip");
        cyclingRef.current = false;
      }, 900);
    }
  };

  const count = done.filter(Boolean).length;
  const gap = s(12) * (1 - count / COUNT) + 2;
  const zipY = TRACK_BOTTOM - zip * TRACK_H;

  return (
    <View style={{ flex: 1, backgroundColor: T.bg, alignItems: "center", justifyContent: "center" }}>
      {stage === "buttons" ? (
        <View style={styles.coat}>
          <View style={[styles.panel, styles.leftPanel, { marginRight: gap, backgroundColor: outfit.coat }]}>
            <View style={styles.holeColumn} pointerEvents="none">
              {done.map((_, i) => (
                <View key={i} style={styles.holeSlot}>
                  <View style={[styles.hole, { backgroundColor: outfit.deep }]} />
                </View>
              ))}
            </View>
          </View>
          <View style={[styles.panel, styles.rightPanel, { marginLeft: gap, backgroundColor: outfit.coat }]}>
            <View style={[styles.pocket, { backgroundColor: outfit.deep }]} />
          </View>
          <View style={[styles.collar, { backgroundColor: outfit.deep }]}>
            <View style={styles.neck} />
          </View>
          <View style={styles.buttonColumn} pointerEvents="box-none">
            {done.map((on, i) => (
              <Pressable key={i} onPress={() => fasten(i)} hitSlop={16} style={styles.hit}>
                <Animated.View
                  style={[
                    styles.button,
                    on
                      ? { backgroundColor: FASTENED, borderWidth: s(3), borderColor: outfit.deep }
                      : { borderWidth: s(4), borderColor: outfit.deep },
                    { transform: [{ scale: scales[i] }] },
                  ]}
                >
                  {on && <View style={styles.thread} />}
                </Animated.View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        /* zip jacket */
        <View style={styles.coat}>
          <View style={[styles.panel, styles.leftPanel, { marginRight: 4, backgroundColor: zipOutfit.coat }]} />
          <View style={[styles.panel, styles.rightPanel, { marginLeft: 4, backgroundColor: zipOutfit.coat }]} />
          <View style={[styles.collar, { backgroundColor: zipOutfit.deep }]}>
            <View style={styles.neck} />
          </View>

          {/* open gap above the zip, closed teeth below it */}
          <View pointerEvents="none" style={[styles.zipGapOpen, { top: TRACK_TOP - 10, height: Math.max(0, zipY - (TRACK_TOP - 10)) }]} />
          <View pointerEvents="none" style={[styles.zipClosed, { top: zipY, height: TRACK_BOTTOM - zipY + 20, backgroundColor: zipOutfit.deep }]}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={styles.zipTooth} />
            ))}
          </View>

          {/* the pull, drag it up! */}
          <View style={[styles.zipPullWrap, { top: zipY - 26 }]} {...zipResponder.panHandlers}>
            <View style={[styles.zipPull, { borderColor: zipOutfit.deep }]} />
            <View style={[styles.zipTab, { backgroundColor: zipOutfit.deep }]} />
          </View>
        </View>
      )}

      <Prompt>
        {stage === "buttons"
          ? count >= COUNT
            ? "All buttoned!"
            : "Tap each button to fasten it"
          : zip >= 0.97
          ? "All zipped. Cosy and warm!"
          : "Pull the zip all the way up"}
      </Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  coat: { width: COAT_W, height: COAT_H, alignItems: "center", justifyContent: "center" },
  panel: { position: "absolute", top: 0, bottom: 0, width: COAT_W / 2 - 4 },
  leftPanel: {
    right: "50%",
    borderTopLeftRadius: s(52),
    borderTopRightRadius: s(8),
    borderBottomLeftRadius: s(16),
    borderBottomRightRadius: s(8),
  },
  rightPanel: {
    left: "50%",
    borderTopRightRadius: s(52),
    borderTopLeftRadius: s(8),
    borderBottomRightRadius: s(16),
    borderBottomLeftRadius: s(8),
  },
  collar: {
    position: "absolute",
    top: 0,
    width: COAT_W,
    height: s(30),
    borderTopLeftRadius: s(52),
    borderTopRightRadius: s(52),
    alignItems: "center",
    zIndex: 3,
  },
  neck: {
    width: s(92),
    height: s(30),
    borderBottomLeftRadius: s(46),
    borderBottomRightRadius: s(46),
    backgroundColor: M.bg,
  },
  buttonColumn: {
    position: "absolute",
    top: 78,
    bottom: 46,
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 5,
  },
  hit: {},
  button: { width: s(34), height: s(34), borderRadius: s(17), alignItems: "center", justifyContent: "center" },
  holeSlot: { height: s(34), justifyContent: "center" },
  thread: { width: 12, height: 4, borderRadius: 2, backgroundColor: T.line, opacity: 0.45 },
  holeColumn: { position: "absolute", right: 6, top: 78, bottom: 46, justifyContent: "space-between", zIndex: 4 },
  hole: { width: 24, height: 8, borderRadius: 4, opacity: 0.55 },
  pocket: { position: "absolute", left: 22, bottom: 58, width: 58, height: 50, borderRadius: 10, opacity: 0.34 },
  zipGapOpen: { position: "absolute", width: 14, backgroundColor: T.bg, zIndex: 2 },
  zipClosed: {
    position: "absolute",
    width: 14,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "space-evenly",
    borderRadius: 4,
  },
  zipTooth: { width: 8, height: 3, borderRadius: 1.5, backgroundColor: "rgba(255,253,248,0.65)" },
  zipPullWrap: { position: "absolute", width: 72, height: 72, alignItems: "center", zIndex: 6 },
  zipPull: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 6,
    backgroundColor: T.card,
  },
  zipTab: { width: 12, height: 22, borderRadius: 6, marginTop: -4 },
});
