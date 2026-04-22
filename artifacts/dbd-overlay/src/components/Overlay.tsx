import type { OverlayState, Team } from "../types";
import { SCORE_TYPES } from "../types";
import { ICONS } from "../icons";

function TeamRow({ team, rank }: { team: Team; rank: number }) {
  const total = team.scores.hooks + team.scores.generators + team.scores.exitGates;
  return (
    <div className="lb-row" style={{ ["--team-color" as string]: team.color }}>
      <div className="lb-row-rank">{String(rank).padStart(2, "0")}</div>
      <div className="lb-row-color" />
      <div className="lb-row-name" title={team.name}>{team.name}</div>
      {SCORE_TYPES.map((s) => (
        <div className="lb-row-score" key={s.key}>
          <img src={ICONS[s.key]} alt="" className="lb-row-score-icon" />
          <span className="lb-row-score-value">{team.scores[s.key]}</span>
        </div>
      ))}
      <div className="lb-row-total">{total}</div>
    </div>
  );
}

export default function Overlay({ state }: { state: OverlayState }) {
  return (
    <div className="stage">
      <div className="lb-wrap">
        <div className="lb-panel">
          <div className="lb-panel-bg" />
          <div className="lb-panel-scanlines" />

          <div className="lb-header">
            <div className="lb-eyebrow">
              <span className="lb-eyebrow-line" />
              <span>{state.subtitle}</span>
              <span className="lb-eyebrow-line" />
            </div>
            <div className="lb-title">{state.title}</div>
          </div>

          <div className="lb-table">
            <div className="lb-table-head">
              <div className="lb-th lb-th-rank">#</div>
              <div className="lb-th-spacer" />
              <div className="lb-th lb-th-team">TEAM</div>
              {SCORE_TYPES.map((s) => (
                <div className="lb-th lb-th-score" key={s.key}>{s.label}</div>
              ))}
              <div className="lb-th lb-th-total">TOTAL</div>
            </div>

            <div className="lb-table-body">
              {state.teams.map((t, i) => (
                <TeamRow key={t.id} team={t} rank={i + 1} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
