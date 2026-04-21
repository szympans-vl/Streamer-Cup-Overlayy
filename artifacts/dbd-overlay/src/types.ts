export type ScoreType = "hooks" | "generators" | "exitGates";

export const SCORE_TYPES: { key: ScoreType; label: string }[] = [
  { key: "hooks", label: "Hooks" },
  { key: "generators", label: "Generators" },
  { key: "exitGates", label: "Exit Gates" },
];

export type SubScores = {
  hooks: number;
  generators: number;
  exitGates: number;
};

export type Team = {
  id: string;
  name: string;
  color: string;
  scores: SubScores;
};

export type OverlayState = {
  title: string;
  subtitle: string;
  teams: Team[];
  updatedAt?: number;
};

export const DEFAULT_STATE: OverlayState = {
  title: "DBD Streamer's Cup",
  subtitle: "Dead by Daylight Tournament",
  teams: [
    { id: "t1", name: "Team Alpha", color: "#c8102e", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t2", name: "Team Bravo", color: "#3b82f6", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t3", name: "Team Charlie", color: "#10b981", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t4", name: "Team Delta", color: "#f59e0b", scores: { hooks: 0, generators: 0, exitGates: 0 } },
  ],
};
