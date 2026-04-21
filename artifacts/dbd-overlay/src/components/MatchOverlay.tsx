import { useEffect, useState } from "react";
import type { OverlayState } from "../types";
import { killerById, mapById } from "../data/dbd";

const PROGRESS_DURATION_MS = 9000; // one full sweep

export default function MatchOverlay({ state }: { state: OverlayState }) {
  const m = state.match;

  const [progress, setProgress] = useState(0);
  const [textIndex, setTextIndex] = useState(0);

  // Animate progress 0 -> 100 on a loop
  useEffect(() => {
    if (!m.visible) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = ((now - start) % PROGRESS_DURATION_MS) / PROGRESS_DURATION_MS;
      setProgress(Math.min(100, Math.max(0, t * 100)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [m.visible]);

  // Rotate through the 3 loading texts every 5–10s (random in range)
  useEffect(() => {
    if (!m.visible) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = 5000 + Math.random() * 5000;
      timer = setTimeout(() => {
        setTextIndex((i) => (i + 1) % 3);
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [m.visible]);

  if (!m.visible) return null;

  const killer = killerById(m.killerId);
  const dbdMap = mapById(m.mapId);
  const killerImg = killer ? m.killerImages[killer.id] : undefined;
  const mapImg = dbdMap ? m.mapImages[dbdMap.id] : undefined;

  const bgImg = killerImg || mapImg;
  const texts = Array.isArray(m.loadingTexts) ? m.loadingTexts : [];
  const currentText = texts[textIndex] || texts[0] || "";

  return (
    <div className="match-stage">
      {bgImg && (
        <div
          className="match-bg"
          style={{ backgroundImage: `url(${JSON.stringify(bgImg).slice(1, -1)})` }}
        />
      )}
      <div className="match-bg-vignette" />

      <div className="match-header">
        <div className="match-eyebrow">{state.subtitle}</div>
        <div className="match-title">{state.title}</div>
      </div>

      <div className="match-cards">
        <div className="match-card">
          <div className="match-card-label">Killer</div>
          <div className="match-card-image-wrap">
            {killerImg ? (
              <img src={killerImg} alt={killer?.name ?? "Killer"} className="match-card-image" />
            ) : (
              <div className="match-card-placeholder">{killer?.name ?? "—"}</div>
            )}
          </div>
          <div className="match-card-name">{killer?.name ?? "Select killer"}</div>
        </div>

        <div className="match-card">
          <div className="match-card-label">Map</div>
          <div className="match-card-image-wrap">
            {mapImg ? (
              <img src={mapImg} alt={dbdMap?.name ?? "Map"} className="match-card-image" />
            ) : (
              <div className="match-card-placeholder">{dbdMap?.name ?? "—"}</div>
            )}
          </div>
          <div className="match-card-name">{dbdMap?.name ?? "Select map"}</div>
          {dbdMap && <div className="match-card-realm">{dbdMap.realm}</div>}
        </div>
      </div>

      <div className="match-loading">
        <div className="match-loading-text" key={textIndex}>{currentText}</div>
        <div className="match-loading-track">
          <div className="match-loading-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
