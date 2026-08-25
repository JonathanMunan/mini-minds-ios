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
   MiniMinds Plus (auto-renewable subscription) — free tier plays 4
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
export const PLANS = [
  { id: "monthly", label: "Monthly", price: "$2.99", per: "per month" },
  { id: "yearly", label: "Yearly", price: "$19.99", per: "per year — save 44%", best: true },
];

export function isFreeGame(id) {
  if (!PLUS_ENABLED) return true;
  return FREE_GAMES.includes(id);
}

export function PremiumProvider({ children }) {
  const [isPlus, setIsPlus] = useState(false);
  const [ready, setReady] = useState(false);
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
          if (ALL_SKUS.includes(purchase.productId ?? purchase.id)) {
            await persist(true);
            pending.current?.(true);
            pending.current = null;
          }
        });

        errorSub = purchaseErrorListener(() => {
          // Covers user-cancelled and real failures alike; the paywall
          // simply stays open either way.
          pending.current?.(false);
          pending.current = null;
        });

        // Warm the product cache and reconcile entitlement with the store.
        await fetchProducts({ skus: ALL_SKUS, type: "subs" }).catch(() => {});
        if (mounted) await refreshEntitlement().catch(() => {});
      } catch {
        // Store unavailable (simulator without StoreKit, offline first
        // launch) — fall back to the cached flag already applied above.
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
  }, [persist, refreshEntitlement]);

  const subscribe = useCallback(async (planId) => {
    const sku = SKUS[planId];
    if (!sku) return false;
    return new Promise((resolve) => {
      pending.current = resolve;
      requestPurchase({ request: { apple: { sku } }, type: "subs" }).catch(() => {
        pending.current = null;
        resolve(false);
      });
    });
  }, []);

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
