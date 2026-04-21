import hookUrl from "@assets/IconHelpLoading_hook_1776789074304.webp";
import generatorUrl from "@assets/IconHelpLoading_generators_1776789094347.webp";
// Filename has parentheses — import via known path
import exitGatesUrl from "@assets/IconHelp_exitGates_(1)_1776789097021.webp";
import type { ScoreType } from "./types";

export const ICONS: Record<ScoreType, string> = {
  hooks: hookUrl,
  generators: generatorUrl,
  exitGates: exitGatesUrl,
};
