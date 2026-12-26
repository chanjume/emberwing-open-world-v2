// render-actors.js — the living things: the rider, Emberwing the dragon,
// townsfolk, beasts and the sailing ship. One job: characters you can read
// at thumbnail size — big silhouettes, saturated colours, clear faces.

import { roundRect, label } from "./render-land.js";

export function drawDragon(ctx, x, y, dir, time, opts = {}) {
  // Emberwing: a scarlet dragon ~380 units nose-to-tail, wings spanning 460.
  // dir = +1 faces right, -1 faces left. opts: flying, rider, scale, fire.
  const s = opts.scale || 1;
  const flap = opts.flying ? Math.sin(time * 5.2) : Math.sin(time * 1.4) * 0.25;
  const bob = opts.flying ? Math.sin(time * 5.2 + 0.6) * 9 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir * s, s);
  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath(); ctx.ellipse(0, 118 - bob, 190, 30, 0, 0, Math.PI * 2); ctx.fill();
  // Far wing (behind body).
  drawWing(ctx, -6, -34, flap, "#8e1f1f", "#c93a2e", -1);
  // Tail: long tapering curve with a spade tip.
  ctx.strokeStyle = "#c93a2e"; ctx.lineCap = "round";
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(-96, 6); ctx.quadraticCurveTo(-196, 26 + Math.sin(time * 2.4) * 12, -262, -34 + Math.sin(time * 2.4 + 1) * 18); ctx.stroke();
  ctx.fillStyle = "#ffb02e";
  ctx.save(); ctx.translate(-268, -38 + Math.sin(time * 2.4 + 1) * 18); ctx.rotate(-0.7);
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(24, 12); ctx.lineTo(0, 34); ctx.lineTo(-24, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Body.
  const bodyG = ctx.createLinearGradient(0, -64, 0, 66);
  bodyG.addColorStop(0, "#e84a35"); bodyG.addColorStop(0.55, "#c93a2e"); bodyG.addColorStop(1, "#9e2620");
  ctx.fillStyle = bodyG;
  ctx.beginPath(); ctx.ellipse(0, 0, 122, 60, -0.06, 0, Math.PI * 2); ctx.fill();
  // Golden belly plates.
  ctx.fillStyle = "#f7c65c";
  ctx.beginPath(); ctx.ellipse(16, 34, 96, 30, -0.06, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "rgba(160,90,20,0.6)"; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-56 + i * 30, 30, 17, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  // Back spines.
  ctx.fillStyle = "#ffb02e";
  for (let i = 0; i < 7; i++) {
    const sx = -92 + i * 30, sy = -48 + Math.abs(i - 3) * 5;
    ctx.beginPath(); ctx.moveTo(sx - 13, sy + 14); ctx.lineTo(sx, sy - 26); ctx.lineTo(sx + 13, sy + 14); ctx.closePath(); ctx.fill();
  }
  // Legs tucked in flight, planted when landed.
  ctx.strokeStyle = "#a82c22"; ctx.lineWidth = 27;
  const legY = opts.flying ? 62 : 96;
  ctx.beginPath(); ctx.moveTo(64, 34); ctx.lineTo(88, legY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-66, 34); ctx.lineTo(-46, legY); ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  for (const lx of [88, -46]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(lx + 4 + i * 9, legY + 8); ctx.lineTo(lx + 12 + i * 9, legY + 22); ctx.lineTo(lx + 14 + i * 9, legY + 4); ctx.closePath(); ctx.fill();
  }
  // Neck and head, held high.
  ctx.strokeStyle = "#d8402f"; ctx.lineWidth = 52;
  ctx.beginPath(); ctx.moveTo(92, -18); ctx.quadraticCurveTo(152, -58, 178, -104); ctx.stroke();
  ctx.save(); ctx.translate(196, -118); ctx.rotate(-0.08);
  ctx.fillStyle = "#e84a35";
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(48, 12, 40, 24, 0.12, 0, Math.PI * 2); ctx.fill(); // snout
  ctx.fillStyle = "#f7c65c"; ctx.beginPath(); ctx.ellipse(46, 26, 34, 13, 0.12, 0, Math.PI * 2); ctx.fill();
  // Teeth and nostril smoke.
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 17, 26); ctx.lineTo(38 + i * 17, 42); ctx.lineTo(44 + i * 17, 24); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "rgba(240,240,240,0.75)";
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(92 + i * 17, -4 - i * 13 + Math.sin(time * 3 + i) * 3, 7 + i * 4, 0, Math.PI * 2); ctx.fill(); }
  // Horns swept back, golden.
  ctx.strokeStyle = "#ffb02e"; ctx.lineCap = "round"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-26, -26); ctx.quadraticCurveTo(-72, -52, -96, -30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.quadraticCurveTo(-48, -72, -78, -62); ctx.stroke();
  // Ear frill.
  ctx.fillStyle = "#ffb02e";
  ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(-78, -30); ctx.lineTo(-62, 16); ctx.lineTo(-84, 26); ctx.lineTo(-36, 30); ctx.closePath(); ctx.fill();
  // Eye: big, amber, kind.
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(16, -14, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ff9d2e"; ctx.beginPath(); ctx.arc(19, -14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a2e"; ctx.beginPath(); ctx.ellipse(21, -14, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(16, -19, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Near wing (in front) — the great scarlet sail.
  drawWing(ctx, 4, -30, flap, "#e84a35", "#ff8a4d", 1);
  if (opts.rider) drawRiderOnDragon(ctx, time);
  if (opts.fire) drawDragonFire(ctx, time);
  ctx.restore();
}

function drawWing(ctx, x, y, flap, dark, light, side) {
  const lift = flap * 74 * side;
  ctx.save(); ctx.translate(x, y);
  const tipX = -128, tipY = -196 - lift;
  const g = ctx.createLinearGradient(0, 0, tipX, tipY);
  g.addColorStop(0, light); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(28, 6);
  ctx.quadraticCurveTo(-40, -120 - lift * 0.7, tipX, tipY);          // leading edge to wingtip
  ctx.quadraticCurveTo(-96, -108 - lift * 0.45, -112, -58 - lift * 0.3); // scalloped membrane
  ctx.quadraticCurveTo(-70, -70 - lift * 0.25, -58, -18);
  ctx.quadraticCurveTo(-24, -34, 28, 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,20,16,0.75)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(28, 6); ctx.quadraticCurveTo(-40, -120 - lift * 0.7, tipX, tipY); ctx.stroke();
  for (const [tx, ty] of [[-112, -58], [-58, -18]]) {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.quadraticCurveTo(tx * 0.55, ty - 46 - lift * 0.3, tx, ty - lift * 0.3); ctx.stroke();
  }
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.lineTo(tipX - 26, tipY - 14); ctx.lineTo(tipX + 8, tipY + 16); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawRiderOnDragon(ctx, time) {
  // The rider sits tall between the wings: teal cloak, gold circlet, red scarf.
  const bob = Math.sin(time * 5.2 + 0.6) * 4;
  ctx.save(); ctx.translate(6, -58 + bob);
  ctx.fillStyle = "#7a4a21"; roundRect(ctx, -30, 6, 62, 20, 9); ctx.fill(); // saddle
  ctx.fillStyle = "#0f766e"; // cloak streaming behind
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.quadraticCurveTo(-78, -38 + Math.sin(time * 6) * 8, -104, 8);
  ctx.quadraticCurveTo(-52, 2, -14, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#134e4a"; ctx.fillRect(-14, -16, 15, 34); ctx.fillRect(8, -16, 15, 34); // legs
  ctx.fillStyle = "#0f766e"; roundRect(ctx, -19, -62, 40, 52, 14); ctx.fill(); // torso
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-19, -26, 40, 9); // belt
  ctx.strokeStyle = "#0f766e"; ctx.lineCap = "round"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(14, -48); ctx.lineTo(46, -22); ctx.stroke(); // arm to reins
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(46, -22); ctx.quadraticCurveTo(120, -52, 168, -96); ctx.stroke();
  ctx.fillStyle = "#f4c48a"; ctx.beginPath(); ctx.arc(2, -82, 21, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = "#3b2314"; ctx.beginPath(); ctx.arc(2, -90, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); // hair
  ctx.fillStyle = "#ffd94d"; ctx.fillRect(-19, -94, 42, 8); // circlet
  ctx.fillStyle = "#ff4d6d"; ctx.beginPath(); ctx.arc(2, -90, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a2e"; ctx.beginPath(); ctx.arc(12, -80, 3.2, 0, Math.PI * 2); ctx.fill();
  // Scarf flying.
  ctx.strokeStyle = "#e23b3b"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-8, -64);
  ctx.quadraticCurveTo(-52, -74 + Math.sin(time * 7) * 9, -88, -58 + Math.sin(time * 7 + 1) * 13); ctx.stroke();
  // Sword raised toward the task.
  ctx.strokeStyle = "#dfe9f5"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-12, -50); ctx.lineTo(-38, -104); ctx.stroke();
  ctx.strokeStyle = "#ffb02e"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-22, -66); ctx.lineTo(-6, -58); ctx.stroke();
  ctx.restore();
}

function drawDragonFire(ctx, time) {
  const g = ctx.createLinearGradient(280, -106, 560, -70);
  g.addColorStop(0, "rgba(255,246,200,0.98)"); g.addColorStop(0.45, "rgba(255,150,40,0.9)"); g.addColorStop(1, "rgba(230,60,30,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(278, -118);
  ctx.quadraticCurveTo(430, -128 + Math.sin(time * 22) * 12, 570, -78);
  ctx.quadraticCurveTo(430, -48, 278, -92);
  ctx.closePath(); ctx.fill();
}

export function drawHero(ctx, x, y, dir, time, opts = {}) {
  // The rider on foot: ~96 units tall, teal cloak, lantern, sword and shield.
  const walk = opts.moving ? Math.sin(time * 11) : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath(); ctx.ellipse(0, 46, 40, 11, 0, 0, Math.PI * 2); ctx.fill();
  if (opts.lantern) {
    const g = ctx.createRadialGradient(46, -6, 4, 46, -6, 120);
    g.addColorStop(0, "rgba(255,230,150,0.85)"); g.addColorStop(1, "rgba(255,190,80,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(46, -6, 120, 0, Math.PI * 2); ctx.fill();
  }
  // Cloak.
  ctx.fillStyle = "#0f766e";
  ctx.beginPath(); ctx.moveTo(-8, -52);
  ctx.quadraticCurveTo(-52 - Math.abs(walk) * 8, -6, -40, 40);
  ctx.quadraticCurveTo(-12, 30, 2, 38); ctx.closePath(); ctx.fill();
  // Legs and boots.
  ctx.strokeStyle = "#134e4a"; ctx.lineCap = "round"; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-10 + walk * 16, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(14 - walk * 16, 40); ctx.stroke();
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(-20 + walk * 16, 36, 22, 10); ctx.fillRect(6 - walk * 16, 36, 22, 10);
  // Torso with gold belt and sun badge.
  ctx.fillStyle = "#0f766e"; roundRect(ctx, -21, -56, 44, 62, 15); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-21, -14, 44, 10);
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(2, -36, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ff9d2e"; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(2 + Math.cos(a) * 14, -36 + Math.sin(a) * 14); ctx.lineTo(2 + Math.cos(a) * 20, -36 + Math.sin(a) * 20); ctx.stroke(); }
  // Shield on the back arm.
  ctx.fillStyle = "#b8860b";
  ctx.beginPath(); ctx.moveTo(-30, -46); ctx.lineTo(-6, -46); ctx.lineTo(-8, 2); ctx.quadraticCurveTo(-18, 16, -28, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e23b3b"; ctx.beginPath(); ctx.arc(-18, -22, 9, 0, Math.PI * 2); ctx.fill();
  // Sword arm (swings when attacking).
  const swing = opts.attack ? Math.sin(Math.min(1, opts.attack) * Math.PI) * -1.7 : walk * 0.25;
  ctx.save(); ctx.translate(20, -44); ctx.rotate(swing);
  ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 20); ctx.stroke();
  ctx.strokeStyle = "#dfe9f5"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(24, 20); ctx.lineTo(66, -26); ctx.stroke();
  ctx.strokeStyle = "#ffb02e"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(16, 30); ctx.lineTo(34, 10); ctx.stroke();
  ctx.restore();
  // Head, hair, circlet, scarf.
  ctx.fillStyle = "#f4c48a"; ctx.beginPath(); ctx.arc(2, -78, 23, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3b2314"; ctx.beginPath(); ctx.arc(2, -87, 23, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
  ctx.fillRect(-21, -88, 9, 34);
  ctx.fillStyle = "#ffd94d"; ctx.fillRect(-21, -92, 46, 9);
  ctx.fillStyle = "#ff4d6d"; ctx.beginPath(); ctx.arc(2, -87, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a2e"; ctx.beginPath(); ctx.arc(13, -76, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e23b3b"; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-6, -58); ctx.quadraticCurveTo(-42, -52 + walk * 5, -62, -34 + walk * 7); ctx.stroke();
  if (opts.lantern) {
    ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(30, -30); ctx.lineTo(46, -16); ctx.stroke();
    ctx.fillStyle = "#3c2a26"; roundRect(ctx, 34, -16, 24, 30, 5); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; roundRect(ctx, 39, -11, 14, 20, 4); ctx.fill();
  }
  ctx.restore();
  if (opts.name) label(ctx, opts.name, x, y - 128, 21, "#ffe9a3");
}

export function drawNpc(ctx, npc, time) {
  const bob = Math.sin(time * 2 + npc.x) * 2.5;
  ctx.save(); ctx.translate(npc.x, npc.y + bob);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 40, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.color; roundRect(ctx, -19, -44, 38, 76, 15); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(-19, -8, 38, 8);
  ctx.fillStyle = "#f4c48a"; ctx.beginPath(); ctx.arc(0, -62, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d4037"; ctx.beginPath(); ctx.arc(0, -70, 20, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a2e"; ctx.beginPath(); ctx.arc(-7, -60, 3, 0, Math.PI * 2); ctx.arc(7, -60, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -52, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Golden "!" — this person has a contract for you.
  ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(26, -96 + Math.sin(time * 3.4) * 4, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a00"; ctx.font = "900 24px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("!", 26, -95 + Math.sin(time * 3.4) * 4);
  ctx.restore();
  label(ctx, npc.name, npc.x, npc.y + 62, 19);
}

export function drawBeast(ctx, b, time) {
  // Vale wolf / ash wraith / tide crab / dune scorpion / frost fox, by kind.
  const dir = b.dir || 1, run = Math.sin(time * 13 + b.seed * 20);
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 30, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
  const palettes = {
    wolf: ["#5b6d84", "#42536a", "#ffd94d"], wraith: ["#3a2d5c", "#241a40", "#b388ff"],
    crab: ["#e85d3a", "#c93a2e", "#1a1a2e"], scorpion: ["#b8860b", "#8a6508", "#ff4d4d"],
    fox: ["#f2f6fb", "#c9d9ea", "#4dd2ff"],
  };
  const [main, dark, eye] = palettes[b.kind] || palettes.wolf;
  if (b.kind === "crab") {
    ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, 0, 48, 30, 0, 0, Math.PI * 2); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.strokeStyle = dark; ctx.lineWidth = 11; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(sx * 36, -8); ctx.lineTo(sx * 66, -34 + run * 5 * sx); ctx.stroke();
      ctx.fillStyle = main; ctx.beginPath(); ctx.arc(sx * 72, -40 + run * 5 * sx, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(sx * 72, -58 + run * 5 * sx); ctx.lineTo(sx * 88, -40 + run * 5 * sx); ctx.lineTo(sx * 64, -34 + run * 5 * sx); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-13, -34, 10, 0, Math.PI * 2); ctx.arc(13, -34, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(-13, -34, 5, 0, Math.PI * 2); ctx.arc(13, -34, 5, 0, Math.PI * 2); ctx.fill();
  } else if (b.kind === "scorpion") {
    ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, 4, 50, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-42, -4); ctx.quadraticCurveTo(-84, -44, -58, -86); ctx.stroke();
    ctx.fillStyle = "#ff4d4d"; ctx.beginPath(); ctx.moveTo(-58, -86); ctx.lineTo(-38, -108); ctx.lineTo(-44, -76); ctx.closePath(); ctx.fill();
    for (const sx of [1]) { ctx.fillStyle = main; ctx.beginPath(); ctx.arc(62, -16, 20, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(38, -12, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Wolf / wraith / fox: four legs, big head, glowing eyes.
    ctx.strokeStyle = dark; ctx.lineWidth = 14; ctx.lineCap = "round";
    for (const [lx, ph] of [[-30, 0], [-14, 1], [24, 1], [38, 0]]) {
      ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx + Math.sin(time * 13 + ph * Math.PI) * 13, 38); ctx.stroke();
    }
    ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, -6, 56, 31, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = main; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(-50, -16); ctx.quadraticCurveTo(-84, -30 + run * 6, -96, -6 + run * 8); ctx.stroke();
    ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(58, -26, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(86, -16, 20, 13, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(76 + i * 12, -8); ctx.lineTo(82 + i * 12, 4); ctx.lineTo(88 + i * 12, -8); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(40, -44); ctx.lineTo(48, -72); ctx.lineTo(60, -46); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(62, -46); ctx.lineTo(74, -70); ctx.lineTo(82, -42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(66, -30, 6, 0, Math.PI * 2); ctx.fill();
    if (b.kind === "wraith") {
      ctx.fillStyle = "rgba(179,136,255,0.4)"; ctx.beginPath(); ctx.arc(0, -16, 74, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  if (b.hp < b.maxHp) {
    ctx.fillStyle = "rgba(10,22,38,0.75)"; roundRect(ctx, b.x - 36, b.y - 92, 72, 11, 5); ctx.fill();
    ctx.fillStyle = "#ff5d5d"; roundRect(ctx, b.x - 34, b.y - 90, 68 * Math.max(0, b.hp / b.maxHp), 7, 4); ctx.fill();
  }
}

export function drawShip(ctx, x, y, time, dir = 1) {
  // A tall ship under full sail — the coast's other way to cross the world.
  const bob = Math.sin(time * 1.5) * 6, rock = Math.sin(time * 1.1) * 0.025;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(rock); ctx.scale(dir, 1);
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 66, 190, 24, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.fillStyle = "#7a4a21";
  ctx.beginPath(); ctx.moveTo(-168, 8); ctx.lineTo(178, 8); ctx.lineTo(128, 66); ctx.lineTo(-112, 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#96602c"; ctx.fillRect(-168, -4, 346, 16);
  ctx.fillStyle = "#ffd94d";
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-118 + i * 46, 34, 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(-52, -252); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66, 0); ctx.lineTo(66, -206); ctx.stroke();
  const sail = (mx, top, w, h, stripe) => {
    ctx.fillStyle = "#fff8ea";
    ctx.beginPath(); ctx.moveTo(mx - w / 2, top);
    ctx.quadraticCurveTo(mx + w * 0.72, top + h / 2, mx - w / 2, top + h);
    ctx.quadraticCurveTo(mx, top + h - 18, mx + w / 2, top + h);
    ctx.quadraticCurveTo(mx + w * 0.72, top + h / 2, mx + w / 2, top);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripe;
    ctx.beginPath(); ctx.moveTo(mx - w / 2 + 8, top + h * 0.36);
    ctx.quadraticCurveTo(mx + w * 0.6, top + h * 0.5, mx + w / 2 - 8, top + h * 0.36);
    ctx.lineTo(mx + w / 2 - 8, top + h * 0.58);
    ctx.quadraticCurveTo(mx + w * 0.6, top + h * 0.72, mx - w / 2 + 8, top + h * 0.58);
    ctx.closePath(); ctx.fill();
  };
  sail(-52, -246, 168, 128, "#e23b3b");
  sail(-52, -112, 196, 104, "#1f6f8b");
  sail(66, -200, 132, 104, "#f2b84b");
  sail(66, -92, 150, 84, "#e23b3b");
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath(); ctx.moveTo(-52, -252); ctx.lineTo(14, -238 + Math.sin(time * 5) * 5); ctx.lineTo(-52, -222); ctx.closePath(); ctx.fill();
  ctx.restore();
}
