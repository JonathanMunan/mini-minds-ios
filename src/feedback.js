import * as Haptics from "expo-haptics";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* ------------------------------------------------------------------
   Unified feedback: gentle haptics + soft synth chimes.
   Sound can be muted (toggle on Home); haptics stay on; they're
   silent and part of the tactile "practical life" feel.
------------------------------------------------------------------- */

let soundOn = true;
const listeners = new Set();
const SOUND_KEY = "miniminds.sound.v1";
export function setSoundOn(v) {
  soundOn = v;
  listeners.forEach((fn) => fn(v));
  AsyncStorage.setItem(SOUND_KEY, v ? "1" : "0").catch(() => {});
}
// The mute choice survives relaunch, and chimes play through the
// ringer switch: the in-app toggle is the control, and the bedtime
// bell is a cue for the grown-up that has to be heard.
AsyncStorage.getItem(SOUND_KEY)
  .then((v) => {
    if (v === "0") {
      soundOn = false;
      listeners.forEach((fn) => fn(false));
    }
  })
  .catch(() => {});
setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" }).catch(() => {});
export function isSoundOn() {
  return soundOn;
}
export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const SOURCES = {
  pop: require("../assets/sounds/pop.wav"),
  drop: require("../assets/sounds/drop.wav"),
  sparkle: require("../assets/sounds/sparkle.wav"),
  complete: require("../assets/sounds/complete.wav"),
  bell: require("../assets/sounds/bell.wav"),
  squeak: require("../assets/sounds/squeak.wav"),
  swish: require("../assets/sounds/swish.wav"),
  water: require("../assets/sounds/water.wav"),
  washer: require("../assets/sounds/washer.wav"),
  zip: require("../assets/sounds/zip.wav"),
};

const players = {};
function player(name) {
  if (!players[name]) players[name] = createAudioPlayer(SOURCES[name]);
  return players[name];
}

const lastAt = {};
function play(name, throttle = 60) {
  if (!soundOn) return;
  const now = Date.now();
  if (lastAt[name] && now - lastAt[name] < throttle) return;
  lastAt[name] = now;
  try {
    const p = player(name);
    p.seekTo(0);
    p.play();
  } catch (e) {}
}

const H = Haptics;
function haptic(kind) {
  try {
    if (kind === "success") H.notificationAsync(H.NotificationFeedbackType.Success);
    else if (kind === "medium") H.impactAsync(H.ImpactFeedbackStyle.Medium);
    else H.impactAsync(H.ImpactFeedbackStyle.Light);
  } catch (e) {}
}

/* The bedtime bell, plays even when the child's sound is muted, since
   it's a cue for the grown-up that screen time is up. */
export function ringBell() {
  try {
    const p = player("bell");
    p.seekTo(0);
    p.play();
  } catch (e) {}
  haptic("medium");
}

/* Fire a named feedback event (haptic + sound together). */
export function fx(kind) {
  switch (kind) {
    case "pop":
      haptic("light");
      play("pop");
      break;
    case "drop":
      haptic("light");
      play("drop");
      break;
    case "sparkle":
      haptic("light");
      play("sparkle");
      break;
    case "complete":
      haptic("success");
      play("complete", 0);
      break;
    case "tap":
      haptic("light");
      break;
    /* Momo's voice: a tiny squeak whenever he pops up to cheer. */
    case "squeak":
      haptic("light");
      play("squeak", 400);
      break;
    /* Continuous-motion sounds: no haptic (they fire while a finger is
       already rubbing/dragging) and long throttles so they whisper along
       with the gesture instead of machine-gunning. */
    case "swish":
      play("swish", 260);
      break;
    case "water":
      play("water", 380);
      break;
    case "washer":
      haptic("medium");
      play("washer", 0);
      break;
    case "zip":
      play("zip", 300);
      break;
    default:
      haptic("light");
  }
}
