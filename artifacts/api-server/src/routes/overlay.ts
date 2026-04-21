import { Router, type IRouter, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";

type SubScores = {
  hooks: number;
  generators: number;
  exitGates: number;
};

type Team = {
  id: string;
  name: string;
  color: string;
  scores: SubScores;
};

type OverlayState = {
  title: string;
  subtitle: string;
  teams: Team[];
  updatedAt: number;
};

const DEFAULT_STATE: OverlayState = {
  title: "DBD Streamer's Cup",
  subtitle: "Dead by Daylight Tournament",
  teams: [
    { id: "t1", name: "Team Alpha", color: "#c8102e", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t2", name: "Team Bravo", color: "#3b82f6", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t3", name: "Team Charlie", color: "#10b981", scores: { hooks: 0, generators: 0, exitGates: 0 } },
    { id: "t4", name: "Team Delta", color: "#f59e0b", scores: { hooks: 0, generators: 0, exitGates: 0 } },
  ],
  updatedAt: 0,
};

const DATA_DIR = path.join(process.cwd(), ".overlay-data");
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch { /* ignore */ }

function isValidToken(token: string) {
  return /^[A-Za-z0-9_-]{6,64}$/.test(token);
}

function fileFor(token: string) {
  return path.join(DATA_DIR, `${token}.json`);
}

function loadState(token: string): OverlayState {
  try {
    const buf = fs.readFileSync(fileFor(token), "utf8");
    const parsed = JSON.parse(buf);
    if (parsed && Array.isArray(parsed.teams)) {
      // Backfill scores if missing
      parsed.teams = parsed.teams.map((t: Partial<Team>) => ({
        id: String(t.id ?? Math.random().toString(36).slice(2, 9)),
        name: String(t.name ?? "Team"),
        color: String(t.color ?? "#c8102e"),
        scores: {
          hooks: Number(t.scores?.hooks ?? 0),
          generators: Number(t.scores?.generators ?? 0),
          exitGates: Number(t.scores?.exitGates ?? 0),
        },
      }));
      return parsed as OverlayState;
    }
  } catch { /* ignore */ }
  return { ...DEFAULT_STATE, updatedAt: Date.now() };
}

function saveState(token: string, state: OverlayState) {
  state.updatedAt = Date.now();
  fs.writeFileSync(fileFor(token), JSON.stringify(state), "utf8");
}

function sanitizeState(input: unknown): OverlayState | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Record<string, unknown>;
  if (!Array.isArray(obj.teams)) return null;
  const teams: Team[] = [];
  for (const t of obj.teams) {
    if (!t || typeof t !== "object") return null;
    const tt = t as Record<string, unknown>;
    teams.push({
      id: String(tt.id ?? Math.random().toString(36).slice(2, 9)),
      name: String(tt.name ?? "Team"),
      color: String(tt.color ?? "#c8102e"),
      scores: {
        hooks: Math.max(0, Math.floor(Number((tt.scores as SubScores | undefined)?.hooks ?? 0))),
        generators: Math.max(0, Math.floor(Number((tt.scores as SubScores | undefined)?.generators ?? 0))),
        exitGates: Math.max(0, Math.floor(Number((tt.scores as SubScores | undefined)?.exitGates ?? 0))),
      },
    });
  }
  return {
    title: String(obj.title ?? DEFAULT_STATE.title),
    subtitle: String(obj.subtitle ?? DEFAULT_STATE.subtitle),
    teams,
    updatedAt: Date.now(),
  };
}

const VALID_TYPES = new Set<keyof SubScores>(["hooks", "generators", "exitGates"]);

function applyAction(
  state: OverlayState,
  teamRef: string,
  type: string,
  delta: number,
): OverlayState {
  if (!VALID_TYPES.has(type as keyof SubScores)) return state;
  const t = type as keyof SubScores;
  // teamRef can be team id or 0-based index
  let team = state.teams.find((x) => x.id === teamRef);
  if (!team) {
    const idx = Number(teamRef);
    if (!Number.isNaN(idx) && idx >= 0 && idx < state.teams.length) {
      team = state.teams[idx];
    }
  }
  if (!team) return state;
  team.scores[t] = Math.max(0, team.scores[t] + delta);
  return state;
}

const router: IRouter = Router();

router.get("/overlay/:token", (req: Request, res: Response) => {
  const { token } = req.params;
  if (!isValidToken(token)) return res.status(400).json({ error: "invalid token" });
  return res.json(loadState(token));
});

router.put("/overlay/:token", (req: Request, res: Response) => {
  const { token } = req.params;
  if (!isValidToken(token)) return res.status(400).json({ error: "invalid token" });
  const sanitized = sanitizeState(req.body);
  if (!sanitized) return res.status(400).json({ error: "invalid payload" });
  saveState(token, sanitized);
  return res.json(sanitized);
});

// Streamdeck-friendly increment: works as GET or POST.
// /api/overlay/:token/score?team=t1&type=hooks&delta=1
function handleScore(req: Request, res: Response) {
  const { token } = req.params;
  if (!isValidToken(token)) return res.status(400).json({ error: "invalid token" });

  const team = String(req.query.team ?? req.body?.team ?? "");
  const type = String(req.query.type ?? req.body?.type ?? "");
  const deltaRaw = req.query.delta ?? req.body?.delta ?? 1;
  const delta = Math.trunc(Number(deltaRaw));

  if (!team || !type || Number.isNaN(delta)) {
    return res.status(400).json({ error: "missing team/type/delta" });
  }

  const state = loadState(token);
  const next = applyAction(state, team, type, delta);
  saveState(token, next);

  // Send a tiny HTML response so a Streamdeck "Open Website" button doesn't
  // open a noisy JSON page. Headless callers can just look at status.
  if ((req.query.format ?? "").toString() === "json") {
    return res.json(next);
  }
  res.status(200).type("html").send(
    `<!doctype html><meta charset="utf-8"><title>OK</title>` +
    `<body style="background:#0a0a0a;color:#9a9a9a;font-family:system-ui;padding:24px">` +
    `<div>OK · ${type} ${delta >= 0 ? "+" : ""}${delta}</div>` +
    `<script>window.close && window.close();setTimeout(()=>history.back(),50);</script>` +
    `</body>`,
  );
}

router.get("/overlay/:token/score", handleScore);
router.post("/overlay/:token/score", handleScore);

export default router;
