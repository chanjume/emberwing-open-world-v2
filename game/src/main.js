// main.js — Emberwing's heart: state, input, the render loop, and the
// staged screenshot moments (?shot=cover|map|flight|snow), each a real
// frame of this same world and code. One job: tie the other files together.

import { WORLD, TOWNS, LANDMARKS, CONTRACTS, NPCS, regionAt } from "./world-data.js";
import { buildDecor, isWater } from "./terrain.js";
import { drawGround, drawTowns, drawLandmarks, drawShards, drawGoldenRoute } from "./render-land.js";
import { drawDragon, drawHero, drawNpc, drawBeast, drawShip } from "./render-actors.js";
import { drawHud } from "./hud.js";
import { drawWorldMap } from "./map-screen.js";
import {
  spawnBeasts, updateBeasts, updateDiscovery, updateContracts,
  collectShards, updateClockAndWeather, drawWeather, drawSkyTint, clamp,
} from "./systems.js";
import { startAudio, updateMusic, playSword, playShard, playDiscovery, playRoar } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const decor = buildDecor();
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const state = {
  player: { x: 720, y: 1580 },
  dragon: { x: 880, y: 1600, dir: 1 },
  cam: { x: 720, y: 1520 },
  heading: -0.4, dir: 1, mounted: false, moving: false,
  hp: 204, maxHp: 204, stamina: 1, xp: 640, level: 7, gold: 342, shards: 17,
  clock: 9.5, time: 0, tracked: 0, done: new Set(), discovered: new Set(),
  beasts: spawnBeasts(), region: regionAt(720, 1580),
  banner: null, bannerT: 0, dialogue: null, mapOpen: false,
  lantern: false, attack: 0, fire: 0, shake: 0, zoom: 1,
};
let view = { w: 1280, h: 720 };
const keys = new Set();
let mouse = { x: 640, y: 360, down: false };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  view = { w: canvas.width, h: canvas.height };
}
window.addEventListener("resize", resize);
resize();

// ---------- Staged screenshot moments: real frames, posed like a cover ----------
function stageShot(name) {
  state.discovered = new Set(["colossus", "crown", "windmill", "bridge", "shrine-dawn",
    "stones", "eldertree", "falls", "lighthouse", "crystal"]);
  if (name === "cover") {
    state.mounted = true; state.clock = 10.2; state.tracked = 0;
    state.player = { x: 1860, y: 1180 };
    state.dragon = { x: 1860, y: 1180, dir: 1 };
    state.cam = { x: 2180, y: 1020 };
    state.heading = 0; state.dir = 1;
    state.banner = "◆ Landmark discovered: The Colossus of Dawn (10/16)";
    state.bannerT = 99;
  } else if (name === "map") {
    state.mounted = true; state.clock = 10.2; state.tracked = 0; state.mapOpen = true;
    state.player = { x: 1860, y: 1140 };
    state.dragon = { x: 1860, y: 1140, dir: 1 };
    state.cam = { x: 2180, y: 1000 }; state.heading = 0;
  } else if (name === "flight") {
    state.mounted = true; state.clock = 18.65; state.tracked = 2;
    state.player = { x: -110, y: 1870 };
    state.dragon = { x: -110, y: 1870, dir: 1 };
    state.cam = { x: 170, y: 1850 };
    state.heading = 0.1; state.dir = 1;
    state.banner = "◆ Landmark discovered: Ember Lighthouse (11/16)";
    state.bannerT = 99;
    state.discovered.add("shrine-tide");
  } else if (name === "snow") {
    state.mounted = false; state.clock = 18.9; state.tracked = 3; state.lantern = true;
    state.player = { x: 2900, y: 470 };
    state.dragon = { x: 3450, y: 540, dir: -1 };
    state.cam = { x: 3150, y: 380 };
    state.heading = -0.5; state.dir = 1;
    state.banner = "◆ Landmark discovered: The Frostspire Crystal (12/16)";
    state.bannerT = 99;
    state.discovered.add("shrine-frost");
  }
  state.region = regionAt(state.player.x, state.player.y);
  state.time = 2.35; // a flattering wingbeat, frozen for the shutter
}
if (shot) stageShot(shot);

// ---------- Input: keyboard and mouse ----------
window.addEventListener("keydown", (e) => {
  startAudio();
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === "m" || k === "f") state.mapOpen = !state.mapOpen;
  if (k === "l") state.lantern = !state.lantern;
  if (k === "t") { state.clock = (state.clock + 1) % 24; say(`Time passes. It is ${Math.floor(state.clock)}:00.`); }
  if (k === "q") {
    do { state.tracked = (state.tracked + 1) % CONTRACTS.length; }
    while (state.done.has(CONTRACTS[state.tracked].id));
    say(`Tracking contract: ${CONTRACTS[state.tracked].title}`);
  }
  if (k === "e") interact();
  if (k === " " || k === "j") attack();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
canvas.addEventListener("mousedown", (e) => {
  startAudio(); mouse.down = true; mouse.x = e.clientX; mouse.y = e.clientY;
  if (state.mapOpen) mapClick(e.clientX, e.clientY);
  else attack();
});
window.addEventListener("mouseup", () => { mouse.down = false; });
canvas.addEventListener("wheel", (e) => {
  state.zoom = clamp(state.zoom - Math.sign(e.deltaY) * 0.08, 0.72, 1.4);
}, { passive: true });

function say(text) { status.textContent = text; }

function interact() {
  const p = state.player;
  if (state.mounted) {
    state.mounted = false;
    state.dragon = { x: p.x, y: p.y, dir: state.dir };
    state.player = { x: p.x - 60 * state.dir, y: p.y + 86 };
    say("You slide down Emberwing's wing to the ground.");
    return;
  }
  if (Math.hypot(p.x - state.dragon.x, p.y - state.dragon.y) < 240) {
    state.mounted = true;
    state.player = { x: state.dragon.x, y: state.dragon.y };
    state.dir = state.dragon.dir;
    playRoar();
    say("Emberwing kneels. You climb into the saddle and the vale falls away.");
    return;
  }
  for (const npc of NPCS) {
    if (Math.hypot(p.x - npc.x, p.y - npc.y) < 130) {
      state.dialogue = { name: npc.name, line: npc.line };
      setTimeout(() => { state.dialogue = null; }, 5200);
      say(`${npc.name}: ${npc.line}`);
      return;
    }
  }
  for (const l of LANDMARKS) {
    if (l.kind === "shrine" && Math.hypot(p.x - l.x, p.y - l.y) < 150) {
      state.hp = state.maxHp; state.stamina = 1;
      state.banner = `✦ You rest at the ${l.name}. Fully healed.`;
      state.bannerT = 3.4; playDiscovery();
      return;
    }
  }
}

function attack() {
  if (state.mounted) {
    state.fire = 0.55; playRoar();
    for (const b of state.beasts) {
      const dx = (b.x - state.player.x) * state.dir;
      if (dx > 60 && dx < 560 && Math.abs(b.y - state.player.y) < 150) damageBeast(b, 55);
    }
  } else {
    state.attack = 0.0001; playSword();
    for (const b of state.beasts) {
      if (Math.hypot(b.x - state.player.x, b.y - state.player.y) < 150) damageBeast(b, 34);
    }
  }
}

function damageBeast(b, dmg) {
  if (b.hp <= 0) return;
  b.hp -= dmg; b.hurt = 0.3;
  if (b.hp <= 0) {
    state.gold += 25; state.xp += 30;
    state.banner = `✓ The ${b.kind} is driven off · +25g`;
    state.bannerT = 2.6;
  }
}

function mapClick(cx, cy) {
  // Click a discovered shrine on the parchment to fast-travel there.
  const mx = 36, my = 30, mw = 880, mh = view.h - 60;
  const sx = (mw - 70) / WORLD.w, sy = (mh - 130) / WORLD.h;
  const wx = (cx - (mx + 35)) / sx, wy = (cy - (my + 86)) / sy;
  for (const l of LANDMARKS) {
    if (l.kind === "shrine" && state.discovered.has(l.id) &&
        Math.hypot(wx - l.x, wy - l.y) < 260) {
      state.player = { x: l.x, y: l.y + 90 };
      if (state.mounted) state.dragon = { x: l.x, y: l.y + 90, dir: state.dir };
      state.hp = state.maxHp; state.mapOpen = false;
      state.banner = `✦ Fast travel: ${l.name}`;
      state.bannerT = 3;
      return;
    }
  }
}

// ---------- Simulation ----------
function update(dt) {
  if (shot) return; // screenshot moments hold their pose
  state.time += dt;
  let vx = 0, vy = 0;
  if (keys.has("a") || keys.has("arrowleft")) vx -= 1;
  if (keys.has("d") || keys.has("arrowright")) vx += 1;
  if (keys.has("w") || keys.has("arrowup")) vy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) vy += 1;
  if (vx === 0 && vy === 0 && mouse.down && !state.mapOpen) {
    // Hold the mouse to travel toward the pointer.
    const dx = mouse.x - view.w / 2, dy = mouse.y - view.h / 2;
    const d = Math.hypot(dx, dy);
    if (d > 60) { vx = dx / d; vy = dy / d; }
  }
  const len = Math.hypot(vx, vy);
  state.moving = len > 0 && !state.mapOpen;
  if (state.moving) {
    vx /= len; vy /= len;
    const sprint = keys.has("shift") && state.stamina > 0.02;
    let speed = state.mounted ? (sprint ? 620 : 400) : (sprint ? 330 : 215);
    if (!state.mounted && isWater(state.player.x, state.player.y)) speed *= 0.45; // swimming
    state.player.x = clamp(state.player.x + vx * speed * dt, 40, WORLD.w - 40);
    state.player.y = clamp(state.player.y + vy * speed * dt, 40, WORLD.h - 40);
    state.heading = Math.atan2(vy, vx);
    if (Math.abs(vx) > 0.15) state.dir = vx > 0 ? 1 : -1;
    state.stamina = clamp(state.stamina + (sprint ? -dt * 0.32 : dt * 0.22), 0, 1);
    if (state.mounted) state.dragon = { x: state.player.x, y: state.player.y, dir: state.dir };
  } else {
    state.stamina = clamp(state.stamina + dt * 0.3, 0, 1);
  }
  // Camera glides after the player, looking a little ahead.
  const tx = state.player.x + Math.cos(state.heading) * 70;
  const ty = state.player.y + Math.sin(state.heading) * 46;
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 3.2);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 3.2);
  if (state.attack > 0) { state.attack += dt * 3.4; if (state.attack >= 1) state.attack = 0; }
  state.fire = Math.max(0, state.fire - dt);
  state.shake = Math.max(0, state.shake - dt);
  if (state.bannerT > 0) { state.bannerT -= dt; if (state.bannerT <= 0) state.banner = null; }
  updateClockAndWeather(state, dt);
  updateBeasts(state, dt);
  if (updateDiscovery(state)) playDiscovery();
  if (updateContracts(state)) playDiscovery();
  if (collectShards(state, decor)) playShard();
  updateMusic(dt, state.region.id);
}

// ---------- Rendering ----------
function render() {
  const zoom = shot ? 1 : state.zoom;
  const v = { w: view.w / zoom, h: view.h / zoom };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0d1b2e"; ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(zoom, zoom);
  const shakeX = state.shake ? (Math.random() - 0.5) * 14 * state.shake : 0;
  const shakeY = state.shake ? (Math.random() - 0.5) * 14 * state.shake : 0;
  ctx.translate(-state.cam.x + shakeX, -state.cam.y + shakeY);

  const night = state.clock < 6 || state.clock > 18.6;
  drawGround(ctx, state.cam, v, decor, state.time);
  drawShip(ctx, 120, 2050, state.time, 1);
  drawShards(ctx, state.cam, v, decor, state.time);
  drawTowns(ctx, state.cam, v, decor, night, state.time);
  drawLandmarks(ctx, state.cam, v, state.time, night);
  const contract = CONTRACTS[state.tracked];
  if (!state.done.has(contract.id)) {
    const target = contract.id === "wake-colossus"
      ? { x: contract.x, y: contract.y - 40 } : contract;
    drawGoldenRoute(ctx, state.player, target, state.time);
  }
  for (const npc of NPCS) {
    if (Math.abs(npc.x - state.cam.x) < v.w / 2 + 120 && Math.abs(npc.y - state.cam.y) < v.h / 2 + 120)
      drawNpc(ctx, npc, state.time);
  }
  for (const b of state.beasts) {
    if (b.hp > 0 && Math.abs(b.x - state.cam.x) < v.w / 2 + 140 && Math.abs(b.y - state.cam.y) < v.h / 2 + 140)
      drawBeast(ctx, b, state.time);
  }
  // The dragon and rider, always the largest living thing in frame.
  if (state.mounted) {
    drawDragon(ctx, state.player.x, state.player.y, state.dir, state.time,
      { flying: true, rider: true, fire: state.fire > 0 });
  } else {
    const dragonFirst = state.dragon.y < state.player.y;
    const drawD = () => drawDragon(ctx, state.dragon.x, state.dragon.y, state.dragon.dir,
      state.time, { flying: false, scale: 0.88 });
    const drawH = () => drawHero(ctx, state.player.x, state.player.y, state.dir, state.time,
      { moving: state.moving, lantern: state.lantern || night, attack: state.attack, name: "RIDER · Lv " + state.level });
    if (dragonFirst) { drawD(); drawH(); } else { drawH(); drawD(); }
    if (Math.hypot(state.player.x - state.dragon.x, state.player.y - state.dragon.y) < 300 && !shot) {
      ctx.font = "700 21px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(9,24,42,0.78)";
      const label = "E — ride Emberwing";
      const w = ctx.measureText(label).width + 36;
      ctx.beginPath(); ctx.roundRect(state.dragon.x - w / 2, state.dragon.y - 300, w, 40, 12); ctx.fill();
      ctx.fillStyle = "#ffe9a3"; ctx.fillText(label, state.dragon.x, state.dragon.y - 274);
    }
  }
  ctx.restore();

  drawSkyTint(ctx, view, state);
  drawWeather(ctx, view, state, state.time);
  if (state.mapOpen) drawWorldMap(ctx, view, state);
  else drawHud(ctx, view, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say("Emberwing: ride the last dragon, follow the golden route, wake the Colossus of Dawn.");
