export type Team = {
  id: string;
  name: string;
  points: number;
  color: string;
};

export type OverlayState = {
  title: string;
  subtitle: string;
  teams: Team[];
};

export const DEFAULT_STATE: OverlayState = {
  title: "DBD Streamer's Cup",
  subtitle: "Dead by Daylight Tournament",
  teams: [
    { id: "t1", name: "Team Alpha", points: 0, color: "#c8102e" },
    { id: "t2", name: "Team Bravo", points: 0, color: "#3b82f6" },
    { id: "t3", name: "Team Charlie", points: 0, color: "#10b981" },
    { id: "t4", name: "Team Delta", points: 0, color: "#f59e0b" },
  ],
};
