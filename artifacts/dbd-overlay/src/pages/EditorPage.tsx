import { useEffect, useMemo, useRef, useState } from "react";
import {
  useOverlayStore,
  getOrCreateToken,
  buildEditorUrl,
  buildOverlayUrl,
  buildScoreUrl,
} from "../store";
import Overlay from "../components/Overlay";
import MatchOverlay from "../components/MatchOverlay";
import SearchablePicker, { type PickerOption } from "../components/SearchablePicker";
import { DEFAULT_STATE, SCORE_TYPES, type ScoreType, type Team, type MatchState } from "../types";
import { ICONS } from "../icons";
import { KILLERS, MAPS } from "../data/dbd";

const PALETTE = [
  "#c8102e", "#3b82f6", "#10b981", "#f59e0b",
  "#a855f7", "#ec4899", "#06b6d4", "#facc15",
  "#ef4444", "#22c55e",
];

function uid() {
  return "t" + Math.random().toString(36).slice(2, 9);
}

function buildMatchOverlayUrl(token: string) {
  return buildOverlayUrl(token).replace(/\/overlay(\?|$)/, "/match$1");
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>{label}</div>
      <div style={{ display: "flex", gap: 6 }}>
        <input className="input" readOnly value={value} onFocus={(e) => e.currentTarget.select()} style={{ fontSize: 12, fontFamily: "var(--font-mono, monospace)" }} />
        <button
          className="btn btn-sm"
          onClick={async () => {
            try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* ignore */ }
          }}
        >
          {copied ? "✓" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function LinkRow({ label, url, hint }: { label: string; url: string; hint?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4, fontWeight: 600, letterSpacing: ".05em" }}>{label}</div>
      <div style={{ display: "flex", gap: 6 }}>
        <input className="input" readOnly value={url} onFocus={(e) => e.currentTarget.select()} style={{ fontSize: 12 }} />
        <button
          className="btn btn-accent btn-sm"
          onClick={async () => {
            try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
          }}
        >{copied ? "Copied!" : "Copy"}</button>
        <a className="btn btn-sm" href={url} target="_blank" rel="noreferrer">Open</a>
      </div>
      {hint && <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 6 }}>{hint}</div>}
    </div>
  );
}

export default function EditorPage() {
  // Ensure URL contains key (so this becomes a private link)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.get("key")) {
      const tok = getOrCreateToken();
      url.searchParams.set("key", tok);
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  const token = getOrCreateToken();
  const { state, setState, loaded } = useOverlayStore(token, { pollMs: 1500 });

  const [editorUrl, setEditorUrl] = useState("");
  const [overlayUrl, setOverlayUrl] = useState("");
  const [matchUrl, setMatchUrl] = useState("");
  const [streamdeckTeamId, setStreamdeckTeamId] = useState<string>("");

  const previewRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    setEditorUrl(buildEditorUrl(token));
    setOverlayUrl(buildOverlayUrl(token));
    setMatchUrl(buildMatchOverlayUrl(token));
  }, [token]);

  useEffect(() => {
    if (!streamdeckTeamId && state.teams[0]) setStreamdeckTeamId(state.teams[0].id);
  }, [state.teams, streamdeckTeamId]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const updateTeam = (id: string, patch: Partial<Team>) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const adjustScore = (id: string, type: ScoreType, delta: number) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) =>
        t.id === id ? { ...t, scores: { ...t.scores, [type]: Math.max(0, t.scores[type] + delta) } } : t,
      ),
    }));
  };

  const setScore = (id: string, type: ScoreType, value: number) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) =>
        t.id === id ? { ...t, scores: { ...t.scores, [type]: Math.max(0, value) } } : t,
      ),
    }));
  };

  const addTeam = () => {
    if (state.teams.length >= 8) return;
    setState((prev) => ({
      ...prev,
      teams: [
        ...prev.teams,
        {
          id: uid(),
          name: `Team ${String.fromCharCode(65 + prev.teams.length)}`,
          color: PALETTE[prev.teams.length % PALETTE.length],
          scores: { hooks: 0, generators: 0, exitGates: 0 },
        },
      ],
    }));
  };

  const removeTeam = (id: string) => {
    setState((prev) => ({ ...prev, teams: prev.teams.filter((t) => t.id !== id) }));
  };

  const resetScores = () => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => ({ ...t, scores: { hooks: 0, generators: 0, exitGates: 0 } })),
    }));
  };

  const resetAll = () => {
    if (confirm("Reset everything to defaults? Your private link will stay the same.")) {
      setState({ ...DEFAULT_STATE });
    }
  };

  const newPrivateLink = () => {
    if (!confirm("Generate a brand new private link? The old link will keep working but anyone who has it can still control the overlay.")) return;
    try { localStorage.removeItem("dbd-overlay-token-v1"); } catch { /* ignore */ }
    const url = new URL(window.location.href);
    url.searchParams.delete("key");
    window.location.href = url.toString();
  };

  const selectedTeam = state.teams.find((t) => t.id === streamdeckTeamId) ?? state.teams[0];

  // Match controls
  const m: MatchState = state.match;
  const updateMatch = (patch: Partial<MatchState>) => {
    setState((prev) => ({ ...prev, match: { ...prev.match, ...patch } }));
  };
  const killerOptions: PickerOption[] = useMemo(
    () => KILLERS.map((k) => ({ id: k.id, label: k.name, imageUrl: k.imageUrl })),
    [],
  );
  const mapOptions: PickerOption[] = useMemo(
    () => MAPS.map((mp) => ({ id: mp.id, label: mp.name, sublabel: mp.realm, imageUrl: mp.imageUrl })),
    [],
  );

  return (
    <div style={{ minHeight: "100vh", padding: "24px 28px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 28, margin: 0, letterSpacing: ".1em" }}>
            DBD STREAMER'S CUP
          </h1>
          <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            Control panel · 1920×1080 OBS overlay {loaded ? "" : "· connecting…"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn" onClick={resetScores}>Reset Scores</button>
          <button className="btn" onClick={resetAll}>Reset All</button>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 24 }}>
        {/* ============ Left column: previews + links ============ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontWeight: 600 }}>Scoreboard Preview</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>1920 × 1080 — OBS source #1</div>
            </div>
            <div className="preview-frame" ref={previewRef}>
              <div className="preview-scale" style={{ transform: `scale(${scale})`, width: 1920, height: 1080 }}>
                <Overlay state={state} />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontWeight: 600 }}>Match Loading Preview</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                1920 × 1080 — OBS source #2 · {m.visible ? "VISIBLE" : "HIDDEN"}
              </div>
            </div>
            <div className="preview-frame">
              <div className="preview-scale" style={{ transform: `scale(${scale})`, width: 1920, height: 1080 }}>
                {m.visible ? (
                  <div className="stage" style={{ background: "transparent" }}>
                    <MatchOverlay state={state} />
                  </div>
                ) : (
                  <div style={{
                    position: "absolute", inset: 0, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    color: "rgba(255,255,255,.35)", fontSize: 64,
                    fontFamily: "var(--font-display)", letterSpacing: ".25em",
                  }}>
                    HIDDEN
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Your Private Links</div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 14 }}>
              Each URL includes your private key. Anyone with these links can view or change the overlay — keep them to yourself. In OBS, add a <strong>Browser Source</strong> at <strong>1920 × 1080</strong>.
            </div>

            <LinkRow label="EDITOR (this page — bookmark it)" url={editorUrl} />
            <LinkRow label="SCOREBOARD — OBS browser source #1" url={overlayUrl} hint="Always-on top bar with team names and scores." />
            <LinkRow label="MATCH LOADING — OBS browser source #2" url={matchUrl} hint="Killer & map reveal. Toggle Show / Hide below to control it on stream." />

            <div style={{ marginTop: 6 }}>
              <button className="btn btn-sm" onClick={newPrivateLink}>Generate new private link</button>
            </div>
          </div>

          {/* Streamdeck helper */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Stream Deck / OBS Hotkey URLs</div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 12 }}>
              In Stream Deck, use an <strong>“Open Website”</strong> button (or the <em>HTTP Request</em> plugin) and paste any of the URLs below. Each press adds (or removes) one point in the chosen category for the selected team.
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: "var(--muted)" }}>Team:</label>
              <select
                className="input"
                style={{ width: 220 }}
                value={selectedTeam?.id ?? ""}
                onChange={(e) => setStreamdeckTeamId(e.target.value)}
              >
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            {selectedTeam && (
              <div style={{ display: "grid", gap: 8 }}>
                {SCORE_TYPES.map((s) => (
                  <div key={s.key} style={{ borderTop: "1px solid var(--border)", paddingTop: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <img src={ICONS[s.key]} alt="" style={{ width: 22, height: 22 }} />
                      <strong>{s.label}</strong>
                    </div>
                    <CopyField label={`+1 ${s.label}`} value={buildScoreUrl(token, selectedTeam.id, s.key, 1)} />
                    <CopyField label={`−1 ${s.label}`} value={buildScoreUrl(token, selectedTeam.id, s.key, -1)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ============ Right column: editors ============ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 12 }}>Title</div>
            <div style={{ display: "grid", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Main Title</label>
                <input className="input" value={state.title} onChange={(e) => setState({ ...state, title: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Subtitle</label>
                <input className="input" value={state.subtitle} onChange={(e) => setState({ ...state, subtitle: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontWeight: 600 }}>Teams ({state.teams.length})</div>
              <button className="btn btn-sm" onClick={addTeam} disabled={state.teams.length >= 8}>+ Add Team</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {state.teams.map((team) => (
                <div key={team.id} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 12, background: "var(--panel-2)" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                    <div style={{ width: 18, height: 18, borderRadius: 4, background: team.color, boxShadow: `0 0 8px ${team.color}` }} />
                    <input className="input" value={team.name} onChange={(e) => updateTeam(team.id, { name: e.target.value })} style={{ flex: 1 }} />
                    <button className="btn btn-sm btn-ghost" onClick={() => removeTeam(team.id)} title="Remove team" style={{ color: "#ef4444" }}>✕</button>
                  </div>

                  <div style={{ display: "grid", gap: 6 }}>
                    {SCORE_TYPES.map((s) => (
                      <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img src={ICONS[s.key]} alt={s.label} style={{ width: 24, height: 24 }} />
                        <span style={{ fontSize: 13, color: "var(--muted)", width: 90 }}>{s.label}</span>
                        <button className="btn btn-sm" onClick={() => adjustScore(team.id, s.key, -1)}>−1</button>
                        <input
                          type="number"
                          className="input"
                          style={{ width: 70, textAlign: "center" }}
                          value={team.scores[s.key]}
                          onChange={(e) => setScore(team.id, s.key, Math.max(0, Number(e.target.value) || 0))}
                        />
                        <button className="btn btn-sm" onClick={() => adjustScore(team.id, s.key, 1)}>+1</button>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
                    {PALETTE.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateTeam(team.id, { color: c })}
                        title={c}
                        style={{
                          width: 22, height: 22, borderRadius: 4,
                          background: c,
                          border: team.color === c ? "2px solid #fff" : "1px solid var(--border)",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ============ Match Loading controls ============ */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <div style={{ fontWeight: 600 }}>Match Loading Overlay</div>
              <button
                className={"btn btn-sm " + (m.visible ? "btn-accent" : "")}
                onClick={() => updateMatch({ visible: !m.visible })}
              >
                {m.visible ? "● Visible — click to hide" : "○ Hidden — click to show"}
              </button>
            </div>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 14 }}>
              Photos for killers & maps come from <code>src/data/photos.ts</code> — edit that file to set image URLs once and they're remembered.
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Killer</label>
              <SearchablePicker
                options={killerOptions}
                value={m.killerId}
                onChange={(id) => updateMatch({ killerId: id })}
                placeholder="Search killers…"
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Map</label>
              <SearchablePicker
                options={mapOptions}
                value={m.mapId}
                onChange={(id) => updateMatch({ mapId: id })}
                placeholder="Search maps…"
              />
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Loading bar text (rotates every 5–10s)</div>
            {[0, 1, 2].map((i) => {
              const current = Array.isArray(m.loadingTexts) ? m.loadingTexts : [];
              return (
                <div key={i} style={{ marginBottom: 8 }}>
                  <input
                    className="input"
                    value={current[i] ?? ""}
                    onChange={(e) => {
                      const next: [string, string, string] = [
                        current[0] ?? "",
                        current[1] ?? "",
                        current[2] ?? "",
                      ];
                      next[i] = e.target.value;
                      updateMatch({ loadingTexts: next });
                    }}
                    placeholder={i === 0 ? "Loading match…" : i === 1 ? "Get ready…" : "Match starting soon"}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
