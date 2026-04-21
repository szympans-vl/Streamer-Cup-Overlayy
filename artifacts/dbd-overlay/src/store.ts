import { useEffect, useRef, useState, useCallback } from "react";
import { DEFAULT_STATE, type OverlayState, type ScoreType } from "./types";

const TOKEN_KEY = "dbd-overlay-token-v1";
const BASE = import.meta.env.BASE_URL; // e.g. "/"

function apiBase() {
  // The API server is mounted at /api regardless of the frontend BASE_URL
  return "/api";
}

export function getOrCreateToken(): string {
  // Read from URL first (?key=...)
  const url = new URL(window.location.href);
  let token = url.searchParams.get("key");
  if (token) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
    return token;
  }
  try {
    token = localStorage.getItem(TOKEN_KEY);
  } catch { /* ignore */ }
  if (token) return token;
  // Generate one
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  token = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
  return token;
}

export function buildEditorUrl(token: string) {
  return window.location.origin + BASE + `?key=${token}`;
}
export function buildOverlayUrl(token: string) {
  return window.location.origin + BASE + `overlay?key=${token}`;
}
export function buildScoreUrl(token: string, team: string, type: ScoreType, delta: number) {
  return (
    window.location.origin +
    `/api/overlay/${token}/score?team=${encodeURIComponent(team)}&type=${type}&delta=${delta}`
  );
}

async function fetchState(token: string): Promise<OverlayState> {
  const res = await fetch(`${apiBase()}/overlay/${token}`, { cache: "no-store" });
  if (!res.ok) throw new Error("fetch failed");
  return (await res.json()) as OverlayState;
}

async function putState(token: string, state: OverlayState): Promise<OverlayState> {
  const res = await fetch(`${apiBase()}/overlay/${token}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error("save failed");
  return (await res.json()) as OverlayState;
}

type StoreOptions = {
  pollMs?: number;
  /** When true, never PUT — only read (for the OBS overlay page) */
  readOnly?: boolean;
};

export function useOverlayStore(token: string, opts: StoreOptions = {}) {
  const { pollMs = 1000, readOnly = false } = opts;
  const [state, setState] = useState<OverlayState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastUpdatedAtRef = useRef<number>(0);
  const pendingSaveRef = useRef<OverlayState | null>(null);
  const savingRef = useRef(false);
  const localEditUntilRef = useRef<number>(0);

  // Initial fetch + polling
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tick = async () => {
      try {
        const next = await fetchState(token);
        if (cancelled) return;
        setError(null);
        // Don't clobber an in-flight local edit
        if (Date.now() < localEditUntilRef.current) return;
        const incomingTs = next.updatedAt ?? 0;
        if (incomingTs >= lastUpdatedAtRef.current) {
          lastUpdatedAtRef.current = incomingTs;
          setState(next);
        }
        setLoaded(true);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) timer = setTimeout(tick, pollMs);
      }
    };
    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [token, pollMs]);

  // Debounced save
  const flushSave = useCallback(async () => {
    if (readOnly) return;
    if (savingRef.current) return;
    const toSave = pendingSaveRef.current;
    if (!toSave) return;
    pendingSaveRef.current = null;
    savingRef.current = true;
    try {
      const saved = await putState(token, toSave);
      lastUpdatedAtRef.current = saved.updatedAt ?? Date.now();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      savingRef.current = false;
      if (pendingSaveRef.current) {
        // Another change came in while saving — flush again
        setTimeout(flushSave, 50);
      }
    }
  }, [token, readOnly]);

  const update = useCallback(
    (updater: OverlayState | ((prev: OverlayState) => OverlayState)) => {
      setState((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: OverlayState) => OverlayState)(prev)
            : updater;
        // Lock out polling overwrites for a moment
        localEditUntilRef.current = Date.now() + 1500;
        if (!readOnly) {
          pendingSaveRef.current = { ...next, updatedAt: Date.now() };
          // Debounce a touch
          setTimeout(flushSave, 150);
        }
        return next;
      });
    },
    [flushSave, readOnly],
  );

  return { state, setState: update, loaded, error };
}
