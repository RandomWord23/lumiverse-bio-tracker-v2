// src/shared/defaults.ts
var CANONICAL_GEAR_ZONES = [
  "head",
  "neck",
  "back",
  "outerwear",
  "top",
  "underwear_top",
  "hands",
  "bottoms",
  "underwear_bottom",
  "socks",
  "shoes",
  "accessory",
  "internal"
];
var GEAR_ZONE_META = {
  head: { label: "Head", icon: "\u{1F3A9}", order: 0 },
  neck: { label: "Neck", icon: "\u{1F4FF}", order: 1 },
  back: { label: "Back", icon: "\u{1F392}", order: 2 },
  outerwear: { label: "Outerwear", icon: "\u{1F9E5}", order: 3 },
  top: { label: "Top", icon: "\u{1F455}", order: 4 },
  underwear_top: { label: "Bra / Under-Top", icon: "\u{1F459}", order: 5 },
  hands: { label: "Hands", icon: "\u{1F9E4}", order: 6 },
  bottoms: { label: "Bottoms", icon: "\u{1F456}", order: 7 },
  underwear_bottom: { label: "Underwear", icon: "\u{1FA72}", order: 8 },
  socks: { label: "Socks / Stockings", icon: "\u{1F9E6}", order: 9 },
  shoes: { label: "Shoes / Boots", icon: "\u{1F462}", order: 10 },
  accessory: { label: "Accessory", icon: "\u{1F48D}", order: 11 },
  internal: { label: "Internal", icon: "\u{1F52E}", order: 12 }
};
var ZONE_ALIASES = {
  head: "head",
  hat: "head",
  glasses: "head",
  neck: "neck",
  collar: "neck",
  choker: "neck",
  necklace: "neck",
  back: "back",
  backpack: "back",
  cape: "back",
  cloak: "back",
  outerwear: "outerwear",
  outer: "outerwear",
  jacket: "outerwear",
  coat: "outerwear",
  hoodie: "outerwear",
  armor: "outerwear",
  top: "top",
  torso: "top",
  shirt: "top",
  dress: "top",
  underwear_top: "underwear_top",
  bra: "underwear_top",
  undertop: "underwear_top",
  hands: "hands",
  arms: "hands",
  gloves: "hands",
  wrists: "hands",
  bottoms: "bottoms",
  legs: "bottoms",
  pants: "bottoms",
  skirt: "bottoms",
  shorts: "bottoms",
  underwear_bottom: "underwear_bottom",
  underwear: "underwear_bottom",
  panties: "underwear_bottom",
  boxers: "underwear_bottom",
  briefs: "underwear_bottom",
  socks: "socks",
  stockings: "socks",
  tights: "socks",
  hosiery: "socks",
  shoes: "shoes",
  feet: "shoes",
  footwear: "shoes",
  boots: "shoes",
  heels: "shoes",
  accessory: "accessory",
  accessories: "accessory",
  belt: "accessory",
  piercing: "accessory",
  internal: "internal",
  toy: "internal",
  plug: "internal"
};
function normalizeGearZone(raw, fallback = "top") {
  if (!raw) return fallback;
  const key = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return ZONE_ALIASES[key] ?? fallback;
}
var MATERIAL_ORDER = {
  cloth: 0,
  leather: 1,
  plastic: 2,
  silicone: 3,
  metal: 4,
  magic: 5
};
function sortGearItems(items, mode) {
  const copy = [...items];
  copy.sort((a, b) => {
    if (mode === "body") {
      const oa = GEAR_ZONE_META[normalizeGearZone(a.zone)].order;
      const ob = GEAR_ZONE_META[normalizeGearZone(b.zone)].order;
      if (oa !== ob) return oa - ob;
      return a.name.localeCompare(b.name);
    }
    if (mode === "material") {
      const ma = MATERIAL_ORDER[a.material] ?? 9;
      const mb = MATERIAL_ORDER[b.material] ?? 9;
      if (ma !== mb) return ma - mb;
      return GEAR_ZONE_META[normalizeGearZone(a.zone)].order - GEAR_ZONE_META[normalizeGearZone(b.zone)].order;
    }
    if (mode === "health") {
      if (a.integrity !== b.integrity) return a.integrity - b.integrity;
      return GEAR_ZONE_META[normalizeGearZone(a.zone)].order - GEAR_ZONE_META[normalizeGearZone(b.zone)].order;
    }
    return a.name.localeCompare(b.name);
  });
  return copy;
}
function createDefaultAnatomy() {
  return {
    bustFlush: false,
    bustMilk: false,
    assSpread: true,
    assSlapped: false,
    assSlick: false,
    assCream: false,
    pussyState: "calm",
    wombState: "empty",
    shaftAngle: "up",
    mouthState: "parted",
    plugged: false
  };
}
function createDefaultCharacter(name = "") {
  return {
    name,
    species: "Human",
    bodyType: "humanoid",
    stomachCount: 1,
    stomachNames: ["Upper Stomach", "Lower Stomach"],
    gender: "",
    pronouns: "",
    age: "",
    skinTone: "light",
    hair: "",
    eyes: "",
    build: "",
    bellyBuild: "auto",
    features: "",
    outfit: "",
    wornGear: [],
    heightCm: 165,
    weightKg: 60,
    breastSize: 2,
    bustShape: "auto",
    hipSize: 90,
    hasPenis: false,
    penisType: "human",
    penisLengthCm: 15,
    penisGirthCm: 12,
    penisState: "soft",
    penisCut: "uncut",
    ballsSize: 2,
    growthProfile: "balanced",
    metabolismMult: 1,
    ventAttitude: "neutral"
  };
}
function resolveBellyBuild(c) {
  if (c.bellyBuild && c.bellyBuild !== "auto") return c.bellyBuild;
  const desc = `${c.build ?? ""} ${c.features ?? ""}`.toLowerCase();
  const h2 = clamp(c.heightCm || 165, 60, 300) / 100;
  const w = clamp(c.weightKg || 60, 5, 5e3);
  const bmi = w / (h2 * h2);
  if (/\b(muscular|ripped|shredded|buff|six-?pack|6-?pack|bodybuilder|jacked|brawny)\b/.test(desc)) return "muscular";
  if (/\b(athletic|toned|fit|sporty|defined|runner|swimmer|abs|lean)\b/.test(desc)) return "athletic";
  if (/\b(fat|obese|bbw|ssbbw|rotund|overweight|paunch|potbelly|chonk)\b/.test(desc) || bmi >= 30) return "fat";
  if (/\b(soft|chubby|plump|thick|thicc|curvy|pear|voluptuous|pudgy|doughy|plush)\b/.test(desc) || bmi >= 25.5) return "soft";
  if (/\b(petite|slim|slender|thin|skinny|waif|lithe|tiny|delicate)\b/.test(desc) || bmi < 19) return "petite";
  return "average";
}
function createDefaultActor(id, role, name = "") {
  return {
    id,
    role,
    inScene: true,
    character: createDefaultCharacter(name),
    activity: "normal",
    capacityRatio: 1.2,
    acid: 25,
    acidPotency: 1,
    acid2: 35,
    tempC: 37,
    slurryL: 0,
    slurry2L: 0,
    gasL: 0,
    airL: 0,
    oxygenPct: 100,
    alcoholBoost: 0,
    indigestion: 0,
    suppressing: false,
    sleeping: false,
    smallIntestineL: 0,
    smallIntestineGear: [],
    colonWasteL: 0,
    colonGasL: 0,
    colonRemains: [],
    colonGear: [],
    colonClenching: false,
    holdStrain: 0,
    wasteConsistency: "normal",
    upperSlipRisk: 0,
    lowerSlipRisk: 0,
    wombCapacity: 40,
    ballsCapacity: 30,
    ballsFluidL: 0,
    totalDigestedVol: 0,
    digestedLog: [],
    items: [],
    arousal: 0,
    sensitivity: 1,
    edgeLock: false,
    climaxCount: 0,
    pregnant: false,
    pregCount: 1,
    pregProgress: 0,
    pregFluidL: 0,
    eggs: null,
    inflateGasL: 0,
    inflateLiquidL: 0,
    inflatePressure: 0,
    anatomy: createDefaultAnatomy()
  };
}
function cloneActor(a) {
  return {
    ...a,
    character: {
      ...a.character,
      wornGear: Array.isArray(a.character.wornGear) ? a.character.wornGear.map((g) => ({ ...g })) : []
    },
    items: a.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g }))
    })),
    smallIntestineGear: a.smallIntestineGear.map((t) => ({
      transitPct: t.transitPct,
      item: { ...t.item }
    })),
    colonRemains: a.colonRemains.map((r) => ({ ...r })),
    colonGear: a.colonGear.map((g) => ({ ...g })),
    digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
    eggs: a.eggs ? { ...a.eggs } : null,
    anatomy: a.anatomy ? { ...a.anatomy } : createDefaultAnatomy()
  };
}
function createDefaultSettings() {
  return {
    protocol: "auto",
    digestionEngine: true,
    struggleEngine: true,
    nutrientAbsorption: true,
    unbirthEngine: false,
    cockVoreEngine: false,
    arousalEngine: true,
    pregnancyEngine: false,
    ovipositionEngine: false,
    inflationEngine: false,
    wasteEngine: false,
    ventEngine: true,
    ventRerollOnSwipe: false,
    massRetentionPct: 5,
    emptyingRatePct: 15,
    digestionSpeed: 1,
    includePreyAppearance: false,
    includeCharacterAppearance: true,
    showGfxSandbox: false,
    simpleGiDiagram: false,
    classicBellySvg: false,
    autoAdvanceMinutes: 0,
    toasts: {
      digestion: true,
      struggle: true,
      absorption: false,
      organs: true,
      errors: true
    },
    ui: {
      btnOpacity: 0.55,
      panelWidth: 370
    }
  };
}
function createDefaultState() {
  const player = createDefaultActor("player", "player", "");
  return {
    version: 2,
    time: "12:00",
    turn: 0,
    activeActorId: "player",
    actors: [cloneActor(player)],
    ...extractActorFields(player),
    nextItemId: 1,
    pendingActions: [],
    recentEvents: []
  };
}
function extractActorFields(a) {
  return {
    character: {
      ...a.character,
      wornGear: Array.isArray(a.character.wornGear) ? a.character.wornGear.map((g) => ({ ...g })) : []
    },
    activity: a.activity,
    capacityRatio: a.capacityRatio,
    acid: a.acid,
    acidPotency: a.acidPotency,
    acid2: typeof a.acid2 === "number" ? a.acid2 : 35,
    tempC: typeof a.tempC === "number" ? a.tempC : 37,
    slurryL: a.slurryL,
    slurry2L: typeof a.slurry2L === "number" ? a.slurry2L : 0,
    gasL: a.gasL,
    airL: a.airL,
    oxygenPct: a.oxygenPct,
    alcoholBoost: a.alcoholBoost,
    indigestion: a.indigestion,
    suppressing: a.suppressing,
    sleeping: Boolean(a.sleeping),
    smallIntestineL: a.smallIntestineL,
    smallIntestineGear: a.smallIntestineGear.map((t) => ({ transitPct: t.transitPct, item: { ...t.item } })),
    colonWasteL: a.colonWasteL,
    colonGasL: typeof a.colonGasL === "number" ? a.colonGasL : 0,
    colonRemains: a.colonRemains.map((r) => ({ ...r })),
    colonGear: a.colonGear.map((g) => ({ ...g })),
    colonClenching: Boolean(a.colonClenching),
    holdStrain: typeof a.holdStrain === "number" ? a.holdStrain : 0,
    wasteConsistency: a.wasteConsistency ?? "normal",
    upperSlipRisk: typeof a.upperSlipRisk === "number" ? a.upperSlipRisk : 0,
    lowerSlipRisk: typeof a.lowerSlipRisk === "number" ? a.lowerSlipRisk : 0,
    upperTell: a.upperTell,
    lowerTell: a.lowerTell,
    lastVentSummary: a.lastVentSummary,
    wombCapacity: a.wombCapacity,
    ballsCapacity: a.ballsCapacity,
    ballsFluidL: a.ballsFluidL,
    arousal: a.arousal,
    sensitivity: a.sensitivity,
    edgeLock: a.edgeLock,
    climaxCount: a.climaxCount,
    pregnant: a.pregnant,
    pregCount: a.pregCount,
    pregProgress: a.pregProgress,
    pregFluidL: a.pregFluidL,
    eggs: a.eggs ? { ...a.eggs } : null,
    inflateGasL: a.inflateGasL,
    inflateLiquidL: a.inflateLiquidL,
    inflatePressure: a.inflatePressure,
    anatomy: a.anatomy ? { ...a.anatomy } : createDefaultAnatomy(),
    totalDigestedVol: a.totalDigestedVol,
    digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
    items: a.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g }))
    }))
  };
}
function syncActiveActorToRoster(state) {
  const next = cloneState(state);
  const idx = next.actors.findIndex((a) => a.id === next.activeActorId);
  const existing = idx !== -1 ? next.actors[idx] : createDefaultActor(next.activeActorId || "player", "player");
  const updated = {
    ...existing,
    ...extractActorFields({
      ...existing,
      character: next.character,
      activity: next.activity,
      capacityRatio: next.capacityRatio,
      acid: next.acid,
      acidPotency: next.acidPotency,
      acid2: next.acid2,
      tempC: next.tempC,
      slurryL: next.slurryL,
      slurry2L: next.slurry2L,
      gasL: next.gasL,
      airL: next.airL,
      oxygenPct: next.oxygenPct,
      alcoholBoost: next.alcoholBoost,
      indigestion: next.indigestion,
      suppressing: next.suppressing,
      sleeping: Boolean(next.sleeping),
      smallIntestineL: next.smallIntestineL,
      smallIntestineGear: next.smallIntestineGear,
      colonWasteL: next.colonWasteL,
      colonGasL: next.colonGasL,
      colonRemains: next.colonRemains,
      colonGear: next.colonGear,
      colonClenching: next.colonClenching,
      holdStrain: next.holdStrain,
      wasteConsistency: next.wasteConsistency,
      upperSlipRisk: next.upperSlipRisk,
      lowerSlipRisk: next.lowerSlipRisk,
      upperTell: next.upperTell,
      lowerTell: next.lowerTell,
      lastVentSummary: next.lastVentSummary,
      wombCapacity: next.wombCapacity,
      ballsCapacity: next.ballsCapacity,
      ballsFluidL: next.ballsFluidL,
      arousal: next.arousal,
      sensitivity: next.sensitivity,
      edgeLock: next.edgeLock,
      climaxCount: next.climaxCount,
      pregnant: next.pregnant,
      pregCount: next.pregCount,
      pregProgress: next.pregProgress,
      pregFluidL: next.pregFluidL,
      eggs: next.eggs ? { ...next.eggs } : null,
      inflateGasL: next.inflateGasL,
      inflateLiquidL: next.inflateLiquidL,
      inflatePressure: next.inflatePressure,
      anatomy: next.anatomy ? { ...next.anatomy } : createDefaultAnatomy(),
      totalDigestedVol: next.totalDigestedVol,
      digestedLog: next.digestedLog,
      items: next.items
    })
  };
  if (idx !== -1) next.actors[idx] = updated;
  else next.actors.unshift(updated);
  return next;
}
function switchActiveActor(state, targetActorId) {
  const synced = syncActiveActorToRoster(state);
  const target = synced.actors.find((a) => a.id === targetActorId);
  if (!target) return synced;
  return {
    ...synced,
    activeActorId: target.id,
    ...extractActorFields(target)
  };
}
function addNpcActor(state, name) {
  const synced = syncActiveActorToRoster(state);
  const id = `npc_${synced.nextItemId}`;
  const npc = createDefaultActor(id, "npc", name.trim() || `NPC ${synced.actors.length}`);
  synced.nextItemId += 1;
  synced.actors.push(npc);
  return switchActiveActor(synced, id);
}
function removeNpcActor(state, actorId) {
  if (actorId === "player") return state;
  const synced = syncActiveActorToRoster(state);
  synced.actors = synced.actors.filter((a) => a.id !== actorId);
  if (synced.activeActorId === actorId) {
    return switchActiveActor(synced, synced.actors[0]?.id ?? "player");
  }
  return synced;
}
function getStomachCapacity(state) {
  const wt = Math.max(1, state.character.weightKg || 60);
  const ratio = Math.max(0.1, state.capacityRatio || 1.2);
  return Number((wt * ratio).toFixed(2));
}
function getChamberCapacity(state, chamber) {
  const total = getStomachCapacity(state);
  if ((state.character.stomachCount ?? 1) !== 2) return total;
  return Number((total * (chamber === 0 ? 0.35 : 0.65)).toFixed(2));
}
function usesDirectAbsorption(state) {
  const bt = state.character.bodyType ?? "humanoid";
  return bt === "plant" || bt === "slime";
}
function gearConditionLabel(item) {
  const pct = item.integrity;
  if (pct <= 0) return "Dissolved";
  if (item.material === "metal" || item.material === "plastic" || item.material === "silicone") {
    return pct >= 90 ? "Intact" : "Slick / Worn";
  }
  if (pct >= 85) return "Intact";
  if (pct >= 55) return "Soaked / Worn";
  if (pct >= 25) return "Tattered";
  return "Shreds";
}
function cloneState(state) {
  return {
    ...state,
    character: {
      ...state.character,
      wornGear: Array.isArray(state.character.wornGear) ? state.character.wornGear.map((g) => ({ ...g })) : []
    },
    actors: state.actors.map(cloneActor),
    items: state.items.map((item) => ({
      ...item,
      zones: { ...item.zones },
      gear: item.gear.map((g) => ({ ...g }))
    })),
    smallIntestineGear: state.smallIntestineGear.map((t) => ({
      transitPct: t.transitPct,
      item: { ...t.item }
    })),
    colonRemains: state.colonRemains.map((r) => ({ ...r })),
    colonGear: state.colonGear.map((g) => ({ ...g })),
    digestedLog: Array.isArray(state.digestedLog) ? state.digestedLog.map((d) => ({ ...d })) : [],
    eggs: state.eggs ? { ...state.eggs } : null,
    anatomy: state.anatomy ? { ...state.anatomy } : createDefaultAnatomy(),
    pendingActions: state.pendingActions.map((a) => ({ ...a })),
    recentEvents: [...state.recentEvents]
  };
}
function parseClock(clock) {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(clock);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return null;
  }
  return hh + mm / 60;
}
function clockDelta(oldClock, newClock) {
  const a = parseClock(oldClock);
  const b = parseClock(newClock);
  if (a === null || b === null) return 0;
  let diff = b - a;
  if (diff < -12) diff += 24;
  if (diff < 0) return 0;
  return Math.min(diff, 24);
}
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function pctToDepth(pct) {
  if (pct < 34) return "bottom";
  if (pct > 66) return "top";
  return "middle";
}
function mixFreshAir(state, addedL) {
  const add = Math.max(0, addedL);
  if (add <= 0) return;
  const oldAir = Math.max(0, state.airL);
  const oldO2 = clamp(state.oxygenPct, 0, 100);
  const total = oldAir + add;
  state.airL = Number(total.toFixed(2));
  state.oxygenPct = Math.round(clamp((oldAir * oldO2 + add * 100) / total, 0, 100));
}
var EU_CUP_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
var BALLS_LADDER = [
  "Grape-sized",
  "Walnut-sized",
  "Plum-sized",
  "Egg-sized",
  "Golf-ball-sized",
  "Tennis-ball-sized",
  "Baseball-sized",
  "Orange-sized",
  "Softball-sized",
  "Grapefruit-sized",
  "Cantaloupe-sized",
  "Bowling-ball-sized",
  "Watermelon-sized"
];
function formatBallsSize(size) {
  const v = Math.max(1, Number.isFinite(size) ? size : 2);
  if (v >= BALLS_LADDER.length + 0.5) return "Beach-ball / Hyper";
  const idx = Math.max(0, Math.min(BALLS_LADDER.length - 1, Math.round(v) - 1));
  return BALLS_LADDER[idx];
}
function formatPenisSummary(c) {
  const typeLabel = c.penisType && c.penisType !== "human" ? `${c.penisType} \xB7 ` : "";
  return `${typeLabel}${c.penisLengthCm.toFixed(1)}cm \xD7 ${c.penisGirthCm.toFixed(1)}cm girth \xB7 ${c.penisCut} \xB7 ${c.penisState} \xB7 balls: ${formatBallsSize(c.ballsSize)}`;
}
function resolveBustShapeLabel(size, shape = "auto") {
  if (size < 0.25) return "";
  if (shape !== "auto") {
    const map = {
      perky: "perky",
      natural: "natural",
      heavy: "soft / heavy",
      pendulous: "pendulous"
    };
    return map[shape];
  }
  if (size < 3.5) return "perky";
  if (size < 5.5) return "natural";
  if (size < 7.5) return "soft / heavy";
  return "pendulous";
}
function formatEuCup(size, shape = "auto") {
  const v = Math.max(0, Number.isFinite(size) ? size : 0);
  if (v < 0.25) return { cup: "Flat", cue: "Flat chest", full: "Flat" };
  const shapeLabel = resolveBustShapeLabel(v, shape);
  const suffixShape = shapeLabel ? `, ${shapeLabel}` : "";
  if (v < 0.72) return { cup: "AA", cue: `Very small${suffixShape}`, full: `AA (Very small${suffixShape})` };
  if (v >= 13.7) return { cup: "Hyper", cue: `Oversized${suffixShape}`, full: `Hyper (Oversized${suffixShape})` };
  const nearest = Math.max(1, Math.min(EU_CUP_LETTERS.length, Math.round(v)));
  const letter = EU_CUP_LETTERS[nearest - 1];
  const diff = v - nearest;
  const suffix = diff <= -0.22 ? "-" : diff >= 0.22 ? "+" : "";
  const cup = `${letter}${suffix}`;
  let cue = "Enormous";
  if (nearest === 1) cue = "Small / palm-sized";
  else if (nearest === 2) cue = "Modest / orange-sized";
  else if (nearest === 3) cue = "Medium / full handful";
  else if (nearest === 4) cue = "Full / grapefruit-sized";
  else if (nearest === 5) cue = "Large / heavy";
  else if (nearest === 6) cue = "Very large / busty";
  else if (nearest === 7) cue = "Huge / cantaloupe-sized";
  else if (nearest <= 10) cue = "Massive / melon-sized";
  const fullCue = `${cue}${suffixShape}`;
  return { cup, cue: fullCue, full: `${cup} (${fullCue})` };
}

// src/shared/skin-tones.ts
var SKIN_TONE_PRESETS = {
  fair: { label: "Fair", swatch: "#f7d5c4", stops: ["#fff0e6", "#f7d5c4", "#d8a48c", "#9c6650", "#6b3e2e"] },
  light: { label: "Light", swatch: "#f0bc9e", stops: ["#ffe7d6", "#f0bc9e", "#c9886a", "#874d36", "#5c301f"] },
  warm: { label: "Warm", swatch: "#dfa078", stops: ["#f7cfb0", "#dfa078", "#b5714c", "#7a4227", "#4f2614"] },
  tan: { label: "Tan", swatch: "#c8865c", stops: ["#e6b18a", "#c8865c", "#9c5d39", "#69391f", "#422110"] },
  olive: { label: "Olive", swatch: "#c79a6b", stops: ["#e8c499", "#c79a6b", "#966c44", "#634326", "#3d2815"] },
  brown: { label: "Brown", swatch: "#8f593c", stops: ["#b57d5d", "#8f593c", "#693b24", "#472515", "#2b150b"] },
  deep: { label: "Deep", swatch: "#593424", stops: ["#7d4e39", "#593424", "#3f2216", "#29140c", "#170a06"] },
  pale: { label: "Pale", swatch: "#d6d4e6", stops: ["#f2f1fa", "#d6d4e6", "#a8a3bf", "#6d6785", "#423d57"] },
  leaf: { label: "Leaf", swatch: "#5ea35c", stops: ["#9be090", "#5ea35c", "#3c7a3e", "#245228", "#143318"] },
  crimson: { label: "Crimson", swatch: "#b83c48", stops: ["#e87b84", "#b83c48", "#8a2530", "#5c141d", "#380a10"] },
  tawny: { label: "Tawny", swatch: "#c28b52", stops: ["#e8bb84", "#c28b52", "#946232", "#633e1c", "#3d240e"] },
  obsidian: { label: "Obsidian", swatch: "#3d4154", stops: ["#6c728f", "#3d4154", "#292c3b", "#1a1c26", "#0e0f17"] },
  slime: { label: "Slime", swatch: "#4fd1c5", stops: ["#a7f3eb", "#4fd1c5", "#2aa198", "#186b66", "#0d4240"] }
};
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}
function mix(rgb, target, amt) {
  return rgbToHex(
    rgb[0] + (target[0] - rgb[0]) * amt,
    rgb[1] + (target[1] - rgb[1]) * amt,
    rgb[2] + (target[2] - rgb[2]) * amt
  );
}
function resolveSkinPalette(preset, customHex) {
  if (preset === "custom" && customHex) {
    const rgb = hexToRgb(customHex);
    if (rgb) {
      return [
        mix(rgb, [255, 248, 242], 0.38),
        rgbToHex(rgb[0], rgb[1], rgb[2]),
        mix(rgb, [30, 15, 10], 0.24),
        mix(rgb, [20, 8, 5], 0.52),
        mix(rgb, [10, 4, 2], 0.72)
      ];
    }
  }
  return SKIN_TONE_PRESETS[preset === "custom" ? "light" : preset]?.stops ?? SKIN_TONE_PRESETS.light.stops;
}

// src/shared/telemetry.ts
var POSTURE_LABEL = {
  curled: "Curled / Fetal",
  inverted: "Inverted / Head-Down",
  folded: "Folded / Jackknifed",
  crouched: "Crouched / Kneeling",
  sprawled: "Sprawled / Horizontal",
  upright: "Upright / Stretched"
};
var POSTURE_HEIGHTS = {
  curled: { head: 0.62, torso: 0.48, arms: 0.56, pelvis: 0.25, legs: 0.28, feet: 0.18 },
  inverted: { head: 0.1, torso: 0.46, arms: 0.2, pelvis: 0.64, legs: 0.82, feet: 0.94 },
  folded: { head: 0.72, torso: 0.42, arms: 0.58, pelvis: 0.12, legs: 0.52, feet: 0.78 },
  crouched: { head: 0.84, torso: 0.6, arms: 0.66, pelvis: 0.4, legs: 0.24, feet: 0.12 },
  sprawled: { head: 0.46, torso: 0.42, arms: 0.44, pelvis: 0.42, legs: 0.44, feet: 0.46 },
  upright: { head: 0.92, torso: 0.68, arms: 0.64, pelvis: 0.48, legs: 0.28, feet: 0.1 }
};
function getSubmergedParts(item) {
  const heights = POSTURE_HEIGHTS[item.posture ?? "curled"] ?? POSTURE_HEIGHTS.curled;
  const subFrac = clamp((item.submersion ?? 0) / 100, 0, 1);
  const parts = ["head", "torso", "arms", "pelvis", "legs", "feet"];
  return parts.filter((k) => subFrac >= heights[k] + 0.05);
}
var ACTIVITY_SLOSH = {
  resting: 0.65,
  normal: 1,
  active: 1.35,
  strenuous: 1.75
};
function computeBellyTelemetry(state, chamber) {
  const isDual = (state.character.stomachCount ?? 1) === 2;
  const capacityL = isDual && chamber !== void 0 ? getChamberCapacity(state, chamber) : getStomachCapacity(state);
  const solidL = state.items.filter((i) => i.organ === "stomach" && (!isDual || chamber === void 0 || (i.chamber ?? 0) === chamber)).reduce((acc, i) => acc + i.volume, 0);
  const slurryL = !isDual ? Math.max(0, state.slurryL) : chamber === 0 ? Math.max(0, state.slurryL) : chamber === 1 ? Math.max(0, state.slurry2L ?? 0) : Math.max(0, state.slurryL) + Math.max(0, state.slurry2L ?? 0);
  const gasL = chamber === 1 ? 0 : Math.max(0, state.gasL);
  const airL = chamber === 1 ? 0 : Math.max(0, state.airL);
  const totalBellyL = Number((solidL + slurryL + gasL + airL).toFixed(2));
  const fillPct = capacityL > 0 ? totalBellyL / capacityL * 100 : 0;
  const contentsL = solidL + slurryL;
  const slurryRatio = contentsL > 0.01 ? slurryL / contentsL : 0;
  const gasRatio = totalBellyL > 0.01 ? (gasL + airL) / totalBellyL : 0;
  let mobilityPct = 100;
  let mobilityLabel = "Normal";
  if (fillPct > 100) {
    const over = fillPct - 100;
    mobilityPct = Math.round(clamp(100 - over * 1.8, 0, 100));
    if (over < 20) mobilityLabel = "Heavy / Sluggish";
    else if (over < 40) mobilityLabel = "Strained / Waddling";
    else mobilityLabel = "Immobile / Critical";
  }
  let sizeLabel = "Flat";
  if (fillPct >= 135) sizeLabel = "Colossal / Bursting";
  else if (fillPct >= 110) sizeLabel = "Overstuffed / Overhanging";
  else if (fillPct >= 92) sizeLabel = "Human-Sized";
  else if (fillPct >= 75) sizeLabel = "Triplets";
  else if (fillPct >= 58) sizeLabel = "Twins";
  else if (fillPct >= 38) sizeLabel = "Full Term";
  else if (fillPct >= 22) sizeLabel = "Mid-Pregnancy";
  else if (fillPct >= 12) sizeLabel = "Bloated";
  else if (fillPct >= 5) sizeLabel = "Slightly Bloated";
  let shape = "Flat";
  if (fillPct < 10) {
    shape = "Flat";
  } else if (fillPct < 25) {
    shape = "Slight curve";
  } else if (gasRatio > 0.25 && fillPct >= 40) {
    shape = "Puffed & drum-tight";
  } else if (slurryRatio < 0.35) {
    shape = "Lumpy, shifting contours";
  } else if (slurryRatio < 0.7) {
    shape = "Heavy, rounded with soft bumps";
  } else {
    shape = "Smooth, full round dome";
  }
  let feel = "Soft & relaxed";
  if (fillPct < 15) {
    feel = "Soft & relaxed";
  } else if (fillPct > 105 || gasRatio > 0.28) {
    feel = "Taut, stretched tight & warm";
  } else if (slurryRatio < 0.35) {
    feel = "Dense & firm, distinct shapes";
  } else if (slurryRatio < 0.7) {
    feel = "Squishy outer layer, heavy core";
  } else {
    feel = "Very soft, squishy & sloshing";
  }
  const activeChurn = contentsL > 0.05 ? state.acid / 100 * state.acidPotency * 45 : 0;
  const sloshNoise = slurryRatio * Math.min(1, fillPct / 80) * 28 * (ACTIVITY_SLOSH[state.activity] ?? 1);
  const gasNoise = Math.min(25, gasL * 5);
  const struggleNoise = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey" && i.lifeState !== "dead").reduce((acc, i) => acc + i.struggleRate * 0.8, 0);
  const loudnessPct = Math.round(clamp(activeChurn + sloshNoise + gasNoise + struggleNoise, 0, 100));
  let loudnessLabel = "Silent";
  if (loudnessPct >= 80) loudnessLabel = "Thunderous rumbles";
  else if (loudnessPct >= 60) loudnessLabel = "Loud sloshing & churning";
  else if (loudnessPct >= 35) loudnessLabel = "Soft steady churning";
  else if (loudnessPct >= 15) loudnessLabel = "Faint gurgles";
  const tempC = Number((typeof state.tempC === "number" ? state.tempC : 37).toFixed(1));
  let tempLabel = "Normal";
  if (tempC >= 40) tempLabel = "Sweltering";
  else if (tempC >= 38.8) tempLabel = "Hot";
  else if (tempC >= 37.8) tempLabel = "Warm";
  else if (tempC < 36.2) tempLabel = "Cool";
  let etaEmptyHours = null;
  if (contentsL > 0.1) {
    const activeItems = state.items.filter((i) => i.organ === "stomach" && !i.hold);
    const maxItemRem = activeItems.reduce((mx, i) => Math.max(mx, 100 - i.progress), 0);
    const liqHours = maxItemRem > 0 ? maxItemRem / Math.max(8, 14 * (0.5 + state.acid / 100) * state.acidPotency) : 0;
    const drainHours = slurryL > 0.1 ? Math.log(Math.max(1.2, slurryL / 0.25)) / 0.18 : 0;
    etaEmptyHours = Number(Math.max(0.2, liqHours + drainHours * 0.6).toFixed(1));
  }
  return {
    capacityL,
    solidL: Number(solidL.toFixed(2)),
    slurryL: Number(slurryL.toFixed(2)),
    gasL: Number(gasL.toFixed(2)),
    airL: Number(airL.toFixed(2)),
    totalBellyL,
    fillPct: Number(fillPct.toFixed(1)),
    slurryRatio: Number(slurryRatio.toFixed(2)),
    mobilityPct,
    mobilityLabel,
    sizeLabel,
    shape,
    feel,
    loudnessPct,
    loudnessLabel,
    tempC,
    tempLabel,
    etaEmptyHours
  };
}
function computeMuffleLabel(state, item) {
  if (item.lifeState === "dead") return "Silent (still)";
  if (item.lifeState === "unconscious") return "Silent (unconscious)";
  if (item.headSubmerged) return "Silent (head submerged)";
  const t = computeBellyTelemetry(state);
  const depthFactor = (100 - (item.depthPct ?? 50)) / 100;
  const muffleScore = t.fillPct * 0.35 + item.submersion * 0.4 + t.loudnessPct * 0.35 + depthFactor * 25;
  if (muffleScore >= 105) return "Drowned out by churning";
  if (muffleScore >= 75) return "Heavy bassy murmurs";
  if (muffleScore >= 45) return "Muffled through belly wall";
  return "Clear muffled voice";
}
function computeItemEtaHours(state, item, settings) {
  if (item.hold || item.progress >= 100) return null;
  const rem = 100 - item.progress;
  const alcMult = 1 + state.alcoholBoost / 100 * 0.35;
  const acidMult = (0.5 + state.acid / 100) * state.acidPotency * alcMult;
  const subMult = 0.25 + item.submersion / 100 * 1;
  const typeMult = item.type === "Prey" ? 0.78 : 1;
  const speed = clamp((settings.digestionSpeed || 1) * (state.character.metabolismMult || 1), 0.25, 6);
  const ratePerHr = Math.max(2, 16 * acidMult * subMult * typeMult * speed);
  return Number((rem / ratePerHr).toFixed(1));
}
var CONSISTENCY_LABEL = {
  firm: "Firm / Heavy",
  normal: "Normal",
  soft: "Soft",
  churning: "Soft & Churning"
};
function computeColonTelemetry(state) {
  const capacityL = Math.max(2, Number((state.character.weightKg * 0.12).toFixed(1)));
  const wasteL = Math.max(0, Number(state.colonWasteL.toFixed(2)));
  const remainsL = Number(state.colonRemains.reduce((acc, r) => acc + r.volume, 0).toFixed(2));
  const gearL = Number(state.colonGear.reduce((acc, g) => acc + g.volume, 0).toFixed(2));
  const totalL = Number((wasteL + remainsL + gearL).toFixed(2));
  const fillPct = capacityL > 0 ? Number((totalL / capacityL * 100).toFixed(1)) : 0;
  let urgencyLabel = "Empty";
  if (totalL >= 0.05) {
    if (fillPct >= 100) urgencyLabel = "Desperate / Overfull";
    else if (fillPct >= 75) urgencyLabel = "Cramping & Urgent";
    else if (fillPct >= 40) urgencyLabel = "Heavy";
    else urgencyLabel = "Settled";
  }
  const consistency = state.wasteConsistency ?? "normal";
  return {
    capacityL,
    wasteL,
    remainsL,
    gearL,
    totalL,
    fillPct,
    urgencyLabel,
    consistency,
    consistencyLabel: CONSISTENCY_LABEL[consistency] ?? "Normal",
    clenching: Boolean(state.colonClenching),
    plugged: Boolean(state.anatomy?.plugged)
  };
}

// src/ui/components.ts
function h(tag, attrs, children) {
  const el = document.createElement(tag);
  if (attrs?.className) el.className = attrs.className;
  if (attrs?.text !== void 0) el.textContent = attrs.text;
  if (attrs?.title) el.title = attrs.title;
  if (children) {
    for (const child of children) {
      el.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
  }
  return el;
}
function progressBar(label, valueText, pct, forceTone) {
  const rawPct = Number.isFinite(pct) ? pct : 0;
  const clamped = Math.max(0, Math.min(100, rawPct));
  const tone = rawPct > 100 ? "overflow" : forceTone === "accent" ? "" : forceTone ?? (clamped >= 85 ? "crit" : clamped >= 60 ? "warn" : "safe");
  const fill = h("div", { className: `bt2-bar-fill ${tone}`.trim() });
  fill.style.width = `${clamped}%`;
  return h("div", { className: "bt2-bar-wrap" }, [
    h("div", { className: "bt2-bar-label" }, [
      h("span", { text: label }),
      h("span", { className: "bt2-bar-pct", text: valueText })
    ]),
    h("div", { className: "bt2-bar" }, [fill])
  ]);
}
function statTileInput(label, value, step, onChange) {
  const input = h("input", { className: "bt2-input" });
  input.type = "number";
  input.step = String(step);
  input.value = String(value);
  input.addEventListener("change", () => {
    const parsed = Number(input.value);
    if (Number.isFinite(parsed)) onChange(parsed);
  });
  return h("div", { className: "bt2-stat-tile" }, [
    h("div", { className: "bt2-stat-label", text: label }),
    input
  ]);
}
function numberRow(label, value, step, onChange) {
  const input = h("input", { className: "bt2-input" });
  input.type = "number";
  input.step = String(step);
  input.value = String(value);
  input.addEventListener("change", () => {
    const parsed = Number(input.value);
    if (Number.isFinite(parsed)) onChange(parsed);
  });
  return h("div", { className: "bt2-row" }, [
    h("span", { className: "bt2-row-label", text: label }),
    input
  ]);
}
function switchRow(label, checked, onChange) {
  const input = h("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  const track = h("span", { className: "bt2-switch-track" });
  return h("label", { className: "bt2-switch-row" }, [
    h("span", { className: "bt2-row-label", text: label }),
    h("span", { className: "bt2-switch" }, [input, track])
  ]);
}
function segmentedControl(options, selected, onChange) {
  const group = h("div", { className: "bt2-segmented" });
  for (const opt of options) {
    const btn = h("button", {
      className: `bt2-seg-btn${opt.value === selected ? " active" : ""}`,
      text: opt.label
    });
    btn.type = "button";
    btn.addEventListener("click", () => onChange(opt.value));
    group.append(btn);
  }
  return group;
}
function rangeRow(label, value, min, max, step, format, onInput, onCommit) {
  const valSpan = h("span", { className: "bt2-bar-pct", text: format(value) });
  const input = h("input", { className: "bt2-range" });
  input.type = "range";
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.addEventListener("input", () => {
    const next = Number(input.value);
    if (!Number.isFinite(next)) return;
    valSpan.textContent = format(next);
    onInput(next);
  });
  input.addEventListener("change", () => {
    const next = Number(input.value);
    if (Number.isFinite(next)) onCommit(next);
  });
  return h("div", { className: "bt2-bar-wrap" }, [
    h("div", { className: "bt2-bar-label" }, [h("span", { text: label }), valSpan]),
    input
  ]);
}

// src/ui/styles.ts
var bioStyles = `
#bt2-fab {
  position: fixed;
  right: 16px;
  bottom: 84px;
  z-index: 9998;
  width: 48px;
  height: 48px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.28);
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  color: #fff;
  font-size: 20px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.3);
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
}
#bt2-fab:hover {
  opacity: 1 !important;
  transform: scale(1.06);
  box-shadow: 0 10px 28px rgba(0,0,0,0.45), 0 0 16px var(--bt2-accent-soft, rgba(91,141,239,0.45));
}
#bt2-fab.dragging {
  cursor: grabbing;
  opacity: 1 !important;
  transform: scale(1.1);
  transition: none;
}

#bt2-panel {
  position: fixed;
  top: 60px;
  right: 16px;
  width: var(--bt2-width, 370px);
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 90px);
  max-height: calc(100dvh - 90px);
  z-index: 9999;
  display: none;
  flex-direction: column;
  border-radius: 18px;
  background: var(--bt2-bg, rgba(20, 22, 30, 0.86));
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  color: var(--bt2-fg, #eef0f6);
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.14));
  box-shadow: 0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 13px;
  overflow: hidden;
  box-sizing: border-box;
  animation: bt2-pop 0.18s ease-out;
}
#bt2-panel.open { display: flex; }

@keyframes bt2-pop {
  from { opacity: 0; transform: translateY(6px) scale(0.985); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* Header + Live Status Strip */
.bt2-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px 10px;
  flex-shrink: 0;
  background: linear-gradient(180deg, var(--bt2-accent-soft, rgba(91,141,239,0.14)), transparent);
  border-bottom: 1px solid var(--bt2-border, rgba(255,255,255,0.1));
}
.bt2-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.bt2-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.bt2-brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  box-shadow: 0 0 10px var(--bt2-accent, #5b8def);
  flex-shrink: 0;
}
.bt2-title {
  font-weight: 700;
  font-size: 14px;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bt2-close {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--bt2-surface, rgba(255,255,255,0.08));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.1));
  color: inherit;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.8;
  transition: opacity 0.15s, background 0.15s;
}
.bt2-close:hover { opacity: 1; background: var(--bt2-surface-hover, rgba(255,255,255,0.14)); }

.bt2-status-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.bt2-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bt2-surface, rgba(255,255,255,0.07));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.1));
  color: inherit;
  opacity: 0.92;
}
.bt2-pill.warn { background: rgba(245, 158, 11, 0.18); border-color: rgba(245, 158, 11, 0.4); color: #fbbf24; }
.bt2-pill.crit { background: rgba(239, 68, 68, 0.2); border-color: rgba(239, 68, 68, 0.45); color: #f87171; }
.bt2-pill.accent { background: var(--bt2-accent-soft, rgba(91,141,239,0.2)); border-color: var(--bt2-accent-border, rgba(91,141,239,0.4)); }

/* Top Tab Bar */
.bt2-tabs {
  display: flex;
  flex-shrink: 0;
  gap: 3px;
  padding: 7px 8px 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  border-bottom: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
}
.bt2-tabs::-webkit-scrollbar { display: none; }
.bt2-tab-btn {
  flex: 1 0 auto;
  padding: 6px 8px;
  white-space: nowrap;
  border-radius: 10px;
  background: transparent;
  border: 1px solid transparent;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  font-weight: 600;
  font-size: 11.5px;
  transition: all 0.15s ease;
}
.bt2-tab-btn:hover { opacity: 0.92; background: var(--bt2-surface, rgba(255,255,255,0.06)); }
.bt2-tab-btn.active {
  opacity: 1;
  color: #fff;
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  border-color: rgba(255,255,255,0.18);
  box-shadow: 0 3px 10px var(--bt2-accent-soft, rgba(91,141,239,0.35));
}

/* Scrollable Body */
.bt2-body {
  padding: 12px;
  padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

/* Glass Cards */
.bt2-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 11px 12px;
  border-radius: 14px;
  background: var(--bt2-surface, rgba(255,255,255,0.045));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
}
.bt2-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.bt2-card-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.68;
}
.bt2-count-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bt2-surface-strong, rgba(255,255,255,0.09));
  opacity: 0.85;
}

/* Grid helpers */
.bt2-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.bt2-stat-tile {
  padding: 8px 10px;
  border-radius: 11px;
  background: var(--bt2-inner, rgba(0,0,0,0.2));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.07));
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.bt2-stat-label {
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
}
.bt2-stat-value {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.bt2-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.bt2-row-label {
  font-size: 12.5px;
  opacity: 0.88;
}

/* Inputs */
.bt2-input, .bt2-select, .bt2-textarea {
  background: var(--bt2-inner, rgba(0,0,0,0.28));
  color: inherit;
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.14));
  border-radius: 9px;
  padding: 6px 9px;
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.bt2-input:focus, .bt2-select:focus, .bt2-textarea:focus {
  border-color: var(--bt2-accent, #5b8def);
  box-shadow: 0 0 0 2px var(--bt2-accent-soft, rgba(91,141,239,0.25));
}
.bt2-textarea {
  resize: vertical;
  line-height: 1.38;
}
.bt2-input[type="number"] { width: 82px; text-align: right; }
.bt2-input.full, .bt2-select.full, .bt2-textarea.full, .bt2-btn.full { width: 100%; box-sizing: border-box; }
.bt2-stat-tile .bt2-input { width: 100%; box-sizing: border-box; text-align: left; font-weight: 600; font-size: 14px; }

/* Gradient Progress Bars */
.bt2-bar-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.bt2-bar-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  opacity: 0.88;
}
.bt2-bar-pct {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.bt2-bar {
  height: 8px;
  border-radius: 999px;
  background: var(--bt2-inner, rgba(255,255,255,0.09));
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.04);
}
.bt2-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  transition: width 0.25s ease;
}
.bt2-bar-fill.safe { background: linear-gradient(90deg, #10b981, #34d399); }
.bt2-bar-fill.warn { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
.bt2-bar-fill.crit { background: linear-gradient(90deg, #ef4444, #f87171); }
.bt2-bar-fill.overflow {
  background: linear-gradient(90deg, #dc2626, #f43f5e);
  box-shadow: 0 0 10px rgba(244,63,94,0.7);
}

/* Item Cards (color-coded left accent) */
.bt2-item {
  --item-accent: #f59e0b;
  padding: 9px 10px;
  border-radius: 11px;
  background: var(--bt2-inner, rgba(0,0,0,0.22));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
  border-left: 3px solid var(--item-accent);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bt2-item.type-Food  { --item-accent: #f59e0b; }
.bt2-item.type-Drink { --item-accent: #06b6d4; }
.bt2-item.type-Prey  { --item-accent: #ec4899; }
.bt2-item.type-Object { --item-accent: #a855f7; }
.bt2-item.type-Fluid { --item-accent: #818cf8; }

.bt2-gear-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bt2-gear-card {
  padding: 7px 9px;
  border-radius: 9px;
  background: var(--bt2-surface, rgba(255,255,255,0.04));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.bt2-gear-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
}
.bt2-gear-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--bt2-surface-strong, rgba(255,255,255,0.1));
  opacity: 0.85;
}

.bt2-item-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.bt2-item-name {
  font-weight: 600;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bt2-item-meta {
  font-size: 11px;
  opacity: 0.72;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Sliding Pill Switch */
.bt2-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  padding: 2px 0;
}
.bt2-switch {
  position: relative;
  width: 38px;
  height: 22px;
  flex-shrink: 0;
}
.bt2-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}
.bt2-switch-track {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--bt2-surface-strong, rgba(255,255,255,0.16));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.14));
  transition: background 0.18s ease, border-color 0.18s ease;
}
.bt2-switch-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.3);
  transition: transform 0.18s ease;
}
.bt2-switch input:checked + .bt2-switch-track {
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  border-color: transparent;
}
.bt2-switch input:checked + .bt2-switch-track::after {
  transform: translateX(16px);
}

/* Segmented Control */
.bt2-segmented {
  display: flex;
  flex-wrap: wrap;
  padding: 3px;
  gap: 3px;
  border-radius: 10px;
  background: var(--bt2-inner, rgba(0,0,0,0.24));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
}
.bt2-seg-btn {
  flex: 1;
  padding: 6px 8px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.68;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.bt2-seg-btn.active {
  opacity: 1;
  color: #fff;
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  box-shadow: 0 2px 8px var(--bt2-accent-soft, rgba(91,141,239,0.35));
}

/* Range Slider */
.bt2-range {
  width: 100%;
  accent-color: var(--bt2-accent, #5b8def);
  cursor: pointer;
}

/* Buttons */
.bt2-btn {
  padding: 6px 11px;
  border-radius: 9px;
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.14));
  background: var(--bt2-surface-strong, rgba(255,255,255,0.09));
  color: inherit;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.15s, transform 0.1s;
}
.bt2-btn:hover { background: var(--bt2-surface-hover, rgba(255,255,255,0.15)); }
.bt2-btn:active { transform: scale(0.97); }
.bt2-btn.icon {
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.bt2-btn.danger { color: #f87171; border-color: rgba(239,68,68,0.35); background: rgba(239,68,68,0.1); }
.bt2-btn.danger:hover { background: rgba(239,68,68,0.2); }
.bt2-btn.primary {
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  color: #fff;
  border-color: rgba(255,255,255,0.2);
  box-shadow: 0 3px 10px var(--bt2-accent-soft, rgba(91,141,239,0.35));
}

.bt2-empty { font-size: 12px; opacity: 0.5; font-style: italic; padding: 2px 0; }
.bt2-event-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.bt2-event-chip {
  padding: 6px 9px;
  border-radius: 9px;
  font-size: 11.5px;
  line-height: 1.35;
  background: var(--bt2-inner, rgba(0,0,0,0.2));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.06));
  opacity: 0.88;
}

.bt2-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.bt2-action-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.bt2-queue-tray {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 6px 8px;
  border-radius: 10px;
  background: var(--bt2-accent-soft, rgba(91,141,239,0.16));
  border: 1px solid var(--bt2-accent-border, rgba(91,141,239,0.38));
}
.bt2-queue-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bt2-surface-strong, rgba(255,255,255,0.12));
  border: 1px solid rgba(255,255,255,0.18);
}
.bt2-queue-x {
  background: transparent;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0 2px;
  font-weight: 700;
  opacity: 0.75;
}
.bt2-queue-x:hover { opacity: 1; }

.bt2-life-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 999px;
  letter-spacing: 0.03em;
}
.bt2-life-alert { background: rgba(16,185,129,0.2); color: #34d399; }
.bt2-life-dazed { background: rgba(245,158,11,0.2); color: #fbbf24; }
.bt2-life-unconscious { background: rgba(168,85,247,0.22); color: #c084fc; }
.bt2-life-dead { background: rgba(148,163,184,0.2); color: #94a3b8; }

.bt2-prey-details {
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.bt2-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.bt2-zone-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.bt2-metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.bt2-mini-stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 9px;
  border-radius: 9px;
  background: var(--bt2-inner, rgba(0,0,0,0.2));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.06));
}
.bt2-mini-val {
  font-weight: 700;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.bt2-feel-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.bt2-feel-tag {
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
  background: var(--bt2-inner, rgba(0,0,0,0.2));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
}
.bt2-feel-tag.crit {
  background: rgba(239,68,68,0.16);
  border-color: rgba(239,68,68,0.38);
  color: #f87171;
}
.bt2-mini-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
  opacity: 0.88;
  min-width: 0;
}
.bt2-telemetry-line {
  font-size: 11.5px;
  line-height: 1.4;
  opacity: 0.86;
}
.bt2-info-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bt2-surface, rgba(255,255,255,0.04));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
}
.bt2-info-line {
  font-size: 12px;
  line-height: 1.4;
  word-break: break-word;
}
.bt2-info-key {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
  margin-right: 6px;
}
.bt2-quote {
  font-size: 12px;
  font-style: italic;
  line-height: 1.4;
  padding: 6px 9px;
  border-radius: 9px;
  border-left: 2px solid var(--bt2-accent, #5b8def);
  background: var(--bt2-accent-soft, rgba(91,141,239,0.12));
  word-break: break-word;
}

/* Live SVG GFX */
.bt2-gfx-box {
  width: 100%;
  border-radius: 12px;
  background: var(--bt2-inner, rgba(0,0,0,0.24));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
  padding: 6px 4px;
  overflow: hidden;
}
.bt2-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 224px;
  margin: 0 auto;
}
.bt2-svg-belly {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
  transform-origin: center center;
}
.bt2-m-still    { animation: bt2-still 4.4s ease-in-out infinite; }
.bt2-m-twitch   { animation: bt2-twitch 5.4s ease-in-out infinite; }
.bt2-m-active   { animation: bt2-active 3.8s ease-in-out infinite; }
.bt2-m-frantic  { animation: bt2-frantic 2.3s ease-in-out infinite; }
.bt2-m-churn    { animation: bt2-churn 3.6s ease-in-out infinite; }
.bt2-m-waterbed { animation: bt2-waterbed 4.4s ease-in-out infinite; }
.bt2-m-walk     { animation: bt2-walk 1.4s ease-in-out infinite; }

@keyframes bt2-still    { 0%,100%{transform:translate(0,0) scale(1,1)} 50%{transform:translate(0,1.5px) scale(1.01,.992)} }
@keyframes bt2-twitch   { 0%,70%,92%,100%{transform:translate(0,0) scale(1,1)} 78%{transform:translate(2.2px,-1.2px) scale(1.018,.99) skewX(1.3deg)} }
@keyframes bt2-active   { 0%,38%,86%,100%{transform:translate(0,0) scale(1,1)} 18%{transform:translate(3px,-2px) scale(1.028,.985) skewX(2deg)} 60%{transform:translate(-3px,2.2px) scale(1.026,1.01) skewX(-2deg)} }
@keyframes bt2-frantic  { 0%,100%{transform:translate(0,0) scale(1,1)} 20%{transform:translate(4.5px,-3px) scale(1.04,.97) skewX(3deg)} 55%{transform:translate(-5px,3px) scale(1.045,.99) skewX(-3.2deg)} 82%{transform:translate(4px,2.5px) scale(1.03,1.02) skewX(2.4deg)} }
@keyframes bt2-churn    { 0%,100%{transform:scale(1.015,.99)} 45%{transform:translate(0,4px) scale(.955,1.038)} }
@keyframes bt2-waterbed { 0%,100%{transform:translate(-3px,2.5px) scale(1.026,.98) skewX(-2.2deg)} 50%{transform:translate(3px,2.5px) scale(1.026,.98) skewX(2.2deg)} }
@keyframes bt2-walk     { 0%,50%,100%{transform:translate(0,-2px) scale(.99,1.012)} 25%,75%{transform:translate(0,4px) scale(1.026,.976)} }

.bt2-sub-a { transform-origin: 150px 80px; animation: bt2-bulge-a 3.8s ease-in-out infinite; }
.bt2-sub-b { transform-origin: 110px 150px; animation: bt2-bulge-b 4.2s ease-in-out infinite; }
@keyframes bt2-bulge-a { 0%,38%,100%{transform:translate(-14px,12px) scale(.65);opacity:0} 20%{transform:translate(5px,-4px) scale(1.08,.96);opacity:.92} }
@keyframes bt2-bulge-b { 0%,44%,86%,100%{transform:translate(12px,-10px) scale(.65);opacity:0} 60%{transform:translate(-5px,5px) scale(1.06,.95);opacity:.88} }
.bt2-wave {
  animation: bt2-wave-slide 4s linear infinite;
}
@keyframes bt2-wave-slide {
  0%   { transform: translateX(0); }
  100% { transform: translateX(-110px); }
}
.bt2-bubble {
  animation: bt2-bubble-rise 3s ease-in infinite;
}
@keyframes bt2-bubble-rise {
  0%   { transform: translateY(0); opacity: 0; }
  20%  { opacity: 0.65; }
  85%  { opacity: 0.45; }
  100% { transform: translateY(-68px); opacity: 0; }
}
.bt2-prey-thrash {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-thrash-jitter 0.55s ease-in-out infinite alternate;
}
@keyframes bt2-thrash-jitter {
  0%   { transform: translate(-1.5px, -1px) rotate(-3deg); }
  100% { transform: translate(1.5px, 1px) rotate(3deg); }
}
.bt2-prey-top-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bt2-prey-gfx {
  width: 62px;
  flex-shrink: 0;
}
.bt2-svg-prey {
  width: 100%;
  height: auto;
  display: block;
}
.bt2-prey-zones-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bt2-gfx-flow {
  width: 100%;
}
.bt2-svg-flow {
  width: 100%;
  height: auto;
  display: block;
}
.bt2-svg-gi {
  width: 100%;
  max-width: 245px;
  height: auto;
  display: block;
  margin: 0 auto;
}
.bt2-peristalsis {
  animation: bt2-peri-pulse 3.2s ease-in-out infinite;
}
@keyframes bt2-peri-pulse {
  0%, 100% { opacity: 0.55; }
  50%      { opacity: 0.95; }
}
.bt2-haustra-wave {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-haustra-pulse 3.8s ease-in-out infinite;
}
.bt2-haustra-cramp {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-haustra-squeeze 1.8s ease-in-out infinite;
}
@keyframes bt2-haustra-pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.035, 0.975); }
}
@keyframes bt2-haustra-squeeze {
  0%, 100% { transform: scale(1); }
  35%      { transform: scale(0.95, 1.05); }
  65%      { transform: scale(1.04, 0.96); }
}
.bt2-bolus-shift {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-bolus-squish 3.4s ease-in-out infinite;
}
@keyframes bt2-bolus-squish {
  0%, 100% { transform: scale(1) translateY(0); }
  50%      { transform: scale(0.96, 1.04) translateY(0.8px); }
}
.bt2-coil-wave {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-coil-breathe 3.6s ease-in-out infinite;
}
@keyframes bt2-coil-breathe {
  0%, 100% { transform: scale(1, 1) translateY(0); }
  50%      { transform: scale(1.015, 0.985) translateY(1.1px); }
}
.bt2-gas-bob {
  transform-box: fill-box;
  transform-origin: center;
  animation: bt2-gas-drift 2.6s ease-in-out infinite alternate;
}
@keyframes bt2-gas-drift {
  0%   { transform: translate(0, 0) scale(0.9); opacity: 0.45; }
  100% { transform: translate(0, -2.5px) scale(1.12); opacity: 0.85; }
}
.bt2-flow-dash {
  animation: bt2-dash-move 1.1s linear infinite;
}
@keyframes bt2-dash-move {
  from { stroke-dashoffset: 22; }
  to   { stroke-dashoffset: 0; }
}

/* Character Switcher Bar & Skin Tone Swatches */
.bt2-roster-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 1px;
}
.bt2-roster-bar::-webkit-scrollbar { display: none; }
.bt2-actor-pill {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--bt2-surface, rgba(255,255,255,0.06));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.12));
  color: inherit;
  cursor: pointer;
  opacity: 0.72;
  transition: all 0.15s ease;
}
.bt2-actor-pill:hover { opacity: 0.95; }
.bt2-actor-pill.active {
  opacity: 1;
  color: #fff;
  background: linear-gradient(135deg, var(--bt2-accent, #5b8def), var(--bt2-accent-2, #8b5cf6));
  border-color: rgba(255,255,255,0.22);
}
.bt2-actor-pill.add {
  border-style: dashed;
  opacity: 0.78;
}
.bt2-skin-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
}
.bt2-swatch {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 2px solid rgba(255,255,255,0.2);
  cursor: pointer;
  padding: 0;
  transition: transform 0.12s, box-shadow 0.12s;
}
.bt2-swatch:hover { transform: scale(1.1); }
.bt2-swatch.active {
  border-color: #fff;
  box-shadow: 0 0 0 2px var(--bt2-accent, #5b8def);
  transform: scale(1.12);
}
.bt2-prompt-pre {
  margin: 0;
  padding: 9px;
  border-radius: 9px;
  background: var(--bt2-inner, rgba(0,0,0,0.34));
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.09));
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  line-height: 1.42;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 240px;
  overflow-y: auto;
  user-select: text;
  -webkit-user-select: text;
}

@media (max-width: 600px) {
  #bt2-panel {
    top: calc(env(safe-area-inset-top, 0px) + 8px);
    bottom: calc(env(safe-area-inset-bottom, 0px) + 8px);
    left: 8px;
    right: 8px;
    width: auto;
    max-width: none;
    max-height: none;
    border-radius: 16px;
  }
  .bt2-input, .bt2-select {
    font-size: 14px;
    padding: 8px 10px;
  }
  .bt2-tab-btn {
    padding: 7px 8px;
    font-size: 11.5px;
  }
}
`;

// src/backend/sim/actions.ts
function tryWakeSleepingPrey(state, chance, actionDesc, events) {
  for (const item of state.items) {
    if (item.organ !== "stomach" || item.type !== "Prey" || item.lifeState === "dead" || !item.sleeping) continue;
    if (Math.random() < chance) {
      item.sleeping = false;
      item.doing = `woken up by ${actionDesc}`;
      events.push({ category: "struggle", message: `${item.name} woke up from ${actionDesc}!` });
    } else {
      events.push({ category: "struggle", message: `${item.name} stirred faintly in their sleep.` });
    }
  }
}
function tryWakeSleepingPred(state, chance, preyName, reason, events) {
  if (!state.sleeping) return;
  if (Math.random() < chance) {
    state.sleeping = false;
    events.push({ category: "struggle", message: `Woken up by ${preyName} ${reason}!` });
  }
}
function runSingleAction(state, kind, targetId, volume, events) {
  if (kind === "rub") {
    state.indigestion = clamp(state.indigestion - 16, 0, 100);
    state.gasL = Math.max(0, Number((state.gasL * 0.85).toFixed(2)));
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        if (item.willingness === "willing" || item.willingness === "eager") {
          item.morale = "Content";
          item.arousal = Math.round(clamp((item.arousal ?? 0) + 14, 0, 100));
        } else {
          item.arousal = Math.round(clamp((item.arousal ?? 0) + 5, 0, 100));
        }
      }
    }
    events.push({ category: "digestion", message: "Gentle belly rub settled indigestion and gas." });
    tryWakeSleepingPrey(state, 0.2, "the gentle belly rub", events);
    return;
  }
  if (kind === "squeeze") {
    state.acid = clamp(state.acid + 6, 0, 100);
    let pushedNote = "";
    if (state.slurryL > 0.05) {
      const pushed = state.slurryL < 0.2 ? state.slurryL : Number((state.slurryL * 0.12).toFixed(2));
      state.slurryL = Math.max(0, Number((state.slurryL - pushed).toFixed(2)));
      state.smallIntestineL = Number((state.smallIntestineL + pushed).toFixed(2));
      pushedNote = ` and pushed ${pushed.toFixed(1)}L slurry into the intestines`;
    }
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.stamina = clamp(item.stamina - 14, 0, 100);
        item.submersion = clamp(item.submersion + 18, 0, 100);
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 18, 5, 95));
        item.depth = pctToDepth(item.depthPct);
        item.arousal = Math.round(clamp((item.arousal ?? 0) + (item.willingness === "eager" || item.willingness === "willing" ? 16 : 6), 0, 100));
      }
    }
    events.push({ category: "struggle", message: `Firm belly squeeze compressed prey${pushedNote}.` });
    tryWakeSleepingPrey(state, 0.65, "the firm belly squeeze", events);
    return;
  }
  if (kind === "burp") {
    const ventedGas = Number((state.gasL * 0.75).toFixed(2));
    const ventedAir = Number((state.airL * 0.35).toFixed(2));
    state.gasL = Math.max(0, Number((state.gasL - ventedGas).toFixed(2)));
    state.airL = Math.max(0, Number((state.airL - ventedAir).toFixed(2)));
    state.indigestion = clamp(state.indigestion - 8, 0, 100);
    events.push({
      category: "digestion",
      message: `Relieved ${ventedGas.toFixed(1)}L gas (+${ventedAir.toFixed(1)}L air).`
    });
    tryWakeSleepingPrey(state, 0.3, "the loud burp and shift", events);
    return;
  }
  if (kind === "swallowAir") {
    const added = clamp(volume ?? 2, 0.5, 10);
    mixFreshAir(state, added);
    events.push({
      category: "digestion",
      message: `Swallowed ${added.toFixed(1)}L fresh air (oxygen ${Math.round(state.oxygenPct)}%).`
    });
    return;
  }
  if (kind === "flex") {
    state.acid = clamp(state.acid + 4, 0, 100);
    state.indigestion = clamp(state.indigestion - 6, 0, 100);
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.stamina = clamp(item.stamina - 10, 0, 100);
        item.struggleRate = Number((item.struggleRate * 0.5).toFixed(2));
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 22, 5, 95));
        item.depth = pctToDepth(item.depthPct);
        item.doing = "pinned tightly by flexed stomach walls";
      }
    }
    events.push({ category: "struggle", message: "Flexed abs tightly, pinning prey down and restricting movement." });
    tryWakeSleepingPrey(state, 0.75, "the tight ab flex", events);
    return;
  }
  if (kind === "crush") {
    state.acid = clamp(state.acid + 10, 0, 100);
    state.indigestion = clamp(state.indigestion + 18, 0, 100);
    const lostAir = Number((state.airL * 0.35).toFixed(2));
    state.airL = Math.max(0, Number((state.airL - lostAir).toFixed(2)));
    state.gasL = Math.max(0, Number((state.gasL * 0.8).toFixed(2)));
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.stamina = clamp(item.stamina - 26, 0, 100);
        item.breath = clamp(item.breath - 18, 0, 100);
        item.submersion = clamp(item.submersion + 28, 0, 100);
        item.depthPct = 8;
        item.depth = "bottom";
        item.doing = "crushed deep under heavy pressure";
      }
    }
    events.push({
      category: "struggle",
      message: `Crushed belly hard \u2014 forced out ${lostAir.toFixed(1)}L air and drained prey (+18% indigestion).`
    });
    tryWakeSleepingPrey(state, 0.95, "the heavy crush", events);
    return;
  }
  if (kind === "passChamber") {
    if ((state.character.stomachCount ?? 1) !== 2) return;
    const ch2Name = state.character.stomachNames?.[1] || "Lower Stomach";
    let movedCount = 0;
    for (const item of state.items) {
      if (item.organ === "stomach" && (item.chamber ?? 0) === 0) {
        item.chamber = 1;
        movedCount++;
      }
    }
    let movedSlurry = 0;
    if (state.slurryL > 0.05) {
      movedSlurry = Number((state.slurryL * 0.45).toFixed(2));
      state.slurryL = Math.max(0, Number((state.slurryL - movedSlurry).toFixed(2)));
      state.slurry2L = Number(((state.slurry2L ?? 0) + movedSlurry).toFixed(2));
    }
    if (movedCount > 0 || movedSlurry > 0) {
      events.push({
        category: "digestion",
        message: `Pushed ${movedCount > 0 ? `${movedCount} item(s)` : ""}${movedCount > 0 && movedSlurry > 0 ? " + " : ""}${movedSlurry > 0 ? `${movedSlurry.toFixed(1)}L slurry` : ""} down into ${ch2Name}.`
      });
    }
    return;
  }
  if (kind === "expelColon") {
    const ct = computeColonTelemetry(state);
    if (ct.plugged) {
      events.push({
        category: "digestion",
        message: `Cannot expel \u2014 plug is blocking the colon (${ct.totalL.toFixed(1)}L held back)!`
      });
      return;
    }
    const waste = state.colonWasteL;
    const remCount = state.colonRemains.length;
    const gearCount = state.colonGear.length;
    const consLabel = ct.consistencyLabel.toLowerCase();
    state.colonWasteL = 0;
    state.colonGasL = 0;
    state.colonRemains = [];
    state.colonGear = [];
    state.colonClenching = false;
    state.holdStrain = 0;
    state.wasteConsistency = "normal";
    for (const entry of state.digestedLog) {
      if (entry.fate === "colon") entry.fate = "expelled";
    }
    if (waste > 0.01 || remCount > 0 || gearCount > 0) {
      const extras = [];
      if (remCount > 0) extras.push(`${remCount} whole remains`);
      if (gearCount > 0) extras.push(`${gearCount} intact item(s)`);
      events.push({
        category: "digestion",
        message: `Expelled ${waste.toFixed(1)}L (${consLabel})${extras.length ? ` + ${extras.join(", ")}` : ""} \u2014 relieved & lighter.`
      });
    }
    return;
  }
  if (kind === "secreteNectar") {
    state.acid = clamp(state.acid + 5, 0, 100);
    state.indigestion = clamp(state.indigestion - 10, 0, 100);
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.arousal = Math.round(clamp((item.arousal ?? 0) + 18, 0, 100));
        item.stamina = clamp(item.stamina - 8, 0, 100);
        item.doing = "dizzied by sweet intoxicating nectar";
      }
    }
    events.push({ category: "digestion", message: "Secreted sweet intoxicating nectar inside the pod (+18% prey arousal)." });
    return;
  }
  if (kind === "constrictPod") {
    state.acid = clamp(state.acid + 8, 0, 100);
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.stamina = clamp(item.stamina - 14, 0, 100);
        item.submersion = clamp(item.submersion + 20, 0, 100);
        item.depthPct = Math.round(clamp((item.depthPct ?? 50) - 18, 5, 95));
        item.depth = pctToDepth(item.depthPct);
        item.doing = "squeezed deep into the enzyme pool by constricting pod walls";
      }
    }
    events.push({ category: "struggle", message: "Pod walls constricted tightly, pushing prey deeper into the enzymes." });
    return;
  }
  if (kind === "formAirBubble") {
    const added = clamp(volume ?? 2, 0.5, 8);
    mixFreshAir(state, added);
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.breath = clamp(item.breath + 35, 0, 100);
        item.doing = "breathing inside a fresh air bubble suspended in the gel";
      }
    }
    events.push({ category: "digestion", message: `Formed a ${added.toFixed(1)}L air bubble inside the gel (+35% prey breath).` });
    return;
  }
  if (kind === "constrictCoils") {
    state.acid = clamp(state.acid + 6, 0, 100);
    if (state.slurryL > 0.05) {
      const pushed = Number((state.slurryL * 0.15).toFixed(2));
      state.slurryL = Math.max(0, Number((state.slurryL - pushed).toFixed(2)));
      state.smallIntestineL = Number((state.smallIntestineL + pushed).toFixed(2));
    }
    for (const item of state.items) {
      if (item.organ === "stomach" && item.type === "Prey" && item.lifeState !== "dead") {
        item.stamina = clamp(item.stamina - 18, 0, 100);
        item.submersion = clamp(item.submersion + 16, 0, 100);
        item.posture = "sprawled";
        item.doing = "compressed lengthwise inside tightening serpentine coils";
      }
    }
    events.push({ category: "struggle", message: "Tightened serpentine coils heavily around the bulge." });
    tryWakeSleepingPrey(state, 0.8, "tightening coils", events);
    return;
  }
  const needle = targetId?.toLowerCase();
  const prey = needle ? state.items.find(
    (i) => i.organ === "stomach" && i.type === "Prey" && i.lifeState !== "dead" && (i.id.toLowerCase() === needle || i.name.toLowerCase() === needle)
  ) : void 0;
  if (!prey) return;
  prey.sleeping = false;
  if (kind === "thrash") {
    const postureMult = prey.posture === "curled" || prey.posture === "folded" ? 0.72 : 1;
    const power = clamp(prey.stamina / 100 * (prey.zones.legs / 100) * postureMult, 0.15, 1);
    const indGain = Math.round(18 * power * (state.suppressing ? 0.45 : 1));
    state.indigestion = clamp(state.indigestion + indGain, 0, 100);
    prey.stamina = clamp(prey.stamina - 16, 0, 100);
    state.oxygenPct = clamp(state.oxygenPct - 10, 0, 100);
    prey.doing = "thrashing hard";
    events.push({ category: "struggle", message: `${prey.name} thrashed violently (+${indGain}% indigestion).` });
    tryWakeSleepingPred(state, 0.85, prey.name, "thrashing violently", events);
    return;
  }
  if (kind === "pushUp") {
    prey.stamina = clamp(prey.stamina - 12, 0, 100);
    state.oxygenPct = clamp(state.oxygenPct - 6, 0, 100);
    if (!state.suppressing) {
      const gain = prey.pinnedBy ? 9 : 24;
      prey.depthPct = Math.round(clamp((prey.depthPct ?? 50) + gain, 5, 95));
      prey.depth = pctToDepth(prey.depthPct);
      prey.doing = prey.pinnedBy ? `struggling to push up under ${prey.pinnedBy}` : "pushing toward throat";
      events.push({
        category: "struggle",
        message: `${prey.name} pushed higher (depth ${prey.depthPct}%${prey.pinnedBy ? `, pinned by ${prey.pinnedBy}` : ""}).`
      });
    } else {
      prey.doing = "pinned down while pushing";
      events.push({ category: "struggle", message: `${prey.name} tried to push up, held down by suppression.` });
    }
    tryWakeSleepingPred(state, 0.85, prey.name, "shoving upward", events);
    return;
  }
  if (kind === "flip") {
    const t = computeBellyTelemetry(state);
    let chance = t.fillPct < 55 ? 0.8 : t.fillPct < 85 ? 0.45 : t.fillPct < 100 ? 0.15 : 0.05;
    const limbLeverage = clamp((prey.zones.legs + (prey.zones.arms ?? 100)) / 200, 0.4, 1);
    chance *= limbLeverage;
    if (prey.pinnedBy || state.suppressing) chance *= 0.25;
    prey.stamina = clamp(prey.stamina - 16, 0, 100);
    state.indigestion = clamp(state.indigestion + 10, 0, 100);
    if (Math.random() < chance) {
      let nextPosture;
      if (prey.posture === "inverted" || prey.posture === "folded" || prey.posture === "sprawled") {
        nextPosture = t.fillPct >= 55 ? "curled" : "crouched";
        prey.entry = "feet-first";
      } else if (prey.posture === "curled") {
        nextPosture = t.fillPct < 45 ? "upright" : "crouched";
        prey.entry = "feet-first";
      } else {
        nextPosture = "curled";
      }
      prey.posture = nextPosture;
      const headH = POSTURE_HEIGHTS[nextPosture].head;
      prey.headSubmerged = prey.submersion / 100 >= headH + 0.05;
      prey.doing = `shifted into ${POSTURE_LABEL[nextPosture].toLowerCase()}`;
      events.push({
        category: "struggle",
        message: `${prey.name} twisted inside with a huge belly lurch into ${POSTURE_LABEL[nextPosture]}!`
      });
    } else {
      prey.doing = "wedged too tightly to shift posture";
      events.push({
        category: "struggle",
        message: `${prey.name} tried to shift posture, but it was too cramped (${Math.round(t.fillPct)}% full).`
      });
    }
    tryWakeSleepingPred(state, 0.65, prey.name, "twisting heavily inside", events);
    return;
  }
  if (kind === "pressOut") {
    const armMult = clamp((prey.zones.arms ?? 100) / 100, 0.4, 1);
    prey.stamina = clamp(prey.stamina - 8, 0, 100);
    state.indigestion = clamp(state.indigestion + Math.round(5 * armMult), 0, 100);
    state.arousal = Math.round(clamp(state.arousal + Math.round(6 * armMult), 0, 100));
    prey.doing = "pressing distinct hand and face outlines against the front belly wall";
    events.push({ category: "struggle", message: `${prey.name} pressed visibly outward against the belly wall.` });
    tryWakeSleepingPred(state, 0.65, prey.name, "pressing hard against the belly wall", events);
    return;
  }
  if (kind === "massage") {
    const armMult = clamp((prey.zones.arms ?? 100) / 100, 0.4, 1);
    prey.stamina = clamp(prey.stamina - 6, 0, 100);
    state.indigestion = clamp(state.indigestion - Math.round(10 * armMult), 0, 100);
    state.arousal = Math.round(clamp(state.arousal + Math.round(14 * armMult), 0, 100));
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 10, 0, 100));
    prey.doing = "gently kneading and massaging the warm stomach walls";
    events.push({ category: "struggle", message: `${prey.name} massaged from inside (-${Math.round(10 * armMult)}% indigestion, +${Math.round(14 * armMult)}% arousal).` });
    tryWakeSleepingPred(state, 0.1, prey.name, "kneading softly inside", events);
    return;
  }
  if (kind === "masturbate") {
    prey.stamina = clamp(prey.stamina - 8, 0, 100);
    state.arousal = Math.round(clamp(state.arousal + 8, 0, 100));
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 32, 0, 100));
    prey.doing = "masturbating inside the warm, pulsing walls";
    if (prey.arousal >= 100) {
      prey.orgasmCount = (prey.orgasmCount ?? 0) + 1;
      prey.arousal = 15;
      prey.stamina = clamp(prey.stamina - 12, 0, 100);
      state.arousal = Math.round(clamp(state.arousal + 10, 0, 100));
      events.push({
        category: "struggle",
        message: `${prey.name} masturbated to climax inside (#${prey.orgasmCount}), trembling against the walls!`
      });
    } else {
      events.push({ category: "struggle", message: `${prey.name} is masturbating inside (${prey.arousal}% arousal).` });
    }
    tryWakeSleepingPred(state, 0.35, prey.name, "squirming rhythmically inside", events);
    return;
  }
  if (kind === "gaspAir") {
    prey.stamina = clamp(prey.stamina - 10, 0, 100);
    if (!state.suppressing) {
      prey.depthPct = Math.round(clamp((prey.depthPct ?? 50) + 12, 5, 95));
      prey.depth = pctToDepth(prey.depthPct);
    }
    if (state.airL > 0.2 && state.oxygenPct > 10) {
      prey.breath = clamp(prey.breath + 22, 0, 100);
      state.oxygenPct = Math.round(clamp(state.oxygenPct - 6, 0, 100));
      prey.doing = "straining upward to gasp from the air pocket";
      events.push({ category: "struggle", message: `${prey.name} strained up and gasped for air (+22% breath).` });
    } else {
      prey.doing = "gasping desperately with almost no air left";
      events.push({ category: "struggle", message: `${prey.name} gasped for air, but the pocket is nearly spent!` });
    }
    tryWakeSleepingPred(state, 0.45, prey.name, "straining upward for air", events);
    return;
  }
  if (kind === "tease") {
    prey.stamina = clamp(prey.stamina - 7, 0, 100);
    state.arousal = Math.round(clamp(state.arousal + 16, 0, 100));
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 14, 0, 100));
    prey.doing = "grinding and teasing rhythmically against the sensitive lower walls";
    events.push({ category: "struggle", message: `${prey.name} teased and ground against the inner walls (+16% arousal).` });
    tryWakeSleepingPred(state, 0.35, prey.name, "teasing from inside", events);
    return;
  }
  if (kind === "settle") {
    state.indigestion = clamp(state.indigestion - 6, 0, 100);
    prey.arousal = Math.round(clamp((prey.arousal ?? 0) + 12, 0, 100));
    prey.doing = "settling in calmly";
    prey.morale = "Content";
    events.push({ category: "struggle", message: `${prey.name} settled in comfortably.` });
    tryWakeSleepingPred(state, 0.1, prey.name, "settling in", events);
  }
}
function runActions(state, queued, patchActions) {
  const events = [];
  for (const q of queued) {
    runSingleAction(state, q.kind, q.actor === "pred" ? void 0 : q.actor, q.volume, events);
  }
  for (const a of patchActions) {
    runSingleAction(state, a.kind, a.targetId, a.volume, events);
  }
  state.pendingActions = [];
  return events;
}

// src/backend/sim/digestion.ts
var MATERIAL_ACID_RATE = {
  cloth: 1.25,
  leather: 0.65,
  magic: 0.1,
  plastic: 0.02,
  metal: 0.01,
  silicone: 0
};
function zoneExposureMult(zone, item) {
  const z = normalizeGearZone(zone);
  if (z === "internal") {
    return item.zones.torso > 40 ? 0 : 1;
  }
  const heights = POSTURE_HEIGHTS[item.posture ?? "curled"] ?? POSTURE_HEIGHTS.curled;
  let partH = heights.torso;
  let layerMult = 1;
  if (z === "head" || z === "neck") {
    partH = heights.head;
  } else if (z === "outerwear" || z === "back") {
    partH = heights.torso;
    layerMult = 1.15;
  } else if (z === "top") {
    partH = heights.torso;
  } else if (z === "underwear_top") {
    partH = heights.torso;
    layerMult = 0.82;
  } else if (z === "hands") {
    partH = heights.arms;
  } else if (z === "bottoms") {
    partH = (heights.pelvis + heights.legs) * 0.5;
  } else if (z === "underwear_bottom") {
    partH = heights.pelvis;
    layerMult = 0.82;
  } else if (z === "socks") {
    partH = heights.feet;
    layerMult = 0.88;
  } else if (z === "shoes") {
    partH = heights.feet;
    layerMult = 1.15;
  }
  const heightMult = clamp(1.35 - partH * 0.65, 0.72, 1.38);
  return Number((heightMult * layerMult).toFixed(2));
}
var BASE_BREAKDOWN_PER_HOUR = 16;
var WILL_SPEED = {
  eager: 1.35,
  willing: 1.2,
  reluctant: 1,
  fighting: 0.78
};
var ACTIVITY_DIGEST_MULT = {
  resting: 1.25,
  normal: 1,
  active: 0.85,
  strenuous: 0.65
};
var DEPTH_HEIGHT = {
  bottom: 0.1,
  middle: 0.45,
  top: 0.75
};
function computePreyZones(item) {
  const p = item.progress;
  if (p <= 0.1) return { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 };
  const heights = POSTURE_HEIGHTS[item.posture ?? "curled"] ?? POSTURE_HEIGHTS.curled;
  const maxSwing = (18 + item.submersion / 100 * 16) * Math.min(1, p / 25);
  const calc = (h2) => Math.round(clamp(100 - (p + (0.5 - h2) * maxSwing), 0, 100));
  return {
    head: calc(heights.head),
    torso: calc(heights.torso),
    arms: calc(heights.arms),
    pelvis: calc(heights.pelvis),
    legs: calc(heights.legs),
    feet: calc(heights.feet)
  };
}
function updateSubmersion(state) {
  const cap = getStomachCapacity(state);
  const slurryFill = cap > 0 ? clamp(state.slurryL / cap, 0, 1.2) : 0;
  const fluidHeight = clamp(state.acid / 100 * 0.45 + slurryFill * 0.75, 0.05, 1.15);
  const stomachPrey = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey").sort((a, b) => (a.depthPct ?? 50) - (b.depthPct ?? 50));
  for (let idx = 0; idx < stomachPrey.length; idx++) {
    const cur = stomachPrey[idx];
    const above = stomachPrey[idx + 1];
    if (above) {
      cur.pinnedBy = above.name;
    } else {
      cur.pinnedBy = void 0;
    }
  }
  for (const item of state.items) {
    if (item.organ !== "stomach") continue;
    const dp = typeof item.depthPct === "number" ? clamp(item.depthPct, 0, 100) : DEPTH_HEIGHT[item.depth] * 100;
    item.depthPct = Math.round(dp);
    item.depth = pctToDepth(item.depthPct);
    const normHeight = item.depthPct / 100;
    const pinBonus = item.pinnedBy ? 12 : 0;
    const sub = clamp((fluidHeight - normHeight * 0.72) / 0.65 * 100 + pinBonus, 10, 100);
    item.submersion = Math.round(sub);
    const headHeight = (POSTURE_HEIGHTS[item.posture ?? "curled"] ?? POSTURE_HEIGHTS.curled).head;
    item.headSubmerged = item.submersion / 100 >= headHeight + 0.05;
  }
}
function runGiPipeline(state, settings, elapsedHours) {
  const events = [];
  const cap = getStomachCapacity(state);
  const isDual = (state.character.stomachCount ?? 1) === 2;
  const directAbsorb = usesDirectAbsorption(state);
  const isPlant = state.character.bodyType === "plant";
  const actMult = ACTIVITY_DIGEST_MULT[state.activity] ?? 1;
  const metaMult = clamp(state.character.metabolismMult || 1, 0.25, 4);
  const speedMult = clamp((settings.digestionSpeed || 1) * metaMult, 0.25, 6);
  const stomachItems = state.items.filter((i) => i.organ === "stomach");
  let hasAlcohol = false;
  let hasSpicy = false;
  let hasSoothing = false;
  let hasFatty = false;
  let hasWater = false;
  for (const item of stomachItems) {
    if (item.effect === "alcohol") hasAlcohol = true;
    if (item.effect === "spicy") hasSpicy = true;
    if (item.effect === "soothing") hasSoothing = true;
    if (item.effect === "fatty") hasFatty = true;
    if (item.effect === "water") hasWater = true;
  }
  if (hasAlcohol) {
    state.alcoholBoost = clamp(state.alcoholBoost + 25 * elapsedHours, 0, 100);
  } else {
    state.alcoholBoost = clamp(state.alcoholBoost - 15 * elapsedHours, 0, 100);
  }
  const solidVol = stomachItems.reduce((acc, i) => acc + i.volume, 0);
  const fillRatio = cap > 0 ? (solidVol + state.slurryL) / cap : 0;
  if (stomachItems.length > 0 || state.slurryL > 0.2) {
    const boost = (hasAlcohol ? 6 : 0) + (hasSpicy ? 8 : 0);
    state.acid = clamp(state.acid + (8 + fillRatio * 14 + boost) * elapsedHours, 15, 100);
  } else {
    state.acid = clamp(state.acid - 10 * elapsedHours, 20, 100);
  }
  if (isDual) {
    const hasCh2 = stomachItems.some((i) => (i.chamber ?? 0) === 1) || (state.slurry2L ?? 0) > 0.2;
    state.acid2 = hasCh2 ? clamp((state.acid2 ?? 35) + 16 * elapsedHours, 25, 100) : clamp((state.acid2 ?? 35) - 10 * elapsedHours, 30, 100);
  }
  let targetPotency = 1 + state.alcoholBoost / 100 * 0.35 + (hasSpicy ? 0.15 : 0);
  if (hasWater) targetPotency -= 0.25;
  if (hasSoothing) targetPotency -= 0.3;
  targetPotency = clamp(targetPotency, 0.4, 1.8);
  state.acidPotency = Number(
    clamp(state.acidPotency + (targetPotency - state.acidPotency) * Math.min(1, 0.6 * elapsedHours), 0.3, 2).toFixed(2)
  );
  if (hasSoothing) {
    state.indigestion = clamp(state.indigestion - 10 * elapsedHours, 0, 100);
  }
  if (hasSpicy && fillRatio > 0.85) {
    state.indigestion = clamp(state.indigestion + 4 * elapsedHours, 0, 100);
  }
  const curTemp = typeof state.tempC === "number" ? state.tempC : 37;
  let targetTemp = 37;
  if (stomachItems.length > 0 || state.slurryL > 0.2) {
    targetTemp += state.acid / 100 * 1.4 + Math.min(1, fillRatio * 0.8);
  }
  if (hasAlcohol || state.alcoholBoost > 20) targetTemp += 0.9;
  if (hasSpicy) targetTemp += 1.2;
  if (hasWater) targetTemp -= 1.6;
  if (hasSoothing) targetTemp -= 0.7;
  targetTemp = clamp(targetTemp, 34.5, 41.5);
  state.tempC = Number(
    clamp(curTemp + (targetTemp - curTemp) * Math.min(1, 0.65 * elapsedHours), 34.5, 41.5).toFixed(1)
  );
  updateSubmersion(state);
  const alcoholMult = 1 + state.alcoholBoost / 100 * 0.35;
  const acidMult = (0.5 + state.acid / 100) * state.acidPotency * alcoholMult;
  const surviving = [];
  const newlyDetachedGear = [];
  let newlyLiquefied = 0;
  for (const item of state.items) {
    if (item.organ !== "stomach") {
      surviving.push(item);
      continue;
    }
    if (item.hold) {
      surviving.push(item);
      continue;
    }
    if (item.type === "Drink") {
      const rate = 65 * actMult * speedMult * elapsedHours;
      const prevProg2 = item.progress;
      const nextProg2 = clamp(prevProg2 + rate, 0, 100);
      const deltaFrac2 = (nextProg2 - prevProg2) / 100;
      const movedVol = item.initialVolume * deltaFrac2;
      item.volume = Math.max(0, Number((item.volume - movedVol).toFixed(3)));
      item.progress = nextProg2;
      if (item.effect === "water") {
        state.slurryL = Number((state.slurryL + movedVol * 0.4).toFixed(3));
      } else {
        state.slurryL = Number((state.slurryL + movedVol).toFixed(3));
      }
      if (item.effect === "alcohol") {
        state.gasL = Number((state.gasL + movedVol * 0.15).toFixed(3));
      }
      if (nextProg2 >= 100) {
        events.push({ category: "digestion", message: `${item.name} absorbed into stomach liquid.` });
        continue;
      }
      surviving.push(item);
      continue;
    }
    if (item.type === "Object") {
      const mat = item.material ?? "plastic";
      const subMult2 = 0.35 + item.submersion / 100 * 0.9;
      const wear = 24 * MATERIAL_ACID_RATE[mat] * acidMult * subMult2 * speedMult * elapsedHours;
      const currentHealth = Math.round(clamp(100 - item.progress - wear, 0, 100));
      item.progress = Number(clamp(100 - currentHealth, 0, 100).toFixed(1));
      if (currentHealth <= 0) {
        events.push({ category: "digestion", message: `${item.name} (${mat}) dissolved in the stomach.` });
        continue;
      }
      const passChance = 28 * actMult * speedMult * elapsedHours;
      item.stamina = clamp(item.stamina - passChance, 0, 100);
      if (item.stamina <= 0) {
        const gearObj = {
          id: `obj_${item.id}`,
          name: item.name,
          material: mat,
          zone: item.zone ?? "accessory",
          integrity: currentHealth,
          volume: item.volume
        };
        newlyDetachedGear.push(gearObj);
        events.push({
          category: "digestion",
          message: `${item.name} (${currentHealth}% intact) entered the small intestine.`
        });
        continue;
      }
      surviving.push(item);
      continue;
    }
    const subMult = 0.25 + item.submersion / 100 * 1;
    const sizeMult = clamp(Math.pow(Math.max(0.2, cap / Math.max(0.5, item.initialVolume)), 0.18), 0.7, 1.4);
    const typeMult = item.type === "Prey" ? 0.78 : 1;
    const willMult = item.type === "Prey" ? item.lifeState === "dead" ? 1.25 : WILL_SPEED[item.willingness] ?? 1 : 1;
    let gearGate = 1;
    if (item.type === "Prey" && item.gear.length > 0) {
      const nextGear = [];
      let shieldSum = 0;
      for (const g of item.gear) {
        const matRate = MATERIAL_ACID_RATE[g.material] ?? 0.5;
        const zoneMult = zoneExposureMult(g.zone, item);
        const wear = 24 * matRate * zoneMult * acidMult * subMult * speedMult * elapsedHours;
        const nextInt = Math.round(clamp(g.integrity - wear, 0, 100));
        if (nextInt <= 0) {
          events.push({
            category: "digestion",
            message: `${item.name}'s ${g.name} (${g.material}) dissolved in the stomach.`
          });
          continue;
        }
        nextGear.push({ ...g, integrity: nextInt });
        if (g.zone !== "internal" && g.zone !== "accessory") {
          shieldSum += nextInt / 100;
        }
      }
      item.gear = nextGear;
      if (shieldSum > 0) {
        gearGate = clamp(1 - Math.min(0.4, shieldSum * 0.14), 0.6, 1);
      }
    }
    const staminaGate = item.type === "Prey" && item.lifeState !== "dead" && item.stamina > 50 && item.willingness !== "eager" ? 0.75 : 1;
    const itemChamber = isDual ? item.chamber ?? 0 : 0;
    const chamberSpeedMult = isDual ? itemChamber === 0 ? 0.78 : 1.18 : 1;
    const deltaProg = BASE_BREAKDOWN_PER_HOUR * acidMult * chamberSpeedMult * subMult * sizeMult * typeMult * willMult * gearGate * staminaGate * actMult * speedMult * elapsedHours;
    const prevProg = item.progress;
    const nextProg = clamp(prevProg + deltaProg, 0, 100);
    const deltaFrac = (nextProg - prevProg) / 100;
    const digestibleTotal = item.initialVolume * (1 - item.remainsFraction);
    const liquefiedNow = digestibleTotal * deltaFrac;
    newlyLiquefied += liquefiedNow;
    item.progress = Number(nextProg.toFixed(1));
    item.volume = Math.max(0, Number((item.initialVolume * (1 - nextProg / 100 * (1 - item.remainsFraction))).toFixed(2)));
    if (isDual && itemChamber === 1) {
      state.slurry2L = Number(((state.slurry2L ?? 0) + liquefiedNow).toFixed(2));
    } else {
      state.slurryL = Number((state.slurryL + liquefiedNow).toFixed(2));
    }
    if (isPlant && item.type === "Prey" && item.lifeState !== "dead") {
      item.arousal = Math.round(clamp((item.arousal ?? 0) + 12 * elapsedHours, 0, 100));
    }
    if (isDual && itemChamber === 0 && nextProg >= 35 && nextProg < 100) {
      item.chamber = 1;
      const ch2Name = state.character.stomachNames?.[1] || "Lower Stomach";
      events.push({
        category: "digestion",
        message: `${item.name} softened and slid down into ${ch2Name}!`
      });
    }
    if (item.type === "Prey") {
      item.zones = computePreyZones(item);
    }
    if (nextProg >= 100) {
      const detachedCount = item.gear.length;
      for (const g of item.gear) {
        if (g.integrity > 0) {
          newlyDetachedGear.push({ ...g });
        }
      }
      const remainsL = Number((item.initialVolume * item.remainsFraction).toFixed(2));
      const gearNote = detachedCount > 0 ? `, ${detachedCount} gear item(s) entering intestines` : "";
      if (remainsL >= 0.1) {
        if (item.type === "Prey") {
          const skullVol = Number(Math.max(0.1, remainsL * 0.22).toFixed(2));
          const ribVol = Number(Math.max(0.1, remainsL * 0.38).toFixed(2));
          const limbVol = Number(Math.max(0.1, remainsL - skullVol - ribVol).toFixed(2));
          state.colonRemains.push(
            { id: `rem_${item.id}_sk`, name: `${item.name} (Skull)`, volume: skullVol, transitPct: 6, boneGroup: "skull", preyName: item.name },
            { id: `rem_${item.id}_rb`, name: `${item.name} (Ribcage & Spine)`, volume: ribVol, transitPct: 2, boneGroup: "ribcage", preyName: item.name },
            { id: `rem_${item.id}_lb`, name: `${item.name} (Limb Bones)`, volume: limbVol, transitPct: 0, boneGroup: "limbs", preyName: item.name }
          );
        } else {
          state.colonRemains.push({
            id: `rem_${item.id}`,
            name: `${item.name} (remains)`,
            volume: remainsL,
            transitPct: 0,
            boneGroup: "remains"
          });
        }
        events.push({
          category: "digestion",
          message: `${item.name} fully liquefied (${remainsL.toFixed(1)}L whole bones${gearNote}).`
        });
      } else {
        events.push({
          category: "digestion",
          message: `${item.name} fully liquefied into slurry${gearNote}.`
        });
      }
      if (item.type === "Prey") {
        const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1);
        const estGrowthKg = Number((item.initialVolume * (1 - item.remainsFraction) * retention).toFixed(2));
        state.digestedLog.push({
          id: `dig_${item.id}_${Date.now().toString(36)}`,
          name: item.name,
          initialVolume: Number(item.initialVolume.toFixed(1)),
          willingness: item.willingness,
          entry: item.entry,
          swallowedTime: item.swallowedTime || state.time,
          expiredTime: item.expiredTime,
          liquefiedTime: state.time,
          orgasmCount: item.orgasmCount || 0,
          lastWords: item.lastWords || item.speech,
          growthKg: estGrowthKg,
          fate: "stomach"
        });
      }
      continue;
    }
    surviving.push(item);
  }
  state.items = surviving;
  if (newlyLiquefied > 0) {
    state.gasL = Number(clamp(state.gasL + newlyLiquefied * 0.08, 0, cap * 0.45).toFixed(2));
  }
  const passiveVent = (state.activity === "resting" ? 0.8 : 0.3) * elapsedHours;
  state.gasL = Math.max(0, Number((state.gasL - passiveVent).toFixed(2)));
  const emptyRateFrac = clamp((settings.emptyingRatePct || 15) / 100, 0.02, 0.8);
  const fattyMult = hasFatty ? 0.7 : 1;
  if (directAbsorb) {
    if (state.slurryL > 0) {
      const absFrac = clamp(0.18 * actMult * speedMult * elapsedHours, 0, 0.75);
      const absorbed = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * absFrac).toFixed(2));
      state.slurryL = Math.max(0, Number((state.slurryL - absorbed).toFixed(2)));
      state.totalDigestedVol = Number((state.totalDigestedVol + absorbed).toFixed(2));
      if (settings.nutrientAbsorption && absorbed > 0) {
        const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1);
        const weightGain = Number((absorbed * retention).toFixed(3));
        if (weightGain > 1e-3) {
          state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2));
        }
      }
    }
  } else if (isDual) {
    if (state.slurryL > 0) {
      const passFrac = clamp(0.22 * actMult * speedMult * elapsedHours, 0, 0.85);
      const passed = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * passFrac).toFixed(2));
      state.slurryL = Math.max(0, Number((state.slurryL - passed).toFixed(2)));
      state.slurry2L = Number(((state.slurry2L ?? 0) + passed).toFixed(2));
    }
    if ((state.slurry2L ?? 0) > 0) {
      const drainedFrac = clamp(emptyRateFrac * actMult * fattyMult * speedMult * elapsedHours, 0, 0.85);
      const drained = (state.slurry2L ?? 0) < 0.08 ? state.slurry2L ?? 0 : Number(((state.slurry2L ?? 0) * drainedFrac).toFixed(2));
      state.slurry2L = Math.max(0, Number(((state.slurry2L ?? 0) - drained).toFixed(2)));
      state.smallIntestineL = Number((state.smallIntestineL + drained).toFixed(2));
    }
  } else if (state.slurryL > 0) {
    const drainedFrac = clamp(emptyRateFrac * actMult * fattyMult * speedMult * elapsedHours, 0, 0.85);
    const drained = state.slurryL < 0.08 ? state.slurryL : Number((state.slurryL * drainedFrac).toFixed(2));
    state.slurryL = Math.max(0, Number((state.slurryL - drained).toFixed(2)));
    state.smallIntestineL = Number((state.smallIntestineL + drained).toFixed(2));
  }
  if (state.smallIntestineL > 0) {
    const absorbFrac = clamp(0.18 * actMult * speedMult * elapsedHours, 0, 0.75);
    const processed = state.smallIntestineL < 0.08 ? state.smallIntestineL : Number((state.smallIntestineL * absorbFrac).toFixed(2));
    state.smallIntestineL = Math.max(0, Number((state.smallIntestineL - processed).toFixed(2)));
    state.totalDigestedVol = Number((state.totalDigestedVol + processed).toFixed(2));
    const wasteAdded = Number((processed * 0.12).toFixed(2));
    state.colonWasteL = Number((state.colonWasteL + wasteAdded).toFixed(2));
    const gasFactor = hasSpicy || hasAlcohol || state.alcoholBoost > 20 ? 0.14 : 0.06;
    const colonGasAdded = Number((processed * gasFactor).toFixed(2));
    state.colonGasL = Number(clamp((state.colonGasL ?? 0) + colonGasAdded, 0, Math.max(2, cap * 0.2)).toFixed(2));
    if (wasteAdded > 0) {
      if (hasSpicy || hasAlcohol || state.alcoholBoost > 20) {
        state.wasteConsistency = "churning";
      } else if (hasWater || hasFatty) {
        state.wasteConsistency = "soft";
      } else if (state.colonRemains.length > 0 || state.items.some((i) => i.organ === "stomach" && (i.type === "Prey" || i.type === "Food"))) {
        state.wasteConsistency = "firm";
      } else if (state.colonWasteL > 0 && state.wasteConsistency === "normal") {
        state.wasteConsistency = "normal";
      }
    }
    if (settings.nutrientAbsorption && processed > 0) {
      const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1);
      const weightGain = Number((processed * retention).toFixed(3));
      if (weightGain > 1e-3) {
        const profile = state.character.growthProfile ?? "balanced";
        const hipMult = profile === "pear" ? 0.55 : profile === "all-around" ? 0.4 : profile === "bust" ? 0.12 : 0.25;
        const bustMult = profile === "bust" ? 0.28 : profile === "all-around" ? 0.2 : profile === "pear" ? 0.04 : 0.08;
        state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2));
        state.character.hipSize = Number((state.character.hipSize + weightGain * hipMult).toFixed(2));
        state.character.breastSize = Number((state.character.breastSize + weightGain * bustMult).toFixed(2));
        if (profile === "all-around") {
          state.character.heightCm = Number((state.character.heightCm + weightGain * 0.04).toFixed(2));
        }
        if (state.character.hasPenis) {
          const pMult = profile === "all-around" ? 0.14 : 0.08;
          state.character.penisLengthCm = Number((state.character.penisLengthCm + weightGain * pMult).toFixed(2));
          state.character.penisGirthCm = Number((state.character.penisGirthCm + weightGain * pMult * 0.65).toFixed(2));
          state.character.ballsSize = Number((state.character.ballsSize + weightGain * pMult * 0.5).toFixed(2));
        }
        if (weightGain >= 0.05) {
          events.push({
            category: "absorption",
            message: `Absorbed ${processed.toFixed(1)}L slurry (+${weightGain.toFixed(2)}kg).`
          });
        }
      }
    }
  }
  if (state.smallIntestineGear.length > 0) {
    const transitDelta = 14 * actMult * speedMult * elapsedHours;
    const stillTransiting = [];
    for (const tg of state.smallIntestineGear) {
      const nextPct = Math.round(clamp(tg.transitPct + transitDelta, 0, 100));
      if (nextPct >= 100) {
        state.colonGear.push({ ...tg.item });
        events.push({
          category: "digestion",
          message: `${tg.item.name} (${tg.item.integrity}%) reached the colon.`
        });
      } else {
        stillTransiting.push({ item: tg.item, transitPct: nextPct });
      }
    }
    state.smallIntestineGear = stillTransiting;
  }
  if (state.colonRemains.length > 0) {
    const remDelta = 16 * actMult * speedMult * elapsedHours;
    for (const rem of state.colonRemains) {
      const cur = typeof rem.transitPct === "number" ? rem.transitPct : 50;
      rem.transitPct = Math.round(clamp(cur + remDelta, 0, 100));
    }
  }
  if (state.digestedLog.length > 0) {
    for (const entry of state.digestedLog) {
      if (entry.fate === "expelled") continue;
      if (state.slurryL < 0.5 && state.smallIntestineL < 0.5) {
        entry.fate = "colon";
      } else if (state.slurryL < 0.5) {
        entry.fate = "intestines";
      }
    }
  }
  for (const g of newlyDetachedGear) {
    state.smallIntestineGear.push({ item: g, transitPct: 0 });
  }
  updateSubmersion(state);
  return events;
}

// src/backend/sim/nsfw.ts
function runNsfwModules(state, settings, elapsedHours) {
  const events = [];
  const cap = getStomachCapacity(state);
  const t = computeBellyTelemetry(state);
  if (settings.arousalEngine) {
    const livePrey = state.items.filter(
      (i) => i.type === "Prey" && i.lifeState !== "dead" && !i.hold
    );
    const preyStim = livePrey.reduce(
      (acc, i) => acc + (i.willingness === "eager" || i.willingness === "willing" ? 9 : 6),
      0
    );
    const fullStim = t.fillPct >= 75 ? t.fillPct >= 100 ? 14 : 7 : 0;
    const alcStim = state.alcoholBoost > 15 ? 5 : 0;
    const eggStim = settings.ovipositionEngine && state.eggs ? 6 : 0;
    const infStim = settings.inflationEngine && state.inflatePressure > 40 ? state.inflatePressure * 0.12 : 0;
    const plugStim = state.anatomy.plugged ? 5 : 0;
    const totalStim = preyStim + fullStim + alcStim + eggStim + infStim + plugStim;
    if (totalStim > 0) {
      const gain = totalStim * state.sensitivity * elapsedHours;
      state.arousal = Number(clamp(state.arousal + gain, 0, 100).toFixed(2));
    } else {
      state.arousal = Number(clamp(state.arousal - 12 * elapsedHours, 0, 100).toFixed(2));
    }
    if (state.edgeLock && state.arousal >= 96) {
      state.arousal = 96;
      state.sensitivity = Number(clamp(state.sensitivity + 0.15 * elapsedHours, 1, 2.5).toFixed(2));
    } else if (state.arousal >= 100) {
      state.climaxCount += 1;
      state.arousal = 10;
      state.sensitivity = 1;
      state.indigestion = Math.round(clamp(state.indigestion - 12, 0, 100));
      if (state.character.hasPenis && state.ballsFluidL > 0) {
        const flushed = Number(Math.min(state.ballsFluidL, state.ballsFluidL * 0.55).toFixed(2));
        state.ballsFluidL = Math.max(0, Number((state.ballsFluidL - flushed).toFixed(2)));
      }
      for (const p of livePrey) {
        if (p.organ === "stomach") {
          p.stamina = clamp(p.stamina - 15, 0, 100);
          p.submersion = clamp(p.submersion + 12, 0, 100);
          p.arousal = Math.round(clamp((p.arousal ?? 0) + 22, 0, 100));
        }
      }
      events.push({ category: "struggle", message: "Reached climax \u2014 involuntary contractions squeezed everything inside." });
    }
    if (state.character.hasPenis) {
      if (state.arousal >= 85) state.character.penisState = "engorged";
      else if (state.arousal >= 60) state.character.penisState = "hard";
      else if (state.arousal >= 25) state.character.penisState = "half-hard";
      else state.character.penisState = "soft";
    }
    state.anatomy.bustFlush = state.arousal >= 55;
    if (state.arousal >= 75 && state.anatomy.pussyState === "calm") {
      state.anatomy.pussyState = "aroused";
    }
  }
  if (settings.pregnancyEngine && state.pregnant) {
    const prev = state.pregProgress;
    state.pregProgress = Number(clamp(prev + 4 * elapsedHours, 0, 100).toFixed(1));
    state.pregFluidL = Number(
      clamp(state.pregProgress / 100 * state.pregCount * 5.5, 0.2, state.wombCapacity * 1.4).toFixed(1)
    );
    if (state.pregProgress >= 60) state.anatomy.wombState = "bloated";
    else if (state.pregProgress >= 25) state.anatomy.wombState = "flooding";
    if (prev < 100 && state.pregProgress >= 100) {
      events.push({ category: "organs", message: "Pregnancy reached full term (100% \u2014 in labor!)." });
    }
  }
  if (settings.ovipositionEngine && state.eggs && state.eggs.count > 0) {
    state.eggs.incubatingPct = Number(clamp(state.eggs.incubatingPct + 10 * elapsedHours, 0, 100).toFixed(1));
    if (state.eggs.incubatingPct >= 85) {
      events.push({ category: "organs", message: `Egg clutch (${state.eggs.count}) is stirring and ready to lay.` });
    }
  }
  if (settings.inflationEngine) {
    const totalInf = state.inflateGasL + state.inflateLiquidL;
    if (!state.anatomy.plugged && totalInf > 0) {
      state.inflateGasL = Math.max(0, Number((state.inflateGasL - 1.2 * elapsedHours).toFixed(2)));
      state.inflateLiquidL = Math.max(0, Number((state.inflateLiquidL - 0.6 * elapsedHours).toFixed(2)));
    }
    const nextInf = state.inflateGasL + state.inflateLiquidL;
    state.inflatePressure = Math.round(clamp(nextInf / Math.max(10, cap * 0.7) * 100, 0, 100));
    if (state.inflatePressure >= 85 && state.anatomy.plugged) {
      events.push({ category: "digestion", message: "Inflation pressure critical \u2014 plug holding tight!" });
    }
  }
  if (settings.wasteEngine) {
    const ct = computeColonTelemetry(state);
    if (ct.fillPct >= 100) {
      if (ct.plugged) {
        events.push({
          category: "digestion",
          message: `Colon overfull (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}) \u2014 plug is trapping pressure inside!`
        });
      } else if (ct.clenching) {
        events.push({
          category: "digestion",
          message: `Clenching hard to hold back overfull colon (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}).`
        });
      } else {
        events.push({
          category: "digestion",
          message: `Colon is overfull (${Math.round(ct.fillPct)}%, ${ct.consistencyLabel}) \u2014 desperate need to expel.`
        });
      }
    } else if (ct.fillPct >= 75) {
      events.push({
        category: "digestion",
        message: `Colon cramping & urgent (${Math.round(ct.fillPct)}% full, ${ct.consistencyLabel}).`
      });
    }
  }
  return events;
}

// src/backend/sim/organs.ts
function runExtraOrgans(state, settings, elapsedHours) {
  const events = [];
  const speedMult = clamp(settings.digestionSpeed || 1, 0.25, 5);
  const retention = clamp((settings.massRetentionPct ?? 5) / 100, 0, 1);
  const remaining = [];
  for (const item of state.items) {
    if (item.hold) {
      remaining.push(item);
      continue;
    }
    if (item.organ === "womb" && settings.unbirthEngine) {
      const prev = item.progress;
      const next = clamp(prev + 12 * speedMult * elapsedHours, 0, 100);
      const deltaVol = item.initialVolume * ((next - prev) / 100);
      item.progress = Number(next.toFixed(1));
      item.volume = Math.max(0, Number((item.initialVolume * (1 - next / 100)).toFixed(2)));
      if (settings.nutrientAbsorption && deltaVol > 0) {
        const gain = Number((deltaVol * retention * 1.2).toFixed(3));
        state.character.weightKg = Number((state.character.weightKg + gain).toFixed(2));
        state.character.hipSize = Number((state.character.hipSize + gain * 0.35).toFixed(2));
        state.character.breastSize = Number((state.character.breastSize + gain * 0.15).toFixed(2));
        state.totalDigestedVol = Number((state.totalDigestedVol + deltaVol).toFixed(2));
      }
      if (next >= 100) {
        events.push({ category: "organs", message: `${item.name} was peacefully absorbed in the womb.` });
        continue;
      }
      remaining.push(item);
      continue;
    }
    if (item.organ === "balls" && settings.cockVoreEngine) {
      const prev = item.progress;
      const next = clamp(prev + 14 * speedMult * elapsedHours, 0, 100);
      const deltaVol = item.initialVolume * ((next - prev) / 100);
      item.progress = Number(next.toFixed(1));
      item.volume = Math.max(0, Number((item.initialVolume * (1 - next / 100)).toFixed(2)));
      state.ballsFluidL = Number((state.ballsFluidL + deltaVol * 0.7).toFixed(2));
      if (settings.nutrientAbsorption && state.character.hasPenis && deltaVol > 0) {
        const gain = deltaVol * retention;
        state.character.penisLengthCm = Number((state.character.penisLengthCm + gain * 0.2).toFixed(2));
        state.character.penisGirthCm = Number((state.character.penisGirthCm + gain * 0.14).toFixed(2));
        state.character.ballsSize = Number((state.character.ballsSize + gain * 0.25).toFixed(2));
      }
      if (next >= 100) {
        events.push({
          category: "organs",
          message: `${item.name} fully converted into stored fluid (${state.ballsFluidL.toFixed(1)}L total).`
        });
        continue;
      }
      remaining.push(item);
      continue;
    }
    remaining.push(item);
  }
  state.items = remaining;
  return events;
}

// src/backend/sim/struggle.ts
var WILL_STRUGGLE = {
  eager: -0.15,
  // actively helps settle stomach
  willing: 0.05,
  reluctant: 0.55,
  fighting: 1.45
};
var WILL_AIR_USE = {
  eager: 0.45,
  willing: 0.55,
  reluctant: 1,
  fighting: 1.75
};
function deriveMorale(item) {
  if (item.lifeState === "dead") return "Still";
  if (item.lifeState === "unconscious") return "Unconscious";
  if (item.sleeping) return "Asleep / Peaceful";
  if (item.willingness === "eager" || item.willingness === "willing") {
    if (item.arousal >= 80 || item.orgasmCount > 0) return "Blissed-out / Melting";
    if (item.stamina < 35 || item.lifeState === "dazed") return "Drowsy / Drifting";
    if (item.arousal >= 45) return "Flushed / Aroused";
    return "Calm / Content";
  }
  if (item.arousal >= 80) return "Overwhelmed / Conflicted";
  if (item.breath < 35 || item.lifeState === "dazed") return "Delirious / Gasping";
  if (item.stamina < 25) return "Exhausted / Resigned";
  if (item.progress > 30 || item.breath < 55) return "Panicking";
  return "Defiant";
}
function runStruggleAndVitality(state, elapsedHours) {
  const events = [];
  const telemetry = computeBellyTelemetry(state);
  let totalStruggle = 0;
  let totalOxygenDrain = 0;
  let hasLivePrey = false;
  for (const item of state.items) {
    if (item.organ !== "stomach" || item.type !== "Prey") {
      item.struggleRate = 0;
      continue;
    }
    if (item.lifeState === "dead") {
      item.stamina = 0;
      item.breath = 0;
      item.struggleRate = 0;
      item.morale = "Still";
      item.speech = void 0;
      item.doing = void 0;
      continue;
    }
    if (item.hold) {
      item.struggleRate = 0;
      item.morale = item.willingness === "willing" || item.willingness === "eager" ? "Calm / Held" : "Held";
      continue;
    }
    hasLivePrey = true;
    const prevLife = item.lifeState;
    if (item.headSubmerged || state.oxygenPct <= 2 || state.airL <= 0.15) {
      const drainRate = item.willingness === "fighting" ? 900 : 650;
      item.breath = clamp(item.breath - drainRate * elapsedHours, 0, 100);
      if (item.sleeping && item.breath < 75) {
        item.sleeping = false;
        events.push({ category: "struggle", message: `${item.name} jolted awake gasping for air!` });
      }
    } else {
      const sleepAirMult = item.sleeping ? 0.4 : 1;
      const airRate = 14 * (WILL_AIR_USE[item.willingness] ?? 1) * sleepAirMult / Math.max(0.6, state.airL * 0.5);
      totalOxygenDrain += airRate * elapsedHours;
      item.breath = clamp(item.breath + 40 * elapsedHours, 0, 100);
    }
    const willFactor = item.sleeping ? 0 : Math.max(0, WILL_STRUGGLE[item.willingness] ?? 0.55);
    const alcoholRelax = state.alcoholBoost > 10 ? 6 : 0;
    const heatPenalty = (state.tempC ?? 37) >= 38.8 ? ((state.tempC ?? 37) - 38.2) * 5.5 : 0;
    const staminaLoss = (item.sleeping ? 2 + heatPenalty * 0.5 : 8 + 14 * willFactor + state.acid * 0.08 + alcoholRelax + heatPenalty) * elapsedHours;
    item.stamina = clamp(item.stamina - staminaLoss, 0, 100);
    if (!item.sleeping && !item.headSubmerged && item.lifeState !== "unconscious" && (item.willingness === "eager" || item.willingness === "willing" || item.stamina < 35) && (state.alcoholBoost > 15 || item.orgasmCount > 0 || (state.tempC ?? 37) >= 38.2)) {
      if (Math.random() < clamp(0.18 * elapsedHours, 0, 0.5)) {
        item.sleeping = true;
        item.speech = void 0;
        item.doing = "drifted off to sleep inside";
        events.push({ category: "struggle", message: `${item.name} drifted off to sleep inside the warm stomach.` });
      }
    }
    const hasInternalToy = item.gear.some((g) => g.zone === "internal");
    const basePreyArousal = (item.willingness === "eager" ? 24 : item.willingness === "willing" ? 16 : 4) + ((state.tempC ?? 37) >= 38.5 ? 8 : 3) + (hasInternalToy ? 14 : 0) + (telemetry.fillPct >= 80 ? 6 : 0);
    item.arousal = Number(
      clamp((item.arousal ?? 0) + basePreyArousal * (item.sleeping ? 0.35 : 1) * elapsedHours, 0, 100).toFixed(2)
    );
    if (item.arousal >= 100) {
      item.orgasmCount = (item.orgasmCount ?? 0) + 1;
      item.arousal = 15;
      item.stamina = clamp(item.stamina - 14, 0, 100);
      state.indigestion = Math.round(clamp(state.indigestion - 5, 0, 100));
      state.arousal = Math.round(clamp(state.arousal + 10, 0, 100));
      events.push({
        category: "struggle",
        message: `${item.name} climaxed inside (#${item.orgasmCount}), trembling against the stomach walls (+10% pred arousal).`
      });
    }
    if (item.speech && item.speech.trim()) {
      item.lastWords = item.speech.trim();
    }
    const fatalBreakdown = item.progress >= 75 || item.zones.head < 35 || item.zones.torso < 30;
    if (fatalBreakdown || item.breath <= 0) {
      item.lifeState = "dead";
      item.expiredTime = item.expiredTime || state.time;
      item.stamina = 0;
      item.breath = 0;
      item.struggleRate = 0;
      item.speech = void 0;
      item.doing = void 0;
      const cause = item.breath <= 0 ? "ran out of air" : "succumbed to breakdown";
      events.push({ category: "struggle", message: `${item.name} is no longer alive (${cause}).` });
      item.morale = "Still";
      continue;
    }
    if (item.breath <= 35 || item.stamina <= 10 || item.progress >= 55) {
      item.lifeState = "unconscious";
      item.speech = void 0;
      if (prevLife !== "unconscious") {
        events.push({ category: "struggle", message: `${item.name} lost consciousness.` });
      }
    } else if (item.breath <= 65 || item.stamina <= 35 || item.progress >= 30) {
      item.lifeState = "dazed";
    } else {
      item.lifeState = "alert";
    }
    item.morale = deriveMorale(item);
    if (item.lifeState === "unconscious" || item.sleeping) {
      item.struggleRate = 0;
    } else {
      const legsMult = clamp(item.zones.legs / 100, 0.2, 1);
      const stamMult = clamp(item.stamina / 100, 0.1, 1);
      const sizeMult = clamp(item.volume / Math.max(1, telemetry.capacityL * 0.5), 0.3, 1.8);
      const alcMult = state.alcoholBoost > 15 ? 0.8 : 1;
      const rawRate = 12 * (WILL_STRUGGLE[item.willingness] ?? 0.55) * legsMult * stamMult * sizeMult * alcMult;
      item.struggleRate = Number(rawRate.toFixed(2));
      totalStruggle += rawRate;
    }
  }
  if (totalOxygenDrain > 0) {
    state.oxygenPct = Math.round(clamp(state.oxygenPct - totalOxygenDrain, 0, 100));
  } else if (!hasLivePrey) {
    state.oxygenPct = Math.round(clamp(state.oxygenPct + 25 * elapsedHours, 0, 100));
  }
  const overPct = Math.max(0, telemetry.fillPct - 100);
  const overPressure = overPct > 0 ? overPct * 0.35 : 0;
  const actPenalty = state.activity === "strenuous" && telemetry.fillPct > 80 ? 8 : 0;
  const restBonus = state.activity === "resting" ? 8 : 0;
  const suppressMult = state.suppressing ? 0.45 : 1;
  const positiveStruggle = Math.max(0, totalStruggle) * suppressMult;
  const calmingStruggle = Math.min(0, totalStruggle);
  const netIndigestion = (positiveStruggle + calmingStruggle + overPressure + actPenalty - (hasLivePrey ? 5 : 14) - restBonus) * elapsedHours;
  state.indigestion = Math.round(clamp(state.indigestion + netIndigestion, 0, 100));
  if (state.sleeping) {
    const ct = computeColonTelemetry(state);
    if (state.indigestion >= 75) {
      state.sleeping = false;
      events.push({ category: "struggle", message: "Jolted awake by heavy indigestion and churning!" });
    } else if (ct.fillPct >= 100) {
      state.sleeping = false;
      events.push({ category: "digestion", message: "Woken up by an overfull, cramping colon!" });
    }
  }
  if (state.indigestion >= 100) {
    const candidates = state.items.filter(
      (i) => i.organ === "stomach" && i.type === "Prey" && i.lifeState !== "dead" && i.willingness !== "willing" && i.willingness !== "eager"
    );
    candidates.sort((a, b) => {
      const dd = (b.depthPct ?? 50) - (a.depthPct ?? 50);
      if (Math.abs(dd) > 5) return dd;
      return a.entry === "feet-first" ? -1 : 1;
    });
    if (candidates.length > 0) {
      const escaped = candidates[0];
      state.items = state.items.filter((i) => i.id !== escaped.id);
      events.push({
        category: "struggle",
        message: `Indigestion hit 100%! ${escaped.name} was regurgitated and escaped.`
      });
    } else {
      events.push({
        category: "struggle",
        message: "Indigestion hit 100% \u2014 severe reflux and dry heaving!"
      });
    }
    state.indigestion = 42;
  }
  return events;
}

// src/backend/sim/venting.ts
function seededFloat(seedStr, allowRandom) {
  if (allowRandom) return Math.random();
  let h2 = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h2 ^= seedStr.charCodeAt(i);
    h2 = Math.imul(h2, 16777619);
  }
  h2 ^= h2 >>> 13;
  h2 = Math.imul(h2, 1540483477);
  h2 ^= h2 >>> 15;
  return (h2 >>> 0) / 4294967296;
}
function pick(arr, r) {
  return arr[Math.min(arr.length - 1, Math.floor(r * arr.length))];
}
function attitudeHint(state) {
  const att = state.character.ventAttitude ?? "neutral";
  if (att === "prim") return "flushed & mortified";
  if (att === "shameless") return "unbothered & relieved";
  return "";
}
function getWitnesses(state) {
  return state.actors.filter((a) => a.id !== state.activeActorId && a.inScene && !a.sleeping).map((a) => a.character.name || a.id);
}
function upperScent(state) {
  const stomach = state.items.filter((i) => i.organ === "stomach");
  if (state.alcoholBoost > 20 || stomach.some((i) => i.effect === "alcohol")) return "boozy warmth";
  if (stomach.some((i) => i.effect === "spicy")) return "sharp spicy heat";
  if (stomach.some((i) => i.effect === "soothing")) return "minty/soothing";
  if (state.slurryL > 3 || stomach.some((i) => i.progress >= 30)) return "warm heavy digestive tang";
  return "trapped air";
}
function runVenting(state, settings, elapsedHours, executedKinds, climaxedThisTurn) {
  const events = [];
  state.lastVentSummary = void 0;
  state.upperTell = void 0;
  state.lowerTell = void 0;
  if (!settings.ventEngine || usesDirectAbsorption(state)) {
    state.upperSlipRisk = 0;
    state.lowerSlipRisk = 0;
    return events;
  }
  const t = computeBellyTelemetry(state);
  const ct = computeColonTelemetry(state);
  const charName = state.character.name || "Character";
  const rng = (salt) => seededFloat(`${state.turn}|${state.time}|${state.activeActorId}|${salt}`, Boolean(settings.ventRerollOnSwipe));
  const livePrey = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey" && i.lifeState !== "dead");
  const witnesses = getWitnesses(state);
  const att = attitudeHint(state);
  const ventSummaries = [];
  if (!state.suppressing && !state.colonClenching) {
    state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) - 24 * Math.max(0.25, elapsedHours), 0, 100));
  }
  const gasAndAirL = state.gasL + state.airL;
  const headspaceL = Math.max(1.2, t.capacityL - (t.solidL + t.slurryL));
  let upperRisk = 0;
  let upperTrigger = "gas pressure";
  if (gasAndAirL >= 0.45) {
    upperRisk = gasAndAirL / headspaceL * 78;
    if (livePrey.some((p) => (p.depthPct ?? 50) >= 65 || p.posture === "inverted" || p.posture === "sprawled" || p.posture === "folded")) {
      upperRisk += 14;
      upperTrigger = "prey pressing upper stomach";
    }
    if (executedKinds.has("thrash") || executedKinds.has("flip") || executedKinds.has("pushUp") || executedKinds.has("gaspAir") || executedKinds.has("squeeze") || executedKinds.has("crush")) {
      upperRisk += 18;
      upperTrigger = "sudden stomach compression";
    }
    if (state.activity === "active") upperRisk += 8;
    else if (state.activity === "strenuous") {
      upperRisk += 16;
      upperTrigger = "heavy movement";
    }
    if (state.sleeping) {
      upperRisk += 14;
      upperTrigger = "relaxed sphincter while asleep";
    }
    if (climaxedThisTurn) {
      upperRisk += 28;
      upperTrigger = "climax contractions";
    }
    if (state.suppressing) {
      state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) + 14 * Math.max(0.5, elapsedHours), 0, 100));
      if ((state.holdStrain ?? 0) < 70 && upperRisk < 92) {
        upperRisk = Math.max(0, upperRisk - 18);
      }
    }
  }
  state.upperSlipRisk = Math.round(clamp(upperRisk, 0, 100));
  const upperSuppressedBreak = state.suppressing && ((state.holdStrain ?? 0) >= 70 || state.upperSlipRisk >= 92);
  if (state.upperSlipRisk >= 60) {
    const tellType = state.upperSlipRisk >= 85 ? "rising belch" : state.suppressing ? "stifled hiccup" : "rising hiccup";
    state.upperTell = `${tellType} (${upperTrigger})`;
  }
  if (state.upperSlipRisk >= 62 && gasAndAirL >= 0.45) {
    const prob = state.upperSlipRisk >= 95 || upperSuppressedBreak ? 0.95 : (state.upperSlipRisk - 50) / 65;
    if (rng("upper") < prob) {
      const amplified = upperSuppressedBreak || state.upperSlipRisk >= 88;
      const airLost = Number(Math.min(state.airL, clamp(0.08 + rng("uAir") * (amplified ? 0.27 : 0.14), 0.08, 0.35)).toFixed(2));
      const gasLost = Number(Math.min(state.gasL, clamp(0.2 + rng("uGas") * (amplified ? 0.75 : 0.35), 0.1, 1.2)).toFixed(2));
      state.airL = Math.max(0, Number((state.airL - airLost).toFixed(2)));
      state.gasL = Math.max(0, Number((state.gasL - gasLost).toFixed(2)));
      state.indigestion = Math.round(clamp(state.indigestion - 5, 0, 100));
      if (upperSuppressedBreak) state.holdStrain = Math.max(0, (state.holdStrain ?? 0) - 45);
      for (const p of livePrey) {
        p.depthPct = Math.round(clamp((p.depthPct ?? 50) - 4, 5, 95));
        p.depth = pctToDepth(p.depthPct);
        p.submersion = Math.round(clamp(p.submersion + 4, 10, 100));
      }
      const subType = amplified ? pick(["deep rolling belch", "loud pent-up belch", "heavy rumbling belch"], rng("uSub")) : pick(["stifled hiccup-burp", "soft wet burp", "short involuntary burp"], rng("uSub"));
      const volTier = amplified ? "loud" : "moderate";
      const scent = upperScent(state);
      const woke = [];
      if (amplified && state.sleeping && rng("uWakePred") < 0.4) {
        state.sleeping = false;
        woke.push(charName);
      }
      if (amplified) {
        for (const p of livePrey) {
          if (p.sleeping && rng(`uWake_${p.id}`) < 0.35) {
            p.sleeping = false;
            woke.push(p.name);
          }
        }
      }
      const bits = [
        `${charName} let out an involuntary ${subType} (${volTier})`,
        `trigger: ${upperTrigger}`,
        airLost > 0 ? `-${airLost.toFixed(2)}L air (O2 ${Math.round(state.oxygenPct)}%)` : "",
        `scent: ${scent}`,
        att,
        woke.length ? `woke: ${woke.join(", ")}` : "",
        witnesses.length ? `heard by: ${witnesses.join(", ")}` : ""
      ].filter(Boolean);
      const summary = bits.join(" | ");
      ventSummaries.push(summary);
      events.push({ category: "digestion", message: `Involuntary ${subType} (-${(airLost + gasLost).toFixed(1)}L gas/air).` });
    }
  }
  if (!settings.wasteEngine) {
    state.lowerSlipRisk = 0;
  } else {
    const colonGas = (state.colonGasL ?? 0) + (settings.inflationEngine ? state.inflateGasL * 0.45 : 0);
    let lowerRisk = 0;
    let lowerTrigger = "colon gas pressure";
    if (colonGas >= 0.15 || ct.fillPct >= 75) {
      lowerRisk = colonGas / Math.max(0.9, ct.capacityL * 0.32) * 52;
      if (ct.fillPct >= 60) lowerRisk += (ct.fillPct - 55) * 0.55;
      if (ct.consistency === "soft" || ct.consistency === "churning") {
        lowerRisk += 14;
        lowerTrigger = "bubbling soft waste";
      }
      if (state.activity === "active") lowerRisk += 8;
      else if (state.activity === "strenuous") {
        lowerRisk += 16;
        lowerTrigger = "physical strain";
      }
      if (state.sleeping) {
        lowerRisk += 16;
        lowerTrigger = "relaxed while asleep";
      }
      if (climaxedThisTurn) {
        lowerRisk += 26;
        lowerTrigger = "climax contractions";
      }
      if (state.colonClenching) {
        state.holdStrain = Math.round(clamp((state.holdStrain ?? 0) + 20 * Math.max(0.5, elapsedHours), 0, 100));
        if ((state.holdStrain ?? 0) < 75 && lowerRisk < 95) {
          lowerRisk = Math.max(0, lowerRisk - 20);
        }
      }
    }
    state.lowerSlipRisk = Math.round(clamp(lowerRisk, 0, 100));
    const clenchBreak = state.colonClenching && ((state.holdStrain ?? 0) >= 75 || state.lowerSlipRisk >= 95);
    if (state.lowerSlipRisk >= 60) {
      const tellParts = [
        ct.consistency === "soft" || ct.consistency === "churning" ? "soft bubbling" : "low pressure",
        state.anatomy.plugged ? "plugged" : state.colonClenching ? `clench straining ${state.holdStrain}%` : "risky"
      ];
      state.lowerTell = tellParts.join(", ");
    }
    if (state.lowerSlipRisk >= 64 && (colonGas >= 0.15 || ct.fillPct >= 80)) {
      const prob = state.lowerSlipRisk >= 95 || clenchBreak ? 0.95 : (state.lowerSlipRisk - 52) / 62;
      if (rng("lower") < prob) {
        const hasHardContents = state.colonRemains.length > 0 || state.colonGear.length > 0;
        const rattleTag = hasHardContents ? "faint bone/item shift inside colon" : "";
        if (state.anatomy.plugged) {
          if (state.lowerSlipRisk >= 97 || climaxedThisTurn && state.lowerSlipRisk >= 85) {
            state.anatomy.plugged = false;
            const vented = Number(((state.colonGasL ?? 0) * 0.75).toFixed(2));
            state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - vented).toFixed(2)));
            if (settings.inflationEngine && state.inflateGasL > 0) {
              state.inflateGasL = Number((state.inflateGasL * 0.45).toFixed(2));
            }
            const summary = [
              `${charName}'s plug POPPED out under extreme colon pressure`,
              `trigger: ${lowerTrigger}`,
              `vented ${vented.toFixed(1)}L gas`,
              rattleTag,
              att,
              witnesses.length ? `heard by: ${witnesses.join(", ")}` : ""
            ].filter(Boolean).join(" | ");
            ventSummaries.push(summary);
            events.push({ category: "digestion", message: "Extreme colon pressure popped the plug out!" });
          } else if (state.lowerSlipRisk >= 88) {
            const leaked = Number(Math.min(state.colonGasL ?? 0, 0.12).toFixed(2));
            state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - leaked).toFixed(2)));
            state.arousal = Math.round(clamp(state.arousal + 6, 0, 100));
            const summary = [
              `${charName} had a high-pitched rim whistle micro-leak around the plug`,
              `trigger: ${lowerTrigger}`,
              "+6% arousal",
              att
            ].filter(Boolean).join(" | ");
            ventSummaries.push(summary);
            events.push({ category: "digestion", message: "High-pressure rim whistle leaked past the plug (+6% arousal)." });
          } else {
            state.arousal = Math.round(clamp(state.arousal + 10, 0, 100));
            const summary = [
              `${charName}'s plug trapped a deep internal bass rumble`,
              `trigger: ${lowerTrigger}`,
              "vibrating pressure (+10% arousal)",
              rattleTag
            ].filter(Boolean).join(" | ");
            ventSummaries.push(summary);
            events.push({ category: "digestion", message: "Plug trapped a deep vibrating rumble inside (+10% arousal)." });
          }
        } else {
          const amplified = clenchBreak || state.lowerSlipRisk >= 88;
          const vented = Number(((state.colonGasL ?? 0) * (amplified ? 0.72 : 0.45)).toFixed(2));
          state.colonGasL = Math.max(0, Number(((state.colonGasL ?? 0) - vented).toFixed(2)));
          if (clenchBreak) {
            state.holdStrain = 0;
            state.colonClenching = false;
          }
          let subType = "muffled rolling fart";
          let leakNote = "";
          if (ct.consistency === "firm") {
            subType = amplified ? pick(["heavy bassy ripper", "sharp dry blast"], rng("lSub")) : pick(["tight dry squeaker", "low dry toot"], rng("lSub"));
          } else if (ct.consistency === "soft" || ct.consistency === "churning") {
            subType = amplified ? pick(["loud bubbling wet blast", "heavy spluttering ripper"], rng("lSub")) : pick(["wet bubbling slip", "gurgling soft fart"], rng("lSub"));
            if (amplified || clenchBreak) leakNote = "wet leak risk!";
          } else {
            subType = amplified ? pick(["loud rolling ripper", "deep sustained blast"], rng("lSub")) : pick(["muffled rolling fart", "soft low slip"], rng("lSub"));
          }
          const woke = [];
          if (amplified && state.sleeping && rng("lWakePred") < 0.45) {
            state.sleeping = false;
            woke.push(charName);
          }
          const summary = [
            `${charName} let slip an involuntary ${subType} (${amplified ? "loud" : "moderate"})`,
            `trigger: ${clenchBreak ? "clench broke!" : lowerTrigger}`,
            leakNote,
            rattleTag,
            att,
            woke.length ? `woke: ${woke.join(", ")}` : "",
            witnesses.length ? `heard by: ${witnesses.join(", ")}` : ""
          ].filter(Boolean).join(" | ");
          ventSummaries.push(summary);
          events.push({
            category: "digestion",
            message: `Involuntary ${subType}${clenchBreak ? " (clench broke!)" : ""}.`
          });
        }
      }
    }
  }
  if (ventSummaries.length > 0) {
    state.lastVentSummary = ventSummaries.join(" || ");
  }
  return events;
}

// src/backend/sim/tick.ts
function tickSingleActive(state, elapsedHours, settings, events, executedKinds) {
  const prevClimax = state.climaxCount;
  if (elapsedHours > 0) {
    if (settings.digestionEngine) {
      events.push(...runGiPipeline(state, settings, elapsedHours));
    }
    if (settings.unbirthEngine || settings.cockVoreEngine) {
      events.push(...runExtraOrgans(state, settings, elapsedHours));
    }
    if (settings.struggleEngine) {
      events.push(...runStruggleAndVitality(state, elapsedHours));
    }
    if (settings.arousalEngine || settings.pregnancyEngine || settings.ovipositionEngine || settings.inflationEngine || settings.wasteEngine) {
      events.push(...runNsfwModules(state, settings, elapsedHours));
    }
  } else {
    updateSubmersion(state);
  }
  const climaxedThisTurn = state.climaxCount > prevClimax;
  events.push(...runVenting(state, settings, elapsedHours, executedKinds, climaxedThisTurn));
}
function runTick(inputState, newTime, settings, patchActions = []) {
  let state = syncActiveActorToRoster(cloneState(inputState));
  const events = [];
  const elapsedHours = newTime ? clockDelta(state.time, newTime) : 0;
  if (newTime) state.time = newTime;
  state.turn += 1;
  const primaryId = state.activeActorId;
  const actionsByActor = /* @__PURE__ */ new Map();
  for (const a of patchActions) {
    const owner = a.actorId || primaryId;
    const list = actionsByActor.get(owner) ?? [];
    list.push(a);
    actionsByActor.set(owner, list);
  }
  const primaryPatchActs = actionsByActor.get(primaryId) ?? [];
  const primaryExecKinds = /* @__PURE__ */ new Set([
    ...state.pendingActions.map((a) => a.kind),
    ...primaryPatchActs.map((a) => a.kind)
  ]);
  if (state.pendingActions.length > 0 || primaryPatchActs.length > 0) {
    events.push(...runActions(state, state.pendingActions, primaryPatchActs));
  }
  tickSingleActive(state, elapsedHours, settings, events, primaryExecKinds);
  state = syncActiveActorToRoster(state);
  if (state.actors.length > 1) {
    const otherIds = state.actors.filter(
      (a) => a.id !== primaryId && (actionsByActor.has(a.id) || elapsedHours > 0 && a.inScene && (a.items.length > 0 || a.slurryL > 0 || (a.slurry2L ?? 0) > 0 || a.smallIntestineL > 0))
    ).map((a) => a.id);
    for (const npcId of otherIds) {
      state = switchActiveActor(state, npcId);
      const npcEvents = [];
      const npcActs = actionsByActor.get(npcId) ?? [];
      const npcExecKinds = new Set(npcActs.map((a) => a.kind));
      if (npcActs.length > 0) {
        npcEvents.push(...runActions(state, [], npcActs));
      }
      tickSingleActive(state, elapsedHours, settings, npcEvents, npcExecKinds);
      const npcLabel = state.character.name || npcId;
      for (const e of npcEvents) {
        events.push({ category: e.category, message: `[${npcLabel}] ${e.message}` });
      }
      state = syncActiveActorToRoster(state);
    }
    state = switchActiveActor(state, primaryId);
  }
  if (events.length > 0) {
    state.recentEvents = [
      ...state.recentEvents,
      ...events.map((e) => e.message)
    ].slice(-12);
  }
  return { state, elapsedHours, events };
}

// src/ui/gfx.ts
function clamp2(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function zoneColor(pct) {
  if (pct < 35) return "#ef4444";
  if (pct < 65) return "#f59e0b";
  return "#34d399";
}
function getBellyGeometry(t) {
  const f = t.fillPct;
  const isMelted = t.slurryRatio >= 0.65 && f >= 25 && f < 105;
  if (isMelted) {
    return {
      frontPath: "M 122,28 C 156,28 184,68 202,124 C 218,178 192,216 122,216 C 52,216 26,178 42,124 C 60,68 88,28 122,28 Z",
      sidePath: "M 58,52 C 118,52 166,84 176,134 C 184,180 144,214 72,212 C 30,210 20,178 20,132 C 20,86 28,52 58,52 Z",
      frontNavel: { x: 122, y: 146, sx: 1.1, sy: 0.88, op: 0.85 },
      sideNavel: { x: 175, y: 144, sx: 1, sy: 1, op: 0.85 },
      flushOp: 0.22,
      sheenOp: 0.24,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.56
    };
  }
  if (f >= 135) {
    return {
      frontPath: "M 122,2 C 200,-1 240,44 241,129 C 242,202 200,226 122,226 C 44,226 2,202 3,129 C 4,44 44,-1 122,2 Z",
      sidePath: "M 56,3 C 180,-4 234,42 238,130 C 242,204 186,226 68,223 C 14,221 6,174 6,114 C 6,54 14,6 56,3 Z",
      frontNavel: { x: 122, y: 148, sx: 1.4, sy: 0.56, op: 0.62 },
      sideNavel: { x: 236, y: 134, sx: 0.96, sy: 0.66, op: 0.65 },
      flushOp: 0.72,
      sheenOp: 0.68,
      stretchOp: 0.86,
      veinOp: 0.34,
      gravOp: 0.14
    };
  }
  if (f >= 110) {
    return {
      frontPath: "M 122,7 C 194,5 233,48 235,127 C 237,196 196,222 122,222 C 48,222 7,196 9,127 C 11,48 50,5 122,7 Z",
      sidePath: "M 58,9 C 166,4 220,48 224,128 C 228,196 174,220 66,217 C 18,215 11,172 11,114 C 11,56 18,12 58,9 Z",
      frontNavel: { x: 122, y: 143, sx: 1.3, sy: 0.72, op: 0.76 },
      sideNavel: { x: 222, y: 132, sx: 1.04, sy: 0.78, op: 0.78 },
      flushOp: 0.54,
      sheenOp: 0.48,
      stretchOp: 0.62,
      veinOp: 0.2,
      gravOp: 0.1
    };
  }
  if (f >= 92) {
    return {
      frontPath: "M 122,13 C 188,12 224,54 226,125 C 228,188 190,217 122,217 C 54,217 16,188 18,125 C 20,54 56,12 122,13 Z",
      sidePath: "M 58,15 C 150,12 204,54 208,126 C 212,188 160,214 64,210 C 22,208 15,168 15,114 C 15,60 22,17 58,15 Z",
      frontNavel: { x: 122, y: 138, sx: 1.2, sy: 0.9, op: 0.88 },
      sideNavel: { x: 206, y: 129, sx: 1.08, sy: 0.92, op: 0.9 },
      flushOp: 0.38,
      sheenOp: 0.3,
      stretchOp: 0.32,
      veinOp: 0,
      gravOp: 0.08
    };
  }
  if (f >= 75) {
    return {
      frontPath: "M 122,20 C 180,20 212,60 214,122 C 216,180 182,210 122,210 C 62,210 28,180 30,122 C 32,60 64,20 122,20 Z",
      sidePath: "M 56,22 C 134,22 182,60 186,124 C 190,180 142,206 60,204 C 24,202 18,164 18,114 C 18,64 24,22 56,22 Z",
      frontNavel: { x: 122, y: 134, sx: 1.12, sy: 1.05, op: 0.92 },
      sideNavel: { x: 185, y: 126, sx: 1.08, sy: 1.04, op: 0.92 },
      flushOp: 0.26,
      sheenOp: 0.16,
      stretchOp: 0.1,
      veinOp: 0,
      gravOp: 0.06
    };
  }
  if (f >= 58) {
    return {
      frontPath: "M 122,26 C 174,26 202,62 204,120 C 206,174 174,202 122,202 C 70,202 38,174 40,120 C 42,62 70,26 122,26 Z",
      sidePath: "M 52,27 C 118,27 158,64 162,122 C 166,172 122,200 56,197 C 24,195 20,161 20,114 C 20,67 24,27 52,27 Z",
      frontNavel: { x: 122, y: 128, sx: 1.04, sy: 1.02, op: 0.94 },
      sideNavel: { x: 160, y: 123, sx: 1.02, sy: 1, op: 0.94 },
      flushOp: 0.2,
      sheenOp: 0.1,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.05
    };
  }
  if (f >= 38) {
    return {
      frontPath: "M 122,32 C 166,32 190,66 192,118 C 194,166 166,194 122,194 C 78,194 50,166 52,118 C 54,66 78,32 122,32 Z",
      sidePath: "M 48,32 C 98,32 132,66 134,119 C 136,165 100,192 50,192 C 24,191 20,159 20,114 C 20,69 24,32 48,32 Z",
      frontNavel: { x: 122, y: 123, sx: 0.96, sy: 0.96, op: 0.95 },
      sideNavel: { x: 133, y: 121, sx: 0.95, sy: 0.95, op: 0.95 },
      flushOp: 0.16,
      sheenOp: 0.06,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.04
    };
  }
  if (f >= 22) {
    return {
      frontPath: "M 122,38 C 160,38 178,70 180,118 C 182,162 160,188 122,188 C 84,188 62,162 64,118 C 66,70 84,38 122,38 Z",
      sidePath: "M 44,36 C 82,38 108,70 110,118 C 112,160 82,188 46,189 C 24,189 20,157 20,114 C 20,71 24,36 44,36 Z",
      frontNavel: { x: 122, y: 120, sx: 0.88, sy: 0.88, op: 0.95 },
      sideNavel: { x: 109, y: 120, sx: 0.88, sy: 0.88, op: 0.95 },
      flushOp: 0.12,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0.02
    };
  }
  if (f >= 12) {
    return {
      frontPath: "M 122,42 C 154,42 170,74 172,116 C 174,158 154,184 122,184 C 90,184 70,158 72,116 C 74,74 90,42 122,42 Z",
      sidePath: "M 40,39 C 68,44 90,76 92,119 C 94,157 68,185 42,187 C 24,188 20,156 20,114 C 20,72 24,38 40,39 Z",
      frontNavel: { x: 122, y: 118, sx: 0.82, sy: 0.82, op: 0.95 },
      sideNavel: { x: 91, y: 120, sx: 0.82, sy: 0.82, op: 0.95 },
      flushOp: 0.09,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0
    };
  }
  if (f >= 5) {
    return {
      frontPath: "M 122,44 C 150,44 163,75 164,115 C 165,155 150,181 122,181 C 94,181 79,155 80,115 C 81,75 94,44 122,44 Z",
      sidePath: "M 38,40 C 56,50 72,80 75,119 C 77,155 60,183 40,185 C 24,186 20,156 20,114 C 20,72 24,39 38,40 Z",
      frontNavel: { x: 122, y: 117, sx: 0.78, sy: 0.78, op: 0.95 },
      sideNavel: { x: 74, y: 119, sx: 0.78, sy: 0.78, op: 0.95 },
      flushOp: 0.06,
      sheenOp: 0,
      stretchOp: 0,
      veinOp: 0,
      gravOp: 0
    };
  }
  return {
    frontPath: "M 122,46 C 146,46 158,76 158,114 C 158,152 146,180 122,180 C 98,180 86,152 86,114 C 86,76 98,46 122,46 Z",
    sidePath: "M 36,42 C 50,44 56,80 58,116 C 60,150 50,182 36,184 C 24,185 20,156 20,114 C 20,72 24,41 36,42 Z",
    frontNavel: { x: 122, y: 116, sx: 0.74, sy: 0.74, op: 0.95 },
    sideNavel: { x: 57, y: 116, sx: 0.72, sy: 0.72, op: 0.95 },
    flushOp: 0.04,
    sheenOp: 0,
    stretchOp: 0,
    veinOp: 0,
    gravOp: 0
  };
}
function getMotionClass(state, t) {
  const livePrey = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey" && i.lifeState !== "dead");
  const maxStruggle = livePrey.reduce((m, i) => Math.max(m, i.struggleRate), 0);
  if (maxStruggle >= 10) return "bt2-m-frantic";
  if (maxStruggle >= 4) return "bt2-m-active";
  if (livePrey.length > 0 && t.fillPct >= 10) return "bt2-m-twitch";
  if (state.activity === "active" || state.activity === "strenuous") return "bt2-m-walk";
  if (t.slurryRatio >= 0.65 && t.fillPct >= 25) return "bt2-m-waterbed";
  if (t.solidL + t.slurryL > 0.5 && state.acid >= 45) return "bt2-m-churn";
  return "bt2-m-still";
}
function renderStomachGfx(state, t, mode) {
  const wrap = document.createElement("div");
  wrap.className = "bt2-gfx-box";
  const bodyType = state.character.bodyType ?? "humanoid";
  const motionCls = getMotionClass(state, t);
  const isOver = t.fillPct > 100;
  if (bodyType !== "humanoid") {
    const fillFrac = clamp2(t.fillPct / 115, 0.08, 1.05);
    const bulgeScale = (0.74 + fillFrac * 0.4).toFixed(2);
    const fluidY = (205 - clamp2(state.acid / 100 * 0.35 + fillFrac * 0.65, 0.1, 0.94) * 155).toFixed(1);
    const waveSpeed = Math.max(2.4, 6.2 - t.loudnessPct / 100 * 3.4).toFixed(2);
    const strokeCol = isOver ? "#f43f5e" : "var(--bt2-skin-4, #334155)";
    if (bodyType === "plant") {
      const podPath = `M 84,36 C 68,54 46,94 52,146 C 58,192 88,216 122,216 C 156,216 186,192 192,146 C 198,94 176,54 160,36 Z`;
      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <radialGradient id="btPodSkin" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stop-color="var(--bt2-skin-0, #9be090)"/>
                <stop offset="50%" stop-color="var(--bt2-skin-1, #5ea35c)"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #245228)"/>
              </radialGradient>
              <linearGradient id="btNectar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="rgba(217, 249, 157, 0.78)"/>
                <stop offset="100%" stop-color="rgba(101, 163, 13, 0.92)"/>
              </linearGradient>
              <clipPath id="btPodClip"><path d="${podPath}"/></clipPath>
            </defs>
            <g transform="translate(122,126) scale(${bulgeScale},1) translate(-122,-126)">
              <path d="${podPath}" fill="url(#btPodSkin)" fill-opacity="${mode === "xray" ? "0.42" : "0.88"}" stroke="${strokeCol}" stroke-width="2"/>
              <g clip-path="url(#btPodClip)">
                <g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                  <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="url(#btNectar)" opacity="${mode === "xray" ? "0.92" : "0.46"}"/>
                </g>
                <path d="M 122,42 L 122,212 M 86,78 C 98,108 106,144 104,196 M 158,78 C 146,108 138,144 140,196" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.3"/>
                <circle cx="102" cy="186" r="3" fill="rgba(255,255,255,0.55)" class="bt2-bubble" style="animation-duration:2.8s"/>
                <circle cx="142" cy="194" r="2.4" fill="rgba(255,255,255,0.5)" class="bt2-bubble" style="animation-duration:3.4s;animation-delay:-1.2s"/>
              </g>
              <ellipse cx="122" cy="36" rx="42" ry="12" fill="var(--bt2-skin-2, #3c7a3e)" stroke="${strokeCol}" stroke-width="1.8"/>
              <ellipse cx="122" cy="36" rx="30" ry="7" fill="#182e18" opacity="0.85"/>
            </g>
          </svg>
        </div>
      `;
      return wrap;
    }
    if (bodyType === "slime") {
      const w = 52 + fillFrac * 36;
      const h2 = 46 + fillFrac * 36;
      const topY = (196 - h2 * 1.65).toFixed(1);
      const leftX = (122 - w).toFixed(1);
      const rightX = (122 + w).toFixed(1);
      const slimePath = `M 36,196 C 30,176 ${leftX},${(196 - h2 * 0.6).toFixed(1)} ${(122 - w * 0.72).toFixed(1)},${(196 - h2 * 1.25).toFixed(1)} C ${(122 - w * 0.35).toFixed(1)},${topY} ${(122 + w * 0.35).toFixed(1)},${topY} ${(122 + w * 0.72).toFixed(1)},${(196 - h2 * 1.25).toFixed(1)} C ${rightX},${(196 - h2 * 0.6).toFixed(1)} 214,176 208,196 C 192,212 52,212 36,196 Z`;
      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <radialGradient id="btSlimeGrad" cx="38%" cy="28%" r="72%">
                <stop offset="0%" stop-color="var(--bt2-skin-0, #a7f3eb)" stop-opacity="0.92"/>
                <stop offset="52%" stop-color="var(--bt2-skin-1, #4fd1c5)" stop-opacity="${mode === "xray" ? "0.45" : "0.76"}"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #186b66)" stop-opacity="0.9"/>
              </radialGradient>
              <clipPath id="btSlimeClip"><path d="${slimePath}"/></clipPath>
            </defs>
            <!-- Soft puddle shadow -->
            <ellipse cx="122" cy="204" rx="88" ry="12" fill="rgba(0,0,0,0.38)"/>
            <path d="${slimePath}" fill="url(#btSlimeGrad)" stroke="${isOver ? "#f43f5e" : "rgba(255,255,255,0.48)"}" stroke-width="2"/>
            <g clip-path="url(#btSlimeClip)">
              <!-- Inner suspended gel core / digestive glow -->
              <ellipse cx="122" cy="${(196 - h2 * 0.72).toFixed(1)}" rx="${(w * 0.56).toFixed(1)}" ry="${(h2 * 0.52).toFixed(1)}" fill="var(--bt2-skin-0, #a7f3eb)" opacity="${mode === "xray" ? "0.45" : "0.18"}"/>
              ${mode === "xray" ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                       <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="rgba(167, 243, 235, 0.38)"/>
                     </g>` : ""}
              <!-- Wet specular crescent -->
              <path d="M ${(122 - w * 0.52).toFixed(1)},${(196 - h2 * 1.15).toFixed(1)} Q ${(122 - w * 0.2).toFixed(1)},${(Number(topY) + 14).toFixed(1)} ${(122 + w * 0.12).toFixed(1)},${(Number(topY) + 18).toFixed(1)}" fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="6" stroke-linecap="round"/>
              <circle cx="92" cy="176" r="4" fill="rgba(255,255,255,0.52)" class="bt2-bubble" style="animation-duration:3.2s"/>
              <circle cx="146" cy="184" r="3" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:2.6s;animation-delay:-1s"/>
            </g>
          </svg>
        </div>
      `;
      return wrap;
    }
    if (bodyType === "serpentine") {
      const bulge = t.fillPct < 3 ? 0 : clamp2(t.fillPct / 105, 0.12, 1.1) * 44;
      const topMidY = (94 - bulge * 0.55).toFixed(1);
      const botMidY = (132 + bulge * 1.05).toFixed(1);
      const snakePath = `M 14,104 C 46,96 76,${topMidY} 122,${topMidY} C 168,${topMidY} 198,96 230,108 C 234,116 234,124 230,130 C 198,128 168,${botMidY} 122,${botMidY} C 76,${botMidY} 46,128 14,126 C 10,120 10,110 14,104 Z`;
      const scutes = [46, 68, 92, 116, 140, 164, 188].map((sx) => {
        const dist = Math.abs(sx - 122) / 90;
        const localDrop = Math.max(0, 1 - dist * dist) * bulge * 0.9;
        const y1 = (122 + localDrop * 0.72).toFixed(1);
        const y2 = (130 + localDrop * 1.02).toFixed(1);
        return `<path d="M ${sx},${y1} Q ${(sx + 6).toFixed(1)},${y2} ${(sx + 12).toFixed(1)},${y1}" fill="none" stroke="rgba(255,244,220,0.34)" stroke-width="1.6" stroke-linecap="round"/>`;
      }).join("");
      const serpFluidY = (Number(botMidY) - clamp2(state.acid / 100 * 0.35 + fillFrac * 0.58, 0.12, 0.9) * (Number(botMidY) - Number(topMidY))).toFixed(1);
      wrap.innerHTML = `
        <div class="bt2-stage">
          <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
            <defs>
              <linearGradient id="btSerpBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--bt2-skin-2, #3c7a3e)"/>
                <stop offset="48%" stop-color="var(--bt2-skin-1, #5ea35c)"/>
                <stop offset="78%" stop-color="var(--bt2-skin-0, #9be090)"/>
                <stop offset="100%" stop-color="var(--bt2-skin-3, #245228)"/>
              </linearGradient>
              <clipPath id="btSerpClip"><path d="${snakePath}"/></clipPath>
            </defs>
            <!-- Soft ground shadow beneath bulge -->
            <ellipse cx="122" cy="${(Number(botMidY) + 12).toFixed(1)}" rx="${(70 + bulge * 0.6).toFixed(1)}" ry="10" fill="rgba(0,0,0,0.34)"/>
            <!-- Continuous sculpted serpentine body -->
            <path d="${snakePath}" fill="url(#btSerpBody)" fill-opacity="${mode === "xray" ? "0.38" : "0.96"}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>
            <g clip-path="url(#btSerpClip)">
              ${mode === "xray" ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                       <path d="M -40 ${serpFluidY} Q 15 ${(Number(serpFluidY) - 5).toFixed(1)} 70 ${serpFluidY} T 180 ${serpFluidY} T 290 ${serpFluidY} T 400 ${serpFluidY} L 400 240 L -40 240 Z" fill="rgba(52, 211, 153, 0.56)"/>
                     </g>
                     <circle cx="106" cy="${(Number(botMidY) - 10).toFixed(1)}" r="2.6" fill="rgba(255,255,255,0.52)" class="bt2-bubble" style="animation-duration:2.8s"/>
                     <circle cx="138" cy="${(Number(botMidY) - 14).toFixed(1)}" r="2.2" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:3.4s;animation-delay:-1s"/>` : `<!-- Glossy dorsal ridge highlight & subtle scale sheen -->
                     <path d="M 28,108 C 68,${(Number(topMidY) + 8).toFixed(1)} 176,${(Number(topMidY) + 8).toFixed(1)} 216,112" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="4.5" stroke-linecap="round"/>
                     ${scutes}`}
            </g>
          </svg>
        </div>
      `;
      return wrap;
    }
    const sagY = (128 + (t.fillPct < 3 ? 0 : fillFrac * 68)).toFixed(1);
    const feralPath = `M 24,78 C 58,64 176,62 218,76 C 224,96 220,122 204,132 C 186,144 176,${sagY} 122,${sagY} C 68,${sagY} 54,140 36,130 C 22,120 18,96 24,78 Z`;
    wrap.innerHTML = `
      <div class="bt2-stage">
        <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
          <defs>
            <radialGradient id="btFeralSkin" cx="44%" cy="32%" r="70%">
              <stop offset="0%" stop-color="var(--bt2-skin-0, #e8bb84)"/>
              <stop offset="52%" stop-color="var(--bt2-skin-1, #c28b52)"/>
              <stop offset="100%" stop-color="var(--bt2-skin-4, #3d240e)"/>
            </radialGradient>
            <clipPath id="btFeralClip"><path d="${feralPath}"/></clipPath>
          </defs>
          <ellipse cx="122" cy="${(Number(sagY) + 10).toFixed(1)}" rx="76" ry="9" fill="rgba(0,0,0,0.32)"/>
          <path d="${feralPath}" fill="url(#btFeralSkin)" fill-opacity="${mode === "xray" ? "0.36" : "0.96"}" stroke="${strokeCol}" stroke-width="2"/>
          <g clip-path="url(#btFeralClip)">
            ${mode === "xray" ? `<g class="bt2-wave" style="animation-duration:${waveSpeed}s">
                     <path d="M -40 ${fluidY} Q 15 ${(Number(fluidY) - 6).toFixed(1)} 70 ${fluidY} T 180 ${fluidY} T 290 ${fluidY} T 400 ${fluidY} L 400 240 L -40 240 Z" fill="rgba(52, 211, 153, 0.54)"/>
                   </g>
                   <circle cx="104" cy="${(Number(sagY) - 14).toFixed(1)}" r="2.8" fill="rgba(255,255,255,0.5)" class="bt2-bubble" style="animation-duration:2.9s"/>` : `<path d="M 46,84 C 86,74 158,74 198,84" fill="none" stroke="rgba(255,244,232,0.24)" stroke-width="6" stroke-linecap="round"/>
                   <ellipse cx="122" cy="${(Number(sagY) - 24).toFixed(1)}" rx="44" ry="16" fill="rgba(255,244,232,0.16)"/>`}
          </g>
        </svg>
      </div>
    `;
    return wrap;
  }
  const g = getBellyGeometry(t);
  const showSubsurface = (motionCls === "bt2-m-twitch" || motionCls === "bt2-m-active" || motionCls === "bt2-m-frantic") && t.fillPct >= 10;
  const sharedDefs2 = `
    <radialGradient id="btSkin" cx="38%" cy="32%" r="68%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #ffe7d6)"/>
      <stop offset="34%" stop-color="var(--bt2-skin-1, #f0bc9e)"/>
      <stop offset="68%" stop-color="var(--bt2-skin-2, #c9886a)"/>
      <stop offset="91%" stop-color="var(--bt2-skin-3, #874d36)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #5c301f)"/>
    </radialGradient>
    <radialGradient id="btFlush" cx="54%" cy="54%" r="54%">
      <stop offset="0%" stop-color="#e84862" stop-opacity=".75"/>
      <stop offset="58%" stop-color="#e84862" stop-opacity=".28"/>
      <stop offset="100%" stop-color="#e84862" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="btSheen" cx="36%" cy="28%" r="42%">
      <stop offset="0%" stop-color="#fff8f2" stop-opacity=".78"/>
      <stop offset="48%" stop-color="#ffe6d6" stop-opacity=".24"/>
      <stop offset="100%" stop-color="#ffe6d6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="btRim" cx="46%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#40180e" stop-opacity="0"/>
      <stop offset="72%" stop-color="#40180e" stop-opacity=".06"/>
      <stop offset="90%" stop-color="#3d170d" stop-opacity=".38"/>
      <stop offset="100%" stop-color="#290d06" stop-opacity=".74"/>
    </radialGradient>
    <linearGradient id="btGrav" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="68%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="88%" stop-color="#38130a" stop-opacity=".34"/>
      <stop offset="100%" stop-color="#240a05" stop-opacity=".68"/>
    </linearGradient>
    <filter id="btSubB" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
    <filter id="btSoftB" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1"/>
    </filter>
  `;
  if (mode === "xray") {
    const slurryFill = t.capacityL > 0 ? clamp2(t.slurryL / t.capacityL, 0, 1.1) : 0;
    const fluidFrac = clamp2(state.acid / 100 * 0.44 + slurryFill * 0.72, 0.08, 0.96);
    const liquidY = 216 - fluidFrac * 194;
    const sr = clamp2(t.slurryRatio, 0, 1);
    const liqHue = Math.round(145 - sr * 118);
    const liqTop = `hsla(${liqHue}, 70%, 54%, 0.8)`;
    const liqBot = `hsla(${liqHue}, 72%, 38%, 0.94)`;
    const o2 = clamp2(state.oxygenPct, 0, 100);
    const airColor = o2 > 60 ? "rgba(56, 189, 248, 0.16)" : o2 > 25 ? "rgba(245, 158, 11, 0.16)" : "rgba(148, 163, 184, 0.14)";
    const bubbleCount = Math.min(9, Math.max(2, Math.round(t.loudnessPct / 18 + t.gasL * 0.6)));
    const bubbleDur = Math.max(1.4, 4.2 - t.loudnessPct / 100 * 2.4).toFixed(2);
    const bubblesSvg = [];
    for (let i = 0; i < bubbleCount; i++) {
      const bx = 66 + i * 29 % 112;
      const r = 2 + i % 3 * 1.4;
      const delay = (i * 0.45 % Number(bubbleDur)).toFixed(2);
      bubblesSvg.push(
        `<circle cx="${bx}" cy="202" r="${r}" fill="rgba(255,255,255,0.48)" class="bt2-bubble" style="animation-duration:${bubbleDur}s;animation-delay:-${delay}s"/>`
      );
    }
    const waveSpeed = Math.max(2.2, 6.5 - t.loudnessPct / 100 * 3.8).toFixed(2);
    const strokeCol = isOver ? "#f43f5e" : "rgba(255,255,255,0.36)";
    wrap.innerHTML = `
      <div class="bt2-stage">
        <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
          <defs>
            <clipPath id="btXrayClip"><path d="${g.frontPath}"/></clipPath>
            <linearGradient id="btLiqGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${liqTop}"/>
              <stop offset="100%" stop-color="${liqBot}"/>
            </linearGradient>
          </defs>
          <path d="${g.frontPath}" fill="${airColor}" stroke="${strokeCol}" stroke-width="${isOver ? 2.4 : 1.7}"/>
          <g clip-path="url(#btXrayClip)">
            <g class="bt2-wave" style="animation-duration:${waveSpeed}s">
              <path d="M -40 ${liquidY.toFixed(1)} Q 15 ${(liquidY - 7).toFixed(1)} 70 ${liquidY.toFixed(1)} T 180 ${liquidY.toFixed(1)} T 290 ${liquidY.toFixed(1)} T 400 ${liquidY.toFixed(1)} L 400 240 L -40 240 Z" fill="url(#btLiqGrad)"/>
            </g>
            ${bubblesSvg.join("")}
          </g>
          <path d="${g.frontPath}" fill="none" stroke="${strokeCol}" stroke-width="${isOver ? 2.4 : 1.7}"/>
        </svg>
      </div>
    `;
    return wrap;
  }
  const isSide = mode === "side";
  const pathD = isSide ? g.sidePath : g.frontPath;
  const nav = isSide ? g.sideNavel : g.frontNavel;
  const clipId = isSide ? "btClipS" : "btClipF";
  const subBulges = showSubsurface ? isSide ? `<g class="bt2-sub-a" filter="url(#btSubB)"><ellipse cx="148" cy="78" rx="30" ry="22" fill="#ffe7d6" opacity=".72" transform="rotate(26 148 78)"/></g>
         <g class="bt2-sub-b" filter="url(#btSubB)"><ellipse cx="140" cy="154" rx="28" ry="20" fill="#fad2b8" opacity=".66" transform="rotate(-22 140 154)"/></g>` : `<g class="bt2-sub-a" filter="url(#btSubB)"><ellipse cx="164" cy="82" rx="30" ry="22" fill="#ffe7d6" opacity=".72" transform="rotate(30 164 82)"/></g>
         <g class="bt2-sub-b" filter="url(#btSubB)"><ellipse cx="78" cy="148" rx="30" ry="22" fill="#fad2b8" opacity=".66" transform="rotate(32 78 148)"/></g>` : "";
  const stretchLines = isSide ? "M 46,154 C 52,168 62,184 74,196 M 68,166 C 75,180 86,194 98,204 M 102,148 C 107,166 116,188 128,204" : "M 38,142 C 42,158 50,174 62,190 M 59,138 C 63,156 68,176 78,194 M 164,158 C 159,174 152,190 144,204 M 192,152 C 186,168 176,184 166,196";
  const veinLines = isSide ? "M 38,54 C 62,60 86,46 114,56 M 146,90 C 166,98 180,90 198,104" : "M 36,92 C 52,100 66,94 82,108 M 208,114 C 190,118 176,128 162,124";
  const navelSvg = isSide ? `<g transform="translate(${nav.x},${nav.y}) scale(${nav.sx},${nav.sy})" opacity="${nav.op}">
         <ellipse cx="0" cy="0" rx="2.4" ry="6.8" fill="#542818" opacity=".85"/>
         <path d="M -1.5,-5 C 1,-2 1,2 -1.5,5" fill="none" stroke="#ffdcc4" stroke-width=".9" opacity=".55"/>
       </g>` : `<g transform="translate(${nav.x},${nav.y}) scale(${nav.sx},${nav.sy})" opacity="${nav.op}">
         <ellipse cx="0" cy="0" rx="4.2" ry="6.8" fill="#633220" opacity=".82"/>
         <ellipse cx="0" cy="-.4" rx="2.3" ry="4.4" fill="#3d1a0e" opacity=".76"/>
         <path d="M -3,-5 C 0,-7.5 3,-5 3.5,0" fill="none" stroke="#ffdcc4" stroke-width=".9" stroke-linecap="round" opacity=".5"/>
       </g>`;
  const borderStroke = isOver ? "#e84862" : "#75412e";
  wrap.innerHTML = `
    <div class="bt2-stage">
      <svg viewBox="0 0 244 230" class="bt2-svg-belly ${motionCls}">
        <defs>
          ${sharedDefs2}
          <clipPath id="${clipId}"><path d="${pathD}"/></clipPath>
        </defs>
        <path d="${pathD}" fill="url(#btSkin)"/>
        <g clip-path="url(#${clipId})">
          <path d="${pathD}" fill="url(#btFlush)" opacity="${g.flushOp}"/>
          ${subBulges}
          <path d="${veinLines}" fill="none" stroke="#624d7d" stroke-width=".9" stroke-linecap="round" opacity="${g.veinOp}" filter="url(#btSoftB)"/>
          <path d="${stretchLines}" fill="none" stroke="#b83e56" stroke-width="1.2" stroke-linecap="round" opacity="${g.stretchOp}"/>
          <path d="${pathD}" fill="url(#btSheen)" opacity="${g.sheenOp}"/>
          <path d="${pathD}" fill="url(#btGrav)" opacity="${g.gravOp}"/>
          <path d="${pathD}" fill="url(#btRim)"/>
          ${navelSvg}
        </g>
        <path d="${pathD}" fill="none" stroke="${borderStroke}" stroke-width="${isOver ? 2 : 1.6}"/>
      </svg>
    </div>
  `;
  return wrap;
}
function renderPreySilhouetteGfx(item) {
  const wrap = document.createElement("div");
  wrap.className = "bt2-prey-gfx";
  const z = item.zones;
  const partFill = (pct) => `fill="${zoneColor(pct)}" fill-opacity="${clamp2(0.28 + pct / 100 * 0.72, 0.22, 1).toFixed(2)}" stroke="rgba(255,255,255,0.48)" stroke-width="0.9"`;
  const headAttr = partFill(z.head ?? 100);
  const torsoAttr = partFill(z.torso ?? 100);
  const armsAttr = partFill(z.arms ?? z.torso ?? 100);
  const pelvisAttr = partFill(z.pelvis ?? z.torso ?? 100);
  const legsAttr = partFill(z.legs ?? 100);
  const feetAttr = partFill(z.feet ?? z.legs ?? 100);
  const posture = item.posture ?? (item.entry === "feet-first" ? "crouched" : "curled");
  let bodySvg = "";
  if (posture === "curled") {
    bodySvg = `
      <path d="M 22,36 C 14,44 16,60 28,66 L 38,62 C 30,56 30,44 36,38 Z" ${torsoAttr}/>
      <ellipse cx="32" cy="67" rx="11" ry="7" ${pelvisAttr}/>
      <path d="M 38,65 C 49,64 51,50 42,46 C 36,44 33,52 38,58 Z" ${legsAttr}/>
      <ellipse cx="42" cy="74" rx="6.5" ry="3.8" transform="rotate(-14 42 74)" ${feetAttr}/>
      <path d="M 30,42 C 38,44 43,50 41,56" fill="none" stroke="${zoneColor(z.arms ?? 100)}" stroke-width="5.2" stroke-linecap="round"/>
      <circle cx="35" cy="31" r="8.2" ${headAttr}/>
    `;
  } else if (posture === "folded") {
    bodySvg = `
      <ellipse cx="32" cy="72" rx="11" ry="7" ${pelvisAttr}/>
      <path d="M 25,68 L 15,40 L 25,36 L 34,64 Z" ${torsoAttr}/>
      <path d="M 36,66 L 46,34 L 54,37 L 43,69 Z" ${legsAttr}/>
      <ellipse cx="51" cy="29" rx="5.5" ry="3.5" transform="rotate(-24 51 29)" ${feetAttr}/>
      <path d="M 23,44 L 35,48" fill="none" stroke="${zoneColor(z.arms ?? 100)}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="19" cy="28" r="8" ${headAttr}/>
    `;
  } else if (posture === "crouched") {
    bodySvg = `
      <ellipse cx="22" cy="79" rx="7" ry="3.8" ${feetAttr}/>
      <ellipse cx="42" cy="79" rx="7" ry="3.8" ${feetAttr}/>
      <rect x="17" y="63" width="13" height="14" rx="5" ${legsAttr}/>
      <rect x="34" y="63" width="13" height="14" rx="5" ${legsAttr}/>
      <rect x="21" y="53" width="22" height="13" rx="6" ${pelvisAttr}/>
      <rect x="21" y="31" width="22" height="23" rx="7" ${torsoAttr}/>
      <rect x="14" y="34" width="6" height="18" rx="3" ${armsAttr}/>
      <rect x="44" y="34" width="6" height="18" rx="3" ${armsAttr}/>
      <circle cx="32" cy="20" r="8" ${headAttr}/>
    `;
  } else if (posture === "sprawled") {
    bodySvg = `
      <circle cx="13" cy="48" r="7" ${headAttr}/>
      <rect x="21" y="41" width="16" height="14" rx="5" ${torsoAttr}/>
      <rect x="23" y="34" width="13" height="5.5" rx="2.5" ${armsAttr}/>
      <rect x="36" y="42" width="9" height="12" rx="4" ${pelvisAttr}/>
      <rect x="44" y="43" width="12" height="10" rx="4" ${legsAttr}/>
      <ellipse cx="57" cy="48" rx="3.2" ry="5.5" ${feetAttr}/>
    `;
  } else {
    const flip = posture === "inverted" ? 'transform="rotate(180 32 46)"' : "";
    bodySvg = `
      <g ${flip}>
        <circle cx="32" cy="16" r="7.8" ${headAttr}/>
        <rect x="22" y="26" width="20" height="20" rx="6" ${torsoAttr}/>
        <rect x="14" y="28" width="6" height="19" rx="3" ${armsAttr}/>
        <rect x="44" y="28" width="6" height="19" rx="3" ${armsAttr}/>
        <rect x="22" y="45" width="20" height="11" rx="5" ${pelvisAttr}/>
        <rect x="22" y="55" width="8.5" height="21" rx="4" ${legsAttr}/>
        <rect x="33.5" y="55" width="8.5" height="21" rx="4" ${legsAttr}/>
        <ellipse cx="26" cy="79" rx="5" ry="3.2" ${feetAttr}/>
        <ellipse cx="38" cy="79" rx="5" ry="3.2" ${feetAttr}/>
      </g>
    `;
  }
  const waterTop = clamp2(88 - item.submersion / 100 * 80, 6, 88);
  const waterH = Math.max(0, 92 - waterTop);
  const deadOpacity = item.lifeState === "dead" ? "0.52" : "0.94";
  wrap.innerHTML = `
    <svg viewBox="0 0 64 92" class="bt2-svg-prey">
      <rect x="2" y="2" width="60" height="88" rx="10" fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.1)"/>
      <g opacity="${deadOpacity}">
        ${bodySvg}
      </g>
      <rect x="3" y="${waterTop.toFixed(1)}" width="58" height="${waterH.toFixed(1)}" rx="6" fill="rgba(52, 211, 153, 0.26)"/>
      <line x1="3" y1="${waterTop.toFixed(1)}" x2="61" y2="${waterTop.toFixed(1)}" stroke="rgba(110, 231, 183, 0.85)" stroke-width="1.4" stroke-dasharray="3 2"/>
    </svg>
  `;
  return wrap;
}
function renderGiFlowGfx(state, simple = false, mode = "xray") {
  const wrap = document.createElement("div");
  wrap.className = "bt2-gfx-flow";
  const stomActive = state.slurryL > 0.05;
  const smallActive = state.smallIntestineL > 0.05 || state.smallIntestineGear.length > 0;
  const colonHas = state.colonWasteL > 0.05 || state.colonGear.length > 0 || state.colonRemains.length > 0;
  if (simple) {
    wrap.innerHTML = `
      <svg viewBox="0 0 280 56" class="bt2-svg-flow">
        <line x1="78" y1="26" x2="108" y2="26" stroke="rgba(255,255,255,0.18)" stroke-width="4" stroke-linecap="round"/>
        <line x1="176" y1="26" x2="206" y2="26" stroke="rgba(255,255,255,0.18)" stroke-width="4" stroke-linecap="round"/>
        ${stomActive ? '<line x1="78" y1="26" x2="108" y2="26" stroke="var(--bt2-accent, #5b8def)" stroke-width="3" stroke-dasharray="5 6" class="bt2-flow-dash"/>' : ""}
        ${smallActive ? '<line x1="176" y1="26" x2="206" y2="26" stroke="#34d399" stroke-width="3" stroke-dasharray="5 6" class="bt2-flow-dash"/>' : ""}
        <rect x="6" y="8" width="72" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${stomActive ? "var(--bt2-accent, #5b8def)" : "rgba(255,255,255,0.14)"}" stroke-width="1.3"/>
        <text x="42" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SLURRY</text>
        <text x="42" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.slurryL.toFixed(1)}L</text>

        <rect x="108" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${smallActive ? "#34d399" : "rgba(255,255,255,0.14)"}" stroke-width="1.3"/>
        <text x="142" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">SMALL INT</text>
        <text x="142" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.smallIntestineL.toFixed(1)}L${state.smallIntestineGear.length ? `+${state.smallIntestineGear.length}` : ""}</text>

        <rect x="206" y="8" width="68" height="36" rx="10" fill="rgba(255,255,255,0.06)" stroke="${colonHas ? "#f59e0b" : "rgba(255,255,255,0.14)"}" stroke-width="1.3"/>
        <text x="240" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.65">COLON</text>
        <text x="240" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.colonWasteL.toFixed(1)}L${state.colonGear.length + state.colonRemains.length ? `+${state.colonGear.length + state.colonRemains.length}` : ""}</text>
      </svg>
    `;
    return wrap;
  }
  const ct = computeColonTelemetry(state);
  const colonCap = ct.capacityL;
  const colonFill = clamp2(ct.totalL / colonCap, 0, 1.2);
  const colonOver = colonFill >= 1;
  const colonUrgent = colonFill >= 0.75 || ct.clenching;
  const smallFill = clamp2(state.smallIntestineL / 10, 0, 1);
  const smallSw = 13.5 + Math.min(3.5, state.smallIntestineL * 0.22);
  const smallOp = clamp2(0.45 + smallFill * 0.55, 0.45, 1);
  const isXray = mode === "xray";
  const isSoftWaste = ct.consistency === "soft" || ct.consistency === "churning";
  const coilDur = smallActive ? "2.8s" : "6.0s";
  const haustraCoords = [
    // Ascending colon (left side going up)
    [40, 152, 16, 15, 8],
    [37, 132, 15, 13, -5],
    [36, 112, 15, 13, 4],
    [36, 92, 15, 13, -4],
    [38, 72, 15, 13, 6],
    [42, 52, 16, 14, 22],
    // Hepatic flexure + Transverse colon (across top)
    [58, 38, 15, 14, 34],
    [78, 35, 14, 14, 4],
    [98, 38, 14, 13, -5],
    [118, 39, 14, 13, 5],
    [138, 36, 14, 14, -4],
    [158, 35, 15, 14, -22],
    // Splenic flexure + Descending colon (right side going down)
    [175, 48, 16, 14, -18],
    [181, 68, 15, 13, 4],
    [182, 88, 15, 13, -4],
    [182, 108, 15, 13, 4],
    [180, 128, 15, 13, -3],
    [176, 148, 16, 13, 18],
    // Sigmoid curve -> Rectum
    [162, 165, 15, 13, 34],
    [142, 174, 14, 12, 16],
    [122, 182, 13, 13, -18],
    [112, 200, 11, 14, 0]
  ];
  const skullRemains = state.colonRemains.filter((r) => !r.boneGroup || r.boneGroup === "skull");
  const remainsPos = skullRemains.slice(0, 3).map((r, idx) => {
    const pct = typeof r.transitPct === "number" ? clamp2(r.transitPct, 0, 100) : clamp2(42 + idx * 24, 0, 100);
    const f = pct / 100 * (haustraCoords.length - 1);
    const i = Math.floor(f);
    const t = f - i;
    const a = haustraCoords[i];
    const b = haustraCoords[Math.min(haustraCoords.length - 1, i + 1)];
    return {
      pct,
      pouchIdx: Math.round(f),
      x: a[0] + (b[0] - a[0]) * t,
      y: a[1] + (b[1] - a[1]) * t,
      rot: Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI) + 90
    };
  });
  const filledCount = colonHas ? Math.max(2, Math.min(haustraCoords.length, Math.round(clamp2(colonFill, 0.08, 1) * haustraCoords.length))) : 0;
  const fillStartIdx = haustraCoords.length - filledCount;
  const colonWallPath = haustraCoords.map(([x, y, rx, ry, rot], idx) => {
    const isFilled = colonHas && idx >= fillStartIdx;
    const nearSkull = remainsPos.some((rp) => Math.abs(rp.pouchIdx - idx) <= 1);
    const skullBoost = nearSkull ? 1.15 : 1;
    const baseScale = isFilled ? colonOver ? 1.09 : 1.03 + Math.min(0.05, colonFill * 0.05) : 0.98;
    const rScale = baseScale * skullBoost;
    const delay = (idx * 0.14 % 3.2).toFixed(2);
    const animCls = isFilled || nearSkull ? colonUrgent ? "bt2-haustra-cramp" : "bt2-haustra-wave" : "";
    return `<g class="${animCls}" style="animation-delay:-${delay}s"><ellipse cx="${x}" cy="${y}" rx="${(rx * rScale).toFixed(1)}" ry="${(ry * rScale).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="url(#btColTissue)" stroke="${colonOver && isFilled ? "#f43f5e" : "#5e1d28"}" stroke-width="1.2"/></g>`;
  }).join("");
  const colonSheen = haustraCoords.map(
    ([x, y, rx, ry, rot]) => `<ellipse cx="${(x - 2.6).toFixed(1)}" cy="${(y - 3.4).toFixed(1)}" rx="${(rx * 0.44).toFixed(1)}" ry="${(ry * 0.34).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="rgba(255,234,230,0.24)"/>`
  ).join("");
  const travelingSkullOverlay = remainsPos.map((rp) => {
    if (isXray && rp.pct >= 58) return "";
    return `
        <g transform="translate(${rp.x.toFixed(1)},${rp.y.toFixed(1)}) rotate(${(rp.rot * 0.25).toFixed(1)})" filter="url(#btSoftTissue)" opacity="${isXray ? "0.78" : "0.68"}">
          <!-- Stretched pale-pink highlight dome over cranium -->
          <ellipse cx="0" cy="-2" rx="13" ry="11" fill="rgba(255,228,224,0.28)"/>
          <!-- Recessed eye-socket & nasal shadow hollows pressing against colon tissue -->
          <ellipse cx="-4.6" cy="-1.5" rx="3.2" ry="3.8" transform="rotate(-10 -4.6 -1.5)" fill="rgba(52,14,22,0.58)"/>
          <ellipse cx="4.6" cy="-1.5" rx="3.2" ry="3.8" transform="rotate(10 4.6 -1.5)" fill="rgba(52,14,22,0.58)"/>
          <path d="M 0,1.5 L -1.8,5.2 L 1.8,5.2 Z" fill="rgba(52,14,22,0.52)"/>
          <path d="M -5.5,7.2 Q 0,9.5 5.5,7.2" fill="none" stroke="rgba(52,14,22,0.38)" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      `;
  }).join("");
  const teniaPath = "M 40,154 C 35,118 34,82 43,52 C 56,34 94,39 128,38 C 158,36 177,42 181,68 C 184,104 182,138 164,164 C 146,176 118,178 112,202";
  const lowerCutPath = "M 181,66 C 191,82 192,118 186,148 C 179,174 148,186 124,196 C 115,200 107,198 109,188 C 112,176 138,170 156,158 C 170,146 172,112 172,82 C 172,70 176,62 181,66 Z";
  const upperCutPath = "M 58,36 C 84,29 124,33 158,32 C 166,32 168,42 158,45 C 126,48 86,46 60,46 C 51,46 50,38 58,36 Z";
  const showUpperCut = isXray && colonFill >= 0.65;
  const wasteTopY = Math.round(196 - clamp2(colonFill / 0.72, 0.14, 1) * 130);
  const wasteGrad = isSoftWaste ? "url(#btWasteSoft)" : "url(#btWasteFirm)";
  const wasteCrease = isSoftWaste ? "rgba(64, 42, 14, 0.6)" : "rgba(36, 22, 10, 0.68)";
  const lowerCutawayWaste = colonHas ? `
      <g clip-path="url(#btLowerCutClip)">
        <g clip-path="url(#btLowerFillMask)" class="bt2-bolus-shift">
          <rect x="104" y="60" width="96" height="146" fill="${wasteGrad}"/>
          <ellipse cx="180" cy="84" rx="10" ry="13" transform="rotate(-6 180 84)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="181" cy="108" rx="11" ry="14" transform="rotate(4 181 108)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="179" cy="132" rx="11" ry="13" transform="rotate(-4 179 132)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="168" cy="156" rx="13" ry="11" transform="rotate(28 168 156)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="144" cy="172" rx="13" ry="10" transform="rotate(18 144 172)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <ellipse cx="120" cy="186" rx="10" ry="11" transform="rotate(-14 120 186)" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.2"/>
          <!-- Wet specular sheen along packed waste lumps -->
          <ellipse cx="178" cy="104" rx="4.5" ry="7" fill="rgba(255,232,196,0.16)" filter="url(#btSoftTissue)"/>
          <ellipse cx="164" cy="152" rx="6" ry="4" fill="rgba(255,232,196,0.15)" filter="url(#btSoftTissue)"/>
          ${isSoftWaste || state.gasL > 1.5 ? `<circle cx="178" cy="118" r="2.6" fill="rgba(254,243,199,0.58)" class="bt2-gas-bob"/>
                 <circle cx="152" cy="166" r="2.4" fill="rgba(254,243,199,0.52)" class="bt2-gas-bob" style="animation-delay:-1.1s"/>` : ""}
          <!-- Peeking whole bones & traveling ivory skull when inside the cutaway -->
          ${remainsPos.filter((rp) => rp.pct >= 58).map(
    (rp) => `
              <g transform="translate(${rp.x.toFixed(1)},${rp.y.toFixed(1)}) rotate(${(rp.rot * 0.25).toFixed(1)}) scale(0.76)">
                <ellipse cx="0" cy="-2" rx="10" ry="8.5" fill="url(#btBoneGrad)" stroke="#6b5c49" stroke-width="0.9"/>
                <rect x="-5.5" y="4" width="11" height="4.5" rx="2" fill="url(#btBoneGrad)" stroke="#6b5c49" stroke-width="0.8"/>
                <ellipse cx="-3.6" cy="-1.5" rx="2.3" ry="2.7" fill="#3a281d"/>
                <ellipse cx="3.6" cy="-1.5" rx="2.3" ry="2.7" fill="#3a281d"/>
                <path d="M 0,1 L -1.2,3.5 L 1.2,3.5 Z" fill="#3a281d"/>
              </g>`
  ).join("")}
          ${state.colonRemains.length > 0 ? `<g stroke="#6b5c49" stroke-width="0.85">
                   <path d="M 190,122 L 177,125 C 174,126 174,129 178,129 L 190,127 Z" fill="url(#btBoneGrad)"/>
                   <path d="M 190,132 L 178,134 C 175,135 175,138 179,138 L 190,136 Z" fill="url(#btBoneGrad)"/>
                 </g>` : ""}
          ${state.colonGear.slice(0, 4).map((_, idx) => {
    const gx = 152 - idx * 10;
    const gy = 172 + idx * 4;
    return `<circle cx="${gx}" cy="${gy}" r="3.8" fill="#fbbf24" stroke="#fff" stroke-width="0.95"/>`;
  }).join("")}
        </g>
        <path d="${lowerCutPath}" fill="none" stroke="rgba(20,6,10,0.58)" stroke-width="3.2" filter="url(#btSoftTissue)"/>
      </g>
    ` : "";
  const upperCutawayWaste = showUpperCut && colonHas ? `
      <g clip-path="url(#btUpperCutClip)">
        <g class="bt2-bolus-shift" style="animation-delay:-1.3s">
          <rect x="48" y="26" width="124" height="26" fill="${wasteGrad}"/>
          <ellipse cx="144" cy="39" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
          <ellipse cx="114" cy="40" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
          <ellipse cx="82" cy="39" rx="14" ry="8" fill="${wasteGrad}" stroke="${wasteCrease}" stroke-width="1.1"/>
        </g>
        <path d="${upperCutPath}" fill="none" stroke="rgba(20,6,10,0.55)" stroke-width="2.6" filter="url(#btSoftTissue)"/>
      </g>
    ` : "";
  const smDeep = "M 118,46 C 148,50 162,62 158,76 C 154,90 124,78 96,76 C 68,74 58,90 66,104 C 74,118 112,114 142,108 C 166,104 166,124 148,134";
  const smMid = "M 64,64 C 82,54 114,56 134,68 C 154,80 128,96 102,94 C 76,92 64,110 74,126 C 84,142 120,126 144,136 C 160,144 148,162 122,158";
  const smFront = "M 122,158 C 102,156 96,138 114,124 C 132,110 104,104 86,116 C 68,128 92,146 112,144 C 128,142 104,160 76,156 C 58,154 50,148 44,148";
  const smBackSw = smallSw * 0.9;
  const smMidSw = smallSw * 0.98;
  const smFrontSw = smallSw * 1.04;
  const loopWaypoints = [
    [118, 52],
    [152, 68],
    [110, 76],
    [68, 92],
    [112, 96],
    [154, 114],
    [114, 126],
    [82, 124],
    [114, 144],
    [82, 154],
    [52, 148]
  ];
  const gearBeads = isXray ? state.smallIntestineGear.slice(0, 6).map((tg) => {
    const f = clamp2(tg.transitPct / 100, 0, 0.999) * (loopWaypoints.length - 1);
    const i = Math.floor(f);
    const t = f - i;
    const [x1, y1] = loopWaypoints[i];
    const [x2, y2] = loopWaypoints[Math.min(loopWaypoints.length - 1, i + 1)];
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.5" fill="#c084fc" stroke="#fff" stroke-width="1.1"/>`;
  }).join("") : "";
  const renderSmallCoilLayer = (d, sw, delaySec, isTop = false) => `
    <g filter="url(#btCoilShad)" class="bt2-coil-wave" style="animation-duration:${coilDur};animation-delay:-${delaySec}s">
      <path d="${d}" fill="none" stroke="#4f1a24" stroke-width="${(sw + 2.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="url(#btSmTissue)" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
      ${isXray ? `<path d="${d}" fill="none" stroke="#301118" stroke-width="${(sw * 0.52).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
             ${smallActive ? `<path d="${d}" fill="none" stroke="#dfb559" stroke-width="${(sw * 0.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${smallOp.toFixed(2)}" class="bt2-peristalsis" style="animation-delay:-${delaySec}s"/>` : ""}` : isTop ? `<path d="${d}" fill="none" stroke="rgba(255,236,232,0.26)" stroke-width="2.6" stroke-linecap="round" transform="translate(-0.8,-1.8)"/>` : ""}
    </g>
  `;
  wrap.className = "bt2-gfx-box";
  wrap.innerHTML = `
    <svg viewBox="0 0 220 236" class="bt2-svg-gi">
      <defs>
        <radialGradient id="btColTissue" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#eba5ad"/>
          <stop offset="52%" stop-color="#c26874"/>
          <stop offset="100%" stop-color="#702b36"/>
        </radialGradient>
        <linearGradient id="btSmTissue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2b8bc"/>
          <stop offset="55%" stop-color="#cc7580"/>
          <stop offset="100%" stop-color="#7b333f"/>
        </linearGradient>
        <radialGradient id="btWasteFirm" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#9e7c49"/>
          <stop offset="58%" stop-color="#6e5229"/>
          <stop offset="100%" stop-color="#3f2c12"/>
        </radialGradient>
        <radialGradient id="btWasteSoft" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#c49a52"/>
          <stop offset="58%" stop-color="#8f6729"/>
          <stop offset="100%" stop-color="#523712"/>
        </radialGradient>
        <linearGradient id="btBoneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f1e3"/>
          <stop offset="100%" stop-color="#cfc3ad"/>
        </linearGradient>
        <radialGradient id="btCavity" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#2c0e15" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#2c0e15" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="btLowerCutClip"><path d="${lowerCutPath}"/></clipPath>
        <clipPath id="btUpperCutClip"><path d="${upperCutPath}"/></clipPath>
        <clipPath id="btLowerFillMask"><rect x="100" y="${wasteTopY}" width="104" height="${212 - wasteTopY}"/></clipPath>
        <filter id="btCoilShad" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.0" flood-color="#140407" flood-opacity="0.58"/>
        </filter>
        <filter id="btSoftTissue" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.4"/>
        </filter>
      </defs>

      <!-- Deep abdominal cavity backdrop behind coils -->
      <ellipse cx="110" cy="112" rx="62" ry="56" fill="url(#btCavity)"/>

      <!-- Tiny Appendix off Cecum -->
      <path d="M 38,164 C 34,174 30,181 24,177" fill="none" stroke="url(#btColTissue)" stroke-width="5" stroke-linecap="round"/>

      <!-- 3D CGI Convoluted Small Intestine (packed tightly, ends tucked behind colon rim!) -->
      ${renderSmallCoilLayer(smDeep, smBackSw, 0)}
      ${renderSmallCoilLayer(smMid, smMidSw, 0.9)}
      ${renderSmallCoilLayer(smFront, smFrontSw, 1.8, true)}

      <!-- 3D CGI Segmented Haustral Colon -->
      <g filter="url(#btCoilShad)">
        ${colonWallPath}
        ${colonSheen}
      </g>

      <!-- Subtle Tenia Coli Muscle Band -->
      <path d="${teniaPath}" fill="none" stroke="rgba(255,224,218,0.18)" stroke-width="2" stroke-linecap="round"/>

      <!-- Traveling Subsurface Skull Bulge Impression (moves along colon every turn!) -->
      ${travelingSkullOverlay}

      <!-- X-Ray Cutaway Window(s) sliced cleanly into the 3D Colon -->
      ${isXray ? `
            <path d="${lowerCutPath}" fill="none" stroke="#f0b6be" stroke-width="3.2" stroke-linejoin="round" opacity="0.62"/>
            <path d="${lowerCutPath}" fill="#2b0f15" stroke="#5c1e29" stroke-width="1.4" stroke-linejoin="round"/>
            ${lowerCutawayWaste}
            <path d="${lowerCutPath}" fill="none" stroke="#5c1e29" stroke-width="1.3" stroke-linejoin="round"/>
            ${showUpperCut ? `<path d="${upperCutPath}" fill="none" stroke="#f0b6be" stroke-width="2.8" stroke-linejoin="round" opacity="0.56"/>
                   <path d="${upperCutPath}" fill="#2b0f15" stroke="#5c1e29" stroke-width="1.3" stroke-linejoin="round"/>
                   ${upperCutawayWaste}
                   <path d="${upperCutPath}" fill="none" stroke="#5c1e29" stroke-width="1.2" stroke-linejoin="round"/>` : ""}
          ` : ""}

      <!-- X-Ray Transiting Gear Beads inside Small Intestine -->
      ${gearBeads}

      <!-- Clean bottom micro legend -->
      <text x="110" y="229" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" opacity="0.72">SMALL INT ${state.smallIntestineL.toFixed(1)}L \xB7 COLON ${ct.totalL.toFixed(1)}/${colonCap.toFixed(1)}L${colonOver ? " (OVERFULL!)" : ""}</text>
    </svg>
  `;
  return wrap;
}

// src/ui/midriff-mesh-data.ts
var MIDRIFF_VERT_COUNT = 3212;
var MIDRIFF_QUANT = 1e4;
var MIDRIFF_MIN_Y = -0.51925;
var MIDRIFF_MAX_Y = 0.51925;
var MIDRIFF_BASIS_B64 = "AAC361v1Ieu36+cAl/2361IK4AK365PyIBG363cIaQK361IKbva360byhPO362PzNO23648GWvu36xYKZQG362jz0vi36+fx7fC36wv1qO+36zr24O6363cIF/m36yoKZQC363b0Hvq36+bx+vO3658KfAy362PzjBS36zz9pgS36xYKevu36xLyifa365EKEw+36wv1WBC36zr2thK363D56Qa36yoKIP2365PydOu36zz9kgm360byChS36wwEBgy3658Km/6362jzSu2363D5QfK36zwK3PC367cJLge36+fx4gW36+bx3xS36+cAdwm365EKm/+363b09uu36wwEAAC363UKhgS36xLyzBK3648Gvw236zwKJA+367cJS+T6Erf8YOTNEuT9IPftE9cN0vVtEx4NW/RbE0MMFfPDE5ELQvhdE1oNkfatEm0Mx/SYEl4LI/MxE2YKdfmNEj4NIveuEUcMGfWJEQ8LJvMeEloJ2fHnEzIIM/QBFBMNNPUIFKYN6vA+E/QEifC1EmwAgPDoEtUCO/bvEnD4IvgWEwT44fkbE+P3bvsHE/L31Pz5EjH4Wv7vEpn4AADvEsj43PKJEoX6t/FyEjz85PCEEkH+XPS4EkT5SPFHEW0F/vBvELMA4PDRECwDIvd5EBb52vidEKb4ZfqfEIH41PuJEJv4N/1zEOj4mP5uEDn5AABsEFL5svMdEAL7YfIJEJT8efEkEH3+VPVFEN35ifHmDtsFYPH3DaEAJfF0DlQD4vfTDYD5evnoDSD55frnDQv5NPzTDSz5ff26DWz5vv6mDaT5AACZDbf5i/SRDU/7JvOFDbP8EPKeDW3+KvawDTz6rvFeDNwFv/GNC3sAYfH5CzEDUvhUC7354vlgC3P5PvtbC2j5ePxIC4T5qP0uC7z5z/4WC+X5AAAIC/X5FvUoC3L7vPMkC8L8mvI+C2D+p/Y8C2r6wfH1CVIFD/JZCVoAlfGqCcwCbfgFCe75/fkKCa75WvsDCaL5kPzwCLb5t/3UCOn51v69CBD6AACvCB76UPXqCHv7C/TwCLz8+PIRCVH+0fb2CIn63fHKB8cEK/JkBywAwfGeB3kCWPjiBhP64PnhBtz5QvvZBsj5f/zEBtD5rP2mBvj50P6NBiH6AACABjL6R/XhBmv7B/T2Bpj8APMjByj+wfbeBpX6lPEjBF0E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";
var MIDRIFF_INDICES_B64 = "qgKTCIYJqgKGCWQJqQL2B4YJqQKGCZMIJQDHBIYJJQCGCfYHJgCUCIYJJgCGCccEsAJkCYYJsAKGCZQI6AJEA4cJ6AKHCcYELgADBIcJLgCHCUQDLwDGBIcJLwCHCQMEsAKUCIgJsAKICcIIJgDIBIgJJgCICZQILADCCIgJLACICcgEzwJBBokJzwKJCUEDQQbOAowFQQaMBYkJiQmMBRQAiQkUAIcFQQOJCYcFQQOHBRoAjwHBCIoJjwGKCSUHJACRBYoJJACKCcEIIwAlB4oJIwCKCZEF4wJxBYsJ4wKLCXIF5gLFBIsJ5gKLCXEFIACIBYsJIACLCcUELgBEA4sJLgCLCYgF6AJyBYsJ6AKLCUQDVQHECIwJVQGMCT4IxAgpAIkFxAiJBYwJjAmJBSEAjAkhACQHPgiMCSQHPggkB1QBdgH/A40JdgGNCR8F/wMOAAYE/wMGBI0JjQkGBCQAjQkkAMEIHwWNCcEIHwXBCI8B5gLeB44J5gKOCcUE3gfnAikH3gcpB44JjgkpBygAjgkoAGIGxQSOCWIGxQRiBiAA0QLSB48J0QKPCfkH0gfQAmAG0gdgBo8JjwlgBh8AjwkfAMkE+QePCckE+QfJBCcAjAGEBZAJjAGQCV4EhAUPAFsGhAVbBpAJkAlbBgkAkAkJAMEEXgSQCcEEXgTBBIsB0ALTB5EJ0AKRCWAG0wfSAgIE0wcCBJEJkQkCBC0AkQktAMoEYAaRCcoEYAbKBB8AVAEkB5IJVAGSCW0HJAchACgHJAcoB5IJkgkoBxwAkgkcAMQEbQeSCcQEbQfEBFMBjQHuB5MJjQGTCewF7gcSAAUE7gcFBJMJkwkFBBcAkwkXAFwG7AWTCVwG7AVcBo4BqALnB5QJqAKUCfIH5we0Ah8H5wcfB5QJlAkfBxMAlAkTAEYD8geUCUYD8gdGAx4A5wIPB5UJ5wKVCSkHDwflAl8GDwdfBpUJlQlfBhsAlQkbACcHKQeVCScHKQcnBygAtQIGB5YJtQKWCSIHBgfPAkEDBgdBA5YJlglBAxoAlgkaAGQGIgeWCWQGIgdkBhkAzgJCBpcJzgKXCYwFQgbRAvkHQgb5B5cJlwn5BycAlwknACYHjAWXCSYHjAUmBxQAUwHEBJgJUwGYCacGxAQcAFgGxARYBpgJmAlYBhYAmAkWAO8HpwaYCe8HpwbvB1IB5QJLBpkJ5QKZCV8GSwbkAr8ISwa/CJkJmQm/CBUAmQkVAIoFXwaZCYoFXwaKBRsAqQLGB5oJqQKaCfYHxgeoAvIHxgfyB5oJmgnyBx4AmgkeAGMG9geaCWMG9gdjBiUAtAL6BpsJtAKbCR8HrwL7BpsJrwKbCfoGtQLACJsJtQKbCfsGGACQBZsJGACbCcAIEwAfB5sJEwCbCZAFigGQA5wJigGcCY8DjwElB5wJjwGcCZADIwBhBpwJIwCcCSUHEgDuB5wJEgCcCWEGjQGPA5wJjQGcCe4HjgFcBp0JjgGdCRwFXAYXAPQHXAb0B50JnQn0Bw8AnQkPAIQFHAWdCYQFHAWEBYwBWAFdBp4JWAGeCRcFXQYNAEMDXQZDA54JnglDAyIAngkiAPUHFwWeCfUHFwX1B3IBUgHvB58JUgGfCd8FFgBFA58JFgCfCe8HEQDfBZ8JEQCfCUUDcgH1B6AJcgGgCXcH9QciAJIF9QeSBaAJoAmSBR0AoAkdAEIDdwegCUIDdwdCA3EBswKoBKEJswKhCcAEqASyAlkGqARZBqEJoQlZBgoAoQkKAPgHwAShCfgHwAT4BxAASwHeBaIJSwGiCREFUgHfBaIJUgGiCd4FEQAhB6IJEQCiCd8FCwCGBaIJCwCiCSEHSgERBaIJSgGiCYYFVwEBBKMJVwGjCUwEBwCLBaMJBwCjCQEEDADwB6MJDACjCYsFWAFNBKMJWAGjCfAHUQFMBKMJUQGjCU0ESgGGBaQJSgGkCUoEhgULAMUIhgXFCKQJpAnFCAYApAkGAPEHSgSkCfEHSgTxB0kB7AJ3CaUJ7AKlCSAHdwmJAQQEdwkEBKUJpQkEBCsApQkrAMYIIAelCcYIIAfGCAUAdQGFBaYJdQGmCVYEhQUIAMMEhQXDBKYJpgnDBA4ApgkOAP8DVgSmCf8DVgT/A3YBcwH3B6cJcwGnCRAJ9wcqAI0F9weNBacJpwmNBQgApwkIAIUFEAmnCYUFEAmFBXUBSQHxB6gJSQGoCWQE8QcGAJMF8QeTBagJqAmTBQcAqAkHAAEEZASoCQEEZAQBBFcB0gJwCakJ0gKpCQIEcAnTAloGcAlaBqkJqQlaBgQAqQkEAEcDAgSpCUcDAgRHAy0AsQJlCaoJsQKqCcIEZQmwAsIIZQnCCKoJqgnCCCwAqgksALAGwgSqCbAGwgSwBgMAsgLdA6sJsgKrCVkG3QOxAsIE3QPCBKsJqwnCBAMAqwkDACMHWQarCSMHWQYjBwoA5AJMBqwJ5AKsCb8ITAbsAiAHTAYgB6wJrAkgBwUArAkFAMsEvwisCcsEvwjLBBUAFQOABa0JFQOtCSsHgAUHA/oHgAX6B60JrQn6BzEArQkxAPsHKwetCfsHKwf7BzAAkwEABK4JkwGuCRgJAAQCAI8FAASPBa4JrgmPBSsArgkrAAQEGAmuCQQEGAkEBIkBVgGOBa8JVgGvCQYJjgUAACoHjgUqB68JrwkqBykArwkpAMQIBgmvCcQIBgnECFUBiwHBBLAJiwGwCV8EwQQJAJQFwQSUBbAJsAmUBQIAsAkCAAAEXwSwCQAEXwQABJMBVgHeA7EJVgGxCY4F3gOzAsAE3gPABLEJsQnABBAAsQkQAMwEjgWxCcwEjgXMBAAAdAFeBrIJdAGyCQ8JXgYBAAcEXgYHBLIJsgkHBCoAsgkqAPcHDwmyCfcHDwn3B3MBcQFCA7MJcQGzCXgHQgMdAGUGQgNlBrMJswllBgEAswkBAF4GeAezCV4GeAdeBnQBQABmBrQJQAC0Cc0EZgY/AJUFZgaVBbQJtAmVBTQAtAk0AM4EzQS0Cc4EzQTOBDMAIAN+BbUJIAO1Cb0IHwO8CLUJHwO1CX4FNQC9CLUJNQC1CbwIQAOvCLYJQAO2CUgDNQO+CLYJNQO2Ca8IMgBIA7YJMgC2Cb4IFAO7CLcJFAO3CfYDQADNBLcJQAC3CbsIMwAIBLcJMwC3Cc0EMgC+CLcJMgC3CQgENQP2A7cJNQO3Cb4INACWBbgJNAC4CZcFlgU1AGcGlgVnBrgJuAlnBjkAuAk5AJgFlwW4CZgFlwWYBTgAQANIA7kJQAO5Ca4ISAMyAAkESAMJBLkJuQkJBDYAuQk2AEkDrgi5CUkDrghJAz8DMgAIBLoJMgC6CQkECAQzAM8ECATPBLoJugnPBDcAugk3AAoECQS6CQoECQQKBDYAMwDOBLsJMwC7Cc8EzgQ0AJcFzgSXBbsJuwmXBTgAuwk4ANAEzwS7CdAEzwTQBDcANwDQBLwJNwC8CdEE0AQ4AJkF0ASZBbwJvAmZBTwAvAk8ANIE0QS8CdIE0QTSBDsAOACYBb0JOAC9CZkFmAU5AGgGmAVoBr0JvQloBj0AvQk9AJoFmQW9CZoFmQWaBTwAEwNWBr4JEwO+CSwHEgPsB74JEgO+CVYGPgAsB74JPgC+CewHPwNJA78JPwO/CX8JSQM2AAsESQMLBL8JvwkLBDoAvwk6AEoDfwm/CUoDfwlKAz4DNgAKBMAJNgDACQsECgQ3ANEECgTRBMAJwAnRBDsAwAk7AAwECwTACQwECwQMBDoALQP3A8EJLQPBCdME9wMnA5sF9wObBcEJwQmbBT8AwQk/AGYG0wTBCWYG0wRmBkAAJwO2CMIJJwPCCZsFIQOFCcIJIQPCCbYIPwCbBcIJPwDCCYUJFAOBCcMJFAPDCbsILQPTBMMJLQPDCYEJQAC7CMMJQADDCdMEEQMtB8QJEQPECXsFLQdNAEsDLQdLA8QJxAlLA0IAxAlCANQEewXECdQEewXUBCwDNAMNBMUJNAPFCboEDQRJAPwHDQT8B8UJxQn8B0gAxQlIAEwDugTFCUwDugRMAz0DLAPUBMYJLAPGCfgD1ARCAE0D1ARNA8YJxglNA0MAxglDAJwF+APGCZwF+AOcBSYDKwPVBMcJKwPHCbsE1QRKAMcI1QTHCMcJxwnHCEkAxwlJAA0EuwTHCQ0EuwQNBDQDEAMuB8gJEAPICeoHLgdFANYELgfWBMgJyAnWBEQAyAlEAGoG6gfICWoG6gdqBh0DBgP9B8kJBgPJCfkD/QdOAA4E/QcOBMkJyQkOBEsAyQlLAJ0F+QPJCZ0F+QOdBSUDBQP+B8oJBQPKCRwH/gdGAJ4F/geeBcoJygmeBUUAyglFAC4HHAfKCS4HHAcuBxADJQOdBcsJJQPLCYIJnQVLAA8EnQUPBMsJywkPBEwAywlMAGsGggnLCWsGgglrBhwDAgPICMwJAgPMCYQJyAhHAGwGyAhsBswJzAlsBkYAzAlGAP4HhAnMCf4HhAn+BwUDHANrBs0JHAPNCbcIawZMANcEawbXBM0JzQnXBE0AzQlNAC0HtwjNCS0HtwgtBxEDPQNMA84JPQPOCfQDTANIAC8HTAMvB84JzgkvB0cAzglHAMgI9APOCcgI9APICAIDJgOcBc8JJgPPCXoFnAVDAMkInAXJCM8JzwnJCEEAzwlBABAEegXPCRAEegUQBDMDTQCfBdAJTQDQCUsDnwVbAP8HnwX/B9AJ0An/B1AA0AlQAE4DSwPQCU4DSwNOA0IASQDKCNEJSQDRCfwHyghXAG0GyghtBtEJ0QltBlYA0QlWAAAI/AfRCQAI/AcACEgAQgBOA9IJQgDSCU0DTgNQAAEITgMBCNIJ0gkBCFEA0glRABEETQPSCREETQMRBEMASgBPA9MJSgDTCccITwNYADAHTwMwB9MJ0wkwB1cA0wlXAMoIxwjTCcoIxwjKCEkARQCgBdQJRQDUCdYEoAVTAFADoAVQA9QJ1AlQA1IA1AlSANgE1gTUCdgE1gTYBEQATgBuBtUJTgDVCQ4EbgZcAMsIbgbLCNUJ1QnLCFkA1QlZABIEDgTVCRIEDgQSBEsARgBvBtYJRgDWCZ4FbwZUABMEbwYTBNYJ1gkTBFMA1glTAKAFngXWCaAFngWgBUUASwASBNcJSwDXCQ8EEgRZAMwIEgTMCNcJ1wnMCFoA1wlaANkEDwTXCdkEDwTZBEwARwAxB9gJRwDYCWwGMQdVANoEMQfaBNgJ2AnaBFQA2AlUAG8GbAbYCW8GbAZvBkYATADZBNkJTADZCdcE2QRaAFED2QRRA9kJ2QlRA1sA2QlbAJ8F1wTZCZ8F1wSfBU0ASAAACNoJSADaCS8HAAhWAKEFAAihBdoJ2gmhBVUA2glVADEHLwfaCTEHLwcxB0cAQwARBNsJQwDbCckIEQRRADIHEQQyB9sJ2wkyB08A2wlPAM0IyQjbCc0IyQjNCEEAWwAUBNwJWwDcCf8HFARpAHAGFARwBtwJ3AlwBl4A3AleAAII/wfcCQII/wcCCFAAVwAzB90JVwDdCW0GMwdlANsEMwfbBN0J3QnbBGQA3QlkAHEGbQbdCXEGbQZxBlYAUAACCN4JUADeCQEIAgheAHIGAghyBt4J3glyBl8A3glfAM4IAQjeCc4IAQjOCFEAWAADCN8JWADfCTAHAwhmAKIFAwiiBd8J3wmiBWUA3wllADMHMAffCTMHMAczB1cAUwAVBOAJUwDgCVADFQRhAAQIFQQECOAJ4AkECGAA4AlgAFIDUAPgCVIDUANSA1IAXADcBOEJXADhCcsI3ARqADQH3AQ0B+EJ4Qk0B2cA4QlnAM8IywjhCc8IywjPCFkAVADdBOIJVADiCRME3QRiANAI3QTQCOIJ4gnQCGEA4glhABUEEwTiCRUEEwQVBFMAWQDPCOMJWQDjCcwIzwhnADUHzwg1B+MJ4wk1B2gA4wloAFMDzAjjCVMDzAhTA1oAVQCjBeQJVQDkCdoEowVjAFQDowVUA+QJ5AlUA2IA5AliAN0E2gTkCd0E2gTdBFQAWgBTA+UJWgDlCVEDUwNoAAUIUwMFCOUJ5QkFCGkA5QlpABQEUQPlCRQEUQMUBFsAVgBxBuYJVgDmCaEFcQZkABYEcQYWBOYJ5gkWBGMA5gljAKMFoQXmCaMFoQWjBVUAUQDOCOcJUQDnCTIHzghfAKQFzgikBecJ5wmkBV0A5wldADYHMgfnCTYHMgc2B08AaQDRCOgJaQDoCXAG0Qh3AN4E0QjeBOgJ6AneBGwA6AlsAHMGcAboCXMGcAZzBl4AZQClBekJZQDpCdsEpQVzAFUDpQVVA+kJ6QlVA3IA6QlyAN8E2wTpCd8E2wTfBGQAXgBzBuoJXgDqCXIGcwZsAOAEcwbgBOoJ6gngBG0A6gltADcHcgbqCTcHcgY3B18AZgB0BusJZgDrCaIFdAZ0ABcEdAYXBOsJ6wkXBHMA6wlzAKUFogXrCaUFogWlBWUAYQDSCOwJYQDsCQQI0ghvAHUG0gh1BuwJ7Al1Bm4A7AluAAYIBAjsCQYIBAgGCGAAagBWA+0JagDtCTQHVgN4AKYFVgOmBe0J7QmmBXUA7Ql1ADgHNAftCTgHNAc4B2cAYgBXA+4JYgDuCdAIVwNwADkHVwM5B+4J7gk5B28A7glvANII0AjuCdII0AjSCGEAZwA4B+8JZwDvCTUHOAd1AKcFOAenBe8J7wmnBXYA7wl2AAcINQfvCQcINQcHCGgAYwAYBPAJYwDwCVQDGARxAAgIGAQICPAJ8AkICHAA8AlwAFcDVAPwCVcDVANXA2IAaAAHCPEJaADxCQUIBwh2AHYGBwh2BvEJ8Ql2BncA8Ql3ANEIBQjxCdEIBQjRCGkAZADfBPIJZADyCRYE3wRyANMI3wTTCPIJ8gnTCHEA8glxABgEFgTyCRgEFgQYBGMAXwA3B/MJXwDzCaQFNwdtABkENwcZBPMJ8wkZBGsA8wlrAKgFpAXzCagFpAWoBV0AbQCpBfQJbQD0CRkEqQV7ANQIqQXUCPQJ9AnUCHkA9Al5ABoEGQT0CRoEGQQaBGsAdwA6B/UJdwD1Cd4EOgeFAFgDOgdYA/UJ9QlYA3oA9Ql6AOEE3gT1CeEE3gThBGwAcwAbBPYJcwD2CVUDGwSBAAkIGwQJCPYJ9gkJCIAA9gmAAFkDVQP2CVkDVQNZA3IAbADhBPcJbAD3CeAE4QR6AFoD4QRaA/cJ9wlaA3sA9wl7AKkF4AT3CakF4ASpBW0AdADiBPgJdAD4CRcE4gSCANUI4gTVCPgJ+AnVCIEA+AmBABsEFwT4CRsEFwQbBHMAbwA7B/kJbwD5CXUGOwd9AOMEOwfjBPkJ+QnjBHwA+Ql8AHcGdQb5CXcGdQZ3Bm4AeAAKCPoJeAD6CaYFCgiGABwECggcBPoJ+gkcBIMA+gmDAKoFpgX6CaoFpgWqBXUAcAALCPsJcAD7CTkHCwh+AKsFCwirBfsJ+wmrBX0A+wl9ADsHOQf7CTsHOQc7B28AdQCqBfwJdQD8CacFqgWDAB0EqgUdBPwJ/AkdBIQA/AmEAHgGpwX8CXgGpwV4BnYAcQDWCP0JcQD9CQgI1gh/AHkG1gh5Bv0J/Ql5Bn4A/Ql+AAsICAj9CQsICAgLCHAAdgB4Bv4JdgD+CXYGeAaEAOQEeAbkBP4J/gnkBIUA/gmFADoHdgb+CToHdgY6B3cAcgBZA/8JcgD/CdMIWQOAADwHWQM8B/8J/wk8B38A/wl/ANYI0wj/CdYI0wjWCHEAgAAMCAAKgAAACjwHDAiOAKwFDAisBQAKAAqsBY0AAAqNAD0HPAcACj0HPAc9B38AewAeBAEKewABCtQIHgSJAD4HHgQ+BwEKAQo+B4cAAQqHANcI1AgBCtcI1AjXCHkAhQCtBQIKhQACClgDrQWTAA0IrQUNCAIKAgoNCIgAAgqIAFsDWAMCClsDWANbA3oAgQDYCAMKgQADCgkI2AiPAHoG2Ah6BgMKAwp6Bo4AAwqOAAwICQgDCgwICQgMCIAAegBbAwQKegAECloDWwOIAA4IWwMOCAQKBAoOCIkABAqJAB4EWgMECh4EWgMeBHsAggBcAwUKggAFCtUIXAOQAD8HXAM/BwUKBQo/B48ABQqPANgI1QgFCtgI1QjYCIEAfQCuBQYKfQAGCuMErgWLAF0DrgVdAwYKBgpdA4oABgqKAOUE4wQGCuUE4wTlBHwAhgB7BgcKhgAHChwEewaUANkIewbZCAcKBwrZCJEABwqRAB8EHAQHCh8EHAQfBIMAfgB8BggKfgAICqsFfAaMACAEfAYgBAgKCAogBIsACAqLAK4FqwUICq4FqwWuBX0AgwAfBAkKgwAJCh0EHwSRANoIHwTaCAkKCQraCJIACQqSAOYEHQQJCuYEHQTmBIQAfwA9BwoKfwAKCnkGPQeNAOcEPQfnBAoKCgrnBIwACgqMAHwGeQYKCnwGeQZ8Bn4AhADmBAsKhAALCuQE5gSSAF4D5gReAwsKCwpeA5MACwqTAK0F5AQLCq0F5AStBYUA/ADbCAwK/AAMCq8F2wihANwI2wjcCAwKDArcCKIADAqiAF8DrwUMCl8DrwVfA/sAjgB9Bg0KjgANCqwFfQadAOgEfQboBA0KDQroBJwADQqcALAFrAUNCrAFrAWwBY0A/gBBBw4K/gAOCkAHQQeXALEFQQexBQ4KDgqxBZUADgqVALIFQAcOCrIFQAeyBf0A+wBfAw8K+wAPCrMFXwOiAH4GXwN+Bg8KDwp+BpYADwqWAH8GswUPCn8GswV/Bv8AjwBCBxAKjwAQCnoGQgeeALQFQge0BRAKEAq0BZ0AEAqdAH0GegYQCn0GegZ9Bo4A/wB/BhEK/wARCg8IfwaWAIAGfwaABhEKEQqABpcAEQqXAEEHDwgRCkEHDwhBB/4AkAAQCBIKkAASCj8HEAifAIEGEAiBBhIKEgqBBp4AEgqeAEIHPwcSCkIHPwdCB48AiwAhBBMKiwATCl0DIQSaAN0IIQTdCBMKEwrdCJkAEwqZAGADXQMTCmADXQNgA4oAjADpBBQKjAAUCiAE6QSbAGED6QRhAxQKFAphA5oAFAqaACEEIAQUCiEEIAQhBIsAjQCwBRUKjQAVCucEsAWcACIEsAUiBBUKFQoiBJsAFQqbAOkE5wQVCukE5wTpBIwAoQDeCBYKoQAWCtwI3givAEMH3ghDBxYKFgpDB7AAFgqwAGID3AgWCmID3AhiA6IAAgHqBBcKAgEXCiME6gSsACQE6gQkBBcKFwokBKsAFwqrACUEIwQXCiUEIwQlBAEBlwBEBxgKlwAYCrEFRAemAOsERAfrBBgKGArrBKQAGAqkALUFsQUYCrUFsQW1BZUAogBiAxkKogAZCn4GYgOwALYFYgO2BRkKGQq2BaUAGQqlAIIGfgYZCoIGfgaCBpYAAwG3BRoKAwEaCuwEtwWtAO0EtwXtBBoKGgrtBKwAGgqsAOoE7AQaCuoE7ATqBAIBlgCCBhsKlgAbCoAGggalALgFgga4BRsKGwq4BaYAGwqmAEQHgAYbCkQHgAZEB5cABAGDBhwKBAEcCrkFgwauALoFgwa6BRwKHAq6Ba0AHAqtALcFuQUcCrcFuQW3BQMBBgHfCB0KBgEdCkUH3wipABEI3wgRCB0KHQoRCKgAHQqoABIIRQcdChIIRQcSCAUBCAFjAx4KCAEeChMIYwOqAOAIYwPgCB4KHgrgCKkAHgqpAN8IEwgeCt8IEwjfCAYBAQElBB8KAQEfCiYEJQSrAGQDJQRkAx8KHwpkA6oAHwqqAGMDJgQfCmMDJgRjAwgBMwMQBCAKMwMgCnkFEARBAOEIEAThCCAKIArhCLIAIAqyACcEeQUgCicEeQUnBDID1gAVCCEK1gAhChQIFQjXAGUDFQhlAyEKIQplA8AAIQrAAGYDFAghCmYDFAhmA8YAawAaBCIKawAiCigEGgR5AOIIGgTiCCIKIgriCNYAIgrWAEcHKAQiCkcHKARHB9UA1gAUCCMK1gAjCkcHFAjGABYIFAgWCCMKIwoWCMwAIwrMAIQGRwcjCoQGRweEBtUAXQCoBSQKXQAkCrsFqAVrACgEqAUoBCQKJAooBNUAJArVALwFuwUkCrwFuwW8BbMADAFIByUKDAElCuMISAenABcISAcXCCUKJQoXCKAAJQqgABgI4wglChgI4wgYCAcB1QCEBiYK1QAmCrwFhAbMAIUGhAaFBiYKJgqFBtIAJgrSAL0FvAUmCr0FvAW9BbMABwEYCCcKBwEnCuQIGAigABkIGAgZCCcKJwoZCLUAJwq1AEkH5AgnCkkH5AhJBwoBPAC+BSgKPAAoCtIEvgW5AGcDvgVnAygKKApnA7gAKAq4AO4E0gQoCu4E0gTuBDsACwEaCCkKCwEpCr8FGgiYABsIGggbCCkKKQobCKcAKQqnAEgHvwUpCkgHvwVIBwwBTwA2ByoKTwAqCkoHNgddALsFNge7BSoKKgq7BbMAKgqzAMAFSgcqCsAFSgfABbQAxwBLBysKxwArCuUISwe9AMEFSwfBBSsKKwrBBbsAKwq7AMIF5QgrCsIF5QjCBckAuQApBCwKuQAsCmcDKQS/ABwIKQQcCCwKLAocCL4ALAq+AGgDZwMsCmgDZwNoA7gAswC9BS0KswAtCsAFvQXSAIYGvQWGBi0KLQqGBj0ALQo9AIcGwAUtCocGwAWHBrQAyQDCBS4KyQAuCioEwgW7AOYIwgXmCC4KLgrmCLcALgq3AOcIKgQuCucIKgTnCM0AwwArBC8KwwAvCsMFKwTBAEwHKwRMBy8KLwpMB70ALwq9AEsHwwUvCksHwwVLB8cAzwDoCDAKzwAwCogG6AjHAOUI6AjlCDAKMArlCMkAMArJAIkGiAYwCokGiAaJBrwAvACJBjEKvAAxCh0IiQbJACoEiQYqBDEKMQoqBM0AMQrNAB4IHQgxCh4IHQgeCLYA0wDEBTIK0wAyCukIxAXDAMMFxAXDBTIKMgrDBccAMgrHAOgI6QgyCugI6QjoCM8AvwDqCDMKvwAzChwI6gjFAIoG6giKBjMKMwqKBsQAMwrEAB8IHAgzCh8IHAgfCL4AQQDNCDQKQQA0CuEIzQhPAEoHzQhKBzQKNApKB7QANAq0AO8E4Qg0Cu8E4QjvBLIAzgAhCDUKzgA1CiAIIQjTAOkIIQjpCDUKNQrpCM8ANQrPAOsIIAg1CusIIAjrCNQAwgCLBjYKwgA2CvAEiwa8AB0IiwYdCDYKNgodCLYANgq2ACII8AQ2CiII8AQiCMgA1ADrCDcK1AA3CvEE6wjPAIgG6wiIBjcKNwqIBrwANwq8AIsG8QQ3CosG8QSLBsIAxQBNBzgKxQA4CooGTQfLAPIETQfyBDgKOAryBMoAOArKAIwGigY4CowGigaMBsQAPQBpBjkKPQA5CocGaQY+AEYHaQZGBzkKOQpGB7IAOQqyAO8EhwY5Cu8EhwbvBLQAMQMtBDoKMQM6ChcHLQTCAPAELQTwBDoKOgrwBMgAOgrIAE4HFwc6Ck4HFwdOBw8DPANpAzsKPAM7CncFaQPUAPEEaQPxBDsKOwrxBMIAOwrCAC0EdwU7Ci0EdwUtBDEDDgEuBDwKDgE8Ck8HLgTRAGoDLgRqAzwKPApqA9AAPArQAGsDTwc8CmsDTwdrAw0BPACaBT0KPAA9Cr4FmgU9AIYGmgWGBj0KPQqGBtIAPQrSAC8EvgU9Ci8EvgUvBLkAvwApBD4KvwA+CuwIKQS5AC8EKQQvBD4KPgovBNIAPgrSAIUG7Ag+CoUG7AiFBswAxQDqCD8KxQA/ClAH6gi/AOwI6gjsCD8KPwrsCMwAPwrMABYIUAc/ChYIUAcWCMYAxQBQB0AKxQBACk0HUAfGAGYDUAdmA0AKQApmA8AAQArAAGwDTQdACmwDTQdsA8sADgEjCEEKDgFBCi4EIwgPAfMEIwjzBEEKQQrzBLoAQQq6APQELgRBCvQELgT0BNEAeQDXCEIKeQBCCuII1wiHAFEH1whRB0IKQgpRB9cAQgrXABUI4ghCChUI4ggVCNYACQFtA0MKCQFDCjAEbQPYAPUEbQP1BEMKQwr1BLoAQwq6APMEMARDCvMEMATzBA8B/QCyBUQK/QBEClIHsgWVAMUFsgXFBUQKRArFBdgARArYAG0DUgdECm0DUgdtAwkBOgAMBEUKOgBFCiwEDAQ7AO4EDATuBEUKRQruBLgARQq4AG4DLARFCm4DLARuA84AuABoA0YKuABGCm4DaAO+ACQIaAMkCEYKRgokCNMARgrTACEIbgNGCiEIbgMhCM4AwwDEBUcKwwBHCsYFxAXTACQIxAUkCEcKRwokCL4ARwq+AB8IxgVHCh8IxgUfCMQAwQArBEgKwQBICjEEKwTDAMYFKwTGBUgKSArGBcQASArEAIwGMQRICowGMQSMBsoACwEyBEkKCwFJCscFMgTBADEEMgQxBEkKSQoxBMoASQrKAPYExwVJCvYExwX2BA0BEAGNBkoKEAFKCu0IjQb8AG8DjQZvA0oKSgpvA5IASgqSANoI7QhKCtoI7QjaCJEAAAFwA0sKAAFLCvcEcAMQAe0IcAPtCEsKSwrtCJEASwqRANkI9wRLCtkI9wTZCJQA2wDIBUwK2wBMCvgEyAXgAO4IyAXuCEwKTAruCN8ATArfAPkE+ARMCvkE+AT5BNoA3ACOBk0K3ABNCskFjgbhAHEDjgZxA00KTQpxA+AATQrgAMgFyQVNCsgFyQXIBdsA3QBTB04K3QBOCo8GUwfiADMEUwczBE4KTgozBOEATgrhAI4GjwZOCo4GjwaOBtwA3gAlCE8K3gBPClQHJQjjAPoEJQj6BE8KTwr6BOIATwriAFMHVAdPClMHVAdTB90A4AByA1AK4ABQCu4IcgPlAJAGcgOQBlAKUAqQBuQAUArkAO8I7ghQCu8I7gjvCN8A4QA0BFEK4QBRCnEDNATmAFUHNARVB1EKUQpVB+UAUQrlAHIDcQNRCnIDcQNyA+AA4gD7BFIK4gBSCjME+wTnACYI+wQmCFIKUgomCOYAUgrmADQEMwRSCjQEMwQ0BOEA4wDKBVMK4wBTCvoEygXoAPAIygXwCFMKUwrwCOcAUwrnAPsE+gRTCvsE+gT7BOIA5ACQBlQK5ABUCpEGkAblAFUHkAZVB1QKVApVB+YAVArmACcIkQZUCicIkQYnCOkA5gAmCFUK5gBVCicIJgjnAPAIJgjwCFUKVQrwCOgAVQroAHMDJwhVCnMDJwhzA+kA2wD4BFYK2wBWCigI+ATaAFYH+ARWB1YKVgpWB7UAVgq1ABkIKAhWChkIKAgZCKAA0AB0A1cK0ABXCikIdAPtAPwEdAP8BFcKVwr8BOoAVwrqACoIKQhXCioIKQgqCJgA0QA1BFgK0QBYCmoDNQTuAFcHNQRXB1gKWApXB+0AWArtAHQDagNYCnQDagN0A9AA2AB1A1kK2ABZCvUEdQPvAJIGdQOSBlkKWQqSBuwAWQrsAP0E9QRZCv0E9QT9BLoAugD9BFoKugBaCvQE/QTsAJMG/QSTBloKWgqTBu4AWgruADUE9ARaCjUE9AQ1BNEAmAAqCFsKmABbChsIKgjqAP4EKgj+BFsKWwr+BOsAWwrrAFgHGwhbClgHGwhYB6cAlQC1BVwKlQBcCsUFtQWkAP8EtQX/BFwKXAr/BO8AXArvAHUDxQVcCnUDxQV1A9gAoAAXCF0KoABdCigIFwinAFgHFwhYB10KXQpYB+sAXQrrAMsFKAhdCssFKAjLBdsA7gArCF4K7gBeClcHKwj5AHYDKwh2A14KXgp2A/gAXgr4AFkHVwdeClkHVwdZB+0A7ACUBl8K7ABfCpMGlAb3APEIlAbxCF8KXwrxCPkAXwr5ACsIkwZfCisIkwYrCO4ArwBaB2AKrwBgCkMHWgfzAMwFWgfMBWAKYArMBfQAYAr0ACwIQwdgCiwIQwcsCLAA7wDyCGEK7wBhCpIG8gj6APMI8gjzCGEKYQrzCPcAYQr3AJQGkgZhCpQGkgaUBuwAsAAsCGIKsABiCrYFLAj0ADYELAg2BGIKYgo2BPEAYgrxAM0FtgViCs0FtgXNBaUA7QBZB2MK7QBjCvwEWQf4AFsHWQdbB2MKYwpbB/UAYwr1AAAF/ARjCgAF/AQABeoApAABBWQKpABkCv8EAQXwAHcDAQV3A2QKZAp3A/oAZAr6APII/wRkCvII/wTyCO8ApgCVBmUKpgBlCusElQbyAHgDlQZ4A2UKZQp4A/AAZQrwAAEF6wRlCgEF6wQBBaQApQDNBWYKpQBmCrgFzQXxADcEzQU3BGYKZgo3BPIAZgryAJUGuAVmCpUGuAWVBqYA6gAABWcK6gBnCv4EAAX1AFwHAAVcB2cKZwpcB/YAZwr2AM4F/gRnCs4F/gTOBesA6wDOBWgK6wBoCssFzgX2AJYGzgWWBmgKaAqWBtwAaArcAMkFywVoCskFywXJBdsAkgBvA2kKkgBpCl4DbwP8AK8FbwOvBWkKaQqvBfsAaQr7ADgEXgNpCjgEXgM4BJMAiQD0CGoKiQBqCj4H9Aj+AEAH9AhAB2oKagpAB/0Aagr9AF0HPgdqCl0HPgddB4cAkwA4BGsKkwBrCg0IOAT7ALMFOASzBWsKawqzBf8Aawr/AC0IDQhrCi0IDQgtCIgAiAAtCGwKiABsCg4ILQj/AA8ILQgPCGwKbAoPCP4AbAr+APQIDghsCvQIDgj0CIkAnQDPBW0KnQBtCugEzwUCASMEzwUjBG0KbQojBAEBbQoBAQIF6ARtCgIF6AQCBZwAngCXBm4KngBuCrQFlwYDAewElwbsBG4KbgrsBAIBbgoCAc8FtAVuCs8FtAXPBZ0AnwBeB28KnwBvCoEGXgcEAbkFXge5BW8Kbwq5BQMBbwoDAZcGgQZvCpcGgQaXBp4AmgB5A3AKmgBwCt0IeQMGAUUHeQNFB3AKcApFBwUBcAoFAfUI3QhwCvUI3Qj1CJkAmwA5BHEKmwBxCmEDOQQIARMIOQQTCHEKcQoTCAYBcQoGAXkDYQNxCnkDYQN5A5oAnAACBXIKnAByCiIEAgUBASYEAgUmBHIKcgomBAgBcgoIATkEIgRyCjkEIgQ5BJsAvQBfB3MKvQBzCsEFXwcMAeMIXwfjCHMKcwrjCAcBcwoHAdAFwQVzCtAFwQXQBbsAuwDQBXQKuwB0CuYI0AUHAeQI0AXkCHQKdArkCAoBdAoKAfYI5gh0CvYI5gj2CLcAwQAyBHUKwQB1CkwHMgQLAb8FMgS/BXUKdQq/BQwBdQoMAV8HTAd1Cl8HTAdfB70AywDRBXYKywB2CvIE0QUOAU8H0QVPB3YKdgpPBw0BdgoNAfYE8gR2CvYE8gT2BMoAywBsA3cKywB3CtEFbAPAAHoDbAN6A3cKdwp6Aw8BdwoPASMI0QV3CiMI0QUjCA4B1wD3CHgK1wB4CmUD9wgJATAE9wgwBHgKeAowBA8BeAoPAXoDZQN4CnoDZQN6A8AAhwBdB3kKhwB5ClEHXQf9AFIHXQdSB3kKeQpSBwkBeQoJAfcIUQd5CvcIUQf3CNcAmAAaCHoKmAB6CikIGggLAccFGgjHBXoKegrHBQ0BegoNAWsDKQh6CmsDKQhrA9AA2QD4CHsK2QB7CjoE+AihANsI+AjbCHsKewrbCPwAewr8AI0GOgR7Co0GOgSNBhABowA8BHwKowB8CjsEPATZADoEPAQ6BHwKfAo6BBABfAoQAXADOwR8CnADOwRwAwAB8AB7A30K8AB9CncDewMYAXwDewN8A30KfQp8AxkBfQoZAQMFdwN9CgMFdwMDBfoA9wD5CH4K9wB+CvEI+QgRAT0E+Qg9BH4Kfgo9BBoBfgoaAT4E8Qh+Cj4E8Qg+BPkA8QA/BH8K8QB/CjcEPwQXAS4IPwQuCH8KfwouCBYBfwoWAQQFNwR/CgQFNwQEBfIA9QBgB4AK9QCAClwHYAcTAQUFYAcFBYAKgAoFBRIBgAoSAS8IXAeACi8IXAcvCPYA9gAvCIEK9gCBCpYGLwgSAWEHLwhhB4EKgQphB90AgQrdAI8GlgaBCo8GlgaPBtwA+QA+BIIK+QCCCnYDPgQaAQYFPgQGBYIKggoGBRsBggobAX0DdgOCCn0DdgN9A/gA8wDSBYMK8wCDCswF0gUVAZgG0gWYBoMKgwqYBhQBgwoUAZkGzAWDCpkGzAWZBvQA+gADBYQK+gCECvMIAwUZAUAEAwVABIQKhApABBEBhAoRAfkI8wiECvkI8wj5CPcA+AB9A4UK+ACFClsHfQMbAdMFfQPTBYUKhQrTBRMBhQoTAWAHWweFCmAHWwdgB/UA8gAEBYYK8gCGCngDBAUWATAIBAUwCIYKhgowCBgBhgoYAXsDeAOGCnsDeAN7A/AA9ACZBocK9ACHCjYEmQYUAZoGmQaaBocKhwqaBhcBhwoXAT8ENgSHCj8ENgQ/BPEAFQHSBYgKFQGICmIH0gXzANQF0gXUBYgKiArUBR0BiAodAWMHYgeICmMHYgdjBx4B8wBaB4kK8wCJCtQFWgevAGQHWgdkB4kKiQpkBxwBiQocAZsG1AWJCpsG1AWbBh0BrwDeCIoKrwCKCmQH3gihAPgI3gj4CIoKigr4CNkAigrZAEEEZAeKCkEEZAdBBBwBowBCBIsKowCLCjwEQgSxAPoIQgT6CIsKiwr6CBwBiwocAUEEPASLCkEEPARBBNkArQDVBYwKrQCMCu0E1QUkAdYF1QXWBYwKjArWBSMBjAojAQcF7QSMCgcF7QQHBawAqQD7CI0KqQCNChEI+wggAfwI+wj8CI0KjQr8CB8BjQofATEIEQiNCjEIEQgxCKgArAAHBY4KrACOCiQEBwUjAQgFBwUIBY4KjgoIBSIBjgoiAUMEJASOCkMEJARDBKsAqwBDBI8KqwCPCmQDQwQiAUQEQwREBI8KjwpEBCEBjwohAX4DZAOPCn4DZAN+A6oArgCcBpAKrgCQCroFnAYlAZ0GnAadBpAKkAqdBiQBkAokAdUFugWQCtUFugXVBa0AqgB+A5EKqgCRCuAIfgMhAX8DfgN/A5EKkQp/AyABkQogAfsI4AiRCvsI4Aj7CKkAIQFFBJIKIQGSCn8DRQQoAf0IRQT9CJIKkgr9CCcBkgonAYADfwOSCoADfwOAAyABJAGeBpMKJAGTCtYFngYrAQkFngYJBZMKkwoJBSoBkwoqAdcF1gWTCtcF1gXXBSMBIAGAA5QKIAGUCvwIgAMnATIIgAMyCJQKlAoyCCYBlAomAf4I/AiUCv4I/Aj+CB8BIwHXBZUKIwGVCggF1wUqAUYE1wVGBJUKlQpGBCkBlQopAQoFCAWVCgoFCAUKBSIBIgEKBZYKIgGWCkQECgUpAYEDCgWBA5YKlgqBAygBlgooAUUERASWCkUERARFBCEBJQFlB5cKJQGXCp0GZQcsAdgFZQfYBZcKlwrYBSsBlworAZ4GnQaXCp4GnQaeBiQBsQD/CJgKsQCYCvoI/wg0AWYH/whmB5gKmApmBx0BmAodAZsG+giYCpsG+gibBhwBNAGfBpkKNAGZCmYHnwY1ATMInwYzCJkKmQozCB4BmQoeAWMHZgeZCmMHZgdjBx0BnAFnB5oKnAGaCgsFZwc9AaAGZwegBpoKmgqgBjwBmgo8AaEGCwWaCqEGCwWhBpsBngGCA5sKngGbCqIGggM4AQAJggMACZsKmwoACTcBmwo3AQEJogabCgEJogYBCZ0BnwFHBJwKnwGcCmgHRwQ5AYMDRwSDA5wKnAqDAzgBnAo4AYIDaAecCoIDaAeCA54BoQEMBZ0KoQGdCjQIDAU6AUgEDAVIBJ0KnQpIBDkBnQo5AUcENAidCkcENAhHBJ8BogHZBZ4KogGeCoQD2QU7AQ0F2QUNBZ4KngoNBToBngo6AQwFhAOeCgwFhAMMBaEBoAE1CJ8KoAGfCgIJNQg+ATYINQg2CJ8Knwo2CDYBnwo2ATcIAgmfCjcIAgk3CKMBmwGhBqAKmwGgCg4FoQY8AdoFoQbaBaAKoAraBTsBoAo7AdkFDgWgCtkFDgXZBaIBPgE4CKEKPgGhCjYIOAhAAQMJOAgDCaEKoQoDCT8BoQo/ATkINgihCjkINgg5CDYBQgEPBaIKQgGiCkkEDwVKAUoEDwVKBKIKogpKBEkBogpJAUsESQSiCksESQRLBEEBQwHbBaMKQwGjChAF2wVLAREF2wURBaMKowoRBUoBowpKAQ8FEAWjCg8FEAUPBUIBRAGjBqQKRAGkCtwFowZMAd0FowbdBaQKpArdBUsBpApLAdsF3AWkCtsF3AXbBUMBRQFpB6UKRQGlCqQGaQdNAaUGaQelBqUKpQqlBkwBpQpMAaMGpAalCqMGpAajBkQBRgE6CKYKRgGmCmoHOghOAWsHOghrB6YKpgprB00BpgpNAWkHagemCmkHagdpB0UBRwEECacKRwGnCjsIBAlPATwIBAk8CKcKpwo8CE4BpwpOAToIOwinCjoIOwg6CEYBUAGGA6gKUAGoCoUDhgNXAUwEhgNMBKgKqApMBFEBqApRAYcDhQOoCocDhQOHA0gBTAGmBqkKTAGpCt0FpgZTAacGpganBqkKqQqnBlIBqQpSAd4F3QWpCt4F3QXeBUsBTQFsB6oKTQGqCqUGbAdUAW0HbAdtB6oKqgptB1MBqgpTAaYGpQaqCqYGpQamBkwBTgE9CKsKTgGrCmsHPQhVAT4IPQg+CKsKqwo+CFQBqwpUAWwHawerCmwHawdsB00BTwEFCawKTwGsCjwIBQlWAQYJBQkGCawKrAoGCVUBrApVAT0IPAisCj0IPAg9CE4BDADDCK0KDACtCvAHDQBdBq0KDQCtCsMIWAHwB60KWAGtCl0GpQFuB64KpQGuCuAFbgdZAW8HbgdvB64KrgpvB1wBrgpcAYgD4AWuCogD4AWIA6QBpwFOBK8KpwGvCnAHTgRdAU8ETgRPBK8KrwpPBF4BrwpeARIFcAevChIFcAcSBaYBpAGIA7AKpAGwCuEFiANcAQcJiAMHCbAKsAoHCVsBsApbAQgJ4QWwCggJ4QUICagBqAEICbEKqAGxCj8ICAlbAQkJCAkJCbEKsQoJCV0BsQpdAU4EPwixCk4EPwhOBKcBqQFACLIKqQGyCqgGQAhaAXEHQAhxB7IKsgpxB1kBsgpZAW4HqAayCm4HqAZuB6UBWgFBCLMKWgGzCnEHQQhgAeIFQQjiBbMKswriBV8BswpfAXIHcQezCnIHcQdyB1kBWQFyB7QKWQG0Cm8HcgdfAeMFcgfjBbQKtArjBWIBtApiAYkDbwe0CokDbweJA1wBXQFQBLUKXQG1Ck8EUARjAQoJUAQKCbUKtQoKCWQBtQpkARMFTwS1ChMFTwQTBV4BXAGJA7YKXAG2CgcJiQNiAXMHiQNzB7YKtgpzB2EBtgphAQsJBwm2CgsJBwkLCVsBWwELCbcKWwG3CgkJCwlhAXQHCwl0B7cKtwp0B2MBtwpjAVAECQm3ClAECQlQBF0BZgEUBbgKZgG4ClEEFAVsAQwJFAUMCbgKuAoMCWsBuAprAVIEUQS4ClIEUQRSBGUBZQFSBLkKZQG5ClMEUgRrAQ0JUgQNCbkKuQoNCW4BuQpuAakGUwS5CqkGUwSpBmgBaQF2B7oKaQG6CnUHdgdvAeQFdgfkBboKugrkBXABugpwAUIIdQe6CkIIdQdCCGoBaAGpBrsKaAG7CuUFqQZuAVQEqQZUBLsKuwpUBG0BuwptAeYF5QW7CuYF5QXmBWcBZwHmBbwKZwG8CucF5gVtAVUE5gVVBLwKvApVBG8BvApvAXYH5wW8CnYH5wV2B2kBbAGKA70KbAG9CgwJigNyAXcHigN3B70KvQp3B3EBvQpxAQ4JDAm9Cg4JDAkOCWsBawEOCb4KawG+Cg0JDglxAXgHDgl4B74Kvgp4B3QBvgp0ARUFDQm+ChUFDQkVBW4BbwHoBb8KbwG/CuQF6AV1AVYE6AVWBL8KvwpWBHYBvwp2AaoG5AW/CqoG5AWqBnABbgEVBcAKbgHAClQEFQV0AQ8JFQUPCcAKwAoPCXMBwApzAVcEVATAClcEVARXBG0BbQFXBMEKbQHBClUEVwRzARAJVwQQCcEKwQoQCXUBwQp1AegFVQTBCugFVQToBW8BqQEWBcIKqQHCCkAIFgWjATcIFgU3CMIKwgo3CDYBwgo2AUMIQAjCCkMIQAhDCFoBNgE5CMMKNgHDCkMIOQg/AREJOQgRCcMKwwoRCWABwwpgAUEIQwjDCkEIQwhBCFoBSAGHA8QKSAHECosDhwNRAVgEhwNYBMQKxApYBGwBxApsARQFiwPEChQFiwMUBWYBUQFNBMUKUQHFClgETQRYARcFTQQXBcUKxQoXBXIBxQpyAYoDWATFCooDWASKA2wBeQETCcYKeQHGChIJEwl/AXkHEwl5B8YKxgp5B5EBxgqRAXoHEgnGCnoHEgl6B5ABlAFZBMcKlAHHCukFWQR7AVoEWQRaBMcKxwpaBHwBxwp8ARgF6QXHChgF6QUYBZUBlQEYBcgKlQHICqsGGAV8AYwDGAWMA8gKyAqMA3oByAp6AY0DqwbICo0DqwaNA5oBmgGNA8kKmgHJCnsHjQN6ARQJjQMUCckKyQoUCXkByQp5ARUJewfJChUJewcVCZYBmQFECMoKmQHKCuoFRAh4AUUIRAhFCMoKygpFCHsBygp7AVkE6gXKClkE6gVZBJQBeAFGCMsKeAHLCkUIRgh+AawGRgisBssKywqsBoEBywqBAVsERQjLClsERQhbBHsBfAEZBcwKfAHMCowDGQWCAUcIGQVHCMwKzApHCIABzAqAAY4DjAPMCo4DjAOOA3oBewFbBM0KewHNCloEWwSBARYJWwQWCc0KzQoWCYIBzQqCARkFWgTNChkFWgQZBXwBkAF6B84KkAHOCnwHegeRAesFegfrBc4KzgrrBX0Bzgp9AX0HfAfOCn0HfAd9B3cBegGOA88KegHPChQJjgOAAX4HjgN+B88Kzwp+B38Bzwp/ARMJFAnPChMJFAkTCXkBhAEbBdAKhAHQChoFGwWKAY8DGwWPA9AK0AqPA40B0AqNAX8HGgXQCn8HGgV/B4cBiAFICNEKiAHRCq0GSAiOARwFSAgcBdEK0QocBYwB0QqMAa4GrQbRCq4GrQauBoYBhwF/B9IKhwHSCoAHfweNAewFfwfsBdIK0grsBY4B0gqOAUgIgAfSCkgIgAdICIgBkgEXCdMKkgHTClwEFwmTARgJFwkYCdMK0woYCYkB0wqJAV0EXATTCl0EXARdBIMBhgGuBtQKhgHUCu0FrgaMAV4ErgZeBNQK1ApeBIsB1AqLAe4F7QXUCu4F7QXuBYUBhQHuBdUKhQHVCu8F7gWLAV8E7gVfBNUK1QpfBJMB1QqTARcJ7wXVChcJ7wUXCZIBlwGCB9YKlwHWCoEHggeWARUJggcVCdYK1goVCXkB1gp5ARIJgQfWChIJgQcSCZABkAF8B9cKkAHXCoEHfAd3AYMHfAeDB9cK1wqDB5gB1wqYAUkIgQfXCkkIgQdJCJcBMwHwBdgKMwHYCh0F8AWcAQsF8AULBdgK2AoLBZsB2AqbAR4FHQXYCh4FHQUeBTIBLgFKCNkKLgHZCoQHSgieAaIGSgiiBtkK2QqiBp0B2QqdAYUHhAfZCoUHhAeFBy0BLwEZCdoKLwHaCksIGQmfAWgHGQloB9oK2gpoB54B2gqeAUoISwjaCkoISwhKCC4BMAGRA9sKMAHbChoJkQOhATQIkQM0CNsK2wo0CJ8B2wqfARkJGgnbChkJGgkZCS8BMQFgBNwKMQHcCpIDYASiAYQDYASEA9wK3AqEA6EB3AqhAZEDkgPcCpEDkgORAzABMgEeBd0KMgHdCmEEHgWbAQ4FHgUOBd0K3QoOBaIB3QqiAWAEYQTdCmAEYQRgBDEBcAGqBt4KcAHeCq8GqgZ2AR8FqgYfBd4K3gofBY8B3gqPAZADrwbeCpADrwaQA4oBXgETBd8KXgHfCiAFEwVkAZMDEwWTA98K3wqTA34B3wp+AUYIIAXfCkYIIAVGCHgBpgESBeAKpgHgCpQDEgVeASAFEgUgBeAK4AogBXgB4Ap4AUQIlAPgCkQIlANECJkBagFCCOEKagHhCkwIQghwAa8GQgivBuEK4QqvBooB4QqKARsFTAjhChsFTAgbBYQBHQNqBuIKHQPiChsHagZEACEFagYhBeIK4gohBU4A4gpOAP0HGwfiCv0HGwf9BwYDRADYBOMKRADjCiEF2ARSAJUD2ASVA+MK4wqVA1wA4wpcAG4GIQXjCm4GIQVuBk4AUgBSA+QKUgDkCpUDUgNgAE0IUgNNCOQK5ApNCGoA5ApqANwElQPkCtwElQPcBFwAYAAGCOUKYADlCk0IBghuALEGBgixBuUK5QqxBngA5Qp4AFYDTQjlClYDTQhWA2oAbgB3BuYKbgDmCrEGdwZ8ACIFdwYiBeYK5goiBYYA5gqGAAoIsQbmCgoIsQYKCHgAfADlBOcKfADnCiIF5QSKAJYD5QSWA+cK5wqWA5QA5wqUAHsGIgXnCnsGIgV7BoYAAAH3BOgKAAHoChsJ9wSUAJYD9wSWA+gK6AqWA4oA6AqKAGADGwnoCmADGwlgA5kAmQD1COkKmQDpChsJ9QgFAWIE9QhiBOkK6QpiBKMA6QqjADsEGwnpCjsEGwk7BAABBQESCOoKBQHqCmIEEgioAE4IEghOCOoK6gpOCLEA6gqxAEIEYgTqCkIEYgRCBKMAqAAxCOsKqADrCk4IMQgfARwJMQgcCesK6wocCTQB6wo0Af8ITgjrCv8ITgj/CLEAHwH+COwKHwHsChwJ/ggmAU8I/ghPCOwK7ApPCDUB7Ao1AZ8GHAnsCp8GHAmfBjQBLQGFB+0KLQHtCoYHhQedAVAIhQdQCO0K7QpQCD4B7Qo+ATUIhgftCjUIhgc1CKABnQEBCe4KnQHuClAIAQk3AR0JAQkdCe4K7godCUAB7gpAATgIUAjuCjgIUAg4CD4BQQFLBO8KQQHvCmMESwRJAWQESwRkBO8K7wpkBFcB7wpXAYYDYwTvCoYDYwSGA1ABDgOHB/AKDgPwCusHhweqAVEIhwdRCPAK8ApRCKsB8AqrAVII6wfwClII6wdSCAQDugEjBfEKugHxCrIGIwWtASQFIwUkBfEK8QokBa4B8QquAfEFsgbxCvEFsgbxBbkBGgODBfIKGgPyCoMJrwGCBfIKrwHyCoMFGQODCfIKGQPyCoIFMANSBvMKMAPzCr8EOwOXA/MKOwPzClIGrAG/BPMKrAHzCpcDMAO/BPQKMAP0CrIIrAFlBPQKrAH0Cr8ErQEjBfQKrQH0CmUEugGBBfQKugH0CiMFDQOyCPQKDQP0CoEFrgHzBfUKrgH1CvIF8wWyAfQF8wX0BfUK9Qr0BbMB9QqzAbMG8gX1CrMG8gWzBq8BOwN4BfYKOwP2CpcDeAU6A5gDeAWYA/YK9gqYA7AB9gqwAWYElwP2CmYElwNmBKwBrAFmBPcKrAH3CmUEZgSwAWcEZgRnBPcK9wpnBLEB9wqxASUFZQT3CiUFZQQlBa0BrQElBfgKrQH4CiQFJQWxASYFJQUmBfgK+AomBbIB+AqyAfMFJAX4CvMFJAXzBa4BsQEnBfkKsQH5CiYFJwW1ASgFJwUoBfkK+QooBbYB+Qq2AfUFJgX5CvUFJgX1BbIBsgH1BfoKsgH6CvQF9QW2AfYF9QX2BfoK+gr2BbcB+gq3AbQG9AX6CrQG9AW0BrMBDAOIB/sKDAP7CrkIuAH+A/sKuAH7CogHCwO5CPsKCwP7Cv4DOgMVB/wKOgP8CpgDFQc5A5kDFQeZA/wK/AqZA7QB/Aq0AWgEmAP8CmgEmANoBLABsAFoBP0KsAH9CmcEaAS0AWkEaARpBP0K/QppBLUB/Qq1AScFZwT9CicFZwQnBbEBKgMpBf4KKgP+ClQGKQW6AbIGKQWyBv4K/gqyBrkB/gq5AfcFVAb+CvcFVAb3BSQDJAP3Bf8KJAP/CvoDuQFXBv8KuQH/CvcFGwP6A/8KGwP/ClcGKgN8BQALKgMACykFDQOBBQALDQMAC3wFugEpBQALugEAC4EFFwMZBwELFwMBC7YGGQcpAyoFGQcqBQELAQsqBbwBAQu8AR4JtgYBCx4JtgYeCcYBLwOwCAILLwMCC2oEsAg4A5oDsAiaAwILAguaA8IBAgvCAYkHagQCC4kHagSJB8MBKQMYBwMLKQMDCyoFGAcjA/gFGAf4BQMLAwv4Bb0BAwu9AR8JKgUDCx8JKgUfCbwBKwOzCAQLKwMEC9UEswgvA2oEswhqBAQLBAtqBMMBBAvDAZsD1QQEC5sD1QSbA0oACgN/BQULCgMFC4oHfwUWA7cGfwW3BgULBQu3Br4BBQu+AWsEigcFC2sEigdrBL8BCQO1CAYLCQMGC4sHtQgoAysFtQgrBQYLBgsrBcQBBgvEASAJiwcGCyAJiwcgCccBAwO6CAcLAwMHC1MIuggKA4oHugiKBwcLBwuKB78BBwu/ASwFUwgHCywFUwgsBcABKAPpBwgLKAMICysF6QciA/kF6Qf5BQgLCAv5BcUBCAvFASEJKwUICyEJKwUhCcQBAQP9AwkLAQMJCyIJ/QMDA1MI/QNTCAkLCQtTCMABCQvAAfoFIgkJC/oFIgn6BcEBIgO8BAoLIgMKC/kFvAQXA7YGvAS2BgoLCgu2BsYBCgvGAZwD+QUKC5wD+QWcA8UBOAPoBwsLOAMLC5oD6AcBAyIJ6AciCQsLCwsiCcEBCwvBAbgGmgMLC7gGmgO4BsIBIwO0CAwLIwMMC/gFtAguA2wEtAhsBAwLDAtsBLsBDAu7AVQI+AUMC1QI+AVUCL0BxgEeCQ0LxgENC20EHgm8ASMJHgkjCQ0LDQsjCckBDQvJAbkGbQQNC7kGbQS5BtMBwwGJBw4LwwEOC1UIiQfCAYwHiQeMBw4LDguMB88BDgvPAS0FVQgOCy0FVQgtBdABvAEfCQ8LvAEPCyMJHwm9AZ0DHwmdAw8LDwudA8oBDwvKAboGIwkPC7oGIwm6BskBSgCbAxALSgAQC08DmwPDAVUImwNVCBALEAtVCNABEAvQAVYITwMQC1YITwNWCFgAvwFrBBELvwERCy4FawS+AW4EawRuBBELEQtuBMsBEQvLAVcILgURC1cILgVXCMwBxwEgCRILxwESCy8FIAnEASQJIAkkCRILEgskCdEBEgvRAbsGLwUSC7sGLwW7BtQBwAEsBRMLwAETC/sFLAW/AS4FLAUuBRMLEwsuBcwBEwvMASUJ+wUTCyUJ+wUlCc0BxAEhCRQLxAEUCyQJIQnFAZ4DIQmeAxQLFAueA9IBFAvSAbwGJAkUC7wGJAm8BtEBwQH6BRULwQEVC70G+gXAAfsF+gX7BRULFQv7Bc0BFQvNAZ8DvQYVC58DvQafA84BxQGcAxYLxQEWC54DnAPGAW0EnANtBBYLFgttBNMBFgvTAY0HngMWC40HngONB9IBwgG4BhcLwgEXC4wHuAbBAb0GuAa9BhcLFwu9Bs4BFwvOAW8EjAcXC28EjAdvBM8BvQFUCBgLvQEYC50DVAi7AVgIVAhYCBgLGAtYCMgBGAvIAfwFnQMYC/wFnQP8BcoB0wG5BhkL0wEZC1kIuQbJAb4GuQa+BhkLGQu+BtYBGQvWAXAEWQgZC3AEWQhwBOAB0AEtBRoL0AEaC/0FLQXPATAFLQUwBRoLGgswBdwBGgvcASYJ/QUaCyYJ/QUmCd0ByQG6BhsLyQEbC74GugbKAY4HugaOBxsLGwuOB9cBGwvXAXEEvgYbC3EEvgZxBNYBWABWCBwLWAAcCwMIVgjQAf0FVgj9BRwLHAv9Bd0BHAvdAb8GAwgcC78GAwi/BmYAzAFXCB0LzAEdCycJVwjLAVoIVwhaCB0LHQtaCNgBHQvYAf4FJwkdC/4FJwn+BdkB1AG7Bh4L1AEeCygJuwbRAcAGuwbABh4LHgvABt4BHgveAXIEKAkeC3IEKAlyBOEBzQElCR8LzQEfC6ADJQnMAScJJQknCR8LHwsnCdkBHwvZAcEGoAMfC8EGoAPBBtoB0QG8BiAL0QEgC8AGvAbSAY8HvAaPByALIAuPB98BIAvfAXMEwAYgC3MEwAZzBN4BzgGfAyELzgEhC3QEnwPNAaADnwOgAyELIQugA9oBIQvaAZAHdAQhC5AHdASQB9sB0gGNByIL0gEiC48HjQfTAVkIjQdZCCILIgtZCOABIgvgATEFjwciCzEFjwcxBd8BzwFvBCMLzwEjCzAFbwTOAXQEbwR0BCMLIwt0BNsBIwvbAVsIMAUjC1sIMAVbCNwBygH8BSQLygEkC44H/AXIAf8F/AX/BSQLJAv/BdUBJAvVAaEDjgckC6EDjgehA9cB4AFwBCUL4AElCwAGcATWAXUEcAR1BCULJQt1BOMBJQvjAVwIAAYlC1wIAAZcCO0B3QEmCSYL3QEmC6IDJgncASkJJgkpCSYLJgspCekBJgvpAcIGogMmC8IGogPCBuoB1gFxBCcL1gEnC3UEcQTXATIFcQQyBScLJwsyBeQBJwvkAV0IdQQnC10IdQRdCOMBZgC/BigLZgAoC3QGvwbdAaIDvwaiAygLKAuiA+oBKAvqATMFdAYoCzMFdAYzBXQA2QH+BSkL2QEpC8MG/gXYAQEG/gUBBikLKQsBBuUBKQvlAaMDwwYpC6MDwwajA+YB4QFyBCoL4QEqC8QGcgTeAXYEcgR2BCoLKgt2BOsBKgvrAV4IxAYqC14IxAZeCO4B2gHBBisL2gErC5EHwQbZAcMGwQbDBisLKwvDBuYBKwvmAXcEkQcrC3cEkQd3BOcB3gFzBCwL3gEsC3YEcwTfATQFcwQ0BSwLLAs0BewBLAvsAV8IdgQsC18IdgRfCOsB2wGQBy0L2wEtC2AIkAfaAZEHkAeRBy0LLQuRB+cBLQvnATUFYAgtCzUFYAg1BegB3wExBS4L3wEuCzQFMQXgAQAGMQUABi4LLgsABu0BLgvtASoJNAUuCyoJNAUqCewB3AFbCC8L3AEvCykJWwjbAWAIWwhgCC8LLwtgCOgBLwvoAQIGKQkvCwIGKQkCBukB1wGhAzAL1wEwCzIFoQPVAaQDoQOkAzALMAukA+IBMAviAZIHMgUwC5IHMgWSB+QB5AGSBzEL5AExCysJkgfiAZMHkgeTBzELMQuTB+8BMQvvATYFKwkxCzYFKwk2BfEB7QFcCDIL7QEyC6UDXAjjAWEIXAhhCDILMgthCPABMgvwAQMGpQMyCwMGpQMDBvoB6gHCBjML6gEzC5QHwgbpAcUGwgbFBjMLMwvFBvYBMwv2AXgElAczC3gElAd4BPcB4wFdCDQL4wE0C2EIXQjkASsJXQgrCTQLNAsrCfEBNAvxAQQGYQg0CwQGYQgEBvAB5gGjAzUL5gE1C3kEowPlAaYDowOmAzULNQumA/IBNQvyAZUHeQQ1C5UHeQSVB/MB7gFeCDYL7gE2C3oEXgjrAWIIXghiCDYLNgtiCPgBNgv4AQUGegQ2CwUGegQFBvsB5wF3BDcL5wE3CzcFdwTmAXkEdwR5BDcLNwt5BPMBNwvzAWMINwU3C2MINwVjCPQB6wFfCDgL6wE4C2IIXwjsASwJXwgsCTgLOAssCfkBOAv5AQYGYgg4CwYGYggGBvgB6AE1BTkL6AE5CwcGNQXnATcFNQU3BTkLOQs3BfQBOQv0AS0JBwY5Cy0JBwYtCfUB7AEqCToL7AE6CywJKgntAaUDKgmlAzoLOgulA/oBOgv6AcYGLAk6C8YGLAnGBvkB6QECBjsL6QE7C8UGAgboAQcGAgYHBjsLOwsHBvUBOwv1AacDxQY7C6cDxQanA/YB9gGnAzwL9gE8C3sEpwP1AagDpwOoAzwLPAuoAwICPAsCApYHewQ8C5YHewSWBwMC8QE2BT0L8QE9C8cGNgXvATgFNgU4BT0LPQs4BfwBPQv8AS4JxwY9Cy4JxwYuCf4B+gEDBj4L+gE+C5cHAwbwAQgGAwYIBj4LPgsIBv0BPgv9AakDlwc+C6kDlwepAwcC9wF4BD8L9wE/CzkFeAT2AXsEeAR7BD8LPwt7BAMCPwsDAmQIOQU/C2QIOQVkCAQC8AEEBkAL8AFACwgGBAbxAccGBAbHBkALQAvHBv4BQAv+AaoDCAZAC6oDCAaqA/0BggCrA0ELggBBC1wDqwP3ATkFqwM5BUELQQs5BQQCQQsEAmUIXANBC2UIXANlCJAA8wGVB0IL8wFCC2YIlQfyAZgHlQeYB0ILQguYB/8BQgv/AToFZghCCzoFZgg6BQAC+wEFBkML+wFDC2cIBQb4AQkGBQYJBkMLQwsJBgUCQwsFAqwDZwhDC6wDZwisAwgC9AFjCEQL9AFECy8JYwjzAWYIYwhmCEQLRAtmCAACRAsAAgoGLwlECwoGLwkKBgEC+AEGBkUL+AFFCwkGBgb5AcgGBgbIBkULRQvIBgYCRQsGAq0DCQZFC60DCQatAwUC9QEtCUYL9QFGC6gDLQn0AS8JLQkvCUYLRgsvCQECRgsBAskGqANGC8kGqAPJBgIC+QHGBkcL+QFHC8gGxgb6AZcHxgaXB0cLRwuXBwcCRwsHAnwEyAZHC3wEyAZ8BAYCYgJoCEgLYgJICzAJaAhhAq4DaAiuA0gLSAuuAxUCSAsVAjEJMAlICzEJMAkxCRQCAwKWB0kLAwJJC2kIlgcCApkHlgeZB0kLSQuZBxACSQsQAgsGaQhJCwsGaQgLBhECZAKvA0oLZAJKC2oIrwNjAsoGrwPKBkoLSgvKBgkCSgsJAssGaghKC8sGagjLBgsCYQJrCEsLYQJLC64DawhlApoHawiaB0sLSwuaBwoCSwsKApsHrgNLC5sHrgObBxUCBAJkCEwLBAJMCzIJZAgDAmkIZAhpCEwLTAtpCBECTAsRAswGMglMC8wGMgnMBhICZQJ9BE0LZQJNC5oHfQRkAmoIfQRqCE0LTQtqCAsCTQsLApwHmgdNC5wHmgecBwoCkABlCE4LkABOCxAIZQgEAjIJZQgyCU4LTgsyCRICTgsSAp0HEAhOC50HEAidB58AAAI6BU8LAAJPCwwGOgX/ATsFOgU7BU8LTws7BQ0CTwsNArADDAZPC7ADDAawAw4CAQIKBlALAQJQC80GCgYAAgwGCgYMBlALUAsMBg4CUAsOAn4EzQZQC34EzQZ+BA8CAgLJBlELAgJRC5kHyQYBAs0GyQbNBlELUQvNBg8CUQsPAjwFmQdRCzwFmQc8BRACFAIxCVILFAJSCzMJMQkVArEDMQmxA1ILUguxAyICUgsiAs4GMwlSC84GMwnOBiECaALPBlMLaAJTCz0FzwZnAn8EzwZ/BFMLUwt/BB4CUwseAoAEPQVTC4AEPQWABB8CCwLLBlQLCwJUC2wIywYJAtAGywbQBlQLVAvQBhcCVAsXAj4FbAhUCz4FbAg+BRkCFQKbB1ULFQJVC7EDmwcKAp4HmweeB1ULVQueBxgCVQsYAg0GsQNVCw0GsQMNBiICaQKfB1YLaQJWCw4GnwdoAj0Fnwc9BVYLVgs9BR8CVgsfAj8FDgZWCz8FDgY/BSACCgKcB1cLCgJXC54HnAcLAmwInAdsCFcLVwtsCBkCVwsZAg8GngdXCw8GngcPBhgCBAHRBlgLBAFYC4MG0QZpAg4G0QYOBlgLWAsOBiACWAsgAtIGgwZYC9IGgwbSBq4AawI1CVkLawJZCzQJNQlqAm0INQltCFkLWQttCBsCWQsbAm4INAlZC24INAluCBwCbQKzA1oLbQJaC7IDswNrAjQJswM0CVoLWgs0CRwCWgscAjYJsgNaCzYJsgM2CR0CZwLTBlsLZwJbC38E0wZtArID0wayA1sLWwuyAx0CWwsdArQDfwRbC7QDfwS0Ax4CLgOACVwLLgNcC2wEgAk3A7UDgAm1A1wLXAu1AyQCXAskAm8IbARcC28IbARvCLsBQwJABV0LQwJdC7YDQAU1AtQGQAXUBl0LXQvUBi8CXQsvAtUGtgNdC9UGtgPVBkQC4gGhB14L4gFeC5MHoQdCAjcJoQc3CV4LXgs3CUMCXgtDAkEFkwdeC0EFkwdBBe8BQwI3CV8LQwJfC0AFNwlCAjgJNwk4CV8LXws4CToCXws6AkIFQAVfC0IFQAVCBTUC1QG3A2AL1QFgC6QDtwMlAkMFtwNDBWALYAtDBUICYAtCAqEHpANgC6EHpAOhB+IBcAKBBGELcAJhC6IHgQRsAnAIgQRwCGELYQtwCBMCYQsTAnEIogdhC3EIogdxCBoCQgJDBWILQgJiCzgJQwUlAkQFQwVEBWILYgtEBT8CYgs/AjkJOAliCzkJOAk5CToCbAJFBWMLbAJjC3AIRQUKAUkHRQVJB2MLYwtJB7UAYwu1AKMHcAhjC6MHcAijBxMCtgEoBWQLtgFkCxAGKAW1AUYFKAVGBWQLZAtGBScCZAsnAtYGEAZkC9YGEAbWBigCbwLXBmULbwJlCzoJ1wZwAqIH1waiB2ULZQuiBxoCZQsaAjsJOgllCzsJOgk7CQwCyAERBmYLyAFmC/8FEQYmAkcFEQZHBWYLZgtHBSUCZgslArcD/wVmC7cD/wW3A9UBNgISBmcLNgJnC4IEEgY3AjwJEgY8CWcLZws8CSoCZwsqAj0JggRnCz0JggQ9CSwCKALWBmgLKAJoC6QH1gYnAtgG1gbYBmgLaAvYBi0CaAstAkgFpAdoC0gFpAdIBS4CJQJHBWkLJQJpC0QFRwUmAtkGRwXZBmkLaQvZBrcBaQu3AdoGRAVpC9oGRAXaBj8CNwKlB2oLNwJqCzwJpQfNAOcIpQfnCGoLagvnCLcAagu3AD4JPAlqCz4JPAk+CSoCMgI/CWsLMgJrC6YHPwk2AoIEPwmCBGsLawuCBCwCawssAoMEpgdrC4MEpgeDBDACPAK4A2wLPAJsCxMGuAMrArkDuAO5A2wLbAu5AzcCbAs3AhIGEwZsCxIGEwYSBjYCKwJyCG0LKwJtC7kDcgi2AB4IcggeCG0LbQseCM0AbQvNAKUHuQNtC6UHuQOlBzcCQAKEBG4LQAJuC0AJhAQ8AhMGhAQTBm4LbgsTBjYCbgs2Aj8JQAluCz8JQAk/CTICLgJIBW8LLgJvCxQGSAUtAkkFSAVJBW8LbwtJBTMCbwszAroDFAZvC7oDFAa6AzQCuwFvCHALuwFwC1gIbwgkAoUEbwiFBHALcAuFBCYCcAsmAhEGWAhwCxEGWAgRBsgBOwK8A3ELOwJxC7sDvANBAoYEvAOGBHELcQuGBDwCcQs8AoQEuwNxC4QEuwOEBEACMQK+A3ILMQJyC70DvgPIACIIvgMiCHILcgsiCLYAcgu2AHIIvQNyC3IIvQNyCCsCQQJzCHMLQQJzC4YEcwgxAr0Dcwi9A3MLcwu9AysCcwsrArgDhgRzC7gDhgS4AzwCNAK6A3QLNAJ0C4cEugMzAr8DugO/A3QLdAu/AzgCdAs4AqcHhwR0C6cHhwSnBzkCtwHZBnULtwF1C7UG2QYmAoUE2QaFBHULdQuFBCQCdQskAqAHtQZ1C6AHtQagB7gBNgP1A3YLNgN2C8AD9QMIA6gH9QOoB3YLdguoBzECdgsxAnMIwAN2C3MIwANzCEECcgJ0CHcLcgJ3CxUGdAhxAkoFdAhKBXcLdwtKBT0Cdws9AksFFQZ3C0sFFQZLBT4CtgEQBngLtgF4C/YFEAYoAqkHEAapB3gLeAupBz8CeAs/AtoG9gV4C9oG9gXaBrcBLgIWBnkLLgJ5C6QHFgY6AjkJFgY5CXkLeQs5CT8CeQs/AqkHpAd5C6kHpAepBygCNAKJBHoLNAJ6CxQGiQQ1AkIFiQRCBXoLegtCBToCegs6AhYGFAZ6CxYGFAYWBi4CNAKHBHsLNAJ7C4kEhwQ5AtsGhwTbBnsLewvbBi8CewsvAtQGiQR7C9QGiQTUBjUCcgIVBnwLcgJ8C0EJFQY+AnUIFQZ1CHwLfAt1CCkCfAspAnYIQQl8C3YIQQl2CHMC7wFBBX0L7wF9CzgFQQVDArYDQQW2A30LfQu2A0QCfQtEAkIJOAV9C0IJOAVCCfwBbgIXBn4LbgJ+C0wFFwZzAnYIFwZ2CH4Lfgt2CCkCfgspAncITAV+C3cITAV3CEUCYwLBA38LYwJ/C8oGwQNuAkwFwQNMBX8LfwtMBUUCfwtFAtwGygZ/C9wGygbcBgkCtAGIBIALtAGAC2kEiAQ7At0GiATdBoALgAvdBicCgAsnAkYFaQSAC0YFaQRGBbUBJwLdBoELJwKBC9gG3QY7ArsD3Qa7A4ELgQu7A0ACgQtAAk0F2AaBC00F2AZNBS0CMgJDCYILMgKCC0AJQwkzAkkFQwlJBYILggtJBS0CggstAk0FQAmCC00FQAlNBUACMAKqB4MLMAKDC6YHqgc4Ar8Dqge/A4MLgwu/AzMCgwszAkMJpgeDC0MJpgdDCTICbwLeBoQLbwKEC6sH3gZxAqwH3gasB4QLhAusBzgChAs4AqoHqweEC6oHqweqBzACdALCA4ULdAKFC0QJwgMFAq0DwgOtA4ULhQutAwYChQsGAooERAmFC4oERAmKBGICZgIZBoYLZgKGCxgGGQYIAqwDGQasA4YLhgusAwUChgsFAsIDGAaGC8IDGAbCA3QCRwJOBYcLRwKHC98GTgXaAPkETgX5BIcLhwv5BN8AhwvfAEUJ3waHC0UJ3wZFCUoCSALgBogLSAKIC60H4AZHAt8G4AbfBogLiAvfBkoCiAtKAkYJrQeIC0YJrQdGCUsCSQKuB4kLSQKJC3gIrgdIAq0HrgetB4kLiQutB0sCiQtLAsMDeAiJC8MDeAjDA0wC3gB5CIoL3gCKCyUIeQhJAngIeQh4CIoLigt4CEwCigtMAhoGJQiKCxoGJQgaBuMASwJGCYsLSwKLC8QDRglKAkcJRglHCYsLiwtHCU0CiwtNAk8FxAOLC08FxANPBU4CTALDA4wLTAKMC4sEwwNLAsQDwwPEA4wLjAvEA04CjAtOAhsGiwSMCxsGiwQbBk8C4wAaBo0L4wCNC8oFGgZMAosEGgaLBI0LjQuLBE8CjQtPAsUDygWNC8UDygXFA+gA5ACRBo4L5ACOC+EGkQbpAIwEkQaMBI4LjguMBE4CjgtOAk8F4QaOC08F4QZPBU0CTgKMBI8LTgKPCxsGjATpAHMDjARzA48LjwtzA+gAjwvoAMUDGwaPC8UDGwbFA08CRwJ6CJALRwKQC04FeggTAqMHegijB5ALkAujB7UAkAu1AFYHTgWQC1YHTgVWB9oAPQJICZELPQKRC1AFSAkMAkkJSAlJCZELkQtJCVACkQtQAq8HUAWRC68HUAWvB1MCPgJLBZILPgKSCxwGSwU9AlAFSwVQBZILkgtQBVMCkgtTAsYDHAaSC8YDHAbGA1QCRQJ3CJMLRQKTC1EFdwgpAnsIdwh7CJMLkwt7CFICkwtSAkoJUQWTC0oJUQVKCVUCKQJ1CJQLKQKUC3sIdQg+AhwGdQgcBpQLlAscBlQClAtUAksJewiUC0sJewhLCVICDAI7CZULDAKVC0kJOwkaArAHOwmwB5ULlQuwB1EClQtRArEHSQmVC7EHSQmxB1ACCQLcBpYLCQKWC9AG3AZFAlEF3AZRBZYLlgtRBVUClgtVAlIF0AaWC1IF0AZSBRcCEwJ6CJcLEwKXC3EIeghHAuIGegjiBpcLlwviBlEClwtRArAHcQiXC7AHcQiwBxoCVALGA5gLVAKYC40ExgNTAscDxgPHA5gLmAvHA14CmAteAh0GjQSYCx0GjQQdBl8CUgJLCZkLUgKZC0wJSwlUAo0ESwmNBJkLmQuNBF8CmQtfAlMFTAmZC1MFTAlTBV0CIQLOBpoLIQKaC+MGzgYiArIHzgayB5oLmguyB1oCmgtaAnwI4waaC3wI4wZ8CFkCVQJKCZsLVQKbC1QFSglSAkwJSglMCZsLmwtMCV0CmwtdAlUFVAWbC1UFVAVVBWACIgINBpwLIgKcC7IHDQYYAh4GDQYeBpwLnAseBlcCnAtXAuQGsgecC+QGsgfkBloCUwKvB50LUwKdC8cDrwdQArMHrwezB50LnQuzB1sCnQtbAsgDxwOdC8gDxwPIA14CFwJSBZ4LFwKeC1YFUgVVAlQFUgVUBZ4LngtUBWACngtgAh8GVgWeCx8GVgUfBlYCGQI+BZ8LGQKfC+UGPgUXAlYFPgVWBZ8LnwtWBVYCnwtWAiAG5QafCyAG5QYgBlgCGAIPBqALGAKgCx4GDwYZAuUGDwblBqALoAvlBlgCoAtYAuYGHgagC+YGHgbmBlcCUAKxB6ELUAKhC7MHsQdRAn0IsQd9CKELoQt9CFwCoQtcAskDswehC8kDswfJA1sCUQLiBqILUQKiC30I4gZHAuAG4gbgBqILogvgBkgCogtIArQHfQiiC7QHfQi0B1wCBgJ8BKMLBgKjC4oEfAQHAlcFfARXBaMLowtXBWECowthAmgIigSjC2gIigRoCGIC/gEuCaQL/gGkC44ELgn8AU0JLglNCaQLpAtNCWMCpAtjAq8DjgSkC68DjgSvA2QCBwKpA6ULBwKlC1cFqQP9AcoDqQPKA6ULpQvKA2UCpQtlAmsIVwWlC2sIVwVrCGEC/QGqA6YL/QGmC8oDqgP+AY4EqgOOBKYLpguOBGQCpgtkAn0EygOmC30EygN9BGUCEQILBqcLEQKnC+cGCwYQAiEGCwYhBqcLpwshBmcCpwtnAs8G5wanC88G5wbPBmgCEgLMBqgLEgKoC7UHzAYRAucGzAbnBqgLqAvnBmgCqAtoAp8HtQeoC58HtQefB2kCnwCdB6kLnwCpC14HnQcSArUHnQe1B6kLqQu1B2kCqQtpAtEGXgepC9EGXgfRBgQBDgKwA6oLDgKqC48EsAMNAssDsAPLA6oLqgvLA2oCqgtqAjUJjwSqCzUJjwQ1CWsCDwJ+BKsLDwKrC1gFfgQOAo8EfgSPBKsLqwuPBGsCqwtrArMDWAWrC7MDWAWzA20CEAI8BawLEAKsCyEGPAUPAlgFPAVYBawLrAtYBW0CrAttAtMGIQasC9MGIQbTBmcCLAI9Ca0LLAKtC5AEPQkqAk4JPQlOCa0LrQtOCWwCrQtsAoEEkAStC4EEkASBBHACKgI+Ca4LKgKuC04JPgm3APYIPgn2CK4Lrgv2CAoBrgsKAUUFTgmuC0UFTglFBWwCMAKDBK8LMAKvC6sHgwQsApAEgwSQBK8LrwuQBHACrwtwAtcGqwevC9cGqwfXBm8COQKnB7ALOQKwC34Ipwc4AqwHpwesB7ALsAusB3ECsAtxAnQIfgiwC3QIfgh0CHICOQJ+CLELOQKxC9sGfghyAkEJfghBCbELsQtBCXMCsQtzAugG2waxC+gG2wboBi8CRALVBrILRAKyC5EE1QYvAugG1QboBrILsgvoBnMCsgtzAhcGkQSyCxcGkQQXBm4C/AFCCbML/AGzC00JQglEApEEQgmRBLMLswuRBG4CswtuAsEDTQmzC8EDTQnBA2MCDAJICbQLDAK0CzoJSAk9AkoFSAlKBbQLtAtKBXECtAtxAt4GOgm0C94GOgneBm8CRgIiBrULRgK1C08JIgZ0AkQJIgZECbULtQtECWICtQtiAjAJTwm1CzAJTwkwCRQCFgKTBLYLFgK2C5IEkwRmAhgGkwQYBrYLtgsYBnQCtgt0AiIGkgS2CyIGkgQiBkYCVgIfBrcLVgK3CyMGHwZgArYHHwa2B7cLtwu2B30Ctwt9ApQEIwa3C5QEIwaUBHwCXQJTBbgLXQK4C1kFUwVfAukGUwXpBrgLuAvpBn4CuAt+AloFWQW4C1oFWQVaBXUCVwLmBrkLVwK5C+oG5gZYArcH5ga3B7kLuQu3B3oCuQt6AlAJ6ga5C1AJ6gZQCXsCWwLJA7oLWwK6C8wDyQNcApUEyQOVBLoLuguVBHYCugt2AiQGzAO6CyQGzAMkBncCXAK0B7sLXAK7C5UEtAdIAq4HtAeuB7sLuwuuB0kCuwtJAn8IlQS7C38IlQR/CHYCXwIdBrwLXwK8C+kGHQZeAiUGHQYlBrwLvAslBn8CvAt/AiYG6Qa8CyYG6QYmBn4CWQJ8CL0LWQK9C4AIfAhaAlEJfAhRCb0LvQtRCXgCvQt4ArgHgAi9C7gHgAi4B3kCYAJVBb4LYAK+C7YHVQVdAlkFVQVZBb4LvgtZBXUCvgt1AlsFtge+C1sFtgdbBX0CXgLIA78LXgK/CyUGyANbAswDyAPMA78LvwvMA3cCvwt3AusGJQa/C+sGJQbrBn8CWAIgBsALWALAC7cHIAZWAiMGIAYjBsALwAsjBnwCwAt8AlIJtwfAC1IJtwdSCXoCWgLkBsELWgLBC1EJ5AZXAuoG5AbqBsELwQvqBnsCwQt7ArkHUQnBC7kHUQm5B3gC3QC6B8IL3QDCC1QHugeXAUkIugdJCMILwgtJCJgBwguYAYEIVAfCC4EIVAeBCN4AlwG6B8MLlwHDC4IHugfdAGEHugdhB8MLwwthBxIBwwsSAVwFggfDC1wFggdcBZYBlgFcBcQLlgHEC3sHXAUSAQUFXAUFBcQLxAsFBRMBxAsTAScGewfECycGewcnBpoBmgEnBsULmgHFC6sGJwYTAdMFJwbTBcULxQvTBRsBxQsbASgGqwbFCygGqwYoBpUBlQEoBsYLlQHGC+kFKAYbAQYFKAYGBcYLxgsGBRoBxgsaAV0F6QXGC10F6QVdBZQBlAFdBccLlAHHC+oFXQUaAT0EXQU9BMcLxws9BBEBxwsRAZYE6gXHC5YE6gWWBJkBGQGXBMgLGQHIC0AElwSmAZQDlwSUA8gLyAuUA5kByAuZAZYEQATIC5YEQASWBBEBGAHNA8kLGAHJC3wDzQOnAXAHzQNwB8kLyQtwB6YByQumAZcEfAPJC5cEfAOXBBkBpwHNA8oLpwHKCz8IzQMYATAIzQMwCMoLygswCBYBygsWAYIIPwjKC4IIPwiCCKgBFwFTCcsLFwHLCy4IUwmkAeEFUwnhBcsLywvhBagBywuoAYIILgjLC4IILgiCCBYBPQG7B8wLPQHMC6AGuwdHATsIuwc7CMwLzAs7CEYBzAtGAewGoAbMC+wGoAbsBjwBpAFTCc0LpAHNC+AFUwkXAZoGUwmaBs0LzQuaBhQBzQsUAe0G4AXNC+0G4AXtBqUBeQKDCM4LeQLOC4AIgwiCAoQIgwiECM4LzguECIECzguBAoUIgAjOC4UIgAiFCFkCWQKFCM8LWQLPC+MGhQiBArwHhQi8B88Lzwu8B4ACzwuAAu4G4wbPC+4G4wbuBiECIQLuBtALIQLQCzMJ7gaAAikG7gYpBtAL0AspBkYC0AtGAk8JMwnQC08JMwlPCRQCFgKSBNELFgLRC5gEkgRGAikGkgQpBtEL0QspBoAC0QuAAoYImATRC4YImASGCCMCIAI/BdILIALSCyoGPwUfAl4FPwVeBdIL0gteBYcC0guHAu8GKgbSC+8GKgbvBogCHAJuCNMLHALTC1QJbggbAocIbgiHCNML0wuHCIMC0wuDAs4DVAnTC84DVAnOA4QCHwKABNQLHwLUC14FgAQeApkEgASZBNQL1AuZBIYC1AuGAisGXgXUCysGXgUrBocCHgK0A9ULHgLVC5kEtAMdAs8DtAPPA9UL1QvPA4UC1QuFAl8FmQTVC18FmQRfBYYCrgDSBtYLrgDWC5wG0gYgAioG0gYqBtYL1gsqBogC1guIAr0HnAbWC70HnAa9ByUBHQI2CdcLHQLXC88DNgkcAlQJNglUCdcL1wtUCYQC1wuEApoEzwPXC5oEzwOaBIUChQKaBNgLhQLYC2AFmgSEApsEmgSbBNgL2AubBIoC2AuKAlUJYAXYC1UJYAVVCYsCiALvBtkLiALZC74H7waHAvAG7wbwBtkL2QvwBo0C2QuNAmEFvgfZC2EFvgdhBY4ChALOA9oLhALaC5sEzgODAtADzgPQA9oL2gvQA4kC2guJAogImwTaC4gImwSICIoChwIrBtsLhwLbC/AGKwaGAiwGKwYsBtsL2wssBowC2wuMApwE8AbbC5wE8AacBI0ChgJfBdwLhgLcCywGXwWFAmAFXwVgBdwL3AtgBYsC3AuLAtEDLAbcC9EDLAbRA4wCJQG9B90LJQHdC2UHvQeIAr4HvQe+B90L3Qu+B44C3QuOAvEGZQfdC/EGZQfxBiwBFQG/B94LFQHeC5gGvwepAagGvweoBt4L3guoBqUB3gulAe0GmAbeC+0GmAbtBhQBqQG/B98LqQHfCxYFvwcVAWIHvwdiB98L3wtiBx4B3wseAYkIFgXfC4kIFgWJCKMBowGJCOALowHgCwIJiQgeATMIiQgzCOAL4AszCDUB4As1AcAHAgngC8AHAgnAB6ABJgGKCOELJgHhC08IiggtAYYHigiGB+EL4QuGB6AB4QugAcAHTwjhC8AHTwjABzUBJwFWCeILJwHiCzIIVgkuAYQHVgmEB+IL4guEBy0B4gstAYoIMgjiC4oIMgiKCCYBKAHSA+MLKAHjC/0I0gMvAUsI0gNLCOML4wtLCC4B4wsuAVYJ/QjjC1YJ/QhWCScBKQGdBOQLKQHkC4EDnQQwARoJnQQaCeQL5AsaCS8B5AsvAdIDgQPkC9IDgQPSAygBKgFiBeULKgHlC0YEYgUxAZIDYgWSA+UL5QuSAzAB5QswAZ0ERgTlC50ERgSdBCkBKwEtBuYLKwHmCwkFLQYyAWEELQZhBOYL5gthBDEB5gsxAWIFCQXmC2IFCQViBSoBLAHyBucLLAHnC9gF8gYzAR0F8gYdBecL5wsdBTIB5wsyAS0G2AXnCy0G2AUtBisBLAHxBugLLAHoC/IG8QaOAi4G8QYuBugL6AsuBpQC6AuUAi8G8gboCy8G8gYvBjMBlAIuBukLlALpC9MDLgaOAmEFLgZhBekL6QthBY0C6QuNAmMF0wPpC2MF0wNjBZMCIwKGCOoLIwLqC4sIhgiAArwHhgi8B+oL6gu8B4EC6guBAowIiwjqC4wIiwiMCJUClQKMCOsLlQLrC2QFjAiBAoQIjAiECOsL6wuECIIC6wuCAlcJZAXrC1cJZAVXCZYCkwJjBewLkwLsC1gJYwWNApwEYwWcBOwL7AucBIwC7AuMAp4EWAnsC54EWAmeBJICnAEwBu0LnAHtC2cHMAbzAmUFMAZlBe0L7QtlBZ0C7QudAsEHZwftC8EHZwfBBz0B9QKOCO4L9QLuC40Ijgj0AsIHjgjCB+4L7gvCB5gC7guYAsMHjQjuC8MHjQjDB5kC9gJaCe8L9gLvC1kJWgn1Ao0IWgmNCO8L7wuNCJkC7wuZAo8IWQnvC48IWQmPCJoC+ALVA/AL+ALwC9QD1QP2AlkJ1QNZCfAL8AtZCZoC8AuaAlsJ1APwC1sJ1ANbCZsC+QJmBfEL+QLxC58EZgX4AtQDZgXUA/EL8QvUA5sC8QubAtYDnwTxC9YDnwTWA5wC9wKgBPIL9wLyCzEGoAT6AvMGoATzBvIL8gvzBpcC8guXAvQGMQbyC/QGMQb0Bp4C8wLEB/ML8wLzC2UFxAf5Ap8ExAefBPML8wufBJwC8wucAqEEZQXzC6EEZQWhBJ0CPQHBB/QLPQH0C7sHwQedAmcFwQdnBfQL9AtnBaYC9AumAlwJuwf0C1wJuwdcCUcBngL0BvULngL1CzIG9AaXAvUG9Ab1BvUL9Qv1Bp8C9QufAvYGMgb1C/YGMgb2BqACpgJnBfYLpgL2C2gFZwWdAqEEZwWhBPYL9guhBJwC9gucAqIEaAX2C6IEaAWiBKUCPAHsBvcLPAH3C9oF7AZGAWoH7AZqB/cL9wtqB0UB9wtFATMG2gX3CzMG2gUzBjsBOwEzBvgLOwH4Cw0FMwZFAaQGMwakBvgL+AukBkQB+AtEAWkFDQX4C2kFDQVpBToBOgFpBfkLOgH5C0gEaQVEAdwFaQXcBfkL+QvcBUMB+QtDAaMESAT5C6MESASjBDkBOQGjBPoLOQH6C4MDowRDARAFowQQBfoL+gsQBUIB+gtCAdcDgwP6C9cDgwPXAzgBOAHXA/sLOAH7CwAJ1wNCAUkE1wNJBPsL+wtJBEEB+wtBAV0JAAn7C10JAAldCTcBNwFdCfwLNwH8Cx0JXQlBAWMEXQljBPwL/AtjBFAB/AtQAdgDHQn8C9gDHQnYA0ABSAFeCf0LSAH9C4UDXgk/AQMJXgkDCf0L/QsDCUAB/QtAAdgDhQP9C9gDhQPYA1ABPwFeCf4LPwH+CxEJXglIAYsDXgmLA/4L/guLA2YB/gtmAfcGEQn+C/cGEQn3BmABYAH3Bv8LYAH/C+IF9wZmAVEE9wZRBP8L/wtRBGUB/wtlATQG4gX/CzQG4gU0Bl8BaAGQCAAMaAEADFMEkAhiAeMFkAjjBQAMAAzjBV8BAAxfATQGUwQADDQGUwQ0BmUBYgGQCAEMYgEBDHMHkAhoAeUFkAjlBQEMAQzlBWcBAQxnAcUHcwcBDMUHcwfFB2EBogKRCAIMogICDF8JkQihApIIkQiSCAIMAgySCKgCAgyoAsYHXwkCDMYHXwnGB6kCowJgCQMMowIDDNkDYAmiAl8JYAlfCQMMAwxfCakCAwypApMI2QMDDJMI2QOTCKoCaQFhCQQMaQEEDOcFYQljAXQHYQl0BwQMBAx0B2EBBAxhAcUH5wUEDMUH5wXFB2cBpALaAwUMpAIFDKQE2gOjAtkD2gPZAwUMBQzZA6oCBQyqAmIJpAQFDGIJpARiCasCpQKlBAYMpQIGDGoFpQSkAqQEpQSkBAYMBgykBKsCBgyrAtsDagUGDNsDagXbA6wCpgJoBQcMpgIHDDUGaAWlAmoFaAVqBQcMBwxqBawCBwysAqYENQYHDKYENQamBK0CRwFcCQgMRwEIDAQJXAmmAjUGXAk1BggMCAw1Bq0CCAytAmMJBAkIDGMJBAljCU8BrgL4BgkMrgIJDDYG+AanAvkG+Ab5BgkMCQz5Bq8CCQyvAvoGNgYJDPoGNgb6BrQCqwJiCQoMqwIKDNwDYgmqAmQJYglkCQoMCgxkCbACCgywAmUJ3AMKDGUJ3ANlCbECrALbAwsMrAILDKcE2wOrAtwD2wPcAwsMCwzcA7ECCwyxAt0DpwQLDN0DpwTdA7ICrQKmBAwMrQIMDGsFpgSsAqcEpgSnBAwMDAynBLICDAyyAqgEawUMDKgEawWoBLMCTwFjCQ0MTwENDAUJYwmtAmsFYwlrBQ0MDQxrBbMCDQyzAt4DBQkNDN4DBQneA1YBGADACA4MGAAODB4HtQIiBw4MtQIODMAIGQAeBw4MGQAODCIH/ALHBw8M/AIPDDcGxwf7ApUIxweVCA8MDwyVCLkCDwy5AjgGNwYPDDgGNwY4BrYC/gJnCRAM/gIQDGYJZwn9At8DZwnfAxAMEAzfA7sCEAy7AmgJZgkQDGgJZgloCboC+wLIBxEM+wIRDJUIyAf/AskHyAfJBxEMEQzJB7gCEQy4AsoHlQgRDMoHlQjKB7kC/wLgAxIM/wISDMkH4AP+AmYJ4ANmCRIMEgxmCboCEgy6AssHyQcSDMsHyQfLB7gCAAOWCBMMAAMTDPwGlgj8AjcGlgg3BhMMEww3BrYCEwy2AjkG/AYTDDkG/AY5BrcCtwI5BhQMtwIUDP0GOQa2AjoGOQY6BhQMFAw6BrwCFAy8AqkE/QYUDKkE/QapBL0CtgI4BhUMtgIVDDoGOAa5ApcIOAaXCBUMFQyXCL8CFQy/AqoEOgYVDKoEOgaqBLwCugJoCRYMugIWDGkJaAm7AuEDaAnhAxYMFgzhA8ECFgzBAswHaQkWDMwHaQnMB8ACuQLKBxcMuQIXDJcIyge4As0HygfNBxcMFwzNB74CFwy+AjsGlwgXDDsGlwg7Br8CuALLBxgMuAIYDM0Hywe6AmkJywdpCRgMGAxpCcACGAzAAjwGzQcYDDwGzQc8Br4CYwFhCRkMYwEZDAoJYQlpAXUHYQl1BxkMGQx1B2oBGQxqAeIDCgkZDOIDCgniA2QBZAHiAxoMZAEaDJMD4gNqAUwI4gNMCBoMGgxMCIQBGgyEAf4GkwMaDP4GkwP+Bn4BhwFqCRsMhwEbDBoFagmBAawGagmsBhsMGwysBn4BGwx+Af4GGgUbDP4GGgX+BoQBiAHjAxwMiAEcDIAH4wOCARYJ4wMWCRwMHAwWCYEBHAyBAWoJgAccDGoJgAdqCYcBhgGYCB0MhgEdDK0GmAiAAUcImAhHCB0MHQxHCIIBHQyCAeMDrQYdDOMDrQbjA4gBhQHOBx4MhQEeDO0Fzgd/AX4Hzgd+Bx4MHgx+B4ABHgyAAZgI7QUeDJgI7QWYCIYBkgGZCB8MkgEfDO8FmQiRAXkHmQh5Bx8MHwx5B38BHwx/Ac4H7wUfDM4H7wXOB4UBkQGZCCAMkQEgDOsFmQiSAVwEmQhcBCAMIAxcBIMBIAyDAT0G6wUgDD0G6wU9Bn0B6wKaCCEM6wIhDKsEmgjqAj4Gmgg+BiEMIQw+Bn0BIQx9AT0GqwQhDD0GqwQ9BoMB6gKaCCIM6gIiDKwEmgjrApsImgibCCIMIgybCN8CIgzfAq0ErAQiDK0ErAStBNoCwwJrCSMMwwIjDOQDawnCAmwJawlsCSMMIwxsCcgCIwzIAs8H5AMjDM8H5APPB8kCwgJtCSQMwgIkDGwJbQnFAmwFbQlsBSQMJAxsBcsCJAzLAtAHbAkkDNAHbAnQB8gCxgJABiUMxgIlDD8GQAbHAv8GQAb/BiUMJQz/Bs0CJQzNAq4EPwYlDK4EPwauBMwCxQKvBCYMxQImDGwFrwTEArAErwSwBCYMJgywBMoCJgzKAm4JbAUmDG4JbAVuCcsCxAKxBCcMxAInDLAEsQTGAj8GsQQ/BicMJww/BswCJwzMAm8JsAQnDG8JsARvCcoCyQLPBygMyQIoDJwIzwfIAtEHzwfRBygMKAzRB84CKAzOAkEGnAgoDEEGnAhBBs8CyALQBykMyAIpDNEH0AfLAuUD0AflAykMKQzlA9ECKQzRAkIG0QcpDEIG0QdCBs4CzAKuBCoMzAIqDLIErgTNAm0FrgRtBSoMKgxtBdMCKgzTAnAJsgQqDHAJsgRwCdICywJuCSsMywIrDOUDbgnKAnEJbglxCSsMKwxxCdACKwzQAtIH5QMrDNIH5QPSB9ECygJvCSwMygIsDHEJbwnMArIEbwmyBCwMLAyyBNICLAzSAtMHcQksDNMHcQnTB9ACAAP8Bi0MAAMtDAAH/Aa3AgEH/AYBBy0MLQwBB5cCLQyXAvMGAActDPMGAAfzBvoClwIBBy4MlwIuDPUGAQe3Av0GAQf9Bi4MLgz9Br0CLgy9AgIH9QYuDAIH9QYCB58C2gKtBC8M2gIvDLMErQTfAp0IrQSdCC8MLwydCOACLwzgAm4FswQvDG4FswRuBdsC2wJuBTAM2wIwDG8FbgXgAnIJbgVyCTAMMAxyCeICMAziAgMHbwUwDAMHbwUDB90CpwIEBzEMpwIxDPkGBAfDAuQDBAfkAzEMMQzkA8kCMQzJAgUH+QYxDAUH+QYFB68CrwIFBzIMrwIyDPsGBQfJApwIBQecCDIMMgycCM8CMgzPAgYH+wYyDAYH+wYGB7UC1QIIBzMM1QIzDAcHCAfpAtQHCAfUBzMMMwzUB+oCMwzqAqwEBwczDKwEBwesBNoC7QJDBjQM7QI0DJ4IQwbuAnMJQwZzCTQMNAxzCdgCNAzYAp8Ingg0DJ8IngifCNcC7gIJBzUM7gI1DHMJCQfyAtUHCQfVBzUMNQzVB9YCNQzWAtYHcwk1DNYHcwnWB9gC8gLXBzYM8gI2DNUH1wfvAgoH1wcKBzYMNgwKB9UCNgzVAgsH1Qc2DAsH1QcLB9YC8QJFBjcM8QI3DEQGRQbtAp4IRQaeCDcMNwyeCNcCNwzXAkYGRAY3DEYGRAZGBtQC1AJGBjgM1AI4DEcGRgbXAqAIRgagCDgMOAygCNwCOAzcAuYDRwY4DOYDRwbmA9kC2ALWBzkM2AI5DHQJ1gfWAtgH1gfYBzkMOQzYB9sCOQzbAm8FdAk5DG8FdAlvBd0C1wKfCDoM1wI6DKAInwjYAnQJnwh0CToMOgx0Cd0COgzdAkgGoAg6DEgGoAhIBtwC6QLZBzsM6QI7DNQH2Qd3AX0H2Qd9BzsMOwx9B30BOwx9AT4G1Ac7DD4G1Ac+BuoC1gILBzwM1gI8DNgHCwfVAgcHCwcHBzwMPAwHB9oCPAzaArME2Ac8DLME2AezBNsC3QIDBz0M3QI9DEgGAwfiAucDAwfnAz0MPQznA+ECPQzhAkkGSAY9DEkGSAZJBtwC3AJJBj4M3AI+DOYDSQbhAtoHSQbaBz4MPgzaB94CPgzeAugD5gM+DOgD5gPoA9kC3gIMBz8M3gI/DOgDDAfHAqEIDAehCD8MPwyhCMECPwzBAqII6AM/DKII6AOiCNkCxgLbB0AMxgJADEAG2wfAAswH2wfMB0AMQAzMB8ECQAzBAqEIQAZADKEIQAahCMcCwALbB0EMwAJBDDwG2wfGArEE2wexBEEMQQyxBMQCQQzEAkoGPAZBDEoGPAZKBr4CxQINB0IMxQJCDK8EDQe/AjsGDQc7BkIMQgw7Br4CQgy+AkoGrwRCDEoGrwRKBsQCvwINB0MMvwJDDKoEDQfFAm0JDQdtCUMMQwxtCcICQwzCArQEqgRDDLQEqgS0BLwCwwJwBUQMwwJEDGsJcAW9AqkEcAWpBEQMRAypBLwCRAy8ArQEawlEDLQEawm0BMICpwIOB0UMpwJFDAQHDgefAgIHDgcCB0UMRQwCB70CRQy9AnAFBAdFDHAFBAdwBcMCnwIOB0YMnwJGDPYGDgenAvgGDgf4BkYMRgz4Bq4CRgyuAtwH9gZGDNwH9gbcB6AC3gLaB0cM3gJHDN0H2gfhAukD2gfpA0cMRwzpA+YCRwzmAnEF3QdHDHEF3QdxBeMC4gJyCUgM4gJIDLUEcgngAnUJcgl1CUgMSAx1CeUCSAzlAg8HtQRIDA8HtQQPB+cC4QLnA0kM4QJJDOkD5wPiArUE5wO1BEkMSQy1BOcCSQznAt4H6QNJDN4H6QPeB+YC6wKrBEoM6wJKDHYJqwSDAV0EqwRdBEoMSgxdBIkBSgyJAXcJdglKDHcJdgl3CewC4AKdCEsM4AJLDHUJnQjfAqMInQijCEsMSwyjCOQCSwzkAksGdQlLDEsGdQlLBuUCmALgB0wMmAJMDN8H4AegAtwH4AfcB0wMTAzcB64CTAyuAqQI3wdMDKQI3wekCKEC3wKbCE0M3wJNDKMImwjrAnYJmwh2CU0MTQx2CewCTQzsAkwGowhNDEwGowhMBuQCkgKeBE4MkgJODKUIngSMAtEDngTRA04MTgzRA4sCTgyLAuoDpQhODOoDpQjqA5ECkQLqA08MkQJPDOEH6gOLAlUJ6gNVCU8MTwxVCYoCTwyKAngJ4QdPDHgJ4Qd4CZACkAJ4CVAMkAJQDBAHeAmKAogIeAmICFAMUAyICIkCUAyJAqYIEAdQDKYIEAemCI8CiQKnCFEMiQJRDKYIpwiWAk0GpwhNBlEMUQxNBvcCUQz3AhEHpghRDBEHpggRB48CggJ5CVIMggJSDFcJeQn6AqAEeQmgBFIMUgygBPcCUgz3Ak0GVwlSDE0GVwlNBpYCeQKoCFMMeQJTDIMIqAgAAwAHqAgAB1MMUwwAB/oCUwz6AnkJgwhTDHkJgwh5CYICAAOoCFQMAANUDJYIqAh5ArgHqAi4B1QMVAy4B3gCVAx4AuIHlghUDOIHlgjiB/wCewLrA1UMewJVDLkH6wP7AscH6wPHB1UMVQzHB/wCVQz8AuIHuQdVDOIHuQfiB3gC8ALkB1YM8AJWDOMH5AfpAggH5AcIB1YMVgwIB9UCVgzVAgoH4wdWDAoH4wcKB+8C6QLkB1cM6QJXDNkH5AfwAnoJ5Ad6CVcMVwx6CZgBVwyYAYMH2QdXDIMH2QeDB3cBMwEvBlgMMwFYDPAFLwaUArYELwa2BFgMWAy2BPMCWAzzAjAG8AVYDDAG8AUwBpwBkAIQB1kMkAJZDOUHEAePAhIHEAcSB1kMWQwSB/QCWQz0Ao4I5QdZDI4I5QeOCPUCkQLhB1oMkQJaDKkI4QeQAuUH4QflB1oMWgzlB/UCWgz1AloJqQhaDFoJqQhaCfYCkgKlCFsMkgJbDHsJpQiRAqkIpQipCFsMWwypCPYCWwz2AtUDewlbDNUDewnVA/gCkwJYCVwMkwJcDOwDWAmSAnsJWAl7CVwMXAx7CfgCXAz4AmYF7ANcDGYF7ANmBfkC+wLrA10M+wJdDMgH6wN7AlAJ6wNQCV0MXQxQCXoCXQx6AnwJyAddDHwJyAd8Cf8ClALTA14MlAJeDLYE0wOTAuwD0wPsA14MXgzsA/kCXgz5AsQHtgReDMQHtgTEB/MCfAK3BF8MfAJfDFIJtwT+AuADtwTgA18MXwzgA/8CXwz/AnwJUglfDHwJUgl8CXoC/gK3BGAM/gJgDGcJtwR8ApQEtwSUBGAMYAyUBH0CYAx9AnMFZwlgDHMFZwlzBf0C/QJzBWEM/QJhDH0JcwV9AlsFcwVbBWEMYQxbBXUCYQx1AnQFfQlhDHQFfQl0BfECfgJOBmIMfgJiDFoFTgbtAkUGTgZFBmIMYgxFBvECYgzxAnQFWgViDHQFWgV0BXUCfwITB2MMfwJjDCYGEwfuAkMGEwdDBmMMYwxDBu0CYwztAk4GJgZjDE4GJgZOBn4CdwIUB2QMdwJkDOsGFAfyAgkHFAcJB2QMZAwJB+4CZAzuAhMH6wZkDBMH6wYTB38CzQJ1BWUMzQJlDG0FdQXjAnIFdQVyBWUMZQxyBegCZQzoAu0DbQVlDO0DbQXtA9MCogKqCGYMogJmDJEIqgiZAsMHqgjDB2YMZgzDB5gCZgyYAt8HkQhmDN8HkQjfB6ECuwLuA2cMuwJnDOED7gPUAkcG7gNHBmcMZwxHBtkCZwzZAqII4QNnDKII4QOiCMEC/QJ9CWgM/QJoDN8DfQnxAkQGfQlEBmgMaAxEBtQCaAzUAu4D3wNoDO4D3wPuA7sCdgJPBmkMdgJpDCQGTwbvAtcHTwbXB2kMaQzXB/ICaQzyAhQHJAZpDBQHJAYUB3cCowJ+CWoMowJqDGAJfgmaAo8IfgmPCGoMagyPCJkCagyZAqoIYAlqDKoIYAmqCKICxwIMB2sMxwJrDP8GDAfeAt0HDAfdB2sMawzdB+MCawzjAnUF/wZrDHUF/wZ1Bc0CFgO9BGwMFgNsDLcGvQQJA4sHvQSLB2wMbAyLB8cBbAzHAbgEtwZsDLgEtwa4BL4BvgG4BG0MvgFtDG4EuATHAS8FuAQvBW0MbQwvBdQBbQzUAasIbgRtDKsIbgSrCMsBywGrCG4MywFuDFoIqwjUASgJqwgoCW4MbgwoCeEBbgzhAVAGWghuDFAGWghQBtgB2AFQBm8M2AFvDAEGUAbhAcQGUAbEBm8MbwzEBu4BbwzuAe8DAQZvDO8DAQbvA+UB5QHvA3AM5QFwDKYD7wPuAXoE7wN6BHAMcAx6BPsBcAz7AeYHpgNwDOYHpgPmB/IB8gHmB3EM8gFxDJgH5gf7AWcI5gdnCHEMcQxnCAgCcQwIAnYFmAdxDHYFmAd2Bf8BZgLwA3IMZgJyDBkG8AMNAjsF8AM7BXIMcgw7Bf8Bcgz/AXYFGQZyDHYFGQZ2BQgCDQLwA3MMDQJzDMsD8ANmApME8AOTBHMMcwyTBBYCcwwWArkEywNzDLkEywO5BGoCagK5BHQMagJ0DG0IuQQWApgEuQSYBHQMdAyYBCMCdAwjAqwIbQh0DKwIbQisCBsCGwKsCHUMGwJ1DIcIrAgjAosIrAiLCHUMdQyLCJUCdQyVAvEDhwh1DPEDhwjxA4MCgwLxA3YMgwJ2DNAD8QOVAmQF8QNkBXYMdgxkBZYCdgyWAqcI0AN2DKcI0AOnCIkCSQKtCHcMSQJ3DH8IrQjwAuMHrQjjB3cMdwzjB+8CdwzvAk8Gfwh3DE8GfwhPBnYC8AKtCHgM8AJ4DHoJrQhJAnkIrQh5CHgMeAx5CN4AeAzeAIEIegl4DIEIegmBCJgBjwIRB3kMjwJ5DBIHEQf3AjEGEQcxBnkMeQwxBp4CeQyeAlEGEgd5DFEGEgdRBvQC9AJRBnoM9AJ6DMIHUQaeAjIGUQYyBnoMegwyBqACegygAuAHwgd6DOAHwgfgB5gCpALyA3sMpAJ7DNoD8gObAlsJ8gNbCXsMewxbCZoCewyaAn4J2gN7DH4J2gN+CaMCpQKiBHwMpQJ8DKUEogScAtYDogTWA3wMfAzWA5sCfAybAvIDpQR8DPIDpQTyA6QCoQKkCH0MoQJ9DJIIpAiuAjYGpAg2Bn0MfQw2BrQCfQy0AucHkgh9DOcHkgjnB6gCCAMdB34MCAN+DKgHHQcPA04HHQdOB34MfgxOB8gAfgzIAL4DqAd+DL4DqAe+AzECSgJFCX8MSgJ/DEcJRQnfAO8IRQnvCH8MfwzvCOQAfwzkAOEGRwl/DOEGRwnhBk0CdAAzBYAMdACADOIEMwXqAZQHMwWUB4AMgAyUB/cBgAz3AasD4gSADKsD4gSrA4IAOgAsBIEMOgCBDEoDzgAgCIEMzgCBDCwE1ABpA4EM1ACBDCAIPAPzA4EMPAOBDGkDPgNKA4EMPgOBDPMDtAGZA4IMtAGCDIgEOQMWB4IMOQOCDJkDNgPAA4IMNgOCDBYHQQK8A4IMQQKCDMADOwKIBIIMOwKCDLwDuAGgB4MMuAGDDP4DoAckArUDoAe1A4MMgwy1AzcDgww3A7EI/gODDLEI/gOxCAsDPgDsB4QMPgCEDEYH7AcSA1MG7AdTBoQMhAxTBjIDhAwyAycERgeEDCcERgcnBLIAPwCFCYUMPwCFDJUFIQN9BYUMIQOFDIUJIAO9CIUMIAOFDH0FNQCWBYUMNQCFDL0INACVBYUMNACFDJYFNQC8CIYMNQCGDGcGvAgfA1UGvAhVBoYMhgxVBh4DhgweA+0HZwaGDO0HZwbtBzkAOQDtB4cMOQCHDGgGHgMaB4cMHgOHDO0HEwMsB4cMEwOHDBoHPgBpBocMPgCHDCwHPQBoBocMPQCHDGkGuQHxBYgMuQGIDFcGrgHyBYgMrgGIDPEFrwGDBYgMrwGIDPIFGgO4CIgMGgOIDIMFGwNXBogMGwOIDLgIrwGzBokMrwGJDIIFswazAb4Eswa+BIkMiQy+BBgDiQwYA/sDggWJDPsDggX7AxkDswG0BooMswGKDL4EtwG1BooMtwGKDLQGuAGIB4oMuAGKDLUGDAP8A4oMDAOKDIgHGAO+BIoMGAOKDPwD0wLtA4sM0wKLDFoG7QPoAsYE7QPGBIsMiwzGBC8AiwwvAPMHWgaLDPMHWgbzBwQA";
var MIDRIFF_MORPHS_B64 = {
  petite: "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",
  athletic: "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",
  muscular: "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",
  soft: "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",
  fat: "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",
  hipsWide: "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",
  pregnant: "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"
};

// src/ui/prey-mannequin-data.ts
var MANNEQUIN_VERT_COUNT = 2677;
var MANNEQUIN_QUANT = 16e3;
var MANNEQUIN_INDICES_B64 = "BgANAAcACQAAAAgADwAAAAkAEQAQABIAFgASABMAAwAOABsAGAAXABoAHwAYAIoAGAAfABsAGgAXAB4AGgAeACIAIgAeACQAigAnACkAIQAgACsAWgQdABQAHQBaBC8AWgQ0ADUAHABcBBQANgAtADIANgAyADgANAAtAD0ANQA2ADgANQA0AD0AOwBHADkAOgBDADcARgBIAEkARwBIAEYATgBGAEkAUgBEAEAAUgBcAFQAUQBZAFcAcgB3AG8AcgBiAGkATwBQAF4AYgBkAGkAYgBdAGQAWABhAFwAWwBiAGAAVwBgAF8AVgBbAFkAYABiAHAAUwBVAFYATgBVAFMAYQBoAGMAawBeAGwAZwBxAGgAbgB5AHEAeABvAHcAdABsAHUAfQB4AIEAdgB+AHkAeACAAIEAewCDAH8AiACCAH4AhgB+AH8AmgCWAJsAmwCXAJwApgCjAKUAJQApAOEAlQCZAJQAlgCaAJUAlgCYAJcAlQCnAJYApwCpAJgAqACsAKoAqgCuAKkArACwAK0AqwCzAKwArgCxAK8AsACuAK0AsgCzAOYA2gBpBOcAugC4ANoAzADOAM0A3gDBAMAAqwCoAGcEDwAYAA4ACQAXAA8ApADLAKMAlACSAL0A5wBoBNsAZgSyAOYA6gDPAIwE6QDQAOoA0QDOAMwA0gCMBM4A1gDTANIA1gDSANEA2QDUAOkA2gDYANcA1gDaANcA1QC6ANYA6ADcAMMA4gDfAOAA4QDeAN8AkwCfAMkAkgCZAMgAxgCUAJEAawSUAMYAzQCoAJQAtwC5AL4A4wDdAN4AxQDdAOUAtAC1AEUB5QDdACgAngDJAJ8AoACfAMsAjwCNAJ4AmwDtAJoA0wDqAIwEswDrALAA2gBqBNgAsABFAbEA5gCzAKsA2ADpANMAxQDDANwAAQACAO4ACwAKAO8ABADyAPEA7gADAPEA8gDvAPMA8wDvAAgACADwAPMAAQDwAAAA+wDwAPoA+ADzAPkA8QD2APUA7gD1APQA8wD7APkA9gDxAPcA+gDwAPQA9ADwAO4A9wD+AP0A+QD7AAcB9gD9AAMBAAH0AAEB+AD/AAUB/QD+AAgBAgEDAQoBBgEJAQcB/wARAQsBAAEBAQwBDwEFAQsBDgEKAQMBFwEMAQEBEAEOAQgBBgESAQkBGQEYARUBEwEYARIBFAEKAQ4BDwEZARUBDQEaARcBGgEKARQBFQEQAQ8BuwCRAL0ADAAFABsALAEqASkBQAE5ARwBQQE0ATkBKgEmASkBJQEgASYBHAEdASABNAE1AS0BHQE6AR4BLgE9AS8BLgE2AT0BJgErAeYCIgEeAScBLwE+ATABNwE+AT0BOwEjAR4BPgExATABOwEfASMBKwFTAeYCJwEoASsBIwEoAScBHwEkASMBMQE8AYsBJAGiASgBMQE/ATIBTgZLAUkBQwGdAEQBIQFAASUBMwFBARsBVQFKAUkBSwFVAUkBQgGdAEMBqQBRAVABqQBQAVIBrwCxAEcBTwFSAU4BUgFQAU0BUgFNAU4BtQBwBkUBUAFIAUwBUQFHAUgBUwFDAVQBlwBEAZ0AVAFEAU8BUgFPAUQBRAGXAFIBUwFLAWsGTgFYAVkBTgFMAVgBRQFWAUYBRwFGAVcBTAFcAV0BSAFXAVwBWQFeASEBWQFYAV4BRgFaAVsBXAFgAV8BVwFhAVwBWwFkAVcBaQFnAVsBawFoAWkBVgFrAVoBbAFrAVYBbAFqAWsBXQFcAV8BWwFaAWkBKgEsAVkBIQFeAW8BWAFdAW4BjgFyAfsCeQGJAXIBcgGJAfsCbwF2AXcBbgF1AXYBbgF0AXUBcAF4AXQBigF7AYkBegF/AX4BewHwAu8CdAF+AX0BdwGBAYIBdgGAAYEBNgE3AT0BfQF+AYYBewHxAvACgwGIAXsBhQExAT4BeAGNAXoBPwF7AYoBdQF0AX0BOgEwATsBGwFBAUABOQEtAR0BiwE8ATsBIQFvARsBdwEbAW8BeQF8AYoBQQGPATQBNgGQATcBNwGRAYQBOAGTATYB8QKIAfwCQQEzAZQBkQGIAYMBgQGAAZgBhgGVAZICggGYAZkBkAGcAZEBgAGSApECMwGZAZoBmwGWAY8BkQGYAogBnQGqAZ8BnQGkAZ4BnQGlAaABogEkAZ4BqAGnAaEBpAGjAZ4BpAGgAasBqQGsAagBqgEfAa0BJAEfAaoBrAGvAagBoAEvA7IBqwGyAUoBrQGsAakBoAGuAS8DpQGmAa4BnQGgAaQBowGrAVUBsgGxAbABMgEpAzwBtwG6AV0CtAHGAV4CwwHOAcwBXgLAAc4BxwHAAcYBwAHBAcwBwQG9AcwBtQHMAcoBxAHWAdIB0wG/Ab4BvQHJAVsCtAG5AbsBugHDAbUBbwKzAdABugG4AcMBuAG0AbYBxAHRAdYByAHCAb8B0AHSAcUB0gHPAcQB0gHWAbsBwgHBAb8BwQG+Ab8BwQHCAb0B0QHLAcgB5wHzAfQB6AHkAfMB2QH0AfcB7gH8AWsC8AHkAekBYwLwAfoB7wHnAfgB+QH2AWEC3wHqAdoB1wHdAWQC+wHtAWIC3wHaAdwB6wHbAeoB3QHbAeEB/AHtAfsB2gHqAdkB7wHyAfEB8QHpAeYB7AFjAvUB5QHvAeYBYgLsAWQC5QHoAecB6QHoAeYB6AHlAeYB6AHpAeQB9AHzAfcBYwLkAfAB9QH6AfIBAwIRAgcC/gEbAhkCGgIhAiICFAILAh4CAAIBAgUCCAIHAhwC/wEAAhgCBwIQAv4BFwIPAhsCAgIQAhECIwIaAiICCAL9ARYCJAIVAhQCIAISAhoCFAIeAg4CHQIaAhMCDQIkAg4CIgIhAmYCFwIMAg8CGAIXAhsCZgIhAhUCNAIoAj8CKQIwAj4COQIxAj0CNQI0Aj0CQgI7AjICQQI8AjsCOgIzAjQCKQIvAjACOAI3AjYCYAI1Al8CQAIuAmkCLAI1Ai0CZwIuAkACXwI1AicCPwIpAj4CQAI2AjcCQAI8AjYCaAI4AjACOgJBAkICOgJDAkECMAI2AkMCMQIzAjICVwJJAlYCRQJMAkYC1gJQAlgCSgJMAkUCTQJSAlMCSgJFAlkCRwJEAkkCRgJNAlMCWQJFAlgCVQJHAlcCUQJWAksCSwJPAk4CSgJZAksCWgJIAk0CWAJRAlkCswFbAs0BxgHAAV4CvQFbAsoBXQK1AbMB9gHaAdkB4AHhAd4B5AHZAfcB2AHXAfgB9gHZAeQB2wHXAdgB4QHbAd4BGwL/ARgCAgIBAv8BKgJfAicCCQJgAioCLAJsAisCPgI6Aj8CKwIoAiwCywHJAcgBzwGzAcQBzQHLAcQB1AG7AbkB1gHGAbsBxwHRAdMB+gHwAfEB4wH5Ae4BYQJjAuwB7wFkAvIB+wHdAWUC+wFkAt0BCAISAiACCgIgAh0CBQIiAgACGAJmAiQCAAIiAmYCHgImAg4COwIxAjICPAJpAjsCMAJDAj4CLwIrAm0CbAJtAisCawITAiUCcgIlAmgCagJxAnACcAJxAnYChgIDAosCeQKLAt4CfQIDAuABXAK5AbgBxQHUAdUBZQJrAvwB4gHjAdUBCQIjAgUCCQJnAiUCAgIEAgECEwIjAiUCnAGQAZAClwGPApMBkwKVAZIBkwGQApABmwGOApYB/AKYAv0CmAGVApYClAGZApsBmgKXApMCmQKcAo4CkQKfAp4ClAGaAZ0CmwKlAqQClgKVAqICpQKQAqEClAKgAo8CjwKhApACmQGiAqkCmgGpAqcCngKjAqgC8gKjAqYCpQKhAq8ClAKuAqACowKqArACoAKvAqECnQKrApkCpAKlArECmQKsApwCqAKwArICpwKpArwCvQKqAvICsAKqAr0CrgK2Aq8CsQK+AvMCsQKzAr4CqwK1AqwCswKvArYCwgKnArcCtALsArUCvgKzArYCogK7ArwCsgK9ArsCrQK6Aq4C8wK+Av4CuwLDAsACvQLBAsMCugK/ArYCuALqAuwCwgK8AsYCvALFAsYCuQLJAroCvgLEAscCuALLAuoC/gLHAuICdAJ9AuABbAItAnkCjALfAeIB4gG5AVwCLQKNAnkC4QEDAgYCjQItAmACjQJgAgQCYAIFAgQCRgLSAtECUwJUAtICVAJEAtQCWALVAtYCRwLUAkQCegJQAtMCRQLRAtUC1gLVAtcCgwJUAnUCVALUAnUCegLUAkcCggLXAtgC0QLSAoMC1QLRAtgC2QKAAnsCgwLPAvgC4QEGAmUCeAJ2AnECHQJrAmUCeAJxAnICcgJxAmsChwJ8AoUChwLeAosC2wL5AvoChALYAtECgwKEAtECfwLkAoMC0AKFAsgC3gKHAtAC6gLJArkC7QCbAKMAkwDKAMgAVwBQAFEAXwBQAFcAfQCEAHwAhQCDAIQAawBzAGoAQQBPAD8A5wIdAS0B5wIuAYwB5wItATUB5wI4AS4B6QI1AZYBAAOXAekCpQCjAJwALwA1ADgAfQB1AG0AewCEAIMAewBzAHwAagBmAGsAZgBaAF4ATwBeAFoATQBBAD8AWgQUAC4AIgAqAIkAIgAkACoAIgEmASABjAE6AecCNQHoAucClwHoAukCjgLpApYBhQLQAocCZAFjAWEBZwFlAWQB7gKNAXEB7wJ/AY0B8AKHAX8BhwHxApIBkgH9ApMCkwL9ApoC8gLzAr0CvQL0AsECwQL1As4CBAIRAoYCEQIDAoYCawJxAmoCcwJoAi8C4AHrAXQCbgJcArgBugG3AW4CxQH3Am8CigL2As4CzgKIAooC+AJ3AoQCfgJ8An0C3QL1AuIC4ALhAtoC4QLrAn8CfwLUAtoC4ALdAuMCiAL5AokC+QLdAuAC4AL6AvkC2gL6AuAC+gLaAoACbQLfAi8CfQJ8AocChwIDAn0CcgKJAtwC3AJ4AnICeALcAtsCgQJ2AngCdgL3AnACcAL3AsUBbwL3AncCaQFoAWcBiQHvAu4C3wKKAogC/QKbAp8CnwKkAqYCpgKxAvIC8wL+AvQC9AL+AvUCbQKKAt8CbAJ5AooCtQK5Aq0C/wKcAqwCrQL/ArUCrQIAA/8C9wJ2AoICgQKCAnYCewLTAoECgALUAnoCgwJ1An8C6wLJAuQC5ALLAs8CzgLDAsECyQLMAr8CwgLKArgCzwLKAsgCxQLeAsYCxQLNAvYCzALhAr8CAwNzAY4BcwF8AXkBZgEEA2MBbQECA2oBBgN8AXMBAgMFA2YBCAMyAQEDbQELAwIDDAMGA3MBBgMPAwEDDQMHAzIBCgMRAwkDBQMSAwoDDQMQAwcDDwMUAwgDEwMWAw4DDgMWAw8DCwMaAwUDDQMXAxADFAMYAw0DGgMRAxIDMwgcAxoDFgMbAxQDFQMeAxYDHwMgAxsDIwMoAx8DJQMXAxgDJwMmAx0DrQE8ASkDEAOvAQcDLwMzA7EBrgEuAy8DpwExAywDPQM0AzIDFwM1AyoDNQMtAz0DLgMsAzEDIQMxAzkDNwMiAzgDOgMtAzUDPAMtAzoDOQM7AyIDJgMcAx0DJgMZAxwDIQMiAy4DMgM5AzEDNQM9AzADOwM4AyIDIwNuAygDIwM2Az4DJAM+AzYDRQNEA0IDRwNGA0IDSANJAz4DTQNPA0wDTgNRA00DTwNTA0sDSgNSA0kDUANUA08DUQNUA1ADTgNWA1EDWwNTA1QDVQNbA1QDVgNcA1UDVwNcA1YDXwNZA1oDXwNaA1sDYQNSA1gDYANbA1wDaANdA2EDZgNfA2ADVwNgA1wDXwNjA14DZANpA2MDbQNiA2gDbANmA2ADZwNsA2ADcgNzAzwDbwN0A24DbgN2A3EDdgNwA3EDdQNyA3ADeAN5A3QDeQN2A3QDfAN3A3IDewN1A3YDegNyA3UDfwN9A3wDgAOCA3kDewODA3oDUgN+A3gDXQN+A1IDYgN+A10DiAOaA5kDhwObA5oDiQOIA4UDjgOKA4sDjwOLA4wDkQONA4kDlAOPA4wDkwOMA40DmAOKA44DlQOSA48DlgOTA5EDnQOfAyoFdwOFA3MDgQORA30DfQOJA3cDXwFgAXABYgH7Au0CjgFiAQMDBAMDA2IBCQMDAwQDCQMTAwMDEQMVAxMDGQMVAxEDRANKA0gDSwNYA0oDUwNYA0sDWQNYA1MDXgNhA1kDaANjA20DlAOXA5UDlAOlA4QDhAOXA5QDkwOWA6UDaQNtA2MDogOmA6cDNwWiA6cDawNlA2YDqgNqA2QDaQOtA20DrANtA60DagOrA2kDhAOlA7ADNwWnAzgFsAOXA4QDpgO/A8ADrQOrA7cDvQPZA7wDvgPIA8wDxgPSA7sDwgPQA8QDwwPRA7oDxgO6A9EDywPHA9UD0APUA8MDzAPXA9YD1wPKA9kD0gPVA8cDyQPXA8gD3APSA8YDxgPRA9wDxQPWA9sDwQPYA98DywPdA9kDOQXfAzoF2wPNA8UD3gPVA+ED4gPXA+QD0gPhA9UD3QPkA9kD1APgA9ED3APRA+AD5wPjA9sD3APpA9ID6wPQA9oD2wPiA+cD5gPUA9AD5APdA/ID3wPvA/ADOgXwAzsF8gPtA+ID5QPsA+AD6APgA+wD6QP1A+ED9APuA+cD6AP2A+kD8gP3A+0D5wP3A/QD3gPhA/UD5gPzA+UD/APsA/0D8AMABAEE3gP+A90D3QMCBPID6wP7A+YD8wP9A+wD+wMDBPMDBgQHBPsDAwQJBP0DCAT9AwkEBAT1AwoE/wMFBBME+QMRBA4EOwUBBDwF9gMKBPUDDAQCBP4D/AMLBPYDDgQFBPkDFQQMBAQEPAUBBBYEEwQNBPQDFAQLBAgEBwQSBAMEAQQNBBYEFwQYBAcEEgQaBAkEGQQJBBoEFQQbBB4EHgQMBBUEHAQKBBQEHQQRBAwEIwQNBB8EEwQiBCEEIQQfBBMEGAQsBBIELwQzBQUFKAQvBB4EMAQiBA4ENQQfBDQEIQQ0BB8EMgQtBCsEIgQ5BDQELgQ6BDAEOAQwBDoEVgRPBFEEWQSnBE4EVwRZBFMEVwSrBFkEAwAFAAQAFQAdAC8AFQAvADAAJgAqACQAMgAxADgAvQC2ALsADgEDAQgBEQESARkBWgQ1AC8AEgAVABMAHQAVABIAZARfBGIEYwSLAJAAKwAlACwAOwBeBGIEiQAjACgAiwAsALwAkAC9AMgAygDJAF8EWwQQAA0AFABbBBwAjABfBGAEYASOAIwAlABrBM0AXwSNAGAEYASNAGEEZARjBJAAJwCKAIkAFAEVARYBBAEPARAB/gAFAQQB9wD4AP4ACwANABAAEQEHAQkBXgQhAGMEQgA+AOUCPAA6AC4ALgBcBDwA5QJAAEIAWgBhAFgAZQBuAGcAcwB/AHYAOgAzADQAhQCGAIMAhwCGAIUAhwCIAIYAbgBlAGoAPwBAAOUCKwAfACUAagTZANgAvwDMAGsEnwS+AJ0EoARrBJ4EtgC8AHEEmQRwBG8EcgR3BI0EcAR0BHgEcAR2BG8EdwRyBG0EfQR0BHUEjQR3BIAEfgRuBHsEbASRBHkEbgR8BHMEbAR7BG4EjgSABHcEhgR9BH4EiQSCBJMEigSEBIsEgwSFBIgEgASEBJgEiwSEBI4EgASRBI0EjARmBMcA4wAoAN0AIwDlACgAzgCMBGcEnwQsAOIAeQR/BGwEewRsBH8EfwSCBHsEfgR9BHwElQSFBI8EfQSVBHgEegSVBJIEiASUBIMElgSXBJgEmASXBJMElASIBJcEggR5BIEEkQSABJgEjwSLBJIEhASABI4EnARzBHUEkgR3BHoEmwSeBJEAmQR0BHAEnAS/AKAEmgSdBG8EkQBuBJsEoARzBJwEnwRyBI0EcQS8AGwEvwCcBJkEkQCeBMYAxgCeBGsEjQS8AJ8EcQS7ALYAgwSKBIsEiwSPBIMEmQSdBL8AvgC/AJ0EvgDMAL8AzAC+ANUA1QDRAMwAtwDgALkAuQDfALoAuADAAMEAaQTBAOgAaAToAMIAowSvBLMErARIBVAE/QQvBSEFIAW0BP0EUASoBKwEWASmBKgEKwUCBSMFLwUtBS4FswSxBKUEHwUdBSsFuwS/BLwEuAS3BLkEvATABL0EvAS6BMAEyATCBMUEvwS7BMYE0ATWBNME2wTfBOIE3QTiBN8E2QTgBNwExwTiBOUExwTbBOIEtQStBLYEsATLBKwEVgRTBFQErQRLBa4EuQTCBMEEIgUlBSAFGwUoBSIFBAUABf8EKAQzBDMFNAUEBTIFAgXyBP4EMQU6BC4EHwUMBQ0FHwULBQwF/ATnBPsE+wQTBfwEGQUMBQkF9gT7BPUELgUdBS8F8wT6BPQE+AQCBQYFJAUoBSYFKAUbBSkFMgUGBTAFHQUuBTcEPgUUBRMFLgUxBCoEJAUzBDIELQUkBTEEBQUxBS8EAwUyBQQFNAQwBTUEQAUrBScFnwM2BSoFPgUpBRsFPQUbBRoFEwUpBT4FEgU+BT0FDAUIBQoFJwU1BEAFIwUfBSsF9gQBBfsEqQSyBLEECgUJBQwF9gQABQEFFAX8BBMFtAQlBS0F3ATjBNAELAUnBSsFNgQkBCcFNQUTBfsE+AT/BPoEXQUnBBUFFgUYBV0FQgUnBCYEJgQYBUEFDQUZBUIFQwUhBUQFHgVCBUUFIgVDBRoFQwUgBf0ERQUmBEYFHwUNBR4FRgVBBUcFGgVHBT0FRAVHBUMFHgVEBRwF/gTyBPkEGAUPBRAF4gTeBOUERwShBKME8QQ7BEIEQwRCBEsEQQRDBEgE7QSjBO4E7gSjBKUE7ARIBO0ETQREBEAESQRFBD4ESQQ+BO8ERgTtBEQERwTtBEgErwSrBLMEVwRTBFUEVgRUBE8ETwRSBFEEUARYBKgEqQSzBKsE+QQjBf4EOgQxBTQFBQU0BTEFAAUEBQUFDgURBRAFDgX3BPwERATuBKIEPwQ+BD0EwwS3BLoEugS3BMAEvgTDBLoExATLBMMEsATIBMMEpgSwBKgESAWpBFcEWARQBFUEpwRSBE4EpwSqBFIESwVSBKoEpgRRBEsFrwSqBKcErgSvBKQEoQSkBK8EPARKBAgFQgRJBO8EuwS5BMEEwQTHBLsETQXLBMQExwTJBOEExwThBNsE2gTbBOEE3gTQBOMESQXhBOAE0gTRBNcE1wTUBM4E1gTVBNQE2gTSBM8E0QTZBNME0gRJBUoF5QTeBOMEwgTKBM0EJQQPBCQEDQQABPgD8QMQBPoD+APvA+4D8QP6A+oD6gPPA/ED7gPYA+MD4wPYA80DsQPPA9MDwAPNA84DvAOkA70DsgODA7wDlwOhA5UDkgOhA58DmAOfA50DnQOQA5gDrgOxA6kDqQOjA6gDoANrA2wDPQTxBD8EpATxBPAEPATxBD0EwgTJBMEESgXZBNEEzgTSBNcE3QTVBN4EzQThBMkEtQTKBMgEpAS2BK4EBwX5BPAE8wTNBMoE9AThBM0E9ATgBOEE9ATrBOAECQUKBUwEFQWiBO4EywSyBKwEpQSyBF0FTgRTBFkEUQRYBFYEUQXoBFkFQAQ9BD4EPgRGBE0ETgVRBVkFRQRIBOwETwVQBVYFSARFBEkEWAVbBU4FXAXoBFIFWAVZBeYEVgVVBU8FWAVXBVsFQgRBBEkE5gRZBeQEWgXnBOoEXAXpBEwF6wTnBOYE6ARcBUwF9ATnBOsEDgUQBUwF8gTwBPkE8wS2BPgEzQTzBPQETASiBAkF7gSlBBUF4wQPBeUE5QQWBcwEzARdBbIE6ARMBeMETAUPBeMERQVGBUQFHAUdBR4FNwQlBDYEPAUkBA8EBgT6AxAE6wPqA/oD2gPqA+sD0wPaA8IDwgOxA9MDgQOyA7YDtgOWA4EDawOqA2UDbANnA54DngM/BSoFKgWgA54DKgWjA6ADqAM2BTcFOAWuAzcFpQO1A7QDtAO1A74DOwXPAzoFOwUPBPEDwAS3BL0EvAS4BLsEuAS5BLsE1wTWBNQEzwTOBNQEUQVOBU8FVAVVBVYFWwVQBU4FswOAA7sDuwOsA7kDrQO5A6wDqwNqA7gDvwOmA5cDsAO+A8UDyAO2A8kDsgPJA7YDuwO5A8YDugPGA7kDugO3A8MDwwO4A8QDOAXBAzkFxQO/A7ADpwPAA8EDuAOvA8IDswO9A6QDXwVqBV4FYAVrBV8FYQVrBWAFXgVqBWUFZgUPBmUFawVqBV8FbAlmBW0FFgATAG4FbQVwBW4FfAVwBXEFcgVpBXkFeQVpBXYFegV8BXEFJABwBXwFjAV3BYQFiwWGBYcFiAUxADMA9QV1BXQFawmJBV0EiQWGBYUFjQWKBYMFkQWTBZUFmwWPBZYFlwV3CTcAmAWTBZcFkAWPBZkFkAVMAEgASwCZBZsFnwWWBZQFVABcAJ4FVgBVAKAFngVcAKEFpAWfBaUFXQCdBaMFnAWfBaIFoQVjAKcFZABdAKYFaQCmBa8FpwVoAKoFpQWoBaQFrwWzBXoAqgVxAK4FcgBpAK8FTABLAEkArgV5ALQFegByAK8FswWvBa0FsQWsBakFtgWyBbEFvQWAALkFuwW1BboFugW1BbgFggC8BbgFuAW8BboFyAXNBc4FyQXOBc8FyQXPBdAF0wWhANUF1wXYBdkF1gWiANgFzQXIBdoFygXbBckFyAXbBdoFxwXdBdwF2gXeBd0F2wXfBd4F3AXhBeAF3QXiBeEF3gXjBeIFCgbrALMACga1AOsAAQZ4CecF2wB4CQEGAAbnBegF/wXoBeYF9gX5BXYJ7wUDBu4FaQVyBWsFcQVsBWoFcQVqBWsFoQCiANYF8wXBBdIF2wBoBHgJxAXpBfQFdgncBXUJ8gXgBbIA9wX6BfYF+wX9BfoF1ADZAA0G/QUABugFagTbAHoJCwbEAA4GAgYMBgsGBgZ+BX8FwQWPANEFzwDQAPgFxAXGBcMFxQXGBcQF8QXGBccF/AXrBe0F/wXmBesFAwYHBgQG8AUGBgMGCwbCAMMADgYJBvAF5AAjAHsFAwYCBvAFDgbEAAkGkAWaBcAF0wXSBdEF0QWgANMFjwCeANEFbwnBBfMF0wXVBdQF4QXkBQoG0AD7BfcFegkBBnkJCgayAOAFDQb+BfsF8AULBg4GBQYJBuQAXwVeBRAGDwZkBWMFEwZhBRIGEQZgBRAGFQYPBhQGEQZhBWAFEAZlBRUGGAYTBhIGGwYVBhQGFwYRBhYGHAYWBhUGIwYbBhoGIAYYBh8GHQYXBhYGHwYXBh4GGwYjBiIGJwYZBiYGJAYoBhwGIAYfBioGKgYwBiAGKAYpBh0GJAYsBjMGLQY7Bh4GJgYxBicGOwYvBioGLgYyBjQGOwY4BjYGOgYxBjUGMwY4BigGMAY1BjEGNgYwBi8GSAY9BkIGQgY9BmQGZAZfBmUGTAZHBkgGPQZRBl8GXwZaBlkGqQZTBlIGUgZcBlsGSgZEBkMGQwZABj8GqQZUBlMGUwZUBmMGVAafBmMGTgZKBk0GRQZABkQGQQZhBkAGRQZEBk4GRgZBBkUGYgZWBqgGwwZGBkUGTAZIBkkGQgZkBjwGZAZYBjwGUAZNBksGZwbZBdgFcgbJBdAFbwbfBXEGtQDlBXAGcQbfBcoFcgbKBckFbgZxBnIGaAbjBWkGaQZxBmwGTwZuBnQGbAZuBm0GcwZmBmcG0AVmBnIG2AVCAWcGegZuBnsGaAZ2BnAGeQZuBnoGVgFwBnYGbAZtBnkGdwZpBngGaAZpBncGeAZsBnwGegZ7Bn0GgQaPBoIGggaABoMGdwaBBoQGdgaEBoYGhgaFBocGdgaGBogGDAiHBokGigaIBgwIigZsAVYBbAGJBm0BgQZ8Bn4GdwZ4BoEGSQZ7BkwGjAZ9Bo0GiwZ9BowGfAZ6BosGmQarBqoGkAasBq0GpwaXBpAGpwaQBq0GlAaNBpUGlwasBpAGkwaMBpQGkgaLBpMGlgaOBpIGmgaXBqcGmQaWBp0GDgiaBhkImgaeBpsGnQaSBpgGoQaVBqIGngajBp8GoAaUBqEGnQaYBqQGDwiaBg4IpgaeBpoGmwZVBl0GlgaZBo8GmwZdBpcGkgaTBpgGYAaoBqkGYQaoBmAGYgaoBmEGjQZJBkIGjQZCBjwGPAaVBo0GrwafBqMGpgavBp4GWQZaBrAGEAilBrIGXAauBrUGWAZlBrEGZQawBrEGoAahBrcGsgakBrYGWwa1BrQGtwaiBrgGvga1Bq8GtgagBrwGuAZYBroGEAiyBrgHuAeyBrYGuQa9Bq8GwQbABr8GywbMBskGyAbJBsIGxAbOBsEGygbLBskGxgbHBsIGygbPBssG0AbMBssG1AbKBskGzQbRBs4GzgbSBsUGSAjPBsoGxQbTBsYGwwbBBswGzgbABsEGQQZGBtAGzQbEBnUGagbNBnUG1QbRBmoGsAFqBkkBsQHVBrAB0AZiBkEGSAhXBmIG9QbxBvIG8QbZBtoG3gbbBoYH5AblBuYG4QblBvIG8gaHB/AG/QboBukG4wbrBuIG+wbtBvoG9QbyBuQG7gbhBoUH3gaGB98G3QbxBucG1wbZBtgG3AaHB90G5AbvBtgG+gboBv0G7Ab7BusG9wbuBvgG9wbsBuMG+AbtBuwG6Qb2BuoG6QboBvkG3wbqBt4G/QbpBt8G9wblBuEG4gblBuMGAgcHB9sGGgf+BhAHCAcKBxwHGAcNBxoHFQcLBw8HDQcOBwsHCgcOBw0HGgf/BhgHJAcbBx0HiAcNBwsHIgcIBx4HBwcQBxEHAwcXB40HAAcHBwIHGgcNB4gHFwcDBwEHIAcIBxwHEQcBBwQHAQcDBwQHJQcZBxQHEAcAB/8GjQcLBxUHFgceByQHIgceBxYHIQcWBwwHGQcfByAHHQcfBxIHjAcZByUHDwcWBxUHiwcdBxIHiwcZB4wHDwcOBwwHCgcIByIHJAcdB40HMAcvBywHRAcnB4kHJwdNB0IHQQc4BzcHOwcuBzIHQQcpB0IHSAdDB0kHQQdCBzgHKAcrByoHMgc6BzsHjgcrBygHOgctBzsHSgdDBz0HOQdABzQHPAdHB0MHNAc+BzYHQwdFBz0HSwc/B44HOQdOB00HPwc8B0gHPwdGBzwHVAdTB1UHWwdaB2QHWgddB14HXgdfB2QHbAdiB2sHZgdjB2oHWwdpB2IHUAdeB2EHUwdRB1kHXgdUB18HZwdYB2UHUgdfB1cHWAdPB2UHaAdlBzMHXwdUB1cHXweKB08HYgdmB2sHYgdjB2YHYAdnB2gHYwdpB2cHWQdqB2AHXAdsB10HewdtB34HbgdvB3QHdwd2B4MHbwdzB3QHdQd0B3cHfgeBB4AHewdzB3kHbgd1B3EHcgdzB3sHcAd+B20Hfwd+B3AHeAd2B3cHfAd/B3oHdweDB3UHdweEB3gHhAd0B3MHdgeCB4MHdgeBB3wHgwdxB3UHhQfWBvQG7wbkBusG6wbkBuIGhQfhBvAGiAcXB/4GFweIBwsHCwcOBw8H/wYcBwoHFwcBB/4GLAcvBy0HKAc3BzUHNQc3B04HYQddB2wHUAdRB1QH6Ab0BtYG7gbtBvgG+QbgBvYG9AbzBu0G8wb0BugG7wb9Bt8G6wb7Bu8GIAcJBxQHBgeMByUHFQckB40HjQeLBwMHPAdEB0cHRgdABzwHRwcxB0UHMAdJB0oHNgdOBzkHWwdiB1wHUwdZB48HawdmB2EHYQdqB1kHUwePB5MHTAeXB5gHmAeXB6EHrAeeB5YHrQcXCKMHoweRB54HoweUB5AHBgclByYHCQfbBvwGMwdKB0wHJQcTByYHEwcUB/wGVwdWB1IHiQcyBzEHSgc9B0wHMwdSB1YHvQe2BrcHvge5BhEIvQa5Br4Huwe3BrwHtwe8BrsHtAa7BroHugaxBr8HsQawBr8HwQe2B74GsAa5B8IHxAe3B8MHyQe+B8gHyQfBB70Guwe8B8YHuwa2B8UHxge4Bs8HwgcdCMwHzwe6BssHxwfDB84HxwfRB8oHugfUB9MH0AfHB9UHxQfNB9QHyQfIB9YH1wfNB8EH1QfOB9kH2AfLB78HvwfMB9gH2gfBB8kH2wfPB8sH0wfUB94H0AfhB9EH0AfVB+EH4gfWBxII2gfWB+IH4AfGB88HzAfdB9wH1AfXB+MH6AfbB9gH2AfcB+gH5QfXB9oH3wfGB+QH4QfZB98H4gcSCBoI3AcKCOYH7gfhB+cH5AfgB+sH7QflB+wH7QfXB+UH6AfgB9sH3gfjB+oH7AfiBwAI8wfnB+QH6AfmBx8I8wfkB+sH8wfwB+cHAAgaCBsIHwjpB60HBAjtB+wHVwdVB6sH2wYHB5EHkAfaBoYH2waQB4YHLgcGBzEHqAcvB7QHVge1By8Hegf3B4IHeQdvB/YHfQeCB/cH+AdtB3sH9gduB/kH+gf4B3kH9wemB/sH+wd9B/cHfwdwB6IH+wf5B30HogemB38Hqgf6B/YHbQf4B50HpAf8B6IHpQf8B/0HqQf1BwUI/AaVBxMHmwegBxQIMwdMB2gHqwewB64Hrge0B6sHrgevB7QHmQeYB5wH/AcBCP8H+wemB5sHnwf7BxUIqgf5B58HzgXVBdcFzQXUBdUFzAXSBdQF0gXLBfMFnAWjBZ0FqQWwBbEFlgWfBZwFjwWUBZYFlQWUBY8FPgY9BkMGPgZgBgcIBwhSBggICAhbBgkItAYeCAkIZgbQBdkFzwXXBdkFxQXzBcsFsgW3Ba0FtwW7Bb0FtQWxBbAFpAWpBaIFogWfBaQFeAWMBYcFQwZHBkoGPgYHCFEGqQYHCGAGWwYICFIGtAYJCFsGhAaCBoUGiAaGBgwImQYNCI8GqgYNCJkGpQYOCKsGEQgQCLgHEQi4B70HEQi9B8AHEgjRB+EHEwjhB+4HEwjuB/QHLwe1B7QHOwcvB6gHlQfqBvYGBQcuB6wHEQcFB5YHkweZB1MH5waQB5QHmQeSB1MHVQeSB5oHmwcUCJUHmAeTB0wHPQcUCJcHqQf4B/oHsQf0B7MH3QaUBxYIFwgWCJQHFgjcBt0GnAeyB7EHAQgDCLEHAAgbCAEIBAgACAII8gf+B50HAQgCCAAI/AekBxgInQcCCKQHFQiVB/YGqganBg0IDggZCKoGuQYQCBEIvgcRCMQHyAfEB8oH1gfKB9EHGggSCBMIqweaB7MH3QfSBxwIHgi6Bx0I3gccCNMH0wcdCLoH3QfeBwoIswYeCLkHCgjqB+kHqgcXCKkHpgeiB6UHogdwB6QHbQedB6QH8QfyBwUIGwgTCAMI6QcFCPUHrwfrB+gH6gfyB/EH8Af0B+4HrQfoBx8I5gfpBx8IrwfzB+sH/gfyB+0H9AfwB7AHkQYhCKwGhQaDBiAIiQYgCCMInAYkCJEGIAgoCCMIVwZeBl0GXgYlCJwGbQEpCAsDIAgsCCgIJAgqCJEGVwYnCF4GJwgrCF4GIQgqCC0IKAgsCC8IIwgoCDAILAguCC8IKggkCDEIKAgvCDAIJQgyCDUIKwgnCDIILQgxCDYIJAg1CDQILgg5CC8IMQg0CDoIJwg3CDsINQgyCDwIOghCCDYIOQg/CB0DOAg/CDkIPQhECDsIOwhDCDIIRwgnAx0DRghhCEcIYgbPBkgIVwZICCYIVQhOCFYIJghVCDcISQhSCFUIxwZLCMgG1QYzA00I0wZNCE8ISwhQCFEI0gbVBk0IyAZJCNQGUQhSCEsINwhWCD0ITwhKCNMGPghQCE8IWAg3A1kIWQg3AzgDKwM3A1gIUwg+CFoITAhbCFYIWAhFCCsDQAhdCFwIQQhDCF0IPAhBCEAIPAgyCEEIPwhHCB0DOAhGCD8ITwgrAz4IUQhTCFQIVAhOCFEIOghACFcIQgg6CFcIRQhZCF4IWgheCJ4INAOFA5kDcwMtAzwDOgNwAzwDcQMlAyADXAhXCEAIPgNDA0gDPwNBA0MDQANCAz8DRwNCA0ADQghfCGAIZQhmCGMIYwhmCGcIYghkCGgIRwNuCE4DZwhqCG4IRwNNA0YDRgNMA0UDRQNLA0QDSQN4A28DaghsCG0IaghtCG4IbQhxCHIIbghyCHMITgNvCFcDcQh3CHIIcAh0CHkIcwh3CHgIdQh7CHYIdgh7CHcIdAh9CHkIdwh8CHgIdAiCCH0IewiBCHwIVwN8CGcDewh/CIAIgAiDCIQIfgiHCIIIiQiKCEMIXAhdCIgIXQiOCIwIiQiOCIoIiwiNCIkIiAOJA40DhwONA4wDhgOMA4sDiAiRCJIIjgiRCIwIkAiVCI8IjQiUCI4IjwiTCI0IkgiRCJYIkAiXCJUIkQiaCJkIlAiTCJoIiAhfCFwIoQikCJ8IawiSCHQIlgh+CHQInQifCJ4IngigCJwInwiiCJ4IhgOjCKEIZAiICGsIawhoCGQIpAinCKIIigOlCKMIowimCKQIpwioCKAIpgiqCKQIigOuCKUIqQirCKYIpwisCKgIZQhwCGkIYAhiCGMIrwicA7AIrwiwCLIIsgi0CLMIoQibA4YDfAaOBn4GQwhECIkIPQiJCEQIiwhbCI8IjwhMCJwIngicCEwInAiQCI8IqAiYCJAIZghpCGoIgAasBiEIIQgiCIAGIggtCCwILAgtCC4INgg4CC4IQghGCDgInQheCFkInQg4A5sDYghoCGUIaQhwCGwIcAhxCGwIeQh1CHEIfQh6CHUIfwiCCIcIrQiqCKsItwiqCJsIrQibCKoIrAinCLcIhwiDCH8ISwq0CEoKugi0CLsIgQiACL0IvQiECMMIlgjACMEIfgjBCL4IvgiHCH4Igwi/CMQItwibCM4IlwiYCMYIuwhLCkwKrQjOCJsIrAjGCJgI1Qi6CNYITArXCLsIwghNCkwKxAi/CMwIvgjRCM8I2wjUCOMI1QjfCM4I4wjOCN8I2AjgCOcI1whNCk4K0QjhCOgI6gjhCNMI0wjpCOoI7AjjCOsI7QjpCNwI3AjsCO0I6AjwCNoI4AjaCPAI6wjfCO8I7gjXCPII5AjvCN8I5wjzCNkI9QjsCOsI6QjtCPQI2Qj4CN4I9gj6CO8I8Aj9CPsI7Qj3CP8I5wj8CPkI+wjgCPAI9wjvCPoI/gjxCOoI9Aj+COoI9AjtCP8I6AjxCP0IBAnyCAUJBQlOCk8K/QjxCAkJAwkICfoI+Qj8CAcJCwn6CAgJCgnxCP4I/ggCCQoJDQn8CPsIEgkFCRMJBgn/CBEJ+wgJCQ0JCwkRCf8I+AjzCBUJBwkOCRYJ8wgWCRcJGgkOCQ0JGAkQCSMJGQkRCR8JEwlPClAKCQkPCRwJGQkdCQIJDQkcCRoJGAkfCREJHQklCQoJHgkjCQgJFgkbCSEJJQkPCQoJFwkhCSIJHgkTCSYJKQkbCRoJKwklCS0JIgkhCSgJHQktCSUJGQksCR0JJAkpCRoJMwkxCSYJMgkjCS8JMwkmCVAKKwkwCSQJHgkvCSMJIgkoCTUJIQkqCT0JLQQbBBwEKwQcBBkEKwQaBCwEJQQqBBgEDgQuBDAELwQgBB0EOQksCSEKPgkhCiwJMAlBCTwJNQk7CUQJLwlHCUUJPglICUYJRQkyCS8JHgocChkKaQVhBWIFbAVmBWUFawVhBWkFSglLCVkJXAlVCVQJUAlbCVoJWQlMCUoJCgpJCQsKQgo3CjgKaQm7CcAJaAm+CWEJKAk9CTsJXQlfCWcJZQnACb0JbwVzBWwJhwWGBXcJMQCIBYMFgwWEBTEAEwYPBmMFGgYUBhMGKgYfBh4GNAYyBjoGOwYpBjgGkAXABZIFhwX1BXQFdAV4BYcFvwV5BQYIwgVzCXIJ8wVxCW8JdwVvBRMAcwVvBXcFbglwCW8JcwkGCHkFcwl8CQYIeQV2BXIJdgVqCXIJgQUmAH0FfgV6BX8F6QVzCfQFbQmSBXEJbwlxCZIFvwWABX8FewUmAIEFwAVvCZIFeAVzBXcF+AVmBM8AdQnyBXQJxwXsBfEFcAmPAMEFcQlyCW0JdQVnBWgFYgVoBWcFaAViBWMFvgV6BX4FaAV0BXUFNgY5BjcGMQYlBjAGJgYgBiUGGQYYBiAGEwYYBhkGZAVmBWwJGgYhBiMGIQYuBiMGbQlqCfUFSACaBZAFkQV3CZMF9QV3CZEFNwB3CWsJngWhBZ8FrgW0BbAFvAWIALoFiACHAL0FsAW4BbUF/AX9Bf8F2QB6Cf4F6gXrBeYFBwZ7CQQGggV8CXsJewmxCeYFfQnpBa0Jhgl/Ca0JhQmKCYQJjQmBCYwJhAmKCX4JhgmICY4Jgwl9CZIJjwmLCYkJkAmNCYwJkQmjCYoJqgmdCZcJoQmYCZkJnwmZCZMJmgmeCZwJmwmgCaMJBgaABQcGdgn5BewFCAYFBn4FewUFBuQA9wV0CfgF9gV0CfcFdgl1CfYFggV7CQcGfAmxCXsJhwmNCYgJgwmRCYUJnAmfCZMJnAmdCZoJlQmSCYIJggmTCZUJlAmlCaQJqgmaCZ0JogmTCZcJlwmOCaoJkAmqCY4JkAmWCaQJlgmQCYwJiwmUCZYJpgmeCaUJowmgCaUJqAmnCakJngmmCagJpwmgCZsJoQmfCagJqAmfCZ4JmAmDCZIJmQmSCZUJlgmUCaQJmAmpCZEJqQmbCZEJkwmiCZwJogmdCZwJsgmICbAJsAmtCcMFhwmrCYEJrwmuCbIJfQmtCYIJhgmwCYgJhAmxCYUJrgmvCasJrAnrBeoFpgmlCaAJ8QWyCbAJ7AWvCbIJiwmBCYAJqwmACYEJ6wWrCa8JrwntBesFsQmsCeoFBAbmBegF5wXuBegFeAnvBecFaAQMBngJuAmzCVgJSwlKCSQKwgm2CckJRQoYCjoKxwk5ChgKvAm+CcEJugliCbwJPAkqCSkJQwpFCkQKywnDCcUJxwk9CjkKXwrKCcEJygnFCcEJwgnJCcYJzgnQCdkJ0wnPCdIJ1gnZCdAJ3wnXCdkJ2QnWCd0J3QnjCeYJ5gnfCd0J4QnLCdwJ5QngCd8J7wn4CeoJ9An2Ce4J9Qn5CfIJ+gn+CfMJ5gn8CfYJ9AnmCfYJAQoGCgQKAQoDChEK5AnFCcoJ5gnjCfwJygniCeQJYQrDCcQJGwofChoKHwobCiEKHgoaCh8KHgpHCkgKHQocCiMKRglICUcKJwo4CigKQglWCiAKDgoWCiIKFgpTCiIKMgooCjgJIgoPCg4KQgpECkUKLApUCi0KLAouCisKKgouChYKFQoNCg8KDAoVChQKOwo1CjQKNgpFCjoKEgonCiQKOQo1CjsKIwpICkYKMAkrCToJQwk0CTUJQAlBCTwKPwo6CSAKHQpGClEKQgk5CUkKRApACUMKRQlHCkgJRAk7CUQKIQpGCR8KnAM/BbAIsAhKCrQIPwogClYKVgpXCjUKUgo0ClcKNQpXCjQKDwoiClUKSQobClUKUwpWCkkKLQpXCi4KJgokCicKPgpRCjQJXwq9CcYJaAllCb0JGgoPChsK+Qn7Cf8JLwoyCjgJPQrHCUMK8QnoCesJ6QnzCfQJ7QnxCecJ/Qn1CfgJPgpBCkAKNAlDCT4KIgpTCkkKFQoaChkKMwowCi8KVAoxCjAKFAoZChwKFAocChcKKQo4CSgKWgo6ChgKNwpZCikKOQpaChgKXQo2CjoKXgpYCjYJKQo4CjcKWApeClIKOwpeCloKXgpdCloKNwpbClwKEwoSCh0KEgoXChwKdApUCiwKXAlOCU8JUglOCQoKUglWCU4JtgkJCrkJWgm1CVAJtwlLCbQJUAkJCggKVQkHCggKWwlQCVMJUglRCVcJCApTCVAJCApUCVUJwAnCCcYJZQloCWYJXwldCV4JYglhCbwJvgm8CWEJxgm9CcAJwQm+CV8KLAorCnQKJgooCiUKEQoqChYKCQpQCbUJ3AnRCeEJ0QnXCeAJ3AnYCc8J1QnTCdQJzAnPCdMJzwnMCdwJ2AnSCc8J0gnaCdsJ3AneCdgJ5AnaCdgJ3gncCcsJywnFCd4JwQnFCbwJxQm6CbwJYAlfCWMJYwlhCr8JYgm6CWEKuwm/CcIJuAlYCcIJSQlcCVgJWwlNCUsJVwlOCVYJ3wnmCeUJ/gnmCfQJ9AnzCf4J+An3Cf0J9wn2CfwJ+An1CeoJ6gnyCesJ9wnwCe4JYAr6CfMJ4AnhCdEJNQkgCScJEgkeCQwJAAkUCSAJFAkACQEJBAkMCQMJ7ggDCfYI7gj2COQIAQndCOYI5AjWCOUI3QjHCOYIwQjACNEI0wjACMgItgjKCNIIswitCKsIqQizCKsIrgiyCKkIrwiQA5wDuQi8CMIIvAi5CLgIuAi1CIUIsQiFCLUICgpKCUwJvgloCb0JyQlfCsYJXwlkCWcJ0wnWCdQJ7AlgCvMJ8gnsCesJ+gn5Cf8JywnhCcMJuAnICbMJCwoUChIKswnICRQKyAnDCQwKDArgCQ0KDQr/CRAKJQq1CbcJygnJCTAKaAplCmcKZglkCWUJYQlnCWYJYQleCV0JbwoCCm0KcApoCmcKAwpwCnEKTQlMCVkJYwpvCmYKbQpmCm8KBwpRCVMJTwlXCVUJagptCnIKcgoCCnMKaApuCmMKcgoDCnEKagpxCmsKTwlOCVcJBAoACm4KbwoACvsJ+wkCCm8KBApwCgEKcwoCCgUKBgoQCgAKKwoqCmIKEgpKCQsKyAkMChQK4QkMCsMJDAoNChUK5QkNCuAJJQq0CSYKBQr9CWIKdAr9CfwJMQr8CeMJMArjCcoJdApiCv0JXApbCjcJRAlBCkMJMwk0CVEKLQk6CSsJLAkuCT4JHwk+CS4JUAo0CTMJNQknCSIJIgkUCRcJFwkUCRUJAQkVCRQJ+AjmCN4IxgjKCJcIvAjDCMcIwwi8CL0IuAi9CLwIZwOxCJ4DsQg/BZ4DPwWxCLAIsAi1CEoKuQhLCrUIwghMCksKzgjJCLcIzgjUCMkITgrdCAAJAAlPCk4KTwogCVAK0wnNCcwJ1QnQCc4J8QnrCewJ6gnoCe8J7wnoCe0J7QnpCe8J7QnnCekJZwplCmwKtgiXCMoImgi2CMgIyAjACJoIhAjECM0IwwjNCMsIywjHCMMIzgitCNUI1AjbCMUIxgjbCNwI3AjKCMYIzwjRCNoI2gjQCM8IzAjQCNgIzQjYCNkIywjZCN4IxwjdCMIIuwjWCLoIzwi/CL4IyAjSCNMIEAZgBV8FTgBLAJsFbglhBHAJDwABAAAAAgABAA8AAwACAA4ACgAJAAgADAAEAAUADQAGAAwAAgAPAA4ACgALABAAFgARABIAEAARABkAGAAbAA4AHgAXABkAigAYABoAGQARAB4AEQAWAB4AHgAWACQAJQCKACkAIAAbACsAGwAfACsA4QDiACUAWgQuADQAMgAtADMANgA9AC0AiQUzAF0EMwAtADQANgA1AD0A5QI5AE0AOgA+AEMAQwBCAJcFlwVCAEQARQBBAE0ATQA5AEYAOQBHAEYATQBGAEUATgBFAEYAPwDlAk0APgBCAEMAQABEAEIAUwBRAEUAUgBUAEQARQBOAFMAPwBPAFIAUQBTAFkAQQBFAFEAWABcAFIATwBaAFIAdwB6AIAAcgB6AHcAVwBZAFsAcgBvAGIAYgBbAF0AXABhAGMAVgBdAFsAVwBbAGAAWQBTAFYAYQBnAGgAXwBgAHAAcABiAG8AeABwAG8AawBmAF4AZwBuAHEAXwBwAG0ASwBOAEkAbgB2AHkASQBIAEwAeABtAHAAdABrAGwAfAB0AHUAeQB+AIIAeAB3AIAAdgB/AH4AbQB4AH0AhwCFAIEAfQCBAIUAhgCIAH4AgQCAAIcAOwCMAEcAmwCWAJcAoQCkAKIApACmAKIApgCkAKMAywDtAKMAnACXAJ0AlQCaAJkAlgCnAJgAlQCoAKoAlQCqAKcApwCqAKkAqACrAKwAqQCuAK8AqgCsAK0AqgCtAK4ArgCwALEArACzALAA6wC1ALQA2gC4AGkE3gDcAMEA3wDeAMAAyAC9AJIAqACVAJQAqwBnBMcAqwDHAOYAIQAcACAAHAAMACAACQAZABcAGQAJABAADwAXABgA7ADLAJ8ApAChAMsAlACZAJIA5wBpBGgEzQBnBKgA0QDSAM4A6QDUANAA0gDTAIwE1gDXANMA1QDWANEA1wDYANMA1gC6ANoA5wDbAGoE1QC5ALoA3QDFANwAKQAnACgA6ADBANwA4gDhAN8AvQCRAJQA4QDjAN4A6gDQAM8AwgDoAMMAzQBrBMwA3gDdANwA2ADZAOkAxQDEAMMARwBKAJoFRwCMAEoAngCNAMkAoACeAJ8AmgDsAJkAmgDtAOwAywDsAO0AoQCgAMsAsADrALQAxADFAOUA0wDpAOoA2gDnAGoEsAC0AEUB5ADEAOUACgAIAO8ABgAHAO8A8gAGAO8AAwAEAPEAAQDuAPAACAAAAPAA9wDxAPIA7gDxAPUA+ADyAPMA+wDzAPAAAAH6APQA+wD6AAAB/wD4APkA/AD0APUA9gD3AP0AAQH0APwA+wAGAQcBBgH7AAAB/wD5AAcBAgH8APUAAgH1APYAAgH2AAMBAwH9AAgBBQH/AAsB/wAHAREBAAEMAQYBAQH8AAIBCgENAQIBAgENAQEBEQEPAQsBDAETAQYBDQEXAQEBFwETAQwBBgETARIBCQESAREBEwEXARgBFgEXARoBGQESARgBFgEaARQBDwERARkBFQEUARABFAEOARABIAAMABsAJQFAARwBKgElASYBJQEcASABHAE5AR0BOQE0AS0BIgEdAR4BjAEuAS8BLgE4ATYBJgEnASsBJgEiAScBHgE6ATsBjAEvATABLwE9AT4BNwGFAT4BHgEjAScBMAExAYsBIwEkASgBOwE8AR8BKAGiAaMBMQEyATwBKgEhASUBIQEbAUABSwFTASsBQgGmAKUAQgGlAJ0AVAEsASkBqQCvAFEBUgGYAKkAUgGXAJgAUQGvAEcBUAFRAUgBRwGxAEYBLAFPAU4BRQFGAbEATQFQAUwBVAFDAUQBUwFCAUMBLAFUAU8B5gJTAVQBQgFTAWsGSwErAVUBKAGjAVUBKwEoAVUBRQFwBlYBTgFNAUwBSAFHAVcBLAFOAVkBTAFIAVwBVwFGAVsBWAFMAV0BRgFWAVoBXAFhAWABYwFiAe0CVwFkAWEBZQFmAWMBWwFnAWQBaAFmAWUBaAFqAWYBWgFrAWkBawFqAWgBbAFtAWoBIQEqAVkBXgFYAW4BegGNAX8BbwFeAW4BjgF5AXIBjgFzAXkBbgFdAXABeQGKAYkBbwFuAXYBbgFwAXQBcAFgAXgBiQF7Ae8CdAF4AXoBhAF7AYUBdAF6AX4BewGEAYMBdwF2AYEBdgF9AYABfgF/AYcBewGIAfECgAF9AYYBigF8AT8BhQE3AYQBhQE/ATEBeAFxAY0BdgF1AX0BPwGFAXsBOgGMATABQAFBATkBMAGLATsBdwEzARsBMwF3AYIBcQF4AWABhAGRAYMBNAGPATUBNwGQAZEBhgF+AZUBkgGVAYcBfgGHAZUBNgGTAZABQQGUAY8BgAGGAZICMwGCAZkBOAGXAZMBggGBAZgBjwGWATUBlAEzAZoBlAGbAY8BkQGcAZgCmAGAAZECnwGhAZ0BnQGeAaoBnwGoAaEBnwGqAagBnQGhAaUBngEkAaoBoQGnAaYBngGjAaIBqgGpAagBpQGhAaYBpAGrAaMBqQGqAa0BqAGvAacBqwGgAbIBoAGlAa4BSgFVAasBsAFKAbIBsgEvA7EBSgGwAUkBPAGtAR8BWwK1AcoBwwFeAs4BwwG4AbYBxgG0AbsBzgHAAcwBxwG+AcABtQHDAcwB0wHIAb8BvQHCAbwB0wHRAcgBzAG9AcoBvQG8AckBswFvAl0CxQHSAdQBwwG2AV4CXQK6AbUBuAG5AbQBxAHLAdEB0AHPAdIB1AHSAbsBvgHHAdMBwQHAAb4BWwLJAc0B6wHgAd4B3AHiAd8B9AHqAdgBZAL4AdcBYwL2AeQB7wHlAecB5wHoAfMB2QHqAfQB7QHsAWIC5gHvAfEB+AHnAfQB9gHjAdwBZALvAfgB3wHrAeoB6gHbAdgB1wHbAd0BYQL2AWMC4wH2AfkB6wHeAdsB/AHuAe0B7QFhAuwB8gH6AfEB9QFjAvoB7gH5Ae0B+QFhAu0BZQL8AfsB8gFkAvUB7AH1AWQCEQIEAgICBwIGAgMCHAL+ARkCGwIQAv8BCAIcAv0BBgIHAgoCAQIAAv8BDwIMAhkCFAIWAgsC/gEQAhsCGgISAiECJAIUAg4CGwIPAhkCCAIKAgcCBwIRAhACGQILAv0BBwL+ARwCZgIYAgACAgL/ARACIwITAhoCFQIfAhQCHQIgAhoCJAJmAhUCHgILAiYCJgINAg4CJgIMAhcCFQIhAhICFgL9AQsCFQISAh8CJwI1Aj0CPwIoAikCQgJBAjsCQQJDAjwCaQIuAjECNAIzAjkCPwI6AjQCNAI5Aj0CKQIrAi8CKgIuAgkCNAI1AigCYAItAjUCNgI8AkMCLgInAjECZwIJAi4CLAIoAjUCLgIqAicCKwIpAigCOAJnAjcCMAI4AjYCMgIzAkICMwIxAjkCPQIxAicCSQJIAk8CVgJJAk8CRgJMAk0CSgJOAkwCTQJIAlICRAJUAlICVwJHAkkCSQJEAkgCUgJUAlMCSwJZAlECUQJXAlYCSwJWAk8CVQJXAlACTgJKAksCTgJPAloCWgJMAk4CWgJNAkwCWgJPAkgCWAJQAlECUgJIAkQCUQJQAlcCXgK2AbQBswG1AVsC9AHYAfgB8wHkAfcB3AHaAfYB/QEcAhkCDAILAhkCGAINAhcCJgIXAg0CJgILAgwCOgJCAjMCKgJgAl8CxAGzAc0ByAHJAbwByAG8AcIB0AGzAc8B1gHRAcYBywHNAckBxwHGAdEB8QHwAekB+wFiAmQCCAIWAhICBgIKAh0CHwIWAhQCHwISAhYCCgIIAiACBQIjAiICDQIYAiQCOwJpAjECQAJpAjwCZwJAAjcCLwJoAjACOgI+AkMCawJqAu4BLQJsAiwCagLVAe4B0AHFAW8CawIdAhMC1QFwAsUBeQL2AooCdAKMAn0CjAJuAn4CfQKMAn4CjQKGAosCuQHVAdQBZQLdAeEBCQIlAiMC1QHjAe4BBAIFAgECOAIlAmcC4gHcAeMBkwKSApUBkwGPApAC/AKIAZgCmQGYAZYCmAGRApUCkQKSApcClwGUAo8CkwKXApIC/QKYApsCmwGZAo4CkQKXApoClQKRAp4CkQKaAp8ClAGdApkCmwKYAqUCmQGWAqICpQKYApwBpQKcAZACngKfAqMCpgKjAp8CjwKgAqECogKVAqgClQKeAqgCmgGZAakC8gKqAqMCnQKaAacCqAKjArAClAKtAq4CoAKuAq8CmQKrAqwCswKlAq8CtAKdAqcCnQK0AqsCsQKlArMCogKoArICsgKwAr0CvAKpAqICqwK0ArUCogKyArsCrgK6ArYCwgK0AqcCtALCArgCtAK4AuwCtwKnArwCrQK5AroCvAK7AsACuwK9AsMCvgK2AsQCxAK2Ar8CwgK3ArwCvALAAsUCugLJAr8C/gK+AscCyALCAsYCwALDAs0CxQLAAs0CzgLNAsMCwgLIAsoCXAKMAuIB4QHgAQMCYAIJAgUCzwLLAsoCRgJTAtICRQJGAtECVQJ6AkcCWAJFAtUCegJVAlAC1gLTAlAC1gLXAtMCgwLSAlQC2ALXAtUCewJ6AtMC1wKCAtMCgQLZAnsCgALaAtQCgQLbAtkCgwLkAs8CiQL5AtwC1QG5AeIB1QFqAnACZQIGAh0CeQLeAvYCLwLfAnMC2wLcAvkC2AL3AoICdwL3AtgChAJ3AtgC+ALPAoUC7ALqArkCowCbAJwAnwCZAOwAnwCTAJkAUQBQAEEAXwBeAFAAbABfAG0AdQB9AHwAfQCFAIQAfABzAHQAZgBlAFoAQQBQAE8A5QI7ADkAJgHmAikB5wI6AR0B5wLoAjgB6QLoAjUBnQClAJwAyACZAJMAkwDJAMoAXgBfAGwAbQB1AGwAewB8AIQAawB0AHMAagBlAGYAPAA7AOUCigAaAIkAGgAiAIkAVAEpAeYCHQEiASABlwE4AegCjgIAA+kCYQFjAe0CZAFlAWMB7gLvAo0B7wLwAn8B8ALxAocB7QLuAnEBkgHxAvwCkgH8Av0CmgL9Ap8CvQLzAvQCwQL0AvUCBAKGAo0CawIlAnICcwJyAmgC6wHfAXQCjAJ0At8BjAJcAm4CbgK4AboBaAIlAjgCXQJvArcBbgJ8An4ChQJ8AvgCzgL1AogCfAJuArcBtwH4AnwC+AK3AXcCbwJ3ArcBiQLfAogC3QKIAvUC4wLdAuIC4ALjAuECfwLrAuQCiALdAvkC2QLbAvoC2QL6AoAC2gLhAn8ChwKLAgMCjQKLAnkCiQJzAt8CcgJzAokC2wKBAngCZwFoAWUB+wKJAe4C7QL7Au4CnwKbAqQCpgKkArEC8gKxAvMC9QL+AuIChQLPAsgCbQJsAooCtQLsArkCtQL/AqwC/wIAA5wCrQKUAgADjgKcAgADAAOUApcBhAKDAvgCgQLTAoICewKAAnoCfwJ1AtQC5ALJAuoC6wLMAskC5ALqAssC4gLHAuMC4wLHAsQC0ALIAsYCuALKAssC4wLEAr8CvwLhAuMC4QLMAusCxgLeAtACxQL2At4CzgL2As0CagECA2YBfAEBAz8BYwEEA2IBAQMyAT8BZgEKAwQDZgEFAwoDBgMBA3wBAgMLAwUDBAMKAwkDAwMMA3MBAQMPAwgDCAMNAzIBAwMTAwwDDAMOAwYDBgMOAw8DKQgzCAsDCgMSAxEDDAMTAw4DDwMWAxQDCAMUAw0DEwMVAxYDBQMaAxIDCwMzCBoDDQMYAxcDGgMZAxEDMwgdAxwDFgMfAxsDFAMbAxgDJAM2AxUDFQM2Ax4DFgMeAx8DHgMjAx8DGwMgAxgDHAMZAxoDHwMoAyADIAMlAxgDJgNDAyQDrAGtASkDMgEHAykDKgM1AzADEAMXAyoDMAOnASoDLgMiAysDpwEsA6YBEAMqA68BKgOnAa8BMwMuAysDLwMuAzMDpwEyAzEDBwOvASkDrAEpA68BMgM0AzkDMgOnATADPQMtAzQDpgEsA64BLgOuASwDIQMuAzEDNwMrAyIDIQM5AyIDFwM6AzUDJQM6AxcDOQOaAzsDJgMkAxkDMAM9AzIDIwMeAzYDNAOZAzkDOQOZA5oDKANuAyADQAM/AyYDJwNAAyYDPwNDAyYDJwNHA0ADJANDAz4DQgNGA0UDSANKA0kDTANPA0sDTQNQA08DTQNRA1ADTwNUA1MDSgNYA1IDUQNVA1QDUQNWA1UDTgNXA1YDWgNZA1MDWwNaA1MDVQNcA1sDXwNeA1kDYQNdA1IDYANfA1sDZQNkA18DaANiA10DZgNlA18DVwNnA2ADXwNkA2MDZANqA2kDbANrA2YDcANyAzwDbgN0A3YDcgN3A3MDdgN1A3ADeQN7A3YDfAN9A3cDewN6A3UDegN8A3IDeAN+A3kDegN/A3wDfgOAA3kDfwOBA30DeQOCA3sDPgNJA28DSQNSA3gDYgOAA34DiAOHA5oDhwOGA5sDhQOIA5kDiwOjCIYDjwOOA4sDkQOTA40DkwOUA4wDmAOQA4oDjwOSA44DlAOVA48DkgOYA44DnQMqBZwDnwOhA6IDQgNEA0EDXQFfAXABfQORA4kDdwOJA4UDgQOWA5EDYAFhAXEB7QJxAWEBYgGOAfsCCQMRAxMDGQMkAxUDQQNEA0gDWQNhA1gDXgNoA2EDaANeA2MDpAN7A4IDlAOTA6UDewOkA4MDogOhA6YDNwU2BaIDegODA38DZQOqA2QDaQOrA60DqgOvA2oDYgOsA4ADrANiA20DgQN/A7IDgwOyA38DtwOrA7gDrQO6A7kDywO9A8cDwQPAA84DvQPLA9kDxQPNA78DvAPZA8oDxQO+A8wDxAPQA8MDuwPSA8cDxQPMA9YDwQPOA9gDzAPIA9cD1wPJA8oDwgPaA9ADwwPUA9ED3gPLA9UDywPeA90DOQXBA98D2wPWA+ID4gPWA9cD5APXA9kD2wPjA80D3APoA+kD5APyA+ID6wPmA9AD1APlA+AD6APcA+AD5gPlA9QD0gPpA+ED5wPiA+0D3wPYA+8DOgXfA/AD5wPuA+MD6QP2A/UD9AP4A+4D8gP5A/cD5QPzA+wD5wPtA/cD/APoA+wD9AP3A/8D5gP7A/MD8APvAwAE+QPyAwIEOwXwAwEE3QP+AwIE6AP8A/YD+QP/A/cD+QMFBP8D6wMGBPsD8wMDBP0DBATeA/UD3gMEBP4DCAT8A/0D9AP/AxME+wMHBAMEBAQMBP4D+QMCBBEE9gMLBAoE9AMNBPgDDAQRBAIE/AMIBAsECwQUBAoEBgQXBAcEAwQSBAkEFAQIBAkEFQQEBAoEAQQABA0EGQQUBAkEFQQKBBsEBwQYBBIEHgQdBAwEDgQRBCAEHAQbBAoEEwQfBA0EHQQgBBEEGQQcBBQEIwQWBA0EEwQFBCIEIwQ8BRYEDgQiBAUEFwQlBBgEEgQsBBoELQUlBSQFMwU1BQUFLwQoBDMFKQQoBB4EKQQtBDMEKgQxBCwENQQjBB8EIQQiBDQEJQQ3BCoEMQQyBCwEKwQsBDIEIgQ4BDkE+AQGBQMFOAQiBDAEGwAFAAMACgAQAAkATARKBEAEQwRHBEgEQgQ7BEsERARMBEAESgQ8BD0EUARXBFUEHQUfBR4FWQSrBKcEUARIBVcEUwROBFQEVwSpBKsEZQQdABIAOgBdBDMALgA6ADQAMgAzADEAOAAxAC8AMAAvADEACwAHAA0ADQEKARoBjgBKAIwADABbBA0ALgAUAFwEiwC9AJAAYwQrAIsAKwBjBCEAiwArACwAYARhBI4AOwA8AF4EZATKAF8EjQCPAGEEJwCJACgALAAlAOIAiQAqACMAtgCLALwAIwAqACYAvQCLALYAWwRlBBAAXAReBDwAZQRbBBQAHQBlBBQAYgRfBDsAjAA7AF8EZwSMBMcAzQDOAGcE5gDHAGYEXgRkBGIEXwTJAI0AyADKAGQEZAReBGMEyABkBJAADAAGAAQAEAEIAQQBBAEIAf4ABAAGAPIAigAlAB8ADAAcAFsEZQQSABAAFgEYARcBFQEYARYBBAEFAQ8B/gD4AAUB8gD4APcAXgRcBCEAXQQ6ADcAPgA6ADwARwCaBUgAPADlAj4AHAAhAFwEawldBDcAUgBaAFgAYQBlAGcAbgBzAHYAgwCGAH8AcwB7AH8AbgBqAHMAZQBhAFoAUgBAAD8AvgC5ANUAnwS8ACwA4gDgAJ8EnwTgALcAnwS3AL4AmgRtBHIEbAS8AJEEbgRzBJsEjQSRBLwAcAR4BHYEcQRsBG4EbQRvBHYEdQRzBHwEfAR9BHUEbgR+BHwEfQR4BHQEhgSFBH0EhgR+BJAEkAR+BHsEkwSCBIEEiQR7BIIEhwSGBHsEhQSHBIgEeQSRBIEEjATPAGYE4QApAOMA4wApACgAIwDkAOUAdQR0BJwEiQSHBHsEhwSFBIYElQR9BIUEkgSVBI8ElQR2BHgEegR2BJUEiQSIBIcEhASWBJgEmASTBIEElgSUBJcEigSUBJYElwSIBIkEiQSTBJcEggR/BHkEmASBBJEEhgSQBHsEjwSFBIMEbQSaBG8EmgRyBJ8EkgSOBHcEmQScBHQEmwRzBJ4EmQRvBJ0EcQRuBLsAmgSfBJ0EkQC7AG4EoASeBHMElASKBIMEjgSSBIsEawSgBL8AigSWBIQEdwR2BHoEdgR3BG0EuQDgAN8AugDfAMAAuAC6AMAAaQS4AMEAaARpBOgAswSlBKMEowShBK8ELwW0BC0F/QS0BC8FtQSwBK0EtAQgBSUFvAS+BLoExgRNBb8EuwTHBMYExgTHBMwEywSwBMME1ATfBM8E0ATYBNYE1ATVBN8E1QTdBN8E0ATeBNgE6wTcBOAE4wTcBOQE5AToBOME6gT3BOkE9wTqBOcE5ATrBOYEHQUsBSsFSwVRBFIETgRPBFQExwTlBMwELwUdBRwFIgUoBSUFAQUABQUF/wQDBQQFKAQpBDMEMgU5BDgEKQUzBCYFLwQxBS4E/AT3BOcE+wTnBPUEFQUnBBkFEgURBRQFEgUYBRAFEAURBRIFDgX8BBEF9gT0BPoE8wT4BPoEHAUhBS8F+ATyBAIFOQQyBTAFJAUlBSgFNQQwBUAFJgUoBSkFMgUDBQYFMAUGBUAFNgQlBCQEMgQzBC0EMQQkBTIENwQuBSoEMwUzBCkFLgUtBTEEOAQ6BDQFNAQ5BDAFOAQ0BTIFQAUCBSsFKgU/BZwDnwOiAzYFAgVABQYFMwQkBSYFBwUIBQsFPQU+BRsFAQUFBTUFEwUzBSkFEgUUBT4FDAULBQgFJwUkBDUEIwULBR8FqQRIBbIEFwUZBQkFFAURBfwE3ATrBOQE9gT6BAAFGQUXBRUFNQX7BAEFzwTbBNoE2QTcBNAE2wTPBN8ELAU2BCcFNQUzBRMF/wQABfoEXQUYBScEQgUZBScEJgQnBBgFQQUYBRIFDQUMBRkFQwX9BCEFHgUNBUIFIgUgBUMFRAUhBRwFGwUiBRoFPQVHBUEFRgUmBEEFEgU9BUEFJgRFBUIFGgVDBUcFRAVGBUcFHgVFBUQFIwUCBf4EGAUWBQ8F4gTdBN4E8ATxBDwEoQRDBDsERwRDBKEEQwRBBEIEPwTxBEIEPwRCBO8E7QRHBKMETAREBKIETAQKBUoETQRGBEQERgTsBO0ErwSnBKsEUQSmBFgETwROBFIEqQSxBLMErASyBEgFrQSuBLYE+QQHBSMFCwUjBQcFAwX/BPgEBQUEBTQFRATtBO4EPwTvBD4EyATKBMIEwwTFBLcEvgTEBMMEvgRNBcQEwwTIBMUEtQTIBLAErASoBLAEpgStBLAErwSuBKoErgRLBaoErQSmBEsFOwSkBKEECgUIBUoESwQ7BEMETQXMBMsEzARNBcYESQXgBNkE0ATTBNkE3gTVBNgE0gTaBEkFSQXaBOEExQTCBLcEwQTJBMcEJQQQBA8E8QMPBBAE+AMABO8D7gPvA9gD6gPTA88DzQPYA84DwAO/A80DsQOuA88DvAODA6QDlwOmA6EDkgOVA6EDmAOSA58DnQOcA5ADqAOuA6kDqQNrA6MDoAOjA2sDngOgA2wDpAQ7BPEEvwRNBb4EpQSxBLIEtwTCBLkE0QTSBEoFvwS+BLwEwgTNBMkEuAS9BLcEuAS8BL0E2ATVBNYESgVJBdkE5gTnBFcFBwU8BAgFtgTyBPgEtgTzBLUEogQXBQkFpQRdBRUFTAUQBQ8FywTMBLIEUwRWBFUEVgRYBFUEUwVSBVEFWgVcBVQFUQVSBegEQARKBD0EWQVYBU4FUAVXBVoFTQRABD4EPgRFBEYEUAVaBVQF7ARGBEUETwVOBVAFSQRBBEgEWwVXBVAFWAXmBFcFVAVcBVIFVAVSBVMFWQXoBOQEWgVXBecE6gTpBFoFXAVaBekE9QT0BPYE9AT1BOcEPAQHBfAE8gSkBPAE8gS2BKQEygS1BPMEFwWiBBUFFgXlBA8FzAQWBV0FDgXpBPcE6QQOBUwFLAUdBTcENgQsBTcEIwQ1BCQEPAUjBCQEJQQXBBAEFwQGBBAEBgTrA/oD2gPTA+oDtgO1A5YDqQOxA68DrwOqA6kDawOpA6oDKgU2BaMDqAOjAzYFNwWuA6gDpQOWA7UDsAOlA7QDsAO0A74DOQXPA64DzwM5BToFOwXxA88DOwU8BQ8E1wTRBNME0wTWBNcEzwTSBM4ETwVTBVEFUwVPBVUFVQVUBVMFVgVQBVQFggOzA6QDswOCA4ADuwOAA6wDuANqA68DsAO/A5cDvgO1A8gDyAO1A7YDsgPKA8kDygOyA7wDswPHA70DxwOzA7sDwwO3A7gDxAO4A8IDrgM4BTkFpwOmA8ADOAWnA8EDwgOvA7EDugOtA7cD7gACAAMACwDvAAcAaAVjBWQFagVsBWUFbgVvBWwJEwBvBW4FbgVwBRYAcgV6BXEFfQV8BXoFJAAWAHAFvwVyBXkFvwWCBYAFjAV4BXcFdwUwAIQFjQWIBYkFigWGBYMFiAWNBYMFhgWKBYUFiwWDBYYFiwWMBYQFiQWIBTMAiQWOBY0FiQWFBY4FigWOBYUFjQWOBYoFlAWVBZgFlwWTBXcJNwBDAJcFlwVEAJgFmwWZBY8FTACQBZkFSwBMAJkFmwWdBVUARABUAJ4FmAVEAJ4FoAVVAJ0FnQWbBZYFegC5BYAAXQCgBZ0FXQBWAKAFoQVcAGMApQWhBacFpgVdAKMFVQBOAJsFpwVjAGgAaQBkAKYFpQWnBaoFrwWmBaMFpQWqBagFqQWsBaIFqgVoAHEArQWvBaMFqAWqBasFrgVxAHkAegCzBbkFsQWyBawFtwW5BbMFtAWCALgFtAV5AIIAtwWzBa0FvQWHAIAAvQW5BbcFggCIALwFvQW7BboFwAWaBUoAkQWVBY8F2gXHBcYFzAXGBcsFyQXIBc4FxQXEBfQF1QWhANYF1gXYBdcF0wWgAKEAxgXMBdoFzAXNBdoFyAXJBdsFxwXaBd0F2wXKBd8F2gXbBd4F3AXdBeEF3QXeBeIF3gXfBeMF4AXhBQoG4gXjBeUF4QXiBeQF4gXlBeQFCgazALIAAAYBBucF7wUCBgMG7gUDBgQGwgXFBfQF4AV1CdwF8gV1CeAFbQVuBWwJcQVwBWwFawVyBXEFbQVsBXAF2AWiAKYA1gXXBdUF0gXTBdQF0ADUAA0G9gX6BfkF9wX7BfoF+wV5Cf0F+gX9BfwF+wX+BXkJeQkBBgAG/QV5CQAG/wX9BegFCwbDAMQAAgbvBQwGfgUFBr4FBgZ/BYAF+AXQAPcFBgYIBn4FxQXLBcYF8QXDBcYFdgnHBdwFAwYGBgcG8AUIBgYGCgbkBbUACwYMBsIA8AUJBggGegnbAAEGDQbZAP4F5AXlBbUACAYJBgUG0QXSBcEF0QWeAKAA7QXsBfkFewW+BQUG0AANBvsF8AUCBgsGDwZmBWQFEwZiBWEFFQZlBQ8GEQYSBmEFEAZeBWUFFgYRBhAGGQYaBhMGFwYYBhIGFQYWBhAGFwYSBhEGGgYbBhQGHQYeBhcGIgYcBhUGHAYdBhYGIgYVBhsGHwYYBhcGIgYkBhwGKAYdBhwGLQYeBh0GLQYdBikGJAYiBiwGLgYrBiMGIgYjBisGMgYhBicGKwYsBiIGHgY7BioGKgYvBjAGJAYzBigGJwYxBjIGKwYuBjQGLAYrBjQGNwY0BjoGOgY1BjcGMwY0BjkGNwY5BjQGOgYyBjEGOAYpBigGLAY0BjMGMwY5BjgGNgY1BjAG6QXEBcMFdgVnBXUFZAY9Bl8GZQZfBlkGTAZLBkcGSAZHBj0GPQY+BlEGXwZRBloGSwZNBkoGUgZTBmMGUgZjBlwGcwZrBk4GQwZEBkAGPwZABmAGqQaoBlQGVAabBp8GTgZEBkoGQAZhBmAGqAZVBlQGSwFOBmsGRQZBBkAGqAZWBlUGVgZdBlUGcwZOBk0GQQZiBmEGxAbDBkUGYgZXBlYGVgZXBl0GSQFqBnUGTgZJAXUGTwZLBkwGSQZIBkIGZAZlBlgGUAZzBk0GZwZmBtkFbwbjBd8F5QVoBnAGaAblBeMFcgZxBsoFdAZuBnIGaQbjBW8GaQZvBnEGbAZxBm4GawZzBmcGcwZQBmYGSwZPBnQGcgZmBnQG2AWmAEIBZwZCAWsGdQbEBkUGdQZFBk4GeQZtBm4GeAZpBmwGewZuBk8GdgZoBncGfAZ5BnoGfAZsBnkGgQZ+Bn8GgQZ/Bo8GggYLCIAGhAaBBoIGhQaCBoMGdgZ3BoQGDAiGBocGigZ2BogGigYMCGwBbAEMCIkGgQZ4BnwGigZWAXYGSQZ9BnsGTAZ7Bk8GiwZ6Bn0GjgZ8BosGlAaMBo0GlwaRBqwGkwaLBowGkgaOBosGlgZ/Bo4GGQiaBqcGmgabBpcGngafBpsGnQaWBpIGqwaZBp0GoQaUBpUGoAaYBpQGXAZjBp8GpQarBp0GDwimBpoGpAaYBqAGXQacBpcGmwZUBlUGmAaTBpQGjQZ9BkkGPAZYBpUGogaVBlgGnAaRBpcGXQZeBpwGfwaWBo8GngavBqMGXAafBq4GrwauBp8GsgadBqQGWwZcBrUGsgalBp0GDwi5BqYGZQZZBrAGrwa1Bq4GtgakBqAGuAaiBlgGpga5Bq8GtwahBqIGWgazBrAGtAa1BrsGugZYBrEGvQa+Bq8GvAagBrcGwAbCBr8GwgbJBr8GvwbMBsEGvwbJBswGwAbOBsUGwAbFBsYGwAbGBsIGxwbIBsIGwwbEBsEGxAbNBs4GywbPBtAG0AZGBswGwwbMBkYGyAbUBskG1AZICMoGzgbRBtIGzQZqBtEGxQbSBtMGxgbTBscG1QbSBtEGsAHVBmoG0AbPBmIG8AaHB4UH7wbXBtgG9QbYBvEG3wbXBu8G3gb8BtsG3AbgBtYG2QbXBoYH5AbyBuUG8gbxBocH4wbsBusG+wbsBu0G8AbhBvIG7gb3BuEG5wbxBtoG2AbZBvEG3QaHB/EG9AbuBoUH+gbtBvMG3waGB9cG2gbZBoYH+gbzBugG9wb4BuwG6Qb5BvYG3wbpBuoG9wbjBuUG4gbmBuUGBAcFBxEHGgeIB/4GGAcKBw0HGgcQB/8GJQcUBxMHIQcKByIHJAceBxsHAgcJBxwHBwcABxAH/gYBBxAHIAcfBwgHIAccBwkHEQcQBwEHjQcXBwsHIQciBxYHHgcjBxsHGQcSBx8HGQcgBxQHHQcjBx8HHQcbByMHDwcMBxYHiweNBx0HiwcSBxkHFQcWByQHIQcMBw4HDgcKByEHLQcvBzsHQgcpB4kHSgczBzAHRAdABycHKgcrBywHKAdBBzcHQgdNBzgHNAdABz4HJwc5B00HQQc6BykHSAc8B0MHNgc+B0sHOQcnB0AHKwcwBywHiQcxB0QHMgcpBzoHiQcpBzIHOgdBByoHOgcqBy0HSgdJB0MHjgcoBzUHSwc+Bz8HPgdGBz8HOQc0BzYHQwdHB0UHNQc2B0sHSQeOB0gHNwc4B00Hjgc/B0gHVwdUB1UHZAdfB08HUAdhB1EHWQdRB2EHawdhB2wHYQdeB10HYAdqB2MHbAdcB2IHWwdYB2kHZAdaB14HZQdSBzMHZwdpB1gHUgeKB18HXgdQB1QHWwdPB1gHaAdnB2UHVAdRB1MHYgdpB2MHYAdjB2cHjwdZB2AHWwdcB10HWgdbB10HTwdbB2QHcgd+B4AHeAdyB4AHcgd4B3MHbwd5B3MHcQd9B24Hggd8B3oHfweBB34HdQduB3QHeAeAB3YHdgeAB4EHfAeBB38HfQdxB4IHdwd0B4QHcwd4B4QHdgd8B4IHfgdyB3sHgweCB3EH3AbWBocH4gbkBuYGhQeHB9YG5AbYBvUGHAf/BgAHBAcGBwUHCgcYB/8GHAcABwIHMgcuBzEHQgeJBycHQQcoByoHLQcqBywHTgc3B00HUgdlB4oHTweKB2UH+QboBtYG+QbWBuAG7wb6Bv0G7gb0Bu0G7wb7BvoGHgcIByMHIwcIBx8HBgcDB4wHAweLB4wHPAdAB0QHPgdAB0YHRwdEBzEHMAcrB0kHNQdLB44HKweOB0kHTgc2BzUHYQdmB2oHjwdgB5MHkQcHBxEHaAeTB2AHVQdTB5IH/AbqBpUH2gaQB+cGFAigB6EHrAenB54HpwesB6gHswewB6sHngetB6MHtAevB6cHoweQB5EHBgcuBwUH/AbeBuoGAwcGBwQHFAcJB/wGCQcCB9sGvga2B7UGtwe2BrwGuwa1BrYHvQe4B7YGvAe3BrgGsAazBrkHuwe8BrcGwQe+Br0GwAe9B7cHwwe3B7sHxAfAB7cHvwewBsIHyQe9Br4Hxge8B7gGwge5Bx0IxwfEB8MHuge7BsUHxAfHB8oHzge7B8YHwQfNB7YHzgfDB7sHzwe4BroGxwfQB9EHxQe2B80Hywe6Br8HvwfCB8wH1QfHB84HugfFB9QHzAcdCNIH1AfNB9cH2gfJB9YH2gfXB8EH2QfOB8YH2wfgB88H4QfVB9kH2AfbB8sH2AfMB9wHzAfSB90H3wfZB8YH5QfaB+IH5AfGB+AH3AfdBwoI3gfUB+MH6AfcB+YH5wffB+QH5wfhB98H7AflB+IH5gcKCOkH7QfvB9cH6AfrB+AH8AfuB+cH4wfXB+8H6gfjB+8HAAjiBxoIAAgECOwHngeRB5YHqAesBy4HVwerB7UHqwdVB5oHtQdWB1cHVgcvBzAHrQfpB/UH9gdvB24H+Ad7B3kH+QduB30H+gd5B/YHfwemB3oH9wd6B6YHqgf2B/kHogf8B6UHqQcXCPUH/Qf8B/8H/wcBCLIHlQcUCBMHmwelB6AHRQcxBwYHRQcGByYHMwdWBzAHTAeTB2gHoQeXBxQIPQdFByYHlgcFB6wHngenB68HrwetB54H/AcYCAEImwcVCPsHnwf5B/sHqgepB/oHswecB7EHsweSB5wHnQepBwUICgjeB+oHzwXOBdcFzgXNBdUFzQXMBdQFzAXLBdIF8wXFBcIFjwWQBZIFlgWcBZ0FnAWiBaMFrQWjBawFuwW2BbUFtQW2BbEFqQWrBbAFUAZ0BmYGQwY9BkcGPgY/BmAGBwipBlIGCAhaBlEGCQizBloG2QXQBc8FhAWDBYsFrAWjBaIFrAWyBa0FsgW2BbcFtwW2BbsFqwWpBagFpAWoBakFcgV/BXoFdAZQBksGSgZHBksGPwY+BkMGUQYHCAgIWgYICAkICQgeCLMG6QfqB/EHggaPBgsIhgaEBoUGqwYOCKoGpQYPCA4IjwYNCAsIpQYQCA8IxAcRCMAHEwgSCOEHAwgTCPQHOweoBy4HJgcTBxQImAeZB5MHEQeWB5EHTAc9B5cH2waRB5AH5waUB90G3AYVCOAG9gbgBhUIPQcmBxQIqQedB/gHswf0B7AHsQcDCPQHFgiqB58HFgifB9wGowcXCJQHAQgbCAMI/gcECAIIBQjyB50HsQeyBwEIAggBCBgIGAikBwIInQf+BwIIkgeZB5wHqAe0B6cHtQerB7QHnAeYB7IHmAf/B7IH/weYB6EHoQf9B/8H/QehB6AHoAelB/0HFQibB5UH3AafBxUIDQinBq0GqgYZCKcGDQitBgsIDwgQCLkGyAe+B8QH1gfIB8oHEgjWB9EHGwgaCBMIrQf1BxcIsweaB5IHHAjSBx0I3gfdBxwI0wccCB0IuQceCB0ItAa6Bx4IqgcWCBcImwemB6UHpAdwB20H6QfxBwUI8wewB/AH6gfvB/IHrQevB+gH7QfyB+8HBAj+B+0HrweuB/MHrgewB/MHiQaHBiAIhwaFBiAIbQGJBiMIgwaABiIIIAiDBiIInAYlCCQIbQEjCCkIkQYqCCEIIAgiCCwIVwYmCCcIJQheBisIKQgjCDAILQgqCDEIJQgrCDIIKQgwCDMIMQgkCDQIMAgvCDkIJAglCDUIJwgmCDcILgg4CDkIMQg6CDYIMwgwCDkIMggnCDsIHQMzCDkIOgg0CDwINAg1CDwIOwg3CD0IQQgyCEMIOwhECEMIVQhSCE4IJghJCFUIxwZKCEsIPggrA0UI1AZJCCYITQgzAysDTwhNCCsD1QaxATMDSwhKCFAISAjUBiYI0wbSBk0IyAZLCEkISwhSCEkIUQhOCFIIVAhMCE4INwhVCFYIVghOCEwI0wZKCMcGTwhQCEoIPghTCFAIOgg8CEAIVAhTCFoITAhUCFoIVghbCD0IWgieCEwIQAhBCF0IPwhGCEcIUQhQCFMIPghFCF4IRQhYCFkIWgg+CF4ImwM4AzsDmwM7A5oDNAMtA4UDcwOFAy0DOgMlA3ADcQNwAyUDcQMgA24DXAhfCFcIRwhhCCcDRghgCGEIIwNvA24DbwMjAz4DQQNIA0MDPwNCA0EDJwNjCEcDJwNhCGMIQghXCF8IRwNjCGcIYghfCGQIRwNnCG4IRwNOA00DRgNNA0wDRQNMA0sDRANLA0oDbwN4A3QDaghpCGwITgNuCG8IbQhsCHEIbghtCHIIbwhuCHMIVwNvCHgIcQh1CHYIcQh2CHcIcAhrCHQIcwhyCHcIbwhzCHgIVwN4CHwIdQh6CHsIdwh7CHwIewiACIEIdAh+CIIIfAiBCIYIewh6CH8IgAh/CIMIgQiFCIYIZwN8CIYIXQhDCIoIiAhdCIwIXQiKCI4IiQiNCI4IiwiPCI0IhwOIA40DhgOHA4wDiwOKA6MIiAiMCJEIjgiUCJEIjQiTCJQIjwiVCJMIlQiXCJMIkAiYCJcIlgiRCJkIkQiUCJoIiAhkCF8IoQijCKQIawiICJIIkgiWCHQIngiiCKAInQihCJ8InwikCKIIawhwCGgIoginCKAIowilCKYIpAiqCKcIigOQA64IpQipCKYIpgirCKoIZQhoCHAIpQiuCKkIYQhgCGMIXwhiCGAIsgiwCLQIoQidCJsDYghlCGMIPQiLCIkIiwg9CFsIjwhbCEwIXgidCJ4IoAioCJAInAigCJAIqAisCJgIZghlCGkIfgaOBn8GCwitBoAGrQasBoAGIgghCC0ILggtCDYINghCCDgIRghCCGAInQhZCDgDZwhmCGoIcAh5CHEIeQh9CHUIfQiCCHoIfwh6CIIItwinCKoImgiTCLYIugizCLQIuwi0CEsKlwi2CJMIvQiACIQIgwiHCL8IlgiZCMAIfgiWCMEIvgi/CIcImgjACJkIhAiDCMQIxQisCLcIrAjFCMYIuwjXCNYITApNCtcIzQjECMwIzwjQCL8IvgjBCNEI0wjhCMAI5QjWCNcI0wjSCOII0QjACOEI1QjkCN8I2AjQCOAI2gjgCNAI4wjUCM4I2gjRCOgI2QjYCOcI3AjpCOII6wjjCN8I7gjlCNcI0wjiCOkI7AjbCOMI3AjbCOwI6gjxCOEI8gjXCE4K6AjhCPEI9QjrCO8I6gjpCPQI9Qj3COwI5Aj2CO8I7QjsCPcI2QjzCPgI8AjoCP0I5wjgCPwI+wj8COAI9wj1CO8I5wj5CPMIBAnuCPII9AgCCf4IBgn0CP8IBQnyCE4K9ggDCfoI9AgGCQIJAwkMCQgJ+wj9CAkJ/wj3CAsJCwn3CPoI8wj5CAcJDQkOCfwIEAkLCQgJCgkPCfEIEgkECQUJEwkFCU8KCQnxCA8JCwkQCREJBwn8CA4JGQkGCREJBgkZCQIJEAkYCREJFQnzCBcJ8wgHCRYJFgkOCRsJGgkbCQ4JIwkQCQgJAgkdCQoJDAkeCQgJDQkJCRwJUAomCRMJHAkPCSQJHAkkCRoJJQkkCQ8JFwkWCSEJHgkSCRMJIQkbCSoJKQkqCRsJKwkkCSUJMQkeCSYJHQksCS0JLgkZCR8JGQkuCSwJMgkYCSMJHgkxCS8JJAkwCSkJGAkyCR8JKAkhCT0JLQQpBBsEKwQtBBwEKwQZBBoEGAQqBCwEDgQgBC4ELwQuBCAEPAo9CkMKSQo5CSEKOQktCSwJLQk5CToJMwk/CTEJHgQvBB0EHgQbBCkEPgkfCTIJNQkoCTsJPQlACTsJUQo/CTMJMAk6CUEJPQlBCUAJQQk9CTwJHgojChwKPglGCSEKRQlICTIJbAVtBWYFWglbCUsJUglNCVEJCgpOCUkJXwlgCWQJZgloCWEJaQlgCbsJYwlfCV4JZQlpCcAJhwWMBYsFFQAwAHcFbAlzBXQFvgV9BXoFawl3CYkFMQCEBTAAaQVnBXYFaAVsCXQFZAVsCWgFEwYUBg8GGQYhBhoGJwYhBhkGOwYtBikGLwY7BjYGZwVpBWIFbgmOAGEESgCOAMAF8wXCBXEJFQB3BRMAcwl9CXwJdgV1BWoJgQV9Bb4FggW/BQYIwAVuCW8JbQmRBZIFwgX0BXMJewWBBb4FcwnpBX0JBgh8CYIFewUjACYAkQVtCfUFeAV0BXMFbgnABY4AfwVyBb8F8gVmBHQJsgBmBPIFxwV2CewFbwlwCcEFcglqCW0JcQnCBXIJIAYwBiUGEwZjBWIFfAUmACQANgY4BjkGNwY1BjYGMQYmBiUGJgYZBiAGIQYyBi4GkgWRBY8F9QWHBXcJ9QVqCXUFlQWTBZgFlAWYBZ4FnwWhBaUFsAW0BbgFdwmGBYkFvQW6BYgAsAWrBa4FrgWrBaoFngWfBZQFcwl5BXIJfAV9BSYA2QBqBHoJ/AX/BesF/gV6CXkJBAZ7CeYFrwnsBe0FrQnpBcMFhQl8CX0JqwmsCYAJrQl/CYIJiAmNCY4JiQmLCYAJjQmHCYEJiQmACX4JkQmKCYUJlwmTCX8JggmSCX0JfwmGCZcJjwmUCYsJhgmOCZcJggl/CZMJgwmYCZEJkAmaCaoJpAmaCZAJogmXCZ0JpQmeCZoJnwmhCZkJZgT4BXQJBwaABYIFCQbEAOQA9gV1CXQJrgmHCYgJjQmQCY4JlQmTCZkJnAmeCZ8JqQmnCZsJmAmhCakJpQmPCaMJpgmnCagJqQmhCagJpgmgCacJmQmYCZIJpQmUCY8JpAmlCZoJmwmjCZEJfgmACawJgwmFCX0JsAmGCa0JigmjCY8JhwmuCasJ6wWsCasJsgmuCYgJ8QXsBbIJwwXxBbAJfAmFCbEJjAmLCZYJiwmMCYEJ+QX8Be0F/AX5BfoFjwmJCYoJfgmKCYkJrAmECX4JsQmECawJsQnqBeYF7gUEBugF5wXvBe4FeAkMBu8FaATCAAwGCwpJCbMJWAmzCUkJtgm5CckJwglYCbYJQwrHCUUKwAm7CcIJRQrHCRgKPAk9CSoJOApACkIKxAnICbgJzgnMCdUJ3AnMCdEJ1AnWCdAJ1gnbCd0J3QnfCdkJ3gnFCeQJ7wnwCfgJ8An3CfgJ/Qn7CfUJAQoOCgYKBgoOChAK+wkFCgIKEQoOCgEKQApBCkIKYwliCWEK+wkACv8J/QkFCvsJPAkpCTAJXgliCWMJNgpCCkUKNQo5Cj0KGQoaCh4KIAo6CTkJQgkgCjkJHgofCkcKRQlHCUgKVgo1Cj8KHQoSChwKOAopCigKJwpACjgKDgoRChYKMgolCigKDwoNChAKLQouCiwKKgorCi4KEgoTCicKRgpICkcJQAonChMKNQo9CjwKUQpGCj8JIwoeCkgKHQojCkYKQgpECUQKPwpBCToJQQk/CjwKRAo7CUAJPwo1CjwKSQpWCkIJQwpACTwKRgpHCT8JSApHCkUJHwpGCUcKPwkvCTEJQAoTCh0KHQo+CkAKPgodClEKUgo7CjQKUwouClcKSQohChsKUwpXClYKLQpSClcKVQobCg8KLgpTChYKGgoVCg8KOAkzCi8K6QnnCfMJ7gnpCfQJ+Qn1CfsJLQpUClgKPgpDCUEKVQoiCkkKFAoVChkKMwpUCjAKWQo3CTgJMwo4CTcJNwk2CTMKNglYClQKVAozCjYJKQpZCjgJWgpdCjoKNwpcClkKWgo5CjsKXQpbCjYKXQo2CVsKXQpeCjYJOwpSCl4KUgotClgKNwo2ClsKdAoxClQKVglSCVcJXAm2CVgJXAlJCU4JTQlSCUwJXAlPCVUJtglcCVQJtglUCQkKtAlLCSQKWgm3CbUJtwlaCUsJCAoHClMJyAnECcMJCAoJClQJuQkJCrUJLwk/CUcJPgkyCUgJKAomCicK1QnNCdMJ1QnMCc0J2AnaCdIJ5AnYCd4J5AniCdoJxQnDCboJYwm7CWAJuwljCb8JvwnECcIJvwlhCsQJYQq6CcMJxAm4CcIJSwlNCVkJ2wnaCeIJ3QnbCeMJ5gn+CeUJ8gn5CWAK6gn1CfIJ7wnpCe4J8wnnCewJ/An9CfcJ2QnXCc4J3wngCdcJNQk0CSAJIAkUCScJBAkSCQwJ7ggECQMJAQkACd0I5QjuCOQI5AjVCNYIyAi2CNIIswi6CK0IqQiyCLMIrgivCLIIrwiuCJADwgi8CMcIuAi5CLUIUgkKCkwJCgoLCkoJ0gnbCdYJvQlfCr4JyQnKCV8KzgnXCdEJ0wnSCdYJ2wniCeMJ7wnuCfAJ8glgCuwJ+glgCvkJ7QnoCfEJ9gn3Ce4JBAoGCgAK/gn6CeUJCwqzCRQKDArhCeAJDQrlCfoJDQr6Cf8JJQoyCrUJLwq5CbUJLwowCskJdAorCmIKygnjCeIJaQlkCWAJZAlpCWUJZglnCWQJYQldCWcJYQliCV4JagpmCm0KawpxCmcKcAoECmgKbAppCmsKWwlRCU0JUQlbCVMJYwpuCm8KbgpoCgQKcQpwCmcKBwpXCVEJVwkHClUJbAplCmQKbApkCmkKcgptCgIKcgpzCgMKagpyCnEKZAplCmMKbwpuCgAKAQpwCgMKDgoPChAKJgq0CSQKEgokCkoJEgoUChcKJQq3CbQJLwq1CTIKuQkvCskJdAr8CTEKMAoxCuMJEAr/CQAKEQoDCioKYgpzCgUKcwpiCgMKYgoqCgMKXAo3CVkKNgk3CVsKNgo3CkIKRAlCCkEKRAlDCTUJUAogCTQJIgknCRQJAQn4CBUJAQnmCPgI3gjmCMcIuAiBCL0IgQi4CIUIsQiGCIUIZwOGCLEIsAixCLUItQhLCkoKuQjCCEsKtwjJCMUIyQjUCMUITgpNCt0ITwoACSAJ0QnMCc4J1QnUCdAJ8QnsCecJ6AnqCesJZgpkCmMKZgppCmQKZgpqCmkKawppCmoKawpnCmwKZQpoCmMKwwiECM0I1QitCLoIxgjFCNsI3AjiCMoI0gjKCOIIzQjMCNgIywjNCNkIxwjLCN4IwgjdCE0KzAi/CNAIjwBwCWEE";
var MANNEQUIN_POSES_B64 = {
  curled: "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XwI6CD8NfQOHCCcMAwIpCA4NYgP3CG4K0wKrB24NrAKSB5wNKgICCKkNqgKOCAkO+wKDCD8NOwI2CG0NMgNKCHINbAKTCHANHwMSCCUNYQKgCCcM6gIYCdUKbQLIB3ANWQIeCDIMagKjB6wNEwNgCLwKdANICEAKPgKyBygNiwOgBoQLuAPcBs0LggNhB+oL6wPHBzULDgT/BikLjAMVCMMKjwOdBkILEQRKB90K2wPBBw4LHAQkBxgLawP5BtoKXQMOCNkKKAMGCIgKaQMzB1EMQAOBBt8LGAO6BscLtwOFBj4MsAPFBlgMEgMOB+kLGwR0BzYL8QN5ByULswLqBqIL7QIiB1oLGgOxBx0KIQNZBgsMCQMnB0UMyQLSBiAM9QJyBnoMugMMB1AMxwPtBusLKAOKBrcMdAPRB0sLlAM/Bz4MnAN1BhQMJQOjB0ALEQPuBr8MHwPEBjULJwM/BzAKNwNBBsYL0QNxBhcLzQPaBfUKhgPCBYMK6wMcBi4K+wNHBm8K2gPHBs8KIgQgBpgKUQMMBgwKUgMHB2EK4gMFB2gKTQO4BuYKYwMWBsMJZwMRBywK3gIgBrkLTwP7BQgM2AJ5BXMLswKYBWgLegO6Be8L8QM3BvQKCARyBroKvwLLBesLRgPBBrEJjwLnBf0LwAJzBUYMBAMiBicMUQNwBdsLGwNXBbELcAMUBt4LFQNUBmEKhAPFBYgLlAOwBhALLwP1BgQKogL6BY8LyALRBVEMEQOABr4K5AJuBeALQQPzBUsKRQNYBroJqQJgBdQLeAMsBkQJ6gLMBYsL6gJcBcQKsgNGBb8J+AKnBHkKgQMJBtwJuANYBV8J5gNlBaoJFQSHBdoJvgJRBdUKwgN7BQMJsgKgBIEKeQLXBH8LWwK7BD4LwQJlBF4LBAOdBDsLzAOGBd4JZgKaBPAKDgPEBXMJUQPLBSoJwgK6BIkLhAI8BEALJgKRBJULgwJhBNML7AL1BDALyAI+BBsLAAOXBNwKdALqBDULNgJKBGoLaAJ0BCYLpAIeBIALQAJNCDUI7wIJCBAJ3QJXCMkIAAIECFwIvQIaCOEH0wLaB7sHXQPsB7IIjgPTBycILQNFCJsI3wJMCG8IoQMYCC4ISwMRCK8HjwKRB6wI/wKHB1oIXwKBCFYIhAKiCJkIgQFMCNoISwLCB10IPQPFB8IHgQKHBzQIxwLDBwEJAgPCB/UIUAM3CBQI0AKlCKQNYgMlCEYLIgMeCZcLEAPeBzINjgPEBRUK1wPgBfwJ1QJEBxMM8wJjBgYMEQNEB0AMRANgBhgMLQMVB10KBgNZBaULNAP0BYkJfAOeBQcJlwKZBOgL0gP6B5gJUANaB9QJKARfBYcJDARTBRwJ8wO/CHsLUwNgCfwKCgQgCcUJNgS/B1kJRwSgBsYIKwT1BYgILgRzBzQLyABTCCIJYAMvCb8J+wIvCYMKnwODB1YJIASHBbUJcQGBB8YIvQF5B+UIuAJPCB0L5QOABwELtgNWCC4LYgDgBxYJVAFWB6kIBQNyCF8JqQKKCHMJnACKCL0J0wGACHcK1ACoBwILaQRhBokKtgGZBssKQQJYBSUIRAOlBSkIHwLzBB4JnAM6BmkK+APrBy0LMgThBQkKH/UhA+4GGvfUAfYFePc4AWIF3fOt/3AEq/RlAEcDffXx/z0D/PU6A+cEsvPY//0ETfOOAJIFafTU/8MDWfeLAAQEcvQ+A5AGvPRF/9MDxvWMALkCs/S6A+sFGPQKA3sGTPS7/2MEx/SB/3AD1vV+A38DIPboAgQD9vVIASwGM/Wb/8ADbfb0/8kDt/adAVcD3PWz/7oDhfWmAvwGEfbGAFIFvfX4Ab0G2/bwANkDifUhBK8GOPV9BAYGG/YSBVME0vYDBcAD8PaDBB0D7/cyAeoE1vdvAmgDLfhpAQwGMfjvA2UD0vdQBK8Hl/h6BdUGGfukBYUFu/pfBMkIHf1mBnMJqfzdBucHaPygBi0H+vsiA/AHi/vNA8QIJ/uDAlwGovu7BGAF7/73BksIsf6VBFsJXP/IBIYIcv5xBhYK2v/5BFgJI/+EBt4HHACOBQcKdP/kBTQKxv8mBukHL/90BmIK5v57B0cJUv8ZB3YKDP9lBykKbP+FBwgJfwBGBZAJlAAmBRYJv/+5B3IKSgB8BqwK4gFXCKwJyAF5CCIJDgKvBx4JIwH/B8sIRwL2B7gJbQKvB0wJVgLJB2YJhgIkCPUJFAJ1B9oIegA5B6kI+AJvBzYJQgNFBl0IVgESBvcHvAH5BXAK+ANeBYoIvQDABmIIAwBdB+0IgQDDBVEITgCjBmoIuf/hBwkKi/4MD7ADe/vqC27/CPc+CbsCo/ZBBhYFGPZOBGAGBv+BB/IJwf+1B1UJn/teBjMIUPh6ChT3QveNCPT4rvfBBvL7JvhBBrj9/fehBBAApfdjAdYDa/vFA1UFmP7KBIcHcgByBY4IcgFhBdoJPwM/CRgK7QBkCKYK5gFRBg4IDAEEB5cIqvdKCMH4Zve0AYgCM/bp/3YDT/9+BbAHT/XDBCcFb/VuA4kFy/fGAoL3pP6BBvX0Xvm9BCr1yfpcBt/08/2vAv7zTPhWA3P2EPjBAHL6/PdsAdL34vrFAlb0ZPwOBED0g/9kA4X0OPllAjj17/fBAC75//hRAJL1ZPj9AHb2Rvho/1T6tfu5ALvz3vyYAHjzGvqFAZH0gvj6/S73ifqt/gn0Nvkm/n31n/gV/B35hfhG/An47fuQ/Crzcf0u/gXzoviS/MH2K/5t/OHy8f9c/A3zh/mh/Mr0F/md/Ij1n/fk+TX2Nv3I+v38hv4L+iT99/je+nb09PqD+3bzc/dw+aT3nf06+5/yGABK+Ufy0Pe1+TD1P/hvAgb8rvhu/gr7RAEq+1n9fPuM/tP9H/nH+bT6Wv1D/fT99f2E/xD/VvmZ/br7qvvx/FH9cvpy/Eb88f9a/eH9Nvqv+ZD75/js+/n56PmM+/3zAQDi+B79if9M95j9O/ww+oj8hviS+Xv54/2495b9EPgE+dz5Vfmt+936q/ie9hbzDv1S+Djykf4W+S3yOfum9jryzv0G9rXxjfrT96TykfuQ81Hxpvyb8zbx7/4L9HHx/v9V9L7xjPkG9nryg/nb8abyEvsk8ubxl/0l8fvxsP0l8lXxWP+D8ozxCQB18yXyCf/u8BPyxv898RLyhAAs8X/yPv0q7y/11P9V8NDzpgCW8DzzIQGS8IfzDQE47wX0/f+w7i713P6R8F30bgE08/z2qgH68Qn2qgGm8An1nAFI7wX13v888XH4XQB49375DgJU9GT4GgLO7zT21ACn8/D3Uf9/9uP7ZP6U+S77oAAG9zH7WgHx9aX72gEE70L3gf6E7Mv2uv9e9yj6IPw3+2f8BPsh/Nj8KgHj9TH82gEm75L43/1u+Rn8gvaK9hr1d/dE9JbzkvUI9vT3z/Uk9pz2m/Xg9Gb51/aA9m76LPcO8af1x/Ve8U/41vX/8fj2gPXE8sP6Dfp47zL1Wv2H8Tj7r/kP8OT7EvxS8Zz80/f17737aPfO8B/9jP6o8If5sPi+88MAh/2+9zb+Svd088UA5vwg9vP+nPng9e4BPvNk9SUA4PeJ9pv78f199M798Pvv8dH8Dvtt9OH8yvXA8rz7EwAr8Uz++P2V81b+V/kj9RX+1PYx9KD8gfxe9LX+q/kG9rb+/f+l8e3+TfbG8Xn9GP3t9Nn+ZvUk817+vfXx9DL+//c39xT/8fWG88IARfMJ98L/Tv918Z7+jfp/9l/8mvyP9079Uf7d9bD97AEY7Yb8KAA28R3+CQJ37BX5B/7P9cP+wgGU8zX8H/pd+Cj/Nvwd+Oz+cACb9nP9/fq09jgBr/Qx9MYAvfJW+WX/V/PD+mT+8/Xx/Hf9ovcj/Qb9xPwy+6b8Avr2/Nv9Hfyw+lr+7/pG/FH+NvMX//UALPcW/vD9gfIM+C8EIPQ/AHIBx/cE9/QDuPqW+sECzvPe9icEGvUi99IEjvYE930EzfeDALcBn/Z2AO8A5PmX/rUCD/kuAA0D7flG/psEtPgI+cQE3vmG+dkDxfN6+awGdvGe+qMEP/Fw/UEFlfHwAP4G8PSAAv4DZvfRApIFSfbcAr0EmPLS/J0IovgoAssHyvhD/5YHzPTO+9wIg/WA/AcJU/YP/fMI/vf//pwIvvOH/DQJ+PEDAQELc/Hy/+cHmfO4BfMISPbmBZ8I8vfCAzUIdPjtAWQJKvTZBV0IFff5BG4IMPjiALgJcfPv/sAK8vTI/2cL7vIvBFYMzvZh/x8KBPXrBRoIJvOyAR4NhPgIAxMJ9Pa5AGwL+fYLAAwKOfNABZULRfjPA6QIe/fPAHkJOvSoAXUNQPNcAzwNT/UOAaoMsvi7BAUJ/PhIBXcJovXiAr8Or/hOAkkIbfjQASIJvPonBCQKJfoiBC4JIPmTAngH+fZTAfwN3PY+BLcOp/r9ARUNifotBEYNbfv8AIcIc/egABoNCvgxAaoEMPl+/i0Ls/Ok/04GcfRVAIsFBvg8/zQM6/mG/t8Kevbg/ScKGfphAGwGofi4/44DjfXvAL8EwPb6ABwEHfSF/eoHCvdh/doJIfmV++0G2fkB/R0HHvWF/RIJxvdM/4UCb/NS/ecFbfZj+o0HZ/n9/TUD0fip/FkBRfUR/78CmfbE/UUBl/N3/DEDLPR1/mcD7PPf+pwF8/il928Ep/VV+M0FV/pz+hwDD/rG+hECkfSA+qcG0PcK/FcAU/cS+WkGSvWc/PAAl/Os+tEDwfkE+KwDZvnE+gEBmPhI+YD/9vX9+Pv+wvbi+MP+1PS49gUAafWT90L/EfX29IABtPQt9gwBhvgU84IBm/Uw9PwBzPeH8nQBivd48BQAVPl086oAavmo8sH+Tvmn9fH+Gvnh6Gr7C/n951f8pvan7s/8Lfaq8aL9p/ij8Tz8lvZj9Gb90vcE9Vf9Tvbk8l39pvZ377H+wvY+7l/97/Zd8Nz/MvgV8bf7Yfe78M77w/by7hD8fPhr8OP/Gfno8G//W/nw8EX9LPnQ8Ib82/e+7j7/nPj97kH/Pvey7u7+NvqU5dQA/vqh5dsACPtb5KwB7/rL4zACk/p75LABf/sx5AMB7/kC5JcBAPpu5J8B1/l85PsANvsS5IIAh/p84wUCHvuA42IBaPow5F8AEfqI40sBQfrD4zcCQvv85AIB9vnt5CgBXPvW5F4AWPvL43MBr/mY49kBSfng48UB6vi94x4BB/ki5KsBovkV5LkBivlI46gBhPmF4/YBA/lC45ABEvl04/ABZ/mO490A8vgb5IYBw/me40IBJP+DD74Fcv7IEKoFIP7WD3IEuv8QD+EEdf0HELYDmf54DsEBOf8DDu0Byv/hDdEB4v1HD/8CdvxiEbgEi/2iDwUCC/+4EAEG9//9FiD/Sv0GFhwAAQBmHIwGN/4tHFoGfv+LHEQDJvwxFYMBlvtTFGICA/tTFvkDcPsRFMcBDfugFpIDCPunFpYCv/sYFGcCb/uHFfMDRvucFHIBKfvSFcoBJvsQFZYBzPqAFqIDK/uSFb8D0fp0FmoCffvkFLAC+/pQFn4DhvuLFEYCHvvnFLABAvutFeIBVvuZFAICovuTFG0CW/tJFXADsfsCFeMC6Pu0FGICFvvQFYcChftnFQ8D7Pq3FTwCM/tJFSwCqPtjFSQCi/uyFWwC3vtJFTcCX/usFecCPvu6FQMDp/2cGBIAk/sWFb4Dhfu4FXoD9/oTFsYCQPvJFD8CkPv7FCgDLPs0FnoD6vsqFZMCtPu7Fa8CD/tmFusCwPuBFdYCxPttFZYCoPsvFeUCRftMFo4CXvsmFtsDbPtAFH0Bc/s+FcsBiPuWFkED2vtGFJQBlPu0FVIEvfstFcQBGvpB5VwAPftC5ZP/gvrf5PH/GfoM5okAyPkG5Wr///j55DwBtfl05PEA4vh75LgAfPlP5EkAufn/5N8Apvlv5G4ADvnF5NX/E/nV5ZEAr/nD5XIAC/oR5R8A5/gR5SYAq/mj5MH/R/m05Lb/A/rg5M3/k/ip7Xv45/gn5lUArvk65lYArvgr5FsBRPjM45MBI/gG5FgBzfjP480A7ffS4/MAaPhy40YBhvjP45oBlPi144sAFPiz45EAtviY41IBC/jy5NAAavj25AkBwvhy5HYAf/hW5CIArPjP5AoBAPhP5EAA8/c25c3/vviw5UoACfiz5QsAjfjp5U4Ax/jM5NX/N/gH5X//Svjv5TYArfdW5AwB3vd15LkA9vZ85CcAP/eG5O4ApveW5OoAHvdU5NcAqfcS5LcAlvca5C8AR/cE5JYATvdN5BABIvcx5BsAGfc25X8Ao/dY5W0A2Pf15PT/BPcV5d7/iPeO5K7/UveR5J7/wvdZ5CkARve/5QcAvvf45fH/vffo5H3/LPd75eT+D/fI5Tj/lvc+5Qv/0PY75pn/a/Y55n7/0/Zs5Q//aval5dn+Pfbh5Q3/Efdh5oP/m/pp4zsBxPoG5FkAwPoA5a3/YPre4z0Clvrc5lcAoPp15RsBzPmY6IH/u/jH5vP/avcw5zr/hPYj58P+IPeZ6GL++fV25lP+Xfkm6vj+m/r654X/WviW6DX/lPar6eD8HPYP6Ur8ufhs7LD3XPqX6Xf+hvgc6uP+lPcu6l3+9fZZ6nb98/kx7JT95vjd68r+8feu64j+K/fi69T9hfkl7IP+Hft/52P/fPv65lX/j/tL5rr+o/uy5hr/2vqm6Nb90Ppi6Gb9VPqv6QP89/WR5r/96/bP5RP+SPZr5n79L/aU56384vZY6bP6nvZp64j6V/a/6R77Qfq55Xv+4ffc5RD+C/v/5XL+vffD5w/8Rvri5wL9IveE6yP43Pbd64346/mL68v4uvni7FT6N/ri6uz5UPq+6tr7+fdg7J33gfkP7Bj4Rvct7Av4gfoH6mr97PcN73H67Pee7Yr4evdd7on6dfn177r9Yfc57dH4wPaG7Jr6uQBw84T9M/rP6yf89flh7Zf7ePgI7yH6/Pi97oL6Rfku7cL4DfkR7+7+Pfdb7Tv+y/hM7ff+o/Yf7NP7z/c57bX+s/YR61T85f589yT+O/Xv+/X9OvJC/mQBUvK7AlAHN/OSBToK+vvyApULNPpk+ZID5vb76qD4kfYj6zL5Tf5E7Yn6Uvmg72f+mveS6RX6EPqS6ZD7DvjO66f3lvk461/4Cfqm6o/5L/mb6ur4uff/6kb4PPk95EwAV/df5YQAcPe45OsAePkU5UMBrfaQ5br+PvhH5CEA7vYs5f3/4vbl5DAAXfYm5ff/EfcI5bb/xvb05D//yfa65Lv/WPbn5JH/pva85CcAffbx5CYAa/bA5eb/y/bG5dv/CveR5W//MfaC5Xz/pfZb5QUApfZR5RL/c/jF5WL+2wGwERgHUQLBEf8GlwLZEcYGowLqEZMGZAKaEYgG+wF0EZAGEgGTEYQGQgG1Ed4G8gCaEZoGpQKYEQIG1gFGERMGOwNLEk0G6gHUEUkHpgL8EfoGKQHEESUHxgChEdIGUgBPETAHaADtELcGtgCREbQHTALeEZ0H5gI1Em0HwQChEDcGTgG5EL4FvgIAEW8FZwPeEZkFZgAKEFYGDQE1EHAFsQO1Eu0FegIsEu0HBAHhFFIKJAHJET8IPQHJEiYJiAKdFIwJMgPLFOMIpgM+FTQICgHnE+8J6wMMFTAHigAyD5gFfgBEDwcGtACSDxAF+AC2D/UEHgH0D/4EHgAtDy8FRQAvDwYF0wCODz0F2wBvD6AF8gDJD6QFgAB4D3QFlAChD1UFYwH/DpQDEAGPDmIDmQEnD9gD6AEiD0cDAAHMDhkEIgEID7oDYQEKD6gDVgE0D4gDEQCADl8EsADUDt0DygCUDsgDdwBTDikDowDZDtsDrgG4D0UDfgFmDxoDggAwD/QDQAF1D8AD4wDsDv4CkQCyD8oEIQJ1EB8DjAFYD20CegEkEHgEIgHgD7cEUAFyDysCZACIEPUEwwFiEVoEVgIBEkQDhACREfQEwgGVEhIETAIyEY8C5wEaEskArgDMEoMEUQGnEGUBqQGhEzQDVgJeEzoCNAIQE5UBpAEmEtz/nwDDE5kDsgFCFAwCEwINFD0BZQGSE14ApwBMFHgC5wAYE5P/tABhFEoBeAFCFPsAPABnFFYBngCdEx0A1wEPFL0JjQM0E/0GEQFuDqkCJwGBDikBGgOnELEB6APvE8ABgwOgEiQBJwM2ERgBEANZEpoAOQNZE8EA4QKeECf/RQODD2H+pQNQEJf9ogJJEX4ArAJeEToAlgLUEOT/aQLlD3//dgLFDkn/9QJLDrv+kACgD2sAvwEhEHsAtgCXD2IAmQELEEIAMQFcDx0AaQBQDuf/XwH0Dtr/5QAoDaf/sAF6DWf/+wIkEpD/KAMLETf+zQJbFN//rgItEwj/zgInEkv+SgMOEV794gGoFPL++gFwE07+TAJ7Eq79ywJ0EX78PgGsEgf99wFzEdf7hgQLF4AE7QKaGxQGIgTkGXMF/gOAEwYCbgRyFpcDdQSNFiAD9wOnFawBWASmFq8C1AO4GewG3QKwGq4HpQJCGIAJxgNZFGMBsAH7FV3/VALiD/8AlwP1EagBvwGvD1kEOAMcGKAAcgLJGC8AfgFbGLf/EQTPFsgBiwNNGaUBbQJXGiIBNgT7F44CqQMcGrYCDQKBGzUCXASTGCcENAN3G3IENQJMHLUEwwJmGdcImwNmGF4IQwRWGNIG8gHEFS8KZwPAFggJHwTOFnIHtALRFsYJbAFIF10KwQDME8z9NQG9GWcJbgE1GxwIJAHCGtoAEwFwGB0KJgG8EZEG6wEBEu8GgAIrEq0GoAIrEmMG3wGwEWoGKwHcEXkGcAH6EewGJgIuEiMHvwI8EncGZgKxESUGlwGDEREGLgG/ETcGBgENEpkGxgGNEj8HlgKfEtwG1QJ+EkQGtAIhEvIFXgLXEbIFDQH7EegFCQF9EtkG3gA2Ej4GpwHzEhUHJgIPEmYFwgH/EV8FSQEJEogFHwIsE+cGgQIfE5sGtgKCEsIF3gC+EkoGIwEUE6QGrQIBE10G5gCLEugFlwLREq8FTwKTEloFogGNEkQFGQGQEosFbQFiE4kGDgEVEwIG0wH7El4FJQI9E6UFjwFCE6oFAgJ5Ez4GqwF5EzQGSQHzEosFkQIoEwgG1gvNCmj/ago3DFIADwmKCzsBmAecCncBFwe7CFEBrwYFBbb/SQtUDAD/QQetCpgAGAUECEYBHAWlBv4A/AV2BTwA+wcfDNb//gkeDSv/rQovDQP+kAZVCwoAmwWeDCH/MwnXDTD+tQR0Ctj/XAJrB3sAdgeFDiv9IANdDDf/pQk2CiACCgguCVwCVwdyCQUCHQdOCPQAqgexBtf+3Qd2BcD9PwizAh/7DwwHBvsC4gqIB7YD/QkkB4EEfAi4BvkDkAfEBvAC8wdsBjL9YQjOAqH43AouCsIBowfvCc4BNgeBB9EAlgfaBOj+eQdCCKUBeQs0CyYAfQusB8QCvAIeDfL+MgFYDJn/9gJwEHn6FASLEPP6cgHsAz0ASAGMC7//bgdDD1H6/AZuD0T7uQWuD/r7ygPTEMT7vwBjEMr6SQRaEIL8IQQKD779FAKgC7P/cQWQDlr9fAL0BXsAxwNlDjn4qQXeDrj4hgZBD2z5VAjTDqb6NglaDhv7aglGDhf8aQmADTX6pQoJDXD8owgFDRb5dAjwCzP4tAZICQv22QagDSX4VAYsDOr2hAWpCY/1OAXoDA73rgRoCrX12gOYDNP2TwOXCYz1kgICDWn3cwF/CI/1LgFqDUX4TgsKC7D7sQspC6r80AtRC8T9dwoZC9P5BQloCi/45wdLB9j49wckBYH3KAsVCSf7wgsTCTj8+gsyCXD98At5CQD/twppCRz6CAiRBjL7aAvZBif+7Ql1B737uAeaBu38SAcFB3X+dwjRBK74CQqfBa7+GgewBqL+DAezB4oAVguXBPUA0wvsBJ8BAQyJBVEC8AZ2BscAnAqJBFYACAkeBTf/ngfGA5oB0Ae/BiP7PgdbB3UAfAcSCiICsQjXBuL7VQn+Bdr9WQe8B9f2WAhKCMH4jQcGBRwD1we6AnYDswsvA/EGawzSArgGRwofAs8BtQoUBLAGWwlmA0EGVwj6A24EVwuSADUD4gwrAcgEFA2GAZsFaQihAdAC0QwsAmAG3gjRAfwFFgwBAe8DnwiPACIEUQgeAYkEzgVMAWv/hAUbAWv/GAXSAa//swVHAMn+cQVCBT0A3wQxBS0A4gNbAKD/TwSn/x///QQ//1D+2gVn/6D9pgalAAH+KAeTAa79xwbQAXH+GgbbARv/UwMWA1AA2QOIAQYAOwdcAx/+hAYYBGX/sAE5Afn/PgL0/1n/gAMy/7P+0Ab//3v87QDuAJn/cP3iCFgM+/zRBzMMAP3vB98MlfwgCB4MjPxGCHkLovwPCOUKdvxWCT8LqPztCKQL0vw7COAKOv3PBxMMsPxiCeQKM/14CKANY/2qBzsNiv3qByUN5/zSB6EN7vw9CKwN9PztB6YNevyhCJgL/v0vCBENqP0eCDIM+/ygCJ0Ka/2QB20N0f3vB54Nkv0mCBAOVP2OCBMOQf2pB1kNB/2DCD8NivyECDMMz/xICHINyP00CF4Nk/2TCHQN3vwTCDANp/wdCYQKoP1ECEMNwP1BCKQNof2dCCcMlf3IB24NfP2pB94Ni/xOCEIKw/2yBygNSPzcBs4LfvxgB+gLFPzDBzkL9vv+Bi4Ld/wVCMQKdPydBkAL+vs1B9IK5fsgBxgLsfwKB3EKNfzBBwoL3PxDB1EM2vwGCIgKkfwyB1cMY/xvBjkM6vy5BsgLLvzFBkYMS/y3BlYMwvyEBt4L4ft3By8LC/x9Bx4LQ/23BvYLYPzeB6YJ8Py5By0Ky/xZBhYMJP2IBhAMf/yXBpMLYfwxB1IMEf0FB1MLQfwBB/gL0PyoBtUMj/zNB1ELHf2dBvILIv3eBooMO/0wBw8M4fygB0UL7PwWB+8LFf0eBzgMF/0KBzsM4fxaBnMMxPxTBx4KjPx2B8IJyvw7Bt4LrvxzBYELMfxxBhgLNPzYBfAKfPzBBYUKK/wSBjYKBvxHBm8KLfzaBsQK1/sgBpUKr/wKBhgKvPwAB1gKRvzcBpsKofwXBsAJW/0UBroLLf1cBZYLVP2hBWwLqvx1Bd8Li/y8BfALQf0cBqILDfw3Bu0K+ftzBrkKQf3MBewLrPzHBqQJcv3pBfwLQ/10BUQM//woBhgMg/zDBYALlvwVBtgL6/xVBl0KtPy5BuUK0Pz2BgEKOf3OBVQM8fyABr8KHf1vBeELxPzqBVcKsPxHBr0JWf1hBdMLT/xfBjsJuPwDBgkMIv2IBXELIP1JBd4K//yXBN8K8vzBBFYKW/z9BdwJdPxkBSwJTPxMBbUJ4PtaBaYJJPzmBQoK7vuHBd0JW/0HBU4LSf2lBHgKQP26BIkLiP3XBH8Lpv26BD4LQv1lBF4LA/2ZBDwLNvyFBd4JyvywBT4JUf0uBDgL2v2dBJYLnP2ZBC8LFv31BDALv/zgBRsKvv07BJcLNP2hBfYJpPwVBnYJgv3RBGsLcv1ABEILrf1XBDoLnP13BCYLcf4sCKUIL/0NCCYJM/1kCMoIX/7rB5MILP3OBxUJC/33B68HSv1HCEkIqfw3CJYIo/ztB68IqfyfBxsIX/wYCC0Iv/wPCKwHiv2qCJ4Ilf2bB7oIrf2NCFsIdP2FB6kIm/3zB3UJh/3fB/cH3v3AB3EI1vy3B8UHnf2LB00ISP2sB/MImvzCB3oIm/wvCP8HMf2lCKQNsfweCDEL1fzYCFMMR/ylBv0LaPy1BgQLcvzGBRIKC/1eBgQMwPy8BhELvPxiBhIM/vxaBaALrfyPBRUJFvxqCFILCPzkBzIL6vtUBRYJfvzIBfsITfyxCJMLOPwRCRQK0ftxBy4LnvvpBu0I//sJBoYI5/uaBbwIxftZBU8J6fzYCLQJYPxUBW4Igv8jCBQJ+PuDBwELLv0SCWkKVvzKCJYJNPxeBz4JTv58B94IWvxvCDIL0f5vB6AIF/14CFIJ4f27BzAJM/zIBpQKy/tyBpoKTf+ICLgJWf56CD0K0fuKBbgJxvvtBqMKc/9rB+8Ki/7tBWYKu/6OBs4Ky/5tBeEJ0/1bBSQI/fygBRgI9P3vBBsJ8/s0BmkK0vvpBRIKtwh3AfoEDQzB/yYEegr4/1QD9AoeA7QG7QkvA9kEUAzY//0EtAyOAJIFpgqY/5kDHQqDAMwC9Au6ArUGRQtF/9MDgwkLAhQDnwtVA3gGtQu7/2MEOwuB/3ADIQp5A5QDDgpGASgGzgqb/8ADlAn0/8kDRwkvAXkDJgqz/7oDsAqfAukG7woCBIAGogqdA1QC8AnGAFIFUAr0AbgGJwnyANYDnAi1AWgDogqGBBwG1QkVBVwEJwkCBb8DEggyAeoEXwiiAiMDaQjCBHwDEggIBMkH1QdpAQwGtwfOA20DewVIBLcIoAfEBKYHbQd6Bc0GoQbtBegFBwQiA/AHJgXGA6cI2wSDAlwGqQR6BDEFswOZBhkHZwMQBAUJIAVPBTMFzQKNBnQJ8gCoBF0J9QFEBvMJ+wBkByEKPwF/B5AJiwDqBTgK+gBUBrYHAQHEBhsIpgDIBIYIVgEsB5IIiv8+BYMJ0wCoB6EJRQCZBzUJ9P+FBf0JYv8pBREJPwDDB3MK8f1WCHsJqv2bBz8Jff5FCNAIyf3nB8sJd/5xCEkJWv2LCKEJ9/1KB88IJv12BzcJ9v9YB+II3fw/BlYIsP9PBlEISP4YBu8Hi//9Bp8IIf9EBYYI7//bBoMIVADeBxgKBQRNEy8F1AgECl4CJAmWB+kD4Al3BEkGhgRTBh8IvweIChL3nAGIClb2vwiNCPT43Ac9Brz97wfEBAEAEAk4AsABzgnp/3YDlgTFA1UF/f9fBV4ItfvmB10J5fwpCQUKp/2aCNoKDv8mCOMK2f4JB5YIMQivBvv7swB+BbAHif/JBU0IfArUBEMFPgvqA5IFLAr2AjAGBgHgBlUKfgNkB9r0qgbrBDb1VQXyBdz0ggFkBuf0agdYAhv22wfZAfb23QdaAFD6CgixAEb5swJ0BE70rgAbA2r0yQZdAjj19QfvAOT3YgQ0AzH0lgWkAWv0WwTRAMTzPgNLAZ3z7AHGAcrzEwby/6T0ZwfO/O72CAAy/2LzfQZX/hv1Ewff/Rb2CQXI/s/zbAdD/C35PwTB/DzzmQLe/iLzxgUd/Sb0gwc+/PL3qgb8/CT1EAjN+dL42QIz+tf8MwKO/OXyvgab+5b0PgcS/KL1QgV0+4Dznght+Ub2egiW+b338wHz+Q/94ANH+/jy8AEa+5rygAdqArP8CAeA/977kASS/tL9kQWn/iL91Abp+bn6lwHn/S3+lgb0+/v6TwMZ/b/9YgTZ/EP9jwW6/HH8jwbF/er7EQSv+nr8fwUp+9j7Lgf8/RT7Ggfb+//5PAba+tXz+gDX+Sv9EwG39539owXX+af7JAer+Q36LAgP99jzcwmW9gX1awLN94f9+AZS9xbzagXF95ryUAK6+DHyiAWZ9lrycwIY9r/xVQfk843yQgR+80fx8wLH8zrxBQGt81nxTQUO88DxGwPp8ZHxGwFF8mjxSAVn8FPzfAHg8HPyYAA98Rfy0P/G8RzyTP948Ony5wIT8cjy7f+68Aj0Pv/X8Fjz3v6Y8I3zhACv8Ij3mf6Y8xn3Tf498iH2P/7o8CP1v/4H73r0QQBR8Yf1pP949375+/169Hn4Sv757qz1Pv8U9Az4HAE191b8nQGU+S77Yv8H9zH7u/1X8qv5UwBu9yn6GQRe+4r8swTr+8b83v1P8sz6KP737sP3JgJx+RH8qQi19Ljzcwrw9e33VAqj9an25gkT9l/5BglS8Z/1TwqI8T/4Mgob8vD2mwrH85P5HwmT8B38vAI58db6qgQg7xX2OQYs8Bf8OwTB8Ab8Lwj07737DAHQ8Vr6VAcD9BEBxQhx88IAAAOL9Zn+xwTq9aEAzAxg9SEANQh09pf7bQJr9q39uwad9kX8XQQj89v8Owqg8rj7sAKC9MP9FQka9JD89wGU81P+xQYY9Qr+hQNl9LX+bQYS9rL+hwog80b+tAnG8Xn9/QL/9Nj+SArw9DD+MQhB9wf/EQp086YAagwq9+T/sACz8bL+2f8d8Rb+Tv/483L9Qv487436FQLq9b/+ewf0+AX/agR5+Nn+4v8i93v9XgYB9gYCWwsm9KgArQDh+BP93Qnu/GT9kQ2C+ZP/AA3k+qX+rAgs/fv8igKK+jX8dwRK+wD/MQVR/E3+LwV0+qwC6gPA+X7/wwwI/8YA5Qga/uv9iAZN/Qz+7grb9ocEdQnY9lcE4QstAFMB+AUp+WwDJQy19gAESggo9xoElAoOAE4ANAiDALcBYgl2AO8AjA1k+I8ELQbe/hID6Abz/5QCOQak/g4FLwfL+IUE2Qd+/hkIOgxm+Z0GjA53+oMEwQ5z/UoFZA4dAS4HfQhJArgE3QloA20FZAcxAroHNAvi++sIlQpT/PMIjQx2BbMILwtrAwUFXw1c/RQJKQi4AzgIkAcNAJ8ILAn4/IYIQwyH/DMJGA4vASELjw7z/+gH2QvOBToI+AjhBFAInwfRAWcJZQlb/yAKhwhFABAKlAz1/sQKwguc/zYL7QozAHsLwgxuBLIMzwzIATcNowf5AtkIZwjuAK4JmQxkBcoLVAeBBZIJFAm+AH8LJQxmASANdQyIA4UNyQgPAdANDQbBBLcJQQe3BAUJAAq+AsoOTQdxAncIMwdLA0AIqgejARcJEwkWAAYKOQjN/2QMQgToAVwJ9wRBA4AJPgvB/TsIgQjiA7AOWQX1AQ4NHQWKA/cMnAku/hwKgAd3AT0FvwaN/kMLhQtdAIsFlAw9/dcF/wc5/zEM9wWk/gcLgwrcAJUEPQn4ABYEhQzL/l4F8Ahi/d4J9Qmv/dIJ4QaV++0GIwb8/BwHAgaF/D0DmwaU/3EEPgiI/7gCLQe2/tECkwlg+pEHhQt4+2oHrAqA/XkBVAmh/TYB1gt1/mcDFQzd+p8FLAer+FQFTAoc+LkFqQV/+iMDNwg4/HUA8QZF+88ArQgN+W4GGQyy+1ICaQyp+tYDPQb3960DDAYL+pgBbgc0+YH/EwoD+RP/MAnt+Nj+Nwvw9jcA7Arv9JYBRQsG9hIBYAok9BcC/Qde8CAAbwpg9vX+WAei8/QBpQhu8CYAqgZm87sAlwaM8rr+oAY/9lP/jwc66aL6eQY76WL76QXU5+38UwmL7sD8iwkB8f38Vwdt8S78aAlf9Hv9PAhr9Y79YgkZ8G//Jgea8Mz/yQcv8cn7lQja8OH7VglW7Uv7qQb78E/95gYu8Z/8Gwij7kn/6gin7RD+WQfo7lT/vQiU7vP++wUH5ScBBQWZ5eIAugQd5dAA9wRc5KoByAT848EBAwZs5KIBCQbW46YBzQQQ5IMABAWo4xECNgXT40EC4gSD410BnwUu5GEA5gWI4zsBtgXQ4zsCywWb4xgC8AVY5XgAwQTG5C0BpgS15GoAgwQK5BIBKwZ+5P4A8gZ+4+sB8gbd48MBdgaQ4/UBPQa+450BHgd942cBAwdE5JkBXwYT5LkBZgZt4+YBbQZq4ygB0wZA43UBzQZT49sBvgaK4+kAPwag4zsBGwP5EPEESQAOD90EuwB7EZQGjQIMEMIDwgADDhECnAGmDqUBtQAGDqsBYgKFDzoChgNbEboE3QMREnIEGQIOF73/vgICFh4AmwOrFQ8BtQDEDoUEwAEtHF8GkQKBG8gCDgFpHFYDYASBFvcFLwRWFF8EOQRIFIYDBQVXFu8DqAQtFLYBAQXEFkoD6gR3FmECXQQsFE0CbQThFAYDlQSfFf4DawQSFb8DqgR1FG4BvQTNFdYBlgTyFKgBLQVkFr4D3QSbFb4DSwWVFgoDHQVRFj8C9gS7FcQB8AQSFbEB5QQ9FnoDCgXYFf8BqwRPFXwDiATjFK0CegSNFEQC4gRWFlcDXwSXFG0C9wRaFskCtQSgFPMBUAQFFeQCMASgFFgCFwXBFUMCegRyFQsDYgRhFSACzwQ/FSUCbQSwFW4CIARJFToCsQSrFfICDQQTFZoCvwTDFD0CewS3FXoDFQX8FZsC8gTYFdACUQS9Fa4CQQSBFdYCPQRyFZwCbwQwFfYC5wSDFfoBvARMFo4CwASGFpcDLQThE+IBkwScFfkBWgQLFjMCIgRSFJMBbgSmFUsENgQ5Fb0BwwUQ5pcAbgRe5m7/xQRF5Y//gAXf5PP/dQTS5XX/BgbB5WAAkQUj5Wr/Awf75DsBTAZn5BsBIAeA5LAAjwZI5EcA6QYy5G4ATAb15PAAWwZv5HEA/AaK5CgA+wUU5SUA8gb35XQAWQa75X8AGgcV5SoARQaW5OH/cAeq7Xv4WQY15lgAGQbZ5K7/+QbP5LL/KQeJ5T4AUwcp5FsBawfV45IB0wcS5FcBNAfN49EABwjX4yUBjgfF5CYBcAe344cATweE40ABygeC4zYBvAfO45IB7ge145AA7QcG5c4ASQdd5G0AGggV5MoAgAda5CEAxgdF5CIAWwf75PAAAghB5E0ANQer5GcADQg35QEAyAfN5UUAdwfi5VIAZAfb5Kn/0wcH5YP/LwfW5OL/+QcP5gwAFAg35cb/PwiL5N4AtAhP5BEBKwg55LoA6ghJ5LYAzwh/5OoAggjV5NsAVwhL5A8BVggl5CYAuggE5JYA3wgx5B0AiQiU5PAA6Qgz5YIAXAhe5WIAKQj15PP/Cwns5BkAWQiF5ND/tAiL5Kj/Bwl25CIA1gia5QEAaggW5u7/8QjG5Tf/YAg35Rb/0Qhx5eT+LAi45e3/0AhX5pn/Iwlb5oL/xwnc5TL/KAlo5Rb/sgmB5T3/fgne5dj/AAmJ5ej+hwl85lj/YgVq4zcBPQUI5FIAJAWj5AQAcAWE5K4BXgXD5eYAJgff5vP/Twgf52T/zAmi5sD+7Qiv6FD+Kglr59H+DQqM5jX+jAUI6Jv/oAUu6tD9Vgb857z/tAeO6DH/4wkv6Tf8+AUn6Kn/Tgd47LD3Bwf/6RH/LAg06pz+7Ahw6rr9awYO6vP+BAb262/9Ngfd68z+dQjE60/+NQnL7u/7JgnV7Un9Zgnk6bX8Xwau623+hgT55lr/jARN5p7+bgTH5sn+AwU86F/+VQWi6CH9swXb6dT7CgqP5sL93wl25oX9eQkW59H8LAlb6cH6nQnC6QX7uwW85Xf+jgfF5WL+IQjc5RD+9QQB5nD+PQd85778JAnL64f4pQg/7dX4EwaF6874xAXQ6hT6sgWu6sv7Bghe7J/3hAYZ7Bf4zQjL6/73Cwge73v6Fgid7Yj4iQbw77r9hAiS7r/6vQVI6yP8DwZE7XH7RgbI7EL6jQcU7y/6AQeT7mP6uwYw7cj46Qby7vz+XAhA7aL+Ogdg7fj+XQnr6+X7LAFz9zz+iwea+z7+uA0F/v4AwA1rAZYFsgywBTUK9AOcAlYLygWB+aYDwQZI8L/+KAns6rf4bgkU69P6UgjS5/v7Rwno6pL8Kgmh7G/6dwka60f5ugh06VT69AWc6Xj79wfO66j3OAbk6uD45wWU6sv5tgYs6zf4XQjo6lz4pgZ05Pb/rAhi5YEAigYR5UYBSQmb5ZP+Dwk25fP/Hgn25CkAmAkk5QIA9gj+5NX/tAkt5dn/gQlJ5QUAJwnN5C4AOQm65Lr/fAm25P3/ewnX5CoAGwkA5VH/OAmN5fH/+giF5YP/zQmf5Zr/qgnz5Ib/Wgny5EL/VQlj5Qf/FwnP5RP+",
  inverted: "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",
  folded: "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",
  crouched: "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",
  sprawled: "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"
};
var MANNEQUIN_MORPHS = {
  curled: {
    bust: { scale: 0.08057, b64: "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" },
    hips: { scale: 0.064313, b64: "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" },
    plush: { scale: 0.041569, b64: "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" },
    masculine: { scale: 0.103249, b64: "AAD+8g8BAP31DAIA/fUMAwD99QwEAP3zDgUA/fUOBgD+8g8HAP7yDwgA/vMOCQD+8w4KAP/0DgsA/vMPDAD+9Q8NAP70Dw4A/fQNDwD99AwQAP/0DREAAPQKEgAA8woTAADzChQA//QNFQAA8QsWAAD0CRcA/vEOGAD99AwZAP/0DBoA/vENGwD+9A8cAP31Dx0AAPINHgD/8w0fAP30DCAA/vUPIQD99g4iAP/yDSMA/+4KJAAA8wglAPzzDSYAAPAKJwD97wsoAP7uCikA/fALKgD/7wsrAP33DiwA/vgLLQD/8wwuAP/0DC8A//EKMAAA8AoxAADyCjIA//ILMwAA8ws0AADzDDUA//ILNgAA8Qs3AADxCjgA//IKOQD+8wo6AP/xCjsA/vMKPAD+8ws9AP/yCz4A//IKPwD/8wpAAP/yCkEA/vMKQgD/8gpDAADxCkQAAPIKRQD/8gpGAP/zC0cA//MLSAAA8gtJAADzC0oAAPILSwAA8wpMAADzC00A/vMKTgAA8gpPAP7yC1AA/vMLUQD+8wtSAP/xC1MA//ILVAAB8gxVAADxC1YAAPIKVwD+9AtYAP/zC1kA//ILWgD+8wtbAP/zC1wAAPELXQAA8wpeAP71Cl8A/vQKYAD+9QphAAD0C2IA//QJYwAA9AtkAADzCWUA//YMZgD+9gtnAAD2DGgAAPULaQAA8wZqAP/4C2sA/vcKbAD99gltAP74CG4AAPgLbwD/8wRwAP71CHEAAPcKcgAA8gNzAP75CXQA/fkIdQD9+Qh2AP/5CHcAAPUGeAD++wl5AAD5CHoAAPUGewD++wh8AP37CH0A/vwIfgAA+wh/AP/7CIAAAPwIgQD//AiCAAD7CIMA//wHhAD+/AiFAP/8CIYA//wHhwAA/AiIAAD8B4kA/+8LigD+8wyLAPz4DYwA//MKjQD/8wmOAADxC48AAfIJkAD99g6RAPv+CpIA/PsGkwD++QaUAPgAApUA9gIAlgD0/AKXAOv/BJgA6AQBmQD7/QKaAPn9A5sA9/kHnAD19wedAPL4CJ4A/u0LnwD99wegAP/zCqEAAPMIogAA7wejAPv1C6QA/vIKpQD38wmmAPvwCacA8gT9qAD6AfypAO8G/aoA9wf9qwD+Bv2sAPwH/a0A+wn+rgD5BvyvAPkF/LAA/gv+sQD8BP6yAAANAbMA/wsAtAD+CQC1AAAJ/7YA+/4KtwD8/gm4APz/CrkA/AAJugD+AQu7APr+C7wA/P0KvQD8+wi+APsACr8A+wEJwAD9+QnBAP74CsIAAPcKwwAA8ArEAADsC8UA/+0KxgD8AAnHAAEIAMgA/foEyQD+9QjKAP32B8sA/fUKzAD6AwnNAPr/As4A/Q0JzwAAFAbQAAAUCtEA/ggK0gAADAvTAAEOC9QAAA8K1QD7AgjWAP8FC9cAAAgM2AD/CQzZAAALCtoA/gIK2wAAAwzcAP/yCt0A/u4K3gD+8wrfAP75CuAA/voJ4QD/8wriAP/2CuMA/vAJ5AAA7grlAP/tCeYAAAwA5wD9BQvoAP/4CukAAA8L6gAAFAnrAP8MAewA+/oI7QD7+AjuAP31DO8A/vMP8AD+8g7xAP30DvIA/vIP8wD98g/0AP3zDPUA/fQN9gD99A73AP70D/gA/vQP+QD+8hD6AP7yDvsA/fIP/AD98wz9AP31D/4A/vUP/wD+9BAAAf7xDgEB/vENAgH98w4DAf70DwQB/vQQBQH+9BAGAf7yDwcB/vMPCAH+9BAJAf7zDwoB/vMPCwH+9BAMAf7xDg0B/vIODgH+8xAPAf70EBAB/vQREQH+9BASAf7zDxMB/vIPFAH+9BAVAf70EBYB/vMQFwH+8g8YAf7zEBkB/vMQGgH+8w8bAc0BHBwB1/oYHQHU9xYeAdH0Eh8B6foKIAHW+Q4hAdP+FSIB2PgOIwHc9A4kAez1CCUB2f0QJgHi+gonAe3nDigB7OkLKQHf/QcqAdr9DCsB+eMLLAHiAgYtAdL7Cy4Bz/ALLwHP7xQwAc7yFjEBzu0RMgHg9AYzAcj+CzQB0f4LNQHN+gs2AcrtDTcB0eQJOAHL9g45AdX9FToB0fQXOwHS9BM8Adn5Ej0B0OsLPgHO6RA/Ac7mBkAB1P0aQQHPAg9CAfn0CEMB8PsKRAHnBAdFAf0E/0YB8Aj6RwH2Bf5IAewK/UkBAOgDSgEA7ARLAQDuCUwB5wkATQHsCgJOAeILBU8B5AcIUAHuCf9RAfUG/VIB4wkFUwH59QlUAeYBB1UB++YIVgEABf9XAegK+FgB3gMGWQHbAQpaAfsG/VsB7gj2XAHiCfhdAdkDAV4BzwEQXwHUBfhgAdcE8WEB3wTtYgHnAOBjAecA5mQB6AbtZQHrAOdmAewF5WcB8AjtaAHvA+hpAfIJ8GoB9gnqawH4B/RsAQAJ9m0BAQ7qbgHIAg9vAcsBGHABzwEAcQHTA/FyAdbm7XMB2eTwdAHLBv51AcUHB3YBxQUQdwHGBBd4AdEE+3kB0dv3egHOBfd7AdXn9nwB1t36fQHBBfx+AcL69H8ByPbxgAG9+AGBAb/6BIIBw/4IgwHS4AGEAdLjAoUB0OMGhgG89v2HAcXw9IgBz+oLiQHV5PSKAdDf/YsBz/QYjAHR9BaNAc/98Y4B3PbhjwHM+hCQAc3wEZEBzu4QkgHD6AeTAcv0E5QB2t4xlQG86giWAcn0GpcBy/AhmAHI4COZAdbbMJoB49o2mwHS5SmcAc7rHZ0BAwjzngEDAfefAQMH86ABAgr9oQECB/iiAfHwB6MB8+wGpAECAvmlAQALBKYB+AkJpwH2BgOoAfsKBKkB9gQKqgH8Bv2rAf71AKwB7v4MrQHo+w2uAfkLAq8B8QACsQEACv6yAf8AArMBehDptAF+Dey1AX0Q7bYBfw3ytwFwAja4AXgEJrkBdgUnugF2BCu7AXwN6bwBOAKJvQE7A4u+ATkBiL8BOAKIwAE7AInBATsBi8IBOAKIwwF/DfrEAW0OwcUBZwBBxgFVBp7HATsAisgBOAKJyQE9A43KAVgJoMsBWgqlzAFKBZPNAVoMps4BWwqizwF6D+rQAXcII9EBWgij0gF6DuXTATgBidQBdQQq1QFtAjjWAWoLudcBbiTF2AFqJr3ZAWoov9oBfhzz2wF9G+3cAXkMIN0BeR3h3gF8CxzfAXkIJeABbv094QF5CCDiAXUGKuMBeAwf5AEpKojlAScpheYBJimF5wEpJ4boASgohukBJiqF6gF+G/LrAXkHJewBXSqv7QF3Ht/uAXgKIO8BJiiF8AEmKobxASUqhvIBJSiG8wEuKYn0AU0qnPUBNymQ9gF6H+r3AUArlPgBQimV+QF5Huj6ASkpifsBeB7h/AF5Chv9AVM0qv4BeyDo/wF6IOMAAnsd6gECfg8PAgJ7CB4DAm/9OQQCcP04BQJ4CSAGAnkKHgcCfA0aCAJ5IOoJAnYLJAoCeQwaCwIjN4sMAiU2jA0CIzWKDgIjNooPAic0jBACfB7rEQJ1AS8SAkkzoRMCdQYnFAIjN4wVAiQ1jRYCPTaZFwIkNIsYAio0jhkCQTabGgJ7G/IbAkk0nxwCeiHpHQJ2ByUeAiM3ih8CLDaRIAJ5H+ohAkUzniICfBrzIwJ5CR0kAiI1iyUCbwMzJgIjN4snAmRB1CgCeSEGKQJmPNcqAngUHCsCeBEeLAJ3DSUtAnECNS4CX0PQLwJvATQwAmQ+1DECIlmoMgIiWagzAiJXqDQCM1OuNQJ6Igg2AlFJwjcCdx8MOAJ1DyM5AiRXqToCI1aoOwIiWKk8Ai5Vrj0CQlG2PgI9ULM/AkhOuUACTkvAQQIhV6hCAiFYp0MCM1KvRAJRDE5FAlUJUUYCVQpRRwJPDU9IAlUJTEkCVQhMSgJXCVBLAlgJTkwCVwlQTQJWCU9OAlgKTk8CVwpNUAJSC1BRAlYITlICUgxOUwJSDFBUAkwOUVUCUA1QVgJXCUxXAlQITVgCUwtSWQJWCVFaAlcKTlsCUAmcXAJ0Ay1dAnoKG14CYAmoXwJ4JQNgAnIEMWECZii9YgJbKKxjAlAsomQCTSmeZQJ5CR5mAkkyoGcCdxUbaAJxCC1pAilWrGoCZv1DawJvATRsAl7wTG0CXvBMbgJg+k9vAmcBQnACUPVZcQJX9FNyAlfxUnMCW/FOdAJi9011AkgNU3YCS/ZadwJJ+V14AkzuWXkCVOtVegJMDFF7AkoLVHwCSfZdfQJM7V5+Ak3wXX8CRQpUgAJIClSBAkr2WYICSgBZgwJGCVaEAkkHWoUCRfNahgJc8FKHAkjpWYgCSudTiQJM6VWKAkrlVYsCTOlbjAJk+kqNAmHzS44C1OQrjwLR6SiQAs7rIpECzdskkgLE4xKTAtLdHpQC+948lQLp0jiWAu/TO5cCz9sgmALP6RuZAgPaP5oC4tUtmwLx2DKcAg3dPp0CG94+ngID0TyfAv/RNqACD+I+oQIO4j6iAifdQ6MCC9E6pALv2DSlAgXfPqYC+NE1pwIn40GoAijbQakCJ+FDqgIq3DyrAiflP6wCJ+Y9rQIo6D+uAinqQa8CKetAsAIs3UGxAijkPbICLN1FswIr7EC0AirmRrUCK+pGtgIt7Eu3Ai3oTbgCMO1VuQIv7lK6Ai/tUbsCMOZPvAIv6E+9AjDjS74CMOtLvwI18VfAAjXqVsECNu1WwgI27FjDAjnsWcQCNPBYxQI86lvGAjrqWscCNfBayAI67FnJAjfyWMoCPe1YywI67ljMAjrzWM0CPutZzgI97VjPAkHxWNACQ+pY0QJMDVXSAk0PUtMCTAlV1AJKDVLVAk4LVtYCTwxU1wJNCVbYAkwGWNkCSO9W2gJD8lTbAkrtWNwCTOpW3QJH6FLeAkjnWd8CUOlV4AJF7VPhAkDzVuICQutW4wJB7VXkAj/zWOUC/vMK5gLp+wrnAtH1DOgCzPkN6QLK9RnqAjnwWesCPfRY7AIt7FDtAtoB6e4C0frv7wLS8vLwAtLr9fECy+b78gIl3T7zAjLnSPQCNOxU9QI87ln2AkjmVvcCSvpc+AJGAFr5AkjqU/oCRvFU+wLR9u38AsroCv0C0uAf/gI07lf/AifnPQAD/dw8AQPh5PICA/UP5AMD5f7gBAPrBeAFA+sV1gYD4OntBwPr8PsIA+bm8wkD5gTcCgPpENoLA/kX2wwD5PTkDQPq6/UOA+ft7w8D5+nvEAPv8fcRA90F3xID3w3aEwPj+uIUA/TtARUD3/3uFgPr8voXA/fwChgD9+wKGQPcB+0aA94O3hsD8+sIHAPlFN8dA/8U4x4D6PQAHwPt7wQgA/PsAiED+Qb5IgP8A/ojA+z0AiQD4AP2JQPy7wMmA+UY5ycDASbyKAPz7gEpA+T4CioD8/f6KwMFBfcsA/kJAC0D+wQGLgP7CfkvA/gLADAD+fwAMQP/CPsyA/8D/zMDAAb5NAP8Bv81A/n2CjYD5fr9NwMABfo4AwAL+jkD+gb6OgPz+gg7A/4J+jwD9f4GPQP9/QY+A/MG+T8D8Bz0QAP1I+9BA/AS9EID+hv2QwPrDfhEA/oN9EUD/gz0RgMAEvpHAwAc/EgD8g32SQP/DfFKA/oL80sD/gj1TAMDCPdNAwMH+k4DABb7TwMCB/tQAwQGAFED/wgAUgP9EOpTA/wH91QDAAgBVQP9CQJWA/oNBFcD/xH/WAP6CO9ZA/QE7VoD9wn1WwP5Df1cA/cRA10D9g3dXgP1/OFfA/AL7GAD8xT/YQP0A+RiA/37zmMD+/fVZAPwCdtlA/AN22YD9Rr6ZwMFGPdoA/n52GkDBfDLagMB78trA+0O4GwD9xz0bQMD9c5uA/33+m8DAAfzcAP/9fdxAwD093ID/f33cwP8BP90AwsK63UDAv3udgMHAe53A/gB93gDCQ7neQMDDNN6Awv84nsDCQXWfAMG9+h9Awfz634D/Q/WfwMc8eOAAwf1y4EDGO/qggMN+cyDAx3v3YQDCvLohQP+DP+GA/8X/ocDChgAiAMIE/6JA/QE9YoDBRv8iwP+G/yMA/IS8I0D8BD1jgP3FviPA/AI7JADAB7zkQMC8u2SA/MO9ZMDA/LtlAP39uiVA/T85ZYDFO/tlwML9eCYA/kZ9ZkDAQ//mgP+DPybA/8R/JwD9B7xnQP2HvSeA/cc+Z8D8Q7woAPuFOqhA/EC46ID9AfiowPrC+CkAxnx1qUDDvHrpgMJ7dynAwnz2KgDBOzVqQMC7NGqA/n30KsDD+nKrAMO7cutAxHry64DBt2+rwMH5sawAxDi3rEDCty5sgMl5uKzAxvp1LQDFOPjtQMe4Oe2AyTj5bcDJeLMuAMe4cK5AyDi07oDI+HRuwMf49a8AyXp370DIOnZvgMa3+i/AxLe0sADEdjGwQMS18XCAxjduMMDKN/HxAMm38DFAyHb5cYDH+HQxwMe59bIAyrp6ckDLe/mygMs8uLLAyHu2MwDKeTpzQMh1OTOAxPUzs8DCerc0AMP7NDRAxro1NIDGOvV0wMP7drUAxfr0dUDGu7V1gMu5+fXAy/y5dgDDNTo2QMo9dvaAw/s1NsDH9/g3AMZ6tndAwrz094D8wLV3wME3OXgA/zz0eED+vrb4gMX4tfjAxPU5eQDI+/d5QPz+s3mA+wC1+cDCdzY6APx/dbpA/722eoD6gzl6wPnDuTsA+QM2O0D/enQ7gP62OPvA9376vAD5fbk8QPlGfPyAwHwzfMD5iHv9APUCPX1A+8n6fYD8yTn9wPaAN/4A9cM9/kD1hnp+gPqIff7A+of9PwD7h/q/QPnHuz+A+Ap6f8D2Bb8AATkIP0BBOQhAQIE3CPqAwToG/AEBOQm6gUE3Rn8BgTtHvYHBOwW8QgE7RvsCQTmEu0KBOsd6QsE7yLsDATeIOoNBOoV9A4E4BP0DwTwHvoQBPEa9xEE3SDwEgTpDfATBOEV+xQE6wzsFQTkF+cWBO0W9xcE7hL0GATuAPIZBOz27BoE6/TsGwTq9OMcBOfx6B0E6PTrHgTo9+YfBOr96CAE7PftIQTo+esiBOnz8CME5frlJATj7+UlBOjw6iYE4Af1JwTfCfcoBNr38SkE4/DoKgTl9OErBOfn4ywE6+viLQTi6+cuBOHy7y8E2vbxMATo8/ExBOX73jIE3/PlMwTW+ew0BOfz7TUE5PLpNgTk8es3BOb16TgE5/L1OQTk8/M6BOTx9DsE4voHPATk+go9BOL4Cj4E4vEHPwTj9gdABOL1BEEE4vIDQgTi9QVDBOT1AEQE4PcERQTi8gdGBODzBkcE5/kESATl8wZJBOHwBkoE5fcISwTi+AZMBOD2Bk0E4fEGTgTh9AxPBOH2ClAE4fcIUQTh9glSBOL2C1ME4vQNVATh9AxVBOL1ClYE4fQLVwTi9glYBOH2ClkE4/ULWgT+8wxbBP/1D1wE/vQMXQQA8wteBP30DF8E/vQJYAT+8wphBADxCmIE/vQKYwT99g5kBP70CWUEAPQOZgQAEABnBP0CAGgEAP8LaQT9/wpqBAAIC2sE+wEHbAT7/wptBPz+C24E+v8LbwT8AAxwBPsBCnEE+/8KcgT8/QpzBPr/CnQE+gEKdQT6AQl2BPsADHcE/P4LeAT7AQp5BPv/CnoE/AANewT7/wp8BPoBCn0E+gEKfgT7/wp/BPv/CoAE+/8KgQT7/wqCBPsACoME+gAKhAT6AAuFBPoACoYE+wAKhwT6AAqIBPoACYkE+wAKigT7/wqLBPv/C4wEARIIjQT8/gqOBPv+Co8E+wALkAT7/wqRBPv/CpIE/P8NkwT6AAqUBPoACpUE+wELlgT7AAqXBPoACpgE+/8KmQT6AQqaBPz+C5sE+v8KnAT7AQqdBPsAC54E+v4KnwT8/QqgBPsBCaEE4/UDogTk+wGjBOT5AaQE4f4GpQTl+gCmBOD3CqcE4/cLqATg+AmpBOL7CKoE4fgLqwTi+AmsBOL7BK0E4fgHrgTe/QmvBOD8CbAE3vsGsQTi+gayBOP7A7ME4/sCtATeDuC1BN/8BLYE3wAGtwTg+Aq4BN/1DLkE3/QLugTh+Ai7BOD2CLwE4fUKvQTg9gu+BOH4CL8E4vgHwATi+AnBBN33CsIE4PgLwwTh+wfEBOH7B8UE4fUFxgTg+gbHBN/4BMgE3vsGyQTf/AjKBN77BcsE3/sCzATi+QDNBN/6Bs4E4PUHzwTh9QbQBOH5BNEE3/YG0gTg9gbTBN/1B9QE4fQH1QTi9wTWBOD0BtcE3/QH2ATh+ATZBN/6BdoE4PwF2wTf/ATcBN7vCt0E4fwD3gTg/APfBOD5BOAE3fsD4QTd/APiBOD6A+ME3/UE5ATd9AjlBOH4AeYE2/UH5wTa9gboBN3yCOkE3PUD6gTa9QTrBNv3BuwE4/QI7QTk+gbuBOX8Ae8E4PEG8ATjBALxBOL5CvIE3AcB8wTiAgH0BN8C/fUE1/r69gTcA/z3BNv79vgE3QQB+QTfCAD6BN0G//sE2QL1/AThAvT9BOAJ6v4E3QsC/wTdAQEABd0F/QEF2wP4AgXiAfwDBd/8/gQF3v38BQXZAPcGBd7+/QcF3ggACAXgB/8JBeQD+QoF4Qb+CwXhDAMMBeEOAA0F4wn3DgXf/fUPBeD/9hAF4QD2EQXhBfUSBeEG8xMF4ALsFAXiCPAVBecC+BYF4gT2FwXlBPkYBd4E9hkF4Qz6GgXoB/IbBeYF7RwF4gzkHQXrCuIeBeMI6x8F5Qj2IAXkBu4hBeAL5iIF5QXuIwXiCf8kBd4F5SUF3gnkJgXZ/+knBeP08CgF3QDqKQXd/OsqBfQU6ysF5wT0LAXoAPMtBeEO4S4F5QvgLwXmEdowBeH28jEF3PbzMgXg9vkzBdr98DQF4fX3NQXWAfM2Be4K4TcFBvHWOAUH28A5BRHdyzoFB+LhOwXhBeg8BfAd+j0F6Ab0PgXnBvA/BQcZ9UAF4vXwQQXgB/RCBeMI9EMF5gjyRAXiC+1FBeAH70YF4wnxRwXmB/ZIBeP7B0kF3/sFSgXg9wZLBeH4C0wF3vYDTQXi+wZOBd7xCk8F3fELUAXc8glRBd76BVIF3fEJUwXd7wxUBdzxCVUF3PELVgXc8QpXBdz0CFgF3fQJWQXd8ghaBdvyB1sF3PMKXAXc8wddBeQC914FAvIPXwUD9QxgBQP1DGEFA/UMYgUD8w5jBQLyD2QFAvMPZQUC8w5mBQH0DmcFAvUPaAUC9Q9pBQL0D2oFAvIOawUD9QxsBQLzDm0FAfQNbgUA9ApvBQDzC3AFAPQLcQUC8wxyBQP0DHMFAPMOdAUB9Q51BQL1D3YFAvYPdwUA8Qx4BQH0DXkFA/YPegUD8wx7BQHuCnwFAfMMfQUB8gt+BQPvC38FA/ALgAUC8QuBBQHuCoIFAvULgwUB8gqEBQHxC4UFAPMMhgUC9AyHBQH0DIgFAPILiQUA8wuKBQDzDIsFAfIMjAUC8wyNBQDxC44FAfILjwUC8wqQBQHzCpEFAvMKkgUC9AqTBQHyCpQFAfMKlQUC8wqWBQLzCpcFAPIKmAUB8gqZBQHzC5oFAfILmwUB8gqcBQLzC50FAvMLngUB8QyfBQLyC6AFAfILoQUB8wuiBQL1CqMFAvQLpAUC9AulBQLzC6YFAvUKpwUA9AuoBQH2C6kFAvcKqgUA9gyrBQH4C6wFA/YJrQUC+QiuBQD4C68FAvUHsAUC+QmxBQP5CLIFA/kIswUC+gm0BQD5CLUFAvsItgUD+wi3BQL8CLgFAfoIuQUB/Ai6BQH8B7sFAvwIvAUA/Ae9BQH8CL4FAu4LvwUC8g/ABQLzCcEFAvQIwgUD+AbDBQX+CsQFBP4HxQUE+wTGBQb/AscFCAEAyAUM+wLJBRb/BMoFGQQCywUE/ALMBQb8A80FB/oEzgUJ+QfPBQv2B9AFEfoH0QUC7QrSBQP3B9MFAvMK1AUE9wnVBQP1CtYFAfAJ1wUE9AvYBQXxCNkFCfQJ2gULAf/bBRMD/9wFBgH83QUIBf3eBQsG/d8FEQb94AUCB/3hBQMJ/eIFBQj94wUGBfzkBQIK/+UFAwX/5gUE/gnnBQT/CugFAwAL6QUG/gvqBQT/C+sFBQAL7AUFAQjtBQYBCe4FA/kJ7wUC+ArwBQHuCvEFBQAJ8gX/CP/zBQL5BvQFBfoI9QUC9Az2BQMOCfcF/hIK+AX/EwX5BQYDCPoFAQoL+wX/Dgv8BQQDCP0FAQYL/gUBCQ3/BQQACQAGAgIKAQYDAwoCBgHyCgMGAvMKBAYC+QoFBgHuCgYGAvAJBwYB9gsIBgLuCQkGAewKCgYBCwALBgDwCwwGAfcKDQYBDwsOBgDtCg8GAvMOEAYC8w0RBgP1DBIGA/QOEwYC8g8UBgPyDxUGAvMOFgYC8wwXBgP0DhgGAvQPGQYC9A8aBgLyEBsGA/IPHAYC8Q4dBgP0DR4GA/QPHwYD9Q8gBgL1DyEGAvMQIgYC8Q4jBgLzDyQGAvEOJQYC9BAmBgL0ECcGAvQQKAYC8g4pBgPyDioGA/MQKwYC8w8sBgLyDy0GAvMPLgYC8w8vBgLzEDAGAvQQMQYC9BAyBgL0EDMGAvIPNAYC8w81BgL0EDYGAvMQNwYC9BA4BgLzDzkGAvMPOgYC8xA7BgLzDzwGMwEcPQYp+hc+Biz3FT8GLvQTQAYp9A5BBhz5DEIGLv0YQwYn+A1EBhboD0UGFOgLRgYW9AlHBiX7CkgGJ/0QSQYq/xJKBh76CUsGHfwGTAYm/QxNBhLzDU4GA+QKTwYeAwZQBhL7CFEGLPkUUgYw8A5TBjHvFFQGMu4VVQYy7BFWBjDyElcGIPQHWAY4/gtZBjD+C1oGM/oLWwY18wxcBjbrDV0GMuYGXgYg5vlfBiv+FWAGMfQWYQYu9RNiBif5EmMGMOsLZAYt/hxlBjECD2YGD/oJZwYG8wloBgcE/mkGCQT+agYA8AFrBgXzCWwGGQn/bQYaCgRuBhwMBW8GCwb9cAYCBABxBhUJAHIGHAUHcwYI9gl0BhwHCHUGA+cHdgYSCPd3BhgK+HgGGAr7eQYeBgN6BiIDBnsGJQIJfAYpAgJ9BiwBD34GLAX4fwYqBPGABh7/5IEGIwf1ggYgA+qDBhgA5oQGGAbthQYVAOeGBhAI7IcGEQPniAYMCPOJBgwJ6YoGBgf7iwY3AQyMBjcCEo0GNQEYjgYwAf+PBiwD8JAGKubtkQYn4vGSBjUG/pMGOwcHlAY7BRCVBjoEF5YGMAb7lwYw4PiYBj8F/JkGMwDymgYr6PWbBjDjBJwGKtz7nQY++vSeBi3k/Z8GL+QIoAZD+AGhBkH6BKIGPf4IowYv4gWkBkT2/aUGO/D0pgYw5QinBivk9KgGMfMYqQYw9BiqBjD28asGOPbxrAYl8+KtBi/27a4GM+wNrwYy7xCwBi3jKrEGMOMpsgZE6gezBjbyHbQGNvIetQY08xO2Bj7lEbcGOOAjuAYq2zC5BjXqC7oGHdo2uwYx6yW8BkLoEr0GMekcvgYz7Rm/Bv0I88AG+wbxwQb8AfjCBgAK/cMGEPAHxAYN7AbFBv4K/cYGAQsFxwYICQnIBgoHBskGBQoDygYJBQrLBgUGAMwGAQP5zQYD9QHOBv4C+c8GGPsN0AYT+wnRBgEBA9IGBgkD0wYICwPUBg8AAtUGAQf/1gaGEOrXBoMN59gGkQy92QaBDfDaBogEJtsGiwYq3AabAEbdBo4DMd4GigQo3waEDengBpoAQ+EGxgKL4gbHAYjjBscBiOQGxf+K5QbEAYvmBsYAiucGjAMw6AaTDsHpBoYO5eoGjwMw6wbHAInsBsgCie0GvwOQ7gbEA47vBqgHofAGqAmg8QaBDfjyBrYEk/MGpQum9AamDKX1BqcIoPYGm/9E9wbIAoj4BsgCifkGhg/q+gamCKT7BscAivwGkwI4/QaWC7n+BpYmvf8Glii/AAeCHPMBB4Mb7QIHhwwgAweHHeIEB4QLGwUHkf47BgeHCR4HB4cJIwgHtiydCQeIDB8KB9cqiAsH2SiGDAfaKYUNB9MoiQ4H2CiGDwfZKYUQB4Ea9REHhwgkEgeiKbATB5f/PhQHiAsfFQfaKIUWB9sphRcHlya9GAfMKo0ZB4ke3xoHtyuZGwfMKI4cB4Yg5x0HrSqkHgfbKYcfB6IrsSAHhx7oIQfaKoUiB9oqhiMHtCufJAfaKIYlB4cKHCYHkgA3Jwe1NaQoB7EypCkHhiHoKgeGIOMrB4Ud6iwHgw4QLQeFCB4uB4//NS8HkP04MAeJCSExB4cKHjIHhgseMweKDCQ0B903izUH3TWKNgfdN4o3B9w0izgH2TWMOQfdN4o6B4Qe6zsHiwIuPAe3M6I9B40DLD4H3TeMPwfdNY1AB741nUEHuDSeQge/NZpDB4Ua80QHhyDqRQeKByVGB9U2kEcHhx/qSAe7M55JB4Ub8EoHhwkdSwfeNYtMB5T9Ok0H3DaMTgfdNopPB6FEzlAHt065UQeVOdxSB4kRIFMHig8iVAeHIAdVB5j4QVYHjwIzVwePAjVYB7dOvFkHmz3WWgfcV6lbB95ZqFwH3lmoXQfeV6deB89UrV8HhiIHYAeJFRphB9ZUq2IH31ipYwe3TbxkB75RtmUHiCYBZgffV6lnB4sq+WgHjQopaQe8T7lqB8JPtWsH31inbAffWKdtB7QOUW4HrApSbwesC1FwB7MNUHEHqwpScgeqCUxzB6sJT3QHqAlPdQepCVB2B6kJTncHqApOeAepCk15B64NUHoHrwxRewevDE98B60KUH0HswpWfgesCEx/B7ENUIAHqQlMgQetCE6CB60LUoMHqAlPhAepCkyFB7AJnIYHiQUnhweDEOyIB7kqmIkHhiDrigeIJQSLB6Mor4wHhRvojQeyKZ+OB7YyoY8Hig8ikAeb/EiRB5r7R5IHo+9NkweSAzSUB5/7TJUHpfpQlgeg9k6XB6zwVZgHpvFNmQeg80maB6/pV5sHtvtanAey6FWdB7oLVJ4Hs+1enwe3+1ygB7XyWqEHtO5Zoge2C1SjB7PwXaQHuQlUpQe39lmmB7UHVqcHs+tcqAek8VGpB7kKVaoHtwlYqwer61WsB6LzUK0HvO9Zrge551ivB7npWbAHuuhXsQe251OyB7XoVLMHtuVVtAer7Va1B530SbYHJuQutwcy2yO4BzbjFLkHG9w2ugcG3jy7BxfSOLwHEdM7vQcp2iS+BxTZML8H9dpAwAce1S3BB/bhPsIH+to/wwf90TzEBwHRNsUH8uI+xgfZ3UPHB/XROsgHEdg0yQf/3jzKBwjRNcsH2eJAzAfa5T7NB93pO84H2NtBzwfZ4ULQB9XcPNEH1OA70gfY5z7TB9joP9QH1+pB1QfU3UHWB9TmPNcH1uxC2AfV5kbZB9TdRdoH1OxA2wfU50zcB9boR90H1epG3gfU6kjfB9DmT+AH0+dN4QfQ40viB9DrSeMH0e1Q5AfP6VLlB9PsSuYH0O1V5wfK61foB8zsWOkHx+5Y6gfK8VjrB8bqWuwHzfBX7QfL8FfuB8rtVu8HzfJX8AfD61rxB8bxWPIHxPRY8wfE6lv0B8LtWPUHv/JY9geyDlT3B7IMVPgHtA5R+QeyC1b6B7QOUvsHtgJZ/Ae47VX9B7btV/4HwPJW/we16lUACL7sVQEIuOlSAgi88VMDCLvoVAQIwe9WBQjB8lgGCAT5DAcILvYUCAgz9QoJCDb2GAoI0+xQCwgnAukMCAoG7w0IL/rvDggu6/UPCDTm+xAIPOgGEQgu4B8SCM7nSBMIyO5YFAir9FUVCLb7WxYIuPxcFwi6+loYCLrwVBkILPDyGgjM7lcbCL7rVhwI2ec9HQjv3j0eCBrdNh8IxuxYIAgUCOMhCBz+4CIIFAbgIwgMEOMkCBzr6yUIG+bvJggU8PknCBXr9igIFRTbKQgKF9oqCBz05CsIGOfzLAgZCtotCB794C4IIwXfLwgfDdgwCBcT1TEIHvfqMggN7AczCAAT2DQIGPT3NQgR8P82CCQB6zcICfAJOAglBu45CCIN3DoIHvv4OwgJ6ws8CBbzAD0ID/YIPggGBfo/CB8T4EAIFvQDQQgR7QdCCCAB90MIDO0BRAgO8ARFCAUD+0YIIQzvRwgXGuZICBj7DUkID/v8SggHCQBLCAkGAUwIBQMGTQgJCPpOCAP9BU8IAgn6UAgBCPxRCAID/1IICPz/UwgGB/lUCAME/VUIC/j9VggH9wpXCBr7/lgIAgL7WQgACfpaCAUG/lsICv8JXAgK//xdCAT3+l4IAgr6XwgQBftgCBUO+GEIDx/xYggREPZjCAca9WQIBAz1ZQgFDPRmCAAM9GcI/xH6aAgHDPNpCAEJ9WoI+gb5awgADO1sCAEH9m0I/Qb/bggACP5vCAIIAnAIBQjxcQgFB/ZyCAEIAXMIAwkCdAgJDuF1CAwD7XYICQn1dwgHDf14CAcPBHkICAbteggL/OF7CBAL7HwIChQCfQgLAeR+CAH5zX8IBffVgAgQCduBCA8W6oIIB/nYgwj678uECP/wy4UIDxfmhggKHPeHCP31zogIAgX0iQgB9feKCP/19YsIAvz5jAj1CeyNCP79744I+QHujwgE/vaQCAH37JEI/Q3Vkgj5EOSTCPT84ZQI+AfYlQj69+iWCAQL05cI5PDjmAjo7+qZCPT7zJoI6fPWmwj28uicCAIM/50IARD8nggAEP2fCPcXAKAIDAP1oQgCGP2iCA4Q9qMIAhv8pAgOEvClCAkW+KYIEAjspwj/8uyoCP7y7akIDQ72qggJ9uirCAv85awI7O/trQj29eCuCAcZ9K8ICh71sAgNE+qxCAoc9LIIDw3wswgM/OG0CAwF47UIFQnftgjj7t23CPLx67gIEgPWuQj87NW6CPbt27sI9/DXvAj969G9CAr71L4I7+rMvwjv68vACOXp1MEI8e3Nwgj63b7DCPjmxsQI7ujLxQjj4ebGCN3j5ccI9t25yAjh6tnJCOzj48oI2+biywju377MCNvizM0I4uHCzgjv4d7PCODi1NAI3uHS0Qjg49bSCNzp3tMI4O3a1Ajm3+fVCO7e0tYI79jG1wjt18bYCNfgx9kI3d7A2gjh4dDbCNXq6dwI0+7m3Qj36NreCOnfut8I3Nzm4Ajs6NLhCOPq1OII1fLh4wjX5OnkCOLT4uUI7dTO5gj169bnCO/rzugI6ezV6QjZ9drqCOTy1+sI0ubn7AjU7eLtCNnx3u4I+9Xl7wjk3t7wCO3q1vEIAvja8gj/3OTzCA/91fQI9vPT9Qjm49j2CPTT4vcIA+rQ+AgXCeH5CA36zfoI/t7W+wgM+tb8CBYB0v0IBPjZ/ggNAtX/CBH4zwAJGxPuAQkXEOcCCSEk5QMJDtviBAkj/OoFCR/65gYJJBfeBwkcIOwICSwH9QkJDSPnCgkcJuoLCSUA3gwJKQv2DQkSH+oOCRke7A8JEinpEAkoFvwRCSkd7hIJHCD9EwkcIQEUCRAi+RUJFR/3FgkYHPAXCRYe8hgJIxn8GQkkJfAaCRUR7BsJGhHtHAkRIuwdCSIg6h4JGBj3HwkfEvQgCRAe+yEJGA7vIgkSEfMjCR8V+yQJFxbpJQkcF+cmCRMW9ycJDxX2KAkS//IpCRT27CoJFfXsKwkW9uMsCRj16y0JGPbmLgkU9+0vCRjz7zAJGuznMQkVAOgyCRfz8DMJGvvlNAkd7+U1CRjz6zYJHwb2NwkfCPU4CR8M+jkJJ/jxOgkh8ek7CRv24jwJGejjPQkV6+Q+CRrz7z8JG/PrQAkb+t5BCSHz5UIJJfrtQwkc8epECRrz50UJGfL1Rgkl9fJHCR3080gJHPL0SQkd+AZKCRz6CksJG/YITAke+ApNCR3yCk4JHvUFTwke8gNQCSD3BFEJHvAHUgkf8QdTCSDzBlQJGfkEVQka8wZWCR/wBlcJHvEGWAke9gRZCRr3CFoJIPYGWwkf9AVcCRz1AF0JH/UKXgkf9wpfCR70DGAJHvUMYQkf9gliCR71C2MJHvYLZAkf9AxlCR30C2YJHfMLZwkf9AxoCR72CGkJHfULagkD9Q5rCQDzC2wJAfUNbQkD9AxuCQLyCm8JAvQJcAkC8wpxCQL0CnIJA/YOcwkE9w50Cf8MAXUJAwIAdgkG/wJ3CQHxCngJA/8KeQkBCAt6CQEIDHsJAvoJfAkF/Ap9CQX9Cn4JBP4LfwkG/wuACQUAC4EJBgEKggkF/wqDCQUAC4QJBP0KhQkE/gqGCQb/CocJBgEKiAkFAQmJCQT/DIoJBP4LiwkFAQuMCQYBCo0JBgEKjgkGAQqPCQT/DZAJBgELkQkF/wqSCQX/CpMJBf8KlAkEAA2VCQX/CpYJBQELlwkF/wqYCQX/CpkJBQALmgkGAQqbCQYAC5wJBgAKnQkFAAqeCQYACZ8JBQAKoAkF/wqhCQUACqIJBf8KowkF/gqkCQYBCqUJBgAKpgkGAAqnCQUACqgJBgAKqQkFAAqqCQYACqsJBgEKrAkE/wytCQb+C64JBQEKrwkFAQmwCQX/CrEJBP0KsgkFAQmzCR7+B7QJHgP+tQkc+wG2CRz5AbcJHP7+uAkg/Qi5CRv7ALoJIPcKuwke9gu8CSD4Cb0JHvsIvgkf+Qi/CR/4C8AJHvgJwQke+gjCCSD8CcMJIPoGxAki/AnFCSL7BsYJHvoGxwkiDuDICSH/BskJHfsCygkd/gHLCSH8B8wJIPgKzQkf9gvOCSL2Cs8JHvgJ0Akg9QnRCSD4CtIJH/gI0wkf+ArUCR/1DNUJIfUM1gke+AfXCSP3CtgJH/sH2Qkf+AfaCR/7B9sJHvsG3Akf9gbdCSD7Bt4JIfsG3wkh+QbgCSH6B+EJIfoG4gkg+QDjCR74AOQJIfsD5Qkg+gbmCSH3AucJH/cG6Akh9AfpCR/1B+oJIfUG6wkh9QbsCSD3Bu0JIPUH7gkf+ATvCSD0BvAJH/gE8Qkg9gfyCSH6BfMJIPwF9Akh/AP1CSD6BPYJIPwD9wkg/AP4CR/5BPkJIvsE+gkj/QP7CSP0CPwJH/gB/Qkg9gT+CSP8Bv8JI/gGAAol9QcBCiX1BAIKI/IIAwol8wcECiXzCAUKI/QEBgon9wYHCh30CAgKHPoGCQoc+gQKCh32BwsKHfwIDAoeAwENCiAD/w4KKfn8DwokA/wQCif/+xEKJfv2EgohCAATCiAJ/xQKIgYBFQojBv8WCh8C9BcKIgcBGAogCeoZCiMDARoKIwX+GwokBPkcCiMFAR0KHQL7Hgoh/P4fCiT/+SAKK/rsIQon+PIiCicC9SMKIQH+JAogB/8lChwD+SYKHwf+JwofCgQoCh8N/ykKHQn2Kgoh/fUrCiD/9SwKHgL0LQofBvIuCh4I8C8KGQL4MAocAvcxCh4E9jIKGwT5MwohCPc0ChoG7jUKIwDqNgoeDOQ3Ch0I7DgKGwn2OQocBu86CiAL5jsKGQfxPAoiBeU9CiIJ5D4KHfTwPwon/ulAChkF9UEKGAHxQgoVC+JDCh8N4UQKGgzfRQoZEdpGCh/28kcKIPX2SAog9vlJCif+8EoKEgvgSwoD9ddMCvndwk0K8tnCTgr7499PCiAH6lAKEB36UQod9O1SChgG9FMKIQPtVAoiBPZVCikB9FYKI/3rVwoaBvBYCiAH9FkKHQjzWgoaCPJbCh8J7VwKIAfvXQodC+5eChoH9l8KHvsGYAoh+wVhCh/4C2IKIfn/Ywoi8wpkCiPxC2UKI/IKZgoi+gVnCiTyCWgKIvMKaQoj8QtqCiPvDGsKJPAMbAok8gptCiLxCm4KIfIKbwoj8ghwCiTzB3EKJPEJcgok8QpzCiT1BnQKIP/2" }
  },
  inverted: {
    bust: { scale: 0.081215, b64: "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" },
    hips: { scale: 0.064708, b64: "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" },
    plush: { scale: 0.040908, b64: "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" },
    masculine: { scale: 0.103249, b64: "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" }
  },
  folded: {
    bust: { scale: 0.076567, b64: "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" },
    hips: { scale: 0.060603, b64: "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" },
    plush: { scale: 0.046159, b64: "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" },
    masculine: { scale: 0.103321, b64: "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" }
  },
  crouched: {
    bust: { scale: 0.080626, b64: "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" },
    hips: { scale: 0.061495, b64: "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" },
    plush: { scale: 0.039191, b64: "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" },
    masculine: { scale: 0.100953, b64: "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" }
  },
  sprawled: {
    bust: { scale: 0.077042, b64: "lwD9/AGYAP78AZwA//0CnQD9+wOiAAD9A6UA/vsDpgD//ASpAP/9AK8A//wAsQD/+wAbAfv9ABwB9/oBHQH1+gIeAfX7AR8BEfTsIAH2+AEhAff4ACIB9/kBIwH6/fwkAQr37yUB+PYAJgH6+QInAfv9BigB/P0GKQH49gMqAfn2ASsB/wEDLAH69gEtAfz+/y4B9/7+LwHz/QEwAfT7ATEB9f4CMgH5/wE2AfkA/TcB9QH6OQH7/QA6AfX7ATsB9voAPAH+/P49Afb//D4B9P//PwH2AP5AAfn7AUIB/vsEQwH8+QNEAfv4AkUB//gARgH79P5HAf74AEgB/PT/SgED+v5LAQD9A0wB+/T/TQH99gBOAfv2AU8B+vYCUAH++QBRAf76AFIB/PkBUwH9+gRUAfn2AlYBAPT/VwH58vxYAfn1/lkB+fb/WgH/9P9bAfr0/VwB+PL8XQH49P1eAfX2/18B9/P6YAH49PphAfn1+WIB+fb1YwH69vdkAfv1+WUB+/b4ZgH69PhnAfz1+2gB/PX6aQH99fxqAf31+msB/vX9bAEA9PxtAQD0+W4B9vn/bwH4+gBwAfb1+3EB+PP5cgH3/vdzAfcB+nQB+Pf7dQH5+v52Afv8/3cB/P4AeAH49Pt5AfcC+noB+Pb5ewH2/vV8AfcE/H4B+/78fwH4/PmDAfYD+IQB9QH3hQH1AfqHAfr/+4kB9//3igH2AfqLAfb7A4wB9PsBjQH29veOAfj69Z0BMqWnngErq7CfATOmpqAB36vUoQEyna+iAQX49aMBA/j7pAECxcqlAdqG7qYB74UcpwEFqR2oAUah96kBPdb2qgFCucerAQbo7qwBG94NrQEZ8O+uAeG0D68BEMMasAH89QGxAf/rBLIB8OkE5gL5+ATnAvj9/+0C+PX47gL29/fvAvX69vAC9f718QL5APv7Avb49wED+AT5AgP98/cDA/j59QQD+vX1BQP68/IGA/cB+AcD+fD/CAP4BfkJA/f58woD+fP0CwP+8vMMA/f/9Q0D+f/8DgP3A/gPA/gE+BAD+PYBEQP1+/QSA/b48hMD9v71FAP5Bv8VA/QA+BYD9gT8FwP8BAIYA/sEARkD+P76GgP3+vQbA/oEARwD+/v4HQMA+/geA/gC/h8D+QP/JAP7//0mA/39/CkDBPgBKgP69QQsA/evEy4D7+wFLwPl0wcwA/nzBjED8+QCMgP79QM1A/0DAjYD+wD+yQUC/AHKBQP8Ac8FAfwC0AUD+gLYBQH8A9kFAvsD3wUB/QDjBQH9AOUFAPwAPAYF/QA9Bgn6AT4GC/kCPwYL+wFABgn8/kEG9vjyQgYJ+gBDBgn5AkQGBv0GRQYD/QZGBvj48UcGCPcBSAYI9gBJBgj2AEoGBvkCSwYI9wNMBgf2AU0GBfsFTwYG9gFQBgX4A1EGCPwAUgYL/f9TBg39AVQGDf0BVQYL/gJWBgr9A1cGB/8CWwYE//9cBggB/V0GCgD+XgYIBPxfBgX9AGAGDfsAYQYK+gFiBgL8/mMGCv/8ZAYG/AFmBgT5A2cGAvsEaAYC+P9pBgL4AGoG/vj9awYC+wRsBgX0/20GBPUBbgYF9gFvBgL6AHAGAPgAcQYD+QFyBgX4AnMGA/oEdAYG9QJ2BgX0/XcGB/L8eAYG8/15Bgb1/3oGB/X+ewYH9v98Bgj0/X0GCfb/fgYJ8/p/Bgj0+oAGBvb2gQYJ8/uCBgf1+YMGBvX3hAYF9fmFBgX2+IYGBPX7hwYF9fmIBgP1/YkGBPT5igYC9P6LBgv3/owGCfn/jQYI+gCOBgr1+48GCPT5kAYJ/veRBgkC+pIGCPf7kwYH+v6UBgX8/5UGBP4AlgYI9PqXBgoA+ZkGCff3mgYK/vWbBgsA+pwGCQT8nQYF/vyeBgsA9p8GCwH5owYKA/mlBgb/+6YGBAH+pwYJ//eoBgr7A6kGDfoAqgYL+farBgj8+awGCPv1rQYK+PeuBgUA/r8GzaanwAbOpaPBBtyxtsIG04HFwwb7+PXEBv34+8UGH6jQxgYpivbHBhGFHMgG+JojyQa5ofLKBsDP+csGu8PXzAbLr7TNBvvq8M4GAMfLzwbm8PDQBunx59EGEecD0gYj0ATTBiGrD9QG8MQZ1QYM6QUHCAn7AAgIA///CwgI9fgMCAP1/A0ICvf3DggL/vUPCAcA+hkICvv2IAgG9PchCAj59SIIBvX1IwgD8/ckCAkC9yUICAT4JggH8v8nCAf//CgIBvH0KQgD8vIqCAn/9SsICAX6LAgI9vMtCAv99C4IC/v0LwgK9/IwCAf18TEICwD3MggGBQAzCAD38DQICgP7NQgJBP02CA3+9zcIBAQCOAgI/vo5CAr68joICgD7OwgFBAE8CAkD/j8IBvv3QAgEAf9BCAUDAEIIBf/9RggE/vxHCAL9/EgI8PEBSQj91wxKCAmuE0sIAbsVTQgO6wVOCAMBAk8IEegGUAgM5gFRCAXwBFIIBu0HVQgG+ANWCAMDAg==" },
    hips: { scale: 0.06406, b64: "swEH/f60AQj+/rUBCP3+tgEI/v63AQf+A7gBCP4CuQEH/gK6AQf+ArsBB/79vAEB/ve9AQL+974BAv/3vwEB//fAAQL/98EBAv/3wgEB/vfDAQj+/8QBBv77xQEG/wTGAQT++McBAv/3yAEB//fJAQL+98oBBP75ywEE/vnMAQP++M0BBP75zgEF/vnPAQf9/tABB/4C0QEE/vnSAQf+/dMBAf/31AEH/gLVAQf/A9YBBv761wEG/fvYAQb8+9kBBvz72gEI/f7bAQj9/twBCP4B3QEH/f3eAQj+Ad8BCP4C4AEH/wThAQf/AeIBB/4C4wEH/gHkAQH8+OUBAPz35gEA/PfnAQD99+gBAfz36QEA/PfqAQj9/usBCP8C7AEF/PrtAQf9/e4BB/4B7wEA/ffwAQD89/EBAPz38gEA/PfzAQH8+PQBBPz59QEB/Pj2AQf9/vcBAvz4+AEC/Pj5AQf9/voBAPz4+wEH/f38AQf+Af0BBPz6/gEH/f7/AQf9/QACB/3+AQII/gACAgj/AQMCBwADBAIHAAMFAgf/AQYCB/8BBwII/gEIAgf9/gkCB/8BCgIH/gELAgD8+AwCAPz4DQIA/PgOAgD8+A8CAfz4EAII/f4RAgf/AxICA/z5EwIH/wIUAgD8+BUCAPz4FgIC/PkXAgD8+BgCAfz4GQID/PkaAgf9/hsCA/z5HAIH/f4dAgf/Ah4CAPz4HwIB/PggAgf9/iECA/z5IgIH/v4jAgf/ASQCAPz4JQIH/wImAgD8+CcCBfv9KAIH/f8pAgX8/SoCB/4BKwIH/wEsAgf/AS0CBwADLgIF+/wvAgcAAjACBfz8MQIA+voyAgD6+jMCAPr6NAIC+vo1Agf9ADYCBPv7NwIH/QA4Agf/ATkCAfr6OgIA+vo7AgD6+jwCAfr7PQID+vs+AgL7+z8CA/v7QAID+/tBAgD6+kICAPr6QwIC+vtEAgX+A0UCBv4DRgIG/gNHAgX+A0gCBv4CSQIG/gJKAgb+A0sCBv4DTAIG/gNNAgb+A04CBv4DTwIG/gJQAgX+A1ECBv4DUgIF/gNTAgX+A1QCBP4EVQIF/gNWAgb+AlcCBv4DWAIG/gNZAgb+A1oCBv4DWwIE/vhcAgf/Al0CCP4BXgIF/vlfAgf9/2ACB/8CYQIF/PtiAgT8+mMCBPz5ZAID/PllAgf/AWYCA/z5ZwIH/gFoAgf/AmkCAfr7agIG/wNrAgf/AmwCBgEEbQIGAQRuAgb/BW8CBv4EcAIF/wVxAgUABHICBQEEcwIGAQR0AgYABXUCA/4EdgIE/wV3AgT/BngCBAAFeQIFAQV6AgT+BHsCBP4EfAIEAAZ9AgQBBn4CBAAGfwID/gSAAgP+BIECBAAFggIE/wWDAgP+BYQCA/4FhQIDAAaGAgYBBYcCAwEFiAIEAgSJAgQBBIoCBAIEiwIEAQWMAgYABI0CBgEEtwIAAgS4AgABBbkCAAEEugIAAQS7AgACBLwCAAIEvwIBAQTAAgECBcECAgIEwgIBAQXDAgICBcQCAQEExQICAgXGAgICBccCAgEEyAICAQXJAgEBBcoCAgEFywIBAQXMAgIBBc0CAgIFzgICAgTPAgIABdACAgEF0QIE/gTSAgT9BNMCBP4E1AIE/gTVAgT+BNYCBf4E1wIE/gTYAgT+BdkCBAAE2gIDAATbAgQBBdwCBAEE3QIDAQTeAgMCBd8CBQEE4AIDAQThAgIABOICAwEE4wICAQTkAgIABeoCAQEF6wICAAXsAgABBPQCAQIE9QICAgT2AgMCBfcCBP8F+AID/wX5AgQBBPoCAwAE/gIBAQQOAwUA/RADBQD7FAMTAvkVAwkB/xYDDwH8FwMdA/AYAxwD9BkDDAEEGgMGAAQbAxoD+RwDBgEHHQMAAQceAxQC/x8DFwP9IAMrBvshAwsC3yIDBQTbIwMdBAIkAxICBSUDMgX1JgMJAQknAwAADygDKgUBKgMJAPYrA/0A4CwDAv/8LQMiBOIuAwP+8jADDQDwMQMI/u0yAxH/5zMDAP71NAMbBN41AxwC6zYDFQMDNwMABtY4AwIJyjkDEQPdOgMrB+o7Aw0JzzwDLwbnPQMZAeY+Azb+FT8DDwASQAMGABBBAyH9G0IDDv0jQwMhARFEAyjoOkUDHO47RgMH9zJHAwD6LEgDMvscSQM/zzhKAy7QP0sDHc1RTAMX5UlNAwXyP04DAPczTwMP21NQAwToTVED//JDUgMYnUFTAwnDU1QDAOFOVQP760dWA/7zPlcDAfcvWAMDqElZA9m3PVoD7cdHWwP53UhcA/zxOF0D2JcoXgO50SJfA97RNGAD+vAxYQPHqy1iA6vAAGMDvuQSZAPf4RtlA/PrFWYDAPUhZwMAAgxoA6vKE2kDxfEGagPa9ghrAwD4CWwDA/wPbQOy3gJuA0j8Cm8DS+4ecANU9vlxA1D4AnIDXO3wcwNKAOR0A0i3HXUDT7IDdgNVww13A1jH6HgDM6IxeQO6lPB6A+OB3nsDwJLefAMPgeF9AwKHzH4D14wUfwPGsLiAA6jR5oED0q20ggOsxteDA8LHxoQDAL7LhQM/BNuGAxESwIcDIRW5iAMrFMaJA1HA34oD9hm3iwMVGLqMA0P3zI0DTtvWjgMsFcCPAz/z0pAD8BTEkQMNlMaSAzEL0JMDDqTDlAMtvNCVAzfh2ZYD4a22lwMPyNeYAxkZx5kDKAzTmgMTCdSbAwwNxpwDCw/ZnQMXE9eeAwMH/J8DKAXgoAML/v+hAyrv5qIDIPTuowMJ+QGkA7jNzaUD8bTApgMJ2+enAwXn86gD/fcBqQP2+wWqA+v0C6sD0vwCrAOz6/CtA8X3+64DAvoDrwPt/wawA/7i7bEDAfwFsgPf19mzA+Du8bQD+9jitQP02uO2A+rY3bcD+/4GuAP5/wa5A/P8A7oD+/0HuwP7+QO8A+3p770D5OntvgME7Py/AwPs+MADBPUBwQMD+APCAwP6A8MDBPoExAME+gTFAwT2B8YDA/kFxwMD9wXIAwX1B8kDBvUHygMG9QbLAwT2BcwDBfYHzQME+wXOAwP5BM8DA/wE0AMF/QPRAwP7BdIDA/kE0wMD/ATUAwX8BNUDBPkE1gMG+AfXAwX4BtkDBvcF2gMD/ATbAwX9BNwDA/oF3QMH/wLeAwUC/+ADBgAC4QMHAAHiAwb+A+QDBvwE5QMFAQDmAwUC/+gDBQEA6QMGAALtAwQBAPIDBAEAKgUVBfE2BRL4+jcFAu/7OAUD9wE5BQP5BD8F+Anz1gb5/f7XBvj+/dgG+v762Qb4/v7aBvj+AtsG+f4C3Ab6/wTdBvn+A94G+f4C3wb5/v3gBvr+BOEG/v734gb+//fjBv7/9+QG/v/35Qb+//fmBv7/9+cG+f4D6Ab6/vvpBvn+/eoG+f4C6wb+//fsBv//9+0G/v747gb+/vjvBvz++fAG/P758Qb4/v/yBv3++PMG/P759Ab8/vn1Bvz++fYG+v8E9wb///f4Bv//9/kG+f3++gb8/vn7Bv//9/wG+f8D/Qb6/vr+Bvr8+/8G+vz7AAf4/f4BB/j9/gIH+P4BAwf5/f0EB/j+AQUH+f8DBgf5/wEHB/j+AggH/fz5CQf5/gEKB//8+AsHAP33DAcA/PcNB//89w4HAPz3DwcA/PcQB/j9/hEH+P4CEgf7/PoTB/r/AxQH+f4BFQcA/fcWBwD89xcH+vz7GAf//PgZB/n9/RoH/fz4Gwf//PgcB/n9/h0H/Pz5HgcA/PcfB/v8+iAH+f3+IQcA/PciBwD89yMH/fz5JAcA/fclB/n+ASYH+f8DJwf9/PkoB/z8+SkH+f3+Kgf5/f0rB/n9/iwH+P4ALQf4/wEuB/n/Ay8H+QADMAf5/wExB/n/ATIH+P8BMwf5/wE0BwD8+DUHAPz4NgcA/Pg3BwD8+DgH//z4OQcA/Pg6B/j9/jsH+f8CPAf9/Pk9B/n/Aj4HAPz4PwcA/PhAB/38+UEH/fz5Qgf9/PlDB/n+/kQH+f3+RQf5/wJGB//8+EcH+f3+SAf9/PlJB/n+/koH+f8BSwcA/PhMB/kAA00HAPz4TgcA/PhPB/v7/FAH/fv7UQf6/P1SB/n+AVMH+f8BVAf5/gBVB/kAA1YH+QADVwf5AANYB/36+1kH+/z9Wgf/+vpbBwD6+lwHAPr6XQcA+vpeB/76+l8H+f0AYAf5/gFhB//6+mIHAPr6Ywf9+/tkB/36+2UH+f3/ZgcA+vpnB/n9/2gH+f8CaQf9+vtqB/77+2sHAPr6bAcA+vptB/z+A24H+v4Dbwf6/gNwB/z+A3EH+v4Dcgf6/gJzB/r+A3QH+v4DdQf6/gN2B/r+A3cH+v4DeAf6/gJ5B/v9A3oH+/4Dewf7/gN8B/r+A30H/P4Efgf6/gJ/B/v+A4AH+v4CgQf6/gOCB/v+A4MH+v4DhAf6/gKFB/z++IYH+f4Chwf4/f6IB/38+IkH+f3+igf5/f+LB/v8+owH+f39jQf9/PmOB/38+Y8H+f8BkAf6/wSRB/r/BJIH+gEEkwf5AAKUB/r/BZUH+/8Flgf6AAWXB/sBBJgH+gEEmQf6AQOaB/sCBZsH/P8FnAf7AQSdB/3+BJ4H/AEGnwf8/wWgB/wABaEH/AEFogf8/gSjB/wABqQH/f4EpQf8AAWmB/z+BKcH/AEFqAf6AQWpB/3+BaoH/P4Fqwf7AQWsB/oABa0H/QEFrgf9AgWvB/0BBbAH/QIFsQf8AgSyB/wBBLMH/AIEtAf7AQW1B/oBBNsHAAIE3gcAAQTfBwACBOAHAAIE4wcAAQTkBwACBOYHAAEF5wf/AgXoB/8BBekH/wEF6gf/AQXrB/4CBewH/wEE7Qf/AQTuB/4CBO8H/wEE8Af+AgXxB/4BBfIH/gAF8wf+AgX0B/4CBPUH/gAF9gf8/gT3B/v+BPgH/P4E+Qf8/gT6B/z9BPsH/P4F/Af8AQT9B/wBBf4H/gAE/wf8AQQACP4BBAEI/AEEAgj9AAQDCP0CBAQI/gEEBQj+AAUKCAABBBMI/gIEFAj7AAUVCPz/BRYI/P8GFwj9/wUYCP0ABBoI/wEEGwj9AQQfCP8BBTEI+wD+MgjnA/k0CPMB/TUI7gL7Ngj4AQA3COQD8DgI9AEEOQj8AAI6CPECADsI4wP1PAjtAv49CNUF7j4I9APdPwj5AQZACOcDAUEI5QP9QgjuAgVDCNAF/EQI0AX0RQj4BNtGCPICB0cI+AEKSQj+APxKCP7//EsI/f/7TAjfBOJNCAD+904I6AHnTwj7/vBQCPf+7FEI8f/pUgj1//JTCO8C31QI6gHiVQjzAPNWCOQC6lcI6AMEWAj9BdpZCPsJzVoI5gPfWwjaBuZcCMUBD10Iuf0KXgjyCdFfCNEAEmAI3wESYQj1ABFiCNn9GmMI8f0iZAi/6SllCNnpO2YI6fI5Zwj59zRoCNLaOGkI39dLagj370NrCMy3QGwI7MlVbQj65E9uCADxQm8IAfJDcAjptklxCP7AUXIIAuBOcwgF60d0CByVL3UIK7g7dggWx0Z3CAndSHgIAvI7eQgUokJ6CEfRInsII9E0fAgD8zB9CD+uKn4IV8j7fwhC5BKACCHhG4EICOYjgghVyxKDCDvyBYQIKPUIhQj/9w+GCP73HIcIT98CiAi28huJCKv1+ooIrPUDiwiq/e6MCLW8HY0IsLYDjgirxQ2PCKPd8JAI34zbkQhCkfSSCOSTLpMIIYPclAg4i+OVCPGB4ZYIO5QKlwg6srmYCC2ttJkIVsDXmghMxsqbCAC+y5wIvwTbnQjvDMueCM8H1Z8I2xS/oAiwvd+hCOkSwaIIsN3WowjrGLmkCLz1zKUI1BXBpgjB8tKnCO6jxagI85TGqQjOC9CqCNO80KsIyuDZrAgfrLatCO7I2K4I5hnIrwjqE9ewCOwD9LEI+QT+sgjYBOCzCNrn57QI3/PttQj4+AG2CD7Ix7cIDrTAuAgE9gm5CAT3AboI+d3puwj86PS8CAr7Bb0IFvMNvghH8PC/CDz3+8AIIu3wwQhO5eXCCP76BMMIE/8GxAgs/gLFCA3X38YIF9bbxwgA/AXICCPm6MkIBtbfyggf2NvLCAf/BswIBf4GzQgH/wbOCAHl8s8ICvwE0AgH/gfRCAL5BNIIFuft0wj89gXUCPzs+9UI/ez41gj89QHXCP35A9gI/PoF2Qj7+gTaCP35BdsI+/UH3Aj69QfdCP38BN4I/foD3wj89wfgCPz7BeEI/fgF4gj79QbjCPv2B+QI/PwF5Qj9+QTmCP38BOcI+/0E6Aj8+gTpCPr3BeoI+/kF6wj6+AfsCPn5Bu0I+foF7wj6/QTwCPz7BfEI+f8C8wj7Av/0CPn/AvUI+f0E9gj8/wP3CPwBAPkI+wEA+gj8AAH7CPsBAfwI+wL//Qj6AAH+CPsC/0oK7vj6Swr57/tMCv73AU0K/fgE" },
    plush: { scale: 0.042975, b64: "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" },
    masculine: { scale: 0.10313, b64: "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" }
  }
};

// src/ui/webgl-belly.ts
var vSub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
var vDot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
var vCross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0]
];
var vLen = (u) => Math.hypot(u[0], u[1], u[2]);
var vNorm = (u) => {
  const l = vLen(u) || 1;
  return [u[0] / l, u[1] / l, u[2] / l];
};
var smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};
function decodeBase64Bytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function decodeInt16Floats(b64, quant = MIDRIFF_QUANT) {
  const bytes = decodeBase64Bytes(b64);
  const view = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
  const out = new Float32Array(view.length);
  const inv = 1 / quant;
  for (let i = 0; i < view.length; i++) out[i] = view[i] * inv;
  return out;
}
function decodeUint16(b64) {
  const bytes = decodeBase64Bytes(b64);
  return new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
}
var cachedMannequinAsset = null;
function getMannequinAsset() {
  if (cachedMannequinAsset) return cachedMannequinAsset;
  const indices = decodeUint16(MANNEQUIN_INDICES_B64);
  const adjSets = Array.from({ length: MANNEQUIN_VERT_COUNT }, () => /* @__PURE__ */ new Set());
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i];
    const b = indices[i + 1];
    const c = indices[i + 2];
    adjSets[a].add(b);
    adjSets[a].add(c);
    adjSets[b].add(a);
    adjSets[b].add(c);
    adjSets[c].add(a);
    adjSets[c].add(b);
  }
  cachedMannequinAsset = {
    indices,
    neighbors: adjSets.map((s) => Array.from(s)),
    poses: {},
    morphBytes: {}
  };
  return cachedMannequinAsset;
}
function resolveMannequinPose(posture) {
  if (posture === "inverted") return "inverted";
  if (posture === "folded") return "folded";
  if (posture === "crouched" || posture === "upright") return "crouched";
  if (posture === "sprawled") return "sprawled";
  return "curled";
}
var cachedAsset = null;
function getMidriffAsset() {
  if (cachedAsset) return cachedAsset;
  const basis = decodeInt16Floats(MIDRIFF_BASIS_B64);
  const indices = decodeUint16(MIDRIFF_INDICES_B64);
  const morphs = {};
  for (const key of Object.keys(MIDRIFF_MORPHS_B64)) {
    morphs[key] = decodeInt16Floats(MIDRIFF_MORPHS_B64[key]);
  }
  const adjSets = Array.from({ length: MIDRIFF_VERT_COUNT }, () => /* @__PURE__ */ new Set());
  const edgeCounts = /* @__PURE__ */ new Map();
  const addEdge = (a, b) => {
    adjSets[a].add(b);
    adjSets[b].add(a);
    const lo = a < b ? a : b;
    const hi = a < b ? b : a;
    const key = lo * 65536 + hi;
    edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
  };
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i];
    const b = indices[i + 1];
    const c = indices[i + 2];
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }
  const isBoundary = new Uint8Array(MIDRIFF_VERT_COUNT);
  for (const [key, count] of edgeCounts.entries()) {
    if (count === 1) {
      isBoundary[Math.floor(key / 65536)] = 1;
      isBoundary[key % 65536] = 1;
    }
  }
  const neighbors = adjSets.map((s) => Array.from(s));
  const edgeFade = new Float32Array(MIDRIFF_VERT_COUNT);
  const ySpan = Math.max(0.01, MIDRIFF_MAX_Y - MIDRIFF_MIN_Y);
  for (let i = 0; i < MIDRIFF_VERT_COUNT; i++) {
    const yNorm = (basis[i * 3 + 1] - MIDRIFF_MIN_Y) / ySpan;
    edgeFade[i] = smoothstep(0, 0.08, yNorm) * smoothstep(1, 0.92, yNorm);
  }
  cachedAsset = { basis, indices, morphs, neighbors, isBoundary, edgeFade };
  return cachedAsset;
}
function buildPreyBodyProfile(item) {
  const heightCm = clamp(item.heightCm ?? 165, 60, 300);
  const weightKg = clamp(item.initialVolume || item.volume || 58, 5, 600);
  const hipCm = clamp(item.hipSize ?? 92, 40, 260);
  const hipRatio = hipCm / heightCm;
  const hipMult = clamp(hipRatio / 0.557, 0.78, 1.52);
  const bmi = weightKg / (heightCm / 100 * (heightCm / 100));
  const plushMult = clamp(Math.sqrt(bmi / 21.5), 0.84, 1.32);
  return {
    breastSize: clamp(item.breastSize ?? 0, 0, 40),
    bustShape: item.bustShape ?? "auto",
    hipMult,
    plushMult,
    hasPenis: Boolean(item.hasPenis),
    penisLengthCm: clamp(item.penisLengthCm ?? 15, 4, 80),
    ballsSize: clamp(item.ballsSize ?? 2, 1, 18)
  };
}
function smin(a, b, k) {
  const h2 = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return b * (1 - h2) + a * h2 - k * h2 * (1 - h2);
}
function smax(a, b, k) {
  return -smin(-a, -b, k);
}
function buildRealMannequinMesh(posture, scale, offset, profile) {
  const asset = getMannequinAsset();
  const poseName = resolveMannequinPose(posture);
  let basePos = asset.poses[poseName];
  if (!basePos) {
    basePos = decodeInt16Floats(MANNEQUIN_POSES_B64[poseName], MANNEQUIN_QUANT);
    asset.poses[poseName] = basePos;
  }
  const vCount = MANNEQUIN_VERT_COUNT;
  const localPos = new Float32Array(basePos);
  const bs = profile.breastSize;
  const isFlatMale = profile.hasPenis && bs <= 0.6;
  const mascWeight = isFlatMale ? clamp(1 - bs * 0.6, 0.35, 1) : bs <= 0.25 ? 0.45 : 0;
  const bustWeight = mascWeight > 0.6 ? 0 : clamp((bs - 2.2) / 5.2, -0.35, 1.55);
  const hipsWeight = clamp((profile.hipMult - 1) * 2.3, -0.45, 1.45);
  const plushWeight = clamp((profile.plushMult - 1) * 3.6, -0.48, 1.35);
  const weights = [
    ["masculine", mascWeight],
    ["bust", bustWeight],
    ["hips", hipsWeight],
    ["plush", plushWeight]
  ];
  const poseMorphs = MANNEQUIN_MORPHS[poseName];
  for (const [mName, w] of weights) {
    if (Math.abs(w) < 0.015) continue;
    const spec = poseMorphs[mName];
    const cacheKey = `${poseName}:${mName}`;
    let bytes = asset.morphBytes[cacheKey];
    if (!bytes) {
      bytes = decodeBase64Bytes(spec.b64);
      asset.morphBytes[cacheKey] = bytes;
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const k = spec.scale / 127 * w;
    for (let off = 0; off + 5 <= bytes.byteLength; off += 5) {
      const vi = dv.getUint16(off, true) * 3;
      localPos[vi] += dv.getInt8(off + 2) * k;
      localPos[vi + 1] += dv.getInt8(off + 3) * k;
      localPos[vi + 2] += dv.getInt8(off + 4) * k;
    }
  }
  const positions = new Float32Array(vCount * 3);
  const verts = new Array(vCount);
  for (let i = 0; i < vCount; i++) {
    const i3 = i * 3;
    const px = localPos[i3] * scale + offset[0];
    const py = localPos[i3 + 1] * scale + offset[1];
    const pz = localPos[i3 + 2] * scale + offset[2];
    positions[i3] = px;
    positions[i3 + 1] = py;
    positions[i3 + 2] = pz;
    verts[i] = [px, py, pz];
  }
  const normals = new Float32Array(vCount * 3);
  const ao = new Float32Array(vCount);
  const stretch = new Float32Array(vCount);
  const edgeFade = new Float32Array(vCount);
  edgeFade.fill(1);
  const indices = asset.indices;
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i];
    const ib = indices[i + 1];
    const ic = indices[i + 2];
    const ab = vSub(verts[ib], verts[ia]);
    const ac = vSub(verts[ic], verts[ia]);
    const fn = vCross(ab, ac);
    for (const k of [ia, ib, ic]) {
      normals[k * 3] += fn[0];
      normals[k * 3 + 1] += fn[1];
      normals[k * 3 + 2] += fn[2];
    }
  }
  for (let i = 0; i < vCount; i++) {
    const n = vNorm([normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]]);
    normals[i * 3] = n[0];
    normals[i * 3 + 1] = n[1];
    normals[i * 3 + 2] = n[2];
    const nbrs = asset.neighbors[i];
    if (nbrs.length > 0) {
      let ax = 0, ay = 0, az = 0;
      for (let k = 0; k < nbrs.length; k++) {
        const nv = verts[nbrs[k]];
        ax += nv[0];
        ay += nv[1];
        az += nv[2];
      }
      const invN = 1 / nbrs.length;
      const lap = [ax * invN - verts[i][0], ay * invN - verts[i][1], az * invN - verts[i][2]];
      const concavity = Math.max(0, vDot(lap, n));
      ao[i] = clamp(1 - concavity * 42, 0.56, 1);
    } else {
      ao[i] = 1;
    }
  }
  return { positions, normals, ao, stretch, edgeFade, indices };
}
function buildPreyEnvelope(preyPositionArrays, skinPad) {
  if (preyPositionArrays.length === 0) return null;
  let minX = 1e9, maxX = -1e9;
  let minY = 1e9, maxY = -1e9;
  let minZ = 1e9, maxZ = -1e9;
  for (const arr of preyPositionArrays) {
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  const origin = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
  const nu = 48;
  const nv = 32;
  let rMap = new Float32Array(nu * nv);
  const twoPi = Math.PI * 2;
  for (const arr of preyPositionArrays) {
    for (let i = 0; i < arr.length; i += 3) {
      const rx = arr[i] - origin[0];
      const ry = arr[i + 1] - origin[1];
      const rz = arr[i + 2] - origin[2];
      const r = Math.hypot(rx, ry, rz);
      if (r < 1e-4) continue;
      const uF = (Math.atan2(rx, rz) / twoPi + 1) % 1;
      const vF = Math.acos(clamp(ry / r, -1, 1)) / Math.PI;
      const iu = Math.round(uF * nu) % nu;
      const iv = clamp(Math.round(vF * (nv - 1)), 0, nv - 1);
      const rPadded = r + skinPad;
      for (let dv = -1; dv <= 1; dv++) {
        const jv = clamp(iv + dv, 0, nv - 1);
        for (let du = -1; du <= 1; du++) {
          const ju = (iu + du + nu) % nu;
          const falloff = du === 0 && dv === 0 ? 1 : du === 0 || dv === 0 ? 0.99 : 0.975;
          const idx = jv * nu + ju;
          const val = rPadded * falloff;
          if (val > rMap[idx]) rMap[idx] = val;
        }
      }
    }
  }
  let tmp = new Float32Array(nu * nv);
  for (let pass = 0; pass < 3; pass++) {
    for (let iv = 0; iv < nv; iv++) {
      for (let iu = 0; iu < nu; iu++) {
        let sum = 0;
        let wSum = 0;
        for (let dv = -1; dv <= 1; dv++) {
          const jv = clamp(iv + dv, 0, nv - 1);
          for (let du = -1; du <= 1; du++) {
            const ju = (iu + du + nu) % nu;
            const val = rMap[jv * nu + ju];
            if (pass === 0 && val <= 0) continue;
            const w = du === 0 && dv === 0 ? 2 : du === 0 || dv === 0 ? 1 : 0.65;
            sum += val * w;
            wSum += w;
          }
        }
        const cur = rMap[iv * nu + iu];
        tmp[iv * nu + iu] = wSum > 0 ? Math.max(cur * 0.94, sum / wSum) : cur;
      }
    }
    const swap = rMap;
    rMap = tmp;
    tmp = swap;
  }
  return { origin, nu, nv, rMap };
}
function samplePreyEnvelope(env, dir) {
  const uF = (Math.atan2(dir[0], dir[2]) / (Math.PI * 2) + 1) % 1;
  const vF = Math.acos(clamp(dir[1], -1, 1)) / Math.PI;
  const gx = uF * env.nu;
  const gy = vF * (env.nv - 1);
  const x0 = Math.floor(gx) % env.nu;
  const x1 = (x0 + 1) % env.nu;
  const y0 = clamp(Math.floor(gy), 0, env.nv - 1);
  const y1 = clamp(y0 + 1, 0, env.nv - 1);
  const fx = gx - Math.floor(gx);
  const fy = gy - Math.floor(gy);
  const r00 = env.rMap[y0 * env.nu + x0];
  const r10 = env.rMap[y0 * env.nu + x1];
  const r01 = env.rMap[y1 * env.nu + x0];
  const r11 = env.rMap[y1 * env.nu + x1];
  const r0 = r00 + (r10 - r00) * fx;
  const r1 = r01 + (r11 - r01) * fx;
  return r0 + (r1 - r0) * fy;
}
var DEFAULT_TUNE = {
  scaleMult: 1,
  zOffset: 0,
  yOffset: 0,
  bloatMult: 1,
  skinPad: 0.044
};
var liveTune = { ...DEFAULT_TUNE };
function buildRealMidriffMesh(vol, preyPositions, build, predHipRatio, tune = liveTune) {
  const asset = getMidriffAsset();
  const vCount = MIDRIFF_VERT_COUNT;
  const hasPrey = preyPositions.length > 0 && vol.preyProg < 0.96;
  const tightness = hasPrey ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1) : 0;
  const skinPad = tune.skinPad + (1 - tightness) * 0.032;
  const fluidLin = vol.nonPreyFrac > 2e-3 ? Math.cbrt(vol.nonPreyFrac) : 0;
  const liqLin = vol.liquidFrac > 2e-3 ? Math.cbrt(vol.liquidFrac) : 0;
  const totalLin = vol.totalFrac > 2e-3 ? Math.cbrt(vol.totalFrac) : 0;
  const buildMorph = build === "average" ? null : asset.morphs[build];
  const hipDelta = asset.morphs.hipsWide;
  const pregDelta = asset.morphs.pregnant;
  const hipWeight = clamp((predHipRatio - 1) * 1.35, -0.35, 1.35);
  const pregWeight = hasPrey ? clamp((0.18 + totalLin * 0.42 + fluidLin * 0.65) * tune.bloatMult, 0, 1.75) : clamp(totalLin * 1.35, 0, 1.95);
  const preyEnv = hasPrey ? buildPreyEnvelope(preyPositions, skinPad) : null;
  const mOrigin = preyEnv ? preyEnv.origin : [0, -0.05, 0.22];
  const verts = new Array(vCount);
  const baseFlatZ = new Float32Array(vCount);
  const bellyMask = new Float32Array(vCount);
  const ySpan = Math.max(0.01, MIDRIFF_MAX_Y - MIDRIFF_MIN_Y);
  for (let i = 0; i < vCount; i++) {
    const i3 = i * 3;
    let px = asset.basis[i3];
    let py = asset.basis[i3 + 1];
    let pz = asset.basis[i3 + 2];
    if (buildMorph) {
      px += buildMorph[i3];
      py += buildMorph[i3 + 1];
      pz += buildMorph[i3 + 2];
    }
    if (Math.abs(hipWeight) > 0.01) {
      px += hipDelta[i3] * hipWeight;
      py += hipDelta[i3 + 1] * hipWeight;
      pz += hipDelta[i3 + 2] * hipWeight;
    }
    baseFlatZ[i] = pz;
    if (pregWeight > 5e-3) {
      px += pregDelta[i3] * pregWeight;
      py += pregDelta[i3 + 1] * pregWeight;
      pz += pregDelta[i3 + 2] * pregWeight;
    }
    const yNorm = (asset.basis[i3 + 1] - MIDRIFF_MIN_Y) / ySpan;
    const frontFactor = smoothstep(-0.02, 0.24, pz);
    const vFactor = smoothstep(0.06, 0.22, yNorm) * smoothstep(0.95, 0.78, yNorm);
    const mask = frontFactor * vFactor * (asset.isBoundary[i] ? 0 : 1);
    bellyMask[i] = mask;
    if (liqLin > 0.05 && mask > 0.01) {
      py -= liqLin * 0.048 * mask;
    }
    if (preyEnv && tightness > 0.06 && mask > 0.03) {
      const rel = [px - mOrigin[0], py - mOrigin[1], pz - mOrigin[2]];
      const rBase = vLen(rel);
      if (rBase > 1e-4) {
        const dir = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase];
        const rHit = samplePreyEnvelope(preyEnv, dir);
        if (rHit > 0) {
          const rPush = smax(rBase, rHit, 0.105);
          const rFinal = rBase + (rPush - rBase) * tightness * mask;
          px = mOrigin[0] + dir[0] * rFinal;
          py = mOrigin[1] + dir[1] * rFinal;
          pz = mOrigin[2] + dir[2] * rFinal;
        }
      }
    }
    verts[i] = [px, py, pz];
  }
  if (preyEnv) {
    const relaxPasses = Math.round(8 + (1 - tightness) * 5);
    const tmp = new Array(vCount);
    for (let pass = 0; pass < relaxPasses; pass++) {
      for (let i = 0; i < vCount; i++) {
        const w = bellyMask[i];
        const nbrs = asset.neighbors[i];
        if (w < 0.04 || asset.isBoundary[i] || nbrs.length === 0) {
          tmp[i] = verts[i];
          continue;
        }
        let ax = 0, ay = 0, az = 0;
        for (let k = 0; k < nbrs.length; k++) {
          const nv = verts[nbrs[k]];
          ax += nv[0];
          ay += nv[1];
          az += nv[2];
        }
        const invN = 1 / nbrs.length;
        ax *= invN;
        ay *= invN;
        az *= invN;
        const cur = verts[i];
        const blend = 0.42 * w;
        let nx = cur[0] + (ax - cur[0]) * blend;
        let ny = cur[1] + (ay - cur[1]) * blend;
        let nz = cur[2] + (az - cur[2]) * blend;
        if (tightness > 0.14 && w > 0.16) {
          const rx = nx - mOrigin[0];
          const ry = ny - mOrigin[1];
          const rz = nz - mOrigin[2];
          const rCur = Math.hypot(rx, ry, rz);
          if (rCur > 1e-4) {
            const invR = 1 / rCur;
            const rMin = samplePreyEnvelope(preyEnv, [rx * invR, ry * invR, rz * invR]);
            if (rCur < rMin) {
              const push = (rMin - rCur) * clamp(tightness * 0.9, 0, 1) * w;
              nx += rx * invR * push;
              ny += ry * invR * push;
              nz += rz * invR * push;
            }
          }
        }
        tmp[i] = [nx, ny, nz];
      }
      for (let i = 0; i < vCount; i++) verts[i] = tmp[i];
    }
  }
  const positions = new Float32Array(vCount * 3);
  const normals = new Float32Array(vCount * 3);
  const ao = new Float32Array(vCount);
  const stretch = new Float32Array(vCount);
  for (let i = 0; i < vCount; i++) {
    positions[i * 3] = verts[i][0];
    positions[i * 3 + 1] = verts[i][1];
    positions[i * 3 + 2] = verts[i][2];
    const outZ = Math.max(0, verts[i][2] - baseFlatZ[i]);
    stretch[i] = clamp(outZ * 2.8, 0, 1) * bellyMask[i];
  }
  const indices = asset.indices;
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i];
    const ib = indices[i + 1];
    const ic = indices[i + 2];
    const ab = vSub(verts[ib], verts[ia]);
    const ac = vSub(verts[ic], verts[ia]);
    const fn = vCross(ab, ac);
    for (const k of [ia, ib, ic]) {
      normals[k * 3] += fn[0];
      normals[k * 3 + 1] += fn[1];
      normals[k * 3 + 2] += fn[2];
    }
  }
  for (let i = 0; i < vCount; i++) {
    const n = vNorm([normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]]);
    normals[i * 3] = n[0];
    normals[i * 3 + 1] = n[1];
    normals[i * 3 + 2] = n[2];
    const nbrs = asset.neighbors[i];
    if (!asset.isBoundary[i] && nbrs.length > 0) {
      let ax = 0, ay = 0, az = 0;
      for (let k = 0; k < nbrs.length; k++) {
        const nv = verts[nbrs[k]];
        ax += nv[0];
        ay += nv[1];
        az += nv[2];
      }
      const invN = 1 / nbrs.length;
      const lap = [ax * invN - verts[i][0], ay * invN - verts[i][1], az * invN - verts[i][2]];
      const concavity = Math.max(0, vDot(lap, n));
      ao[i] = clamp(1 - concavity * 48, 0.44, 1);
    } else {
      ao[i] = 1;
    }
  }
  return { positions, normals, ao, stretch, edgeFade: asset.edgeFade, indices };
}
var MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;
attribute float aStretch;
attribute float aEdgeFade;

uniform float uYaw;
uniform float uZoom;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;
uniform float uPassMode;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

void main() {
  vec3 p = aPos;
  bool isPrey = (uPassMode > 0.5 && uPassMode < 1.5);
  if (isPrey) {
    // Solid rigid-body motion only (never ripple/undulate the prey's skin like jelly!)
    float jig = uJiggle * sin(uTime * 15.0) * 0.014;
    p.y -= jig;
    if (uStruggle > 0.05) {
      float rock = sin(uTime * 3.1) * 0.008 * uStruggle;
      p.x += rock;
      p.y += cos(uTime * 2.4) * 0.006 * uStruggle;
    }
  } else {
    float frontMask = smoothstep(-0.02, 0.35, p.z) * aEdgeFade;
    float breath = sin(uTime * 1.9) * 0.007;
    float jig = uJiggle * sin(uTime * 15.0) * 0.032;
    p.z += breath * frontMask;
    p.y -= jig * frontMask;
    if (uStruggle > 0.05) {
      p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.005 * uStruggle * frontMask;
    }
  }

  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;
  vEdgeFade = aEdgeFade;

  float camZ = 2.55;
  float nearP = 0.35;
  float farP = 6.5;
  float fovScale = 2.15 * uZoom;
  float depth = camZ - rp.z;
  float clipZ = (depth * (farP + nearP) - 2.0 * farP * nearP) / (farP - nearP);
  gl_Position = vec4((rp.x * fovScale) / uAspect, rp.y * fovScale, clipZ, depth);
}
`;
var MESH_FRAG = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

uniform vec3 uSkinLight;
uniform vec3 uSkinMid;
uniform vec3 uSkinDark;
uniform vec3 uPreyTint;
uniform float uFill;
uniform float uSlurry;
uniform float uAcid;
uniform float uTime;
uniform float uPassMode; // 0 = opaque skin, 1 = X-Ray mannequin, 2 = X-Ray shell back, 3 = X-Ray shell front

void main() {
  vec3 bgCol = vec3(0.055, 0.06, 0.088);
  vec3 n = normalize(vNorm);
  if (uPassMode > 1.5 && uPassMode < 2.5) n = -n;
  vec3 v = vec3(0.0, 0.0, 1.0);

  // Studio raking key light (high upper-left) + warm terminator SSS + opposite rim light
  vec3 lKey = normalize(vec3(-0.76, 0.62, 0.34));
  vec3 lRim = normalize(vec3(0.84, -0.18, -0.22));
  vec3 lBounce = normalize(vec3(0.25, -0.85, 0.35));

  float nDotL = dot(n, lKey);
  float diff = clamp(nDotL, 0.0, 1.0);
  float wrapDiff = clamp((nDotL + 0.28) / 1.28, 0.0, 1.0);
  float rimDiff = pow(clamp(dot(n, lRim), 0.0, 1.0), 1.6);
  float bounceDiff = clamp(dot(n, lBounce), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    float depthShade = clamp(0.76 + vWorldPos.z * 0.52, 0.52, 1.15);
    vec3 mDark = uPreyTint * vec3(0.32, 0.25, 0.36);
    vec3 mLight = mix(vec3(0.92, 0.78, 0.84), uPreyTint, 0.55);
    vec3 mBase = mix(mDark, mLight, wrapDiff) * mix(0.72, 1.0, vAo);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45 * vAo;
    mBase += vec3(0.18, 0.14, 0.22) * bounceDiff * 0.22;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.90, 0.95) * fresnel * 0.28;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  vec3 valleyTint = mix(uSkinDark * vec3(0.80, 0.62, 0.60), vec3(1.0), vAo);
  vec3 deepShadow = uSkinDark * vec3(0.78, 0.68, 0.68);
  vec3 skin = mix(deepShadow, uSkinMid, smoothstep(0.0, 0.50, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.36, 0.98, diff) * 0.88);
  float sssBand = exp(-nDotL * nDotL * 7.2) * 0.24;
  skin = mix(skin, uSkinLight * 1.05, vStretch * 0.18);
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.32, 0.24) * sssBand * vAo;
  shaded += uSkinMid * rimDiff * 0.20 * vAo;
  shaded += uSkinDark * bounceDiff * 0.14;

  vec3 halfV = normalize(lKey + v);
  float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 28.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.05 + clamp(uFill, 0.0, 1.2) * 0.05 + vStretch * 0.07);
  shaded += uSkinLight * fresnel * 0.08;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.26;
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.014 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.010;
    float liqY = mix(-0.36, 0.32, clamp(uAcid * 0.36 + clamp(uFill, 0.0, 1.1) * 0.48, 0.08, 0.88)) + wave;
    float cavityMask = smoothstep(-0.14, 0.14, vWorldPos.z);
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY && cavityMask > 0.05 && (uFill > 0.02 || uAcid > 0.3)) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      float baseA = isBack ? 0.07 : (0.09 + fresnel * 0.48);
      float liqA = isBack ? 0.20 : (0.34 + fresnel * 0.28);
      gl_FragColor = vec4(mix(shaded, liq, cavityMask), mix(baseA, liqA, cavityMask) * vEdgeFade);
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, (isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade);
    }
    return;
  }

  gl_FragColor = vec4(mix(bgCol, shaded, vEdgeFade), 1.0);
}
`;
function hexToRgb01(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.9, 0.72, 0.6];
  const n = parseInt(m[1], 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}
function uploadMesh(gl, data) {
  const posBuf = gl.createBuffer();
  const normBuf = gl.createBuffer();
  const aoBuf = gl.createBuffer();
  const stretchBuf = gl.createBuffer();
  const edgeBuf = gl.createBuffer();
  const idxBuf = gl.createBuffer();
  if (!posBuf || !normBuf || !aoBuf || !stretchBuf || !edgeBuf || !idxBuf) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, aoBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.ao, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, stretchBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.stretch, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.edgeFade, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
  return { posBuf, normBuf, aoBuf, stretchBuf, edgeBuf, idxBuf, count: data.indices.length };
}
function deleteGlMesh(gl, m) {
  if (!m) return;
  gl.deleteBuffer(m.posBuf);
  gl.deleteBuffer(m.normBuf);
  gl.deleteBuffer(m.aoBuf);
  gl.deleteBuffer(m.stretchBuf);
  gl.deleteBuffer(m.edgeBuf);
  gl.deleteBuffer(m.idxBuf);
}
var savedYaw = 0;
var savedZoom = 1;
var lastMode = "front";
function renderWebglBelly(state, t, mode) {
  const wrap = document.createElement("div");
  wrap.className = "bt2-gfx-box";
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 280;
  canvas.style.width = "100%";
  canvas.style.maxWidth = "248px";
  canvas.style.height = "auto";
  canvas.style.display = "block";
  canvas.style.margin = "0 auto";
  canvas.style.borderRadius = "12px";
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false }) || canvas.getContext("experimental-webgl");
  if (!gl) return null;
  const vs = compileShader(gl, gl.VERTEX_SHADER, MESH_VERT);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, MESH_FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const aPos = gl.getAttribLocation(prog, "aPos");
  const aNorm = gl.getAttribLocation(prog, "aNorm");
  const aAo = gl.getAttribLocation(prog, "aAo");
  const aStretch = gl.getAttribLocation(prog, "aStretch");
  const aEdgeFade = gl.getAttribLocation(prog, "aEdgeFade");
  const u = (name) => gl.getUniformLocation(prog, name);
  const locYaw = u("uYaw");
  const locZoom = u("uZoom");
  const locAspect = u("uAspect");
  const locTime = u("uTime");
  const locJiggle = u("uJiggle");
  const locStruggle = u("uStruggle");
  const locSkinL = u("uSkinLight");
  const locSkinM = u("uSkinMid");
  const locSkinD = u("uSkinDark");
  const locPreyTint = u("uPreyTint");
  const locFill = u("uFill");
  const locSlurry = u("uSlurry");
  const locAcid = u("uAcid");
  const locPass = u("uPassMode");
  const resolvedBuild = resolveBellyBuild(state.character);
  const predHeight = clamp(state.character.heightCm || 165, 60, 300);
  const predHipRatio = clamp((state.character.hipSize || 92) / predHeight / 0.557, 0.78, 1.45);
  const stomachPrey = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey");
  const activePrey = stomachPrey.map((item) => ({
    item,
    remL: Math.max(0, item.volume * (1 - clamp(item.progress / 100, 0, 1)))
  })).filter((entry) => entry.remL >= 0.4).slice(0, 3);
  const refL = Math.max(45, t.capacityL * 0.85);
  const fillFrac = clamp(t.fillPct / 100, 0, 1.45);
  let mannequinDraws = [];
  let bellyGl = null;
  let maxStruggle = 0;
  const rebuildMeshes = () => {
    for (const md of mannequinDraws) deleteGlMesh(gl, md.mesh);
    deleteGlMesh(gl, bellyGl);
    mannequinDraws = [];
    bellyGl = null;
    const preyPositionArrays = [];
    let totalPreySolidL = 0;
    let weightedProgSum = 0;
    maxStruggle = 0;
    const scales = activePrey.map(
      (e) => clamp(Math.cbrt(e.remL / 58) * 0.88 * liveTune.scaleMult, 0.25, 1.95)
    );
    const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1;
    activePrey.forEach((entry, idx) => {
      const { item, remL } = entry;
      const sc = scales[idx];
      totalPreySolidL += remL;
      weightedProgSum += clamp(item.progress / 100, 0, 1) * remL;
      if (item.lifeState !== "dead" && !item.sleeping && !item.hold) {
        maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1));
      }
      const baseZ = 0.16 + sc * 0.22 + liveTune.zOffset;
      const maxShiftY = Math.max(0.01, 0.42 - sc * 0.4);
      const depthY = clamp(-0.02 + ((item.depthPct ?? 50) - 50) / 360, -maxShiftY, maxShiftY) + liveTune.yOffset;
      let offset = [0, depthY, baseZ];
      if (activePrey.length === 2) {
        const spreadX = 0.15 * avgScale;
        offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.03 : -0.02)];
      } else if (activePrey.length >= 3) {
        const spreadX = 0.18 * avgScale;
        if (idx === 0) offset = [0, depthY + 0.07 * avgScale, baseZ + 0.04];
        else if (idx === 1) offset = [-spreadX, depthY - 0.04 * avgScale, baseZ - 0.02];
        else offset = [spreadX, depthY - 0.04 * avgScale, baseZ - 0.02];
      }
      const profile = buildPreyBodyProfile(item);
      const mData = buildRealMannequinMesh(item.posture, sc, offset, profile);
      preyPositionArrays.push(mData.positions);
      const mGl = uploadMesh(gl, mData);
      if (mGl) {
        const pPal = resolveSkinPalette(item.skinTone ?? "light", item.skinCustomHex);
        mannequinDraws.push({ mesh: mGl, tint: hexToRgb01(pPal[1]) });
      }
    });
    const preyProg = totalPreySolidL > 0 ? weightedProgSum / totalPreySolidL : 1;
    const nonPreySolidL = Math.max(0, t.solidL - totalPreySolidL);
    const liquidPoolL = Math.max(0, t.slurryL + nonPreySolidL);
    const gasDomeL = Math.max(0, t.gasL + t.airL);
    const nonPreyL = liquidPoolL + gasDomeL;
    const volBreakdown = {
      totalFrac: clamp(t.totalBellyL / refL, 0, 1.5),
      liquidFrac: clamp(liquidPoolL / refL, 0, 1.45),
      gasFrac: clamp(gasDomeL / refL, 0, 1.2),
      nonPreyFrac: clamp(nonPreyL / refL, 0, 1.5),
      preyProg,
      slurryRatio: clamp(t.slurryRatio, 0, 1)
    };
    const bellyMeshData = buildRealMidriffMesh(volBreakdown, preyPositionArrays, resolvedBuild, predHipRatio, liveTune);
    bellyGl = uploadMesh(gl, bellyMeshData);
    return bellyGl !== null;
  };
  if (!rebuildMeshes()) return null;
  const palette = resolveSkinPalette(state.character.skinTone ?? "light", state.character.skinCustomHex);
  const skinL = hexToRgb01(palette[0]);
  const skinM = hexToRgb01(palette[1]);
  const skinD = hexToRgb01(palette[3]);
  let targetYaw = savedYaw;
  if (mode !== lastMode) {
    if (mode === "front") targetYaw = 0;
    else if (mode === "side") targetYaw = 1.18;
    lastMode = mode;
  }
  let curYaw = savedYaw;
  let targetZoom = savedZoom;
  let curZoom = savedZoom;
  let jiggle = 0;
  let moved = false;
  let lastX = 0;
  let pinchDist0 = 0;
  let pinchZoom0 = 1;
  const pointers = /* @__PURE__ */ new Map();
  const getPinchDist = () => {
    const pts = Array.from(pointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };
  canvas.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (pointers.size === 1) {
      moved = false;
      lastX = e.clientX;
      canvas.style.cursor = "grabbing";
    } else if (pointers.size === 2) {
      moved = true;
      pinchDist0 = getPinchDist();
      pinchZoom0 = targetZoom;
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      const d = getPinchDist();
      if (pinchDist0 > 10 && d > 10) {
        targetZoom = clamp(pinchZoom0 * (d / pinchDist0), 0.55, 2.25);
        curZoom = targetZoom;
        savedZoom = curZoom;
      }
      return;
    }
    const dx = e.clientX - lastX;
    if (Math.abs(dx) > 3) moved = true;
    lastX = e.clientX;
    targetYaw = clamp(targetYaw + dx * 0.012, -1.65, 1.65);
    curYaw = targetYaw;
    savedYaw = curYaw;
  });
  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      const rem = Array.from(pointers.values())[0];
      lastX = rem.x;
    } else if (pointers.size === 0) {
      canvas.style.cursor = "grab";
      if (!moved) jiggle = 1;
    }
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      targetZoom = clamp(targetZoom * factor, 0.55, 2.25);
      savedZoom = targetZoom;
    },
    { passive: false }
  );
  const buildLabel = resolvedBuild.charAt(0).toUpperCase() + resolvedBuild.slice(1);
  const hint = document.createElement("div");
  hint.className = "bt2-empty";
  hint.style.textAlign = "center";
  hint.style.marginTop = "4px";
  hint.textContent = `3D Midriff (${buildLabel}) \xB7 Drag to rotate \xB7 Pinch/scroll to zoom`;
  const fsBtn = document.createElement("button");
  fsBtn.type = "button";
  fsBtn.className = "bt2-btn icon";
  fsBtn.textContent = "\u26F6";
  fsBtn.title = "Fullscreen 3D View";
  fsBtn.style.cssText = "position:absolute;top:8px;right:8px;z-index:2;background:rgba(12,14,22,0.72);backdrop-filter:blur(6px);";
  let isFullscreen = false;
  let fsOverlay = null;
  let curMode = mode;
  const stage = document.createElement("div");
  stage.className = "bt2-stage";
  stage.style.position = "relative";
  stage.append(canvas, fsBtn);
  wrap.append(stage, hint);
  const exitFullscreen = () => {
    if (!isFullscreen) return;
    isFullscreen = false;
    canvas.width = 300;
    canvas.height = 280;
    canvas.style.maxWidth = "248px";
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    canvas.style.borderRadius = "12px";
    canvas.style.touchAction = "pan-y";
    stage.prepend(canvas);
    fsOverlay?.remove();
    fsOverlay = null;
  };
  fsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isFullscreen) {
      exitFullscreen();
      return;
    }
    isFullscreen = true;
    const overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(9,11,18,0.97);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:8px;overflow-y:auto;";
    const topBar = document.createElement("div");
    topBar.style.cssText = "width:100%;max-width:480px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;";
    const modeBar = document.createElement("div");
    modeBar.style.cssText = "display:flex;gap:5px;align-items:center;";
    const makeModeBtn = (m, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `bt2-btn${curMode === m ? " primary" : ""}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        curMode = m;
        if (m === "front") targetYaw = 0;
        else if (m === "side") targetYaw = 1.18;
        for (const child of Array.from(modeBar.children)) {
          child.classList.toggle("primary", child === b);
        }
      });
      return b;
    };
    modeBar.append(makeModeBtn("front", "Front"), makeModeBtn("side", "Side"), makeModeBtn("xray", "X-Ray"));
    const rightControls = document.createElement("div");
    rightControls.style.cssText = "display:flex;gap:5px;align-items:center;";
    const zoomOutBtn = document.createElement("button");
    zoomOutBtn.type = "button";
    zoomOutBtn.className = "bt2-btn";
    zoomOutBtn.textContent = "\u2212";
    zoomOutBtn.title = "Zoom Out";
    zoomOutBtn.addEventListener("click", () => {
      targetZoom = clamp(targetZoom / 1.18, 0.55, 2.25);
      savedZoom = targetZoom;
    });
    const zoomInBtn = document.createElement("button");
    zoomInBtn.type = "button";
    zoomInBtn.className = "bt2-btn";
    zoomInBtn.textContent = "+";
    zoomInBtn.title = "Zoom In";
    zoomInBtn.addEventListener("click", () => {
      targetZoom = clamp(targetZoom * 1.18, 0.55, 2.25);
      savedZoom = targetZoom;
    });
    let showTuner = activePrey.length > 0;
    const tuneToggle = document.createElement("button");
    tuneToggle.type = "button";
    tuneToggle.className = `bt2-btn${showTuner ? " primary" : ""}`;
    tuneToggle.textContent = "\u2699 Tune";
    const closeFs = document.createElement("button");
    closeFs.type = "button";
    closeFs.className = "bt2-btn";
    closeFs.textContent = "\u2715";
    closeFs.title = "Close Fullscreen";
    closeFs.addEventListener("click", exitFullscreen);
    rightControls.append(zoomOutBtn, zoomInBtn, tuneToggle, closeFs);
    topBar.append(modeBar, rightControls);
    const sizeCanvas = () => {
      const reserveH = showTuner ? 275 : 120;
      const maxH = Math.max(220, Math.floor(window.innerHeight - reserveH));
      const maxW = Math.min(Math.floor(window.innerWidth - 24), 500);
      const wPx = Math.min(maxW, Math.floor(maxH / 1.05));
      const hPx = Math.floor(wPx * 1.05);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(wPx * dpr);
      canvas.height = Math.round(hPx * dpr);
      canvas.style.maxWidth = `${wPx}px`;
      canvas.style.width = `${wPx}px`;
      canvas.style.height = `${hPx}px`;
      canvas.style.borderRadius = "14px";
      canvas.style.touchAction = "none";
    };
    sizeCanvas();
    const tunerBox = document.createElement("div");
    tunerBox.style.cssText = "width:100%;max-width:460px;background:rgba(20,24,36,0.92);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-size:11px;color:rgba(255,255,255,0.85);";
    tunerBox.style.display = showTuner ? "flex" : "none";
    const readout = document.createElement("div");
    readout.style.cssText = "font-family:monospace;font-size:11px;color:#a5b4fc;background:rgba(0,0,0,0.35);padding:5px 8px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;";
    const readoutText = document.createElement("span");
    const formatTune = () => `scale=${liveTune.scaleMult.toFixed(2)} z=${liveTune.zOffset >= 0 ? "+" : ""}${liveTune.zOffset.toFixed(2)} y=${liveTune.yOffset >= 0 ? "+" : ""}${liveTune.yOffset.toFixed(2)} bloat=${liveTune.bloatMult.toFixed(2)} pad=${liveTune.skinPad.toFixed(3)}`;
    readoutText.textContent = formatTune();
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "bt2-btn";
    copyBtn.style.cssText = "padding:2px 7px;font-size:10px;";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      const txt = formatTune();
      navigator.clipboard?.writeText(txt).catch(() => {
      });
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    });
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "bt2-btn";
    resetBtn.style.cssText = "padding:2px 7px;font-size:10px;";
    resetBtn.textContent = "Reset";
    const readoutBtns = document.createElement("div");
    readoutBtns.style.cssText = "display:flex;gap:4px;flex-shrink:0;";
    readoutBtns.append(copyBtn, resetBtn);
    readout.append(readoutText, readoutBtns);
    const sliderRefs = [];
    const addSlider = (label, key, min, max, step, fmt) => {
      const row = document.createElement("div");
      row.style.cssText = "display:grid;grid-template-columns:88px 1fr 48px;align-items:center;gap:8px;";
      const lbl = document.createElement("span");
      lbl.textContent = label;
      const inp = document.createElement("input");
      inp.type = "range";
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(step);
      inp.value = String(liveTune[key]);
      inp.style.width = "100%";
      const valEl = document.createElement("span");
      valEl.style.cssText = "text-align:right;font-family:monospace;color:#cbd5e1;";
      valEl.textContent = fmt(liveTune[key]);
      inp.addEventListener("input", () => {
        const v = Number(inp.value);
        liveTune[key] = v;
        valEl.textContent = fmt(v);
        readoutText.textContent = formatTune();
        rebuildMeshes();
      });
      row.append(lbl, inp, valEl);
      tunerBox.append(row);
      sliderRefs.push({ input: inp, valEl, key, fmt });
    };
    addSlider("Prey Scale", "scaleMult", 0.5, 1.85, 0.02, (v) => `${v.toFixed(2)}\xD7`);
    addSlider("Forward Z", "zOffset", -0.25, 0.55, 0.01, (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`);
    addSlider("Vertical Y", "yOffset", -0.35, 0.35, 0.01, (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`);
    addSlider("Base Bloat", "bloatMult", 0, 1.6, 0.02, (v) => `${v.toFixed(2)}\xD7`);
    addSlider("Skin Hug", "skinPad", 5e-3, 0.1, 2e-3, (v) => v.toFixed(3));
    tunerBox.append(readout);
    resetBtn.addEventListener("click", () => {
      Object.assign(liveTune, DEFAULT_TUNE);
      targetZoom = 1;
      savedZoom = 1;
      for (const s of sliderRefs) {
        s.input.value = String(liveTune[s.key]);
        s.valEl.textContent = s.fmt(liveTune[s.key]);
      }
      readoutText.textContent = formatTune();
      rebuildMeshes();
    });
    tuneToggle.addEventListener("click", () => {
      showTuner = !showTuner;
      tuneToggle.classList.toggle("primary", showTuner);
      tunerBox.style.display = showTuner ? "flex" : "none";
      sizeCanvas();
    });
    const fsHint = document.createElement("div");
    fsHint.style.cssText = "font-size:11px;color:rgba(255,255,255,0.58);text-align:center;";
    fsHint.textContent = `${t.sizeLabel} (${Math.round(t.fillPct)}%) \xB7 ${buildLabel} build \xB7 Drag to rotate \xB7 Pinch/scroll to zoom`;
    overlay.append(topBar, canvas, tunerBox, fsHint);
    document.body.append(overlay);
    fsOverlay = overlay;
  });
  const drawMesh = (m) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.posBuf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.normBuf);
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.aoBuf);
    gl.enableVertexAttribArray(aAo);
    gl.vertexAttribPointer(aAo, 1, gl.FLOAT, false, 0, 0);
    if (aStretch >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.stretchBuf);
      gl.enableVertexAttribArray(aStretch);
      gl.vertexAttribPointer(aStretch, 1, gl.FLOAT, false, 0, 0);
    }
    if (aEdgeFade >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.edgeBuf);
      gl.enableVertexAttribArray(aEdgeFade);
      gl.vertexAttribPointer(aEdgeFade, 1, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idxBuf);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  };
  const startMs = performance.now();
  let rafId = 0;
  const frame = (now) => {
    if (!canvas.isConnected) {
      cancelAnimationFrame(rafId);
      return;
    }
    const sec = (now - startMs) / 1e3;
    curYaw += (targetYaw - curYaw) * 0.14;
    savedYaw = curYaw;
    curZoom += (targetZoom - curZoom) * 0.18;
    savedZoom = curZoom;
    jiggle *= 0.92;
    if (jiggle < 5e-3) jiggle = 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.055, 0.06, 0.088, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.enable(gl.CULL_FACE);
    gl.uniform1f(locYaw, curYaw);
    gl.uniform1f(locZoom, curZoom);
    gl.uniform1f(locAspect, canvas.width / Math.max(1, canvas.height));
    gl.uniform1f(locTime, sec);
    gl.uniform1f(locJiggle, jiggle);
    gl.uniform1f(locStruggle, maxStruggle);
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2]);
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2]);
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2]);
    gl.uniform1f(locFill, fillFrac);
    gl.uniform1f(locSlurry, clamp(t.slurryRatio, 0, 1));
    gl.uniform1f(locAcid, clamp(state.acid / 100, 0, 1));
    if (curMode === "xray") {
      if (mannequinDraws.length > 0) {
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.cullFace(gl.BACK);
        gl.uniform1f(locPass, 1);
        for (const md of mannequinDraws) {
          gl.uniform3f(locPreyTint, md.tint[0], md.tint[1], md.tint[2]);
          drawMesh(md.mesh);
        }
      }
      if (bellyGl) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.cullFace(gl.FRONT);
        gl.uniform1f(locPass, 2);
        drawMesh(bellyGl);
        gl.cullFace(gl.BACK);
        gl.uniform1f(locPass, 3);
        drawMesh(bellyGl);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    } else if (bellyGl) {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.cullFace(gl.BACK);
      gl.uniform1f(locPass, 0);
      drawMesh(bellyGl);
    }
    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);
  return wrap;
}

// src/ui/tabs/belly-tab.ts
var sandboxOpen = false;
var bellyView = "front";
var giView = "xray";
var activeChamber = "both";
function advanceClockOneHour(clock) {
  const cur = parseClock(clock) ?? 12;
  const next = (cur + 1) % 24;
  const hh = Math.floor(next);
  const mm = Math.round((next - hh) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
function queuePredAction(state, kind, label, onSaveState) {
  const id = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  onSaveState({
    ...state,
    pendingActions: [
      ...state.pendingActions,
      { id, actor: "pred", actorName: state.character.name || "Pred", kind, label }
    ]
  });
}
function renderStomachGfxOrWebgl(state, settings, t, mode) {
  const bodyType = state.character.bodyType ?? "humanoid";
  if (bodyType === "humanoid" && !settings.classicBellySvg) {
    const webglEl = renderWebglBelly(state, t, mode);
    if (webglEl) return webglEl;
  }
  return renderStomachGfx(state, t, mode);
}
function renderBellyTab(state, settings, onSaveState, onRerender) {
  const wrap = h("div", { className: "bt2-body" });
  const isDual = (state.character.stomachCount ?? 1) === 2;
  const directAbsorb = usesDirectAbsorption(state);
  const bodyType = state.character.bodyType ?? "humanoid";
  if (!isDual) activeChamber = "both";
  const chIdx = activeChamber === "0" ? 0 : activeChamber === "1" ? 1 : void 0;
  const t = computeBellyTelemetry(state, isDual ? chIdx : void 0);
  const cap = t.capacityL;
  const stomTitle = bodyType === "plant" ? "\u{1FAB4} Pitcher Pod Capacity" : bodyType === "slime" ? "\u{1FAE7} Gel Core Capacity" : isDual && chIdx !== void 0 ? `\u{1FAC3} ${state.character.stomachNames?.[chIdx] || (chIdx === 0 ? "Upper Stomach" : "Lower Stomach")}` : "\u{1FAC3} Stomach Capacity";
  if (state.pendingActions.length > 0) {
    const tray = h("div", { className: "bt2-queue-tray" });
    tray.append(h("div", { className: "bt2-card-title", text: "Queued for next Generate" }));
    const chips = h("div", { className: "bt2-action-row" });
    for (const act of state.pendingActions) {
      const cancelBtn = h("button", { className: "bt2-queue-x", text: "\xD7", title: "Cancel action" });
      cancelBtn.addEventListener("click", () => {
        onSaveState({
          ...state,
          pendingActions: state.pendingActions.filter((a) => a.id !== act.id)
        });
      });
      chips.append(h("span", { className: "bt2-queue-chip" }, [`${act.actorName}: ${act.label}`, cancelBtn]));
    }
    tray.append(chips);
    wrap.append(tray);
  }
  const heroChildren = [
    h("div", { className: "bt2-card-head" }, [
      h("div", { className: "bt2-card-title", text: stomTitle }),
      h("span", { className: "bt2-count-badge", text: `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)} L` })
    ])
  ];
  if (isDual) {
    const n0 = state.character.stomachNames?.[0] || "Upper";
    const n1 = state.character.stomachNames?.[1] || "Lower";
    heroChildren.push(
      segmentedControl(
        [
          { value: "both", label: "Both" },
          { value: "0", label: n0 },
          { value: "1", label: n1 }
        ],
        activeChamber,
        (next) => {
          activeChamber = next;
          onRerender();
        }
      )
    );
  }
  heroChildren.push(
    segmentedControl(
      bodyType === "humanoid" ? [
        { value: "front", label: "Front" },
        { value: "side", label: "Side" },
        { value: "xray", label: "X-Ray" }
      ] : [
        { value: "front", label: "Exterior" },
        { value: "xray", label: "X-Ray" }
      ],
      bodyType !== "humanoid" && bellyView === "side" ? "front" : bellyView,
      (next) => {
        bellyView = next;
        onRerender();
      }
    ),
    renderStomachGfxOrWebgl(state, settings, t, bodyType !== "humanoid" && bellyView === "side" ? "front" : bellyView),
    progressBar(
      t.fillPct > 100 ? `${t.sizeLabel} \xB7 ${t.mobilityLabel}` : t.sizeLabel,
      `${Math.round(t.fillPct)}%`,
      t.fillPct,
      t.fillPct > 100 ? "crit" : t.fillPct >= 75 ? "warn" : "accent"
    ),
    h("div", { className: "bt2-metric-grid" }, [
      h("div", { className: "bt2-mini-stat" }, [
        h("span", { className: "bt2-stat-label", text: "Solid" }),
        h("span", { className: "bt2-mini-val", text: `${t.solidL.toFixed(1)}L` })
      ]),
      h("div", { className: "bt2-mini-stat" }, [
        h("span", { className: "bt2-stat-label", text: "Slurry" }),
        h("span", { className: "bt2-mini-val", text: `${t.slurryL.toFixed(1)}L` })
      ]),
      h("div", { className: "bt2-mini-stat" }, [
        h("span", { className: "bt2-stat-label", text: "Gas" }),
        h("span", { className: "bt2-mini-val", text: `${t.gasL.toFixed(1)}L` })
      ]),
      h("div", { className: "bt2-mini-stat" }, [
        h("span", { className: "bt2-stat-label", text: `Air (O\u2082 ${Math.round(state.oxygenPct)}%)` }),
        h("span", { className: "bt2-mini-val", text: `${t.airL.toFixed(1)}L` })
      ])
    ])
  );
  wrap.append(h("div", { className: "bt2-card" }, heroChildren));
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Vitals & Belly Feel" }),
      h("div", { className: "bt2-grid-2" }, [
        h("div", { className: "bt2-stat-tile" }, [
          progressBar(
            `Acid (${state.acidPotency}x)`,
            `${Math.round(state.acid)}%`,
            state.acid,
            state.acid >= 80 ? "crit" : state.acid >= 50 ? "warn" : "accent"
          )
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          progressBar(
            "Indigestion",
            `${Math.round(state.indigestion)}%`,
            state.indigestion,
            state.indigestion >= 75 ? "crit" : state.indigestion >= 40 ? "warn" : "safe"
          )
        ])
      ]),
      h("div", { className: "bt2-feel-tags" }, [
        h("span", { className: "bt2-feel-tag", text: `Size: ${t.sizeLabel}` }),
        h("span", { className: "bt2-feel-tag", text: `Shape: ${t.shape}` }),
        h("span", { className: "bt2-feel-tag", text: `Feel: ${t.feel}` }),
        h("span", { className: "bt2-feel-tag", text: `Sound: ${t.loudnessLabel} (${t.loudnessPct}%)` }),
        h("span", {
          className: `bt2-feel-tag${t.tempC >= 38.8 ? " crit" : ""}`,
          text: `\u{1F321}\uFE0F ${t.tempC.toFixed(1)}\xB0C (${t.tempLabel})`
        }),
        ...t.etaEmptyHours !== null ? [h("span", { className: "bt2-feel-tag", text: `\u23F1\uFE0F Est. empty ~${t.etaEmptyHours}h` })] : [],
        ...settings.ventEngine && (state.upperSlipRisk ?? 0) >= 60 ? [
          h("span", {
            className: `bt2-feel-tag${state.upperSlipRisk >= 80 ? " crit" : ""}`,
            text: `\u{1F4A8} ${state.upperTell || "Rising pressure"} (${state.upperSlipRisk}%)`
          })
        ] : [],
        h("span", {
          className: `bt2-feel-tag${t.fillPct > 100 ? " crit" : ""}`,
          text: `Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`
        })
      ])
    ])
  );
  const predRow = h("div", { className: "bt2-action-grid" });
  const predActs = bodyType === "plant" ? [
    { kind: "secreteNectar", label: "\u{1F33A} Nectar" },
    { kind: "constrictPod", label: "\u{1F33F} Constrict" },
    { kind: "squeeze", label: "\u270A Squeeze" },
    { kind: "crush", label: "\u{1F4A5} Crush", cls: "danger" }
  ] : bodyType === "slime" ? [
    { kind: "formAirBubble", label: "\u{1FAE7} +Bubble" },
    { kind: "rub", label: "\u270B Swirl" },
    { kind: "squeeze", label: "\u270A Compress" },
    { kind: "crush", label: "\u{1F4A5} Crush", cls: "danger" }
  ] : bodyType === "serpentine" ? [
    { kind: "constrictCoils", label: "\u{1F40D} Constrict" },
    { kind: "rub", label: "\u270B Rub" },
    { kind: "squeeze", label: "\u270A Squeeze" },
    { kind: "burp", label: "\u{1F4A8} Burp" },
    { kind: "swallowAir", label: "\u{1F32C}\uFE0F +Air" },
    { kind: "crush", label: "\u{1F4A5} Crush", cls: "danger" }
  ] : [
    { kind: "rub", label: "\u270B Rub" },
    { kind: "squeeze", label: "\u270A Squeeze" },
    { kind: "flex", label: "\u{1F4AA} Flex" },
    { kind: "burp", label: "\u{1F4A8} Burp" },
    { kind: "swallowAir", label: "\u{1F32C}\uFE0F +Air" },
    { kind: "crush", label: "\u{1F4A5} Crush", cls: "danger" }
  ];
  if (isDual) {
    predActs.push({ kind: "passChamber", label: `\u2B07\uFE0F To ${state.character.stomachNames?.[1] || "Lower"}` });
  }
  for (const act of predActs) {
    const btn = h("button", { className: `bt2-btn${act.cls ? ` ${act.cls}` : ""}`, text: act.label });
    btn.addEventListener("click", () => queuePredAction(state, act.kind, act.label, onSaveState));
    predRow.append(btn);
  }
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Posture & Actions" }),
      segmentedControl(
        [
          { value: "resting", label: "Rest" },
          { value: "normal", label: "Normal" },
          { value: "active", label: "Active" },
          { value: "strenuous", label: "Hard" }
        ],
        state.activity,
        (activity) => onSaveState({ ...state, activity })
      ),
      switchRow(
        "\u{1F634} Sleeping (prey actions can wake you)",
        Boolean(state.sleeping),
        (checked) => onSaveState({
          ...state,
          sleeping: checked,
          ...checked ? { activity: "resting", suppressing: false } : {}
        })
      ),
      switchRow(
        "Actively suppressing prey",
        state.suppressing,
        (checked) => onSaveState({ ...state, suppressing: checked, ...checked ? { sleeping: false } : {} })
      ),
      predRow
    ])
  );
  const expelBtn = h("button", {
    className: "bt2-btn",
    text: directAbsorb ? "Eject Remains" : "Queue Expel"
  });
  expelBtn.addEventListener("click", () => queuePredAction(state, "expelColon", directAbsorb ? "Eject Remains" : "Expel Colon", onSaveState));
  if (directAbsorb) {
    const directCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-card-title", text: bodyType === "plant" ? "\u{1FAB4} Direct Pod Absorption" : "\u{1FAE7} Direct Gel Absorption" }),
        expelBtn
      ]),
      h("div", { className: "bt2-empty", text: `Absorbing directly through walls (${settings.massRetentionPct}% retention, no colon waste).` })
    ]);
    if (state.colonGear.length > 0 || state.colonRemains.length > 0) {
      const tags = h("div", { className: "bt2-feel-tags" });
      for (const r of state.colonRemains) {
        tags.append(h("span", { className: "bt2-feel-tag", text: `\u{1F9B4} ${r.name} (${r.volume}L)` }));
      }
      for (const g of state.colonGear) {
        tags.append(h("span", { className: "bt2-feel-tag", text: `\u{1F392} ${g.name} (${g.material} ${g.integrity}%)` }));
      }
      directCard.append(tags);
    }
    wrap.append(directCard);
  } else {
    const colonExtras = [];
    if (state.colonRemains.length > 0) colonExtras.push(`${state.colonRemains.length} remains`);
    if (state.colonGear.length > 0) colonExtras.push(`${state.colonGear.length} item(s)`);
    const colonSub = colonExtras.length ? `+ ${colonExtras.join(", ")}` : "waste only";
    const lowerCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-card-title", text: "\u{1F300} Lower GI Pipeline" }),
        expelBtn
      ])
    ]);
    if (!settings.simpleGiDiagram) {
      lowerCard.append(
        segmentedControl(
          [
            { value: "exterior", label: "Exterior" },
            { value: "xray", label: "X-Ray" }
          ],
          giView,
          (next) => {
            giView = next;
            onRerender();
          }
        )
      );
    }
    const ct = computeColonTelemetry(state);
    lowerCard.append(
      renderGiFlowGfx(state, Boolean(settings.simpleGiDiagram), giView),
      h("div", { className: "bt2-grid-2" }, [
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Small Intestine" }),
          h("div", { className: "bt2-stat-value", text: `${state.smallIntestineL.toFixed(1)}L` }),
          h("div", { className: "bt2-empty", text: `${settings.massRetentionPct}% retention` })
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Colon (Holding)" }),
          h("div", {
            className: "bt2-stat-value",
            text: settings.wasteEngine ? `${ct.totalL.toFixed(1)}/${ct.capacityL.toFixed(1)}L` : `${state.colonWasteL.toFixed(1)}L`
          }),
          h("div", {
            className: "bt2-empty",
            text: settings.wasteEngine ? `${ct.urgencyLabel} \xB7 ${colonSub}` : colonSub
          })
        ])
      ])
    );
    if (settings.wasteEngine) {
      lowerCard.append(
        progressBar(
          `Colon Fullness \xB7 ${ct.urgencyLabel}`,
          `${Math.round(ct.fillPct)}%`,
          ct.fillPct,
          ct.fillPct >= 100 ? "crit" : ct.fillPct >= 75 ? "warn" : ct.fillPct >= 40 ? "accent" : "safe"
        ),
        h("div", { className: "bt2-feel-tags" }, [
          h("span", { className: "bt2-feel-tag", text: `Consistency: ${ct.consistencyLabel}` }),
          h("span", { className: "bt2-feel-tag", text: `Waste: ${ct.wasteL.toFixed(1)}L` }),
          ...(state.colonGasL ?? 0) > 0.05 ? [h("span", { className: "bt2-feel-tag", text: `Gas: ${(state.colonGasL ?? 0).toFixed(1)}L` })] : [],
          ...settings.ventEngine && (state.lowerSlipRisk ?? 0) >= 60 ? [
            h("span", {
              className: `bt2-feel-tag${state.lowerSlipRisk >= 80 ? " crit" : ""}`,
              text: `\u{1F4A8} ${state.lowerTell || "Risky pressure"} (${state.lowerSlipRisk}%)`
            })
          ] : [],
          ...ct.remainsL > 0 ? [h("span", { className: "bt2-feel-tag", text: `Whole Bones: ${ct.remainsL.toFixed(1)}L` })] : [],
          ...ct.gearL > 0 ? [h("span", { className: "bt2-feel-tag", text: `Items: ${ct.gearL.toFixed(1)}L` })] : [],
          ...ct.plugged ? [h("span", { className: "bt2-feel-tag crit", text: "\u{1F512} Plugged (expel blocked)" })] : []
        ]),
        switchRow(
          "Hold / Clench",
          Boolean(state.colonClenching),
          (checked) => onSaveState({ ...state, colonClenching: checked })
        )
      );
    }
    if (state.smallIntestineGear.length > 0) {
      const list = h("div", { className: "bt2-gear-list" });
      list.append(h("div", { className: "bt2-card-title", text: "Transiting Intestines (health locked)" }));
      for (const tg of state.smallIntestineGear) {
        list.append(
          h("div", { className: "bt2-gear-card" }, [
            h("div", { className: "bt2-gear-head" }, [
              h("span", { text: `${tg.item.name}` }),
              h("span", { className: "bt2-gear-tag", text: `${tg.item.material} \xB7 ${tg.item.integrity}% hp` })
            ]),
            progressBar("Transit", `${tg.transitPct}%`, tg.transitPct, "accent")
          ])
        );
      }
      lowerCard.append(list);
    }
    if (state.colonGear.length > 0 || state.colonRemains.length > 0) {
      const tags = h("div", { className: "bt2-feel-tags" });
      for (const r of state.colonRemains) {
        const tr = typeof r.transitPct === "number" ? ` \xB7 ${r.transitPct}%` : "";
        const icon = r.boneGroup === "skull" ? "\u{1F480}" : "\u{1F9B4}";
        tags.append(h("span", { className: "bt2-feel-tag", text: `${icon} ${r.name} (${r.volume}L${tr})` }));
      }
      for (const g of state.colonGear) {
        tags.append(h("span", { className: "bt2-feel-tag", text: `\u{1F392} ${g.name} (${g.material} ${g.integrity}%)` }));
      }
      lowerCard.append(tags);
    }
    wrap.append(lowerCard);
  }
  if (settings.showGfxSandbox) {
    const toggleSandboxBtn = h("button", {
      className: "bt2-btn",
      text: sandboxOpen ? "Close" : "Open"
    });
    toggleSandboxBtn.addEventListener("click", () => {
      sandboxOpen = !sandboxOpen;
      onRerender();
    });
    const sandboxCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-card-title", text: "\u{1F9EA} GFX Preview Sandbox" }),
        toggleSandboxBtn
      ])
    ]);
    if (sandboxOpen) {
      const btnRow = h("div", { className: "bt2-action-row" });
      const addPreyBtn = h("button", { className: "bt2-btn primary", text: "+ Test Prey" });
      addPreyBtn.addEventListener("click", () => {
        const id = `i${state.nextItemId}`;
        onSaveState({
          ...state,
          nextItemId: state.nextItemId + 1,
          items: [
            ...state.items,
            {
              id,
              organ: "stomach",
              name: `Test Prey #${state.nextItemId}`,
              type: "Prey",
              initialVolume: 50,
              volume: 50,
              remainsFraction: 0.08,
              progress: 0,
              effect: "none",
              hold: false,
              willingness: "fighting",
              entry: "head-first",
              posture: "inverted",
              depth: "bottom",
              depthPct: 18,
              submersion: 45,
              headSubmerged: true,
              lifeState: "alert",
              sleeping: false,
              stamina: 90,
              breath: 85,
              arousal: 0,
              orgasmCount: 0,
              swallowedTime: state.time,
              gear: [
                { id: `g${state.nextItemId}a`, name: "Shirt", material: "cloth", zone: "torso", integrity: 100, volume: 0.3 },
                { id: `g${state.nextItemId}b`, name: "Toy", material: "silicone", zone: "internal", integrity: 100, volume: 0.2 }
              ],
              zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
              morale: "Defiant",
              struggleRate: 10,
              addedAt: 0,
              pose: "curled tight",
              doing: "pressing against the stomach wall",
              speech: "Testing the live GFX!"
            }
          ]
        });
      });
      const tickBtn = h("button", { className: "bt2-btn", text: "\u23E9 +1h Tick" });
      tickBtn.addEventListener("click", () => {
        const res = runTick(state, advanceClockOneHour(state.time), settings);
        onSaveState(res.state);
      });
      const overstuffBtn = h("button", { className: "bt2-btn", text: "\u{1F4A5} Overstuff" });
      overstuffBtn.addEventListener("click", () => {
        onSaveState({ ...state, slurryL: Number((cap * 1.15).toFixed(1)), acid: 85, gasL: 6 });
      });
      const flipBtn = h("button", { className: "bt2-btn", text: "\u{1F504} Flip Entry" });
      flipBtn.addEventListener("click", () => {
        onSaveState({
          ...state,
          items: state.items.map(
            (i) => i.type === "Prey" ? { ...i, entry: i.entry === "head-first" ? "feet-first" : "head-first" } : i
          )
        });
      });
      const clearBtn = h("button", { className: "bt2-btn danger", text: "Clear" });
      clearBtn.addEventListener("click", () => {
        const fresh = createDefaultState();
        fresh.character = { ...state.character };
        onSaveState(fresh);
      });
      btnRow.append(addPreyBtn, tickBtn, overstuffBtn, flipBtn, clearBtn);
      sandboxCard.append(
        btnRow,
        rangeRow(
          "Acid Level",
          state.acid,
          0,
          100,
          5,
          (v) => `${Math.round(v)}%`,
          () => {
          },
          (acid) => onSaveState({ ...state, acid })
        ),
        rangeRow(
          "Slurry Volume",
          state.slurryL,
          0,
          Math.round(cap * 1.4),
          2,
          (v) => `${v}L`,
          () => {
          },
          (slurryL) => onSaveState({ ...state, slurryL })
        ),
        rangeRow(
          "Gas Volume",
          state.gasL,
          0,
          20,
          1,
          (v) => `${v}L`,
          () => {
          },
          (gasL) => onSaveState({ ...state, gasL })
        ),
        rangeRow(
          "Oxygen %",
          state.oxygenPct,
          0,
          100,
          5,
          (v) => `${Math.round(v)}%`,
          () => {
          },
          (oxygenPct) => onSaveState({ ...state, oxygenPct })
        )
      );
    }
    wrap.append(sandboxCard);
  }
  return wrap;
}

// src/ui/anatomy-gfx.ts
function clamp3(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function bustScale(size) {
  if (size < 1.5) return "scale(.52,.54)";
  if (size < 2.5) return "scale(.58,.6)";
  if (size < 3.5) return "scale(.65,.68)";
  if (size < 4.5) return "scale(.72,.75)";
  if (size < 5.5) return "scale(.78,.82)";
  if (size < 6.5) return "scale(.85,.89)";
  if (size < 7.5) return "scale(.91,.95)";
  if (size < 9) return "scale(.98,1.03)";
  if (size < 11) return "scale(1.05,1.1)";
  return "scale(1.13,1.18)";
}
function sharedDefs() {
  return `
    <radialGradient id="anSkin" cx="38%" cy="32%" r="68%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #ffe7d6)"/>
      <stop offset="34%" stop-color="var(--bt2-skin-1, #f0bc9e)"/>
      <stop offset="68%" stop-color="var(--bt2-skin-2, #c9886a)"/>
      <stop offset="91%" stop-color="var(--bt2-skin-3, #874d36)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #5c301f)"/>
    </radialGradient>
    <radialGradient id="anFlush" cx="54%" cy="54%" r="54%">
      <stop offset="0%" stop-color="#e84862" stop-opacity=".75"/>
      <stop offset="58%" stop-color="#e84862" stop-opacity=".28"/>
      <stop offset="100%" stop-color="#e84862" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="anSheen" cx="36%" cy="28%" r="42%">
      <stop offset="0%" stop-color="#fff8f2" stop-opacity=".78"/>
      <stop offset="48%" stop-color="#ffe6d6" stop-opacity=".24"/>
      <stop offset="100%" stop-color="#ffe6d6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="anRim" cx="46%" cy="44%" r="56%">
      <stop offset="0%" stop-color="#40180e" stop-opacity="0"/>
      <stop offset="72%" stop-color="#40180e" stop-opacity=".06"/>
      <stop offset="90%" stop-color="#3d170d" stop-opacity=".38"/>
      <stop offset="100%" stop-color="#290d06" stop-opacity=".74"/>
    </radialGradient>
    <linearGradient id="anGrav" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="68%" stop-color="#38130a" stop-opacity="0"/>
      <stop offset="88%" stop-color="#38130a" stop-opacity=".34"/>
      <stop offset="100%" stop-color="#240a05" stop-opacity=".68"/>
    </linearGradient>
    <linearGradient id="anCyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="var(--bt2-skin-4, #5e2e1d)"/>
      <stop offset="14%" stop-color="var(--bt2-skin-3, #9e5e44)"/>
      <stop offset="36%" stop-color="var(--bt2-skin-0, #fad0b6)"/>
      <stop offset="52%" stop-color="var(--bt2-skin-1, #f2bc9e)"/>
      <stop offset="76%" stop-color="var(--bt2-skin-2, #be7b5e)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #4d2213)"/>
    </linearGradient>
    <linearGradient id="anCylSide" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--bt2-skin-0, #fad4bc)"/>
      <stop offset="28%" stop-color="var(--bt2-skin-1, #f0ba9c)"/>
      <stop offset="65%" stop-color="var(--bt2-skin-2, #be7a5c)"/>
      <stop offset="100%" stop-color="var(--bt2-skin-4, #4a2011)"/>
    </linearGradient>
    <radialGradient id="anGlans" cx="42%" cy="38%" r="64%">
      <stop offset="0%" stop-color="#ffdfd6"/>
      <stop offset="35%" stop-color="#eba498"/>
      <stop offset="70%" stop-color="#c46d64"/>
      <stop offset="92%" stop-color="#853b36"/>
      <stop offset="100%" stop-color="#57211e"/>
    </radialGradient>
    <radialGradient id="anCum" cx="44%" cy="36%" r="64%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#fcf5f7"/>
      <stop offset="88%" stop-color="#e8d5dc"/>
      <stop offset="100%" stop-color="#bfa3ae"/>
    </radialGradient>
    <radialGradient id="anFunnel" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#24080a"/>
      <stop offset="22%" stop-color="#4d171c"/>
      <stop offset="52%" stop-color="#873a36"/>
      <stop offset="82%" stop-color="#b56b56"/>
      <stop offset="100%" stop-color="#c9886a"/>
    </radialGradient>
    <linearGradient id="anMucosa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5a3a8"/>
      <stop offset="45%" stop-color="#db6b78"/>
      <stop offset="82%" stop-color="#a83c4b"/>
      <stop offset="100%" stop-color="#691c28"/>
    </linearGradient>
    <linearGradient id="anHood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b87258" stop-opacity=".2"/>
      <stop offset="32%" stop-color="#d98977" stop-opacity=".85"/>
      <stop offset="72%" stop-color="#eb8f96"/>
      <stop offset="100%" stop-color="#c95766"/>
    </linearGradient>
    <radialGradient id="anWombOut" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#f28c9b"/>
      <stop offset="48%" stop-color="#c94b63"/>
      <stop offset="82%" stop-color="#872036"/>
      <stop offset="100%" stop-color="#450a17"/>
    </radialGradient>
    <radialGradient id="anWombIn" cx="50%" cy="48%" r="56%">
      <stop offset="0%" stop-color="#2b040c"/>
      <stop offset="58%" stop-color="#540d1d"/>
      <stop offset="88%" stop-color="#851c33"/>
      <stop offset="100%" stop-color="#b0304a"/>
    </radialGradient>
    <radialGradient id="anTongue" cx="46%" cy="38%" r="62%">
      <stop offset="0%" stop-color="#ffc2cb"/>
      <stop offset="36%" stop-color="#f0788c"/>
      <stop offset="78%" stop-color="#c44158"/>
      <stop offset="100%" stop-color="#821c30"/>
    </radialGradient>
    <linearGradient id="anTeeth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d6c5c2"/>
      <stop offset="35%" stop-color="#fffaf7"/>
      <stop offset="85%" stop-color="#f2e6e1"/>
      <stop offset="100%" stop-color="#c4b0ac"/>
    </linearGradient>
    <linearGradient id="anBotFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="84%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="94%" stop-color="#fff" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="anMaskBot"><rect x="0" y="0" width="244" height="226" fill="url(#anBotFade)"/></mask>
    <radialGradient id="anEdgeGrad" cx="50%" cy="50%" r="49%">
      <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="74%" stop-color="#fff" stop-opacity="1"/>
      <stop offset="90%" stop-color="#fff" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="anEdgeMask"><ellipse cx="122" cy="116" rx="106" ry="104" fill="url(#anEdgeGrad)"/></mask>
    <filter id="anSoftB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="anStrB" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation=".65"/></filter>
    <filter id="anVeinB" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1"/></filter>
  `;
}
function renderAnatomySvg(state, view) {
  const wrap = document.createElement("div");
  wrap.className = "bt2-gfx-box";
  const a = state.anatomy;
  const c = state.character;
  let body = "";
  if (view === "bust") {
    const sc = bustScale(c.breastSize);
    const fl = a.bustFlush || state.arousal >= 55 ? 0.56 : 0.22;
    const clv = c.breastSize < 2.2 ? 0.16 : 0.65;
    const milkOp = a.bustMilk ? 1 : 0;
    const lp = "M 66,46 C 102,46 122,70 122,114 C 122,156 102,190 62,190 C 20,190 2,156 4,114 C 6,70 30,46 66,46 Z";
    const rp = "M 178,46 C 142,46 122,70 122,114 C 122,156 142,190 182,190 C 224,190 242,156 240,114 C 238,70 214,46 178,46 Z";
    body = `
      <defs>
        <clipPath id="anBClipL"><path d="${lp}"/></clipPath>
        <clipPath id="anBClipR"><path d="${rp}"/></clipPath>
      </defs>
      <g transform="translate(122,92) ${sc} translate(-122,-92)">
        <path d="${lp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anBClipL)">
          <path d="${lp}" fill="url(#anFlush)" opacity="${fl}"/>
          <path d="${lp}" fill="url(#anSheen)" opacity=".32"/>
          <path d="${lp}" fill="url(#anGrav)" opacity=".3"/>
          <path d="${lp}" fill="url(#anRim)"/>
          <ellipse cx="122" cy="116" rx="9" ry="50" fill="#2e0d07" opacity="${clv}" filter="url(#anSoftB)"/>
          <g transform="translate(56,128)">
            <ellipse rx="15" ry="13.5" fill="#d66571" opacity=".85" filter="url(#anVeinB)"/>
            <ellipse rx="5.4" ry="5.1" fill="#b83b4d" stroke="#701826" stroke-width=".6"/>
            <circle cx="-1.5" cy="-1.4" r="1.5" fill="#ffe8ec" opacity=".82"/>
          </g>
        </g>
        <path d="${lp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <g opacity="${milkOp}" transform="translate(56,128)">
          <path d="M 0,4 C -.6,18 .6,36 0,54" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
          <ellipse cx="0" cy="14" rx="3.2" ry="5.2" fill="url(#anCum)"/>
          <ellipse cx="0" cy="3" rx="4.5" ry="3.8" fill="url(#anCum)"/>
        </g>
        <path d="${rp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anBClipR)">
          <path d="${rp}" fill="url(#anFlush)" opacity="${fl}"/>
          <path d="${rp}" fill="url(#anSheen)" opacity=".32"/>
          <path d="${rp}" fill="url(#anGrav)" opacity=".3"/>
          <path d="${rp}" fill="url(#anRim)"/>
          <ellipse cx="122" cy="116" rx="9" ry="50" fill="#2e0d07" opacity="${clv}" filter="url(#anSoftB)"/>
          <g transform="translate(188,128)">
            <ellipse rx="15" ry="13.5" fill="#d66571" opacity=".85" filter="url(#anVeinB)"/>
            <ellipse rx="5.4" ry="5.1" fill="#b83b4d" stroke="#701826" stroke-width=".6"/>
            <circle cx="-1.5" cy="-1.4" r="1.5" fill="#ffe8ec" opacity=".82"/>
          </g>
        </g>
        <path d="${rp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <g opacity="${milkOp}" transform="translate(188,128)">
          <path d="M 0,4 C .6,18 -.6,36 0,54" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
          <ellipse cx="0" cy="14" rx="3.2" ry="5.2" fill="url(#anCum)"/>
          <ellipse cx="0" cy="3" rx="4.5" ry="3.8" fill="url(#anCum)"/>
        </g>
      </g>`;
  } else if (view === "ass") {
    const sc = clamp3(0.62 + (c.hipSize - 75) * 85e-4, 0.58, 1.15).toFixed(2);
    const lp = a.assSpread ? "M 70,42 C 103,42 121,68 119,92 C 110,106 110,132 119,146 C 121,170 103,196 60,196 C 14,196 -4,156 0,110 C 4,66 32,42 70,42 Z" : "M 74,42 C 106,42 122,68 122,94 C 122,110 122,128 122,144 C 122,170 106,196 64,196 C 18,196 0,156 4,110 C 8,66 36,42 74,42 Z";
    const rp = a.assSpread ? "M 174,42 C 141,42 123,68 125,92 C 134,106 134,132 125,146 C 123,170 141,196 184,196 C 230,196 248,156 244,110 C 240,66 212,42 174,42 Z" : "M 170,42 C 138,42 122,68 122,94 C 122,110 122,128 122,144 C 122,170 138,196 180,196 C 226,196 244,156 240,110 C 236,66 208,42 170,42 Z";
    body = `
      <defs>
        <clipPath id="anAClipL"><path d="${lp}"/></clipPath>
        <clipPath id="anAClipR"><path d="${rp}"/></clipPath>
      </defs>
      <g transform="translate(122,114) scale(${sc}) translate(-122,-114)">
        <g opacity="${a.assSpread ? 1 : 0}">
          <rect x="98" y="78" width="48" height="82" rx="18" fill="var(--bt2-skin-3, #874d36)"/>
          <ellipse cx="122" cy="119" rx="17" ry="26" fill="url(#anFunnel)" filter="url(#anSoftB)"/>
          <ellipse cx="122" cy="119" rx="6.5" ry="8" fill="#3b0e12" opacity=".75" filter="url(#anSoftB)"/>
          <path d="M 122,110 L 122,128 M 114.5,119 L 129.5,119 M 116.5,113.5 L 127.5,124.5 M 127.5,113.5 L 116.5,124.5" stroke="#29070a" stroke-width="1.15" stroke-linecap="round" opacity=".72" filter="url(#anStrB)"/>
          <ellipse cx="122" cy="119" rx="1.8" ry="2.4" fill="#170204"/>
          ${a.assSlick ? '<path d="M 122,123 C 121.5,134 122.5,146 122,158" fill="none" stroke="#fff5f7" stroke-width="1.6" opacity=".68"/>' : ""}
          ${a.assCream ? '<path d="M 122,114 C 126,114 128.5,120 127.5,129 C 126.5,138 125,146 124,158 C 123,164 121,164 120,158 C 119,146 117.5,138 116.5,129 C 115.5,120 118,114 122,114 Z" fill="url(#anCum)"/>' : ""}
          ${a.plugged ? '<g><ellipse cx="122" cy="119" rx="8.4" ry="9.4" fill="#d49382" stroke="#4a1d15" stroke-width=".75"/><ellipse cx="122" cy="119" rx="6.4" ry="7.2" fill="#e82a7a" stroke="#5c062a" stroke-width=".65"/><ellipse cx="120" cy="116.2" rx="1.8" ry="2.5" fill="#fff" opacity=".9"/></g>' : ""}
        </g>
        <path d="${lp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anAClipL)">
          <path d="${lp}" fill="url(#anFlush)" opacity="${a.assSlapped || state.arousal >= 60 ? 0.5 : 0.22}"/>
          <path d="${lp}" fill="url(#anSheen)" opacity="${a.assSlick ? 0.72 : 0.3}"/>
          <path d="${lp}" fill="url(#anGrav)" opacity=".35"/>
          <path d="${lp}" fill="url(#anRim)"/>
        </g>
        <path d="${lp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
        <path d="${rp}" fill="url(#anSkin)"/>
        <g clip-path="url(#anAClipR)">
          <path d="${rp}" fill="url(#anFlush)" opacity="${a.assSlapped || state.arousal >= 60 ? 0.52 : 0.22}"/>
          ${a.assSlapped ? '<g transform="translate(178,124) rotate(-18)" filter="url(#anSoftB)"><ellipse rx="28" ry="24" fill="#e83155" opacity=".45"/><path d="M -11,13 C -15,7 -13,-1 -9,-2 C -12,-11 -13,-20 -11,-23 C -8,-25 -5,-18 -4,-6 C -3,-16 -2,-25 1,-26 C 4,-26 4,-16 3,-5 C 6,-14 10,-23 13,-22 C 16,-21 13,-12 9,-3 C 13,-10 18,-15 21,-14 C 23,-12 18,-4 13,4 C 15,10 11,17 1,17 C -7,17 -10,15 -11,13 Z" fill="#d91e44" opacity=".76"/></g>' : ""}
          <path d="${rp}" fill="url(#anSheen)" opacity="${a.assSlick ? 0.72 : 0.3}"/>
          <path d="${rp}" fill="url(#anGrav)" opacity=".35"/>
          <path d="${rp}" fill="url(#anRim)"/>
        </g>
        <path d="${rp}" fill="none" stroke="#75412e" stroke-width="1.5"/>
      </g>`;
  } else if (view === "pussy") {
    const ps = a.pussyState;
    const open = ps === "creampied" ? "scale(1.5,1.2)" : ps === "soaked" ? "scale(1.18,1.1)" : ps === "calm" ? "scale(.22,.68)" : "scale(.85,1)";
    const slickOp = ps === "soaked" || ps === "creampied" ? 0.92 : ps === "aroused" ? 0.42 : 0;
    body = `
      <g mask="url(#anEdgeMask)">
        <ellipse cx="122" cy="116" rx="108" ry="106" fill="url(#anSkin)"/>
        <path d="M 54,48 C 44,96 52,152 78,198 M 190,48 C 200,96 192,152 166,198" fill="none" stroke="#3b160b" stroke-width="10" opacity=".68" filter="url(#anSoftB)"/>
        <ellipse cx="96" cy="122" rx="28" ry="56" fill="url(#anFlush)" opacity=".48"/>
        <ellipse cx="148" cy="122" rx="28" ry="56" fill="url(#anFlush)" opacity=".48"/>
        <ellipse cx="122" cy="118" rx="18" ry="78" fill="#421410" opacity=".75" filter="url(#anSoftB)"/>
        <path d="M 122,64 C 127,82 129,106 129,132 C 129,156 126,172 122,180 C 118,172 115,156 115,132 C 115,106 117,82 122,64 Z" fill="url(#anWombIn)"/>
        <g transform="translate(122,138) ${open} translate(-122,-138)">
          <ellipse cx="122" cy="138" rx="9.5" ry="19" fill="#9e2438" opacity=".85"/>
          <ellipse cx="122" cy="138" rx="6.2" ry="14.5" fill="#3d0610"/>
          <ellipse cx="122" cy="139" rx="3.6" ry="10.2" fill="#1c0206"/>
        </g>
        <path d="M 122,56 C 110,64 104,92 105,122 C 106,150 113,172 122,182 C 120,164 117,144 117,124 C 117,100 120,74 122,56 Z" fill="url(#anMucosa)" stroke="#751d2b" stroke-width=".9"/>
        <path d="M 122,56 C 134,64 140,92 139,122 C 138,150 131,172 122,182 C 124,164 127,144 127,124 C 127,100 124,74 122,56 Z" fill="url(#anMucosa)" stroke="#751d2b" stroke-width=".9"/>
        <ellipse cx="122" cy="62.5" rx="4.8" ry="6.2" fill="#e8647c" stroke="#7a1527" stroke-width=".75"/>
        <ellipse cx="121" cy="63.2" rx="1.5" ry="2.1" fill="#fff" opacity=".82"/>
        <path d="M 113,70 C 113,54 117,45 122,45 C 127,45 131,54 131,70 C 128,62 125,58.5 122,58.5 C 119,58.5 116,62 113,70 Z" fill="url(#anHood)"/>
        <g opacity="${slickOp}">
          <path d="M 122,162 C 121.2,174 122.8,186 122,198" fill="none" stroke="#fff5f7" stroke-width="1.8" opacity=".6"/>
          <ellipse cx="122" cy="174" rx="2.4" ry="4.2" fill="#fff2f5" opacity=".7"/>
        </g>
        ${ps === "creampied" ? '<path d="M 122,124 C 128,124 132,133 131,144 C 130,154 127,162 126,174 C 125,182 119,182 118,174 C 117,162 114,154 113,144 C 112,133 116,124 122,124 Z" fill="url(#anCum)"/>' : ""}
      </g>`;
  } else if (view === "womb") {
    const ws = a.wombState;
    const wOut = ws === "bloated" || state.pregProgress >= 50 ? "M 122,10 C 184,10 212,44 208,86 C 204,120 170,134 146,136 L 98,136 C 74,134 40,120 36,86 C 32,44 60,10 122,10 Z" : ws === "flooding" ? "M 122,20 C 166,20 188,46 184,80 C 180,108 158,124 144,132 L 100,132 C 86,124 64,108 60,80 C 56,46 78,20 122,20 Z" : "M 122,26 C 158,26 176,48 172,78 C 168,104 152,122 142,132 L 102,132 C 92,122 76,104 72,78 C 68,48 86,26 122,26 Z";
    const wIn = ws === "bloated" || state.pregProgress >= 50 ? "M 122,18 C 176,18 200,48 196,86 C 192,116 162,128 136,130 L 108,130 C 82,128 52,116 48,86 C 44,48 68,18 122,18 Z" : ws === "flooding" ? "M 122,30 C 158,30 176,52 172,80 C 168,104 148,118 134,126 L 110,126 C 96,118 76,104 72,80 C 68,52 86,30 122,30 Z" : "M 122,36 C 150,36 164,54 160,78 C 156,100 142,116 132,126 L 112,126 C 102,116 88,100 84,78 C 80,54 94,36 122,36 Z";
    const poolY = ws === "bloated" ? -4 : ws === "flooding" ? 36 : 120;
    const eggSvg = state.eggs && state.eggs.count > 0 ? Array.from({ length: Math.min(5, state.eggs.count) }).map((_, i) => {
      const ex = 98 + i % 3 * 24;
      const ey = 92 - Math.floor(i / 3) * 22;
      return `<ellipse cx="${ex}" cy="${ey}" rx="11" ry="13.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/>`;
    }).join("") : "";
    body = `
      <defs>
        <clipPath id="anWClip"><path d="${wIn}"/></clipPath>
      </defs>
      <g mask="url(#anMaskBot)">
        <path d="M 76,62 C 50,52 34,62 28,78 C 24,88 34,96 44,90 M 168,62 C 194,52 210,62 216,78 C 220,88 210,96 200,90" fill="none" stroke="url(#anWombOut)" stroke-width="6.5" stroke-linecap="round"/>
        <ellipse cx="42" cy="86" rx="10" ry="7.5" fill="url(#anWombOut)"/>
        <ellipse cx="202" cy="86" rx="10" ry="7.5" fill="url(#anWombOut)"/>
        ${ws === "ovulating" ? '<circle cx="42" cy="86" r="18" fill="url(#anFlush)"/><circle cx="202" cy="86" r="18" fill="url(#anFlush)"/>' : ""}
        <path d="${wOut}" fill="url(#anWombOut)" stroke="#5e1123" stroke-width="1.5"/>
        <path d="${wIn}" fill="url(#anWombIn)"/>
        <g clip-path="url(#anWClip)">
          <g transform="translate(0,${poolY})">
            <path d="M 24,52 Q 74,40 122,50 T 220,48 L 220,165 L 24,165 Z" fill="url(#anCum)"/>
          </g>
          ${eggSvg}
        </g>
        <path d="M 98,128 C 82,148 78,184 78,224 L 166,224 C 166,184 162,148 146,128 Z" fill="url(#anWombOut)" stroke="#5e1123" stroke-width="1.5"/>
        <path d="M 106,130 C 90,148 88,184 88,224 L 156,224 C 156,184 154,148 138,130 Z" fill="url(#anWombIn)"/>
        ${ws === "entering" || ws === "flooding" ? '<g transform="translate(0,32)"><path d="M 91,236 C 92,202 93,178 95,156 L 149,156 C 151,178 152,202 153,236 Z" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.2"/><path d="M 122,126 C 141,126 154,142 154,158 C 154,168 140,170 129,164 C 125,161 122,158 122,158 C 122,158 119,161 115,164 C 104,170 90,168 90,158 C 90,142 103,126 122,126 Z" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.3"/></g>' : ""}
        <ellipse cx="105" cy="130" rx="13.5" ry="9.5" fill="url(#anWombOut)" stroke="#631224" stroke-width="1.1"/>
        <ellipse cx="139" cy="130" rx="13.5" ry="9.5" fill="url(#anWombOut)" stroke="#631224" stroke-width="1.1"/>
      </g>`;
  } else if (view === "shaft") {
    const ps = c.penisState;
    const isSoft = ps === "soft";
    const isEng = ps === "engorged" || state.arousal >= 88;
    const ang = a.shaftAngle;
    if (ang === "side") {
      const sh = isSoft ? "M 16,98 C 48,100 76,118 98,142 L 68,164 C 50,144 34,138 16,138 Z" : "M 16,92 C 68,96 116,82 150,54 L 174,92 C 134,124 78,148 16,148 Z";
      const gl = isSoft ? "M 101,138 C 115,151 119,172 110,182 C 100,191 79,180 64,165 C 60,160 66,155 75,149 C 85,143 95,133 101,138 Z" : "M 145,48 C 168,33 196,34 204,45 C 211,57 197,80 175,98 C 168,103 163,94 159,80 C 154,66 139,53 145,48 Z";
      body = `<path d="${sh}" fill="url(#anCylSide)" stroke="#6e3926" stroke-width="1.4"/><path d="${gl}" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>`;
    } else if (ang === "down") {
      body = `<path d="M 84,6 C 85,58 86,112 91,158 L 153,158 C 158,112 159,58 160,6 Z" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.4"/><path d="M 122,202 C 100,202 85,180 85,158 C 85,146 102,143 122,145 C 142,143 159,146 159,158 C 159,180 144,202 122,202 Z" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>`;
    } else {
      const sh = isSoft ? "M 98,224 C 98,192 101,160 103,134 L 141,134 C 143,160 146,192 146,224 Z" : isEng ? "M 74,224 C 74,164 76,106 83,58 L 161,58 C 168,106 170,164 170,224 Z" : "M 84,224 C 85,172 86,118 91,72 L 153,72 C 158,118 159,172 160,224 Z";
      const gl = isSoft ? "M 122,102 C 136,102 146,118 146,134 C 146,143 136,146 127,141 C 124,139 122,137 122,137 C 122,137 120,139 117,141 C 108,146 98,143 98,134 C 98,118 108,102 122,102 Z" : isEng ? "M 122,10 C 149,10 167,36 167,60 C 167,75 147,78 132,69 C 126,65 122,61 122,61 C 122,61 118,65 112,69 C 97,78 77,75 77,60 C 77,36 95,10 122,10 Z" : "M 122,28 C 144,28 159,50 159,72 C 159,85 143,88 130,81 C 125,78 122,74 122,74 C 122,74 119,78 114,81 C 101,88 85,85 85,72 C 85,50 100,28 122,28 Z";
      const tipY = isSoft ? 109 : isEng ? 19 : 36;
      body = `
        <g mask="url(#anMaskBot)">
          <path d="${sh}" fill="url(#anCyl)" stroke="#6e3926" stroke-width="1.4"/>
          <path d="${gl}" fill="url(#anGlans)" stroke="#6e302b" stroke-width="1.4"/>
          <g transform="translate(122,${tipY})">
            <ellipse rx="1.3" ry="5.5" fill="#2b0708"/>
            ${isEng ? '<ellipse cy=".6" rx="4.2" ry="3.4" fill="#fff" opacity=".82"/>' : ""}
          </g>
        </g>`;
    }
  } else {
    const ms = a.mouthState;
    const cav = ms === "closed" ? "M 72,114 C 90,113 108,113 122,113 C 136,113 154,113 172,114 C 154,115 136,115 122,115 C 108,115 90,115 72,114 Z" : ms === "wide-open" ? "M 60,114 C 68,66 96,56 122,56 C 148,56 176,66 184,114 C 176,168 150,180 122,180 C 94,180 68,168 60,114 Z" : ms === "tongue-out" || ms === "cum-filled" ? "M 74,114 C 86,90 106,86 122,86 C 138,86 158,90 170,114 C 158,144 140,152 122,152 C 104,152 86,144 74,114 Z" : "M 76,114 C 90,99 108,97 122,97 C 136,97 154,99 168,114 C 154,132 138,136 122,136 C 106,136 90,132 76,114 Z";
    const ulip = ms === "closed" ? "M 66,114 C 82,98 102,88 112,90 C 117,91 120,94 122,94 C 124,94 127,91 132,90 C 142,88 162,98 178,114 C 156,116 138,116 122,115 C 106,116 88,116 66,114 Z" : ms === "wide-open" ? "M 54,114 C 66,68 96,42 110,44 C 116,45 119,49 122,49 C 125,49 128,45 134,44 C 148,42 178,68 190,114 C 174,72 148,58 122,58 C 96,58 70,72 54,114 Z" : "M 68,114 C 80,92 102,78 112,80 C 117,81 120,85 122,85 C 124,85 127,81 132,80 C 142,78 164,92 176,114 C 158,101 138,98 122,98 C 106,98 86,101 68,114 Z";
    const llip = ms === "closed" ? "M 66,114 C 88,116 106,116 122,115 C 138,116 156,116 178,114 C 162,138 142,146 122,146 C 102,146 82,138 66,114 Z" : ms === "wide-open" ? "M 54,114 C 70,164 96,178 122,178 C 148,178 174,164 190,114 C 178,184 152,202 122,202 C 92,202 66,184 54,114 Z" : "M 68,114 C 86,130 106,134 122,134 C 138,134 158,130 176,114 C 162,148 142,160 122,160 C 102,160 82,148 68,114 Z";
    body = `
      <defs><clipPath id="anMClip"><path d="${cav}"/></clipPath></defs>
      <g mask="url(#anEdgeMask)">
        <ellipse cx="122" cy="116" rx="110" ry="106" fill="url(#anSkin)"/>
        <path d="${cav}" fill="url(#anWombIn)"/>
        <g clip-path="url(#anMClip)">
          ${ms !== "closed" ? '<ellipse cx="122" cy="144" rx="44" ry="26" fill="url(#anTongue)"/>' : ""}
          ${ms === "wide-open" ? '<ellipse cx="122" cy="116" rx="28" ry="34" fill="#120104" filter="url(#anSoftB)"/>' : ""}
          ${ms === "cum-filled" ? '<path d="M 68,120 Q 96,112 122,118 T 176,118 L 176,172 L 68,172 Z" fill="url(#anCum)"/>' : ""}
        </g>
        <path d="${llip}" fill="url(#anMucosa)" stroke="#751d2d" stroke-width=".95"/>
        <path d="${ulip}" fill="url(#anMucosa)" stroke="#751d2d" stroke-width=".95"/>
        ${ms === "tongue-out" ? '<path d="M 94,124 C 90,158 102,191 122,193 C 142,191 154,158 150,124 C 138,118 106,118 94,124 Z" fill="url(#anTongue)" stroke="#821e33" stroke-width="1"/>' : ""}
      </g>`;
  }
  wrap.innerHTML = `<div class="bt2-stage"><svg viewBox="0 0 244 230" class="bt2-svg-belly bt2-m-still"><defs>${sharedDefs()}</defs>${body}</svg></div>`;
  return wrap;
}

// src/ui/tabs/body-tab.ts
var activeView = "bust";
function renderBodyTab(state, settings, onSaveState, onRerender) {
  const wrap = h("div", { className: "bt2-body" });
  const a = state.anatomy;
  const updateAnatomy = (patch) => onSaveState({ ...state, anatomy: { ...state.anatomy, ...patch } });
  const viewOpts = [
    { value: "bust", label: "Bust" },
    { value: "ass", label: "Ass" },
    { value: "pussy", label: "Pussy" },
    { value: "womb", label: "Womb" }
  ];
  if (state.character.hasPenis) viewOpts.push({ value: "shaft", label: "Shaft" });
  viewOpts.push({ value: "mouth", label: "Mouth" });
  if (!viewOpts.some((v) => v.value === activeView)) activeView = "bust";
  const viewerCard = h("div", { className: "bt2-card" }, [
    h("div", { className: "bt2-card-title", text: "Interactive Anatomy Viewer" }),
    segmentedControl(viewOpts, activeView, (v) => {
      activeView = v;
      onRerender();
    }),
    renderAnatomySvg(state, activeView)
  ]);
  if (activeView === "bust") {
    viewerCard.append(
      h("div", { className: "bt2-grid-2" }, [
        switchRow("Flush", a.bustFlush, (bustFlush) => updateAnatomy({ bustFlush })),
        switchRow("Milk", a.bustMilk, (bustMilk) => updateAnatomy({ bustMilk }))
      ])
    );
  } else if (activeView === "ass") {
    viewerCard.append(
      h("div", { className: "bt2-grid-2" }, [
        switchRow("Spread", a.assSpread, (assSpread) => updateAnatomy({ assSpread })),
        switchRow("Slap Mark", a.assSlapped, (assSlapped) => updateAnatomy({ assSlapped })),
        switchRow("Slick", a.assSlick, (assSlick) => updateAnatomy({ assSlick })),
        switchRow("Creampie", a.assCream, (assCream) => updateAnatomy({ assCream })),
        switchRow("Plugged", a.plugged, (plugged) => updateAnatomy({ plugged }))
      ])
    );
  } else if (activeView === "pussy") {
    viewerCard.append(
      segmentedControl(
        [
          { value: "calm", label: "Calm" },
          { value: "aroused", label: "Aroused" },
          { value: "soaked", label: "Soaked" },
          { value: "creampied", label: "Filled" }
        ],
        a.pussyState,
        (pussyState) => updateAnatomy({ pussyState })
      )
    );
  } else if (activeView === "womb") {
    viewerCard.append(
      segmentedControl(
        [
          { value: "empty", label: "Empty" },
          { value: "ovulating", label: "Ovu" },
          { value: "entering", label: "Enter" },
          { value: "flooding", label: "Flood" },
          { value: "bloated", label: "Bloat" }
        ],
        a.wombState,
        (wombState) => updateAnatomy({ wombState })
      )
    );
  } else if (activeView === "shaft") {
    viewerCard.append(
      segmentedControl(
        [
          { value: "up", label: "Front" },
          { value: "down", label: "Top" },
          { value: "side", label: "Side" }
        ],
        a.shaftAngle,
        (shaftAngle) => updateAnatomy({ shaftAngle })
      )
    );
  } else {
    viewerCard.append(
      segmentedControl(
        [
          { value: "closed", label: "Shut" },
          { value: "parted", label: "Part" },
          { value: "tongue-out", label: "Tongue" },
          { value: "wide-open", label: "Open" },
          { value: "cum-filled", label: "Filled" }
        ],
        a.mouthState,
        (mouthState) => updateAnatomy({ mouthState })
      )
    );
  }
  wrap.append(viewerCard);
  if (settings.arousalEngine) {
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-head" }, [
          h("div", { className: "bt2-card-title", text: "\u{1F525} Arousal & Edging" }),
          h("span", { className: "bt2-count-badge", text: `Climaxes: ${state.climaxCount} \xB7 ${state.sensitivity}\xD7` })
        ]),
        progressBar(
          state.edgeLock ? "Arousal (Edge Locked)" : "Arousal",
          `${Math.round(state.arousal)}%`,
          state.arousal,
          state.arousal >= 85 ? "crit" : state.arousal >= 55 ? "warn" : "accent"
        ),
        rangeRow(
          "Manual adjust",
          Math.round(state.arousal),
          0,
          100,
          5,
          (v) => `${v}%`,
          () => {
          },
          (arousal) => onSaveState({ ...state, arousal })
        ),
        switchRow(
          "Edge Lock (hold back at 96%)",
          state.edgeLock,
          (edgeLock) => onSaveState({ ...state, edgeLock })
        )
      ])
    );
  }
  if (settings.pregnancyEngine) {
    const pCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "\u{1F930} Pregnancy" }),
      switchRow(
        "Pregnant",
        state.pregnant,
        (pregnant) => onSaveState({ ...state, pregnant, pregProgress: pregnant ? Math.max(1, state.pregProgress) : 0 })
      )
    ]);
    if (state.pregnant) {
      pCard.append(
        progressBar(`Term (${state.pregCount}\xD7)`, `${Math.round(state.pregProgress)}%`, state.pregProgress, "accent"),
        numberRow(
          "Offspring count",
          state.pregCount,
          1,
          (v) => onSaveState({ ...state, pregCount: Math.max(1, Math.min(8, Math.round(v))) })
        ),
        h("div", { className: "bt2-empty", text: `Amniotic/fetal volume: ${state.pregFluidL.toFixed(1)}L` })
      );
    }
    wrap.append(pCard);
  }
  if (settings.ovipositionEngine) {
    const eCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "\u{1F95A} Oviposition" })
    ]);
    if (!state.eggs || state.eggs.count <= 0) {
      const startBtn = h("button", { className: "bt2-btn primary", text: "+ Deposit Clutch (4 eggs)" });
      startBtn.addEventListener(
        "click",
        () => onSaveState({ ...state, eggs: { count: 4, unitVolumeL: 1.5, shell: "soft-gel", incubatingPct: 0 } })
      );
      eCard.append(startBtn);
    } else {
      const layBtn = h("button", { className: "bt2-btn", text: "Lay 1 Egg" });
      layBtn.addEventListener("click", () => {
        const nextCount = state.eggs.count - 1;
        onSaveState({ ...state, eggs: nextCount > 0 ? { ...state.eggs, count: nextCount } : null });
      });
      eCard.append(
        progressBar(
          `${state.eggs.count}\xD7 ${state.eggs.unitVolumeL}L (${state.eggs.shell})`,
          `${Math.round(state.eggs.incubatingPct)}%`,
          state.eggs.incubatingPct,
          "accent"
        ),
        segmentedControl(
          [
            { value: "soft-gel", label: "Gel" },
            { value: "leathery", label: "Leather" },
            { value: "hard", label: "Hard" }
          ],
          state.eggs.shell,
          (shell) => onSaveState({ ...state, eggs: { ...state.eggs, shell } })
        ),
        layBtn
      );
    }
    wrap.append(eCard);
  }
  if (settings.inflationEngine) {
    const infBtn = h("button", { className: "bt2-btn", text: "+5L Gas" });
    infBtn.addEventListener(
      "click",
      () => onSaveState({ ...state, inflateGasL: Number((state.inflateGasL + 5).toFixed(1)) })
    );
    const liqBtn = h("button", { className: "bt2-btn", text: "+5L Liquid" });
    liqBtn.addEventListener(
      "click",
      () => onSaveState({ ...state, inflateLiquidL: Number((state.inflateLiquidL + 5).toFixed(1)) })
    );
    const ventBtn = h("button", { className: "bt2-btn danger", text: "Release All" });
    ventBtn.addEventListener(
      "click",
      () => onSaveState({ ...state, inflateGasL: 0, inflateLiquidL: 0, inflatePressure: 0 })
    );
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "\u{1F388} Inflation" }),
        progressBar(
          `Pressure (Gas ${state.inflateGasL.toFixed(1)}L \xB7 Liq ${state.inflateLiquidL.toFixed(1)}L)`,
          `${state.inflatePressure}%`,
          state.inflatePressure,
          state.inflatePressure >= 85 ? "crit" : state.inflatePressure >= 55 ? "warn" : "accent"
        ),
        switchRow("Plugged (locks pressure inside)", a.plugged, (plugged) => updateAnatomy({ plugged })),
        h("div", { className: "bt2-action-row" }, [infBtn, liqBtn, ventBtn])
      ])
    );
  }
  return wrap;
}

// src/ui/presets.ts
var PRESETS_KEY = "bt2-character-presets-v1";
function loadCharacterPresets() {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveCharacterPresets(list) {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(list));
  } catch {
  }
}
function createPresetFromState(state, label) {
  return {
    id: `preset_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label: label.trim() || state.character.name || "Unnamed Preset",
    character: {
      ...state.character,
      wornGear: Array.isArray(state.character.wornGear) ? state.character.wornGear.map((g) => ({ ...g })) : []
    },
    capacityRatio: state.capacityRatio,
    wombCapacity: state.wombCapacity,
    ballsCapacity: state.ballsCapacity
  };
}
function applyPresetToState(state, preset) {
  return {
    ...state,
    character: {
      ...state.character,
      ...preset.character,
      wornGear: Array.isArray(preset.character.wornGear) ? preset.character.wornGear.map((g) => ({ ...g })) : state.character.wornGear
    },
    capacityRatio: preset.capacityRatio ?? state.capacityRatio,
    wombCapacity: preset.wombCapacity ?? state.wombCapacity,
    ballsCapacity: preset.ballsCapacity ?? state.ballsCapacity
  };
}

// src/ui/tabs/character-tab.ts
var GEAR_MATERIALS = ["cloth", "leather", "metal", "plastic", "silicone", "magic"];
var isEditingChar = false;
var charGearAddOpen = false;
var charGearSort = "body";
function renderCharacterTab(state, settings, onSaveState, onRerender) {
  const wrap = h("div", { className: "bt2-body" });
  const cap = getStomachCapacity(state);
  const t = computeBellyTelemetry(state);
  const activeActor = state.actors.find((a) => a.id === state.activeActorId);
  const isNpc = activeActor?.role === "npc";
  const updateChar = (patch) => {
    onSaveState({ ...state, character: { ...state.character, ...patch } });
  };
  const editBtn = h("button", {
    className: isEditingChar ? "bt2-btn primary" : "bt2-btn",
    text: isEditingChar ? "\u2713 Done" : "\u270F\uFE0F Edit Profile"
  });
  editBtn.addEventListener("click", () => {
    isEditingChar = !isEditingChar;
    onRerender();
  });
  wrap.append(
    h("div", { className: "bt2-row" }, [
      h("span", {
        className: "bt2-card-title",
        text: isNpc ? "\u{1F3AD} NPC Profile" : "\u{1F464} Player Character"
      }),
      editBtn
    ])
  );
  if (!isEditingChar) {
    const c = state.character;
    const idTags = h("div", { className: "bt2-feel-tags" });
    if (c.species) idTags.append(h("span", { className: "bt2-feel-tag", text: c.species }));
    if (c.bodyType && c.bodyType !== "humanoid") idTags.append(h("span", { className: "bt2-feel-tag", text: `Type: ${c.bodyType}` }));
    if ((c.stomachCount ?? 1) === 2) idTags.append(h("span", { className: "bt2-feel-tag", text: "2 Stomachs" }));
    if (c.gender) idTags.append(h("span", { className: "bt2-feel-tag", text: c.gender }));
    if (c.pronouns) idTags.append(h("span", { className: "bt2-feel-tag", text: c.pronouns }));
    if (c.age) idTags.append(h("span", { className: "bt2-feel-tag", text: `Age ${c.age}` }));
    idTags.append(h("span", { className: "bt2-feel-tag", text: `Skin: ${c.skinTone}` }));
    idTags.append(h("span", { className: "bt2-feel-tag", text: `Growth: ${c.growthProfile}` }));
    if (c.ventAttitude && c.ventAttitude !== "neutral") {
      idTags.append(h("span", { className: "bt2-feel-tag", text: `Venting: ${c.ventAttitude}` }));
    }
    const profileCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-title", text: c.name || (isNpc ? "Unnamed NPC" : "Unnamed Character") }),
        h("span", { className: "bt2-count-badge", text: `\u{1F552} ${state.time}` })
      ]),
      idTags
    ]);
    const infoLines = [];
    if (c.hair) infoLines.push(h("div", { className: "bt2-info-line" }, [h("span", { className: "bt2-info-key", text: "Hair" }), c.hair]));
    if (c.eyes) infoLines.push(h("div", { className: "bt2-info-line" }, [h("span", { className: "bt2-info-key", text: "Eyes" }), c.eyes]));
    if (c.build) infoLines.push(h("div", { className: "bt2-info-line" }, [h("span", { className: "bt2-info-key", text: "Build" }), c.build]));
    if (c.features) infoLines.push(h("div", { className: "bt2-info-line" }, [h("span", { className: "bt2-info-key", text: "Features" }), c.features]));
    if (c.outfit && (!c.wornGear || c.wornGear.length === 0)) {
      infoLines.push(h("div", { className: "bt2-info-line" }, [h("span", { className: "bt2-info-key", text: "Outfit" }), c.outfit]));
    }
    if (infoLines.length > 0) {
      profileCard.append(h("div", { className: "bt2-info-block" }, infoLines));
    }
    if (activeActor) {
      profileCard.append(
        switchRow("In current scene (included in prompt & ticks)", activeActor.inScene, (inScene) => {
          onSaveState({
            ...state,
            actors: state.actors.map((a) => a.id === activeActor.id ? { ...a, inScene } : a)
          });
        })
      );
    }
    wrap.append(profileCard);
    const worn = Array.isArray(c.wornGear) ? c.wornGear : [];
    const sortedWorn = sortGearItems(worn, charGearSort);
    const gearCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-card-title", text: `\u{1F455} Clothing & Gear (${worn.length})` })
      ])
    ]);
    if (worn.length > 1) {
      gearCard.append(
        segmentedControl(
          [
            { value: "body", label: "Body" },
            { value: "material", label: "Material" },
            { value: "name", label: "A\u2013Z" }
          ],
          charGearSort,
          (m) => {
            charGearSort = m;
            onRerender();
          }
        )
      );
    }
    if (sortedWorn.length === 0) {
      gearCard.append(
        h("div", {
          className: "bt2-empty",
          text: c.outfit ? `Legacy outfit: ${c.outfit}` : "Unclothed / no gear slots equipped."
        })
      );
    } else {
      const tags = h("div", { className: "bt2-feel-tags" });
      for (const g of sortedWorn) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)];
        tags.append(
          h("span", {
            className: "bt2-feel-tag",
            text: `${meta.icon} ${g.name} (${g.material})`
          })
        );
      }
      gearCard.append(tags);
    }
    wrap.append(gearCard);
    const measCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Measurements & Metabolism" }),
      h("div", { className: "bt2-grid-2" }, [
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Height" }),
          h("div", { className: "bt2-stat-value", text: `${c.heightCm} cm` })
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Weight" }),
          h("div", { className: "bt2-stat-value", text: `${c.weightKg} kg` })
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Hips" }),
          h("div", { className: "bt2-stat-value", text: `${c.hipSize} cm` })
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Bust (EU)" }),
          h("div", { className: "bt2-stat-value", text: formatEuCup(c.breastSize, c.bustShape).cup }),
          h("div", { className: "bt2-empty", text: formatEuCup(c.breastSize, c.bustShape).cue })
        ])
      ])
    ]);
    if (c.hasPenis) {
      measCard.append(
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Penis & Balls" }),
          h("div", { className: "bt2-telemetry-line", text: formatPenisSummary(c) })
        ])
      );
    }
    measCard.append(
      progressBar(
        `Stomach (${state.capacityRatio}\xD7 wt \xB7 ${c.metabolismMult}\xD7 speed)`,
        `${t.totalBellyL.toFixed(1)} / ${cap.toFixed(1)}L`,
        t.fillPct,
        t.fillPct > 100 ? "crit" : "accent"
      ),
      h("div", { className: "bt2-grid-2" }, [
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Turn" }),
          h("div", { className: "bt2-stat-value", text: `#${state.turn}` })
        ]),
        h("div", { className: "bt2-stat-tile" }, [
          h("div", { className: "bt2-stat-label", text: "Total Absorbed" }),
          h("div", { className: "bt2-stat-value", text: `${state.totalDigestedVol.toFixed(1)}L` })
        ])
      ])
    );
    wrap.append(measCard);
  } else {
    const c = state.character;
    const textField = (label, val, placeholder, onCommit) => {
      const inp = h("input", { className: "bt2-input full" });
      inp.value = val;
      inp.placeholder = placeholder;
      inp.addEventListener("change", () => onCommit(inp.value.trim()));
      return h("div", { className: "bt2-mini-field" }, [h("span", { text: label }), inp]);
    };
    const areaField = (label, val, placeholder, onCommit) => {
      const ta = h("textarea", { className: "bt2-textarea full" });
      ta.rows = 2;
      ta.value = val;
      ta.placeholder = placeholder;
      ta.addEventListener("change", () => onCommit(ta.value.trim()));
      return h("div", { className: "bt2-mini-field" }, [h("span", { text: label }), ta]);
    };
    const timeInput = h("input", { className: "bt2-input" });
    timeInput.value = state.time;
    timeInput.placeholder = "HH:MM";
    timeInput.style.width = "78px";
    timeInput.style.textAlign = "center";
    timeInput.addEventListener("change", () => onSaveState({ ...state, time: timeInput.value.trim() }));
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Identity & Clock" }),
        textField("Name", c.name, "Character name", (name) => updateChar({ name })),
        h("div", { className: "bt2-grid-2" }, [
          textField("Species", c.species, "Human, Dragon...", (species) => updateChar({ species })),
          textField("Age", c.age, "e.g. 24", (age) => updateChar({ age }))
        ]),
        h("div", { className: "bt2-grid-2" }, [
          textField("Gender", c.gender, "e.g. Female", (gender) => updateChar({ gender })),
          textField("Pronouns", c.pronouns, "e.g. she/her", (pronouns) => updateChar({ pronouns }))
        ]),
        h("div", { className: "bt2-row" }, [
          h("span", { className: "bt2-row-label", text: "\u{1F552} Story Time (HH:MM)" }),
          timeInput
        ])
      ])
    );
    const swatchRow = h("div", { className: "bt2-skin-grid" });
    for (const [key, info] of Object.entries(SKIN_TONE_PRESETS)) {
      const sw = h("button", {
        className: `bt2-swatch${c.skinTone === key ? " active" : ""}`,
        title: info.label
      });
      sw.type = "button";
      sw.style.background = info.swatch;
      sw.addEventListener("click", () => updateChar({ skinTone: key }));
      swatchRow.append(sw);
    }
    const customPicker = h("input");
    customPicker.type = "color";
    customPicker.value = c.skinCustomHex || "#f0bc9e";
    customPicker.title = "Custom skin tone color";
    customPicker.style.width = "28px";
    customPicker.style.height = "28px";
    customPicker.style.border = "none";
    customPicker.style.background = "transparent";
    customPicker.style.cursor = "pointer";
    customPicker.addEventListener(
      "change",
      () => updateChar({ skinTone: "custom", skinCustomHex: customPicker.value })
    );
    swatchRow.append(customPicker);
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Skin Tone (updates Belly GFX) & Appearance" }),
        swatchRow,
        h("div", { className: "bt2-grid-2" }, [
          textField("Hair", c.hair, "e.g. long auburn", (hair) => updateChar({ hair })),
          textField("Eyes", c.eyes, "e.g. amber", (eyes) => updateChar({ eyes }))
        ]),
        textField("Build", c.build, "e.g. athletic, curvy", (build) => updateChar({ build })),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Midriff / Flat Belly Build (3D Model)" }),
          segmentedControl(
            [
              { value: "auto", label: "Auto" },
              { value: "petite", label: "Petite" },
              { value: "average", label: "Avg" },
              { value: "athletic", label: "Athletic" },
              { value: "muscular", label: "Muscular" },
              { value: "soft", label: "Soft" },
              { value: "fat", label: "Fat" }
            ],
            c.bellyBuild ?? "auto",
            (bellyBuild) => updateChar({ bellyBuild })
          )
        ]),
        areaField("Features", c.features, "Markings, tail, ears, scars...", (features) => updateChar({ features }))
      ])
    );
    const worn = Array.isArray(c.wornGear) ? c.wornGear : [];
    const sortedWorn = sortGearItems(worn, charGearSort);
    const addWornItems = (entries, replace = false) => {
      let nextId = state.nextItemId;
      const created = entries.map((e) => ({
        id: `wg${nextId++}`,
        name: e.name.trim(),
        zone: normalizeGearZone(e.zone),
        material: e.material,
        integrity: 100,
        volume: e.volume ?? 0.25
      }));
      onSaveState({
        ...state,
        nextItemId: nextId,
        character: { ...state.character, wornGear: replace ? created : [...worn, ...created] }
      });
    };
    const gearEditHeadBtns = h("div", { className: "bt2-item-meta" });
    if (worn.length > 0) {
      const stripOuter = h("button", { className: "bt2-btn", text: "Strip Outer" });
      stripOuter.title = "Remove outer clothes (keep underwear, socks, accessories, internal)";
      stripOuter.addEventListener("click", () => {
        const keep = /* @__PURE__ */ new Set(["underwear_top", "underwear_bottom", "socks", "accessory", "internal", "neck"]);
        updateChar({ wornGear: worn.filter((g) => keep.has(normalizeGearZone(g.zone))) });
      });
      const stripBtn = h("button", { className: "bt2-btn danger", text: "Strip All" });
      stripBtn.addEventListener("click", () => updateChar({ wornGear: [] }));
      gearEditHeadBtns.append(stripOuter, stripBtn);
    }
    const toggleAddGear = h("button", {
      className: charGearAddOpen ? "bt2-btn primary" : "bt2-btn",
      text: charGearAddOpen ? "Close" : "+ Equip"
    });
    toggleAddGear.addEventListener("click", () => {
      charGearAddOpen = !charGearAddOpen;
      onRerender();
    });
    gearEditHeadBtns.append(toggleAddGear);
    const gearEditCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-head" }, [
        h("div", { className: "bt2-card-title", text: `\u{1F455} Clothing & Gear (${worn.length})` }),
        gearEditHeadBtns
      ]),
      h("div", {
        className: "bt2-empty",
        text: "13 body slots \u2014 auto-transfers to prey gear if swallowed."
      })
    ]);
    const bundleRow = h("div", { className: "bt2-feel-tags" });
    const bundles = [
      {
        label: "\u{1F3BD} Casual Outfit",
        items: [
          { name: "Hoodie", zone: "outerwear", material: "cloth", volume: 0.45 },
          { name: "T-Shirt", zone: "top", material: "cloth", volume: 0.25 },
          { name: "Bra", zone: "underwear_top", material: "cloth", volume: 0.1 },
          { name: "Jeans", zone: "bottoms", material: "cloth", volume: 0.5 },
          { name: "Panties", zone: "underwear_bottom", material: "cloth", volume: 0.08 },
          { name: "Socks", zone: "socks", material: "cloth", volume: 0.08 },
          { name: "Sneakers", zone: "shoes", material: "leather", volume: 0.45 }
        ]
      },
      {
        label: "\u{1F459} Underwear Only",
        items: [
          { name: "Bra", zone: "underwear_top", material: "cloth", volume: 0.1 },
          { name: "Panties", zone: "underwear_bottom", material: "cloth", volume: 0.08 },
          { name: "Thigh-High Stockings", zone: "socks", material: "cloth", volume: 0.1 }
        ]
      },
      {
        label: "\u2694\uFE0F Adventurer",
        items: [
          { name: "Travel Cloak", zone: "back", material: "cloth", volume: 0.5 },
          { name: "Leather Vest", zone: "outerwear", material: "leather", volume: 0.7 },
          { name: "Tunic", zone: "top", material: "cloth", volume: 0.3 },
          { name: "Leather Gloves", zone: "hands", material: "leather", volume: 0.2 },
          { name: "Trousers", zone: "bottoms", material: "cloth", volume: 0.45 },
          { name: "Wool Socks", zone: "socks", material: "cloth", volume: 0.1 },
          { name: "Leather Boots", zone: "shoes", material: "leather", volume: 0.6 }
        ]
      }
    ];
    for (const b of bundles) {
      const btn = h("button", { className: "bt2-btn", text: b.label });
      btn.type = "button";
      btn.addEventListener("click", () => addWornItems(b.items, true));
      bundleRow.append(btn);
    }
    gearEditCard.append(bundleRow);
    const quickRow = h("div", { className: "bt2-feel-tags" });
    const quickPresets = [
      { label: "+ Collar", name: "Collar", zone: "neck", material: "leather", vol: 0.1 },
      { label: "+ Backpack", name: "Backpack", zone: "back", material: "cloth", vol: 0.6 },
      { label: "+ Jacket", name: "Jacket", zone: "outerwear", material: "leather", vol: 0.6 },
      { label: "+ Shirt", name: "Shirt", zone: "top", material: "cloth", vol: 0.3 },
      { label: "+ Bra", name: "Bra", zone: "underwear_top", material: "cloth", vol: 0.1 },
      { label: "+ Gloves", name: "Gloves", zone: "hands", material: "leather", vol: 0.15 },
      { label: "+ Pants", name: "Pants", zone: "bottoms", material: "cloth", vol: 0.4 },
      { label: "+ Panties", name: "Panties", zone: "underwear_bottom", material: "cloth", vol: 0.08 },
      { label: "+ Socks", name: "Socks", zone: "socks", material: "cloth", vol: 0.08 },
      { label: "+ Boots", name: "Boots", zone: "shoes", material: "leather", vol: 0.5 },
      { label: "+ Plug", name: "Plug", zone: "internal", material: "silicone", vol: 0.15 }
    ];
    for (const qp of quickPresets) {
      const chip = h("button", { className: "bt2-btn", text: qp.label });
      chip.type = "button";
      chip.addEventListener(
        "click",
        () => addWornItems([{ name: qp.name, zone: qp.zone, material: qp.material, volume: qp.vol }])
      );
      quickRow.append(chip);
    }
    gearEditCard.append(quickRow);
    if (charGearAddOpen) {
      const gName = h("input", { className: "bt2-input full" });
      gName.placeholder = "Item name (e.g. Cape, Stockings, Choker, Plug)";
      const gZone = h("select", { className: "bt2-select full" });
      for (const z of CANONICAL_GEAR_ZONES) {
        const meta = GEAR_ZONE_META[z];
        const opt = h("option", { text: `${meta.icon} ${meta.label}` });
        opt.value = z;
        gZone.append(opt);
      }
      gZone.value = "top";
      const gMat = h("select", { className: "bt2-select full" });
      for (const m of GEAR_MATERIALS) {
        const opt = h("option", { text: m });
        opt.value = m;
        gMat.append(opt);
      }
      const gAddBtn = h("button", { className: "bt2-btn primary full", text: "Equip Item" });
      gAddBtn.addEventListener("click", () => {
        if (!gName.value.trim()) return;
        charGearAddOpen = false;
        addWornItems([{ name: gName.value.trim(), zone: gZone.value, material: gMat.value, volume: 0.25 }]);
      });
      gearEditCard.append(
        h("div", { className: "bt2-gear-card" }, [
          gName,
          h("div", { className: "bt2-grid-2" }, [gZone, gMat]),
          gAddBtn
        ])
      );
    }
    if (worn.length > 1) {
      gearEditCard.append(
        segmentedControl(
          [
            { value: "body", label: "Sort: Body" },
            { value: "material", label: "Material" },
            { value: "name", label: "A\u2013Z" }
          ],
          charGearSort,
          (m) => {
            charGearSort = m;
            onRerender();
          }
        )
      );
    }
    if (sortedWorn.length === 0) {
      gearEditCard.append(h("div", { className: "bt2-empty", text: "No clothing slots equipped." }));
    } else {
      for (const g of sortedWorn) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)];
        const rmBtn = h("button", { className: "bt2-btn icon danger", text: "\xD7", title: "Remove item" });
        rmBtn.addEventListener("click", () => {
          updateChar({ wornGear: worn.filter((x) => x.id !== g.id) });
        });
        gearEditCard.append(
          h("div", { className: "bt2-gear-card" }, [
            h("div", { className: "bt2-gear-head" }, [
              h("span", { text: `${meta.icon} ${g.name}` }),
              h("div", { className: "bt2-item-meta" }, [
                h("span", { className: "bt2-gear-tag", text: `${g.material} \xB7 ${meta.label}` }),
                rmBtn
              ])
            ])
          ])
        );
      }
    }
    wrap.append(gearEditCard);
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Measurements & Growth Profile" }),
        h("div", { className: "bt2-grid-2" }, [
          statTileInput("Height (cm)", c.heightCm, 1, (heightCm) => updateChar({ heightCm })),
          statTileInput("Weight (kg)", c.weightKg, 0.5, (weightKg) => updateChar({ weightKg: Math.max(1, weightKg) })),
          statTileInput("Hips (cm)", c.hipSize, 0.5, (hipSize) => updateChar({ hipSize })),
          statTileInput(
            `Bust (${formatEuCup(c.breastSize, c.bustShape).cup})`,
            c.breastSize,
            0.25,
            (breastSize) => updateChar({ breastSize: Math.max(0, breastSize) })
          )
        ]),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Bust Shape / Sag" }),
          segmentedControl(
            [
              { value: "auto", label: "Auto" },
              { value: "perky", label: "Perky" },
              { value: "natural", label: "Natural" },
              { value: "heavy", label: "Heavy" },
              { value: "pendulous", label: "Pendulous" }
            ],
            c.bustShape ?? "auto",
            (bustShape) => updateChar({ bustShape })
          )
        ]),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Growth Profile" }),
          segmentedControl(
            [
              { value: "balanced", label: "Balanced" },
              { value: "pear", label: "Pear" },
              { value: "bust", label: "Bust" },
              { value: "all-around", label: "All" }
            ],
            c.growthProfile ?? "balanced",
            (growthProfile) => updateChar({ growthProfile })
          )
        ]),
        numberRow(
          "Stomach ratio (\xD7 weight)",
          state.capacityRatio,
          0.1,
          (v) => onSaveState({ ...state, capacityRatio: Math.max(0.1, v) })
        ),
        numberRow(
          "Metabolism speed (\xD7)",
          c.metabolismMult ?? 1,
          0.1,
          (v) => updateChar({ metabolismMult: Math.max(0.25, Math.min(4, v)) })
        )
      ])
    );
    const penisCard = h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Penis & Balls (Optional)" }),
      switchRow(
        "Has penis (grows subtly with digestion)",
        Boolean(c.hasPenis),
        (hasPenis) => updateChar({ hasPenis })
      )
    ]);
    if (c.hasPenis) {
      const kindSel = h("select", { className: "bt2-select full" });
      const kinds = [
        { value: "human", label: "Human" },
        { value: "canine", label: "Canine (knotted)" },
        { value: "equine", label: "Equine (flared)" },
        { value: "feline", label: "Feline (barbed)" },
        { value: "draconic", label: "Draconic (ridged)" },
        { value: "demonic", label: "Demonic" },
        { value: "tentacle", label: "Tentacle / Slime" }
      ];
      for (const k of kinds) {
        const opt = h("option", { text: k.label });
        opt.value = k.value;
        if ((c.penisType ?? "human") === k.value) opt.selected = true;
        kindSel.append(opt);
      }
      kindSel.addEventListener("change", () => updateChar({ penisType: kindSel.value }));
      penisCard.append(
        h("div", { className: "bt2-mini-field" }, [h("span", { text: "Kind / Species" }), kindSel]),
        h("div", { className: "bt2-grid-2" }, [
          statTileInput(
            "Length (cm)",
            c.penisLengthCm ?? 15,
            0.5,
            (penisLengthCm) => updateChar({ penisLengthCm: Math.max(1, penisLengthCm) })
          ),
          statTileInput(
            "Girth (cm)",
            c.penisGirthCm ?? 12,
            0.5,
            (penisGirthCm) => updateChar({ penisGirthCm: Math.max(1, penisGirthCm) })
          )
        ]),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "State" }),
          segmentedControl(
            [
              { value: "soft", label: "Soft" },
              { value: "half-hard", label: "Half" },
              { value: "hard", label: "Hard" },
              { value: "engorged", label: "Engorged" }
            ],
            c.penisState ?? "soft",
            (penisState) => updateChar({ penisState })
          )
        ]),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Type" }),
          segmentedControl(
            [
              { value: "uncut", label: "Uncut" },
              { value: "cut", label: "Cut" }
            ],
            c.penisCut ?? "uncut",
            (penisCut) => updateChar({ penisCut })
          )
        ]),
        statTileInput(
          `Balls (${formatBallsSize(c.ballsSize ?? 2)})`,
          c.ballsSize ?? 2,
          0.5,
          (ballsSize) => updateChar({ ballsSize: Math.max(1, ballsSize) })
        )
      );
    }
    wrap.append(penisCard);
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Body Archetype & Stomachs" }),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Body Type" }),
          segmentedControl(
            [
              { value: "humanoid", label: "Human" },
              { value: "feral", label: "Feral" },
              { value: "serpentine", label: "Snake" },
              { value: "plant", label: "Plant" },
              { value: "slime", label: "Slime" }
            ],
            c.bodyType ?? "humanoid",
            (bodyType) => {
              const autoSkin = bodyType === "plant" ? "leaf" : bodyType === "slime" ? "slime" : bodyType === "feral" ? "tawny" : c.skinTone;
              updateChar({ bodyType, skinTone: autoSkin });
            }
          )
        ]),
        h("div", { className: "bt2-mini-field" }, [
          h("span", { text: "Stomach Chambers (e.g. Centaur = 2)" }),
          segmentedControl(
            [
              { value: "1", label: "1 Stomach" },
              { value: "2", label: "2 Stomachs (Dual)" }
            ],
            String(c.stomachCount ?? 1),
            (val) => updateChar({ stomachCount: val === "2" ? 2 : 1 })
          )
        ])
      ])
    );
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Venting Attitude (Burps & Farts)" }),
        segmentedControl(
          [
            { value: "prim", label: "Prim" },
            { value: "neutral", label: "Neutral" },
            { value: "shameless", label: "Shameless" }
          ],
          c.ventAttitude ?? "neutral",
          (ventAttitude) => updateChar({ ventAttitude })
        )
      ])
    );
    if (settings.unbirthEngine || settings.cockVoreEngine) {
      const orgCard = h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Extra Organ Capacities (L)" })
      ]);
      if (settings.unbirthEngine) {
        orgCard.append(
          numberRow(
            "Womb capacity (L)",
            state.wombCapacity,
            1,
            (v) => onSaveState({ ...state, wombCapacity: Math.max(1, v) })
          )
        );
      }
      if (settings.cockVoreEngine) {
        orgCard.append(
          numberRow(
            "Balls capacity (L)",
            state.ballsCapacity,
            1,
            (v) => onSaveState({ ...state, ballsCapacity: Math.max(1, v) })
          )
        );
      }
      wrap.append(orgCard);
    }
    if (isNpc && activeActor) {
      const delBtn = h("button", { className: "bt2-btn danger full", text: `Delete NPC "${c.name || activeActor.id}"` });
      delBtn.addEventListener("click", () => {
        if (!confirm(`Delete NPC "${c.name || activeActor.id}"?`)) return;
        isEditingChar = false;
        onSaveState(removeNpcActor(state, activeActor.id));
      });
      wrap.append(delBtn);
    }
  }
  const presets = loadCharacterPresets();
  const savePresetBtn = h("button", { className: "bt2-btn primary", text: "\u{1F4BE} Save Current" });
  savePresetBtn.addEventListener("click", () => {
    const label = prompt("Preset name:", state.character.name || "My Character");
    if (label === null) return;
    const nextList = [...loadCharacterPresets(), createPresetFromState(state, label)];
    saveCharacterPresets(nextList);
    onRerender();
  });
  const presetCard = h("div", { className: "bt2-card" }, [
    h("div", { className: "bt2-card-head" }, [
      h("div", { className: "bt2-card-title", text: `\u2B50 Character Presets (${presets.length})` }),
      savePresetBtn
    ])
  ]);
  if (presets.length === 0) {
    presetCard.append(h("div", { className: "bt2-empty", text: "Save your OC once to load into any new chat." }));
  } else {
    const list = h("div", { className: "bt2-gear-list" });
    for (const p of presets) {
      const loadBtn = h("button", { className: "bt2-btn", text: "Load" });
      loadBtn.addEventListener("click", () => {
        onSaveState(applyPresetToState(state, p));
      });
      const delBtn = h("button", { className: "bt2-btn icon danger", text: "\xD7", title: "Delete preset" });
      delBtn.addEventListener("click", () => {
        saveCharacterPresets(loadCharacterPresets().filter((x) => x.id !== p.id));
        onRerender();
      });
      list.append(
        h("div", { className: "bt2-row" }, [
          h("span", { className: "bt2-row-label", text: `${p.label} (${p.character.weightKg}kg)` }),
          h("div", { className: "bt2-item-meta" }, [loadBtn, delBtn])
        ])
      );
    }
    presetCard.append(list);
  }
  wrap.append(presetCard);
  if (state.recentEvents.length > 0) {
    const list = h("div", { className: "bt2-event-list" });
    for (const evt of state.recentEvents.slice(-6).reverse()) {
      list.append(h("div", { className: "bt2-event-chip", text: evt }));
    }
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Recent Events" }),
        list
      ])
    );
  }
  return wrap;
}

// src/ui/tabs/contents-tab.ts
var TYPE_ICON = {
  Food: "\u{1F356}",
  Drink: "\u{1F964}",
  Prey: "\u{1F43E}",
  Object: "\u{1F392}",
  Fluid: "\u{1F4A7}"
};
var GEAR_MATERIALS2 = ["cloth", "leather", "metal", "plastic", "silicone", "magic"];
var addFormOpen = false;
var selectedOrgan = "stomach";
var contentsMode = "live";
var preyGearSort = "body";
var expandedItems = /* @__PURE__ */ new Set();
var editingItems = /* @__PURE__ */ new Set();
var gearAddOpen = /* @__PURE__ */ new Set();
var FATE_LABEL = {
  stomach: "Pooling in Stomach",
  intestines: "Absorbing in Intestines",
  colon: "In Colon",
  expelled: "Expelled / Part of You"
};
function queuePreyAction(state, item, kind, label, onSaveState) {
  const id = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  onSaveState({
    ...state,
    pendingActions: [
      ...state.pendingActions,
      { id, actor: item.id, actorName: item.name, kind, label }
    ]
  });
}
function renderPreyDetails(item, state, settings, onSaveState, onRerender) {
  const isEditing = editingItems.has(item.id);
  const updateItem = (patch) => {
    onSaveState({
      ...state,
      items: state.items.map((i) => i.id === item.id ? { ...i, ...patch } : i)
    });
  };
  const box = h("div", { className: "bt2-prey-details" });
  const editBtn = h("button", {
    className: isEditing ? "bt2-btn primary" : "bt2-btn",
    text: isEditing ? "\u2713 Done" : "\u270F\uFE0F Edit"
  });
  editBtn.addEventListener("click", () => {
    if (isEditing) {
      editingItems.delete(item.id);
      gearAddOpen.delete(item.id);
    } else {
      editingItems.add(item.id);
    }
    onRerender();
  });
  box.append(
    h("div", { className: "bt2-row" }, [
      h("span", { className: "bt2-card-title", text: "Prey Status" }),
      editBtn
    ])
  );
  box.append(
    h("div", { className: "bt2-prey-top-row" }, [
      renderPreySilhouetteGfx(item),
      h("div", { className: "bt2-prey-zones-col" }, [
        h("div", { className: "bt2-grid-2" }, [
          progressBar("Head", `${item.zones.head}%`, item.zones.head, item.zones.head < 35 ? "crit" : "accent"),
          progressBar("Torso", `${item.zones.torso}%`, item.zones.torso, item.zones.torso < 30 ? "crit" : "accent"),
          progressBar("Arms", `${item.zones.arms ?? 100}%`, item.zones.arms ?? 100, "accent"),
          progressBar("Pelvis", `${item.zones.pelvis ?? 100}%`, item.zones.pelvis ?? 100, "accent"),
          progressBar("Legs", `${item.zones.legs}%`, item.zones.legs, "accent"),
          progressBar("Feet", `${item.zones.feet ?? 100}%`, item.zones.feet ?? 100, "accent")
        ])
      ])
    ])
  );
  const muffle = computeMuffleLabel(state, item);
  const etaHrs = computeItemEtaHours(state, item, settings);
  const vitalTags = h("div", { className: "bt2-feel-tags" }, [
    h("span", { className: "bt2-feel-tag", text: `\u26A1 Stamina ${Math.round(item.stamina)}%` }),
    h("span", { className: "bt2-feel-tag", text: `\u{1FAC1} Breath ${Math.round(item.breath)}%` }),
    h("span", {
      className: `bt2-feel-tag${(item.arousal ?? 0) >= 75 ? " crit" : ""}`,
      text: `\u{1F497} Arousal ${Math.round(item.arousal ?? 0)}%${item.orgasmCount > 0 ? ` (${item.orgasmCount}\xD7)` : ""}`
    }),
    h("span", {
      className: `bt2-feel-tag${item.headSubmerged ? " crit" : ""}`,
      text: `\u{1F30A} Sub ${item.submersion}% \xB7 Depth ${Math.round(item.depthPct ?? 50)}%${item.headSubmerged ? " (head under)" : ""}`
    }),
    ...item.pinnedBy ? [h("span", { className: "bt2-feel-tag crit", text: `\u2B07\uFE0F Pinned under ${item.pinnedBy}` })] : [],
    h("span", { className: "bt2-feel-tag", text: `\u{1F50A} ${muffle}` }),
    ...etaHrs !== null ? [h("span", { className: "bt2-feel-tag", text: `\u23F1\uFE0F ~${etaHrs}h left` })] : [],
    h("span", { className: "bt2-feel-tag", text: item.morale })
  ]);
  box.append(vitalTags);
  if (!isEditing) {
    const posTags = h("div", { className: "bt2-feel-tags" }, [
      h("span", { className: "bt2-feel-tag", text: item.willingness }),
      h("span", { className: "bt2-feel-tag", text: POSTURE_LABEL[item.posture ?? "curled"] ?? item.posture })
    ]);
    if (item.hold) {
      posTags.append(h("span", { className: "bt2-feel-tag", text: "\u23F8 HELD" }));
    }
    if (item.sleeping) {
      posTags.append(h("span", { className: "bt2-feel-tag", text: "\u{1F634} Asleep" }));
    }
    box.append(posTags);
    const bodyBits = [];
    if (item.heightCm) bodyBits.push(`${item.heightCm}cm`);
    bodyBits.push(`${item.initialVolume.toFixed(0)}kg`);
    if (typeof item.breastSize === "number") {
      const cup = formatEuCup(item.breastSize, item.bustShape ?? "auto");
      bodyBits.push(`Bust ${cup.cup}`);
    }
    if (typeof item.hipSize === "number") bodyBits.push(`Hips ${item.hipSize}cm`);
    if (item.hasPenis) {
      bodyBits.push(`\u{1F346} ${item.penisLengthCm ?? 15}cm \xB7 ${formatBallsSize(item.ballsSize ?? 2)}`);
    }
    if (bodyBits.length > 1) {
      box.append(
        h("div", { className: "bt2-feel-tags" }, [
          h("span", { className: "bt2-feel-tag", text: `\u{1F4D0} ${bodyBits.join(" \xB7 ")}` })
        ])
      );
    }
    const infoLines = [];
    if (item.build) {
      infoLines.push(
        h("div", { className: "bt2-info-line" }, [
          h("span", { className: "bt2-info-key", text: "Build" }),
          item.build
        ])
      );
    }
    if (item.pose) {
      infoLines.push(
        h("div", { className: "bt2-info-line" }, [
          h("span", { className: "bt2-info-key", text: "Pose" }),
          item.pose
        ])
      );
    }
    if (item.doing) {
      infoLines.push(
        h("div", { className: "bt2-info-line" }, [
          h("span", { className: "bt2-info-key", text: "Doing" }),
          item.doing
        ])
      );
    }
    if (item.appearance) {
      infoLines.push(
        h("div", { className: "bt2-info-line" }, [
          h("span", { className: "bt2-info-key", text: "Appearance" }),
          item.appearance
        ])
      );
    }
    if (infoLines.length > 0) {
      box.append(h("div", { className: "bt2-info-block" }, infoLines));
    }
    if (item.speech) {
      box.append(h("div", { className: "bt2-quote", text: `\u201C${item.speech}\u201D` }));
    }
    if (item.gear.length > 0) {
      const sortedGear = sortGearItems(item.gear, preyGearSort);
      const gearList = h("div", { className: "bt2-gear-list" });
      gearList.append(h("span", { className: "bt2-card-title", text: `\u{1F455} Clothing & Gear (${item.gear.length})` }));
      if (item.gear.length > 1) {
        gearList.append(
          segmentedControl(
            [
              { value: "body", label: "Body" },
              { value: "material", label: "Material" },
              { value: "health", label: "Health" },
              { value: "name", label: "A\u2013Z" }
            ],
            preyGearSort,
            (m) => {
              preyGearSort = m;
              onRerender();
            }
          )
        );
      }
      for (const g of sortedGear) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)];
        const cond = gearConditionLabel(g);
        gearList.append(
          h("div", { className: "bt2-gear-card" }, [
            h("div", { className: "bt2-gear-head" }, [
              h("span", { text: `${meta.icon} ${g.name}` }),
              h("span", { className: "bt2-gear-tag", text: `${g.material} \xB7 ${meta.label}` })
            ]),
            progressBar(
              cond,
              `${g.integrity}%`,
              g.integrity,
              g.integrity <= 25 ? "crit" : g.integrity <= 55 ? "warn" : "safe"
            )
          ])
        );
      }
      box.append(gearList);
    }
  } else {
    const makeSelect = (label, opts, current, onChange) => {
      const sel = h("select", { className: "bt2-select full" });
      for (const o of opts) {
        const opt = h("option", { text: o });
        opt.value = o;
        if (o === current) opt.selected = true;
        sel.append(opt);
      }
      sel.addEventListener("change", () => onChange(sel.value));
      return h("div", { className: "bt2-mini-field" }, [h("span", { text: label }), sel]);
    };
    box.append(
      h("div", { className: "bt2-grid-2" }, [
        makeSelect(
          "Willingness",
          ["eager", "willing", "reluctant", "fighting"],
          item.willingness,
          (v) => updateItem({ willingness: v })
        ),
        makeSelect(
          "Posture",
          ["curled", "inverted", "folded", "crouched", "sprawled", "upright"],
          item.posture ?? "curled",
          (v) => updateItem({ posture: v, entry: v === "inverted" ? "head-first" : "feet-first" })
        )
      ]),
      switchRow("Hold (pause breakdown & air drain)", item.hold, (hold) => updateItem({ hold })),
      switchRow(
        "\u{1F634} Asleep (pred actions can wake them)",
        Boolean(item.sleeping),
        (sleeping) => updateItem({ sleeping })
      )
    );
    const shortField = (label, val, placeholder, onCommit) => {
      const inp = h("input", { className: "bt2-input full" });
      inp.value = val ?? "";
      inp.placeholder = placeholder;
      inp.addEventListener("change", () => onCommit(inp.value.trim()));
      return h("div", { className: "bt2-mini-field" }, [h("span", { text: label }), inp]);
    };
    const areaField = (label, val, placeholder, onCommit) => {
      const ta = h("textarea", { className: "bt2-textarea full" });
      ta.rows = 2;
      ta.value = val ?? "";
      ta.placeholder = placeholder;
      ta.addEventListener("change", () => onCommit(ta.value.trim()));
      return h("div", { className: "bt2-mini-field" }, [h("span", { text: label }), ta]);
    };
    box.append(
      h("div", { className: "bt2-grid-2" }, [
        shortField("Build / Size", item.build, "e.g. 170cm slim", (v) => updateItem({ build: v || void 0 })),
        shortField("Pose", item.pose, "e.g. curled up", (v) => updateItem({ pose: v || void 0 }))
      ]),
      areaField("Doing", item.doing, "What are they currently doing?", (v) => updateItem({ doing: v || void 0 })),
      areaField(
        "Speech / Thought",
        item.speech,
        "Muffled line or thought...",
        (v) => updateItem({ speech: v || void 0 })
      ),
      areaField(
        "Appearance (physical traits only)",
        item.appearance,
        "Hair, eyes, markings, fur/skin...",
        (v) => updateItem({ appearance: v || void 0 })
      )
    );
    const skinOpts = Object.keys(SKIN_TONE_PRESETS);
    const curCup = formatEuCup(item.breastSize ?? 0, item.bustShape ?? "auto");
    const propBox = h("div", { className: "bt2-gear-list" }, [
      h("span", { className: "bt2-card-title", text: "\u{1F4D0} Body Proportions (3D Mannequin)" }),
      h("div", { className: "bt2-grid-2" }, [
        statTileInput("Height (cm)", item.heightCm ?? 165, 1, (v) => updateItem({ heightCm: Math.max(20, v) })),
        statTileInput("Hips (cm)", item.hipSize ?? 92, 1, (v) => updateItem({ hipSize: Math.max(30, v) })),
        statTileInput(
          `Bust (${curCup.cup})`,
          item.breastSize ?? 0,
          0.5,
          (v) => updateItem({ breastSize: Math.max(0, v) })
        ),
        makeSelect(
          "Skin Tone",
          skinOpts,
          item.skinTone && item.skinTone !== "custom" ? item.skinTone : "light",
          (skinTone) => updateItem({ skinTone })
        )
      ]),
      h("div", { className: "bt2-mini-field" }, [
        h("span", { text: "Bust Shape" }),
        segmentedControl(
          [
            { value: "auto", label: "Auto" },
            { value: "perky", label: "Perky" },
            { value: "natural", label: "Natural" },
            { value: "heavy", label: "Heavy" },
            { value: "pendulous", label: "Pendulous" }
          ],
          item.bustShape ?? "auto",
          (bustShape) => updateItem({ bustShape })
        )
      ]),
      switchRow(
        "Has Penis & Balls",
        Boolean(item.hasPenis),
        (hasPenis) => updateItem({
          hasPenis,
          penisLengthCm: item.penisLengthCm ?? 15,
          ballsSize: item.ballsSize ?? 2
        })
      )
    ]);
    if (item.hasPenis) {
      propBox.append(
        h("div", { className: "bt2-grid-2" }, [
          statTileInput(
            "Length (cm)",
            item.penisLengthCm ?? 15,
            1,
            (v) => updateItem({ penisLengthCm: Math.max(1, v) })
          ),
          statTileInput(
            `Balls (${formatBallsSize(item.ballsSize ?? 2)})`,
            item.ballsSize ?? 2,
            1,
            (v) => updateItem({ ballsSize: Math.max(1, v) })
          )
        ])
      );
    }
    box.append(propBox);
    const gearSection = h("div", { className: "bt2-gear-list" });
    const toggleGearBtn = h("button", {
      className: "bt2-btn",
      text: gearAddOpen.has(item.id) ? "Close" : "+ Add Gear"
    });
    toggleGearBtn.addEventListener("click", () => {
      if (gearAddOpen.has(item.id)) gearAddOpen.delete(item.id);
      else gearAddOpen.add(item.id);
      onRerender();
    });
    gearSection.append(
      h("div", { className: "bt2-row" }, [
        h("span", { className: "bt2-card-title", text: `\u{1F455} Clothing & Gear (${item.gear.length})` }),
        toggleGearBtn
      ])
    );
    if (gearAddOpen.has(item.id)) {
      const gName = h("input", { className: "bt2-input full" });
      gName.placeholder = "Item name (e.g. Shirt, Ring, Toy)";
      const gMat = h("select", { className: "bt2-select full" });
      for (const m of GEAR_MATERIALS2) {
        const opt = h("option", { text: m });
        opt.value = m;
        gMat.append(opt);
      }
      const gZone = h("select", { className: "bt2-select full" });
      for (const z of CANONICAL_GEAR_ZONES) {
        const meta = GEAR_ZONE_META[z];
        const opt = h("option", { text: `${meta.icon} ${meta.label}` });
        opt.value = z;
        gZone.append(opt);
      }
      gZone.value = "top";
      const gAddBtn = h("button", { className: "bt2-btn primary full", text: "Add Gear Item" });
      gAddBtn.addEventListener("click", () => {
        const name = gName.value.trim();
        if (!name) return;
        gearAddOpen.delete(item.id);
        onSaveState({
          ...state,
          nextItemId: state.nextItemId + 1,
          items: state.items.map(
            (i) => i.id === item.id ? {
              ...i,
              gear: [
                ...i.gear,
                {
                  id: `g${state.nextItemId}`,
                  name,
                  material: gMat.value,
                  zone: gZone.value,
                  integrity: 100,
                  volume: 0.25
                }
              ]
            } : i
          )
        });
      });
      gearSection.append(
        h("div", { className: "bt2-gear-card" }, [
          gName,
          h("div", { className: "bt2-grid-2" }, [gMat, gZone]),
          gAddBtn
        ])
      );
    }
    if (item.gear.length > 1) {
      gearSection.append(
        segmentedControl(
          [
            { value: "body", label: "Body" },
            { value: "material", label: "Material" },
            { value: "health", label: "Health" },
            { value: "name", label: "A\u2013Z" }
          ],
          preyGearSort,
          (m) => {
            preyGearSort = m;
            onRerender();
          }
        )
      );
    }
    if (item.gear.length === 0) {
      gearSection.append(h("div", { className: "bt2-empty", text: "No clothing or gear tracked." }));
    } else {
      for (const g of sortGearItems(item.gear, preyGearSort)) {
        const meta = GEAR_ZONE_META[normalizeGearZone(g.zone)];
        const rmGear = h("button", { className: "bt2-btn icon danger", text: "\xD7", title: "Remove gear" });
        rmGear.addEventListener("click", () => {
          updateItem({ gear: item.gear.filter((x) => x.id !== g.id) });
        });
        const cond = gearConditionLabel(g);
        gearSection.append(
          h("div", { className: "bt2-gear-card" }, [
            h("div", { className: "bt2-gear-head" }, [
              h("span", { text: `${meta.icon} ${g.name}` }),
              h("div", { className: "bt2-item-meta" }, [
                h("span", { className: "bt2-gear-tag", text: `${g.material} \xB7 ${meta.label}` }),
                rmGear
              ])
            ]),
            progressBar(
              cond,
              `${g.integrity}%`,
              g.integrity,
              g.integrity <= 25 ? "crit" : g.integrity <= 55 ? "warn" : "safe"
            )
          ])
        );
      }
    }
    box.append(gearSection);
  }
  if (item.lifeState !== "dead") {
    const actGrid = h("div", { className: "bt2-action-grid" });
    const preyActs = [
      { kind: "thrash", label: "\u{1F4A2} Thrash" },
      { kind: "pushUp", label: "\u2B06\uFE0F Push Up" },
      { kind: "flip", label: "\u{1F504} Flip" },
      { kind: "pressOut", label: "\u{1F590}\uFE0F Press Out" },
      { kind: "massage", label: "\u{1F486} Massage" },
      { kind: "tease", label: "\u{1F493} Tease" },
      { kind: "masturbate", label: "\u{1F4A6} Masturbate" },
      { kind: "gaspAir", label: "\u{1FAC1} Gasp Air" },
      { kind: "settle", label: "\u{1F60C} Settle In" }
    ];
    for (const act of preyActs) {
      const btn = h("button", { className: "bt2-btn", text: act.label });
      btn.addEventListener("click", () => queuePreyAction(state, item, act.kind, act.label, onSaveState));
      actGrid.append(btn);
    }
    box.append(actGrid);
  }
  return box;
}
function renderContentsTab(state, settings, onSaveState, onRerender) {
  const wrap = h("div", { className: "bt2-body" });
  wrap.append(
    segmentedControl(
      [
        { value: "live", label: `\u{1FAC3} Live (${state.items.length})` },
        { value: "digested", label: `\u{1F4DC} Digested (${state.digestedLog.length})` }
      ],
      contentsMode,
      (next) => {
        contentsMode = next;
        onRerender();
      }
    )
  );
  if (contentsMode === "digested") {
    const log = state.digestedLog ?? [];
    const totalGrowth = log.reduce((acc, e) => acc + (e.growthKg || 0), 0);
    const totalOrgasms = log.reduce((acc, e) => acc + (e.orgasmCount || 0), 0);
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "\u{1F4DC} Digested Prey Ledger" }),
        h("div", { className: "bt2-grid-2" }, [
          h("div", { className: "bt2-stat-tile" }, [
            h("div", { className: "bt2-stat-label", text: "Prey Digested" }),
            h("div", { className: "bt2-stat-value", text: `${log.length}` })
          ]),
          h("div", { className: "bt2-stat-tile" }, [
            h("div", { className: "bt2-stat-label", text: "Est. Mass Gained" }),
            h("div", { className: "bt2-stat-value", text: `+${totalGrowth.toFixed(2)} kg` })
          ])
        ]),
        ...totalOrgasms > 0 ? [h("div", { className: "bt2-empty", text: `Total prey orgasms recorded: ${totalOrgasms}` })] : []
      ])
    );
    if (log.length === 0) {
      wrap.append(
        h("div", { className: "bt2-card" }, [
          h("div", { className: "bt2-empty", text: "No prey fully digested yet." })
        ])
      );
    } else {
      for (const entry of [...log].reverse()) {
        const rmEntryBtn = h("button", { className: "bt2-btn icon danger", text: "\xD7", title: "Remove entry" });
        rmEntryBtn.addEventListener("click", () => {
          onSaveState({
            ...state,
            digestedLog: state.digestedLog.filter((d) => d.id !== entry.id)
          });
        });
        const timeTrail = entry.expiredTime ? `${entry.swallowedTime} \u2192 \u2620\uFE0F ${entry.expiredTime} \u2192 \u{1F4A7} ${entry.liquefiedTime}` : `${entry.swallowedTime} \u2192 \u{1F4A7} ${entry.liquefiedTime}`;
        const card = h("div", { className: "bt2-card" }, [
          h("div", { className: "bt2-card-head" }, [
            h("span", { className: "bt2-item-name", text: `\u{1F43E} ${entry.name}` }),
            h("div", { className: "bt2-item-meta" }, [
              h("span", { className: "bt2-count-badge", text: `${entry.initialVolume.toFixed(1)}L` }),
              rmEntryBtn
            ])
          ]),
          h("div", { className: "bt2-feel-tags" }, [
            h("span", { className: "bt2-feel-tag", text: FATE_LABEL[entry.fate] ?? entry.fate }),
            h("span", { className: "bt2-feel-tag", text: `${entry.willingness} \xB7 ${entry.entry}` }),
            h("span", { className: "bt2-feel-tag", text: `+${entry.growthKg.toFixed(2)} kg` }),
            h("span", { className: "bt2-feel-tag", text: `\u{1F497} ${entry.orgasmCount} orgasm${entry.orgasmCount === 1 ? "" : "s"}` })
          ]),
          h("div", { className: "bt2-empty", text: `\u{1F552} ${timeTrail}` })
        ]);
        if (entry.lastWords) {
          card.append(h("div", { className: "bt2-quote", text: `Last words: \u201C${entry.lastWords}\u201D` }));
        }
        wrap.append(card);
      }
    }
    return wrap;
  }
  const organOpts = [{ value: "stomach", label: "\u{1FAC3} Stomach" }];
  if (settings.unbirthEngine) organOpts.push({ value: "womb", label: "\u{1F338} Womb" });
  if (settings.cockVoreEngine) organOpts.push({ value: "balls", label: "\u{1FAE7} Balls" });
  if (!organOpts.some((o) => o.value === selectedOrgan)) selectedOrgan = "stomach";
  if (organOpts.length > 1) {
    wrap.append(
      segmentedControl(organOpts, selectedOrgan, (next) => {
        selectedOrgan = next;
        onRerender();
      })
    );
  }
  const items = state.items.filter((i) => i.organ === selectedOrgan);
  const toggleAddBtn = h("button", {
    className: addFormOpen ? "bt2-btn" : "bt2-btn primary",
    text: addFormOpen ? "Close" : "+ Add Item"
  });
  toggleAddBtn.addEventListener("click", () => {
    addFormOpen = !addFormOpen;
    onRerender();
  });
  wrap.append(
    h("div", { className: "bt2-row" }, [
      h("span", { className: "bt2-card-title", text: `${selectedOrgan} (${items.length})` }),
      toggleAddBtn
    ])
  );
  if (addFormOpen) {
    const nameIn = h("input", { className: "bt2-input full" });
    nameIn.placeholder = "Name (e.g. Fox, Wine, Steak)";
    const volIn = h("input", { className: "bt2-input full" });
    volIn.type = "number";
    volIn.step = "0.5";
    volIn.value = "55";
    volIn.placeholder = "Volume / kg";
    const typeSel = h("select", { className: "bt2-select full" });
    for (const tp of ["Prey", "Food", "Drink", "Object"]) {
      const opt = h("option", { text: tp });
      opt.value = tp;
      typeSel.append(opt);
    }
    typeSel.addEventListener("change", () => {
      volIn.value = typeSel.value === "Prey" ? "55" : typeSel.value === "Drink" ? "0.5" : typeSel.value === "Object" ? "0.2" : "1";
    });
    const effSel = h("select", { className: "bt2-select full" });
    for (const ef of ["none", "alcohol", "water", "spicy", "soothing", "fatty", "sedative"]) {
      const opt = h("option", { text: ef === "none" ? "Effect: none" : ef });
      opt.value = ef;
      effSel.append(opt);
    }
    const matSel = h("select", { className: "bt2-select full" });
    for (const m of GEAR_MATERIALS2) {
      const opt = h("option", { text: `Material: ${m}` });
      opt.value = m;
      matSel.append(opt);
    }
    const entrySel = h("select", { className: "bt2-select full" });
    for (const en of ["head-first", "feet-first"]) {
      const opt = h("option", { text: en });
      opt.value = en;
      entrySel.append(opt);
    }
    const addBtn = h("button", { className: "bt2-btn primary full", text: `Add to ${selectedOrgan}` });
    addBtn.addEventListener("click", () => {
      const name = nameIn.value.trim();
      const rawVol = Number(volIn.value);
      if (!name) return;
      const tp = typeSel.value;
      const linkedNpc = tp === "Prey" ? state.actors.find(
        (a) => a.id !== state.activeActorId && a.character.name.toLowerCase() === name.toLowerCase()
      ) : void 0;
      const volume = Number.isFinite(rawVol) && rawVol > 0 ? rawVol : linkedNpc?.character.weightKg ?? 55;
      addFormOpen = false;
      const newId = `i${state.nextItemId}`;
      let nextId = state.nextItemId + 1;
      const inheritedGear = linkedNpc?.character.wornGear?.map((g) => ({ ...g, id: `g${nextId++}` })) ?? [];
      if (tp === "Prey") expandedItems.add(newId);
      onSaveState({
        ...state,
        nextItemId: nextId,
        actors: linkedNpc ? state.actors.map((a) => a.id === linkedNpc.id ? { ...a, inScene: false } : a) : state.actors,
        items: [
          ...state.items,
          {
            id: newId,
            organ: selectedOrgan,
            name,
            type: tp,
            initialVolume: volume,
            volume,
            remainsFraction: tp === "Prey" ? 0.08 : 0,
            progress: 0,
            effect: effSel.value,
            hold: false,
            willingness: "reluctant",
            entry: entrySel.value,
            posture: entrySel.value === "head-first" ? "inverted" : "crouched",
            depth: "middle",
            depthPct: 50,
            submersion: 20,
            headSubmerged: false,
            lifeState: tp === "Prey" ? "alert" : "dead",
            sleeping: false,
            stamina: 100,
            breath: 100,
            arousal: 0,
            orgasmCount: 0,
            swallowedTime: state.time,
            gear: inheritedGear,
            heightCm: linkedNpc?.character.heightCm,
            breastSize: linkedNpc?.character.breastSize,
            bustShape: linkedNpc?.character.bustShape,
            hipSize: linkedNpc?.character.hipSize,
            skinTone: linkedNpc?.character.skinTone,
            skinCustomHex: linkedNpc?.character.skinCustomHex,
            hasPenis: linkedNpc?.character.hasPenis,
            penisLengthCm: linkedNpc?.character.penisLengthCm,
            ballsSize: linkedNpc?.character.ballsSize,
            build: linkedNpc?.character.build || void 0,
            material: tp === "Object" ? matSel.value : void 0,
            zone: tp === "Object" ? "accessory" : void 0,
            zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
            morale: "Defiant",
            struggleRate: 0,
            addedAt: 0
          }
        ]
      });
    });
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-card-title", text: "Add Item" }),
        nameIn,
        h("div", { className: "bt2-grid-2" }, [
          h("div", { className: "bt2-mini-field" }, [h("span", { text: "Type" }), typeSel]),
          h("div", { className: "bt2-mini-field" }, [h("span", { text: "Weight / L" }), volIn])
        ]),
        h("div", { className: "bt2-grid-2" }, [
          h("div", { className: "bt2-mini-field" }, [h("span", { text: "Effect" }), effSel]),
          h("div", { className: "bt2-mini-field" }, [h("span", { text: "Entry / Material" }), entrySel])
        ]),
        matSel,
        addBtn
      ])
    );
  }
  if (selectedOrgan === "balls" && state.ballsFluidL > 0) {
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-telemetry-line", text: `Stored fluid: ${state.ballsFluidL.toFixed(1)}L` })
      ])
    );
  }
  if (items.length === 0) {
    wrap.append(
      h("div", { className: "bt2-card" }, [
        h("div", { className: "bt2-empty", text: `Nothing in ${selectedOrgan} right now.` })
      ])
    );
  } else {
    for (const item of items) {
      const isPrey = item.type === "Prey";
      const isOpen = expandedItems.has(item.id);
      const rmBtn = h("button", { className: "bt2-btn icon danger", text: "\xD7", title: "Remove item" });
      rmBtn.addEventListener("click", () => {
        expandedItems.delete(item.id);
        onSaveState({ ...state, items: state.items.filter((i) => i.id !== item.id) });
      });
      const rightControls = [h("span", { text: `${item.volume.toFixed(1)}L` })];
      if (isPrey) {
        rightControls.unshift(
          h("span", { className: `bt2-life-badge bt2-life-${item.lifeState}`, text: item.lifeState })
        );
        const expBtn = h("button", {
          className: "bt2-btn icon",
          text: isOpen ? "\u25B4" : "\u25BE",
          title: isOpen ? "Collapse details" : "Expand details"
        });
        expBtn.addEventListener("click", () => {
          if (isOpen) expandedItems.delete(item.id);
          else expandedItems.add(item.id);
          onRerender();
        });
        rightControls.push(expBtn);
      }
      rightControls.push(rmBtn);
      const effLabel = item.effect !== "none" ? ` \xB7 ${item.effect}` : "";
      const holdLabel = item.hold ? " \xB7 HELD" : "";
      const isDual = (state.character.stomachCount ?? 1) === 2 && item.organ === "stomach";
      const chName = isDual ? ` \xB7 ${state.character.stomachNames?.[item.chamber ?? 0] || ((item.chamber ?? 0) === 0 ? "Upper" : "Lower")}` : "";
      const isObject = item.type === "Object";
      const barLabel = isObject ? `Object (${item.material ?? "plastic"})${chName}` : `${item.type}${effLabel}${holdLabel}${chName}`;
      const barPct = isObject ? Math.round(100 - item.progress) : Math.round(item.progress);
      const itemCard = h("div", { className: `bt2-item type-${item.type}` }, [
        h("div", { className: "bt2-item-head" }, [
          h("span", { className: "bt2-item-name", text: `${TYPE_ICON[item.type]} ${item.name}` }),
          h("div", { className: "bt2-item-meta" }, rightControls)
        ]),
        progressBar(
          barLabel,
          isObject ? `${barPct}% hp` : `${barPct}%`,
          barPct,
          isObject ? "safe" : "accent"
        )
      ]);
      if (isPrey && !isOpen && item.lifeState !== "dead") {
        const postureShort = (POSTURE_LABEL[item.posture ?? "curled"] || item.posture || "Curled").split(" ")[0];
        const miniBits = [
          `\u{1FAC1} ${Math.round(item.breath)}%`,
          `\u{1F497} ${Math.round(item.arousal ?? 0)}%`,
          postureShort,
          ...item.sleeping ? ["\u{1F634}"] : [],
          ...item.gear.length > 0 ? [`\u{1F455} ${item.gear.length}`] : []
        ];
        itemCard.append(h("div", { className: "bt2-empty", text: miniBits.join(" \xB7 ") }));
      }
      if (isPrey && isOpen) {
        itemCard.append(renderPreyDetails(item, state, settings, onSaveState, onRerender));
      }
      wrap.append(itemCard);
    }
  }
  return wrap;
}

// src/prompts/base.txt
var base_default = "[Bio-Tracker] Backend owns all math (acid, digestion %, struggle, absorption, growth). Report ONLY what changed this turn\u2014never rewrite the whole state.\n";

// src/prompts/protocol-tools.txt
var protocol_tools_default = 'Update state by calling `bio_patch` AT MOST ONCE per turn \u2014 combine ALL changes (`actor`, `actors`, `inScene`, `advanceMinutes`, `time`, `activity`, `character`, `add`, `update`, `actions`, `remove`, `suppressing`, `sleeping`) into a single call, then immediately write your reply. Never call `bio_patch` multiple times in one turn.\n- `advanceMinutes` (preferred) or `time`: ALWAYS advance time whenever ANY narrative time passes \u2014 even 1\u201315 minutes for normal dialogue, movement, or struggle (e.g. `advanceMinutes: 2`, `5`, `15`, or `60` for skips). Do NOT wait for 30+ minutes to pass; small ticks drive oxygen, stamina, acid, and digestion! Only omit if literally zero seconds passed.\n- `actor`: optional character id or name to target a single NPC (auto-creates the NPC if new; omit for active character). Only create NPC slots for named predators, characters with active body/NSFW states to track, or main recurring characters \u2014 NOT background extras or one-off prey (add one-off prey directly via `add`).\n- `actors`: array of per-character patch objects `[ { actor: "NameA", inScene: true, character?, add?, update?, actions?, ... }, { actor: "NameB", ... } ]` \u2014 USE THIS whenever 2+ characters/preds are created or updated in the same turn!\n- `inScene`: true/false to mark a character present or off-screen\n- `character`: update character sheet fields. **When first creating/introducing a character, ALWAYS populate their full profile right away** (`name`, `species`, `gender`, `pronouns`, `age`, `skinTone`, `hair`, `eyes`, `build`, `features`, `wornGear`: `[{ name, material, zone }]` with `zone` in `head|neck|back|outerwear|top|underwear_top|hands|bottoms|underwear_bottom|socks|shoes|accessory|internal`, `heightCm`, `weightKg`, `breastSize`, `bustShape`, `hipSize`, and `hasPenis` + `penisType`/`penisLengthCm`/`penisGirthCm`/`ballsSize` whenever applicable) \u2014 don\'t leave measurements or clothing blank! Use `addGear`/`removeGear` for later outfit changes.\n- `body`: update Body/Anatomy states (`arousal`, `edgeLock`, `pregnant`, `inflateGasL`, `inflateLiquidL`, `anatomy: { plugged, pussyState, mouthState, assCream, ... }`)\n- `activity`: "resting"|"normal"|"active"|"strenuous"\n- `add`: new items `{ organ, chamber? (0|1), name, type ("Prey"|"Food"|"Drink"|"Object"), weightKg|volume, effect?, material?, zone?, gear?: [{ name, material, zone }], willingness?, entry?, posture? ("curled"|"inverted"|"folded"|"crouched"|"sprawled"|"upright"), heightCm?, breastSize?, bustShape?, hipSize?, skinTone?, hasPenis?, penisLengthCm?, ballsSize?, build?, appearance? (physical body only), pose?, doing?, speech? }` (1kg\u22481L; swallowing a tracked NPC auto-inherits their measurements & wornGear!)\n- `update`: changed items `{ id (or name), chamber?, willingness?, posture?, pose?, doing?, speech?, hold?, sleeping?, arousal?, breastSize?, hipSize?, addGear?, removeGear? }`\n- `remove`: item IDs or names released/regurgitated\n- `actions`: `[{ kind: "rub"|"squeeze"|"burp"|"swallowAir"|"flex"|"crush"|"expelColon"|"passChamber"|"secreteNectar"|"constrictPod"|"formAirBubble"|"constrictCoils"|"thrash"|"pushUp"|"flip"|"pressOut"|"massage"|"tease"|"masturbate"|"gaspAir"|"settle", targetId? (id or name), volume? }]`\n- `suppressing` / `sleeping` / `colonClenching`: true/false\nDo NOT emit XML or JSON patch tags in your reply when calling the tool.\n';

// src/prompts/protocol-json.txt
var protocol_json_default = 'If anything changed (including even 1\u201315 minutes of story time passing during dialogue/action!), end your reply with one compact block (stripped from chat automatically):\n<bio_patch>{"advanceMinutes":5,"add":[{"organ":"stomach","name":"...","type":"Prey","weightKg":60,"willingness":"fighting","entry":"head-first","pose":"curled","doing":"pushing"}],"update":[{"id":"i1","pose":"...","doing":"...","speech":"..."}],"actions":[{"kind":"burp"}],"remove":[]}</bio_patch>\nAlways include `advanceMinutes` (e.g. `2`, `5`, `15`, `60`) or `"time":"HH:MM"` whenever any narrative time passes \u2014 do not wait for 30+ minutes. Include only fields that changed this turn. Omit the block only if zero time passed and nothing changed.\n';

// src/prompts/organs.txt
var organs_default = "Extra organs enabled: {{ORGANS}}. Use the matching `organ` name in `add`/`update` when items enter them.\n";

// src/backend/prompt-builder.ts
function formatItem(state, item, includeAppearance) {
  if (item.type === "Object") {
    const health = Math.round(100 - item.progress);
    return `[${item.id} "${item.name}" Object(${item.material ?? "plastic"}) ${item.volume.toFixed(1)}L health:${health}%]`;
  }
  if (item.type !== "Prey") {
    const eff = item.effect !== "none" ? ` ${item.effect}` : "";
    return `[${item.id} "${item.name}" ${item.type} ${item.volume.toFixed(1)}L ${Math.round(item.progress)}%${eff}]`;
  }
  const gearStr = item.gear.length > 0 ? ` gear:[${item.gear.map((g) => `${g.name}(${g.material}${g.zone === "internal" ? "/int" : ""} ${g.integrity}%)`).join(", ")}]` : "";
  if (item.lifeState === "dead") {
    return `[${item.id} "${item.name}" ${item.volume.toFixed(1)}L dead ${Math.round(item.progress)}%${gearStr}]`;
  }
  const headFlag = item.headSubmerged ? " head-under" : "";
  const holdFlag = item.hold ? " HELD" : "";
  const sleepFlag = item.sleeping ? " ASLEEP" : "";
  const pinFlag = item.pinnedBy ? ` pinned-under:"${item.pinnedBy}"` : "";
  const orgasmFlag = item.orgasmCount > 0 ? ` orgasms:${item.orgasmCount}` : "";
  const muffle = computeMuffleLabel(state, item);
  const postureName = POSTURE_LABEL[item.posture ?? "curled"] ?? "Curled / Fetal";
  const subParts = getSubmergedParts(item);
  const subPartsStr = subParts.length > 0 ? ` submerged:[${subParts.join(",")}]` : "";
  const parts = [
    `${item.id} "${item.name}" ${item.volume.toFixed(1)}L ${item.lifeState}${sleepFlag} ${Math.round(item.progress)}%`,
    `${postureName} depth:${Math.round(item.depthPct ?? 50)}%${pinFlag} submersion:${item.submersion}%${headFlag}${subPartsStr}${holdFlag}`,
    `head:${item.zones.head}% torso:${item.zones.torso}% arms:${item.zones.arms ?? 100}% pelvis:${item.zones.pelvis ?? 100}% legs:${item.zones.legs}% feet:${item.zones.feet ?? 100}%`,
    `stamina:${Math.round(item.stamina)}% arousal:${Math.round(item.arousal ?? 0)}%${orgasmFlag} ${item.willingness} (${item.morale})`,
    `voice:${muffle}`
  ];
  const profileBits = [];
  if (item.heightCm) profileBits.push(`${item.heightCm}cm`);
  if (typeof item.breastSize === "number" && item.breastSize > 0) {
    profileBits.push(`bust:${formatEuCup(item.breastSize, item.bustShape ?? "auto").cup}`);
  }
  if (typeof item.hipSize === "number") profileBits.push(`hips:${item.hipSize}cm`);
  if (item.build) profileBits.push(item.build);
  if (includeAppearance && item.appearance) profileBits.push(item.appearance);
  if (profileBits.length) parts.push(`desc:${profileBits.join(" ")}`);
  if (item.gear.length > 0) parts.push(gearStr.trim());
  if (item.pose) parts.push(`pose:"${item.pose}"`);
  if (item.doing) parts.push(`doing:"${item.doing}"`);
  if (item.speech && item.lifeState !== "unconscious") parts.push(`says:"${item.speech}"`);
  return `[${parts.join(" | ")}]`;
}
function formatOrganList(state, organ, includeAppearance) {
  const list = state.items.filter((i) => i.organ === organ);
  if (list.length === 0) return "none";
  return list.map((i) => formatItem(state, i, includeAppearance)).join(", ");
}
function formatActorBlock(state, slot, settings) {
  const lines = [];
  const c = state.character;
  const t = computeBellyTelemetry(state);
  const charName = c.name || (slot.role === "player" ? "Player" : slot.id);
  const idTag = slot.role === "npc" ? ` id:${slot.id}` : "";
  const bodyType = c.bodyType ?? "humanoid";
  const isDual = (c.stomachCount ?? 1) === 2;
  const directAbsorb = usesDirectAbsorption(state);
  const speciesStr = c.species ? `, ${c.species}` : "";
  const archStr = bodyType !== "humanoid" ? ` [${bodyType}]` : "";
  const sleepStr = state.sleeping ? " [SLEEPING]" : "";
  const idBits = [];
  if (c.gender) idBits.push(c.gender);
  if (c.pronouns) idBits.push(c.pronouns);
  if (c.age) idBits.push(`age ${c.age}`);
  const idMeta = idBits.length > 0 ? ` (${idBits.join(", ")})` : "";
  const heightStr = c.heightCm ? `${c.heightCm}cm, ` : "";
  const humanMeas = bodyType === "humanoid" ? ` | Bust: ${formatEuCup(c.breastSize, c.bustShape).full} | Hips: ${c.hipSize}cm` : "";
  const penisStr = c.hasPenis ? ` | Penis: ${formatPenisSummary(c)}` : "";
  lines.push(
    `[${charName}${speciesStr}${idTag}${archStr}]${idMeta}${sleepStr} | ${heightStr}${c.weightKg.toFixed(1)}kg${humanMeas}${penisStr} | Activity: ${state.activity} | Mobility: ${t.mobilityPct}% (${t.mobilityLabel})`
  );
  if (settings.includeCharacterAppearance !== false) {
    const appBits = [];
    if (c.skinTone) appBits.push(`skin:${c.skinTone}`);
    if (c.hair) appBits.push(`hair:${c.hair}`);
    if (c.eyes) appBits.push(`eyes:${c.eyes}`);
    if (c.build) appBits.push(`build:${c.build}`);
    if (c.features) appBits.push(`features:${c.features}`);
    if (appBits.length > 0) {
      lines.push(`  Appearance: ${appBits.join(" | ")}`);
    }
  }
  const worn = Array.isArray(c.wornGear) ? sortGearItems(c.wornGear, "body") : [];
  if (worn.length > 0) {
    lines.push(
      `  Wearing: ${worn.map((g) => `${g.name}(${g.material}/${normalizeGearZone(g.zone)})`).join(", ")}`
    );
  } else if (c.outfit) {
    lines.push(`  Wearing: ${c.outfit}`);
  }
  const chamberLabel = bodyType === "plant" ? "Pitcher Pod" : bodyType === "slime" ? "Gel Body" : "Stomach";
  const stomachItems = state.items.filter((i) => i.organ === "stomach");
  const stomachEmpty = stomachItems.length === 0 && t.totalBellyL <= 0.05 && state.indigestion < 1 && !state.suppressing;
  if (isDual) {
    const ch0 = computeBellyTelemetry(state, 0);
    const ch1 = computeBellyTelemetry(state, 1);
    const n0 = c.stomachNames?.[0] || "Upper Stomach";
    const n1 = c.stomachNames?.[1] || "Lower Stomach";
    lines.push(
      `  ${n0}: ${ch0.totalBellyL}/${ch0.capacityL}L (${Math.round(ch0.fillPct)}%, acid:${Math.round(state.acid)}%) | ${n1}: ${ch1.totalBellyL}/${ch1.capacityL}L (${Math.round(ch1.fillPct)}%, acid:${Math.round(state.acid2 ?? 35)}%) | Temp: ${t.tempC}\xB0C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}%`
    );
  } else if (stomachEmpty) {
    lines.push(`  ${chamberLabel}: empty (0.0/${t.capacityL}L) | Acid: ${Math.round(state.acid)}%`);
  } else {
    lines.push(
      `  ${chamberLabel}: ${t.totalBellyL}/${t.capacityL}L (${Math.round(t.fillPct)}%) [solid:${t.solidL}L slurry:${t.slurryL}L gas:${t.gasL}L air:${t.airL}L O2:${Math.round(state.oxygenPct)}%] | Acid: ${Math.round(state.acid)}% (${state.acidPotency}x) | Temp: ${t.tempC}\xB0C (${t.tempLabel}) | Indigestion: ${Math.round(state.indigestion)}% | Suppressing: ${state.suppressing ? "yes" : "no"}`
    );
  }
  if (!stomachEmpty || isDual) {
    lines.push(
      `  ${chamberLabel} Feel: ${t.sizeLabel} | ${t.shape}; ${t.feel}; Sound: ${t.loudnessLabel} (${t.loudnessPct}%)`
    );
    lines.push(`  ${chamberLabel} items: ${formatOrganList(state, "stomach", settings.includePreyAppearance)}`);
  }
  const smallGearStr = state.smallIntestineGear.length > 0 ? ` + transiting: [${state.smallIntestineGear.map((tg) => `${tg.item.name}(${tg.item.integrity}% @${tg.transitPct}%)`).join(", ")}]` : "";
  const colonRemStr = state.colonRemains.length > 0 ? ` + remains: ${state.colonRemains.map((r) => `${r.name} ${r.volume}L${typeof r.transitPct === "number" ? `@${r.transitPct}%` : ""}`).join(", ")}` : "";
  const colonGearStr = state.colonGear.length > 0 ? ` + items: [${state.colonGear.map((g) => `${g.name}(${g.integrity}%)`).join(", ")}]` : "";
  const hasLowerGi = state.smallIntestineL > 0.05 || state.colonWasteL > 0.05 || state.smallIntestineGear.length > 0 || state.colonRemains.length > 0 || state.colonGear.length > 0 || state.colonClenching || state.anatomy.plugged;
  if (directAbsorb) {
    if (colonRemStr || colonGearStr) {
      lines.push(`  Direct Absorption (no colon): ready to eject${colonRemStr}${colonGearStr}`);
    }
  } else if (hasLowerGi) {
    let colonDetail = `Colon ${state.colonWasteL.toFixed(1)}L waste`;
    if (settings.wasteEngine) {
      const ct = computeColonTelemetry(state);
      const flags = [];
      if (ct.clenching) flags.push("CLENCHING");
      if (ct.plugged) flags.push("PLUGGED");
      colonDetail = `Colon ${ct.totalL.toFixed(1)}/${ct.capacityL.toFixed(1)}L (${Math.round(ct.fillPct)}% ${ct.urgencyLabel}, ${ct.consistencyLabel})${flags.length ? ` [${flags.join(", ")}]` : ""}`;
    }
    lines.push(
      `  GI Flow: SmallInt ${state.smallIntestineL.toFixed(1)}L absorbing${smallGearStr} | ${colonDetail}${colonRemStr}${colonGearStr}`
    );
  }
  if (settings.unbirthEngine) {
    const wombList = formatOrganList(state, "womb", settings.includePreyAppearance);
    if (wombList !== "none") {
      lines.push(`  Womb (cap ${state.wombCapacity}L): ${wombList}`);
    }
  }
  if (settings.cockVoreEngine) {
    const ballsList = formatOrganList(state, "balls", settings.includePreyAppearance);
    if (ballsList !== "none" || state.ballsFluidL > 0.05) {
      lines.push(`  Balls (cap ${state.ballsCapacity}L, fluid ${state.ballsFluidL.toFixed(1)}L): ${ballsList}`);
    }
  }
  const nsfwBits = [];
  if (settings.arousalEngine && (state.arousal > 0 || state.edgeLock)) {
    nsfwBits.push(
      `Arousal:${Math.round(state.arousal)}%${state.edgeLock ? " [EDGE LOCK \u2014 do NOT climax yet]" : ""}`
    );
  }
  if (settings.pregnancyEngine && state.pregnant) {
    nsfwBits.push(`Pregnant(${state.pregCount}): ${Math.round(state.pregProgress)}% term (${state.pregFluidL.toFixed(1)}L)`);
  }
  if (settings.ovipositionEngine && state.eggs && state.eggs.count > 0) {
    nsfwBits.push(`Eggs: ${state.eggs.count}\xD7${state.eggs.unitVolumeL}L (${state.eggs.shell}, ${Math.round(state.eggs.incubatingPct)}%)`);
  }
  if (settings.inflationEngine && (state.inflateGasL > 0 || state.inflateLiquidL > 0)) {
    nsfwBits.push(
      `Inflation: gas:${state.inflateGasL.toFixed(1)}L liq:${state.inflateLiquidL.toFixed(1)}L pressure:${state.inflatePressure}%${state.anatomy.plugged ? " PLUGGED" : ""}`
    );
  }
  if (nsfwBits.length > 0) {
    lines.push(`  Body: ${nsfwBits.join(" | ")}`);
  }
  if (settings.ventEngine) {
    const tells = [];
    if ((state.upperSlipRisk ?? 0) >= 60 && state.upperTell) {
      tells.push(`Upper ${state.upperSlipRisk}% (${state.upperTell})`);
    }
    if (settings.wasteEngine && (state.lowerSlipRisk ?? 0) >= 60 && state.lowerTell) {
      tells.push(`Lower ${state.lowerSlipRisk}% (${state.lowerTell})`);
    }
    if (tells.length > 0) {
      lines.push(`  Gas Tell: ${tells.join(" | ")}`);
    }
    if (state.lastVentSummary) {
      lines.push(`  Vent Event: ${state.lastVentSummary}`);
    }
  }
  return lines;
}
function buildCompactPrompt(state, settings) {
  const lines = [base_default.trim(), `Time: ${state.time}`];
  const inSceneActors = state.actors.filter((a) => a.inScene);
  const orderedActors = inSceneActors.length > 0 ? [...inSceneActors].sort((a, b) => a.role === "player" ? -1 : b.role === "player" ? 1 : 0) : state.actors.filter((a) => a.id === state.activeActorId);
  for (const slot of orderedActors) {
    const viewState = slot.id === state.activeActorId ? state : switchActiveActor(state, slot.id);
    lines.push(...formatActorBlock(viewState, slot, settings));
  }
  if (state.pendingActions.length > 0) {
    const acts = state.pendingActions.map((a) => `${a.actorName} -> ${a.label}`).join(" | ");
    lines.push(`Pending actions this turn (weave naturally into narration): ${acts}`);
  }
  if (state.recentEvents.length > 0) {
    lines.push(`Recent: ${state.recentEvents.slice(-3).join(" | ")}`);
  }
  const extraOrgans = [];
  if (settings.unbirthEngine) extraOrgans.push("womb");
  if (settings.cockVoreEngine) extraOrgans.push("balls");
  if (extraOrgans.length > 0) {
    lines.push(organs_default.trim().replace("{{ORGANS}}", extraOrgans.join(", ")));
  }
  if (settings.protocol === "tools") {
    lines.push(protocol_tools_default.trim());
  } else if (settings.protocol === "json") {
    lines.push(protocol_json_default.trim());
  } else {
    lines.push(protocol_tools_default.trim());
    lines.push("If tool calls are unavailable, emit <bio_patch>{...}</bio_patch> with the same JSON fields instead.");
  }
  return lines.join("\n");
}

// src/ui/tabs/settings-tab.ts
var promptPreviewOpen = false;
function renderSettingsTab(state, settings, onSaveSettings, onPreviewUi, onResetState, onRerender) {
  const wrap = h("div", { className: "bt2-body" });
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "LLM Update Protocol" }),
      segmentedControl(
        [
          { value: "auto", label: "Auto" },
          { value: "tools", label: "Tools" },
          { value: "json", label: "JSON" }
        ],
        settings.protocol,
        (protocol) => onSaveSettings({ ...settings, protocol })
      ),
      h("div", {
        className: "bt2-empty",
        text: settings.protocol === "auto" ? "Uses tool calls when available, with compact JSON fallback." : settings.protocol === "tools" ? "Uses inline `bio_patch` tool calls only." : "Uses stripped `<bio_patch>{...}</bio_patch>` JSON blocks."
      }),
      switchRow(
        "Include character appearance (hair/eyes/build/features)",
        settings.includeCharacterAppearance !== false,
        (v) => onSaveSettings({ ...settings, includeCharacterAppearance: v })
      ),
      switchRow(
        "Include prey appearance in prompt",
        settings.includePreyAppearance,
        (v) => onSaveSettings({ ...settings, includePreyAppearance: v })
      ),
      h("div", { className: "bt2-mini-field" }, [
        h("span", { text: "Auto-advance time if LLM skips it" }),
        segmentedControl(
          [
            { value: "0", label: "Off" },
            { value: "2", label: "+2m" },
            { value: "5", label: "+5m" },
            { value: "10", label: "+10m" }
          ],
          String(settings.autoAdvanceMinutes ?? 0),
          (v) => onSaveSettings({ ...settings, autoAdvanceMinutes: Number(v) })
        )
      ])
    ])
  );
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Digestion Tuning" }),
      numberRow(
        "Mass retention (%)",
        settings.massRetentionPct,
        1,
        (v) => onSaveSettings({ ...settings, massRetentionPct: Math.max(0, Math.min(100, v)) })
      ),
      numberRow(
        "Stomach emptying (%/hr)",
        settings.emptyingRatePct,
        1,
        (v) => onSaveSettings({ ...settings, emptyingRatePct: Math.max(2, Math.min(80, v)) })
      ),
      rangeRow(
        "Digestion speed multiplier",
        settings.digestionSpeed,
        0.5,
        3,
        0.25,
        (v) => `${v.toFixed(2)}\xD7`,
        () => {
        },
        (digestionSpeed) => onSaveSettings({ ...settings, digestionSpeed })
      )
    ])
  );
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Simulation Modules" }),
      switchRow(
        "3-Stage GI Pipeline",
        settings.digestionEngine,
        (v) => onSaveSettings({ ...settings, digestionEngine: v })
      ),
      switchRow(
        "Struggle, Air & Vitality",
        settings.struggleEngine,
        (v) => onSaveSettings({ ...settings, struggleEngine: v })
      ),
      switchRow(
        "Nutrient Absorption & Growth",
        settings.nutrientAbsorption,
        (v) => onSaveSettings({ ...settings, nutrientAbsorption: v })
      ),
      switchRow(
        "Unbirth (Womb)",
        settings.unbirthEngine,
        (v) => onSaveSettings({ ...settings, unbirthEngine: v })
      ),
      switchRow(
        "Cock Vore (Balls)",
        settings.cockVoreEngine,
        (v) => onSaveSettings({ ...settings, cockVoreEngine: v })
      ),
      switchRow(
        "Arousal & Edging",
        Boolean(settings.arousalEngine),
        (arousalEngine) => onSaveSettings({ ...settings, arousalEngine })
      ),
      switchRow(
        "Pregnancy",
        Boolean(settings.pregnancyEngine),
        (pregnancyEngine) => onSaveSettings({ ...settings, pregnancyEngine })
      ),
      switchRow(
        "Oviposition (Eggs)",
        Boolean(settings.ovipositionEngine),
        (ovipositionEngine) => onSaveSettings({ ...settings, ovipositionEngine })
      ),
      switchRow(
        "Inflation (Gas/Liquid)",
        Boolean(settings.inflationEngine),
        (inflationEngine) => onSaveSettings({ ...settings, inflationEngine })
      ),
      switchRow(
        "Waste / Colon Urgency",
        Boolean(settings.wasteEngine),
        (wasteEngine) => onSaveSettings({ ...settings, wasteEngine })
      ),
      switchRow(
        "Involuntary Venting (Burps & Farts)",
        settings.ventEngine !== false,
        (ventEngine) => onSaveSettings({ ...settings, ventEngine })
      ),
      switchRow(
        "Re-roll Vent RNG on Swipe",
        Boolean(settings.ventRerollOnSwipe),
        (ventRerollOnSwipe) => onSaveSettings({ ...settings, ventRerollOnSwipe })
      )
    ])
  );
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Notifications" }),
      switchRow(
        "Digestion toasts",
        settings.toasts.digestion,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, digestion: v } })
      ),
      switchRow(
        "Struggle & vitality toasts",
        settings.toasts.struggle,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, struggle: v } })
      ),
      switchRow(
        "Absorption toasts",
        settings.toasts.absorption,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, absorption: v } })
      ),
      switchRow(
        "Womb / Balls toasts",
        settings.toasts.organs,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, organs: v } })
      )
    ])
  );
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Interface" }),
      rangeRow(
        "Floating button opacity",
        settings.ui.btnOpacity,
        0.2,
        1,
        0.05,
        (v) => `${Math.round(v * 100)}%`,
        (btnOpacity) => onPreviewUi({ btnOpacity }),
        (btnOpacity) => onSaveSettings({ ...settings, ui: { ...settings.ui, btnOpacity } })
      ),
      rangeRow(
        "Desktop panel width",
        settings.ui.panelWidth,
        300,
        520,
        10,
        (v) => `${v}px`,
        (panelWidth) => onPreviewUi({ panelWidth }),
        (panelWidth) => onSaveSettings({ ...settings, ui: { ...settings.ui, panelWidth } })
      ),
      switchRow(
        "Show GFX Preview Sandbox (Belly tab)",
        Boolean(settings.showGfxSandbox),
        (showGfxSandbox) => onSaveSettings({ ...settings, showGfxSandbox })
      ),
      switchRow(
        "Use simple GI diagram (boxes)",
        Boolean(settings.simpleGiDiagram),
        (simpleGiDiagram) => onSaveSettings({ ...settings, simpleGiDiagram })
      ),
      switchRow(
        "Use classic SVG belly (disable WebGL 3D)",
        Boolean(settings.classicBellySvg),
        (classicBellySvg) => onSaveSettings({ ...settings, classicBellySvg })
      )
    ])
  );
  const promptText = buildCompactPrompt(state, settings);
  const approxTokens = Math.ceil(promptText.length / 4);
  const togglePreviewBtn = h("button", {
    className: "bt2-btn",
    text: promptPreviewOpen ? "Close" : "Inspect"
  });
  togglePreviewBtn.addEventListener("click", () => {
    promptPreviewOpen = !promptPreviewOpen;
    onRerender();
  });
  const previewCard = h("div", { className: "bt2-card" }, [
    h("div", { className: "bt2-card-head" }, [
      h("div", { className: "bt2-card-title", text: `\u{1F50D} Prompt Inspector (~${approxTokens} tok)` }),
      togglePreviewBtn
    ]),
    h("div", {
      className: "bt2-empty",
      text: `${promptText.length} chars \xB7 ~${approxTokens} tokens injected into the LLM right now.`
    })
  ]);
  if (promptPreviewOpen) {
    previewCard.append(h("pre", { className: "bt2-prompt-pre", text: promptText }));
  }
  wrap.append(previewCard);
  const resetBtn = h("button", { className: "bt2-btn danger", text: "Reset This Chat State" });
  resetBtn.addEventListener("click", () => {
    if (confirm("Reset all Bio-Tracker data for this chat?")) onResetState();
  });
  wrap.append(
    h("div", { className: "bt2-card" }, [
      h("div", { className: "bt2-card-title", text: "Chat Data" }),
      resetBtn
    ])
  );
  return wrap;
}

// src/ui/entry.ts
function setup(ctx) {
  const removeStyle = ctx.dom.addStyle(bioStyles);
  let state = createDefaultState();
  let settings = createDefaultSettings();
  let activeTab = "belly";
  let logOpen = false;
  const send = (msg) => ctx.sendToBackend(msg);
  const fab = h("button", { text: "\u{1FAC3}", title: "Bio-Tracker v2" });
  fab.id = "bt2-fab";
  fab.style.opacity = String(settings.ui.btnOpacity);
  const titleEl = h("span", { className: "bt2-title", text: "Bio-Tracker" });
  const rosterBar = h("div", { className: "bt2-roster-bar" });
  const statusStrip = h("div", { className: "bt2-status-strip" });
  const logBtn = h("button", { className: "bt2-close", text: "\u{1F4DC}", title: "Recent Event Log" });
  const closeBtn = h("button", { className: "bt2-close", text: "\u2715", title: "Close" });
  const logDrawer = h("div", { className: "bt2-card" });
  logDrawer.style.display = "none";
  logDrawer.style.margin = "6px 10px 0";
  logBtn.addEventListener("click", () => {
    logOpen = !logOpen;
    render();
  });
  const header = h("div", { className: "bt2-header" }, [
    h("div", { className: "bt2-header-top" }, [
      h("div", { className: "bt2-brand" }, [h("span", { className: "bt2-brand-dot" }), titleEl]),
      h("div", { className: "bt2-item-meta" }, [logBtn, closeBtn])
    ]),
    rosterBar,
    statusStrip
  ]);
  const tabBar = h("div", { className: "bt2-tabs" });
  const tabDefs = [
    { id: "belly", label: "Belly" },
    { id: "contents", label: "Contents" },
    { id: "body", label: "Body" },
    { id: "character", label: "Character" },
    { id: "settings", label: "Settings" }
  ];
  const tabButtons = /* @__PURE__ */ new Map();
  for (const def of tabDefs) {
    const btn = h("button", { className: "bt2-tab-btn", text: def.label });
    btn.addEventListener("click", () => {
      activeTab = def.id;
      render();
    });
    tabButtons.set(def.id, btn);
    tabBar.append(btn);
  }
  const contentHost = h("div");
  contentHost.style.display = "flex";
  contentHost.style.flexDirection = "column";
  contentHost.style.overflow = "hidden";
  contentHost.style.flex = "1";
  const panel = h("div", {}, [header, logDrawer, tabBar, contentHost]);
  panel.id = "bt2-panel";
  const applySkinVars = () => {
    const stops = resolveSkinPalette(state.character.skinTone ?? "light", state.character.skinCustomHex);
    stops.forEach((col, i) => panel.style.setProperty(`--bt2-skin-${i}`, col));
  };
  const updateHeader = () => {
    applySkinVars();
    const activeSlot = state.actors.find((a) => a.id === state.activeActorId);
    const fallbackName = activeSlot?.role === "npc" ? "NPC" : "Bio-Tracker";
    titleEl.textContent = state.character.name ? state.character.name : fallbackName;
    rosterBar.innerHTML = "";
    for (const actor of state.actors) {
      const label = actor.character.name || (actor.role === "player" ? "You" : actor.id);
      const badge = actor.role === "npc" && !actor.inScene ? " (off)" : "";
      const pill = h("button", {
        className: `bt2-actor-pill${actor.id === state.activeActorId ? " active" : ""}`,
        text: `${actor.role === "player" ? "\u{1F464}" : "\u{1F3AD}"} ${label}${badge}`
      });
      pill.type = "button";
      pill.addEventListener("click", () => {
        if (actor.id === state.activeActorId) return;
        saveState(switchActiveActor(state, actor.id));
      });
      rosterBar.append(pill);
    }
    const addNpcBtn = h("button", { className: "bt2-actor-pill add", text: "+ NPC", title: "Add an NPC tracker" });
    addNpcBtn.type = "button";
    addNpcBtn.addEventListener("click", () => {
      const npcName = prompt("New NPC name:");
      if (npcName === null) return;
      activeTab = "character";
      saveState(addNpcActor(state, npcName));
    });
    rosterBar.append(addNpcBtn);
    const t = computeBellyTelemetry(state);
    const stomOver = t.fillPct > 100;
    const indTone = state.indigestion >= 75 ? " crit" : state.indigestion >= 40 ? " warn" : "";
    statusStrip.innerHTML = "";
    statusStrip.append(
      h("span", { className: "bt2-pill accent", text: `\u{1F552} ${state.time}` }),
      h("span", {
        className: `bt2-pill${stomOver ? " crit" : ""}`,
        text: `\u{1FAC3} ${t.totalBellyL.toFixed(1)}/${t.capacityL.toFixed(1)}L`
      }),
      h("span", { className: "bt2-pill", text: `\u{1F9EA} Acid ${Math.round(state.acid)}%` }),
      h("span", {
        className: `bt2-pill${indTone}`,
        text: `\u26A1 Ind ${Math.round(state.indigestion)}%`
      })
    );
    if (stomOver) {
      statusStrip.append(
        h("span", { className: "bt2-pill crit", text: `\u{1F6B6} ${t.mobilityPct}%` })
      );
    }
  };
  const saveState = (next) => {
    state = syncActiveActorToRoster(next);
    render();
    send({ type: "UPDATE_STATE", state });
  };
  const saveSettings = (next) => {
    settings = next;
    panel.style.setProperty("--bt2-width", `${next.ui.panelWidth}px`);
    fab.style.opacity = String(next.ui.btnOpacity);
    render();
    send({ type: "UPDATE_SETTINGS", settings: next });
  };
  const previewUi = (partial) => {
    settings = { ...settings, ui: { ...settings.ui, ...partial } };
    panel.style.setProperty("--bt2-width", `${settings.ui.panelWidth}px`);
    fab.style.opacity = String(settings.ui.btnOpacity);
  };
  const render = () => {
    updateHeader();
    if (logOpen) {
      logDrawer.style.display = "flex";
      logDrawer.innerHTML = "";
      const evts = state.recentEvents ?? [];
      logDrawer.append(
        h("div", { className: "bt2-card-head" }, [
          h("div", { className: "bt2-card-title", text: `\u{1F4DC} Recent Events (${evts.length})` }),
          (() => {
            const cBtn = h("button", { className: "bt2-btn", text: "Clear" });
            cBtn.addEventListener("click", () => saveState({ ...state, recentEvents: [] }));
            return cBtn;
          })()
        ])
      );
      if (evts.length === 0) {
        logDrawer.append(h("div", { className: "bt2-empty", text: "No events logged yet." }));
      } else {
        const list = h("div", { className: "bt2-info-block" });
        list.style.maxHeight = "140px";
        list.style.overflowY = "auto";
        for (const line of [...evts].reverse()) {
          list.append(h("div", { className: "bt2-empty", text: `\u2022 ${line}` }));
        }
        logDrawer.append(list);
      }
    } else {
      logDrawer.style.display = "none";
    }
    for (const [id, btn] of tabButtons) {
      btn.classList.toggle("active", id === activeTab);
    }
    const prevBody = contentHost.querySelector(".bt2-body");
    const prevScroll = prevBody?.dataset.tab === activeTab ? prevBody.scrollTop : 0;
    contentHost.innerHTML = "";
    let nextBody;
    if (activeTab === "belly") {
      nextBody = renderBellyTab(state, settings, saveState, render);
    } else if (activeTab === "contents") {
      nextBody = renderContentsTab(state, settings, saveState, render);
    } else if (activeTab === "body") {
      nextBody = renderBodyTab(state, settings, saveState, render);
    } else if (activeTab === "character") {
      nextBody = renderCharacterTab(state, settings, saveState, render);
    } else {
      nextBody = renderSettingsTab(
        state,
        settings,
        saveSettings,
        previewUi,
        () => send({ type: "RESET_STATE" }),
        render
      );
    }
    nextBody.dataset.tab = activeTab;
    contentHost.append(nextBody);
    if (prevScroll > 0) nextBody.scrollTop = prevScroll;
  };
  const FAB_POS_KEY = "bt2-fab-pos";
  const FAB_SIZE = 48;
  const clampFabPos = (left, top) => ({
    left: Math.max(8, Math.min(window.innerWidth - FAB_SIZE - 8, left)),
    top: Math.max(8, Math.min(window.innerHeight - FAB_SIZE - 8, top))
  });
  const applyFabPos = (left, top) => {
    const pos = clampFabPos(left, top);
    fab.style.left = `${pos.left}px`;
    fab.style.top = `${pos.top}px`;
    fab.style.right = "auto";
    fab.style.bottom = "auto";
    return pos;
  };
  try {
    const savedPos = JSON.parse(localStorage.getItem(FAB_POS_KEY) || "null");
    if (savedPos && typeof savedPos.left === "number" && typeof savedPos.top === "number") {
      applyFabPos(savedPos.left, savedPos.top);
    }
  } catch {
  }
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let origLeft = 0;
  let origTop = 0;
  let moved = false;
  let suppressNextClick = false;
  fab.addEventListener("pointerdown", (e) => {
    dragPointerId = e.pointerId;
    fab.setPointerCapture(e.pointerId);
    const rect = fab.getBoundingClientRect();
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    origLeft = rect.left;
    origTop = rect.top;
    moved = false;
    fab.classList.add("dragging");
  });
  fab.addEventListener("pointermove", (e) => {
    if (dragPointerId !== e.pointerId) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.hypot(dx, dy) > 6) moved = true;
    if (moved) applyFabPos(origLeft + dx, origTop + dy);
  });
  const endDrag = (e) => {
    if (dragPointerId !== e.pointerId) return;
    dragPointerId = null;
    fab.classList.remove("dragging");
    if (moved) {
      suppressNextClick = true;
      const rect = fab.getBoundingClientRect();
      const pos = applyFabPos(rect.left, rect.top);
      try {
        localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos));
      } catch {
      }
    }
  };
  fab.addEventListener("pointerup", endDrag);
  fab.addEventListener("pointercancel", endDrag);
  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) send({ type: "GET_STATE" });
  });
  const onResize = () => {
    if (fab.style.left) {
      const rect = fab.getBoundingClientRect();
      applyFabPos(rect.left, rect.top);
    }
  };
  window.addEventListener("resize", onResize);
  closeBtn.addEventListener("click", () => panel.classList.remove("open"));
  document.body.append(fab, panel);
  render();
  const applyTheme = (mode, accent) => {
    const h2 = (accent.h + 28) % 360;
    const l2 = mode === "dark" ? Math.min(72, accent.l + 6) : Math.max(38, accent.l - 4);
    const accentCss = `hsl(${accent.h}, ${accent.s}%, ${accent.l}%)`;
    const accent2Css = `hsl(${h2}, ${Math.min(90, accent.s + 5)}%, ${l2}%)`;
    const accentSoft = `hsla(${accent.h}, ${accent.s}%, ${accent.l}%, 0.2)`;
    const accentBorder = `hsla(${accent.h}, ${accent.s}%, ${accent.l}%, 0.42)`;
    for (const target of [panel, fab]) {
      target.style.setProperty("--bt2-accent", accentCss);
      target.style.setProperty("--bt2-accent-2", accent2Css);
      target.style.setProperty("--bt2-accent-soft", accentSoft);
      target.style.setProperty("--bt2-accent-border", accentBorder);
    }
    if (mode === "light") {
      panel.style.setProperty("--bt2-bg", "rgba(246, 248, 252, 0.88)");
      panel.style.setProperty("--bt2-fg", "#1c202a");
      panel.style.setProperty("--bt2-border", "rgba(15, 23, 42, 0.12)");
      panel.style.setProperty("--bt2-surface", "rgba(255, 255, 255, 0.72)");
      panel.style.setProperty("--bt2-surface-strong", "rgba(15, 23, 42, 0.08)");
      panel.style.setProperty("--bt2-surface-hover", "rgba(15, 23, 42, 0.13)");
      panel.style.setProperty("--bt2-inner", "rgba(15, 23, 42, 0.05)");
    } else {
      panel.style.setProperty("--bt2-bg", "rgba(18, 20, 28, 0.86)");
      panel.style.setProperty("--bt2-fg", "#eef0f6");
      panel.style.setProperty("--bt2-border", "rgba(255, 255, 255, 0.13)");
      panel.style.setProperty("--bt2-surface", "rgba(255, 255, 255, 0.048)");
      panel.style.setProperty("--bt2-surface-strong", "rgba(255, 255, 255, 0.1)");
      panel.style.setProperty("--bt2-surface-hover", "rgba(255, 255, 255, 0.16)");
      panel.style.setProperty("--bt2-inner", "rgba(0, 0, 0, 0.24)");
    }
  };
  const unsub = ctx.onBackendMessage((raw) => {
    const msg = raw;
    if (msg.type === "STATE_UPDATED") {
      state = msg.state;
      render();
    } else if (msg.type === "SETTINGS_UPDATED") {
      settings = msg.settings;
      panel.style.setProperty("--bt2-width", `${settings.ui.panelWidth}px`);
      fab.style.opacity = String(settings.ui.btnOpacity);
      render();
    } else if (msg.type === "THEME_INFO") {
      applyTheme(msg.mode, msg.accent);
    }
  });
  send({ type: "GET_THEME" });
  send({ type: "GET_STATE" });
  return () => {
    window.removeEventListener("resize", onResize);
    unsub?.();
    removeStyle?.();
    fab.remove();
    panel.remove();
  };
}
export {
  setup
};
