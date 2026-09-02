import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, Animated, Text } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s, isTablet } from "../layout";
import { Butterfly, WateringCan, Sprout } from "../art";
import { GardenScene } from "../scenes";

/* GAME 5: WATER THE GARDEN
   Four sprouts in a garden bed. Carry the watering can over each one
   and hold to water it, each grows into a different flower. When the
   whole row blooms, a butterfly comes to visit. */
const PALETTES = [
  [T.blush, T.butterDeep, T.lav, T.skyDeep],
  [T.butterDeep, T.lav, T.blush, T.sageDeep],
  [T.lav, T.blush, T.butterDeep, T.clayDeep],
];
const PLOT_X = [0.16, 0.38, 0.62, 0.84];

export function WaterGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [cycle, setCycle] = useState(0);
  const [plots, setPlots] = useState([0, 0, 0, 0]); // growth 0..1 each
  const [canX, setCanX] = useState(null);
  const [watering, setWatering] = useState(false);
  const [visiting, setVisiting] = useState(false);
  const cyclingRef = useRef(false);

  const petals = PALETTES[cycle % PALETTES.length];

  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const canXRef = useRef(null);
  canXRef.current = canX;

  const butterfly = useRef(new Animated.ValueXY({ x: -80, y: 0 })).current;
  const canTilt = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(canTilt, { toValue: watering ? 1 : 0, duration: 220, useNativeDriver: true }).start();
    if (watering) {
      const loop = Animated.loop(Animated.timing(drop, { toValue: 1, duration: 480, useNativeDriver: true }));
      loop.start();
      return () => loop.stop();
    }
  }, [watering, canTilt, drop]);

  // watering tick, grows whichever sprout the can is over
  useEffect(() => {
    if (!watering || visiting) return;
    const id = setInterval(() => {
      const { w } = dimsRef.current;
      // judge growth where the drop visibly lands (the spout), not the finger
      const x = canXRef.current == null ? null : canXRef.current - s(36);
      if (x == null) return;
      let best = -1;
      let bestD = 1e9;
      PLOT_X.forEach((px, i) => {
        const d = Math.abs(px * w - x);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      if (bestD > w * 0.11) return; // not over a plot
      fx("water");
      setPlots((ps) => {
        if (ps[best] >= 1) return ps;
        const next = ps.slice();
        const before = Math.floor(next[best] * 4);
        next[best] = Math.min(1, next[best] + 0.011);
        if (Math.floor(next[best] * 4) !== before) fx("drop");
        if (next[best] >= 1) fx("sparkle");
        return next;
      });
    }, 40);
    return () => clearInterval(id);
  }, [watering, visiting]);

  // full bloom → butterfly visit → fresh row
  useEffect(() => {
    if (!cyclingRef.current && plots.every((p) => p >= 1)) {
      cyclingRef.current = true;
      fx("complete");
      onDone("water");
      setVisiting(true);
      butterfly.setValue({ x: -80, y: 0 });
      Animated.timing(butterfly, {
        toValue: { x: dimsRef.current.w + 80, y: -30 },
        duration: 3000,
        useNativeDriver: true,
      }).start(() => {
        setVisiting(false);
        setPlots([0, 0, 0, 0]);
        setCycle((c) => c + 1);
        cyclingRef.current = false;
      });
    }
  }, [plots, onDone, butterfly]);

  const pan = useStagePan(
    (x) => {
      const { w } = dimsRef.current;
      setCanX(Math.max(60, Math.min(w - 60, x)));
      setWatering(true);
    },
    () => setWatering(false)
  );

  const { w, h } = dims;
  const soilY = h * (isTablet ? 0.78 : 0.74);
  /* Plants root a little way INTO the soil field. Rooting them exactly at
     soilY put every sprout in the fence line, which reads as growing
     through the pickets. */
  const bedY = soilY + (h - soilY) * 0.34;
  const maxStem = h * (isTablet ? 0.3 : 0.2);
  const cx = canX == null ? w / 2 : canX;
  const canY = h * 0.3;

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <GardenScene w={w} h={h} soilY={soilY} />

      {/* plants */}
      {plots.map((g, i) => {
        const px = PLOT_X[i] * w;
        const stemH = g * maxStem;
        const topY = bedY - stemH;
        const leaf = Math.max(0, Math.min(1, (g - 0.3) / 0.4));
        const flower = Math.max(0, Math.min(1, (g - 0.6) / 0.4));
        return (
          <View key={`${cycle}-${i}`} pointerEvents="none">
            {/* mound */}
            <View style={[styles.mound, { left: px - 34, top: bedY - 8 }]} />
            {/* sprout leaves when tiny */}
            {g < 0.3 && (
              <View style={{ position: "absolute", left: px - s(16), top: bedY - s(30) }}>
                <Sprout size={s(32)} />
              </View>
            )}
            {/* stem */}
            {g >= 0.3 && (
              <View
                style={{
                  position: "absolute",
                  left: px - s(5),
                  top: topY,
                  width: s(10),
                  height: stemH,
                  backgroundColor: T.sageDeep,
                  borderTopLeftRadius: 5,
                  borderTopRightRadius: 5,
                }}
              />
            )}
            {/* leaf */}
            {leaf > 0 && (
              <View
                style={[
                  styles.leaf,
                  { left: px + 2, top: bedY - stemH * 0.5, transform: [{ scale: leaf }, { rotate: "-40deg" }] },
                ]}
              />
            )}
            {/* flower head */}
            {flower > 0 && (
              <View
                style={{
                  position: "absolute",
                  left: px - s(26),
                  top: topY - s(26),
                  width: s(52),
                  height: s(52),
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ scale: flower }],
                }}
              >
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <View
                    key={a}
                    style={{
                      position: "absolute",
                      width: s(22),
                      height: s(22),
                      borderRadius: s(11),
                      backgroundColor: petals[i],
                      transform: [{ rotate: `${a}deg` }, { translateY: -s(14) }],
                    }}
                  />
                ))}
                <View style={{ width: s(20), height: s(20), borderRadius: s(10), backgroundColor: T.butter }} />
              </View>
            )}
          </View>
        );
      })}

      {/* butterfly visit */}
      {visiting && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: h * 0.42,
            transform: butterfly.getTranslateTransform(),
          }}
        >
          <Butterfly size={s(52)} />
        </Animated.View>
      )}

      {/* watering can follows your hand */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx - s(55),
          top: canY,
          opacity: canX == null ? 0.45 : 1,
          transform: [
            { translateX: 34 },
            { rotate: canTilt.interpolate({ inputRange: [0, 1], outputRange: ["-4deg", "26deg"] }) },
            { translateX: -34 },
          ],
        }}
      >
        <WateringCan size={s(110)} />
      </Animated.View>

      {/* droplet */}
      {watering && !cyclingRef.current && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: cx - s(36),
            top: canY + 52,
            width: 10,
            height: 14,
            borderRadius: 6,
            backgroundColor: T.skyDeep,
            opacity: 0.85,
            transform: [
              { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [0, bedY - (canY + 70)] }) },
            ],
          }}
        />
      )}

      <Prompt>
        {visiting ? "A butterfly came to visit! 🦋" : "Carry the can to each sprout and hold"}
      </Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  sunWrap: { position: "absolute", top: 70, right: 24, opacity: 0.9 },
  bed: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: "#8A6B4A" },
  grass: { position: "absolute", left: 0, right: 0, height: 10, backgroundColor: T.sageDeep, opacity: 0.5 },
  mound: { position: "absolute", width: s(68), height: s(16), borderRadius: s(8), backgroundColor: "#7A5C3E" },
  leaf: { position: "absolute", width: s(40), height: s(22), borderRadius: s(12), backgroundColor: T.sage },
  canBody: { width: s(84), height: s(56), backgroundColor: T.sky, borderColor: T.skyDeep, borderWidth: 5, borderRadius: s(16) },
  canSpout: {
    position: "absolute",
    left: -24,
    top: 12,
    width: 36,
    height: 16,
    backgroundColor: T.sky,
    borderColor: T.skyDeep,
    borderWidth: 5,
    borderRadius: 6,
    transform: [{ rotate: "-22deg" }],
  },
  canHandle: {
    position: "absolute",
    top: -18,
    right: 16,
    width: 40,
    height: 26,
    borderColor: T.skyDeep,
    borderWidth: 7,
    borderRadius: 20,
    borderBottomColor: "transparent",
  },
});
