import { useEffect, useRef, useState } from "react";
import { useOverlayState } from "../store";
import Overlay from "../components/Overlay";
import { DEFAULT_STATE, type Team } from "../types";

const PALETTE = [
  "#c8102e", "#3b82f6", "#10b981", "#f59e0b",
  "#a855f7", "#ec4899", "#06b6d4", "#facc15",
  "#ef4444", "#22c55e",
];

function uid() {
  return "t" + Math.random().toString(36).slice(2, 9);
}

export default function EditorPage() {
  const [state, setState] = useOverlayState();
  const [overlayUrl, setOverlayUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const base = window.location.origin + import.meta.env.BASE_URL;
    setOverlayUrl(base + "overlay");
  }, []);

  // Scale the 1920x1080 stage to fit the preview frame
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setScale(w / 1920);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const updateTeam = (id: string, patch: Partial<Team>) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)),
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
          points: 0,
          color: PALETTE[prev.teams.length % PALETTE.length],
        },
      ],
    }));
  };

  const removeTeam = (id: string) => {
    setState((prev) => ({ ...prev, teams: prev.teams.filter((t) => t.id !== id) }));
  };

  const adjust = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) =>
        t.id === id ? { ...t, points: Math.max(0, t.points + delta) } : t,
      ),
    }));
  };

  const resetPoints = () => {
    setState((prev) => ({ ...prev, teams: prev.teams.map((t) => ({ ...t, points: 0 })) }));
  };

  const resetAll = () => {
    if (confirm("Reset everything to defaults?")) {
      setState(DEFAULT_STATE);
    }
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(overlayUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "24px 28px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 28, margin: 0, letterSpacing: ".1em" }}>
            DBD STREAMER'S CUP
          </h1>
          <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            OBS Overlay Control Panel · 1920×1080
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn" onClick={resetPoints}>Reset Points</button>
          <button className="btn" onClick={resetAll}>Reset All</button>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 24 }}>
        {/* Left: Preview + URL */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontWeight: 600 }}>Live Preview</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>1920 × 1080</div>
            </div>
            <div className="preview-frame" ref={previewRef}>
              <div
                className="preview-scale"
                style={{ transform: `scale(${scale})`, width: 1920, height: 1080 }}
              >
                <Overlay state={state} />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>OBS Browser Source URL</div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 12 }}>
              Add a Browser Source in OBS, paste this URL, set Width: 1920, Height: 1080.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="input" readOnly value={overlayUrl} onFocus={(e) => e.currentTarget.select()} />
              <button className="btn btn-accent" onClick={copyUrl}>
                {copied ? "Copied!" : "Copy"}
              </button>
              <a className="btn" href={overlayUrl} target="_blank" rel="noreferrer">Open</a>
            </div>
          </div>
        </div>

        {/* Right: Editor */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 12 }}>Title</div>
            <div style={{ display: "grid", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Main Title</label>
                <input
                  className="input"
                  value={state.title}
                  onChange={(e) => setState({ ...state, title: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 4 }}>Subtitle</label>
                <input
                  className="input"
                  value={state.subtitle}
                  onChange={(e) => setState({ ...state, subtitle: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontWeight: 600 }}>Teams ({state.teams.length})</div>
              <button className="btn btn-sm" onClick={addTeam} disabled={state.teams.length >= 8}>
                + Add Team
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {state.teams.map((team) => (
                <div
                  key={team.id}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    padding: 12,
                    background: "var(--panel-2)",
                  }}
                >
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                    <div
                      style={{
                        width: 18, height: 18, borderRadius: 4, background: team.color,
                        boxShadow: `0 0 8px ${team.color}`,
                      }}
                    />
                    <input
                      className="input"
                      value={team.name}
                      onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                      style={{ flex: 1 }}
                    />
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={() => removeTeam(team.id)}
                      title="Remove team"
                      style={{ color: "#ef4444" }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => adjust(team.id, -1)}>−1</button>
                      <input
                        type="number"
                        className="input"
                        style={{ width: 80, textAlign: "center" }}
                        value={team.points}
                        onChange={(e) =>
                          updateTeam(team.id, { points: Math.max(0, Number(e.target.value) || 0) })
                        }
                      />
                      <button className="btn btn-sm" onClick={() => adjust(team.id, 1)}>+1</button>
                      <button className="btn btn-sm" onClick={() => adjust(team.id, 5)}>+5</button>
                    </div>

                    <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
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
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
