import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Broom, Bin, Mouse, Leaf } from "../art";
import { RoomScene } from "../scenes";

/* GAME 1 — SWEEP THE MESS
   Push the mess into the bin with the broom. Every round is a new kind
   of mess — crumbs, autumn leaves, confetti — and a little mouse pops
   out to say thanks when the floor is clean. */
const ROUNDS = [
  {
    label: "crumbs",
    emoji: false,
    shapes: ["circle", "square", "diamond"],
    hues: [T.pinkDeep, T.yellowDeep, T.blueDeep],
    floor: T.wood,
  },
  {
    label: "leaves",
    leaf: true,
    shapes: ["leaf", "leaf", "leaf"],
    hues: [T.clayDeep, "#C4762F", T.sageDeep],
    floor: "#CDBA96",
  },
  {
    label: "confetti",
    emoji: false,
    shapes: ["circle", "diamond", "square"],
    hues: [T.pinkDeep, T.blueDeep, T.purpleDeep, T.yellowDeep],
    hues2: true,
    floor: "#E3D2B8",
  },
];
const TOTAL = 20;
const REACH = 82;

function makeCrumbs(w, h, round) {
  const floorTop = h * 0.36;
  return Array.from({ length: TOTAL }, (_, i) => ({
    id: i,
    x: w * (0.1 + Math.random() * 0.5),
    y: floorTop + 24 + Math.random() * (h * 0.82 - floorTop),
    shape: round.shapes[i % round.shapes.length],
    hue: round.hues[i % round.hues.length],
    size: s(round.leaf ? 18 + Math.round(Math.random() * 6) : 18 + Math.round(Math.random() * 10)),
    rot: Math.round(Math.random() * 360),
    gone: false,
  }));
}

export function SweepGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [roundIdx, setRoundIdx] = useState(0);
  const [crumbs, setCrumbs] = useState([]);
  const [broom, setBroom] = useState({ x: -300, y: -300, rot: -14 });
  const [mouse, setMouse] = useState(false);
  const cyclingRef = useRef(false);

  const round = ROUNDS[roundIdx % ROUNDS.length];

  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const lastRef = useRef(null);
  const collectedRef = useRef(0);

  const bin = { x: dims.w * 0.66, y: dims.h * 0.58, w: dims.w * 0.28, h: dims.h * 0.22 };
  const binRef = useRef(bin);
  binRef.current = bin;

  const initedRef = useRef(false);
  useEffect(() => {
    if (dims.w > 1 && !initedRef.current) {
      initedRef.current = true;
      setCrumbs(makeCrumbs(dims.w, dims.h, ROUNDS[0]));
    }
  }, [dims]);

  const pan = useStagePan(
    (x, y) => {
      const last = lastRef.current || { x, y };
      const dx = x - last.x;
      const dy = y - last.y;
      lastRef.current = { x, y };
      setBroom((b) => ({ x, y, rot: dx < -1 ? 8 : dx > 1 ? -26 : b.rot }));

      const b = binRef.current;
      const d2 = dimsRef.current;
      const floorTop = d2.h * 0.36;
      setCrumbs((cs) =>
        cs.map((c) => {
          if (c.gone) return c;
          const cdx = c.x - x;
          const cdy = c.y - y;
          const dist = Math.hypot(cdx, cdy);
          if (dist > REACH) return c;
          const push = (REACH - dist) / REACH;
          let nx = c.x + dx * 1.15 + (cdx / (dist || 1)) * push * 12;
          let ny = c.y + dy * 1.15 + (cdy / (dist || 1)) * push * 12;
          nx = Math.max(c.size, Math.min(d2.w - c.size, nx));
          ny = Math.max(floorTop, Math.min(d2.h * 0.95, ny));
          const inBin = nx > b.x + 12 && nx < b.x + b.w && ny > b.y && ny < b.y + b.h;
          return inBin ? { ...c, gone: true } : { ...c, x: nx, y: ny };
        })
      );
    },
    () => {
      lastRef.current = null;
    }
  );

  useEffect(() => {
    const gone = crumbs.filter((c) => c.gone).length;
    if (gone > collectedRef.current) {
      collectedRef.current = gone;
      fx("pop");
    }
    if (!cyclingRef.current && crumbs.length === TOTAL && gone >= TOTAL) {
      cyclingRef.current = true;
      fx("complete");
      onDone("sweep");
      setMouse(true); // the mouse pops out to say thanks
      setTimeout(() => {
        setMouse(false);
        collectedRef.current = 0;
        const nextIdx = (roundIdx + 1) % ROUNDS.length;
        setRoundIdx(nextIdx);
        setCrumbs(makeCrumbs(dimsRef.current.w, dimsRef.current.h, ROUNDS[nextIdx]));
        cyclingRef.current = false;
      }, 1600);
    }
  }, [crumbs, onDone, roundIdx]);

  const remaining = crumbs.filter((c) => !c.gone).length;

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) =>
        setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
      {...pan.panHandlers}
    >
      <RoomScene
        w={dims.w}
        h={dims.h}
        floorY={dims.h * 0.36}
        wall={T.yellow}
        decor="counter"
        window={{ x: dims.w * 0.6, y: dims.h * 0.05, w: dims.w * 0.26, h: dims.h * 0.2, curtain: T.pink }}
      />

      {/* dustbin */}
      <View pointerEvents="none" style={[styles.bin, { left: bin.x, top: bin.y, width: bin.w }]}>
        <Bin size={bin.w} />
      </View>

      {/* mouse friend */}
      {mouse && (
        <View pointerEvents="none" style={{ position: "absolute", left: bin.x - s(52), top: bin.y + bin.h * 0.5 }}>
          <Mouse size={s(52)} />
        </View>
      )}

      {/* the mess */}
      {crumbs.map((c) =>
        c.gone ? null : round.leaf ? (
          <View
            key={c.id}
            pointerEvents="none"
            style={{ position: "absolute", left: c.x - c.size, top: c.y - c.size }}
          >
            <Leaf size={c.size * 2} color={c.hue} tilt={c.rot} />
          </View>
        ) : (
          <View
            key={c.id}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: c.x - c.size / 2,
              top: c.y - c.size / 2,
              width: c.size,
              height: c.size,
              backgroundColor: c.hue,
              borderRadius: c.shape === "circle" ? c.size / 2 : c.size * 0.22,
              transform: [{ rotate: c.shape === "diamond" ? "45deg" : `${c.rot % 20}deg` }],
            }}
          />
        )
      )}

      {/* broom */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: broom.x - s(46),
          top: broom.y - s(62),
        }}
      >
        <Broom size={s(92)} tilt={broom.rot} />
      </View>

      <Prompt>
        {mouse
          ? "All clean — thanks!"
          : remaining > 0
          ? `Sweep the ${round.label} in · ${remaining} left`
          : "All clean!"}
      </Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  floor: { position: "absolute", top: "36%", bottom: 0, left: 0, right: 0 },
  skirting: {
    position: "absolute",
    top: "36%",
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: T.clayDeep,
    opacity: 0.35,
  },
  bin: { position: "absolute", alignItems: "center" },
});
