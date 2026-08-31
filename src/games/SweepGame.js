import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { T } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Broom, Rake, Vacuum, Dustpan, GardenBag, Bin, Mouse, Bunny, Teddy, Leaf } from "../art";
import { RoomScene, YardScene } from "../scenes";

/* GAME 1: TIDY UP
   Three worlds, each with its own mess, its own tool and its own way
   of clearing up:

     kitchen  crumbs    broom  → sweep into the dustpan, carry it to the bin
     yard     leaves    rake   → rake the leaves straight into the garden bag
     party    confetti  vacuum → hover and the confetti flies in by itself

   Rounds cycle kitchen → yard → party, so a child who keeps playing
   keeps changing scene, tool and hand movement. */

const WORLDS = [
  {
    id: "kitchen",
    label: "crumbs",
    tool: "broom",
    mode: "pan", // gather into the dustpan, then tip it into the bin
    count: 18,
    reach: 84,
    push: 1.15,
    floorAt: 0.36,
    friend: "mouse",
  },
  {
    id: "yard",
    label: "leaves",
    tool: "rake",
    mode: "bag", // rake straight into the bag
    count: 22,
    reach: 112, // a rake is wide
    push: 1.45, // leaves are light and skitter
    floorAt: 0.44,
    friend: "bunny",
  },
  {
    id: "party",
    label: "confetti",
    tool: "vacuum",
    mode: "vacuum", // hover and it gets pulled in
    count: 26,
    reach: 86, // suction radius
    push: 1,
    floorAt: 0.4,
    friend: "teddy",
  },
];

const CRUMB_HUES = ["#D9A96B", "#C08A4E", "#E8C87E", "#B87A46"];
const LEAF_HUES = [T.clayDeep, "#C4762F", "#D98E3D", T.leafDeep, "#E0A24E"];
const CONFETTI_HUES = [T.pinkDeep, T.blueDeep, T.purpleDeep, T.yellowDeep, T.accent, T.leafDeep];

/* Spread the mess across the whole floor, keeping a margin so nothing
   spawns underneath the receptacle or off the edges. */
function makeMess(w, h, world) {
  const floorTop = h * world.floorAt;
  const depth = h * 0.96 - floorTop - s(30);
  return Array.from({ length: world.count }, (_, i) => {
    let px = w * (0.06 + Math.random() * 0.88);
    let py = floorTop + s(26) + Math.random() * depth;
    // nothing should land on top of the bin/bag standing at the back right
    if (px > w * 0.58 && py < floorTop + s(150)) py += s(150);
    const base = {
      id: i,
      x: px,
      y: Math.min(py, floorTop + s(26) + depth),
      rot: Math.round(Math.random() * 360),
      gone: false,
    };
    if (world.id === "kitchen") {
      const long = i % 3 === 0;
      return {
        ...base,
        kind: "crumb",
        hue: CRUMB_HUES[i % CRUMB_HUES.length],
        size: s(11 + Math.round(Math.random() * 7)),
        long, // some crumbs are little crusts rather than specks
      };
    }
    if (world.id === "yard") {
      return {
        ...base,
        kind: "leaf",
        hue: LEAF_HUES[i % LEAF_HUES.length],
        size: s(19 + Math.round(Math.random() * 9)),
      };
    }
    const form = i % 3; // strip | dot | diamond
    return {
      ...base,
      kind: "confetti",
      form,
      hue: CONFETTI_HUES[i % CONFETTI_HUES.length],
      size: s(9 + Math.round(Math.random() * 6)),
    };
  });
}

export function SweepGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [worldIdx, setWorldIdx] = useState(0);
  const [bits, setBits] = useState([]);
  const [tool, setTool] = useState({ x: -400, y: -400, rot: -14 });
  const [pan, setPan] = useState(null); // dustpan {x,y}, kitchen only
  const [held, setHeld] = useState(0); // pieces currently inside pan/bag/vacuum
  const [carrying, setCarrying] = useState(false);
  const [cheer, setCheer] = useState(false);

  const world = WORLDS[worldIdx % WORLDS.length];
  const floorTop = dims.h * world.floorAt;

  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const worldRef = useRef(world);
  worldRef.current = world;
  const lastRef = useRef(null);
  const heldRef = useRef(0);
  heldRef.current = held;
  const carryRef = useRef(false);
  carryRef.current = carrying;
  const panRef = useRef(pan);
  panRef.current = pan;
  const panHomeRef = useRef(null); // where the dustpan lives between trips
  const clearedRef = useRef(0); // pieces fully disposed of this round
  const cyclingRef = useRef(false);

  /* receptacles, in stage coordinates */
  /* both stand just inside the room, against the back wall, so the whole
     floor in front of them is free to make a mess on */
  const binW = dims.w * 0.26;
  const bin = { x: dims.w * 0.68, y: floorTop + s(10), w: binW, h: binW * 1.05 };
  const bagW = dims.w * 0.3;
  const bag = { x: dims.w * 0.66, y: floorTop + s(24), w: bagW, h: bagW * 1.05 };
  const binRef = useRef(bin);
  binRef.current = bin;
  const bagRef = useRef(bag);
  bagRef.current = bag;

  const panW = s(112);

  /* start / restart a round */
  const initedRef = useRef(false);
  useEffect(() => {
    if (dims.w > 1 && !initedRef.current) {
      initedRef.current = true;
      setBits(makeMess(dims.w, dims.h, WORLDS[worldIdx % WORLDS.length]));
      const home = { x: dims.w * 0.2, y: dims.h * 0.78 };
      panHomeRef.current = home;
      setPan(home);
    }
  }, [dims, worldIdx]);

  const stagePan = useStagePan(
    (x, y) => {
      const wld = worldRef.current;
      const d = dimsRef.current;
      const last = lastRef.current;
      const dx = last ? x - last.x : 0;
      const dy = last ? y - last.y : 0;
      const first = !last;
      lastRef.current = { x, y };
      const top = d.h * wld.floorAt;

      /* kitchen: grabbing the loaded dustpan picks it up instead of sweeping */
      if (first && wld.mode === "pan" && heldRef.current > 0 && panRef.current) {
        const p = panRef.current;
        if (Math.hypot(x - p.x, y - p.y) < panW * 0.75) {
          setCarrying(true);
          carryRef.current = true;
          fx("pop");
        }
      }

      if (carryRef.current && wld.mode === "pan") {
        const nx = Math.max(panW * 0.5, Math.min(d.w - panW * 0.5, x));
        const ny = Math.max(top + s(10), Math.min(d.h * 0.94, y));
        setPan({ x: nx, y: ny });
        setTool({ x: -400, y: -400, rot: 0 });
        // tipping it over the bin empties it
        const b = binRef.current;
        if (
          heldRef.current > 0 &&
          nx > b.x - s(20) &&
          nx < b.x + b.w + s(20) &&
          ny > b.y - s(30) &&
          ny < b.y + b.h
        ) {
          clearedRef.current += heldRef.current;
          heldRef.current = 0;
          setHeld(0);
          fx("drop");
        }
        return;
      }

      setTool((t) => ({ x, y, rot: dx < -1 ? 10 : dx > 1 ? -24 : t.rot }));

      fx("swish");
      setBits((cs) => {
        let caught = 0;
        const next = cs.map((c) => {
          if (c.gone) return c;
          const cdx = c.x - x;
          const cdy = c.y - y;
          const dist = Math.hypot(cdx, cdy);
          if (dist > wld.reach) return c;

          let nx;
          let ny;
          if (wld.mode === "vacuum") {
            /* suction: everything in range slides toward the nozzle,
               faster the closer it gets, then disappears inside */
            if (dist < s(26)) {
              caught += 1;
              return { ...c, gone: true };
            }
            const pull = (1 - dist / wld.reach) * 0.55 + 0.12;
            nx = c.x - (cdx / (dist || 1)) * dist * pull;
            ny = c.y - (cdy / (dist || 1)) * dist * pull;
          } else {
            /* broom / rake: push away from the tool, plus the swing */
            const shove = (wld.reach - dist) / wld.reach;
            nx = c.x + dx * wld.push + (cdx / (dist || 1)) * shove * s(13);
            ny = c.y + dy * wld.push + (cdy / (dist || 1)) * shove * s(13);
          }

          nx = Math.max(c.size * 0.6, Math.min(d.w - c.size * 0.6, nx));
          ny = Math.max(top + s(6), Math.min(d.h * 0.96, ny));

          /* did it land in the thing that collects it? */
          /* forgiving mouths, a toddler should not have to be precise */
          if (wld.mode === "pan" && panRef.current) {
            const p = panRef.current;
            if (
              Math.abs(nx - p.x) < panW * 0.52 &&
              ny > p.y - panW * 0.5 &&
              ny < p.y + panW * 0.45
            ) {
              caught += 1;
              return { ...c, gone: true };
            }
          }
          if (wld.mode === "bag") {
            const g = bagRef.current;
            if (
              nx > g.x - s(10) &&
              nx < g.x + g.w + s(10) &&
              ny > g.y - s(24) &&
              ny < g.y + g.h * 0.72
            ) {
              caught += 1;
              return { ...c, gone: true };
            }
          }

          const spin = wld.id === "yard" ? (dx + dy) * 1.6 : wld.id === "party" ? (dx + dy) * 2.4 : 0;
          return { ...c, x: nx, y: ny, rot: spin ? c.rot + spin : c.rot };
        });

        if (caught > 0) {
          if (wld.mode === "bag" || wld.mode === "vacuum") {
            clearedRef.current += caught;
            heldRef.current += caught;
            setHeld(heldRef.current);
            fx(wld.mode === "vacuum" ? "sparkle" : "drop");
          } else {
            heldRef.current += caught;
            setHeld(heldRef.current);
            fx("pop");
          }
        }
        return next;
      });
    },
    () => {
      lastRef.current = null;
      if (carryRef.current) {
        carryRef.current = false;
        setCarrying(false);
        /* an emptied pan goes back to its place on the floor; a pan still
           holding crumbs stays where the child put it down */
        if (heldRef.current === 0 && panHomeRef.current) setPan(panHomeRef.current);
      }
    }
  );

  /* round complete: every piece cleared AND nothing left sitting in the pan */
  useEffect(() => {
    if (cyclingRef.current || bits.length === 0) return;
    if (clearedRef.current < world.count) return;
    cyclingRef.current = true;
    fx("complete");
    onDone("sweep");
    setCheer(true);
    setTimeout(() => {
      setCheer(false);
      clearedRef.current = 0;
      heldRef.current = 0;
      setHeld(0);
      const nextIdx = (worldIdx + 1) % WORLDS.length;
      const nextWorld = WORLDS[nextIdx];
      setWorldIdx(nextIdx);
      setBits(makeMess(dimsRef.current.w, dimsRef.current.h, nextWorld));
      const home = { x: dimsRef.current.w * 0.2, y: dimsRef.current.h * 0.78 };
      panHomeRef.current = home;
      setPan(home);
      setTool({ x: -400, y: -400, rot: -14 });
      cyclingRef.current = false;
    }, 1700);
  }, [bits, held, world.count, worldIdx, onDone]);

  const onFloor = bits.filter((c) => !c.gone).length;

  let hint;
  if (cheer) hint = "All tidy. Thank you!";
  else if (world.mode === "pan")
    hint = onFloor === 0 && held > 0
      ? "Now tip the dustpan into the bin"
      : held > 0
      ? `Sweep them in · ${onFloor} left  ·  drag the pan to the bin`
      : `Sweep the crumbs into the dustpan · ${onFloor} left`;
  else if (world.mode === "bag") hint = `Rake the leaves into the bag · ${onFloor} left`;
  else hint = `Hold the vacuum over the confetti · ${onFloor} left`;

  const fillOf = world.mode === "pan" ? Math.min(1, held / 5) : Math.min(1, held / world.count);

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...stagePan.panHandlers}
    >
      {/* ---------- the world ---------- */}
      {world.id === "kitchen" && (
        <RoomScene
          w={dims.w}
          h={dims.h}
          floorY={floorTop}
          wall={T.yellow}
          decor="counter"
          window={{ x: dims.w * 0.58, y: dims.h * 0.05, w: dims.w * 0.26, h: dims.h * 0.19, curtain: T.pink }}
        />
      )}
      {world.id === "yard" && <YardScene w={dims.w} h={dims.h} groundY={floorTop} />}
      {world.id === "party" && (
        <RoomScene w={dims.w} h={dims.h} floorY={floorTop} wall={T.purple} decor="party" />
      )}

      {/* ---------- receptacle ---------- */}
      {world.mode === "pan" && (
        <>
          <View
            pointerEvents="none"
            style={[styles.shadow, { left: bin.x + bin.w * 0.14, top: bin.y + bin.h * 0.84, width: bin.w * 0.72 }]}
          />
          <View pointerEvents="none" style={[styles.piece, { left: bin.x, top: bin.y }]}>
            <Bin size={bin.w} />
          </View>
        </>
      )}
      {world.mode === "bag" && (
        <>
          <View
            pointerEvents="none"
            style={[styles.shadow, { left: bag.x + bag.w * 0.16, top: bag.y + bag.h * 0.85, width: bag.w * 0.68 }]}
          />
          <View pointerEvents="none" style={[styles.piece, { left: bag.x, top: bag.y }]}>
            <GardenBag size={bag.w} fill={held / world.count} />
          </View>
        </>
      )}

      {/* ---------- the mess ---------- */}
      {bits.map((c) => {
        if (c.gone) return null;
        if (c.kind === "leaf") {
          return (
            <View key={c.id} pointerEvents="none" style={[styles.piece, { left: c.x - c.size, top: c.y - c.size }]}>
              <Leaf size={c.size * 2} color={c.hue} tilt={c.rot} />
            </View>
          );
        }
        if (c.kind === "crumb") {
          return (
            <View
              key={c.id}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: c.x - c.size / 2,
                top: c.y - c.size / 2,
                width: c.long ? c.size * 1.7 : c.size,
                height: c.size * 0.78,
                backgroundColor: c.hue,
                borderRadius: c.size * 0.4,
                transform: [{ rotate: `${c.rot}deg` }],
              }}
            />
          );
        }
        // confetti: strips, dots and diamonds
        const strip = c.form === 0;
        const dot = c.form === 1;
        return (
          <View
            key={c.id}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: c.x - c.size / 2,
              top: c.y - c.size / 2,
              width: strip ? c.size * 2.2 : c.size,
              height: strip ? c.size * 0.5 : c.size,
              backgroundColor: c.hue,
              borderRadius: dot ? c.size : strip ? c.size * 0.25 : 2,
              transform: [{ rotate: `${c.rot + (dot ? 0 : 45)}deg` }],
            }}
          />
        );
      })}

      {/* ---------- dustpan (kitchen) ---------- */}
      {world.mode === "pan" && pan && (
        <>
          {!carrying && (
            <View
              pointerEvents="none"
              style={[styles.shadow, { left: pan.x - panW * 0.44, top: pan.y + panW * 0.36, width: panW * 0.84 }]}
            />
          )}
          <View
            pointerEvents="none"
            style={[styles.piece, { left: pan.x - panW / 2, top: pan.y - panW * 0.5 }]}
          >
            <Dustpan size={panW} fill={fillOf} tilt={carrying ? -22 : 0} hue={CRUMB_HUES[1]} />
          </View>
        </>
      )}

      {/* ---------- the tool in hand ---------- */}
      {!carrying && (
        <View
          pointerEvents="none"
          style={[styles.piece, { left: tool.x - s(48), top: tool.y - s(64) }]}
        >
          {world.tool === "broom" && <Broom size={s(96)} tilt={tool.rot} />}
          {world.tool === "rake" && <Rake size={s(112)} tilt={tool.rot} />}
          {world.tool === "vacuum" && <Vacuum size={s(104)} tilt={tool.rot * 0.4} fill={fillOf} />}
        </View>
      )}

      {/* ---------- a friend says thanks ---------- */}
      {cheer && (
        <View
          pointerEvents="none"
          style={[styles.piece, { left: dims.w * 0.42, top: dims.h * 0.62 }]}
        >
          {world.friend === "mouse" && <Mouse size={s(64)} />}
          {world.friend === "bunny" && <Bunny size={s(74)} />}
          {world.friend === "teddy" && <Teddy size={s(78)} />}
        </View>
      )}

      <Prompt>{hint}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: "absolute" },
  /* a soft contact patch so nothing looks like it is hovering */
  shadow: {
    position: "absolute",
    height: 11,
    borderRadius: 6,
    backgroundColor: "rgba(20,20,20,0.13)",
  },
});
