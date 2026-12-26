// render-land.js — paints the world itself: biomes, water, roads, towns,
// and the giant landmarks you steer by. One job: the ground and its monuments.

import { WORLD, REGIONS, LAKE, SEA, TOWNS, LANDMARKS } from "./world-data.js";
import { ROADS, inEllipse } from "./terrain.js";

export function blob(ctx, x, y, r, color, squash = 0.78) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGround(ctx, cam, view, decor, time) {
  ctx.fillStyle = "#57a639";
  ctx.fillRect(cam.x - view.w / 2 - 60, cam.y - view.h / 2 - 60, view.w + 120, view.h + 120);
  for (const r of REGIONS) blob(ctx, r.x, r.y, r.r, r.ground);
  for (const r of REGIONS) blob(ctx, r.x - r.r * 0.25, r.y - r.r * 0.18, r.r * 0.55, r.dark + "55");
  // Patchwork fields near Brambleford and Dunehaven.
  const fieldCols = ["#8fce4e", "#e8d44d", "#6db84a", "#f2b84b"];
  for (let i = 0; i < 14; i++) {
    const fx = 260 + (i % 5) * 190, fy = 1640 + Math.floor(i / 5) * 150;
    ctx.fillStyle = fieldCols[i % 4] + "cc";
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.12 * ((i % 3) - 1));
    ctx.fillRect(-82, -58, 164, 116); ctx.restore();
  }
  drawWater(ctx, LAKE, time, "#1b7fd4", "#0f5fa8");
  drawWater(ctx, SEA, time, "#1470c2", "#0b4f96");
  // River from Veilwater Falls to Lake Mirra, and the outflow to Kingsroad Bridge.
  ctx.strokeStyle = "#2b93dd"; ctx.lineCap = "round";
  ctx.lineWidth = 54; path(ctx, [[1780, 560], [1840, 760], [1880, 940]]);
  ctx.lineWidth = 44; path(ctx, [[1620, 1620], [1560, 1760], [1500, 1980], [1560, 2240]]);
  // Sandy shores.
  ctx.strokeStyle = "#f4dc9a"; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 8, LAKE.ry + 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(SEA.x, SEA.y, SEA.rx + 8, SEA.ry + 8, 0, 0, Math.PI * 2); ctx.stroke();
  drawRoads(ctx);
  drawMountains(ctx, decor);
  drawDecor(ctx, cam, view, decor, time);
}

function path(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

function drawWater(ctx, e, time, light, deep) {
  const g = ctx.createRadialGradient(e.x - e.rx * 0.3, e.y - e.ry * 0.4, 60, e.x, e.y, e.rx);
  g.addColorStop(0, light); g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, rr = 0.18 + (i % 7) * 0.11;
    const x = e.x + Math.cos(a) * e.rx * rr + Math.sin(time * 0.7 + i) * 8;
    const y = e.y + Math.sin(a) * e.ry * rr;
    ctx.beginPath(); ctx.arc(x, y, 16 + (i % 4) * 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Sun glitter.
  ctx.fillStyle = "rgba(255,236,160,0.55)";
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996 + 1, rr = 0.1 + (i % 9) * 0.095;
    const x = e.x + Math.cos(a) * e.rx * rr, y = e.y + Math.sin(a) * e.ry * rr;
    ctx.fillRect(x, y + Math.sin(time * 2 + i * 1.7) * 2, 14, 3);
  }
}

function drawRoads(ctx) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const road of ROADS) {
    ctx.strokeStyle = "#c9a35f"; ctx.lineWidth = 34; path(ctx, road);
    ctx.strokeStyle = "#e6c887"; ctx.lineWidth = 24; path(ctx, road);
    ctx.strokeStyle = "rgba(255,248,220,0.8)"; ctx.lineWidth = 3;
    ctx.setLineDash([18, 22]); path(ctx, road); ctx.setLineDash([]);
  }
}

function drawMountains(ctx, decor) {
  for (const m of decor.mountains) {
    const w = 190 * m.s, h = 210 * m.s;
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(m.x, m.y + 8, w * 0.55, 22 * m.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6b7f9e";
    ctx.beginPath(); ctx.moveTo(m.x - w / 2, m.y); ctx.lineTo(m.x, m.y - h); ctx.lineTo(m.x + w / 2, m.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#54687f";
    ctx.beginPath(); ctx.moveTo(m.x, m.y - h); ctx.lineTo(m.x + w / 2, m.y); ctx.lineTo(m.x + w * 0.08, m.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(m.x - w * 0.17, m.y - h * 0.68); ctx.lineTo(m.x, m.y - h); ctx.lineTo(m.x + w * 0.17, m.y - h * 0.68);
    ctx.lineTo(m.x + w * 0.06, m.y - h * 0.6); ctx.lineTo(m.x, m.y - h * 0.68); ctx.lineTo(m.x - w * 0.07, m.y - h * 0.59);
    ctx.closePath(); ctx.fill();
  }
}

const inView = (x, y, cam, view, pad = 160) =>
  Math.abs(x - cam.x) < view.w / 2 + pad && Math.abs(y - cam.y) < view.h / 2 + pad;

function drawDecor(ctx, cam, view, decor, time) {
  for (const f of decor.flowers) if (inView(f.x, f.y, cam, view, 30)) {
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff7cc"; ctx.beginPath(); ctx.arc(f.x, f.y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  for (const t of decor.tufts) if (inView(t.x, t.y, cam, view, 30)) {
    ctx.strokeStyle = "#7fae4c"; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(t.x + i * 5, t.y); ctx.lineTo(t.x + i * 8, t.y - 14 * t.s); ctx.stroke(); }
  }
  for (const r of decor.rocks) if (inView(r.x, r.y, cam, view, 60)) {
    ctx.fillStyle = "#8d99a8";
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 20 * r.s, 13 * r.s, r.seed, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#aeb9c6";
    ctx.beginPath(); ctx.ellipse(r.x - 5 * r.s, r.y - 5 * r.s, 11 * r.s, 7 * r.s, r.seed, 0, Math.PI * 2); ctx.fill();
  }
  const trees = decor.trees.filter(t => inView(t.x, t.y, cam, view, 90)).sort((a, b) => a.y - b.y);
  for (const t of trees) drawTree(ctx, t);
}

export function drawTree(ctx, t) {
  const s = t.s;
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + 6, 26 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6d4c2f";
  ctx.fillRect(t.x - 4 * s, t.y - 18 * s, 8 * s, 20 * s);
  if (t.pine) {
    const cols = t.snow ? ["#1f6b4a", "#2a8560", "#eaf6ff"] : ["#14532d", "#1c6b3c", "#27874e"];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, y = t.y - 14 * s - i * 30 * s;
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(t.x - w / 2, y); ctx.lineTo(t.x, y - 52 * s); ctx.lineTo(t.x + w / 2, y); ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ["#2e8b3a", "#3da34a", "#57b84a"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.arc(t.x + (i - 1) * 18 * s, t.y - 38 * s - (i === 1 ? 14 * s : 0), (i === 1 ? 30 : 24) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,190,0.5)";
    ctx.beginPath(); ctx.arc(t.x - 12 * s, t.y - 58 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
    if (t.seed > 0.72) { ctx.fillStyle = "#ff5d5d"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(t.x + Math.sin(i * 2.4 + t.seed * 9) * 24 * s, t.y - 40 * s + Math.cos(i * 1.9) * 16 * s, 3.4, 0, Math.PI * 2); ctx.fill(); } }
  }
}

export function drawHouse(ctx, h, night) {
  const w = h.w, hh = w * 0.72;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(h.x + 8, h.y + hh * 0.42, w * 0.58, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f7ead2"; ctx.fillRect(h.x - w / 2, h.y - hh / 2, w, hh);
  ctx.fillStyle = "#e8d5b5"; ctx.fillRect(h.x - w / 2, h.y + hh * 0.18, w, hh * 0.32);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - w * 0.62, h.y - hh * 0.32); ctx.lineTo(h.x, h.y - hh * 1.02); ctx.lineTo(h.x + w * 0.62, h.y - hh * 0.32);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath(); ctx.moveTo(h.x - w * 0.62, h.y - hh * 0.32); ctx.lineTo(h.x, h.y - hh * 1.02); ctx.lineTo(h.x - w * 0.1, h.y - hh * 0.32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a4a21"; ctx.fillRect(h.x - 9, h.y + hh * 0.05, 18, hh * 0.45);
  ctx.fillStyle = night ? "#ffd94d" : "#9fd4e8";
  ctx.fillRect(h.x - w * 0.36, h.y - hh * 0.08, 15, 15);
  ctx.fillRect(h.x + w * 0.36 - 15, h.y - hh * 0.08, 15, 15);
  if (night) { ctx.fillStyle = "rgba(255,217,77,0.30)"; ctx.beginPath(); ctx.arc(h.x, h.y, w * 0.62, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#9a9a9a"; ctx.fillRect(h.x + w * 0.24, h.y - hh * 0.95, 12, 26);
}

export function drawTowns(ctx, cam, view, decor, night, time) {
  const houses = decor.houses.filter(h => inView(h.x, h.y, cam, view, 160)).sort((a, b) => a.y - b.y);
  for (const h of houses) drawHouse(ctx, h, night);
  for (const l of decor.lamps) if (inView(l.x, l.y, cam, view, 80)) {
    ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y - 46); ctx.stroke();
    const glow = night ? 0.85 : 0.35;
    const g = ctx.createRadialGradient(l.x, l.y - 52, 2, l.x, l.y - 52, 52);
    g.addColorStop(0, `rgba(255,220,120,${glow})`); g.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y - 52, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(l.x, l.y - 52, 8, 0, Math.PI * 2); ctx.fill();
  }
  for (const t of TOWNS) if (inView(t.x, t.y, cam, view, 340)) {
    // Banner pole at the town heart.
    ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(t.x, t.y + 30); ctx.lineTo(t.x, t.y - 96); ctx.stroke();
    const wave = Math.sin(time * 3 + t.x) * 6;
    ctx.fillStyle = "#d42b2b";
    ctx.beginPath(); ctx.moveTo(t.x, t.y - 96); ctx.lineTo(t.x + 58, t.y - 82 + wave); ctx.lineTo(t.x, t.y - 62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(t.x + 18, t.y - 80 + wave * 0.4, 8, 0, Math.PI * 2); ctx.fill();
    label(ctx, t.name, t.x, t.y + 74, 25, "#ffffff");
  }
}

export function label(ctx, text, x, y, size = 22, color = "#fff") {
  ctx.font = `700 ${size}px Georgia, serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = "rgba(10,22,38,0.72)";
  roundRect(ctx, x - w / 2, y - size * 0.78, w, size * 1.56, 10); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 1);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- Giant landmarks: the silhouettes that pull you across the map ----------

export function drawLandmarks(ctx, cam, view, time, night) {
  const sorted = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const l of sorted) {
    if (!inView(l.x, l.y, cam, view, 620)) continue;
    switch (l.kind) {
      case "colossus": drawColossus(ctx, l.x, l.y, time); break;
      case "volcano": drawVolcano(ctx, l.x, l.y, time); break;
      case "lighthouse": drawLighthouse(ctx, l.x, l.y, time, night); break;
      case "crystal": drawCrystal(ctx, l.x, l.y, time); break;
      case "crown": drawSunkenCrown(ctx, l.x, l.y, time); break;
      case "stones": drawStandingStones(ctx, l.x, l.y); break;
      case "eldertree": drawElderTree(ctx, l.x, l.y, time); break;
      case "falls": drawFalls(ctx, l.x, l.y, time); break;
      case "windmill": drawWindmill(ctx, l.x, l.y, time); break;
      case "bridge": drawBridge(ctx, l.x, l.y); break;
      case "shrine": drawShrine(ctx, l.x, l.y, time); break;
      case "obelisk": drawObelisk(ctx, l.x, l.y); break;
      case "arch": drawDragonboneArch(ctx, l.x, l.y); break;
    }
  }
}

export function drawColossus(ctx, x, y, time) {
  // Kneeling stone king in the lake, ~500 units tall, gold crown, sun in hand.
  ctx.fillStyle = "rgba(6,40,80,0.35)";
  ctx.beginPath(); ctx.ellipse(x, y + 150, 250, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(x, y + 150, 190 + i * 46 + Math.sin(time * 1.4 + i) * 7, 30 + i * 11, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const stone = "#7d8ea3", stoneD = "#5b6d84", stoneL = "#a7b8cc";
  // Kneeling legs in the water.
  ctx.fillStyle = stoneD;
  ctx.beginPath(); ctx.ellipse(x - 95, y + 118, 105, 52, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 105, y + 122, 95, 48, 0.3, 0, Math.PI * 2); ctx.fill();
  // Torso: broad trapezoid with carved sun disc.
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x - 118, y + 130); ctx.lineTo(x - 88, y - 150); ctx.lineTo(x + 88, y - 150); ctx.lineTo(x + 118, y + 130);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = stoneD;
  ctx.beginPath(); ctx.moveTo(x + 30, y - 150); ctx.lineTo(x + 88, y - 150); ctx.lineTo(x + 118, y + 130); ctx.lineTo(x + 44, y + 130); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(30,45,65,0.45)"; ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 100 + i * 8, y - 90 + i * 52); ctx.lineTo(x + 100 - i * 8, y - 90 + i * 52); ctx.stroke(); }
  // Golden sun disc on the chest — the bell you ring.
  const pulse = 1 + Math.sin(time * 2.2) * 0.05;
  const g = ctx.createRadialGradient(x, y - 40, 6, x, y - 40, 86 * pulse);
  g.addColorStop(0, "rgba(255,240,170,0.95)"); g.addColorStop(0.55, "rgba(255,190,60,0.75)"); g.addColorStop(1, "rgba(255,150,40,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 40, 86 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(x, y - 40, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ff9d2e"; ctx.lineWidth = 7;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + time * 0.15;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 52, y - 40 + Math.sin(a) * 52);
    ctx.lineTo(x + Math.cos(a) * 72, y - 40 + Math.sin(a) * 72);
    ctx.stroke();
  }
  // Right arm resting on knee; left arm raised toward the rider, holding
  // a blazing sun orb — the hand the golden route leads you to.
  ctx.strokeStyle = stone; ctx.lineCap = "round"; ctx.lineWidth = 52;
  ctx.beginPath(); ctx.moveTo(x + 92, y - 128); ctx.lineTo(x + 168, y + 10); ctx.lineTo(x + 128, y + 108); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 92, y - 128); ctx.lineTo(x - 196, y - 216); ctx.lineTo(x - 232, y - 322); ctx.stroke();
  ctx.strokeStyle = stoneD; ctx.lineWidth = 52;
  ctx.beginPath(); ctx.moveTo(x - 108, y - 118); ctx.lineTo(x - 206, y - 208); ctx.stroke();
  const sunX = x - 238, sunY = y - 356;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  sg.addColorStop(0, "rgba(255,250,200,1)"); sg.addColorStop(0.4, "rgba(255,205,70,0.85)"); sg.addColorStop(1, "rgba(255,150,40,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 150, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe873"; ctx.beginPath(); ctx.arc(sunX, sunY, 56, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffb02e"; ctx.lineWidth = 10;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - time * 0.25;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 66, sunY + Math.sin(a) * 66);
    ctx.lineTo(sunX + Math.cos(a) * 96, sunY + Math.sin(a) * 96);
    ctx.stroke();
  }
  // Head with glowing eyes and a huge gold crown.
  ctx.fillStyle = stoneL;
  roundRect(ctx, x - 58, y - 262, 116, 122, 34); ctx.fill();
  ctx.fillStyle = stoneD; roundRect(ctx, x + 18, y - 262, 40, 122, 20); ctx.fill();
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(x - 26, y - 186, 11, 0, Math.PI * 2); ctx.arc(x + 26, y - 186, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,217,77,0.35)";
  ctx.beginPath(); ctx.arc(x - 26, y - 186, 24, 0, Math.PI * 2); ctx.arc(x + 26, y - 186, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#42536a"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 30, y - 148); ctx.lineTo(x + 30, y - 148); ctx.stroke();
  // Crown.
  ctx.fillStyle = "#ffb02e";
  ctx.beginPath();
  ctx.moveTo(x - 78, y - 252);
  for (let i = 0; i < 5; i++) {
    const cx = x - 78 + i * 39;
    ctx.lineTo(cx + 12, y - 252 - (i === 2 ? 92 : 62));
    ctx.lineTo(cx + 26, y - 252);
  }
  ctx.lineTo(x + 78, y - 214); ctx.lineTo(x - 78, y - 214); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffcf4d"; ctx.fillRect(x - 78, y - 226, 156, 16);
  const gems = ["#ff4d6d", "#4dd2ff", "#7dff6a", "#b388ff", "#ff8a4d"];
  for (let i = 0; i < 5; i++) { ctx.fillStyle = gems[i]; ctx.beginPath(); ctx.arc(x - 52 + i * 26, y - 218, 8, 0, Math.PI * 2); ctx.fill(); }
  // Moss and birds for scale.
  ctx.fillStyle = "rgba(70,160,80,0.8)";
  ctx.beginPath(); ctx.ellipse(x - 96, y - 138, 44, 18, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#20344d"; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const bx = x + 150 + i * 58 + Math.sin(time + i * 2) * 12, by = y - 360 + (i % 3) * 34;
    ctx.beginPath(); ctx.arc(bx - 11, by, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.arc(bx + 11, by, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
}

export function drawVolcano(ctx, x, y, time) {
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(x, y + 130, 330, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a3230";
  ctx.beginPath(); ctx.moveTo(x - 340, y + 140); ctx.lineTo(x - 70, y - 300); ctx.lineTo(x + 70, y - 300); ctx.lineTo(x + 340, y + 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#382625";
  ctx.beginPath(); ctx.moveTo(x + 10, y - 300); ctx.lineTo(x + 70, y - 300); ctx.lineTo(x + 340, y + 140); ctx.lineTo(x + 90, y + 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ff6a1f"; ctx.beginPath(); ctx.ellipse(x, y - 300, 74, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.ellipse(x, y - 302, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ff7a26"; ctx.lineCap = "round";
  for (const [dx, w] of [[-46, 17], [8, 22], [58, 13]]) {
    ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(x + dx, y - 288);
    ctx.quadraticCurveTo(x + dx * 2.2, y - 90, x + dx * 3.4, y + 132);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 8, y - 288); ctx.quadraticCurveTo(x + 18, y - 90, x + 30, y + 132); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const p = (time * 0.12 + i / 16) % 1;
    ctx.fillStyle = `rgba(255,${140 + Math.floor(p * 80)},60,${0.9 - p * 0.7})`;
    ctx.beginPath(); ctx.arc(x + Math.sin(i * 7.3 + time) * 40 * p, y - 316 - p * 230, 7 - p * 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(90,80,80,0.55)";
  for (let i = 0; i < 5; i++) {
    const p = (time * 0.05 + i / 5) % 1;
    ctx.beginPath(); ctx.arc(x + p * 190, y - 350 - p * 170, 34 + p * 62, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLighthouse(ctx, x, y, time, night) {
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y + 96, 120, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7d8ea3"; ctx.beginPath(); ctx.ellipse(x, y + 84, 112, 40, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#e23b3b" : "#ffffff";
    const wBot = 92 - i * 9, wTop = 92 - (i + 1) * 9, yBot = y + 84 - i * 74, yTop = yBot - 74;
    ctx.beginPath(); ctx.moveTo(x - wBot / 2, yBot); ctx.lineTo(x - wTop / 2, yTop); ctx.lineTo(x + wTop / 2, yTop); ctx.lineTo(x + wBot / 2, yBot); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#20344d"; ctx.fillRect(x - 40, y - 322, 80, 18);
  ctx.fillStyle = "#ffd94d"; ctx.fillRect(x - 27, y - 368, 54, 46);
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath(); ctx.moveTo(x - 42, y - 368); ctx.lineTo(x, y - 424); ctx.lineTo(x + 42, y - 368); ctx.closePath(); ctx.fill();
  const beam = night ? 0.5 : 0.28;
  const a = Math.sin(time * 0.45) * 0.5 - 0.35;
  const g = ctx.createLinearGradient(x, y - 345, x + Math.cos(a) * 620, y - 345 + Math.sin(a) * 620);
  g.addColorStop(0, `rgba(255,240,170,${beam})`); g.addColorStop(1, "rgba(255,240,170,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y - 345);
  ctx.lineTo(x + Math.cos(a - 0.11) * 620, y - 345 + Math.sin(a - 0.11) * 620);
  ctx.lineTo(x + Math.cos(a + 0.11) * 620, y - 345 + Math.sin(a + 0.11) * 620);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,170,0.8)"; ctx.beginPath(); ctx.arc(x, y - 345, 34, 0, Math.PI * 2); ctx.fill();
}

export function drawCrystal(ctx, x, y, time) {
  const glow = ctx.createRadialGradient(x, y - 170, 20, x, y - 170, 330);
  glow.addColorStop(0, "rgba(140,230,255,0.55)"); glow.addColorStop(1, "rgba(140,230,255,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 170, 330, 0, Math.PI * 2); ctx.fill();
  const shards = [[0, 430, 92, "#29b6f0"], [-118, 280, 58, "#0e8fd0"], [118, 310, 64, "#63d8ff"], [-196, 170, 40, "#38c8f8"], [198, 190, 44, "#159cd8"]];
  for (const [dx, h, w, c] of shards) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x + dx - w / 2, y + 90); ctx.lineTo(x + dx, y + 90 - h); ctx.lineTo(x + dx + w / 2, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.moveTo(x + dx - w / 2, y + 90); ctx.lineTo(x + dx, y + 90 - h); ctx.lineTo(x + dx - w * 0.08, y + 90); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 22; i++) {
    const sx = x + Math.sin(i * 12.9 + time * 0.8) * 230, sy = y - 60 - ((i * 67 + time * 26) % 380);
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3 + i);
    ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawSunkenCrown(ctx, x, y, time) {
  const bob = Math.sin(time * 1.3) * 6;
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y + 34, 120 + Math.sin(time * 1.6) * 10, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(255,190,60,0.35)"; ctx.beginPath(); ctx.arc(x, y - 20 + bob, 108, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb02e";
  ctx.beginPath();
  ctx.moveTo(x - 86, y + 18 + bob);
  for (let i = 0; i < 5; i++) { const cx = x - 86 + i * 43; ctx.lineTo(cx + 14, y + 18 + bob - (i === 2 ? 96 : 64)); ctx.lineTo(cx + 30, y + 18 + bob); }
  ctx.lineTo(x + 86, y + 48 + bob); ctx.lineTo(x - 86, y + 48 + bob); ctx.closePath(); ctx.fill();
  const gems = ["#ff4d6d", "#4dd2ff", "#7dff6a", "#b388ff", "#ff8a4d"];
  for (let i = 0; i < 5; i++) { ctx.fillStyle = gems[i]; ctx.beginPath(); ctx.arc(x - 56 + i * 28, y + 32 + bob, 9, 0, Math.PI * 2); ctx.fill(); }
}

export function drawStandingStones(ctx, x, y) {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, sx = x + Math.cos(a) * 150, sy = y + Math.sin(a) * 88;
    const h = 92 + (i % 3) * 26;
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(sx + 8, sy + 8, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#7d8ea3" : "#93a6bb";
    roundRect(ctx, sx - 24, sy - h, 48, h, 14); ctx.fill();
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(sx, sy - h + 26, 7, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawElderTree(ctx, x, y, time) {
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x + 16, y + 66, 170, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6d4c2f";
  ctx.beginPath(); ctx.moveTo(x - 56, y + 70); ctx.quadraticCurveTo(x - 34, y - 120, x - 18, y - 210);
  ctx.lineTo(x + 30, y - 210); ctx.quadraticCurveTo(x + 44, y - 100, x + 62, y + 70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a3520"; roundRect(ctx, x - 26, y - 46, 52, 116, 24); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x + 14, y + 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(x - 34, y - 96, 15, 0, Math.PI * 2); ctx.arc(x + 38, y - 130, 13, 0, Math.PI * 2); ctx.fill();
  const greens = ["#1c6b3c", "#27874e", "#3da34a", "#57b84a"];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = i === 0 ? 0 : 108;
    ctx.fillStyle = greens[i % 4];
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 268 + Math.sin(a) * r * 0.55 + Math.sin(time + i) * 3, i === 0 ? 128 : 82, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ff8a4d";
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 5.1) * 150, y - 268 + Math.cos(i * 3.7) * 74, 7, 0, Math.PI * 2); ctx.fill(); }
}

export function drawFalls(ctx, x, y, time) {
  ctx.fillStyle = "#6b7f9e";
  ctx.beginPath(); ctx.moveTo(x - 210, y + 130); ctx.lineTo(x - 90, y - 190); ctx.lineTo(x + 90, y - 190); ctx.lineTo(x + 210, y + 130); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 90, y - 190); ctx.lineTo(x, y - 268); ctx.lineTo(x + 90, y - 190); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(x, y - 180, x, y + 150);
  g.addColorStop(0, "#cfeeff"); g.addColorStop(1, "#4db8e8");
  ctx.fillStyle = g; ctx.fillRect(x - 42, y - 182, 84, 322);
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const lx = x - 30 + i * 15, off = (time * 190 + i * 63) % 300;
    ctx.beginPath(); ctx.moveTo(lx, y - 170 + off); ctx.lineTo(lx, y - 120 + off); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x - 70 + i * 18, y + 146 + Math.sin(time * 4 + i) * 5, 17, 0, Math.PI * 2); ctx.fill(); }
  // Rainbow in the spray.
  const cols = ["#ff5d5d", "#ffb02e", "#ffd94d", "#57b84a", "#4db8e8"];
  cols.forEach((c, i) => {
    ctx.strokeStyle = c + "aa"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y + 150, 150 - i * 11, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  });
}

export function drawWindmill(ctx, x, y, time) {
  ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(x + 10, y + 92, 84, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f7ead2";
  ctx.beginPath(); ctx.moveTo(x - 56, y + 92); ctx.lineTo(x - 34, y - 130); ctx.lineTo(x + 34, y - 130); ctx.lineTo(x + 56, y + 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(x - 46, y - 130); ctx.lineTo(x, y - 196); ctx.lineTo(x + 46, y - 130); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a4a21"; ctx.fillRect(x - 15, y + 34, 30, 58);
  ctx.save(); ctx.translate(x, y - 118); ctx.rotate(time * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-9, -168, 42, 158);
    ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 5; ctx.strokeRect(-9, -168, 42, 158);
  }
  ctx.restore();
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x, y - 118, 15, 0, Math.PI * 2); ctx.fill();
}

export function drawBridge(ctx, x, y) {
  ctx.fillStyle = "#9a7b52"; roundRect(ctx, x - 190, y - 44, 380, 88, 18); ctx.fill();
  ctx.fillStyle = "#b89468"; roundRect(ctx, x - 190, y - 44, 380, 30, 14); ctx.fill();
  ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 190, y - 52); ctx.lineTo(x + 190, y - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 190, y + 52); ctx.lineTo(x + 190, y + 52); ctx.stroke();
  for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(x - 190 + i * 47.5, y - 52); ctx.lineTo(x - 190 + i * 47.5, y - 18); ctx.stroke(); }
  for (const dx of [-150, 150]) {
    ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(x + dx, y - 66, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,217,77,0.3)"; ctx.beginPath(); ctx.arc(x + dx, y - 66, 30, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawShrine(ctx, x, y, time) {
  ctx.fillStyle = "rgba(255,220,120,0.28)"; ctx.beginPath(); ctx.arc(x, y - 30, 92 + Math.sin(time * 2) * 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8dcc0"; roundRect(ctx, x - 58, y + 26, 116, 26, 8); ctx.fill();
  for (const dx of [-44, 44]) { ctx.fillStyle = "#d9c9a3"; ctx.fillRect(x + dx - 10, y - 96, 20, 124); }
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(x - 84, y - 92); ctx.quadraticCurveTo(x, y - 168, x + 84, y - 92);
  ctx.quadraticCurveTo(x, y - 118, x - 84, y - 92); ctx.fill();
  const g = ctx.createRadialGradient(x, y - 34, 3, x, y - 34, 56);
  g.addColorStop(0, "rgba(255,246,200,1)"); g.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 34, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(x, y - 34 + Math.sin(time * 2.4) * 5, 17, 0, Math.PI * 2); ctx.fill();
}

export function drawObelisk(ctx, x, y) {
  ctx.fillStyle = "rgba(120,80,20,0.35)";
  ctx.beginPath(); ctx.moveTo(x, y + 70); ctx.lineTo(x + 330, y + 150); ctx.lineTo(x + 356, y + 118); ctx.lineTo(x + 26, y + 56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9a35f";
  ctx.beginPath(); ctx.moveTo(x - 34, y + 72); ctx.lineTo(x - 20, y - 220); ctx.lineTo(x, y - 282); ctx.lineTo(x + 20, y - 220); ctx.lineTo(x + 34, y + 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a87f3d";
  ctx.beginPath(); ctx.moveTo(x, y - 282); ctx.lineTo(x + 20, y - 220); ctx.lineTo(x + 34, y + 72); ctx.lineTo(x + 6, y + 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4dd2ff"; ctx.beginPath(); ctx.arc(x, y - 238, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a5a21";
  for (let i = 0; i < 5; i++) ctx.fillRect(x - 13, y - 180 + i * 46, 26, 8);
}

export function drawDragonboneArch(ctx, x, y) {
  ctx.strokeStyle = "#f2ead8"; ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const dx = -190 + i * 76, h = 190 - Math.abs(i - 2.5) * 26;
    ctx.lineWidth = 21;
    ctx.beginPath(); ctx.moveTo(x + dx, y + 74); ctx.quadraticCurveTo(x + dx + 16, y + 74 - h, x + dx + 58, y + 30 - h * 0.55); ctx.stroke();
  }
  ctx.fillStyle = "#f2ead8";
  ctx.beginPath(); ctx.ellipse(x + 268, y + 46, 76, 42, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3c2a26"; ctx.beginPath(); ctx.arc(x + 292, y + 30, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#f2ead8"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(x + 238, y + 8); ctx.lineTo(x + 196, y - 66); ctx.stroke();
}

export function drawShards(ctx, cam, view, decor, time) {
  for (const s of decor.shards) {
    if (s.taken || !inView(s.x, s.y, cam, view, 70)) continue;
    const bob = Math.sin(time * 2.6 + s.seed * 9) * 7;
    const g = ctx.createRadialGradient(s.x, s.y - 26 + bob, 2, s.x, s.y - 26 + bob, 44);
    g.addColorStop(0, "rgba(255,240,170,0.9)"); g.addColorStop(1, "rgba(255,180,60,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y - 26 + bob, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffcf4d";
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 52 + bob); ctx.lineTo(s.x + 15, s.y - 26 + bob); ctx.lineTo(s.x, s.y + bob); ctx.lineTo(s.x - 15, s.y - 26 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.moveTo(s.x, s.y - 52 + bob); ctx.lineTo(s.x + 7, s.y - 26 + bob); ctx.lineTo(s.x, s.y + bob); ctx.lineTo(s.x - 7, s.y - 26 + bob); ctx.closePath(); ctx.fill();
  }
}

export function drawGoldenRoute(ctx, from, to, time) {
  // The dotted golden route: the single line that leads the eye to the task.
  const mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 130;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * mx + t * t * to.x;
    const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * my + t * t * to.y;
    const pulse = 0.65 + 0.35 * Math.sin(time * 4 - i * 0.55);
    ctx.fillStyle = `rgba(255,205,60,${0.95 * pulse})`;
    ctx.beginPath(); ctx.arc(x, y, 8.5 - t * 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,230,0.9)";
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Destination beacon.
  const g = ctx.createLinearGradient(to.x, to.y - 320, to.x, to.y);
  g.addColorStop(0, "rgba(255,220,110,0)"); g.addColorStop(1, "rgba(255,220,110,0.55)");
  ctx.fillStyle = g; ctx.fillRect(to.x - 17, to.y - 320, 34, 320);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath();
  ctx.moveTo(to.x, to.y - 58 + Math.sin(time * 3) * 7);
  ctx.lineTo(to.x + 19, to.y - 30 + Math.sin(time * 3) * 7);
  ctx.lineTo(to.x, to.y - 4 + Math.sin(time * 3) * 7);
  ctx.lineTo(to.x - 19, to.y - 30 + Math.sin(time * 3) * 7);
  ctx.closePath(); ctx.fill();
}
