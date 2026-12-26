// systems.js — the living rules: contracts, discovery, beasts, weather,
// the clock. One job: make the world react to where you choose to go.

import { WORLD, LANDMARKS, CONTRACTS, regionAt } from "./world-data.js";
import { mulberry, isWater } from "./terrain.js";

export function spawnBeasts() {
  const rnd = mulberry(4242);
  const kinds = [
    ["wolf", 760, 1180], ["wolf", 1040, 1680], ["wolf", 1500, 700],
    ["crab", 560, 1960], ["crab", 900, 2320], ["scorpion", 1640, 2060],
    ["scorpion", 1980, 2380], ["wraith", 2760, 1900], ["wraith", 2980, 2320],
    ["fox", 2680, 700], ["fox", 3060, 820], ["wolf", 2260, 1520],
  ];
  return kinds.map(([kind, x, y], i) => ({
    kind, x: x + rnd() * 80, y: y + rnd() * 80, homeX: x, homeY: y,
    hp: 60, maxHp: 60, dir: 1, seed: rnd(), wander: rnd() * 6.28, hurt: 0, id: i,
  }));
}

export function updateBeasts(state, dt) {
  const p = state.player;
  for (const b of state.beasts) {
    if (b.hp <= 0) continue;
    b.hurt = Math.max(0, b.hurt - dt);
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    let vx = 0, vy = 0;
    if (!state.mounted && d < 330 && d > 74) {
      vx = (p.x - b.x) / d * 128; vy = (p.y - b.y) / d * 128;
    } else if (!state.mounted && d <= 74) {
      if (b.biteCd === undefined || b.biteCd <= 0) {
        state.hp = Math.max(1, state.hp - 7);
        b.biteCd = 1.1; state.shake = 0.35;
        state.banner = `A ${b.kind} bites! Click to fight back`;
        state.bannerT = 2.2;
      }
    } else {
      b.wander += dt * 0.4;
      vx = Math.cos(b.wander + b.seed * 9) * 34;
      vy = Math.sin(b.wander * 1.3 + b.seed * 7) * 34;
      if (Math.hypot(b.x - b.homeX, b.y - b.homeY) > 260) {
        vx = (b.homeX - b.x) * 0.5; vy = (b.homeY - b.y) * 0.5;
      }
    }
    b.biteCd = Math.max(0, (b.biteCd || 0) - dt);
    b.x = clamp(b.x + vx * dt, 50, WORLD.w - 50);
    b.y = clamp(b.y + vy * dt, 50, WORLD.h - 50);
    if (Math.abs(vx) > 4) b.dir = vx > 0 ? 1 : -1;
  }
}

export function updateDiscovery(state) {
  for (const l of LANDMARKS) {
    if (state.discovered.has(l.id)) continue;
    if (Math.hypot(state.player.x - l.x, state.player.y - l.y) < 330) {
      state.discovered.add(l.id);
      state.xp += 25; state.gold += 15;
      state.banner = `◆ Landmark discovered: ${l.name} (${state.discovered.size}/${LANDMARKS.length})`;
      state.bannerT = 3.4;
      return l;
    }
  }
  return null;
}

export function updateContracts(state) {
  const c = CONTRACTS[state.tracked];
  if (!c || state.done.has(c.id)) return null;
  const reached = c.kind === "shards"
    ? state.shards >= (c.need || 12)
    : Math.hypot(state.player.x - c.x, state.player.y - c.y) < 240;
  if (!reached) return null;
  state.done.add(c.id);
  state.gold += c.reward; state.xp += 60;
  state.banner = `✓ Contract complete: ${c.title} · +${c.reward}g`;
  state.bannerT = 4;
  const next = CONTRACTS.findIndex(k => !state.done.has(k.id));
  if (next >= 0) state.tracked = next;
  return c;
}

export function collectShards(state, decor) {
  for (const s of decor.shards) {
    if (s.taken) continue;
    if (Math.hypot(state.player.x - s.x, state.player.y - s.y) < (state.mounted ? 130 : 62)) {
      s.taken = true; state.shards++; state.xp += 8; state.gold += 5;
      state.banner = `◆ Sun Shard ${state.shards}/60`;
      state.bannerT = 1.8;
      return s;
    }
  }
  return null;
}

export function updateClockAndWeather(state, dt) {
  state.clock = (state.clock + dt / 90) % 24; // a full day in 36 minutes
  state.region = regionAt(state.player.x, state.player.y);
  state.level = 1 + Math.floor(state.xp / 100);
  state.maxHp = 180 + state.level * 12;
  if (state.hp > state.maxHp) state.hp = state.maxHp;
}

export function daylight(clock) {
  // 0 = deep night, 1 = full day; golden shoulders at dawn and dusk.
  const t = clock;
  if (t > 7 && t < 17.5) return 1;
  if (t >= 17.5 && t < 19.5) return 1 - (t - 17.5) / 2 * 0.75;
  if (t >= 5 && t <= 7) return 0.25 + (t - 5) / 2 * 0.75;
  return 0.22;
}

export function drawWeather(ctx, view, state, time) {
  const kind = state.region.weather;
  ctx.save();
  if (kind === "falling snow" || kind === "ashfall") {
    ctx.fillStyle = kind === "falling snow" ? "rgba(255,255,255,0.9)" : "rgba(255,160,90,0.8)";
    for (let i = 0; i < 130; i++) {
      const x = (i * 173 + time * 46) % (view.w + 40) - 20;
      const y = (i * 257 + time * (kind === "falling snow" ? 74 : 52)) % (view.h + 40) - 20;
      ctx.beginPath(); ctx.arc(x + Math.sin(time * 2 + i) * 14, y, kind === "falling snow" ? 3.4 : 2.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === "fireflies") {
    for (let i = 0; i < 46; i++) {
      const x = (i * 211 + Math.sin(time * 0.7 + i * 2.1) * 60) % view.w;
      const y = (i * 149 + Math.cos(time * 0.9 + i * 1.7) * 44) % view.h;
      ctx.fillStyle = `rgba(220,255,150,${0.35 + 0.45 * Math.abs(Math.sin(time * 2.4 + i))})`;
      ctx.beginPath(); ctx.arc(Math.abs(x), Math.abs(y), 3.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === "drifting cloud" || kind === "lake breeze" || kind === "high wind") {
    ctx.fillStyle = "rgba(255,255,255,0.17)";
    for (let i = 0; i < 7; i++) {
      const x = ((i * 431 + time * 26) % (view.w + 420)) - 210;
      const y = 60 + (i * 127) % (view.h - 160);
      ctx.beginPath();
      ctx.ellipse(x, y, 120, 30, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 70, y - 16, 84, 26, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 76, y - 8, 74, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSkyTint(ctx, view, state) {
  const d = daylight(state.clock);
  if (d < 1) {
    ctx.fillStyle = `rgba(10,20,58,${(1 - d) * 0.34})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  const t = state.clock;
  if ((t > 17 && t < 19.6) || (t > 5.4 && t < 7.6)) {
    const g = ctx.createLinearGradient(0, 0, 0, view.h);
    g.addColorStop(0, "rgba(255,130,50,0.30)");
    g.addColorStop(0.55, "rgba(255,170,80,0.10)");
    g.addColorStop(1, "rgba(120,40,90,0.16)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  }
  if (d < 0.58) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 90; i++) {
      const x = (i * 167) % view.w, y = (i * 89) % (view.h * 0.55);
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(i * 3.7));
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    // Aurora over the north.
    if (state.region.id === "frost" || state.region.id === "crown") {
      for (let band = 0; band < 3; band++) {
        ctx.strokeStyle = ["rgba(80,255,190,0.4)", "rgba(120,200,255,0.32)", "rgba(200,140,255,0.26)"][band];
        ctx.lineWidth = 30 - band * 7;
        ctx.beginPath();
        for (let x = 0; x <= view.w; x += 32) {
          const y = 74 + band * 36 + Math.sin(x * 0.006 + state.time * 0.7 + band) * 34;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export { isWater };
