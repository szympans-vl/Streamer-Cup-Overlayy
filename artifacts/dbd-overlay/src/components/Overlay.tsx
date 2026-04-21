import type { OverlayState, Team } from "../types";
import { SCORE_TYPES } from "../types";
import { ICONS } from "../icons";

function TeamCard({ team }: { team: Team }) {
  return (
    <div className="team-card" style={{ ["--team-color" as string]: team.color }}>
      <div className="team-color" />
      <div className="team-info">
        <div className="team-name">{team.name}</div>
        <div className="team-scores">
          {SCORE_TYPES.map((s) => (
            <div className="score-pill" key={s.key} title={s.label}>
              <img src={ICONS[s.key]} alt={s.label} className="score-icon" />
              <span className="score-value">{team.scores[s.key]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Overlay({ state }: { state: OverlayState }) {
  const half = Math.ceil(state.teams.length / 2);
  const left = state.teams.slice(0, half);
  const right = state.teams.slice(half);

  return (
    <div className="stage">
      <div className="title-bar">
        <div className="team-strip">
          <div className="team-strip-left">
            {left.map((t) => (
              <TeamCard key={t.id} team={t} />
            ))}
          </div>
          <div style={{ width: 540 }} />
          <div className="team-strip-right">
            {right.map((t) => (
              <TeamCard key={t.id} team={t} />
            ))}
          </div>
        </div>
        <div className="title-center">
          <div className="title-main">{state.title}</div>
          <div className="title-sub">{state.subtitle}</div>
        </div>
      </div>
    </div>
  );
}
