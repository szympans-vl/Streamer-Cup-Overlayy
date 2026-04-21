import type { OverlayState } from "../types";
import { killerById, mapById } from "../data/dbd";

export default function MatchOverlay({ state }: { state: OverlayState }) {
  const m = state.match;
  if (!m.visible) return null;

  const killer = killerById(m.killerId);
  const dbdMap = mapById(m.mapId);
  const killerImg = killer ? m.killerImages[killer.id] : undefined;
  const mapImg = dbdMap ? m.mapImages[dbdMap.id] : undefined;

  const bgImg = killerImg || mapImg;
  const progress = Math.max(0, Math.min(100, m.loadingProgress));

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

        <div className="match-vs">VS</div>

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
        <div className="match-loading-text">{m.loadingText}</div>
        <div className="match-loading-track">
          <div className="match-loading-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="match-loading-percent">{progress}%</div>
      </div>
    </div>
  );
}
