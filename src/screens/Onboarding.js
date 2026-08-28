import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { T, F, heading } from "../theme";
import { fs, s } from "../layout";
import { useScreenTime, LIMIT_OPTIONS } from "../screenTime";
import { fx } from "../feedback";

/* First-run, grown-up facing. Two short steps: what MiniMinds is, then
   set a daily limit, so the screen-time tools actually get found
   instead of hiding behind the ⏱ button forever. */
const label = (m) => (m === 0 ? "No limit" : m === 60 ? "1 hour" : m === 90 ? "1½ hours" : `${m} min`);

export function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const { limitMin, setLimit } = useScreenTime();

  const next = () => {
    fx("pop");
    setStep(1);
  };

  const finish = () => {
    fx("complete");
    onDone();
  };

  if (step === 0) {
    return (
      <View style={styles.wrap}>
        <View style={styles.card}>
          <Text style={styles.flower}>🌼</Text>
          <Text style={styles.title}>Hello, grown-up</Text>
          <Text style={styles.body}>
            MiniMinds is a quiet corner for little hands: nine everyday activities
            like sweeping, folding and gardening.
          </Text>

          <View style={styles.points}>
            <Text style={styles.point}>🚫  No ads, no tracking, works offline</Text>
            <Text style={styles.point}>🏆  No points, streaks, or ways to lose</Text>
            <Text style={styles.point}>♾️  Play is open-ended and never pulls them back</Text>
          </View>

          <Text style={styles.small}>
            Because nothing here nudges a child to keep going, you decide when play
            ends. Let's set that up.
          </Text>

          <Pressable onPress={next} style={styles.cta}>
            <Text style={styles.ctaText}>Next</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <View style={styles.card}>
          <Text style={styles.flower}>⏱️</Text>
          <Text style={styles.title}>Daily screen time</Text>
          <Text style={styles.body}>
            When the time is up, MiniMinds rings a soft bell and drifts into a calm
            sleep screen, with no alarms and no arguments.
          </Text>

          <View style={styles.chips}>
            {LIMIT_OPTIONS.map((m) => {
              const on = limitMin === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => {
                    fx("tap");
                    setLimit(m);
                  }}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{label(m)}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.small}>
            You can change this any time with the ⏱ button on the home screen.
          </Text>

          <Pressable onPress={finish} style={styles.cta}>
            <Text style={styles.ctaText}>Start playing</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: T.bg, justifyContent: "center", padding: 24 },
  card: { alignSelf: "center", width: "100%", maxWidth: s(460), paddingHorizontal: 6 },
  flower: { fontSize: fs(46), alignSelf: "center", marginBottom: 6 },
  title: { ...heading(fs(28)), textAlign: "center" },
  body: {
    fontSize: fs(16),
    color: T.inkSoft,
    textAlign: "center",
    lineHeight: fs(23),
    marginTop: 10,
  },
  points: { marginTop: 24, gap: 12 },
  point: { fontSize: fs(15), color: T.ink, lineHeight: fs(22), fontFamily: F.body },
  small: {
    fontSize: fs(13.5),
    color: T.inkSoft,
    textAlign: "center",
    lineHeight: fs(19),
    marginTop: 22,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 24 },
  chip: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: T.card,
    borderWidth: 2.5,
    borderColor: T.wood,
  },
  chipOn: { backgroundColor: T.sage, borderColor: T.sageDeep },
  chipText: { fontSize: fs(16), fontFamily: F.bodyBold, color: T.ink },
  chipTextOn: { color: T.ink },
  cta: {
    backgroundColor: T.sky,
    borderRadius: 22,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 26,
    borderWidth: 2.5,
    borderColor: T.skyDeep,
  },
  ctaText: { fontSize: fs(17), fontFamily: F.bodyBold, color: T.ink },
});
