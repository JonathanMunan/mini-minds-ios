import React, { useEffect, useRef } from "react";
import { Image, Animated, Easing } from "react-native";

/* ------------------------------------------------------------------
   Momo the mouse — the storybook art generated for Momo's House,
   cut from the character sheet into transparent sprites. Sizes are
   given as a height; width follows each sprite's own aspect.
------------------------------------------------------------------- */
const POSES = {
  front: { src: require("../assets/momo/momo-front.png"), w: 393, h: 450 },
  walk: { src: require("../assets/momo/momo-walk.png"), w: 342, h: 453 },
  sleep: { src: require("../assets/momo/momo-sleep.png"), w: 387, h: 372 },
  cheer: { src: require("../assets/momo/momo-cheer.png"), w: 466, h: 455 },
  broom: { src: require("../assets/momo/momo-broom.png"), w: 389, h: 455 },
};

export const HOUSE = {
  src: require("../assets/momo/house-cutaway.png"),
  w: 1024,
  h: 1536,
};

export function Momo({ pose = "front", height = 96, style }) {
  const p = POSES[pose] || POSES.front;
  return (
    <Image
      source={p.src}
      style={[{ height, width: (height * p.w) / p.h }, style]}
      resizeMode="contain"
      pointerEvents="none"
    />
  );
}

/* Momo breathing in place — a slow, gentle idle bounce. */
export function MomoIdle({ pose = "front", height = 96, style }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(a, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [a]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          transform: [
            { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
            { scaleY: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) },
          ],
        },
      ]}
    >
      <Momo pose={pose} height={height} />
    </Animated.View>
  );
}
