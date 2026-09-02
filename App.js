import React, { useState, useCallback, useRef, useEffect } from "react";
import { StatusBar, Animated, View, Text, Pressable } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { T } from "./src/theme";
import { useFonts } from "expo-font";
import { Home } from "./src/screens/Home";
import { ParentSettings } from "./src/screens/ParentSettings";
import { Paywall } from "./src/screens/Paywall";
import { Onboarding } from "./src/screens/Onboarding";
import { ParentGate } from "./src/components/ParentGate";
import { LockScreen } from "./src/components/LockScreen";
import { ScreenTimeProvider, useScreenTime } from "./src/screenTime";
import { Momo } from "./src/momo";
import { fx } from "./src/feedback";
import { PremiumProvider } from "./src/premium";
import { SweepGame } from "./src/games/SweepGame";
import { FoldGame } from "./src/games/FoldGame";
import { BrushGame } from "./src/games/BrushGame";
import { SortGame } from "./src/games/SortGame";
import { WaterGame } from "./src/games/WaterGame";
import { FeedGame } from "./src/games/FeedGame";
import { ButtonGame } from "./src/games/ButtonGame";
import { ShoeGame } from "./src/games/ShoeGame";
import { MakeBedGame } from "./src/games/MakeBedGame";

/* ------------------------------------------------------------------
   MINI MINDS: iOS build (Expo / React Native)
   Calm, open-ended practical-life play for ages 2–5. No score, no
   forced ending, activities replenish so children play as long as
   they like, within a grown-up's screen-time limit.
------------------------------------------------------------------- */

const BLOOMS_KEY = "miniminds.blooms.v1";
const ONBOARDED_KEY = "miniminds.onboarded.v1";

const GAME_COMPONENTS = {
  sweep: SweepGame,
  fold: FoldGame,
  brush: BrushGame,
  sort: SortGame,
  water: WaterGame,
  feed: FeedGame,
  button: ButtonGame,
  shoe: ShoeGame,
  bed: MakeBedGame,
};

/* Momo pops up from the corner to cheer every finished round, one
   celebration wired in one place instead of nine. */
function MomoCheerPop({ tick }) {
  const a = useRef(new Animated.Value(0)).current;
  // Remember the tick we mounted with: entering a game after an earlier
  // completion must not replay the cheer for nothing.
  const seen = useRef(tick);
  useEffect(() => {
    if (!tick || tick === seen.current) return;
    seen.current = tick;
    fx("squeak");
    a.setValue(0);
    Animated.sequence([
      Animated.spring(a, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.delay(1000),
      Animated.timing(a, { toValue: 0, duration: 320, useNativeDriver: true }),
    ]).start();
  }, [a, tick]);
  if (!tick) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        bottom: -6,
        right: 16,
        opacity: a,
        transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [150, 0] }) }],
        zIndex: 30,
      }}
    >
      <Momo pose="cheer" height={130} />
    </Animated.View>
  );
}

function ScreenFade({ screenKey, children }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [a, screenKey]);
  return <Animated.View style={{ flex: 1, opacity: a }}>{children}</Animated.View>;
}

/* If anything ever throws, show a friendly screen instead of a crash. */
class ErrorBoundary extends React.Component {
  state = { oops: false };
  static getDerivedStateFromError() {
    return { oops: true };
  }
  render() {
    if (this.state.oops) {
      return (
        <View style={{ flex: 1, backgroundColor: T.bg, alignItems: "center", justifyContent: "center", padding: 30 }}>
          <Text style={{ fontSize: 56 }}>🫧</Text>
          <Text style={{ fontSize: 24, fontWeight: "700", color: T.ink, marginTop: 14 }}>Little hiccup!</Text>
          <Text style={{ fontSize: 15, color: T.inkSoft, marginTop: 8, textAlign: "center" }}>
            Something went sideways. Tap below to keep playing.
          </Text>
          <Pressable
            onPress={() => this.setState({ oops: false })}
            style={{ marginTop: 22, backgroundColor: T.sage, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 30 }}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: T.ink }}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

function Root() {
  const { locked } = useScreenTime();
  const [screen, setScreen] = useState("home");
  const [completed, setCompleted] = useState(() => new Set());
  // null | "gate" | "settings" | "paywall-gate" | "paywall"
  const [parentFlow, setParentFlow] = useState(null);
  const [onboarded, setOnboarded] = useState(null); // null = still loading

  // the home-card blooms persist across launches
  useEffect(() => {
    AsyncStorage.getItem(BLOOMS_KEY)
      .then((v) => v && setCompleted(new Set(JSON.parse(v))))
      .catch(() => {});
    AsyncStorage.getItem(ONBOARDED_KEY)
      .then((v) => setOnboarded(v === "1"))
      .catch(() => setOnboarded(true));
  }, []);

  const finishOnboarding = useCallback(() => {
    setOnboarded(true);
    AsyncStorage.setItem(ONBOARDED_KEY, "1").catch(() => {});
  }, []);

  const [cheerTick, setCheerTick] = useState(0);
  const handleDone = useCallback((id) => {
    setCheerTick((t) => t + 1);
    setCompleted((s) => {
      if (s.has(id)) return s;
      const next = new Set(s).add(id);
      AsyncStorage.setItem(BLOOMS_KEY, JSON.stringify([...next])).catch(() => {});
      return next;
    });
  }, []);

  const goHome = () => setScreen("home");
  const gameProps = { onDone: handleDone, onHome: goHome };
  const ActiveGame = GAME_COMPONENTS[screen];

  const gateTarget = parentFlow === "paywall-gate" ? "paywall" : "settings";

  if (onboarded === null) {
    // brief storage read, keep the calm background rather than a flash
    return <View style={{ flex: 1, backgroundColor: T.bg }} />;
  }

  if (!onboarded) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
        <StatusBar barStyle="dark-content" backgroundColor={T.bg} />
        <Onboarding onDone={finishOnboarding} />
      </SafeAreaView>
    );
  }

  /* The lock screen is a plain overlay (see LockScreen) so it has to sit
     outside the SafeAreaView to cover the insets; the gate/settings/paywall
     stay real modals and present above it. */
  return (
    <View style={{ flex: 1, backgroundColor: T.bg }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
        <StatusBar barStyle="dark-content" backgroundColor={T.bg} />
        <ScreenFade screenKey={screen}>
          {screen === "home" ? (
            <Home
              completed={completed}
              onPick={setScreen}
              onOpenParent={() => setParentFlow("gate")}
              onLockedPick={() => setParentFlow("paywall-gate")}
            />
          ) : (
            <ActiveGame key={screen} {...gameProps} />
          )}
        </ScreenFade>
        {screen !== "home" && <MomoCheerPop tick={cheerTick} />}
      </SafeAreaView>

      {locked && <LockScreen onGrownup={() => setParentFlow("gate")} />}
      {(parentFlow === "gate" || parentFlow === "paywall-gate") && (
        <ParentGate onPass={() => setParentFlow(gateTarget)} onCancel={() => setParentFlow(null)} />
      )}
      {parentFlow === "settings" && (
        <ParentSettings
          onClose={() => setParentFlow(null)}
          onOpenPaywall={() => setParentFlow("paywall")}
        />
      )}
      {parentFlow === "paywall" && <Paywall onClose={() => setParentFlow(null)} />}
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    "Fredoka-Medium": require("./assets/fonts/Fredoka-Medium.ttf"),
    "Fredoka-SemiBold": require("./assets/fonts/Fredoka-SemiBold.ttf"),
    "Fredoka-Bold": require("./assets/fonts/Fredoka-Bold.ttf"),
    Nunito: require("./assets/fonts/Nunito-Regular.ttf"),
    "Nunito-Medium": require("./assets/fonts/Nunito-Medium.ttf"),
    "Nunito-SemiBold": require("./assets/fonts/Nunito-SemiBold.ttf"),
    "Nunito-Bold": require("./assets/fonts/Nunito-Bold.ttf"),
  });

  // hold on the sand background rather than flashing unstyled text
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: T.bg }} />;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <ScreenTimeProvider>
          <PremiumProvider>
            <Root />
          </PremiumProvider>
        </ScreenTimeProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
