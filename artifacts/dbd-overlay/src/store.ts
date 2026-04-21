import { useEffect, useState, useCallback } from "react";
import { DEFAULT_STATE, type OverlayState } from "./types";

const STORAGE_KEY = "dbd-overlay-state-v1";

function loadState(): OverlayState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.teams)) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: OverlayState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function useOverlayState() {
  const [state, setStateRaw] = useState<OverlayState>(() => loadState());

  // Listen for changes from other tabs/windows (editor -> overlay)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as OverlayState;
        setStateRaw(parsed);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setState = useCallback(
    (updater: OverlayState | ((prev: OverlayState) => OverlayState)) => {
      setStateRaw((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: OverlayState) => OverlayState)(prev)
            : updater;
        saveState(next);
        return next;
      });
    },
    [],
  );

  return [state, setState] as const;
}
