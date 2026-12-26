// hud.js — a slim frame around the world: title, one contract, compass,
// minimap and vitals. One job: tell the player where to go, then get out
// of the way of the view.

import { WORLD, REGIONS, LAKE, SEA, TOWNS, LANDMARKS, CONTRACTS } from "./world-data.js";
import { roundRect } from "./render-land.js";

const PANEL = "rgba(9,24,42,0.78)";
const GOLD = "#ffd94d";

export function drawHud(ctx, view, state) {
  drawTitle(ctx, view, state);
  drawQuestTracker(ctx, state);
  drawCompass(ctx, view, state);
  drawMinimap(ctx, view, state);
  drawVitals(ctx, view, state);
  drawControlsHint(ctx, view, state);
  if (state.banner) drawBanner(ctx, view, state.banner);
  if (state.dialogue) drawDialogue(ctx, view, state.dialogue);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,77,0.55)"; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
}

export function drawTitle(ctx, view, state) {
  // The name of the game, large enough to read on the contact sheet.
  const cx = view.w / 2;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 64px Georgia, serif";
  const w = ctx.measureText("EMBERWING").width + 72;
  panel(ctx, cx - w / 2, 14, w, 104);
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, "#ff8a4d"); g.addColorStop(0.5, "#ffd94d"); g.addColorStop(1, "#ff8a4d");
  ctx.fillStyle = g;
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillText("EMBERWING", cx, 56);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = "italic 700 23px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText("Ride the last dragon · wake the Colossus of Dawn", cx, 98);
}

export function drawQuestTracker(ctx, state) {
  const c = CONTRACTS[state.tracked];
  panel(ctx, 16, 14, 348, 118);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "800 19px Georgia, serif"; ctx.fillStyle = GOLD;
  ctx.fillText("◆ CONTRACT", 34, 38);
  ctx.font = "800 27px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(c.title, 34, 70);
  ctx.font = "600 19px Georgia, serif"; ctx.fillStyle = "#cfe6ff";
  const dist = Math.round(Math.hypot(c.x - state.player.x, c.y - state.player.y) / 10);
  const extra = c.kind === "shards" ? `Shards ${state.shards}/${c.need}` : `${dist} m · reward ${c.reward}g`;
  ctx.fillText(`${c.giver} · ${extra}`, 34, 102);
  // Next contracts, small.
  ctx.font = "600 17px Georgia, serif"; ctx.fillStyle = "rgba(207,230,255,0.85)";
  let shown = 0;
  for (let i = 0; i < CONTRACTS.length && shown < 2; i++) {
    if (i === state.tracked || state.done.has(CONTRACTS[i].id)) continue;
    ctx.fillText(`◇ ${CONTRACTS[i].title}`, 34, 152 + shown * 26);
    shown++;
  }
}

export function drawCompass(ctx, view, state) {
  const cx = view.w / 2, y = 140;
  panel(ctx, cx - 210, y - 19, 420, 38);
  const c = CONTRACTS[state.tracked];
  const ang = Math.atan2(c.y - state.player.y, c.x - state.player.x);
  const dirs = [["E", 0], ["SE", Math.PI / 4], ["S", Math.PI / 2], ["SW", 3 * Math.PI / 4],
                ["W", Math.PI], ["NW", -3 * Math.PI / 4], ["N", -Math.PI / 2], ["NE", -Math.PI / 4]];
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const [name, a] of dirs) {
    let d = a - state.heading;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) > 1.15) continue;
    ctx.font = name.length === 1 ? "800 22px Georgia, serif" : "700 17px Georgia, serif";
    ctx.fillStyle = name === "N" ? "#ff8a4d" : "#ffffff";
    ctx.fillText(name, cx + d * 170, y + 1);
  }
  // Golden marker toward the tracked contract.
  let d = ang - state.heading;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const mx = cx + Math.max(-196, Math.min(196, d * 170));
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.moveTo(mx, y + 12); ctx.lineTo(mx - 10, y - 4); ctx.lineTo(mx + 10, y - 4); ctx.closePath(); ctx.fill();
}

export function drawMinimap(ctx, view, state) {
  const w = 252, h = 184, x = view.w - w - 16, y = 14;
  panel(ctx, x - 6, y - 6, w + 12, h + 64);
  ctx.save();
  roundRect(ctx, x, y, w, h, 12); ctx.clip();
  ctx.fillStyle = "#57a639"; ctx.fillRect(x, y, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  for (const r of REGIONS) {
    ctx.fillStyle = r.ground;
    ctx.beginPath(); ctx.ellipse(x + r.x * sx, y + r.y * sy, r.r * sx * 0.85, r.r * sy * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const e of [LAKE, SEA]) {
    ctx.fillStyle = "#1b7fd4";
    ctx.beginPath(); ctx.ellipse(x + e.x * sx, y + e.y * sy, e.rx * sx, e.ry * sy, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Golden route on the minimap too.
  const c = CONTRACTS[state.tracked];
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x + state.player.x * sx, y + state.player.y * sy);
  ctx.lineTo(x + c.x * sx, y + c.y * sy); ctx.stroke(); ctx.setLineDash([]);
  for (const t of TOWNS) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + t.x * sx, y + t.y * sy, 4.5, 0, Math.PI * 2); ctx.fill(); }
  for (const l of LANDMARKS) { ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(x + l.x * sx, y + l.y * sy, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + c.x * sx, y + c.y * sy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a00"; ctx.font = "900 12px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("◆", x + c.x * sx, y + c.y * sy + 1);
  // Player arrow.
  const px = x + state.player.x * sx, py = y + state.player.y * sy;
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.heading);
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "800 21px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(state.region.name, x + 4, y + h + 24);
  ctx.font = "600 17px Georgia, serif"; ctx.fillStyle = "#cfe6ff";
  const hh = Math.floor(state.clock), mm = Math.floor((state.clock % 1) * 60);
  ctx.fillText(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${state.region.weather} · M map`, x + 4, y + h + 48);
}

export function drawVitals(ctx, view, state) {
  const x = 16, y = view.h - 118;
  panel(ctx, x, y, 330, 102);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "800 24px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`RIDER · Lv ${state.level}`, x + 18, y + 26);
  ctx.font = "700 19px Georgia, serif"; ctx.fillStyle = GOLD;
  ctx.textAlign = "right";
  ctx.fillText(`◆ ${state.shards} shards · ${state.gold}g`, x + 312, y + 26);
  ctx.textAlign = "left";
  bar(ctx, x + 18, y + 46, 294, 17, state.hp / state.maxHp, "#e23b3b", `${Math.ceil(state.hp)} / ${state.maxHp}`);
  bar(ctx, x + 18, y + 70, 294, 13, state.stamina, "#57b84a", "");
  bar(ctx, x + 18, y + 88, 294, 8, (state.xp % 100) / 100, "#f2b84b", "");
}

function bar(ctx, x, y, w, h, frac, color, text) {
  ctx.fillStyle = "rgba(255,255,255,0.18)"; roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); ctx.fill();
  if (text) {
    ctx.font = "800 14px Georgia, serif"; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.fillText(text, x + w / 2, y + h / 2 + 1); ctx.textAlign = "left";
  }
}

export function drawControlsHint(ctx, view, state) {
  const label = state.mounted
    ? "WASD fly · Shift dive-fast · Click fire breath · E land · M world map"
    : "WASD move · Shift sprint · Click sword · E ride Emberwing · M world map";
  ctx.font = "700 19px Georgia, serif";
  const w = ctx.measureText(label).width + 44;
  panel(ctx, view.w / 2 - w / 2, view.h - 58, w, 42);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
  ctx.fillText(label, view.w / 2, view.h - 36);
  // Progress chip, bottom right.
  const chip = `Landmarks ${state.discovered.size}/${LANDMARKS.length} · Contracts ${state.done.size}/${CONTRACTS.length}`;
  ctx.font = "700 19px Georgia, serif";
  const cw = ctx.measureText(chip).width + 40;
  panel(ctx, view.w - cw - 16, view.h - 58, cw, 42);
  ctx.fillStyle = "#ffe9a3";
  ctx.fillText(chip, view.w - cw / 2 - 16, view.h - 36);
}

export function drawBanner(ctx, view, banner) {
  ctx.font = "800 34px Georgia, serif";
  const w = ctx.measureText(banner).width + 84;
  panel(ctx, view.w / 2 - w / 2, view.h - 188, w, 62);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
  ctx.fillText(banner, view.w / 2, view.h - 156);
}

export function drawDialogue(ctx, view, d) {
  panel(ctx, view.w / 2 - 420, view.h - 236, 840, 104);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "800 25px Georgia, serif"; ctx.fillStyle = GOLD;
  ctx.fillText(d.name, view.w / 2 - 388, view.h - 204);
  ctx.font = "600 24px Georgia, serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`“${d.line}”`, view.w / 2 - 388, view.h - 164);
}
