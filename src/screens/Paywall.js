import React, { useState, useRef, useEffect } from "react";
import { deepLinkToSubscriptions } from "expo-iap";
import { View, Text, Pressable, StyleSheet, Modal, Linking } from "react-native";
import { T, F, heading } from "../theme";
import { M, resting } from "../minimal";
import { MMomo } from "../artMin";
import { usePremium } from "../premium";
import { fx } from "../feedback";

const EULA = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
const PRIVACY = "https://dynamic-cat-925d7f.netlify.app/privacy.html";

/* MiniMinds Plus paywall, always shown BEHIND the parental gate
   (Kids Category rule: purchases must sit behind a grown-ups gate).

   Guideline 3.1.2 requires the title, length and price of each plan plus
   links to the Terms of Use and privacy policy, all on this screen. The
   links only leave the app from behind the gate, which is what the Kids
   Category asks for. */
export function Paywall({ onClose }) {
  const { subscribe, restore, plans, plansReady, loadPlans, isPlus } = usePremium();
  const [plan, setPlan] = useState("yearly");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  // Opened by a subscriber (View plan): show the plan, not a sales pitch.
  const openedAsPlus = useRef(isPlus).current;
  // Whatever route grants Plus while this is open, the sheet closes.
  useEffect(() => {
    if (isPlus && !openedAsPlus) {
      fx("complete");
      onClose();
    }
  }, [isPlus, openedAsPlus, onClose]);
  // Never offer to charge for a price we can't state. If the store has
  // not answered, say so plainly and offer a retry rather than sitting
  // on a spinner that looks like the purchases are missing.
  const priced = plansReady && plans.every((p) => !!p.price);
  // Trial length comes from the store with the price, so the paywall never
  // promises a trial that App Store Connect is not offering this account.
  const chosen = plans.find((p) => p.id === plan) || plans[0];
  const trialDays = chosen?.trialDays || 0;
  const trialLabel = (d) => (d === 7 ? "7 days free" : d % 7 === 0 ? `${d / 7} weeks free` : `${d} days free`);
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    if (retrying) return;
    setRetrying(true);
    await loadPlans();
    setRetrying(false);
  };

  const start = async () => {
    if (busy || !priced) return;
    setBusy(true);
    setNote("");
    const r = await subscribe(plan);
    setBusy(false);
    if (r.ok) {
      fx("complete");
      onClose();
      return;
    }
    const code = (r.code || "").toLowerCase();
    if (/cancel/.test(code)) setNote("");
    else if (/defer|pending|approval/.test(code)) setNote("Waiting for approval from your family organizer.");
    else if (/network|offline|connection/.test(code)) setNote("Could not reach the App Store. Please try again.");
    else setNote("The purchase did not go through. Please try again.");
  };

  const doRestore = async () => {
    if (busy) return;
    setBusy(true);
    setNote("");
    const r = await restore();
    setBusy(false);
    if (r === "active") onClose();
    else setNote("No purchases to restore for this Apple Account.");
  };

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.crest}>
            <MMomo size={64} cheering={false} />
          </View>
          <Text style={styles.title}>MiniMinds Plus</Text>
          <Text style={styles.body}>
            Unlock all nine calm activities, and every new one we add. Made by an
            indie parent, not an ad company.
          </Text>

          <View style={styles.rows}>
            <Text style={styles.row}>✓ All 9 activities, plus new ones as they arrive</Text>
            <Text style={styles.row}>✓ Still no ads, no tracking, fully offline</Text>
            <Text style={styles.row}>✓ Screen-time tools stay free for everyone</Text>
          </View>

          {openedAsPlus && (
            <View style={styles.activeBox}>
              <Text style={styles.activeTitle}>Plus is active</Text>
              <Text style={styles.activeBody}>Thank you. Every activity is unlocked on this device.</Text>
              <Pressable onPress={() => deepLinkToSubscriptions().catch(() => {})} style={styles.manageBtn}>
                <Text style={styles.manageText}>Manage subscription</Text>
              </Pressable>
            </View>
          )}

          {!openedAsPlus && plans.map((p) => {
            const on = plan === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setPlan(p.id)}
                style={[styles.plan, on && styles.planOn]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.planLabel}>
                    {p.label}
                    {p.best ? "  ★ Best value" : ""}
                  </Text>
                  <Text style={styles.planPer}>
                    {p.trialDays ? `then ${p.price || "…"} ${p.per}` : p.per}
                  </Text>
                </View>
                <Text style={[styles.planPrice, p.trialDays && styles.planTrial]}>
                  {p.trialDays ? trialLabel(p.trialDays) : p.price || "…"}
                </Text>
              </Pressable>
            );
          })}

          {!openedAsPlus && (
            <Pressable
              onPress={start}
              style={[styles.cta, !priced && styles.ctaOff]}
              disabled={busy || !priced}
            >
              <Text style={styles.ctaText}>
                {busy
                  ? "One moment…"
                  : !priced
                    ? "Plans unavailable"
                    : trialDays
                      ? "Start free trial"
                      : "Start Plus"}
              </Text>
            </Pressable>
          )}

          {!!note && <Text style={styles.note}>{note}</Text>}

          {!openedAsPlus && !priced && (
            <Pressable onPress={retry} style={styles.retry} disabled={retrying}>
              <Text style={styles.retryText}>
                {retrying ? "Checking…" : "Could not reach the App Store. Tap to try again."}
              </Text>
            </Pressable>
          )}

          <Text style={styles.fine}>
            {trialDays
              ? `${trialLabel(trialDays).replace(" free", "")} free, then ${chosen.price} ${chosen.per.replace(/,.*$/, "")}. `
              : ""}
            Auto-renews until cancelled. Cancel anytime in your device's App Store
            settings, including during the trial. Managed by the App Store, so
            MiniMinds never sees payment details.
          </Text>

          <View style={styles.legalRow}>
            <Pressable onPress={() => Linking.openURL(EULA)} hitSlop={8}>
              <Text style={styles.legalLink}>Terms of Use</Text>
            </Pressable>
            <Text style={styles.legalDot}>·</Text>
            <Pressable onPress={() => Linking.openURL(PRIVACY)} hitSlop={8}>
              <Text style={styles.legalLink}>Privacy Policy</Text>
            </Pressable>
          </View>

          <View style={styles.footerRow}>
            <Pressable onPress={doRestore} hitSlop={10}>
              <Text style={styles.footerLink}>Restore purchases</Text>
            </Pressable>
            <Pressable onPress={onClose} hitSlop={10}>
              <Text style={styles.footerLink}>Not now</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(76,67,58,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 22,
  },
  card: { backgroundColor: T.bg, borderRadius: 30, padding: 26, width: "100%", maxWidth: 430, ...resting },
  crest: { alignSelf: "center", marginBottom: 2 },
  title: { ...heading(26), textAlign: "center" },
  body: { fontSize: 14, color: M.hint, marginTop: 8, textAlign: "center", lineHeight: 20, fontFamily: F.body },
  rows: { marginVertical: 18, gap: 7 },
  row: { fontSize: 14, color: T.ink, lineHeight: 20, fontFamily: F.bodyMedium },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: M.faint,
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  planOn: { backgroundColor: M.green.fill },
  planLabel: { fontSize: 16, fontFamily: F.bodyBold, color: T.ink },
  planPer: { fontSize: 12.5, color: M.hint, marginTop: 1, fontFamily: F.body },
  planPrice: { fontSize: 18, fontFamily: F.bodyBold, color: T.ink },
  planTrial: { fontSize: 15, color: T.accent },
  ctaOff: { backgroundColor: "#C5BEB0", ...resting, shadowOpacity: 0 },
  note: { marginTop: 10, fontSize: 13, fontFamily: F.bodyMedium, color: M.hint, textAlign: "center" },
  activeBox: { backgroundColor: M.faint, borderRadius: 18, padding: 16, alignItems: "center", marginBottom: 6 },
  activeTitle: { fontSize: 18, fontFamily: F.bodyBold, color: T.ink },
  activeBody: { fontSize: 13.5, fontFamily: F.body, color: M.hint, textAlign: "center", marginTop: 4, lineHeight: 19 },
  manageBtn: { marginTop: 12, backgroundColor: M.green.fill, borderRadius: 14, paddingVertical: 11, paddingHorizontal: 18 },
  manageText: { fontSize: 15, fontFamily: F.bodyBold, color: T.ink },
  retry: { marginTop: 10, alignItems: "center", paddingVertical: 6 },
  retryText: { fontSize: 13, fontFamily: F.bodyMedium, color: M.blue.deep, textAlign: "center" },
  cta: {
    backgroundColor: T.accent,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 6,
    ...resting,
  },
  ctaText: { fontSize: 17, fontFamily: F.bodyBold, color: "#FFFFFF" },
  fine: { fontSize: 10.5, color: M.hint, marginTop: 12, textAlign: "center", lineHeight: 15, fontFamily: F.body },
  legalRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 10, gap: 8 },
  legalLink: { fontSize: 12, color: M.hint, fontFamily: F.bodySemi, textDecorationLine: "underline" },
  legalDot: { fontSize: 12, color: M.hint },
  footerRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingHorizontal: 6 },
  footerLink: { fontSize: 14, color: M.blue.deep, fontFamily: F.bodyBold },
});
