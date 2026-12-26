// map-screen.js — the parchment world map and journal (M).
// One job: a clean, readable map of all nine regions — labels placed so
// nothing overlaps, the golden route drawn end to end.

import { WORLD, REGIONS, LAKE, SEA, TOWNS, LANDMARKS, CONTRACTS } from "./world-data.js";
import { ROADS } from "./terrain.js";
import { roundRect } from "./render-land.js";

// Hand-placed label anchors (map space) so names never collide.
const REGION_LABELS = {
  pines: [215, 86], crown: [555, 68], frost: [775, 70], mire: [400, 232],
  vale: [248, 490], lake: [610, 432], coast: [200, 555], dunes: [520, 585], cinder: [730, 465],
};
const TOWN_LABELS = {
  brambleford: [-58, 26], "port-ember": [64, -6], frostmere: [64, 36],
  emberwick: [64, -24], dunehaven: [0, -34], lakeshore: [-72, -18],
};
const LANDMARK_LABELS = {
  colossus: [0, -52], pyre: [0, -70], lighthouse: [76, -44], crystal: [0, 44],
  crown: [0, 44], stones: [0, -40], eldertree: [-80, -10], falls: [0, -48],
  windmill: [-40, -24], bridge: [0, 42], "shrine-dawn": [60, -44],
  "shrine-frost": [-70, -6], "shrine-ember": [0, 42], "shrine-tide": [64, 26],
  obelisk: [72, 10], arch: [0, -44],
};

export function drawWorldMap(ctx, view, state) {
  ctx.fillStyle = "rgba(8,18,34,0.82)";
  ctx.fillRect(0, 0, view.w, view.h);
  const mx = 36, my = 30, mw = 880, mh = view.h - 60;
  // Parchment.
  const g = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 120, mx + mw / 2, my + mh / 2, mw * 0.75);
  g.addColorStop(0, "#f7ead2"); g.addColorStop(1, "#e3c896");
  ctx.fillStyle = g; roundRect(ctx, mx, my, mw, mh, 22); ctx.fill();
  ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 5; roundRect(ctx, mx, my, mw, mh, 22); ctx.stroke();
  ctx.strokeStyle = "rgba(138,109,59,0.5)"; ctx.lineWidth = 2; roundRect(ctx, mx + 14, my + 14, mw - 28, mh - 28, 16); ctx.stroke();

  const sx = (mw - 70) / WORLD.w, sy = (mh - 130) / WORLD.h;
  const ox = mx + 35, oy = my + 86;
  const X = (wx) => ox + wx * sx, Y = (wy) => oy + wy * sy;

  ctx.save();
  roundRect(ctx, mx + 16, my + 16, mw - 32, mh - 32, 16); ctx.clip();
  ctx.fillStyle = "#8fce6e"; ctx.fillRect(mx, my, mw, mh);
  for (const r of REGIONS) {
    ctx.fillStyle = r.ground;
    ctx.beginPath(); ctx.ellipse(X(r.x), Y(r.y), r.r * sx * 0.85, r.r * sy * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const e of [LAKE, SEA]) {
    ctx.fillStyle = "#1b7fd4";
    ctx.beginPath(); ctx.ellipse(X(e.x), Y(e.y), e.rx * sx, e.ry * sy, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f4dc9a"; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.strokeStyle = "#c9a35f"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(X(road[0][0]), Y(road[0][1]));
    for (const p of road.slice(1)) ctx.lineTo(X(p[0]), Y(p[1]));
    ctx.stroke();
  }
  // Golden route: player to tracked contract.
  const c = CONTRACTS[state.tracked];
  ctx.strokeStyle = "#ff9d2e"; ctx.lineWidth = 5; ctx.setLineDash([11, 9]);
  ctx.beginPath(); ctx.moveTo(X(state.player.x), Y(state.player.y));
  ctx.quadraticCurveTo(X((state.player.x + c.x) / 2), Y(Math.min(state.player.y, c.y) - 260), X(c.x), Y(c.y));
  ctx.stroke(); ctx.setLineDash([]);
  // Region names, large and spaced.
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const r of REGIONS) {
    const [lx, ly] = REGION_LABELS[r.id];
    ctx.font = "900 23px Georgia, serif";
    ctx.fillStyle = "rgba(247,234,210,0.75)";
    const w = ctx.measureText(r.name.toUpperCase()).width + 24;
    roundRect(ctx, mx + lx - w / 2, my + ly - 19, w, 38, 10); ctx.fill();
    ctx.fillStyle = "#4a3520";
    ctx.fillText(r.name.toUpperCase(), mx + lx, my + ly + 1);
  }
  // Towns: house icon + name.
  for (const t of TOWNS) {
    const x = X(t.x), y = Y(t.y);
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 2.5;
    roundRect(ctx, x - 11, y - 6, 22, 17, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = t.roof;
    ctx.beginPath(); ctx.moveTo(x - 15, y - 6); ctx.lineTo(x, y - 21); ctx.lineTo(x + 15, y - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    const [dx, dy] = TOWN_LABELS[t.id] || [0, 30];
    mapLabel(ctx, t.name, x + dx, y + dy, 21, "#20344d");
  }
  // Landmarks: gold diamond + name.
  for (const l of LANDMARKS) {
    const x = X(l.x), y = Y(l.y);
    const found = state.discovered.has(l.id);
    ctx.fillStyle = found ? "#ffb02e" : "rgba(120,110,90,0.75)";
    ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 10, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    const [dx, dy] = LANDMARK_LABELS[l.id] || [0, -34];
    mapLabel(ctx, l.name.replace("The ", ""), x + dx, y + dy, 18, "#5d4037");
  }
  // Contract beacon and player.
  ctx.fillStyle = "#ff9d2e"; ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 20px Georgia, serif";
  ctx.fillText("◆", X(c.x), Y(c.y) + 1);
  const px = X(state.player.x), py = Y(state.player.y);
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.heading);
  ctx.fillStyle = "#0f766e"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-13, -12); ctx.lineTo(-7, 0); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  mapLabel(ctx, "YOU · EMBERWING", px, py + 34, 19, "#0f766e");
  // Compass rose.
  ctx.save(); ctx.translate(mx + 80, my + 94);
  ctx.fillStyle = "#8a6d3b";
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(11, 0); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#4a3520"; ctx.font = "900 26px Georgia, serif"; ctx.fillText("N", 0, -62);
  ctx.restore();
  ctx.restore();

  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 40px Georgia, serif"; ctx.fillStyle = "#4a3520";
  ctx.fillText("THE EMBERWING VALE", mx + mw / 2, my + 46);

  drawJournal(ctx, view, state, mx + mw + 24, my);
}

function mapLabel(ctx, text, x, y, size, color) {
  ctx.font = `800 ${size}px Georgia, serif`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = "rgba(247,234,210,0.88)";
  roundRect(ctx, x - w / 2, y - size * 0.72, w, size * 1.44, 8); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

function drawJournal(ctx, view, state, x, y) {
  const w = view.w - x - 30, h = view.h - 60;
  ctx.fillStyle = "rgba(9,24,42,0.92)"; roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,77,0.6)"; ctx.lineWidth = 2.5; roundRect(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  let cy = y + 42;
  ctx.font = "900 32px Georgia, serif"; ctx.fillStyle = "#ffd94d";
  ctx.fillText("JOURNAL", x + 26, cy); cy += 44;
  ctx.font = "700 20px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`Rider · Level ${state.level} · ${state.gold}g`, x + 26, cy); cy += 30;
  ctx.fillStyle = "#cfe6ff"; ctx.font = "600 19px Georgia, serif";
  ctx.fillText(`◆ ${state.shards}/60 Sun Shards`, x + 26, cy); cy += 28;
  ctx.fillText(`Landmarks ${state.discovered.size}/${LANDMARKS.length}`, x + 26, cy); cy += 40;
  ctx.font = "900 23px Georgia, serif"; ctx.fillStyle = "#ffd94d";
  ctx.fillText("CONTRACTS", x + 26, cy); cy += 36;
  for (let i = 0; i < CONTRACTS.length; i++) {
    const c = CONTRACTS[i], done = state.done.has(c.id), tracked = i === state.tracked;
    ctx.font = tracked ? "800 21px Georgia, serif" : "600 20px Georgia, serif";
    ctx.fillStyle = done ? "#7dff6a" : tracked ? "#ffffff" : "#cfe6ff";
    ctx.fillText(`${done ? "✓" : tracked ? "◆" : "◇"} ${c.title}`, x + 26, cy);
    ctx.textAlign = "right"; ctx.fillStyle = "#ffd94d"; ctx.font = "700 18px Georgia, serif";
    ctx.fillText(`${c.reward}g`, x + w - 24, cy); ctx.textAlign = "left";
    cy += 29;
  }
  cy += 14;
  ctx.font = "900 23px Georgia, serif"; ctx.fillStyle = "#ffd94d";
  ctx.fillText("HOW TO TRAVEL", x + 26, cy); cy += 36;
  ctx.font = "600 19px Georgia, serif"; ctx.fillStyle = "#ffffff";
  for (const line of [
    "On foot — WASD, Shift sprint",
    "By dragon — E rides Emberwing",
    "   over lake, sea and peaks",
    "By road — the golden route",
    "Shrines heal; click to travel",
    "M or F — close this map",
  ]) { ctx.fillText(line, x + 26, cy); cy += 26; }
}
