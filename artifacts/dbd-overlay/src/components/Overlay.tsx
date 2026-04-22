import type { OverlayState, Team } from "../types";
import { SCORE_TYPES } from "../types";
import { ICONS } from "../icons";

function TeamCard({ team, side }: { team: Team; side: "left" | "right" }) {
  return (
    <div className={`team-card team-card-${side}`} style={{ ["--team-color" as string]: team.color }}>
      <div className="team-color-bar" />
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
        <div className="title-bar-bg" />
        <div className="title-bar-scanlines" />

        <div className="team-strip team-strip-l">
          {left.map((t) => (<TeamCard key={t.id} team={t} side="left" />))}
        </div>

        <div className="title-center">
          <div className="title-eyebrow">
            <span className="title-eyebrow-dot" />
            <span>{state.subtitle}</span>
            <span className="title-eyebrow-dot" />
          </div>
          <div className="title-main">{state.title}</div>
          <div className="title-underline" />
        </div>

        <div className="team-strip team-strip-r">
          {right.map((t) => (<TeamCard key={t.id} team={t} side="right" />))}
        </div>
      </div>
    </div>
  );
}
