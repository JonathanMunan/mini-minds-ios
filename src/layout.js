import { Dimensions, PixelRatio } from "react-native";

/* ------------------------------------------------------------------
   Responsive sizing.

   The games are laid out for a phone; on an iPad everything would sit
   marooned in the middle of a huge screen. `SCALE` gently enlarges the
   fixed-size props (shoes, coats, towels, faces) so the artwork keeps
   filling a comfortable share of the screen on any device.

   Percentage-based positions don't need this — only hard pixel sizes.
------------------------------------------------------------------- */
const { width, height } = Dimensions.get("window");
const SHORT = Math.min(width, height);

export const isTablet = SHORT >= 700;

// Phones stay exactly as designed (1). Tablets scale up, capped so a
// 13" iPad doesn't get comically large.
export const SCALE = isTablet ? Math.min(1.6, SHORT / 420) : 1;

/* Scale a fixed pixel size. */
export function s(n) {
  return PixelRatio.roundToNearestPixel(n * SCALE);
}

/* Scale a font size a little more conservatively than layout. */
export function fs(n) {
  return PixelRatio.roundToNearestPixel(n * (isTablet ? Math.min(1.35, SCALE) : 1));
}
