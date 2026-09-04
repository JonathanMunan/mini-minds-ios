import React from "react";
import { View, Text, Pressable, StyleSheet, Modal } from "react-native";
import { T, F, heading } from "../theme";
import { M, resting } from "../minimal";
import { useScreenTime, LIMIT_OPTIONS } from "../screenTime";
import { usePremium } from "../premium";

const label = (m) => (m === 0 ? "Off" : m === 60 ? "1h" : m === 90 ? "1h 30m" : `${m}m`);

export function ParentSettings({ onClose, onOpenPaywall }) {
  const { limitMin, usedSec, setLimit, resetToday } = useScreenTime();
  const { isPlus, devSetPlus } = usePremium();
  const usedMin = Math.floor(usedSec / 60);
  const pct = limitMin > 0 ? Math.min(1, usedSec / (limitMin * 60)) : 0;

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>Screen time</Text>
        <Text style={styles.body}>
          Set a gentle daily limit. When it's reached, MiniMinds rings a soft bell and drifts into a
          calm sleep screen.
        </Text>

        <View style={styles.usage}>
          <Text style={styles.usageLabel}>Played today</Text>
          <Text style={styles.usageVal}>
            {usedMin} min{limitMin > 0 ? ` of ${label(limitMin)}` : ""}
          </Text>
          {limitMin > 0 && (
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
            </View>
          )}
        </View>

        <Text style={styles.section}>Daily limit</Text>
        <View style={styles.chips}>
          {LIMIT_OPTIONS.map((m) => {
            const on = limitMin === m;
            return (
              <Pressable key={m} onPress={() => setLimit(m)} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{label(m)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>MiniMinds Plus</Text>
        <View style={styles.plus}>
          <View style={{ flex: 1 }}>
            <Text style={styles.plusState}>{isPlus ? "Active" : "Not subscribed"}</Text>
            <Text style={styles.plusHint}>
              {isPlus
                ? "Thank you! Manage or cancel anytime in your device's App Store settings."
                : "Unlock all nine activities."}
            </Text>
          </View>
          <Pressable onPress={onOpenPaywall} style={styles.plusBtn}>
            <Text style={styles.plusBtnText}>{isPlus ? "View plan" : "See plans"}</Text>
          </Pressable>
        </View>

        <Pressable onPress={resetToday} style={styles.reset}>
          <Text style={styles.resetText}>Reset today's timer</Text>
        </Pressable>
        {__DEV__ && devSetPlus && (
          <Pressable onPress={() => devSetPlus(!isPlus)} style={styles.reset}>
            <Text style={styles.resetText}>
              [dev] MiniMinds Plus: {isPlus ? "ON, tap to turn off" : "OFF, tap to turn on"}
            </Text>
          </Pressable>
        )}
        <Pressable onPress={onClose} style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(76,67,58,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: { backgroundColor: T.bg, borderRadius: 28, padding: 26, width: "100%", maxWidth: 420, ...resting },
  title: { ...heading(24) },
  body: { fontSize: 14, color: M.hint, marginTop: 8, marginBottom: 20, lineHeight: 20, fontFamily: F.body },
  usage: { backgroundColor: M.faint, borderRadius: 18, padding: 16, marginBottom: 22 },
  usageLabel: { fontSize: 12, color: M.hint, fontFamily: F.bodyBold, letterSpacing: 1, textTransform: "uppercase" },
  usageVal: { fontSize: 22, color: T.ink, fontFamily: F.bodyBold, marginTop: 2 },
  bar: { height: 10, borderRadius: 5, backgroundColor: "#DCD5C6", marginTop: 12, overflow: "hidden" },
  barFill: { height: "100%", backgroundColor: M.green.deep, borderRadius: 5 },
  section: { fontSize: 12, color: M.hint, fontFamily: F.bodyBold, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 22 },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: M.faint,
  },
  chipOn: { backgroundColor: M.green.fill },
  chipText: { fontSize: 16, fontFamily: F.bodyBold, color: T.ink },
  chipTextOn: { color: T.ink },
  plus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: M.faint,
    borderRadius: 18,
    padding: 16,
    marginBottom: 4,
  },
  plusState: { fontSize: 17, fontFamily: F.bodyBold, color: T.ink },
  plusHint: { fontSize: 12.5, fontFamily: F.body, color: M.hint, marginTop: 3, lineHeight: 17 },
  plusBtn: {
    backgroundColor: M.green.fill,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  plusBtnText: { fontSize: 15, fontFamily: F.bodyBold, color: T.ink },
  reset: { marginTop: 18, alignItems: "center", paddingVertical: 12 },
  resetText: { fontSize: 15, color: M.blue.deep, fontFamily: F.bodyBold },
  done: {
    marginTop: 8,
    backgroundColor: M.blue.fill,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
  },
  doneText: { fontSize: 17, fontFamily: F.bodyBold, color: T.ink },
});
