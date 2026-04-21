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

export type MatchState = {
  visible: boolean;
  killerId: string | null;
  mapId: string | null;
  loadingText: string;
  loadingProgress: number; // 0..100
  killerImages: Record<string, string>;
  mapImages: Record<string, string>;
};

export type OverlayState = {
  title: string;
  subtitle: string;
  teams: Team[];
  match: MatchState;
  updatedAt?: number;
};

export const DEFAULT_MATCH: MatchState = {
  visible: false,
  killerId: null,
  mapId: null,
  loadingText: "Loading match…",
  loadingProgress: 0,
  killerImages: {},
  mapImages: {},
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
  match: DEFAULT_MATCH,
};
