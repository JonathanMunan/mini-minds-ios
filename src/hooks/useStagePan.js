import { useRef } from "react";
import { PanResponder } from "react-native";

/* A pan responder that reports touch position relative to the stage.
   onTouch(x, y) fires on grant + every move; onRelease() on release/terminate.

   Two rules keep it toddler-proof:
   - it only claims a touch at its start, never on movement, so a wobbly
     tap on a child button (pillow, Back) is not stolen mid-press;
   - it follows the first finger only, so a second finger resting on the
     screen cannot make positions leap between hands. */
export function useStagePan(onTouch, onRelease) {
  const cbRef = useRef(onTouch);
  cbRef.current = onTouch;
  const relRef = useRef(onRelease);
  relRef.current = onRelease;
  const fingerRef = useRef(null);
  return useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => false,
      onPanResponderGrant: (e) => {
        fingerRef.current = e.nativeEvent.identifier ?? null;
        cbRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY);
      },
      onPanResponderMove: (e) => {
        const id = e.nativeEvent.identifier ?? null;
        if (fingerRef.current != null && id != null && id !== fingerRef.current) return;
        cbRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY);
      },
      onPanResponderRelease: () => {
        fingerRef.current = null;
        relRef.current && relRef.current();
      },
      onPanResponderTerminate: () => {
        fingerRef.current = null;
        relRef.current && relRef.current();
      },
    })
  ).current;
}
