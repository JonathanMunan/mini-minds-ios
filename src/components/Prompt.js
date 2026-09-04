import React from "react";
import { MPrompt } from "../minimal";

/* The instruction used to be a white sticker with a 2px ink outline and
   a hard offset shadow: the loudest object on most screens, competing
   with the thing a child is meant to touch. It is a plain caption now.
   Kept as its own module so every game keeps its existing import. */
export function Prompt({ children, tone }) {
  return <MPrompt tone={tone}>{children}</MPrompt>;
}
