import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ringBell } from "./feedback";

/* ------------------------------------------------------------------
   Screen-time tracking for grown-ups.
   Counts active minutes, persists across restarts (per day), and
   locks into "sleep mode" when the daily limit is reached.
------------------------------------------------------------------- */
const KEY = "miniminds.screentime.v1";
const Ctx = createContext(null);

// Local calendar day. toISOString() is UTC, which reset the limit at
// 5 pm in Calgary and handed the child a second helping every evening.
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export function ScreenTimeProvider({ children }) {
  const [limitMin, setLimitMin] = useState(0); // 0 = off
  const [usedSec, setUsedSec] = useState(0);
  const [locked, setLocked] = useState(false);
  const [ready, setReady] = useState(false);

  const usedRef = useRef(0);
  usedRef.current = usedSec;
  const limitRef = useRef(0);
  limitRef.current = limitMin;
  const lockedRef = useRef(false);
  lockedRef.current = locked;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw);
          const lim = d.limitMin || 0;
          const used = d.date === today() ? d.usedSec || 0 : 0;
          setLimitMin(lim);
          setUsedSec(used);
          // already over today's limit → go straight to sleep mode, so a
          // relaunch can't buy a fresh second of play
          if (lim > 0 && used >= lim * 60) {
            lockedRef.current = true;
            setLocked(true);
          }
        }
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  const persist = useCallback((lim, used) => {
    AsyncStorage.setItem(KEY, JSON.stringify({ limitMin: lim, usedSec: used, date: today() })).catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    let day = today();
    const id = setInterval(() => {
      if (AppState.currentState !== "active") return;
      // a new day starts fresh, even if the app was left open overnight
      if (today() !== day) {
        day = today();
        usedRef.current = 0;
        setUsedSec(0);
        lockedRef.current = false;
        setLocked(false);
        persist(limitRef.current, 0);
        return;
      }
      if (limitRef.current <= 0 || lockedRef.current) return;
      const next = usedRef.current + 1;
      usedRef.current = next;
      setUsedSec(next);
      if (next % 15 === 0) persist(limitRef.current, next);
      if (next >= limitRef.current * 60) {
        lockedRef.current = true;
        setLocked(true);
        ringBell();
        persist(limitRef.current, next);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [ready, persist]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") persist(limitRef.current, usedRef.current);
    });
    return () => sub.remove();
  }, [persist]);

  const setLimit = useCallback(
    (min) => {
      setLimitMin(min);
      limitRef.current = min;
      if (min <= 0 || usedRef.current < min * 60) {
        lockedRef.current = false;
        setLocked(false);
      }
      persist(min, usedRef.current);
    },
    [persist]
  );

  const addMinutes = useCallback(
    (min) => {
      const next = Math.max(0, usedRef.current - min * 60);
      usedRef.current = next;
      setUsedSec(next);
      lockedRef.current = false;
      setLocked(false);
      persist(limitRef.current, next);
    },
    [persist]
  );

  const resetToday = useCallback(() => {
    usedRef.current = 0;
    setUsedSec(0);
    lockedRef.current = false;
    setLocked(false);
    persist(limitRef.current, 0);
  }, [persist]);

  return (
    <Ctx.Provider value={{ ready, limitMin, usedSec, locked, setLimit, addMinutes, resetToday }}>
      {children}
    </Ctx.Provider>
  );
}

export function useScreenTime() {
  return useContext(Ctx);
}

export const LIMIT_OPTIONS = [0, 15, 30, 45, 60, 90];
