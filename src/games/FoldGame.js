import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, LayoutAnimation, Animated } from "react-native";
import { T, F } from "../theme";
import { useStagePan } from "../hooks/useStagePan";
import { Prompt } from "../components/Prompt";
import { BackButton } from "../components/BackButton";
import { fx } from "../feedback";
import { s } from "../layout";
import { Basket, Washer, Dresser, ClothesRack, Hanger, FoldArrow } from "../art";
import { RoomScene } from "../scenes";

/* GAME 2: WASH DAY
   The whole job, in the order you'd really do it:

     1 sort:  drag each thing out of the pile into the whites or the
               colours basket (wrong basket springs back)
     2 load:  carry both baskets to the machine and run it
     3 fold:  new room: an arrow shows which way to fold, and you drag
               that way; two folds turns a garment into a neat bundle
     4 away:  bundles go in the drawer, the dress goes on a hanger and
               onto the rail

   Everything is dragged, nothing is tapped. */

/* The sort only works if a glance settles it: whites are truly white
   (neutral grey trims, nothing creamy) and colours are unmistakably
   coloured. The theme pastels are too washy for this job (T.blue reads
   as white in a laundry pile), so colour garments use stronger fills. */
const BATCH = [
  { id: "towel", label: "towel", white: true, color: "#FFFFFF", trim: "#CFCFC9", kind: "fold", folds: ["right", "up"], w: 132, h: 108 },
  { id: "socks", label: "socks", white: true, color: "#FDFDFB", trim: "#D6D6CF", kind: "fold", folds: ["right"], w: 116, h: 74 },
  { id: "washcloth", label: "washcloth", white: true, color: "#FBFBF7", trim: "#D6D6CF", kind: "fold", folds: ["right"], w: 96, h: 84 },
  { id: "tee", label: "t-shirt", white: false, color: "#6FAEDC", trim: "#43759F", kind: "fold", folds: ["right", "up"], w: 124, h: 120 },
  { id: "trousers", label: "trousers", white: false, color: "#8FBF7F", trim: "#5F8F54", kind: "fold", folds: ["up"], w: 100, h: 126 },
  { id: "dress", label: "dress", white: false, color: "#C490D1", trim: "#92589F", kind: "hang", folds: [], w: 108, h: 132 },
];

const FOLD_WORDS = { right: "Fold it across", up: "Now fold it up", left: "Fold it over", down: "Fold it down" };

export function FoldGame({ onDone, onHome }) {
  const [dims, setDims] = useState({ w: 1, h: 1 });
  const [phase, setPhase] = useState("sort"); // sort | load | wash | fold | away | cheer
  const [items, setItems] = useState([]);
  const [baskets, setBaskets] = useState({ whites: 0, colours: 0 });
  const [loaded, setLoaded] = useState({ whites: false, colours: false });
  const [drag, setDrag] = useState(null); // { kind:'item'|'basket', id, x, y }
  const [foldIdx, setFoldIdx] = useState(0);
  const [foldStep, setFoldStep] = useState(0);
  const [onHanger, setOnHanger] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rack, setRack] = useState([]); // colours hung up
  const [drawer, setDrawer] = useState([]); // colours put away
  const wobble = useRef(new Animated.Value(0)).current;

  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const dragRef = useRef(null);
  const gestureRef = useRef(null); // fold gesture start
  const busyRef = useRef(false);

  const laundryFloor = dims.h * 0.44;
  const foldFloor = dims.h * 0.52;
  const inLaundry = phase === "sort" || phase === "load" || phase === "wash";

  /* --- fixed furniture --- */
  const washer = { x: dims.w * 0.6, y: laundryFloor - dims.w * 0.26, size: dims.w * 0.34 };
  const bWhites = { x: dims.w * 0.08, y: dims.h * 0.755, size: s(100) };
  const bColours = { x: dims.w * 0.56, y: dims.h * 0.755, size: s(100) };
  const table = { x: dims.w * 0.08, y: dims.h * 0.62, w: dims.w * 0.84, h: s(18) };
  const dresser = { x: dims.w * 0.04, y: foldFloor - s(96), size: dims.w * 0.3 };
  const rackPos = { x: dims.w * 0.64, y: foldFloor - s(112), size: dims.w * 0.32 };
  const hangerSpot = { x: dims.w * 0.82, y: dims.h * 0.62 - s(54) };

  const curItem = items[foldIdx];
  const curBox = curItem
    ? (() => {
        let w = s(curItem.w);
        let h = s(curItem.h);
        curItem.folds.slice(0, foldStep).forEach((f) => {
          if (f === "right" || f === "left") w /= 2;
          else h /= 2;
        });
        return { w, h };
      })()
    : { w: 0, h: 0 };
  /* the garment lies ON the table, not floating in front of it */
  const gPos = { x: dims.w * 0.42, y: table.y - curBox.h / 2 - s(8) };

  const refs = useRef({});
  refs.current = { washer, bWhites, bColours, dresser, rackPos, hangerSpot, table, gPos };

  /* --- start a batch --- */
  const deal = (w, h) => {
    const order = [...BATCH].sort(() => Math.random() - 0.5);
    return order.map((it, i) => ({
      ...it,
      key: `${it.id}-${Math.random().toString(36).slice(2, 7)}`,
      x: w * (0.24 + (i % 2) * 0.26),
      y: h * (0.56 + Math.floor(i / 2) * 0.055) + (i % 2) * s(10),
      sorted: false,
      rot: -10 + i * 7,
    }));
  };

  const initedRef = useRef(false);
  useEffect(() => {
    if (dims.w > 1 && !initedRef.current) {
      initedRef.current = true;
      setItems(deal(dims.w, dims.h));
    }
  }, [dims]);

  const nudge = () => {
    wobble.setValue(0);
    Animated.sequence([
      Animated.timing(wobble, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(wobble, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(wobble, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]).start();
  };

  const near = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) < r;

  const pan = useStagePan(
    (x, y) => {
      const p = phaseRef.current;
      const R = refs.current;
      if (busyRef.current) return;

      /* ---------- pick something up ---------- */
      if (!dragRef.current) {
        if (p === "sort") {
          const hit = [...itemsRef.current].reverse().find((it) => !it.sorted && near(x, y, it.x, it.y, s(58)));
          if (hit) {
            dragRef.current = { kind: "item", key: hit.key, x, y };
            setDrag({ kind: "item", key: hit.key, x, y });
            fx("pop");
          }
          return;
        }
        if (p === "load") {
          if (!loaded.whites && near(x, y, R.bWhites.x + R.bWhites.size / 2, R.bWhites.y + R.bWhites.size / 2, s(76))) {
            dragRef.current = { kind: "basket", key: "whites", x, y };
            setDrag({ kind: "basket", key: "whites", x, y });
            fx("pop");
          } else if (!loaded.colours && near(x, y, R.bColours.x + R.bColours.size / 2, R.bColours.y + R.bColours.size / 2, s(76))) {
            dragRef.current = { kind: "basket", key: "colours", x, y };
            setDrag({ kind: "basket", key: "colours", x, y });
            fx("pop");
          }
          return;
        }
        if (p === "away") {
          const it = itemsRef.current[foldIdx];
          if (!it) return;
          if (it.kind === "hang") {
            /* the dress, then the hanger it is on */
            const spot = onHanger ? R.hangerSpot : R.gPos;
            if (near(x, y, spot.x, spot.y, s(84))) {
              dragRef.current = { kind: "away", key: it.key, x, y };
              setDrag({ kind: "away", key: it.key, x, y });
              fx("pop");
            }
          } else if (near(x, y, R.gPos.x, R.gPos.y, s(84))) {
            dragRef.current = { kind: "away", key: it.key, x, y };
            setDrag({ kind: "away", key: it.key, x, y });
            fx("pop");
          }
          return;
        }
        return;
      }

      /* ---------- carry it ---------- */
      dragRef.current = { ...dragRef.current, x, y };
      setDrag((d) => (d ? { ...d, x, y } : d));
    },
    () => {
      const p = phaseRef.current;
      const R = refs.current;

      const grabbed = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!grabbed) return;

      /* ---------- sorting ---------- */
      if (p === "sort" && grabbed.kind === "item") {
        const it = itemsRef.current.find((i) => i.key === grabbed.key);
        if (!it) return;
        const overWhites = near(grabbed.x, grabbed.y, R.bWhites.x + R.bWhites.size / 2, R.bWhites.y + R.bWhites.size / 2, s(86));
        const overColours = near(grabbed.x, grabbed.y, R.bColours.x + R.bColours.size / 2, R.bColours.y + R.bColours.size / 2, s(86));
        if (!overWhites && !overColours) return; // put back where it was
        const rightOne = (overWhites && it.white) || (overColours && !it.white);
        if (!rightOne) {
          fx("drop");
          nudge();
          return;
        }
        fx("sparkle");
        setBaskets((b) => ({ ...b, [overWhites ? "whites" : "colours"]: b[overWhites ? "whites" : "colours"] + 1 }));
        setItems((list) => {
          const next = list.map((i) => (i.key === it.key ? { ...i, sorted: true } : i));
          if (next.every((i) => i.sorted)) setTimeout(() => setPhase("load"), 400);
          return next;
        });
        return;
      }

      /* ---------- loading the machine ---------- */
      if (p === "load" && grabbed.kind === "basket") {
        const overWasher = near(
          grabbed.x,
          grabbed.y,
          R.washer.x + R.washer.size / 2,
          R.washer.y + R.washer.size * 0.62,
          s(96)
        );
        if (!overWasher) return;
        fx("drop");
        setLoaded((l) => {
          const next = { ...l, [grabbed.key]: true };
          if (next.whites && next.colours) {
            busyRef.current = true;
            setTimeout(() => {
              setPhase("wash");
              fx("washer");
              fx("sparkle");
              setTimeout(() => {
                busyRef.current = false;
                setFoldIdx(0);
                setFoldStep(0);
                // The first garment out of the wash may be the dress, which
                // has no folds and goes straight to the hanger. Sending it
                // to "fold" left the round with no arrow and no way out.
                const firstItem = itemsRef.current[0];
                setPhase(firstItem && firstItem.folds.length === 0 ? "away" : "fold");
              }, 2600);
            }, 500);
          }
          return next;
        });
        return;
      }

      /* ---------- putting away ---------- */
      if (p === "away" && grabbed.kind === "away") {
        const it = itemsRef.current[foldIdx];
        if (!it) return;
        if (it.kind === "fold") {
          const overDrawer = near(grabbed.x, grabbed.y, R.dresser.x + R.dresser.size / 2, R.dresser.y + R.dresser.size * 0.42, s(96));
          if (!overDrawer) return;
          fx("complete");
          setDrawer((v) => [...v, it.color]);
          nextItem();
        } else {
          if (!onHanger) {
            const overHanger = near(grabbed.x, grabbed.y, R.hangerSpot.x, R.hangerSpot.y, s(88));
            if (!overHanger) return;
            fx("pop");
            setOnHanger(true);
          } else {
            const overRack = near(grabbed.x, grabbed.y, R.rackPos.x + R.rackPos.size / 2, R.rackPos.y + R.rackPos.size * 0.3, s(80));
            if (!overRack) return;
            fx("complete");
            setRack((v) => [...v, it.color]);
            setOnHanger(false);
            nextItem();
          }
        }
      }
    }
  );

  /* fold gestures need direction, so they are handled with their own
     lightweight responder on top of the stage */
  const foldPan = useStagePan(
    (x, y) => {
      if (!gestureRef.current) gestureRef.current = { x, y, lx: x, ly: y };
      else gestureRef.current = { ...gestureRef.current, lx: x, ly: y };
    },
    () => {
      const g = gestureRef.current;
      gestureRef.current = null;
      if (!g || busyRef.current) return;
      const it = itemsRef.current[foldIdx];
      if (!it) return;
      const want = it.folds[foldStep];
      if (!want) return;
      const dx = g.lx - g.x;
      const dy = g.ly - g.y;
      if (Math.hypot(dx, dy) < s(34)) return; // a tap is not a fold
      const ok =
        (want === "right" && dx > Math.abs(dy)) ||
        (want === "left" && -dx > Math.abs(dy)) ||
        (want === "up" && -dy > Math.abs(dx)) ||
        (want === "down" && dy > Math.abs(dx));
      if (!ok) {
        nudge();
        return;
      }
      LayoutAnimation.configureNext(LayoutAnimation.create(280, "easeInEaseOut", "scaleXY"));
      fx("pop");
      const done = foldStep + 1 >= it.folds.length;
      setFoldStep(foldStep + 1);
      if (done) setTimeout(() => setPhase("away"), 320);
    }
  );

  const nextItem = () => {
    busyRef.current = true;
    setTimeout(() => {
      const nextIdx = foldIdx + 1;
      if (nextIdx >= itemsRef.current.length) {
        onDone("fold");
        setPhase("cheer");
        setTimeout(() => {
          setItems(deal(dimsRef.current.w, dimsRef.current.h));
          setBaskets({ whites: 0, colours: 0 });
          setLoaded({ whites: false, colours: false });
          setDrawer([]);
          setRack([]);
          setFoldIdx(0);
          setFoldStep(0);
          setPhase("sort");
          busyRef.current = false;
        }, 1700);
      } else {
        setFoldIdx(nextIdx);
        setFoldStep(0);
        if (itemsRef.current[nextIdx].folds.length === 0) setPhase("away");
        else setPhase("fold");
        busyRef.current = false;
      }
    }, 420);
  };

  /* ---------- prompt ---------- */
  const current = curItem;
  let hint = "";
  if (phase === "sort") {
    const left = items.filter((i) => !i.sorted).length;
    hint = `Sort the washing · ${left} to go`;
  } else if (phase === "load") hint = "Now carry the baskets to the machine";
  else if (phase === "wash") hint = "Washing…";
  else if (phase === "fold" && current) hint = `${FOLD_WORDS[current.folds[foldStep]] || "Fold it"}, follow the arrow`;
  else if (phase === "away" && current)
    hint = current.kind === "hang"
      ? onHanger
        ? "Hang the dress on the rail"
        : "Put the dress on the hanger"
      : "Put it away in the drawer";
  else if (phase === "cheer") hint = "All washed, folded and away!";

  const wob = wobble.interpolate({ inputRange: [-1, 1], outputRange: ["-5deg", "5deg"] });

  /* ---------- garment rendering ---------- */
  const garmentBox = (it, foldedSteps) => {
    let w = s(it.w);
    let h = s(it.h);
    it.folds.slice(0, foldedSteps).forEach((f) => {
      if (f === "right" || f === "left") w = w / 2;
      else h = h / 2;
    });
    return { w, h };
  };

  const Garment = ({ it, w, h, showTrim = true }) => (
    <View
      style={{
        width: w,
        height: h,
        backgroundColor: it.color,
        borderRadius: s(14),
        borderWidth: showTrim ? 3 : 0,
        borderColor: it.trim,
        overflow: "hidden",
        justifyContent: "center",
      }}
    >
      {it.id === "towel" && (
        <>
          <View style={{ height: s(9), backgroundColor: it.trim, opacity: 0.55, marginBottom: s(6) }} />
          <View style={{ height: s(9), backgroundColor: it.trim, opacity: 0.55 }} />
        </>
      )}
      {it.id === "socks" && (
        <View style={{ flexDirection: "row", justifyContent: "space-evenly" }}>
          <View style={{ width: s(10), height: s(34), borderRadius: s(5), backgroundColor: it.trim, opacity: 0.5 }} />
          <View style={{ width: s(10), height: s(34), borderRadius: s(5), backgroundColor: it.trim, opacity: 0.5 }} />
        </View>
      )}
      {it.id === "tee" && (
        <View style={{ alignSelf: "center", width: s(40), height: s(12), borderRadius: s(8), backgroundColor: it.trim, opacity: 0.6, position: "absolute", top: s(6) }} />
      )}
      {it.id === "dress" && (
        <View style={{ alignSelf: "center", width: s(44), height: s(14), borderBottomLeftRadius: s(18), borderBottomRightRadius: s(18), backgroundColor: it.trim, opacity: 0.6, position: "absolute", top: 0 }} />
      )}
      {it.id === "washcloth" && (
        <View style={{ alignSelf: "center", width: "62%", height: "58%", borderRadius: s(8), borderWidth: 2, borderColor: it.trim, opacity: 0.55 }} />
      )}
      {it.id === "trousers" && (
        <View style={{ alignSelf: "center", width: s(4), height: "52%", borderRadius: s(2), backgroundColor: it.trim, opacity: 0.55, position: "absolute", bottom: s(6) }} />
      )}
    </View>
  );

  return (
    <View
      style={{ flex: 1, backgroundColor: T.bg }}
      onLayout={(e) => setDims({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...(phase === "fold" ? foldPan.panHandlers : pan.panHandlers)}
    >
      {inLaundry ? (
        <RoomScene
          w={dims.w}
          h={dims.h}
          floorY={laundryFloor}
          wall={T.pink}
          window={{ x: dims.w * 0.08, y: dims.h * 0.08, w: dims.w * 0.3, h: dims.h * 0.16, curtain: T.blue }}
        />
      ) : (
        <RoomScene w={dims.w} h={dims.h} floorY={foldFloor} wall={T.blue} rug={{ cx: dims.w * 0.5, cy: dims.h * 0.86, rx: dims.w * 0.42, ry: s(52), color: T.yellow }} />
      )}

      {/* ================= LAUNDRY ROOM ================= */}
      {inLaundry && (
        <>
          <View pointerEvents="none" style={[styles.at, { left: washer.x, top: washer.y }]}>
            <Washer
              size={washer.size}
              open={phase !== "wash"}
              spinning={phase === "wash"}
              load={loaded.whites || loaded.colours ? 1 : 0}
            />
          </View>

          {["whites", "colours"].map((b) => {
            const pos = b === "whites" ? bWhites : bColours;
            if (loaded[b]) return null;
            const isDragging = drag && drag.kind === "basket" && drag.key === b;
            const left = isDragging ? drag.x - pos.size / 2 : pos.x;
            const top = isDragging ? drag.y - pos.size / 2 : pos.y;
            return (
              <View key={b} pointerEvents="none" style={[styles.at, { left, top, alignItems: "center" }]}>
                <Basket size={pos.size} />
                <View style={[styles.tag, { backgroundColor: b === "whites" ? "#FFFFFF" : "#C490D1" }]}>
                  <Text style={styles.tagText}>{b === "whites" ? "whites" : "colours"}</Text>
                </View>
                {baskets[b] > 0 && (
                  <View style={[styles.count, { top: pos.size * 0.24 }]}>
                    <Text style={styles.countText}>{baskets[b]}</Text>
                  </View>
                )}
              </View>
            );
          })}

          {/* the pile still to sort */}
          {phase === "sort" &&
            items.map((it) => {
              if (it.sorted) return null;
              const isDragging = drag && drag.kind === "item" && drag.key === it.key;
              const box = garmentBox(it, 0);
              const left = (isDragging ? drag.x : it.x) - box.w / 2;
              const top = (isDragging ? drag.y : it.y) - box.h / 2;
              return (
                <Animated.View
                  key={it.key}
                  pointerEvents="none"
                  style={[
                    styles.at,
                    { left, top, transform: [{ rotate: isDragging ? "0deg" : `${it.rot}deg` }, { scale: isDragging ? 1.08 : 1 }] },
                  ]}
                >
                  <Garment it={it} w={box.w} h={box.h} />
                </Animated.View>
              );
            })}
        </>
      )}

      {/* ================= FOLDING ROOM ================= */}
      {!inLaundry && phase !== "cheer" && (
        <>
          <View pointerEvents="none" style={[styles.at, { left: dresser.x, top: dresser.y }]}>
            <Dresser size={dresser.size} open={drawerOpen} />
          </View>
          <View pointerEvents="none" style={[styles.at, { left: rackPos.x, top: rackPos.y }]}>
            <ClothesRack size={rackPos.size} />
          </View>
          {/* things already hung up */}
          {rack.map((c, i) => (
            <View key={i} pointerEvents="none" style={[styles.at, { left: rackPos.x + s(14) + i * s(30), top: rackPos.y + s(6) }]}>
              <Hanger size={s(58)} garment={c} trim={T.ink} />
            </View>
          ))}
          {/* things already in the drawer */}
          {drawer.map((c, i) => (
            <View
              key={i}
              pointerEvents="none"
              style={[styles.at, { left: dresser.x + dresser.size * 0.5 - s(24) + i * s(5), top: dresser.y + dresser.size * 0.13 - s(12) - i * s(10), width: s(48), height: s(11), borderRadius: s(5), backgroundColor: c, borderWidth: 2, borderColor: T.ink }]}
            />
          ))}

          {/* folding table */}
          <View pointerEvents="none" style={[styles.at, { left: table.x, top: table.y, width: table.w, height: table.h, borderRadius: s(9), backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: T.ink }]} />
          <View pointerEvents="none" style={[styles.at, { left: table.x + s(16), top: table.y + table.h, width: s(12), height: s(50), borderRadius: s(6), backgroundColor: T.woodDeep }]} />
          <View pointerEvents="none" style={[styles.at, { left: table.x + table.w - s(28), top: table.y + table.h, width: s(12), height: s(50), borderRadius: s(6), backgroundColor: T.woodDeep }]} />

          {/* the empty hanger waiting, when a dress is up */}
          {current && current.kind === "hang" && phase === "away" && !onHanger && (
            <View pointerEvents="none" style={[styles.at, { left: hangerSpot.x - s(34), top: hangerSpot.y - s(34) }]}>
              <Hanger size={s(68)} />
            </View>
          )}

          {/* the garment being worked on */}
          {current && (phase === "fold" || phase === "away") && (() => {
            const box = curBox;
            const dragging = drag && drag.kind === "away";
            const hung = current.kind === "hang" && onHanger;
            const cx = dragging ? drag.x : hung ? hangerSpot.x : gPos.x;
            const cy = dragging ? drag.y : hung ? hangerSpot.y : gPos.y;
            if (hung) {
              return (
                <View pointerEvents="none" style={[styles.at, { left: cx - s(44), top: cy - s(44) }]}>
                  <Hanger size={s(88)} garment={current.color} trim={current.trim} />
                </View>
              );
            }
            return (
              <Animated.View
                pointerEvents="none"
                style={[styles.at, { left: cx - box.w / 2, top: cy - box.h / 2, transform: [{ rotate: wob }, { scale: dragging ? 1.06 : 1 }] }]}
              >
                <Garment it={current} w={box.w} h={box.h} />
                {/* fold creases build up as it gets smaller */}
                {foldStep > 0 && (
                  <View style={{ position: "absolute", left: s(6), right: s(6), top: s(5), height: 2.5, borderRadius: 2, backgroundColor: "rgba(20,20,20,0.22)" }} />
                )}
              </Animated.View>
            );
          })()}

          {/* the arrow that says which way to drag */}
          {phase === "fold" && current && current.folds[foldStep] && (
            <View pointerEvents="none" style={[styles.at, { left: gPos.x - s(56), top: gPos.y - s(56) }]}>
              <FoldArrow size={s(112)} dir={current.folds[foldStep]} />
            </View>
          )}
        </>
      )}

      {/* ================= CHEER ================= */}
      {phase === "cheer" && (
        <View pointerEvents="none" style={styles.cheer}>
          <Text style={styles.cheerText}>🧺</Text>
        </View>
      )}

      <Prompt>{hint}</Prompt>
      <BackButton onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  at: { position: "absolute" },
  tag: {
    marginTop: -s(10),
    paddingHorizontal: s(10),
    paddingVertical: s(3),
    borderRadius: 999,
    borderWidth: 2,
    borderColor: T.ink,
  },
  tagText: { fontSize: s(12), fontFamily: F.bodyBold, color: T.ink },
  count: {
    position: "absolute",
    alignSelf: "center",
    backgroundColor: T.accent,
    minWidth: s(26),
    paddingHorizontal: s(6),
    paddingVertical: s(1),
    borderRadius: 999,
    alignItems: "center",
    borderWidth: 2,
    borderColor: T.ink,
  },
  countText: { color: "#FFFFFF", fontFamily: F.bodyBold, fontSize: s(13) },
  cheer: { position: "absolute", left: 0, right: 0, top: "42%", alignItems: "center" },
  cheerText: { fontSize: s(92) },
});
