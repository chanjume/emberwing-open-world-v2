// world-data.js — every named place, person and promise in Emberwing.
// One job: the static catalogue of the world. Rendering and rules read it.

export const WORLD = { w: 3600, h: 2600, name: "The Emberwing Vale" };

export const REGIONS = [
  { id: "vale",    name: "Verdant Vale",    x: 760,  y: 1420, r: 780, ground: "#57a639", dark: "#3f8229", banner: "#ffd94d", weather: "drifting cloud" },
  { id: "pines",   name: "Whisper Pines",   x: 620,  y: 460,  r: 700, ground: "#2e7d4f", dark: "#1f5c39", banner: "#9fe8b0", weather: "pine mist" },
  { id: "crown",   name: "Crownfall Reach", x: 1780, y: 380,  r: 720, ground: "#7ab648", dark: "#578a30", banner: "#ffe9a3", weather: "high wind" },
  { id: "frost",   name: "Frostspire",      x: 3020, y: 440,  r: 760, ground: "#dceefb", dark: "#a9cbe8", banner: "#bfe9ff", weather: "falling snow" },
  { id: "lake",    name: "Lake Mirra",      x: 1880, y: 1260, r: 760, ground: "#6db84a", dark: "#4c8f31", banner: "#7fd4ff", weather: "lake breeze" },
  { id: "coast",   name: "Ember Coast",     x: 640,  y: 2220, r: 720, ground: "#e8c877", dark: "#c9a24e", banner: "#ffb35c", weather: "sea spray" },
  { id: "dunes",   name: "Sun Dunes",       x: 1780, y: 2280, r: 720, ground: "#f2cf7e", dark: "#d9a94f", banner: "#ffdf8a", weather: "heat shimmer" },
  { id: "cinder",  name: "Cinder Wastes",   x: 3040, y: 2120, r: 800, ground: "#5a4038", dark: "#3c2a26", banner: "#ff8a4d", weather: "ashfall" },
  { id: "mire",    name: "Lantern Mire",    x: 1180, y: 820,  r: 560, ground: "#4d8f5a", dark: "#356b41", banner: "#c6ff9e", weather: "fireflies" },
];

export const LAKE = { x: 1880, y: 1300, rx: 640, ry: 400 };
export const SEA = { x: 120, y: 2380, rx: 620, ry: 510 };

export const TOWNS = [
  { id: "brambleford", name: "Brambleford", x: 720,  y: 1520, region: "Verdant Vale", mayor: "Mayor Odessa", trade: "orchards & cider", roof: "#c0392b", houses: 9 },
  { id: "port-ember",  name: "Port Ember",  x: 760,  y: 2160, region: "Ember Coast",  mayor: "Harbourmaster Tam", trade: "sails & salt", roof: "#1f6f8b", houses: 8 },
  { id: "frostmere",   name: "Frostmere",   x: 2880, y: 560,  region: "Frostspire",   mayor: "Elder Sanna", trade: "furs & iceglass", roof: "#33549e", houses: 7 },
  { id: "emberwick",   name: "Emberwick",   x: 2620, y: 2280, region: "Cinder Wastes", mayor: "Forgemistress Rua", trade: "obsidian & iron", roof: "#7a2d1d", houses: 7 },
  { id: "dunehaven",   name: "Dunehaven",   x: 1780, y: 2220, region: "Sun Dunes",    mayor: "Caravaneer Ilya", trade: "spice & glass", roof: "#b8860b", houses: 7 },
  { id: "lakeshore",   name: "Mirra Landing", x: 1220, y: 1080, region: "Lake Mirra", mayor: "Ferryman Cole", trade: "ferries & nets", roof: "#2e7d6b", houses: 5 },
];

export const LANDMARKS = [
  { id: "colossus",  name: "The Colossus of Dawn", x: 2420, y: 1180, kind: "colossus", blurb: "A stone king kneels in the lake, holding the first sunrise in one hand." },
  { id: "pyre",      name: "Mount Pyre",           x: 3180, y: 1980, kind: "volcano",  blurb: "The mountain that forged Emberwing's egg. It still breathes." },
  { id: "lighthouse",name: "Ember Lighthouse",     x: 430,  y: 1980, kind: "lighthouse", blurb: "Its lamp has not gone out in ninety years. Ships steer by it." },
  { id: "crystal",   name: "The Frostspire Crystal", x: 3260, y: 330, kind: "crystal", blurb: "A shard of winter sky, taller than any tower, singing in the wind." },
  { id: "crown",     name: "The Sunken Crown",     x: 1880, y: 1300, kind: "crown",    blurb: "The old queen's crown rests under Lake Mirra, still glowing." },
  { id: "stones",    name: "Nine Standing Stones", x: 620,  y: 430,  kind: "stones",   blurb: "Nine stones, nine regions, one old promise." },
  { id: "eldertree", name: "The Hollow Elder Tree", x: 980, y: 760,  kind: "eldertree", blurb: "A tree with a door, a chimney, and opinions." },
  { id: "falls",     name: "Veilwater Falls",      x: 1780, y: 560,  kind: "falls",    blurb: "A white curtain falling from Crownfall Reach into the vale." },
  { id: "windmill",  name: "Bramble Windmill",     x: 470,  y: 1330, kind: "windmill", blurb: "It grinds flour, gossip, and occasionally a hero's hat." },
  { id: "bridge",    name: "Kingsroad Bridge",     x: 1560, y: 1760, kind: "bridge",   blurb: "The old kingsroad crosses the Mirra outflow here." },
  { id: "shrine-dawn", name: "Shrine of First Light", x: 2180, y: 880, kind: "shrine", blurb: "Rest here. The dawn remembers you." },
  { id: "shrine-frost", name: "Shrine of Quiet Snow", x: 2720, y: 300, kind: "shrine", blurb: "Rest here. The snow keeps your secrets." },
  { id: "shrine-ember", name: "Shrine of Last Embers", x: 2900, y: 2380, kind: "shrine", blurb: "Rest here. The embers keep you warm." },
  { id: "shrine-tide", name: "Shrine of the Tide", x: 520, y: 2380, kind: "shrine", blurb: "Rest here. The tide brings things back." },
  { id: "obelisk",   name: "The Dune Obelisk",     x: 2050, y: 2080, kind: "obelisk",  blurb: "Its shadow points at water that is not there. Yet." },
  { id: "arch",      name: "Dragonbone Arch",      x: 2620, y: 1560, kind: "arch",     blurb: "Ribs of a dragon older than the kingdom, spanning the road." },
];

export const CONTRACTS = [
  { id: "wake-colossus", title: "Wake the Colossus", giver: "Mayor Odessa", x: 2420, y: 1180, reward: 300, kind: "reach", text: "Fly to the Colossus of Dawn and ring the sunrise bell in its hand." },
  { id: "first-flight", title: "First Flight", giver: "Elder Brann", x: 1220, y: 1080, reward: 60, kind: "reach", text: "Ride Emberwing to Mirra Landing on the west shore." },
  { id: "lighthouse-lamp", title: "Keep the Lamp Lit", giver: "Harbourmaster Tam", x: 430, y: 1980, reward: 90, kind: "reach", text: "Reach the Ember Lighthouse before the storm season." },
  { id: "crystal-song", title: "Hear the Crystal Sing", giver: "Elder Sanna", x: 3260, y: 330, reward: 140, kind: "reach", text: "Stand beneath the Frostspire Crystal and listen." },
  { id: "pyre-heart", title: "Heart of Mount Pyre", giver: "Forgemistress Rua", x: 3180, y: 1980, reward: 180, kind: "reach", text: "Circle Mount Pyre where Emberwing was born." },
  { id: "sun-shards", title: "Sixty Sun Shards", giver: "Elder Brann", x: 720, y: 1520, reward: 120, kind: "shards", need: 12, text: "Gather Sun Shards scattered across the nine regions." },
  { id: "nine-stones", title: "The Nine Stones", giver: "Warden Yew", x: 620, y: 430, reward: 80, kind: "reach", text: "Visit the Nine Standing Stones in Whisper Pines." },
  { id: "dune-water", title: "Water Under Sand", giver: "Caravaneer Ilya", x: 2050, y: 2080, reward: 100, kind: "reach", text: "Follow the Dune Obelisk's shadow to hidden water." },
];

export const NPCS = [
  { name: "Mayor Odessa", x: 760, y: 1480, color: "#c0392b", line: "The Colossus sleeps, rider. Wake it gently — it startles." },
  { name: "Elder Brann", x: 680, y: 1560, color: "#5d4037", line: "Emberwing chose you. Dragons are never wrong about people." },
  { name: "Harbourmaster Tam", x: 800, y: 2120, color: "#1f6f8b", line: "Wind's fair for the lighthouse. Mind the gulls, they steal hats." },
  { name: "Elder Sanna", x: 2920, y: 520, color: "#33549e", line: "The crystal sings lower every winter. Something is coming." },
  { name: "Forgemistress Rua", x: 2660, y: 2240, color: "#7a2d1d", line: "Bring me obsidian and I'll shoe a dragon. Kidding. Mostly." },
  { name: "Ferryman Cole", x: 1260, y: 1040, color: "#2e7d6b", line: "Why ferry when you can fly? Tradition. And soup." },
  { name: "Warden Yew", x: 660, y: 470, color: "#2e7d4f", line: "Count the stones. If you reach ten, run." },
  { name: "Caravaneer Ilya", x: 1820, y: 2180, color: "#b8860b", line: "The dunes move. The obelisk doesn't. Trust the obelisk." },
];

export const FEATS = [
  "First Flight", "Lake Crosser", "Storm Rider", "Shard Hunter", "Colossus Waker",
  "Snow Walker", "Ash Walker", "Dune Runner", "Stone Counter", "Lamp Keeper",
  "Dragon Friend", "Nine Regions",
];

export function regionAt(x, y) {
  let best = REGIONS[0], bd = Infinity;
  for (const r of REGIONS) {
    const d = (x - r.x) ** 2 + (y - r.y) ** 2;
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}
