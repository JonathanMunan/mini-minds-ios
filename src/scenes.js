/* ------------------------------------------------------------------
   MINI MINDS: scenes

   These used to draw rooms: plank floors, coloured walls, bunting,
   wardrobes, rugs, drifting clouds. Every game sat inside one, and the
   result was that the toy a child is meant to touch had to compete
   with a whole illustrated set behind it.

   In the minimal language there is no scene at all: sand, and the one
   object the game is about. The three exports are kept, and now render
   nothing, so that no game had to be edited to lose its room.
------------------------------------------------------------------- */

import React from "react";

/* Nothing is left. The first pass kept a faint band for the floor, but
   every game's `floorY` had been tuned to sit against a coloured wall,
   so without one the band became a beige slab across the bottom third
   of the screen: more visual weight than the room it replaced.

   Sand alone reads better, and an object that needs grounding gets a
   soft shadow of its own rather than a floor drawn behind it. The three
   exports stay so no game needs editing; they now render nothing. */
function Ground() {
  return null;
}

export function RoomScene() {
  return <Ground />;
}

export function GardenScene() {
  return <Ground />;
}

export function YardScene() {
  return <Ground />;
}
