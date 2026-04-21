export type Killer = { id: string; name: string };
export type DbdMap = { id: string; realm: string; name: string };

export const KILLERS: Killer[] = [
  { id: "huntress", name: "Huntress" },
  { id: "blight", name: "Blight" },
  { id: "oni", name: "Oni" },
  { id: "pig", name: "Pig" },
  { id: "ghoul", name: "Ghoul" },
  { id: "houndmaster", name: "Houndmaster" },
  { id: "doctor", name: "Doctor" },
  { id: "hilli", name: "Hilli" },
  { id: "deathslinger", name: "Deathslinger" },
  { id: "nemesis", name: "Nemesis" },
  { id: "plague", name: "Plague" },
  { id: "clown", name: "Clown" },
  { id: "knight", name: "Knight" },
];

function mkMap(realm: string, name: string): DbdMap {
  const id = `${realm}__${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return { id, realm, name };
}

const RAW_MAPS: Array<[string, string]> = [
  ["MacMillan Estate", "Coal Tower I"],
  ["Autohaven Wreckers", "Wrecker's Yard"],
  ["Grave of Glenvale", "Dead Dawg Saloon"],
  ["MacMillan Estate", "Coal Tower II"],
  ["Autohaven Wreckers", "Wretched Shop"],
  ["Crotus Prenn Asylum", "Father Campbell's Chapel"],
  ["Backwater Swamp", "Grim Pantry"],
  ["MacMillan Estate", "Suffocation Pit I"],
  ["Autohaven Wreckers", "Azarov's Resting Place"],
  ["Autohaven Wreckers", "Blood Lodge"],
  ["Ormond", "Ormond Lake Mine"],
  ["Hawkins National Laboratory", "The Underground Complex"],
  ["Silent Hill", "Midwich Elementary School"],
  ["Autohaven Wreckers", "Gas Heaven"],
  ["MacMillan Estate", "Ironworks of Misery I"],
];

const _seen = new Set<string>();
export const MAPS: DbdMap[] = RAW_MAPS
  .map(([r, n]) => mkMap(r, n))
  .filter((m) => (_seen.has(m.id) ? false : (_seen.add(m.id), true)));

export function killerById(id: string | null | undefined): Killer | undefined {
  if (!id) return undefined;
  return KILLERS.find((k) => k.id === id);
}
export function mapById(id: string | null | undefined): DbdMap | undefined {
  if (!id) return undefined;
  return MAPS.find((m) => m.id === id);
}
