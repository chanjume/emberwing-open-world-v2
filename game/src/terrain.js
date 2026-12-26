// terrain.js — seeded landscape: biomes, water, roads, forests, shards.
// One job: decide what the ground is, deterministically, for every frame.

import { WORLD, REGIONS, LAKE, SEA, TOWNS, LANDMARKS, regionAt } from "./world-data.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function inEllipse(x, y, e, pad = 0) {
  const dx = (x - e.x) / (e.rx + pad), dy = (y - e.y) / (e.ry + pad);
  return dx * dx + dy * dy < 1;
}
export const isWater = (x, y) => inEllipse(x, y, LAKE) || inEllipse(x, y, SEA);
export const isLake = (x, y) => inEllipse(x, y, LAKE);

export const ROADS = [
  [[720, 1520], [980, 1340], [1220, 1080], [1560, 900], [2180, 880], [2480, 1060]],
  [[720, 1520], [700, 1860], [760, 2160], [520, 2320]],
  [[720, 1520], [1180, 1760], [1560, 1760], [1780, 2220], [2320, 2300], [2620, 2280]],
  [[2180, 880], [2480, 640], [2720, 420], [2880, 560]],
  [[2620, 2280], [2900, 2160], [3060, 2040]],
  [[720, 1520], [700, 1080], [660, 640], [620, 430]],
  [[1220, 1080], [1500, 760], [1780, 560], [2180, 880]],
];

function nearTownOrLandmark(x, y, pad) {
  for (const t of TOWNS) if ((x - t.x) ** 2 + (y - t.y) ** 2 < pad * pad) return true;
  for (const l of LANDMARKS) if ((x - l.x) ** 2 + (y - l.y) ** 2 < (pad * 0.8) ** 2) return true;
  return false;
}

export function buildDecor() {
  const rnd = mulberry(261226);
  const trees = [], rocks = [], flowers = [], tufts = [], shards = [], houses = [], lamps = [];
  for (let i = 0; i < 2600; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    if (isWater(x, y) || nearTownOrLandmark(x, y, 280)) continue;
    const reg = regionAt(x, y).id;
    if (reg === "dunes" || reg === "cinder") { if (rnd() < 0.75) rocks.push({ x, y, s: 0.6 + rnd(), seed: rnd() }); continue; }
    if (reg === "coast" && rnd() < 0.5) { tufts.push({ x, y, s: 0.7 + rnd() * 0.7, seed: rnd() }); continue; }
    trees.push({ x, y, s: 0.52 + rnd() * 0.55, seed: rnd(), pine: reg === "pines" || reg === "frost" || rnd() < 0.3, snow: reg === "frost" });
  }
  for (let i = 0; i < 900; i++) {
    const x = 40 + rnd() * (WORLD.w - 80), y = 40 + rnd() * (WORLD.h - 80);
    if (isWater(x, y)) continue;
    const reg = regionAt(x, y).id;
    if (reg === "vale" || reg === "lake" || reg === "mire" || reg === "crown")
      flowers.push({ x, y, c: ["#ff5d8f", "#ffd94d", "#ffffff", "#b388ff"][Math.floor(rnd() * 4)], seed: rnd() });
    else tufts.push({ x, y, s: 0.6 + rnd(), seed: rnd() });
  }
  for (let i = 0; i < 260; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    if (!isWater(x, y)) rocks.push({ x, y, s: 0.5 + rnd() * 1.1, seed: rnd() });
  }
  for (const t of TOWNS) {
    const tr = mulberry(t.x * 7 + t.y);
    for (let i = 0; i < t.houses; i++) {
      const a = (i / t.houses) * Math.PI * 2 + tr() * 0.5;
      const d = 55 + tr() * 130;
      houses.push({ x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d * 0.72, w: 64 + tr() * 44, roof: t.roof, seed: tr(), town: t.name });
    }
    for (let i = 0; i < 5; i++) lamps.push({ x: t.x + (tr() - 0.5) * 320, y: t.y + (tr() - 0.5) * 220, seed: tr() });
  }
  // Sixty Sun Shards: a golden scatter that rewards leaving the road.
  let placed = 0, guard = 0;
  while (placed < 60 && guard++ < 4000) {
    const x = 120 + rnd() * (WORLD.w - 240), y = 120 + rnd() * (WORLD.h - 240);
    if (nearTownOrLandmark(x, y, 90)) continue;
    shards.push({ x, y, id: placed, taken: false, seed: rnd() });
    placed++;
  }
  const mountains = [];
  const mr = mulberry(777);
  for (let x = 120; x < WORLD.w; x += 150 + mr() * 120) {
    mountains.push({ x, y: 150 + mr() * 90, s: 0.9 + mr() * 1.1, seed: mr() });
    if (x > 2300) mountains.push({ x: x + 60, y: 330 + mr() * 80, s: 0.8 + mr(), seed: mr() });
  }
  for (let y = 500; y < 1500; y += 190 + mr() * 110)
    mountains.push({ x: 3400 + mr() * 80, y, s: 0.9 + mr(), seed: mr() });
  return { trees, rocks, flowers, tufts, shards, houses, lamps, mountains };
}

export function biomeColorAt(x, y) {
  if (isWater(x, y)) return "#1b6fb8";
  return regionAt(x, y).ground;
}

export { REGIONS };
