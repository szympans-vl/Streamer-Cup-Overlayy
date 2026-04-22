import { KILLER_PHOTOS, MAP_PHOTOS } from "./photos";

export type Killer = { id: string; name: string; imageUrl: string };
export type DbdMap = { id: string; realm: string; name: string; imageUrl: string };

const RAW_KILLERS: Array<[string, string]> = [
  ["huntress", "Huntress"],
  ["blight", "Blight"],
  ["oni", "Oni"],
  ["pig", "Pig"],
  ["ghoul", "Ghoul"],
  ["houndmaster", "Houndmaster"],
  ["doctor", "Doctor"],
  ["hilli", "Hilli"],
  ["deathslinger", "Deathslinger"],
  ["nemesis", "Nemesis"],
  ["plague", "Plague"],
  ["clown", "Clown"],
  ["knight", "Knight"],
];

export const KILLERS: Killer[] = RAW_KILLERS.map(([id, name]) => ({
  id,
  name,
  imageUrl: KILLER_PHOTOS[id] ?? "",
}));

function mkMapId(realm: string, name: string): string {
  return `${realm}__${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
  .map(([realm, name]) => {
    const id = mkMapId(realm, name);
    return { id, realm, name, imageUrl: MAP_PHOTOS[id] ?? "" };
  })
  .filter((m) => (_seen.has(m.id) ? false : (_seen.add(m.id), true)));

export function killerById(id: string | null | undefined): Killer | undefined {
  if (!id) return undefined;
  return KILLERS.find((k) => k.id === id);
}
export function mapById(id: string | null | undefined): DbdMap | undefined {
  if (!id) return undefined;
  return MAPS.find((m) => m.id === id);
}
