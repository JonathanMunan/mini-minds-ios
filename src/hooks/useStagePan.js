import { useRef } from "react";
import { PanResponder } from "react-native";

/* A pan responder that reports touch position relative to the stage.
   onTouch(x, y) fires on grant + every move; onRelease() on release/terminate. */
export function useStagePan(onTouch, onRelease) {
  const cbRef = useRef(onTouch);
  cbRef.current = onTouch;
  const relRef = useRef(onRelease);
  relRef.current = onRelease;
  return useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) =>
        cbRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderMove: (e) =>
        cbRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderRelease: () => relRef.current && relRef.current(),
      onPanResponderTerminate: () => relRef.current && relRef.current(),
    })
  ).current;
}
