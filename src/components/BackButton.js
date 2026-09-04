import React from "react";
import { MBack } from "../minimal";

/* A thin chevron rather than an outlined white circle. Parents find it,
   children ignore it, and it no longer looks like part of the game. */
export function BackButton({ onPress }) {
  return <MBack onPress={onPress} />;
}
