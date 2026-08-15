import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Toothbrush } from "../art";
import { RoomScene } from "../scenes";

/* GAME 4 — BRUSH THE TEETH
   Friends take turns in the bathroom: a kid, a bunny, a dinosaur, and
   a bear — each with their own smile to scrub sparkly clean. */
const FRIENDS = [
  { name: "Milo", skin: T.butter, teeth: 9, ears: null },
  { name: "Bunny", skin: "#F3E8E5", teeth: 8, ears: "bunny", earColor: "#E8CFCB" },
  { name: "Dino", skin: T.sage, teeth: 11, ears: "spikes", earColor: T.sageDeep },
  { name: "Bear", skin: "#D9B98F", teeth: 9, ears: "round", earColor: "#C4A276" },
];

export function BrushGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [friendIdx, setFriendIdx] = useState(0);
  const friend = FRIENDS[friendIdx % FRIENDS.length];
  const N = friend.teeth;

  const [teeth, setTeeth] = useState(() => Array.from({ length: N }, (_, i) => ({ id: i, plaque: 1 })));
  const [brush, setBrush] = useState({ x: -300, y: -300, rot: -30 });
  const [brushing, setBrushing] = useState(false);
  const cyclingRef = useRef(false);
  const cleanRef = useRef(0);
  const brushingTO = useRef(null);

  const cx = dims.w / 2;
  const faceSize = Math.min(dims.w * 0.8, s(360));
  const faceCy = dims.h * 0.42;
  const mouthW = faceSize * 0.64;
  const mouthH = faceSize * 0.36;
  const mouthTop = faceCy + faceSize * 0.03;
  const mouthLeft = cx - mouthW / 2;
  const toothW = (mouthW - 24) / N;
  const teethTop = mouthTop + 16;
  const teethH = mouthH * 0.4;
  const toothCenterY = teethTop + teethH / 2;

  const geomRef = useRef({});
  geomRef.current = { mouthLeft, toothW, toothCenterY };

  const pan = useStagePan(
    (x, y) => {
      setBrush((b) => ({ x, y, rot: x < b.x - 2 ? -16 : x > b.x + 2 ? -44 : b.rot }));
      setBrushing(true);
      if (brushingTO.current) clearTimeout(brushingTO.current);
      brushingTO.current = setTimeout(() => setBrushing(false), 170);
      const g = geomRef.current;
      setTeeth((ts) =>
        ts.map((t, i) => {
          if (t.plaque <= 0) return t;
          const tcx = g.mouthLeft + 12 + (i + 0.5) * g.toothW;
          const d = Math.hypot(tcx - x, g.toothCenterY - y);
          return d < 48 ? { ...t, plaque: Math.max(0, t.plaque - 0.03) } : t;
        })
      );
    },
    () => setBrushing(false)
  );

  useEffect(() => {
    const clean = teeth.filter((t) => t.plaque <= 0).length;
    if (clean > cleanRef.current) {
      cleanRef.current = clean;
      fx("sparkle");
    }
    if (!cyclingRef.current && teeth.length > 0 && teeth.every((t) => t.plaque <= 0)) {
      cyclingRef.current = true;
      fx("complete");
      onDone("brush");
      // the next friend hops up to the sink
      setTimeout(() => {
        cleanRef.current = 0;
        const nextIdx = friendIdx + 1;
        const nextN = FRIENDS[nextIdx % FRIENDS.length].teeth;
        setFriendIdx(nextIdx);
        setTeeth(Array.from({ length: nextN }, (_, i) => ({ id: i, plaque: 1 })));
        cyclingRef.current = false;
      }, 1500);
    }
  }, [teeth, onDone, friendIdx]);

  const allClean = teeth.every((t) => t.plaque <= 0);
  const avgClean = 1 - teeth.reduce((a, t) => a + t.plaque, 0) / N;

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <RoomScene
        w={dims.w}
        h={dims.h}
        floorY={dims.h * 0.9}
        wall={T.blue}
        tiles
        decor="mirror"
        mirror={{ cx: dims.w / 2, cy: dims.h * 0.42, r: Math.min(dims.w * 0.8, s(360)) * 0.56 }}
      />
      {/* ears / spikes behind the face */}
      {friend.ears === "bunny" && (
        <>
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx - faceSize * 0.3, top: faceCy - faceSize * 0.88, backgroundColor: friend.earColor }]} />
          <View pointerEvents="none" style={[styles.bunnyEar, { left: cx + faceSize * 0.1, top: faceCy - faceSize * 0.88, backgroundColor: friend.earColor }]} />
        </>
      )}
      {friend.ears === "round" && (
        <>
          <View pointerEvents="none" style={[styles.roundEar, { left: cx - faceSize * 0.48, top: faceCy - faceSize * 0.58, backgroundColor: friend.earColor }]} />
          <View pointerEvents="none" style={[styles.roundEar, { left: cx + faceSize * 0.2, top: faceCy - faceSize * 0.58, backgroundColor: friend.earColor }]} />
        </>
      )}
      {friend.ears === "spikes" && (
        <View pointerEvents="none" style={{ position: "absolute", left: cx - faceSize * 0.36, top: faceCy - faceSize * 0.62, flexDirection: "row", gap: 10 }}>
          {[0, 1, 2].map((k) => (
            <View key={k} style={[styles.spike, { borderBottomColor: friend.earColor }]} />
          ))}
        </View>
      )}

      {/* face */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: cx - faceSize / 2,
          top: faceCy - faceSize / 2,
          width: faceSize,
          height: faceSize,
          borderRadius: faceSize / 2,
          backgroundColor: friend.skin,
        }}
      >
        {/* eyes — happy arcs when the smile is clean */}
        {allClean ? (
          <>
            <View style={[styles.happyEye, { left: faceSize * 0.24, top: faceSize * 0.32 }]} />
            <View style={[styles.happyEye, { right: faceSize * 0.24, top: faceSize * 0.32 }]} />
          </>
        ) : (
          <>
            <View style={[styles.eye, { left: faceSize * 0.26, top: faceSize * 0.3 }]} />
            <View style={[styles.eye, { right: faceSize * 0.26, top: faceSize * 0.3 }]} />
          </>
        )}
        <View style={[styles.cheek, { left: faceSize * 0.12, top: faceSize * 0.48, opacity: avgClean * 0.7 }]} />
        <View style={[styles.cheek, { right: faceSize * 0.12, top: faceSize * 0.48, opacity: avgClean * 0.7 }]} />
      </View>

      {/* mouth */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: mouthLeft,
          top: mouthTop,
          width: mouthW,
          height: mouthH,
          backgroundColor: T.clayDeep,
          borderTopLeftRadius: mouthW * 0.2,
          borderTopRightRadius: mouthW * 0.2,
          borderBottomLeftRadius: mouthW * 0.5,
          borderBottomRightRadius: mouthW * 0.5,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: mouthW * 0.2,
            right: mouthW * 0.2,
            bottom: 0,
            height: mouthH * 0.4,
            backgroundColor: T.blush,
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
          }}
        />
      </View>

      {/* teeth */}
      {teeth.map((t, i) => {
        const tx = mouthLeft + 12 + i * toothW;
        const p = t.plaque;
        const r = Math.round(255 + (198 - 255) * p);
        const g = Math.round(255 + (168 - 255) * p);
        const b = Math.round(255 + (74 - 255) * p);
        return (
          <View
            key={`${friendIdx}-${t.id}`}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: tx + 2,
              top: teethTop,
              width: toothW - 4,
              height: teethH,
              backgroundColor: `rgb(${r},${g},${b})`,
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3,
            }}
          >
            {p <= 0 && <Text style={styles.sparkle}>✨</Text>}
          </View>
        );
      })}

      {/* foam suds */}
      {brushing && !cyclingRef.current && (
        <View pointerEvents="none" style={{ position: "absolute", left: brush.x - 26, top: brush.y - 26, width: 52, height: 52 }}>
          {[[0, 0, 20], [16, 8, 14], [-12, 10, 12], [8, -14, 12], [-14, -6, 10]].map(([dx, dy, sz], k) => (
            <View
              key={k}
              style={{
                position: "absolute",
                left: 26 + dx - sz / 2,
                top: 26 + dy - sz / 2,
                width: sz,
                height: sz,
                borderRadius: sz / 2,
                backgroundColor: T.card,
                opacity: 0.9,
              }}
            />
          ))}
        </View>
      )}

      {/* toothbrush */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: brush.x - s(40), top: brush.y - s(46) }}
      >
        <Toothbrush size={s(84)} tilt={(brush.rot ?? -30) + 30} />
      </View>

      <Prompt>{allClean ? `${friend.name} loves it! ✨` : `Brush ${friend.name}'s teeth`}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { position: "absolute", width: s(22), height: s(30), borderRadius: s(12), backgroundColor: T.ink },
  happyEye: {
    position: "absolute",
    width: 34,
    height: 16,
    borderRadius: 10,
    borderTopWidth: 6,
    borderTopColor: T.ink,
    backgroundColor: "transparent",
  },
  cheek: { position: "absolute", width: s(46), height: s(30), borderRadius: s(16), backgroundColor: T.blushDeep },
  sparkle: { position: "absolute", top: -4, right: -3, fontSize: 13 },
  bunnyEar: { position: "absolute", width: 64, height: 150, borderRadius: 32 },
  roundEar: { position: "absolute", width: 96, height: 96, borderRadius: 48 },
  spike: {
    width: 0,
    height: 0,
    borderLeftWidth: 26,
    borderRightWidth: 26,
    borderBottomWidth: 44,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
});
