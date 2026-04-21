import { useMemo, useRef, useEffect, useState } from "react";
import { useOverlayStore, buildOverlayUrl } from "../store";
import { KILLERS, MAPS, killerById, mapById } from "../data/dbd";
import SearchablePicker, { type PickerOption } from "../components/SearchablePicker";
import MatchOverlay from "../components/MatchOverlay";
import type { MatchState } from "../types";

const PROGRESS_PRESETS = [0, 25, 50, 75, 100];
const TEXT_PRESETS = [
  "Loading match…",
  "Get ready…",
  "Match starting soon",
  "Survivors loading in",
  "Killer loading in",
  "Match in progress",
];

function buildMatchOverlayUrl(token: string) {
  const base = buildOverlayUrl(token).replace(/\/overlay(\?|$)/, "/match$1");
  return base;
}

export default function MatchEditor({ token }: { token: string }) {
  const { state, setState } = useOverlayStore(token, { pollMs: 1500 });
  const m: MatchState = state.match;

  const previewRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [overlayUrl, setOverlayUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => { setOverlayUrl(buildMatchOverlayUrl(token)); }, [token]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const updateMatch = (patch: Partial<MatchState>) => {
    setState((prev) => ({ ...prev, match: { ...prev.match, ...patch } }));
  };

  const setKillerImage = (id: string, url: string) => {
    setState((prev) => ({
      ...prev,
      match: { ...prev.match, killerImages: { ...prev.match.killerImages, [id]: url } },
    }));
  };
  const setMapImage = (id: string, url: string) => {
    setState((prev) => ({
      ...prev,
      match: { ...prev.match, mapImages: { ...prev.match.mapImages, [id]: url } },
    }));
  };

  const killerOptions: PickerOption[] = useMemo(
    () => KILLERS.map((k) => ({ id: k.id, label: k.name, imageUrl: m.killerImages[k.id] })),
    [m.killerImages],
  );
  const mapOptions: PickerOption[] = useMemo(
    () =>
      MAPS.map((mp) => ({
        id: mp.id,
        label: mp.name,
        sublabel: mp.realm,
        imageUrl: m.mapImages[mp.id],
      })),
    [m.mapImages],
  );

  const selectedKiller = killerById(m.killerId);
  const selectedMap = mapById(m.mapId);

  const copyOverlay = async () => {
    try {
      await navigator.clipboard.writeText(overlayUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 24 }}>
      {/* Left column — preview & link */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontWeight: 600 }}>Match Loading Preview</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>1920 × 1080</div>
          </div>
          <div className="preview-frame" ref={previewRef}>
            <div className="preview-scale" style={{ transform: `scale(${scale})`, width: 1920, height: 1080 }}>
              <div className="stage">
                {m.visible ? (
                  <MatchOverlay state={state} />
                ) : (
                  <div style={{
                    position: "absolute", inset: 0, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    color: "rgba(255,255,255,.4)", fontSize: 32, fontFamily: "var(--font-display)",
                    letterSpacing: ".2em",
                  }}>
                    HIDDEN
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Match Loading OBS URL</div>
          <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 12 }}>
            Add a second <strong>Browser Source</strong> in OBS for this URL (1920×1080). Toggle visibility below to show or hide it on stream.
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input className="input" readOnly value={overlayUrl} onFocus={(e) => e.currentTarget.select()} style={{ fontSize: 12 }} />
            <button className="btn btn-accent btn-sm" onClick={copyOverlay}>{copied ? "Copied!" : "Copy"}</button>
            <a className="btn btn-sm" href={overlayUrl} target="_blank" rel="noreferrer">Open</a>
          </div>
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Show / Hide</div>
          <button
            className={"btn " + (m.visible ? "btn-accent" : "")}
            onClick={() => updateMatch({ visible: !m.visible })}
          >
            {m.visible ? "● Visible (click to hide)" : "○ Hidden (click to show)"}
          </button>
        </div>

        {/* Image library */}
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Killer Photos</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 12 }}>
            Paste an image URL for each killer (Google Images, imgur, etc.). Right-click an image online → "Copy image address". The picker preview will use it.
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {KILLERS.map((k) => (
              <div key={k.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 110, fontSize: 13 }}>{k.name}</div>
                {m.killerImages[k.id] ? (
                  <img src={m.killerImages[k.id]} alt="" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }} />
                ) : (
                  <div style={{ width: 32, height: 32, borderRadius: 4, background: "var(--panel-2)", border: "1px dashed var(--border)" }} />
                )}
                <input
                  className="input"
                  placeholder="https://…"
                  value={m.killerImages[k.id] ?? ""}
                  onChange={(e) => setKillerImage(k.id, e.target.value)}
                  style={{ flex: 1, fontSize: 12 }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Map Photos</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 12 }}>
            Paste an image URL for each map. Used as the picker preview and as a background for the loading overlay.
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {MAPS.map((mp) => (
              <div key={mp.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 220, fontSize: 13 }}>
                  {mp.name}
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{mp.realm}</div>
                </div>
                {m.mapImages[mp.id] ? (
                  <img src={m.mapImages[mp.id]} alt="" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }} />
                ) : (
                  <div style={{ width: 32, height: 32, borderRadius: 4, background: "var(--panel-2)", border: "1px dashed var(--border)" }} />
                )}
                <input
                  className="input"
                  placeholder="https://…"
                  value={m.mapImages[mp.id] ?? ""}
                  onChange={(e) => setMapImage(mp.id, e.target.value)}
                  style={{ flex: 1, fontSize: 12 }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right column — controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Killer</div>
          <SearchablePicker
            options={killerOptions}
            value={m.killerId}
            onChange={(id) => updateMatch({ killerId: id })}
            placeholder="Search killers…"
          />
          {selectedKiller && !m.killerImages[selectedKiller.id] && (
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
              Tip: add a photo for <strong>{selectedKiller.name}</strong> in the "Killer Photos" card on the left.
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Map</div>
          <SearchablePicker
            options={mapOptions}
            value={m.mapId}
            onChange={(id) => updateMatch({ mapId: id })}
            placeholder="Search maps…"
          />
          {selectedMap && !m.mapImages[selectedMap.id] && (
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
              Tip: add a photo for <strong>{selectedMap.name}</strong> in the "Map Photos" card on the left.
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Loading Bar</div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>
              Text in the bar
            </label>
            <input
              className="input"
              value={m.loadingText}
              onChange={(e) => updateMatch({ loadingText: e.target.value })}
              placeholder="Loading match…"
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {TEXT_PRESETS.map((t) => (
                <button key={t} className="btn btn-sm" onClick={() => updateMatch({ loadingText: t })}>{t}</button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>
              Progress: <strong>{m.loadingProgress}%</strong>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={m.loadingProgress}
              onChange={(e) => updateMatch({ loadingProgress: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              {PROGRESS_PRESETS.map((p) => (
                <button key={p} className="btn btn-sm" onClick={() => updateMatch({ loadingProgress: p })}>{p}%</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
