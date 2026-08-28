import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  initConnection,
  endConnection,
  fetchProducts,
  requestPurchase,
  finishTransaction,
  getActiveSubscriptions,
  purchaseUpdatedListener,
  purchaseErrorListener,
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
   Connect will actually charge, in the viewer's own currency. */
export const PLANS = [
  { id: "monthly", label: "Monthly", price: "", per: "per month" },
  { id: "yearly", label: "Yearly", price: "", per: "per year", best: true },
];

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

  const refreshEntitlement = useCallback(async () => {
    const subs = await getActiveSubscriptions(ALL_SKUS);
    const active = Array.isArray(subs) && subs.length > 0;
    await persist(active);
    return active;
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
      const priced = PLANS.map((pl) => {
        const pr = bySku[SKUS[pl.id]];
        if (!pr) return pl;
        return {
          ...pl,
          price: pr.displayPrice ?? pr.localizedPrice ?? pl.price,
          amount: typeof pr.price === "number" ? pr.price : parseFloat(pr.price),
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

        purchaseSub = purchaseUpdatedListener(async (purchase) => {
          try {
            await finishTransaction({ purchase, isConsumable: false });
          } catch {}
          // Don't gate on matching the SKU: the shape of the purchase
          // object varies, and a missed match used to leave the paywall
          // spinning on "One moment" forever after a successful buy.
          const ours = ALL_SKUS.includes(purchase?.productId ?? purchase?.id);
          const active = ours ? true : await refreshEntitlement().catch(() => false);
          if (ours) await persist(true);
          pending.current?.(active);
          pending.current = null;
        });

        errorSub = purchaseErrorListener(() => {
          // Covers user-cancelled and real failures alike; the paywall
          // simply stays open either way.
          pending.current?.(false);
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

  const subscribe = useCallback(
    async (planId) => {
      const sku = SKUS[planId];
      if (!sku) return false;
      return new Promise((resolve) => {
        let done = false;
        const settle = (v) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          pending.current = null;
          resolve(v);
        };
        // Backstop: if neither listener ever fires (a re-purchase of an
        // active subscription can do this), fall back to the store's own
        // answer rather than leaving the button stuck.
        const timer = setTimeout(async () => {
          settle(await refreshEntitlement().catch(() => false));
        }, 20000);
        pending.current = settle;
        requestPurchase({ request: { apple: { sku } }, type: "subs" }).catch(() => settle(false));
      });
    },
    [refreshEntitlement]
  );

  const restore = useCallback(async () => {
    try {
      return await refreshEntitlement();
    } catch {
      return isPlus;
    }
  }, [refreshEntitlement, isPlus]);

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
