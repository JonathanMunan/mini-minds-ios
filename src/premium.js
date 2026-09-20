import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  initConnection,
  endConnection,
  fetchProducts,
  requestPurchase,
  finishTransaction,
  getActiveSubscriptions,
  restorePurchases,
  purchaseUpdatedListener,
  purchaseErrorListener,
  isEligibleForIntroOfferIOS,
} from "expo-iap";

/* ------------------------------------------------------------------
   MiniMinds Plus (auto-renewable subscription), free tier plays 4
   activities, Plus unlocks all of them.

   Purchases run through StoreKit via expo-iap. Entitlement is checked
   against the store on every launch and cached in AsyncStorage so the
   app keeps working fully offline between checks (a Kids-category
   promise we make on the store listing).
------------------------------------------------------------------- */
const KEY = "miniminds.plus.v1";
const MISS_KEY = "miniminds.plus.miss"; // consecutive empty answers from the store
const Ctx = createContext(null);

export const PLUS_ENABLED = true;

export const SKUS = {
  monthly: "com.jonathanmunan.miniminds.plus.monthly",
  yearly: "com.jonathanmunan.miniminds.plus.yearly",
};
const ALL_SKUS = Object.values(SKUS);

/* Every activity is part of Plus. There is no free tier: the app is a
   subscription, so the home screen shows all nine behind the lock and
   any tap opens the grown-ups gate and then the paywall. */
export const FREE_GAMES = [];
/* Fallback copy only, used when the store can't be reached. Real prices
   are fetched from StoreKit so the paywall always matches what App Store
   Connect will actually charge, in the viewer's own currency. The free
   trial is read from the store too (`trialDays`), so the paywall only
   promises a trial that App Store Connect actually offers, and only to
   an Apple Account that is still eligible for one. */
export const PLANS = [
  { id: "monthly", label: "Monthly", price: "", per: "per month", trialDays: 0 },
  { id: "yearly", label: "Yearly", price: "", per: "per year", best: true, trialDays: 0 },
];

/* Length in days of a free-trial introductory offer on a StoreKit product,
   or 0 when there is none. Reads the standardised offer list first and the
   iOS-specific fields as a fallback, since the two are filled in by
   different code paths in expo-iap. */
const DAYS = { day: 1, week: 7, month: 30, year: 365 };
function trialDaysOf(pr) {
  const offer = (pr?.subscriptionOffers || []).find(
    (o) => o?.type === "introductory" && o?.paymentMode === "free-trial"
  );
  if (offer?.period?.unit && offer.period.value > 0) {
    return offer.period.value * (offer.periodCount || 1) * (DAYS[offer.period.unit] || 0);
  }
  if (pr?.introductoryPricePaymentModeIOS === "free-trial") {
    const unit = pr.introductoryPriceSubscriptionPeriodIOS;
    const n = parseInt(pr.introductoryPriceNumberOfPeriodsIOS || "1", 10) || 1;
    return n * (DAYS[unit] || 0);
  }
  return 0;
}

export function isFreeGame(id) {
  if (!PLUS_ENABLED) return true;
  return FREE_GAMES.includes(id);
}

export function PremiumProvider({ children }) {
  const [isPlus, setIsPlus] = useState(false);
  const [ready, setReady] = useState(false);
  const [plans, setPlans] = useState(PLANS);
  const [plansReady, setPlansReady] = useState(false);
  // Resolver for the purchase in flight; requestPurchase is event-based,
  // so subscribe() parks a promise here until a listener settles it.
  const pending = useRef(null);

  const persist = useCallback(async (on) => {
    setIsPlus(on);
    await AsyncStorage.setItem(KEY, on ? "1" : "0").catch(() => {});
  }, []);

  const isPlusRef = useRef(false);
  isPlusRef.current = isPlus;

  /* Reconcile with the store. An active answer is trusted at once. An
     empty answer is only trusted the second time in a row: StoreKit can
     briefly report nothing after a reinstall or while offline, and one
     such blip used to lock a paying family out of everything. */
  const refreshEntitlement = useCallback(async () => {
    const subs = await getActiveSubscriptions(ALL_SKUS);
    const active = Array.isArray(subs) && subs.length > 0;
    if (active) {
      await AsyncStorage.setItem(MISS_KEY, "0").catch(() => {});
      await persist(true);
      return true;
    }
    const prev = parseInt((await AsyncStorage.getItem(MISS_KEY).catch(() => "0")) || "0", 10);
    const misses = prev + 1;
    await AsyncStorage.setItem(MISS_KEY, String(misses)).catch(() => {});
    if (misses >= 2 || !isPlusRef.current) {
      await persist(false);
      return false;
    }
    return true; // keep the cached entitlement one more time
  }, [persist]);

  /* Prices come from StoreKit, never from a constant. Exposed so the
     paywall can retry rather than sitting on a spinner forever. */
  const loadPlans = useCallback(async () => {
    try {
      const products = await fetchProducts({ skus: ALL_SKUS, type: "subs" });
      if (!Array.isArray(products) || !products.length) {
        setPlansReady(false);
        return false;
      }
      const bySku = {};
      for (const pr of products) bySku[pr.id ?? pr.productId] = pr;
      // A trial is only shown to an Apple Account that can still take it.
      // Both plans share one subscription group, so one check covers both.
      // If the check itself fails we keep the offer: the store said it
      // exists, and Apple's own payment sheet states the final terms.
      let eligible = true;
      const groupId = products.find((pr) => pr?.subscriptionGroupIdIOS)?.subscriptionGroupIdIOS;
      if (groupId) {
        try {
          eligible = (await isEligibleForIntroOfferIOS(groupId)) !== false;
        } catch {}
      }
      const priced = PLANS.map((pl) => {
        const pr = bySku[SKUS[pl.id]];
        if (!pr) return pl;
        return {
          ...pl,
          price: pr.displayPrice ?? pr.localizedPrice ?? pl.price,
          amount: typeof pr.price === "number" ? pr.price : parseFloat(pr.price),
          trialDays: eligible ? trialDaysOf(pr) : 0,
        };
      });
      const m = priced.find((pl) => pl.id === "monthly");
      const y = priced.find((pl) => pl.id === "yearly");
      if (m?.amount > 0 && y?.amount > 0) {
        const saved = Math.round((1 - y.amount / (m.amount * 12)) * 100);
        if (saved > 0) y.per = `per year, save ${saved}%`;
      }
      setPlans(priced);
      setPlansReady(priced.every((pl) => !!pl.price));
      return true;
    } catch {
      setPlansReady(false);
      return false;
    }
  }, []);

  useEffect(() => {
    let purchaseSub, errorSub;
    let mounted = true;

    (async () => {
      // Cached entitlement first so Plus works offline immediately.
      const cached = await AsyncStorage.getItem(KEY).catch(() => null);
      if (mounted && cached === "1") setIsPlus(true);

      try {
        await initConnection();
        if (!mounted) return;

        purchaseSub = purchaseUpdatedListener(async (purchase) => {
          try {
            await finishTransaction({ purchase, isConsumable: false });
          } catch {}
          // Don't gate on matching the SKU: the shape of the purchase
          // object varies, and a missed match used to leave the paywall
          // spinning on "One moment" forever after a successful buy.
          const ours =
            ALL_SKUS.includes(purchase?.productId ?? purchase?.id) && purchase?.purchaseState !== "pending";
          const active = ours ? true : await refreshEntitlement().catch(() => false);
          if (ours) await persist(true);
          pending.current?.({ ok: active });
          pending.current = null;
        });

        errorSub = purchaseErrorListener((err) => {
          // The code lets the paywall say what happened: cancelled, waiting
          // for a family organiser, offline, or a real failure.
          pending.current?.({ ok: false, code: String(err?.code || err?.message || "") });
          pending.current = null;
        });

        // Warm the product cache, and take the prices from it: hardcoded
        // prices drift from App Store Connect and misstate what we charge.
        if (mounted) await loadPlans();
        // Reconcile the cached flag with the store, so a lapsed or
        // refunded subscription stops unlocking, and one bought on
        // another device starts.
        if (mounted) await refreshEntitlement().catch(() => {});
      } catch {
        // Store unavailable (simulator without StoreKit, offline first
        // launch), fall back to the cached flag already applied above.
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
      purchaseSub?.remove();
      errorSub?.remove();
      endConnection().catch(() => {});
    };
  }, [persist, refreshEntitlement, loadPlans]);

  /* Resolves { ok, code? }. The purchase promise itself is the primary
     success signal; the listeners settle it too, whichever lands first. */
  const subscribe = useCallback(
    async (planId) => {
      const sku = SKUS[planId];
      if (!sku) return { ok: false, code: "no-sku" };
      return new Promise((resolve) => {
        let done = false;
        const settle = (v) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          pending.current = null;
          resolve(v);
        };
        // Backstop only for the case where nothing ever answers. Sign-in,
        // 2FA and Ask to Buy sheets can take well over a minute, so this
        // must not fire while Apple's sheet is still up.
        const timer = setTimeout(async () => {
          settle({ ok: await refreshEntitlement().catch(() => false) });
        }, 90000);
        pending.current = settle;
        requestPurchase({ request: { apple: { sku } }, type: "subs" })
          .then(async (res) => {
            const id = res?.productId ?? res?.id;
            if (ALL_SKUS.includes(id) && res?.purchaseState !== "pending") {
              await persist(true);
              settle({ ok: true });
            }
          })
          .catch((err) => settle({ ok: false, code: String(err?.code || err?.message || "") }));
      });
    },
    [refreshEntitlement, persist]
  );

  /* Explicit restore: ask the App Store to sync first, then take its
     answer at face value. Resolves "active" or "none". */
  const restore = useCallback(async () => {
    try {
      await restorePurchases();
    } catch {}
    try {
      const subs = await getActiveSubscriptions(ALL_SKUS);
      const active = Array.isArray(subs) && subs.length > 0;
      await AsyncStorage.setItem(MISS_KEY, "0").catch(() => {});
      await persist(active);
      return active ? "active" : "none";
    } catch {
      return isPlusRef.current ? "active" : "none";
    }
  }, [persist]);

  return (
    <Ctx.Provider
      value={{
        ready,
        isPlus,
        plans,
        plansReady,
        loadPlans,
        subscribe,
        restore,
        // Simulator/dev-only escape hatch: Expo Go has no StoreKit, so
        // real purchases can't run there. Never exposed in release.
        devSetPlus: __DEV__ ? persist : undefined,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function usePremium() {
  return useContext(Ctx);
}
