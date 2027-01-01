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

// src/ui/webgl-belly.ts
var MIDRIFF_SPECS = {
  petite: {
    baseRx: 0.3,
    waistPinch: 0.84,
    hipFlare: 1.18,
    frontDepth: 0.165,
    backDepth: 0.16,
    paunch: 5e-3,
    abDepth: 9e-3,
    sixPack: 0,
    vLine: 0.011,
    loveHandle: 0,
    wideNavel: false
  },
  average: {
    baseRx: 0.345,
    waistPinch: 0.85,
    hipFlare: 1.24,
    frontDepth: 0.188,
    backDepth: 0.182,
    paunch: 0.022,
    abDepth: 4e-3,
    sixPack: 0,
    vLine: 4e-3,
    loveHandle: 0.01,
    wideNavel: false
  },
  athletic: {
    baseRx: 0.335,
    waistPinch: 0.82,
    hipFlare: 1.23,
    frontDepth: 0.18,
    backDepth: 0.175,
    paunch: 5e-3,
    abDepth: 0.022,
    sixPack: 4e-3,
    vLine: 0.019,
    loveHandle: 0,
    wideNavel: false
  },
  muscular: {
    baseRx: 0.385,
    waistPinch: 0.88,
    hipFlare: 1.13,
    frontDepth: 0.2,
    backDepth: 0.195,
    paunch: 0,
    abDepth: 0.03,
    sixPack: 0.017,
    vLine: 0.025,
    loveHandle: 0,
    wideNavel: false
  },
  soft: {
    baseRx: 0.405,
    waistPinch: 0.94,
    hipFlare: 1.31,
    frontDepth: 0.222,
    backDepth: 0.212,
    paunch: 0.068,
    abDepth: 0,
    sixPack: 0,
    vLine: 0,
    loveHandle: 0.032,
    wideNavel: true
  },
  fat: {
    baseRx: 0.46,
    waistPinch: 1.05,
    hipFlare: 1.35,
    frontDepth: 0.265,
    backDepth: 0.245,
    paunch: 0.142,
    abDepth: 0,
    sixPack: 0,
    vLine: 0,
    loveHandle: 0.062,
    wideNavel: true
  }
};
var vAdd = (u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
var vSub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
var vScale = (u, s) => [u[0] * s, u[1] * s, u[2] * s];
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
function distCapsule(p, c) {
  const pax = p[0] - c.a[0];
  const pay = p[1] - c.a[1];
  const paz = p[2] - c.a[2];
  const bax = c.b[0] - c.a[0];
  const bay = c.b[1] - c.a[1];
  const baz = c.b[2] - c.a[2];
  const denom = bax * bax + bay * bay + baz * baz;
  const h2 = denom > 1e-6 ? clamp((pax * bax + pay * bay + paz * baz) / denom, 0, 1) : 0;
  const dx = pax - bax * h2;
  const dy = pay - bay * h2;
  const dz = paz - baz * h2;
  const r = c.ra + (c.rb - c.ra) * h2;
  return Math.hypot(dx, dy, dz) - r;
}
function smin(a, b, k) {
  const h2 = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return b * (1 - h2) + a * h2 - k * h2 * (1 - h2);
}
function smax(a, b, k) {
  return -smin(-a, -b, k);
}
function buildPosedMannequin(posture, scale, offset, profile) {
  const p = posture ?? "curled";
  const parts = [];
  const hm = profile.hipMult;
  const pm = profile.plushMult;
  const waistR = 0.112 * pm;
  const chestR = 0.142 * pm;
  const pelvR = 0.142 * clamp(0.6 + hm * 0.4, 0.85, 1.35) * pm;
  const buttR = 0.115 * hm * clamp(0.75 + pm * 0.25, 0.88, 1.25);
  const buttX = 0.105 * clamp(0.65 + hm * 0.35, 0.88, 1.35);
  const thighR = 0.108 * clamp(0.55 + hm * 0.45, 0.85, 1.38) * pm;
  const armR = 0.064 * pm;
  const add = (a, b, ra, rb = ra) => {
    parts.push({
      a: [a[0] * scale + offset[0], a[1] * scale + offset[1], a[2] * scale + offset[2]],
      b: [b[0] * scale + offset[0], b[1] * scale + offset[1], b[2] * scale + offset[2]],
      ra: ra * scale,
      rb: rb * scale
    });
  };
  const addMirror = (a, b, ra, rb = ra) => {
    add([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ra, rb);
    add([a[0], a[1], a[2]], [b[0], b[1], b[2]], ra, rb);
  };
  const addBust = (chestCenter, faceSignZ, upSignY) => {
    if (profile.breastSize <= 0.35) return;
    const bs = profile.breastSize;
    const bRad = clamp(0.044 + Math.pow(bs, 0.64) * 0.032, 0.046, 0.175);
    const shape = profile.bustShape === "auto" ? bs >= 9 ? "pendulous" : bs >= 6 ? "heavy" : bs >= 3 ? "natural" : "perky" : profile.bustShape;
    const droop = shape === "perky" ? 0.012 : shape === "natural" ? -0.018 : shape === "heavy" ? -0.042 : -0.068;
    const bx = clamp(0.078 + bRad * 0.36, 0.085, 0.16);
    const baseY = chestCenter[1] + upSignY * 0.015;
    const tipY = baseY + upSignY * (droop - bRad * 0.18);
    const baseZ = chestCenter[2] + faceSignZ * (chestR * 0.72);
    const tipZ = baseZ + faceSignZ * (bRad * (shape === "perky" ? 0.95 : 0.82));
    addMirror([bx * 0.9, baseY, baseZ], [bx, tipY, tipZ], bRad * 0.82, bRad);
  };
  const addGroin = (pelvisCenter, faceSignZ, upSignY) => {
    if (!profile.hasPenis) return;
    const ballR = clamp(0.024 + Math.pow(profile.ballsSize, 0.58) * 0.016, 0.026, 0.115);
    const shaftLen = clamp(profile.penisLengthCm / 165 * 0.72, 0.05, 0.28);
    const shaftR = clamp(0.022 + shaftLen * 0.12, 0.022, 0.058);
    const baseZ = pelvisCenter[2] + faceSignZ * (pelvR * 0.78);
    addMirror(
      [ballR * 0.58, pelvisCenter[1] - upSignY * (0.045 + ballR * 0.35), baseZ + faceSignZ * (ballR * 0.4)],
      [ballR * 0.62, pelvisCenter[1] - upSignY * (0.055 + ballR * 0.45), baseZ + faceSignZ * (ballR * 0.55)],
      ballR * 0.92,
      ballR
    );
    add(
      [0, pelvisCenter[1] - upSignY * 0.01, baseZ + faceSignZ * 0.02],
      [0, pelvisCenter[1] + upSignY * (shaftLen * 0.72), baseZ + faceSignZ * (shaftLen * 0.65)],
      shaftR,
      shaftR * 0.9
    );
  };
  if (p === "inverted") {
    const headTop2 = [0, -0.32, 0.11];
    const chin2 = [0, -0.22, 0.17];
    const neck2 = [0, -0.2, -0.02];
    const chest2 = [0, -0.08, -0.09];
    const waist2 = [0, 0.12, -0.11];
    const pelvis2 = [0, 0.3, -0.02];
    add(headTop2, [0, -0.3, 0.06], 0.135, 0.13);
    add(headTop2, chin2, 0.1, 0.075);
    add(neck2, chest2, 0.065, chestR * 0.95);
    add(chest2, waist2, chestR, waistR);
    add(waist2, pelvis2, waistR, pelvR);
    addMirror([buttX, 0.33, -0.04], [buttX * 0.95, 0.35, -0.01], buttR);
    addMirror([0.15 * pm, -0.11, -0.05], [0.15 * pm, -0.11, -0.05], 0.082 * pm);
    addBust(chest2, 1, -1);
    addGroin(pelvis2, 1, -1);
    const hip2 = [buttX, 0.29, 0.04];
    const knee2 = [0.15, -0.03, 0.34];
    const ankle2 = [0.1, 0.26, 0.19];
    const toe2 = [0.1, 0.33, 0.27];
    addMirror(hip2, knee2, thighR, 0.082 * pm);
    addMirror(knee2, ankle2, 0.078 * pm, 0.052);
    addMirror(ankle2, toe2, 0.052, 0.042);
    const sh2 = [0.16 * pm, -0.11, -0.02];
    const el2 = [0.22 * pm, 0.06, 0.13];
    const hand2 = [0.12, 0.01, 0.29];
    addMirror(sh2, el2, armR, 0.052 * pm);
    addMirror(el2, hand2, 0.052 * pm, 0.044);
    return parts;
  }
  if (p === "folded") {
    const headTop2 = [0, 0.32, 0.02];
    const chin2 = [0, 0.24, 0.09];
    const neck2 = [0, 0.22, -0.06];
    const chest2 = [0, 0.09, -0.11];
    const waist2 = [0, -0.12, -0.12];
    const pelvis2 = [0, -0.31, -0.01];
    add(headTop2, [0, 0.3, -0.02], 0.135, 0.13);
    add(headTop2, chin2, 0.1, 0.075);
    add(neck2, chest2, 0.065, chestR * 0.95);
    add(chest2, waist2, chestR, waistR);
    add(waist2, pelvis2, waistR, pelvR);
    addMirror([buttX * 1.1, -0.34, 0.05], [buttX * 1.1, -0.34, 0.05], buttR * 1.08);
    addMirror([0.15 * pm, 0.11, -0.08], [0.15 * pm, 0.11, -0.08], 0.082 * pm);
    addBust(chest2, 1, 1);
    addGroin(pelvis2, 1, 1);
    const hip2 = [buttX * 1.05, -0.3, 0.07];
    const knee2 = [0.14, 0.01, 0.19];
    const ankle2 = [0.13, 0.31, 0.29];
    const toe2 = [0.12, 0.37, 0.19];
    addMirror(hip2, knee2, thighR, 0.082 * pm);
    addMirror(knee2, ankle2, 0.078 * pm, 0.052);
    addMirror(ankle2, toe2, 0.052, 0.042);
    const sh2 = [0.16 * pm, 0.1, -0.06];
    const el2 = [0.22 * pm, -0.02, 0.11];
    const hand2 = [0.14, 0.12, 0.25];
    addMirror(sh2, el2, armR, 0.052 * pm);
    addMirror(el2, hand2, 0.052 * pm, 0.044);
    return parts;
  }
  if (p === "crouched" || p === "upright") {
    const headTop2 = [0, 0.36, 0.08];
    const chin2 = [0, 0.28, 0.14];
    const neck2 = [0, 0.23, -0.01];
    const chest2 = [0, 0.09, -0.06];
    const waist2 = [0, -0.11, -0.08];
    const pelvis2 = [0, -0.29, -0.04];
    add(headTop2, [0, 0.34, 0.04], 0.135, 0.13);
    add(headTop2, chin2, 0.1, 0.075);
    add(neck2, chest2, 0.065, chestR * 0.95);
    add(chest2, waist2, chestR, waistR);
    add(waist2, pelvis2, waistR, pelvR);
    addMirror([buttX, -0.32, -0.07], [buttX, -0.32, -0.07], buttR);
    addMirror([0.15 * pm, 0.12, -0.04], [0.15 * pm, 0.12, -0.04], 0.082 * pm);
    addBust(chest2, 1, 1);
    addGroin(pelvis2, 1, 1);
    const hip2 = [buttX * 1.05, -0.27, 0.02];
    const knee2 = [0.23, -0.03, 0.32];
    const ankle2 = [0.14, -0.35, 0.13];
    const toe2 = [0.16, -0.37, 0.24];
    addMirror(hip2, knee2, thighR, 0.082 * pm);
    addMirror(knee2, ankle2, 0.078 * pm, 0.052);
    addMirror(ankle2, toe2, 0.052, 0.042);
    const sh2 = [0.17 * pm, 0.12, -0.02];
    const el2 = [0.24 * pm, 0.07, 0.15];
    const hand2 = [0.13, 0.18, 0.31];
    addMirror(sh2, el2, armR, 0.052 * pm);
    addMirror(el2, hand2, 0.052 * pm, 0.048);
    return parts;
  }
  if (p === "sprawled") {
    const headTop2 = [0, 0.35, 0.09];
    const faceIn = [0, 0.28, 0.01];
    const neck2 = [0, 0.23, 0.08];
    const chest2 = [0, 0.1, 0.18];
    const waist2 = [0, -0.09, 0.15];
    const pelvis2 = [0, -0.26, 0.19];
    add(headTop2, [0, 0.32, 0.12], 0.135, 0.13);
    add(headTop2, faceIn, 0.095, 0.075);
    add(neck2, chest2, 0.065, chestR * 0.95);
    add(chest2, waist2, chestR, waistR);
    add(waist2, pelvis2, waistR, pelvR);
    addMirror([0.16 * pm, 0.13, 0.18], [0.14 * pm, 0.06, 0.2], 0.088 * pm);
    addMirror([buttX * 1.12, -0.29, 0.26], [buttX * 1.05, -0.25, 0.25], buttR * 1.12);
    addBust(chest2, -1, 1);
    addGroin(pelvis2, -1, 1);
    const hip2 = [buttX * 1.05, -0.27, 0.13];
    const knee2 = [0.2, -0.1, -0.07];
    const ankle2 = [0.15, -0.36, 0.05];
    const toe2 = [0.15, -0.4, -0.05];
    addMirror(hip2, knee2, thighR, 0.08 * pm);
    addMirror(knee2, ankle2, 0.075 * pm, 0.052);
    addMirror(ankle2, toe2, 0.05, 0.042);
    const sh2 = [0.17 * pm, 0.13, 0.14];
    const el2 = [0.23 * pm, -0.01, 0.04];
    const hand2 = [0.16, 0.18, -0.05];
    addMirror(sh2, el2, armR, 0.052 * pm);
    addMirror(el2, hand2, 0.052 * pm, 0.044);
    return parts;
  }
  const headTop = [0, 0.32, 0.11];
  const chin = [0, 0.22, 0.17];
  const neck = [0, 0.2, -0.02];
  const chest = [0, 0.08, -0.09];
  const waist = [0, -0.12, -0.11];
  const pelvis = [0, -0.3, -0.02];
  add(headTop, [0, 0.3, 0.06], 0.135, 0.13);
  add(headTop, chin, 0.1, 0.075);
  add(neck, chest, 0.065, chestR * 0.95);
  add(chest, waist, chestR, waistR);
  add(waist, pelvis, waistR, pelvR);
  addMirror([buttX, -0.33, -0.04], [buttX * 0.95, -0.35, -0.01], buttR);
  addMirror([0.15 * pm, 0.11, -0.05], [0.15 * pm, 0.11, -0.05], 0.082 * pm);
  addBust(chest, 1, 1);
  addGroin(pelvis, 1, 1);
  const hip = [buttX, -0.29, 0.04];
  const knee = [0.15, 0.03, 0.34];
  const ankle = [0.1, -0.26, 0.19];
  const toe = [0.1, -0.33, 0.27];
  addMirror(hip, knee, thighR, 0.082 * pm);
  addMirror(knee, ankle, 0.078 * pm, 0.052);
  addMirror(ankle, toe, 0.052, 0.042);
  const sh = [0.16 * pm, 0.11, -0.02];
  const el = [0.22 * pm, -0.06, 0.13];
  const hand = [0.12, -0.01, 0.29];
  addMirror(sh, el, armR, 0.052 * pm);
  addMirror(el, hand, 0.052 * pm, 0.044);
  return parts;
}
function evalMannequinDist(p, parts, k = 0.046) {
  let d = 10;
  for (let i = 0; i < parts.length; i++) {
    const dc = distCapsule(p, parts[i]);
    d = i === 0 ? dc : smin(d, dc, k);
  }
  return d;
}
function evalMannequinGrad(p, parts, k = 0.046) {
  const e = 9e-3;
  const dx = evalMannequinDist([p[0] + e, p[1], p[2]], parts, k) - evalMannequinDist([p[0] - e, p[1], p[2]], parts, k);
  const dy = evalMannequinDist([p[0], p[1] + e, p[2]], parts, k) - evalMannequinDist([p[0], p[1] - e, p[2]], parts, k);
  const dz = evalMannequinDist([p[0], p[1], p[2] + e], parts, k) - evalMannequinDist([p[0], p[1], p[2] - e], parts, k);
  return vNorm([dx, dy, dz]);
}
function findMannequinHitRadius(origin, dir, parts, skinPad, blendK) {
  const steps = 44;
  const rMax = 1.45;
  let rOutside = rMax;
  let rInside = -1;
  for (let s = steps; s >= 1; s--) {
    const r = s / steps * rMax;
    const pt = [origin[0] + dir[0] * r, origin[1] + dir[1] * r, origin[2] + dir[2] * r];
    if (evalMannequinDist(pt, parts, blendK) <= skinPad) {
      rInside = r;
      break;
    }
    rOutside = r;
  }
  if (rInside < 0) return 0;
  for (let k = 0; k < 6; k++) {
    const mid = (rInside + rOutside) * 0.5;
    const pt = [origin[0] + dir[0] * mid, origin[1] + dir[1] * mid, origin[2] + dir[2] * mid];
    if (evalMannequinDist(pt, parts, blendK) <= skinPad) {
      rInside = mid;
    } else {
      rOutside = mid;
    }
  }
  return rOutside;
}
function buildMidriffBellyMesh(vol, parts, build, predHipRatio) {
  const segU = 76;
  const segV = 60;
  const cols = segU + 1;
  const rows = segV + 1;
  const vCount = cols * rows;
  const spec = MIDRIFF_SPECS[build];
  const hipScale = clamp(0.62 + predHipRatio * 0.38, 0.86, 1.28);
  const hipFlare = spec.hipFlare * hipScale;
  const hasPrey = parts.length > 0 && vol.preyProg < 0.96;
  const tightness = hasPrey ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1) : 0;
  const skinPad = 0.042 + (1 - tightness) * 0.032;
  const fluidLin = vol.nonPreyFrac > 2e-3 ? Math.cbrt(vol.nonPreyFrac) : 0;
  const liqLin = vol.liquidFrac > 2e-3 ? Math.cbrt(vol.liquidFrac) : 0;
  const gasLin = vol.gasFrac > 2e-3 ? Math.cbrt(vol.gasFrac) : 0;
  const totalLin = vol.totalFrac > 2e-3 ? Math.cbrt(vol.totalFrac) : 0;
  const distension = clamp(totalLin * 0.95 + (hasPrey ? 0.55 : 0), 0, 1);
  const reliefFade = clamp(1 - distension * 1.45, 0, 1);
  let mOrigin = [0, -0.05, 0.18];
  let mHalfX = 0;
  let mHalfY = 0;
  let mMaxZ = 0;
  if (hasPrey) {
    let minX = 1e9, maxX = -1e9;
    let minY = 1e9, maxY = -1e9;
    let minZ = 1e9, maxZ = -1e9;
    for (const c of parts) {
      minX = Math.min(minX, c.a[0] - c.ra, c.b[0] - c.rb);
      maxX = Math.max(maxX, c.a[0] + c.ra, c.b[0] + c.rb);
      minY = Math.min(minY, c.a[1] - c.ra, c.b[1] - c.rb);
      maxY = Math.max(maxY, c.a[1] + c.ra, c.b[1] + c.rb);
      minZ = Math.min(minZ, c.a[2] - c.ra, c.b[2] - c.rb);
      maxZ = Math.max(maxZ, c.a[2] + c.ra, c.b[2] + c.rb);
    }
    mOrigin = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
    mHalfX = Math.max(0.16, (maxX - minX) * 0.5);
    mHalfY = Math.max(0.2, (maxY - minY) * 0.5);
    mMaxZ = maxZ;
  }
  const yTop = 0.6;
  const yBot = -0.58;
  const verts = new Array(vCount);
  const baseMidriffZ = new Float32Array(vCount);
  const swellMasks = new Float32Array(vCount);
  const edgeFade = new Float32Array(vCount);
  const navelAO = new Float32Array(vCount);
  navelAO.fill(1);
  for (let iv = 0; iv < rows; iv++) {
    const v = iv / segV;
    const t = 1 - 2 * v;
    const y = yBot + (1 - v) * (yTop - yBot);
    const ef = smoothstep(0, 0.085, v) * smoothstep(1, 0.915, v);
    const waistBell = Math.exp(-Math.pow((t - 0.16) / 0.52, 2));
    const hipCurve = smoothstep(0.12, -0.82, t);
    const ribFlare = smoothstep(0.45, 0.98, t) * 0.05;
    const widthMult = 1 - (1 - spec.waistPinch) * waistBell + (hipFlare - 1) * hipCurve + ribFlare;
    const localRx = spec.baseRx * widthMult;
    const lumbarSway = Math.exp(-Math.pow((t - 0.05) / 0.48, 2)) * 0.032;
    const gluteCurve = smoothstep(-0.25, -0.95, t) * 0.062;
    const upperBackCurve = smoothstep(0.35, 0.95, t) * 0.025;
    const localRzBack = spec.backDepth - lumbarSway + gluteCurve + upperBackCurve;
    const localRzFront = spec.frontDepth + smoothstep(0.45, 0.95, t) * 0.014 - smoothstep(-0.6, -1, t) * 0.02;
    for (let iu = 0; iu < cols; iu++) {
      const u = iu / segU;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const absX = Math.abs(sinT);
      const idx = iv * cols + iu;
      edgeFade[idx] = ef;
      const squircle = 1 + 0.065 * Math.pow(Math.sin(2 * theta), 2);
      let px = sinT * localRx * squircle;
      let py = y;
      const rzBase = cosT >= 0 ? localRzFront : localRzBack;
      let pz = cosT * rzBase * squircle;
      const frontFacing = smoothstep(0.05, 0.68, cosT);
      const backFacing = smoothstep(-0.15, -0.82, cosT);
      if (backFacing > 0.01) {
        const spineGroove = Math.exp(-Math.pow(sinT / 0.13, 2));
        pz += spineGroove * 0.016 * backFacing;
      }
      if (frontFacing > 0.01) {
        if (spec.paunch < 0.03) {
          pz -= 0.018 * Math.pow(Math.max(0, cosT), 2.5) * reliefFade;
        }
        if (spec.abDepth > 0) {
          const lineaAlba = Math.exp(-Math.pow(sinT / 0.115, 2)) * smoothstep(-0.28, 0.06, t) * smoothstep(1.02, 0.72, t);
          pz -= spec.abDepth * 0.78 * lineaAlba * frontFacing * reliefFade;
          const edgeX = 0.37 + 0.045 * clamp(t, -0.5, 0.85);
          const elevenLine = Math.exp(-Math.pow((absX - edgeX) / 0.092, 2)) * smoothstep(-0.6, -0.18, t) * smoothstep(0.96, 0.66, t);
          const rectusBand = smoothstep(0.045, 0.14, absX) * (1 - smoothstep(edgeX - 0.09, edgeX + 0.01, absX)) * smoothstep(-0.56, -0.12, t) * smoothstep(0.94, 0.64, t);
          pz += (rectusBand * spec.abDepth * 0.62 - elevenLine * spec.abDepth * 1.05) * frontFacing * reliefFade;
          if (spec.sixPack > 0) {
            const packLines = Math.exp(-Math.pow((t - 0.56) / 0.072, 2)) + Math.exp(-Math.pow((t - 0.22) / 0.072, 2)) + 0.72 * Math.exp(-Math.pow((t + 0.06) / 0.075, 2));
            pz -= packLines * rectusBand * spec.sixPack * frontFacing * reliefFade;
          }
        }
        if (spec.vLine > 0 && t < -0.15 && absX > 0.18 && absX < 0.82) {
          const vTargetT = -0.34 - (0.68 - absX) * 1.38;
          const vDist = t - vTargetT;
          const vWindow = smoothstep(0.18, 0.3, absX) * smoothstep(0.82, 0.66, absX) * smoothstep(-0.16, -0.36, t);
          const hipRidge = Math.exp(-Math.pow((vDist - 0.075) / 0.075, 2)) * 0.52;
          const vCrease = Math.exp(-Math.pow(vDist / 0.062, 2)) * 0.88;
          pz += (hipRidge - vCrease) * spec.vLine * vWindow * frontFacing * reliefFade;
        }
        if (spec.paunch > 0) {
          const paunchBell = Math.exp(-Math.pow((t + 0.28) / 0.44, 2)) * Math.pow(Math.max(0, cosT), 1.35);
          pz += spec.paunch * paunchBell;
          if (spec.paunch > 0.09) {
            const foldCrease = Math.exp(-Math.pow((t + 0.74) / 0.075, 2)) * Math.pow(Math.max(0, cosT), 1.2);
            pz -= foldCrease * 0.026;
            py -= paunchBell * 0.032;
          }
        }
      }
      if (spec.loveHandle > 0) {
        const sideMask = Math.pow(absX, 2.2) * Math.exp(-Math.pow((t + 0.12) / 0.46, 2));
        px += Math.sign(sinT) * spec.loveHandle * sideMask;
      }
      baseMidriffZ[idx] = pz;
      const vBell = smoothstep(0.95, 0.38, t) * smoothstep(-0.96, -0.42, t);
      const hBell = smoothstep(-0.22, 0.72, cosT);
      const swellMask = vBell * hBell;
      swellMasks[idx] = swellMask;
      if (swellMask > 2e-3 && (hasPrey || fluidLin > 0.01)) {
        const gravY = Math.exp(-Math.pow((t + 0.22 - gasLin * 0.14) / 0.56, 2));
        const fluidZ = fluidLin * (0.36 + liqLin * 0.08) * gravY * Math.pow(Math.max(0, cosT), 0.75);
        const fluidX = fluidLin * 0.13 * vBell * Math.max(0, cosT + 0.35);
        const fluidSagY = -liqLin * 0.085 * vBell * Math.max(0, cosT);
        let targetX = px + Math.sign(sinT) * fluidX * (0.35 + 0.65 * absX);
        let targetY = py + fluidSagY;
        let targetZ = pz + fluidZ * hBell;
        if (hasPrey) {
          const domeHalfX = Math.max(localRx, mHalfX * 1.14 + fluidLin * 0.16);
          const domeFrontZ = Math.max(targetZ, mMaxZ * 0.88 + fluidLin * 0.14);
          const domeRadY = Math.max(0.28, mHalfY * 1.06 + fluidLin * 0.14);
          const dyNorm = (py - mOrigin[1]) / domeRadY;
          const domeV = clamp(1 - dyNorm * dyNorm, 0, 1);
          const domeProfile = Math.sqrt(domeV);
          const domeZ = mOrigin[2] + (domeFrontZ - mOrigin[2]) * Math.pow(Math.max(0, cosT), 0.72) * domeProfile;
          const domeX = sinT * (localRx + (domeHalfX - localRx) * domeProfile * Math.max(0, cosT + 0.25));
          const domeBlend = clamp(swellMask * 1.25, 0, 1);
          targetX = targetX + (domeX - targetX) * domeBlend;
          targetZ = smax(targetZ, targetZ + (domeZ - targetZ) * domeBlend, 0.06);
          if (tightness > 0.06 && cosT > -0.1) {
            const rel = [targetX - mOrigin[0], targetY - mOrigin[1], targetZ - mOrigin[2]];
            const rBase = vLen(rel);
            if (rBase > 1e-4) {
              const dir = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase];
              const rHit = findMannequinHitRadius(mOrigin, dir, parts, skinPad, 0.048);
              if (rHit > 0) {
                const rPush = smax(rBase, rHit, 0.085);
                const rFinal = rBase + (rPush - rBase) * tightness * smoothstep(-0.1, 0.55, cosT) * clamp(vBell * 1.3, 0, 1);
                targetX = mOrigin[0] + dir[0] * rFinal;
                targetY = mOrigin[1] + dir[1] * rFinal;
                targetZ = mOrigin[2] + dir[2] * rFinal;
              }
            }
          }
        }
        px = targetX;
        py = targetY;
        pz = targetZ;
      }
      verts[idx] = [px, py, pz];
    }
  }
  if (hasPrey || fluidLin > 0.08) {
    const relaxPasses = hasPrey ? Math.round(9 + (1 - tightness) * 6) : 3;
    const tmp = new Array(vCount);
    for (let pass = 0; pass < relaxPasses; pass++) {
      for (let iv = 0; iv < rows; iv++) {
        for (let iu = 0; iu < cols; iu++) {
          const idx = iv * cols + iu;
          const w = swellMasks[idx];
          if (iv === 0 || iv === rows - 1 || w < 0.02) {
            tmp[idx] = verts[idx];
            continue;
          }
          const iuL = iu === 0 ? segU - 1 : iu - 1;
          const iuR = iu === segU ? 1 : iu + 1;
          const a = verts[iv * cols + iuL];
          const b = verts[iv * cols + iuR];
          const c = verts[(iv - 1) * cols + iu];
          const d = verts[(iv + 1) * cols + iu];
          const cur = verts[idx];
          const avg = [
            (a[0] + b[0] + c[0] + d[0]) * 0.25,
            (a[1] + b[1] + c[1] + d[1]) * 0.25,
            (a[2] + b[2] + c[2] + d[2]) * 0.25
          ];
          const blend = 0.44 * w;
          let nx = cur[0] + (avg[0] - cur[0]) * blend;
          let ny = cur[1] + (avg[1] - cur[1]) * blend;
          let nz = cur[2] + (avg[2] - cur[2]) * blend;
          if (hasPrey && tightness > 0.14 && w > 0.15) {
            const dist = evalMannequinDist([nx, ny, nz], parts, 0.048);
            if (dist < skinPad) {
              const g = evalMannequinGrad([nx, ny, nz], parts, 0.048);
              const push = (skinPad - dist) * clamp(tightness * 0.92, 0, 1) * w;
              nx += g[0] * push;
              ny += g[1] * push;
              nz += g[2] * push;
            }
          }
          tmp[idx] = [nx, ny, nz];
        }
      }
      for (let i = 0; i < vCount; i++) verts[i] = tmp[i];
    }
  }
  const navY = -0.14 - liqLin * 0.06;
  const navRx = spec.wideNavel ? 0.028 : 0.017;
  const navRy = spec.wideNavel ? 0.022 : 0.036;
  for (let i = 0; i < vCount; i++) {
    const pt = verts[i];
    if (pt[2] > 0.06) {
      const nx = pt[0] / navRx;
      const ny = (pt[1] - navY) / navRy;
      const r2 = nx * nx + ny * ny;
      if (r2 < 2.2) {
        const dimple = Math.exp(-r2 * 2.5);
        const hoodY = (pt[1] - (navY + navRy * 0.85)) / (navRy * 0.55);
        const hood = Math.exp(-(nx * nx * 0.8 + hoodY * hoodY) * 2) * 45e-4;
        const popOut = vol.totalFrac > 1.05;
        pt[2] += (popOut ? dimple * 9e-3 : -dimple * 0.016) + hood;
        navelAO[i] = popOut ? 1 : clamp(1 - dimple * 0.42, 0.58, 1);
      }
    }
  }
  const indices = new Uint16Array(segU * segV * 6);
  let ptr = 0;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = (iv + 1) * cols + iu;
      const d = c + 1;
      indices[ptr++] = a;
      indices[ptr++] = c;
      indices[ptr++] = b;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = d;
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
    const outZ = Math.max(0, verts[i][2] - baseMidriffZ[i]);
    stretch[i] = clamp(outZ * 3.2, 0, 1) * swellMasks[i];
  }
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
  for (let iv = 0; iv < rows; iv++) {
    const i0 = iv * cols;
    const i1 = iv * cols + segU;
    for (let c = 0; c < 3; c++) {
      const sum = normals[i0 * 3 + c] + normals[i1 * 3 + c];
      normals[i0 * 3 + c] = sum;
      normals[i1 * 3 + c] = sum;
    }
  }
  for (let iv = 0; iv < rows; iv++) {
    for (let iu = 0; iu < cols; iu++) {
      const idx = iv * cols + iu;
      const n = vNorm([normals[idx * 3], normals[idx * 3 + 1], normals[idx * 3 + 2]]);
      normals[idx * 3] = n[0];
      normals[idx * 3 + 1] = n[1];
      normals[idx * 3 + 2] = n[2];
      if (iv > 0 && iv < rows - 1) {
        const iuL = iu === 0 ? segU - 1 : iu - 1;
        const iuR = iu === segU ? 1 : iu + 1;
        const avg = [
          (verts[iv * cols + iuL][0] + verts[iv * cols + iuR][0] + verts[(iv - 1) * cols + iu][0] + verts[(iv + 1) * cols + iu][0]) * 0.25,
          (verts[iv * cols + iuL][1] + verts[iv * cols + iuR][1] + verts[(iv - 1) * cols + iu][1] + verts[(iv + 1) * cols + iu][1]) * 0.25,
          (verts[iv * cols + iuL][2] + verts[iv * cols + iuR][2] + verts[(iv - 1) * cols + iu][2] + verts[(iv + 1) * cols + iu][2]) * 0.25
        ];
        const lap = vSub(avg, verts[idx]);
        const concavity = Math.max(0, vDot(lap, n));
        ao[idx] = clamp(1 - concavity * 42, 0.5, 1) * navelAO[idx];
      } else {
        ao[idx] = navelAO[idx];
      }
    }
  }
  return { positions, normals, ao, stretch, edgeFade, indices };
}
function buildMannequinMesh(parts) {
  const posList = [];
  const normList = [];
  const aoList = [];
  const stretchList = [];
  const edgeList = [];
  const idxList = [];
  const segR = 14;
  const segH = 10;
  for (const cap of parts) {
    const baseIdx = posList.length / 3;
    const axis = vSub(cap.b, cap.a);
    const len = vLen(axis);
    const dir = len > 1e-4 ? vScale(axis, 1 / len) : [0, 1, 0];
    const ref = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const t1 = vNorm(vCross(dir, ref));
    const t2 = vNorm(vCross(dir, t1));
    for (let ih = 0; ih <= segH; ih++) {
      const f = ih / segH;
      let center;
      let ringR;
      let along;
      if (f < 0.25) {
        const ang = f / 0.25 * (Math.PI * 0.5);
        center = vSub(cap.a, vScale(dir, Math.cos(ang) * cap.ra));
        ringR = Math.sin(ang) * cap.ra;
        along = -Math.cos(ang);
      } else if (f > 0.75) {
        const ang = (f - 0.75) / 0.25 * (Math.PI * 0.5);
        center = vAdd(cap.b, vScale(dir, Math.sin(ang) * cap.rb));
        ringR = Math.cos(ang) * cap.rb;
        along = Math.sin(ang);
      } else {
        const mid = (f - 0.25) / 0.5;
        center = vAdd(cap.a, vScale(axis, mid));
        ringR = cap.ra + (cap.rb - cap.ra) * mid;
        along = 0;
      }
      for (let ir = 0; ir <= segR; ir++) {
        const th = ir / segR * Math.PI * 2;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const radDir = [t1[0] * c + t2[0] * s, t1[1] * c + t2[1] * s, t1[2] * c + t2[2] * s];
        const pt = vAdd(center, vScale(radDir, ringR));
        const n = vNorm(vAdd(radDir, vScale(dir, along)));
        posList.push(pt[0], pt[1], pt[2]);
        normList.push(n[0], n[1], n[2]);
        aoList.push(0.95);
        stretchList.push(0);
        edgeList.push(1);
      }
    }
    const stride = segR + 1;
    for (let ih = 0; ih < segH; ih++) {
      for (let ir = 0; ir < segR; ir++) {
        const a = baseIdx + ih * stride + ir;
        const b = a + 1;
        const c = baseIdx + (ih + 1) * stride + ir;
        const d = c + 1;
        idxList.push(a, b, c, b, d, c);
      }
    }
  }
  return {
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    ao: new Float32Array(aoList),
    stretch: new Float32Array(stretchList),
    edgeFade: new Float32Array(edgeList),
    indices: new Uint16Array(idxList)
  };
}
var MESH_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aAo;
attribute float aStretch;
attribute float aEdgeFade;

uniform float uYaw;
uniform float uAspect;
uniform float uTime;
uniform float uJiggle;
uniform float uStruggle;

varying vec3 vWorldPos;
varying vec3 vNorm;
varying float vAo;
varying float vStretch;
varying float vEdgeFade;

void main() {
  vec3 p = aPos;
  float frontMask = smoothstep(-0.05, 0.35, p.z) * aEdgeFade;
  float breath = sin(uTime * 1.9) * 0.008;
  float jig = uJiggle * sin(uTime * 15.0) * 0.036;
  p.z += breath * frontMask;
  p.y -= jig * frontMask;
  if (uStruggle > 0.05) {
    p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.0055 * uStruggle * frontMask;
  }

  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;
  vEdgeFade = aEdgeFade;

  float camZ = 2.42;
  float nearP = 0.5;
  float farP = 6.0;
  float fovScale = 1.95;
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

  // Raking high side-top sculptural key light + warm back-rim light
  // makes athletic 11-lines, V-line, navel, and stretched prey bulges pop in crisp 3D relief!
  vec3 lKey = normalize(vec3(-0.80, 0.58, 0.28));
  vec3 lRim = normalize(vec3(0.84, -0.18, -0.22));
  vec3 lBounce = normalize(vec3(0.25, -0.85, 0.35));

  float nDotL = dot(n, lKey);
  float diff = clamp(nDotL, 0.0, 1.0);
  float wrapDiff = clamp((nDotL + 0.24) / 1.24, 0.0, 1.0);
  float rimDiff = pow(clamp(dot(n, lRim), 0.0, 1.0), 1.6);
  float bounceDiff = clamp(dot(n, lBounce), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);

  if (uPassMode > 0.5 && uPassMode < 1.5) {
    float depthShade = clamp(0.76 + vWorldPos.z * 0.52, 0.52, 1.15);
    vec3 mDark = uPreyTint * vec3(0.32, 0.25, 0.36);
    vec3 mLight = mix(vec3(0.92, 0.78, 0.84), uPreyTint, 0.55);
    vec3 mBase = mix(mDark, mLight, wrapDiff);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45;
    mBase += vec3(0.18, 0.14, 0.22) * bounceDiff * 0.22;
    mBase *= depthShade;
    mBase += vec3(0.98, 0.90, 0.95) * fresnel * 0.28;
    gl_FragColor = vec4(mBase, 1.0);
    return;
  }

  vec3 valleyTint = mix(uSkinDark * vec3(0.82, 0.66, 0.64), vec3(1.0), vAo);
  vec3 deepShadow = uSkinDark * vec3(0.78, 0.68, 0.68);
  vec3 skin = mix(deepShadow, uSkinMid, smoothstep(0.0, 0.52, wrapDiff));
  skin = mix(skin, uSkinLight, smoothstep(0.36, 0.98, diff) * 0.90);
  float sssBand = exp(-nDotL * nDotL * 7.2) * 0.24;
  skin = mix(skin, uSkinLight * 1.06, vStretch * 0.22);
  vec3 shaded = skin * valleyTint + vec3(0.92, 0.32, 0.24) * sssBand * vAo;
  shaded += uSkinMid * rimDiff * 0.22 * vAo;
  shaded += uSkinDark * bounceDiff * 0.14;

  vec3 halfV = normalize(lKey + v);
  float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 26.0);
  shaded += vec3(1.0, 0.96, 0.92) * spec * (0.06 + clamp(uFill, 0.0, 1.2) * 0.06 + vStretch * 0.08);
  shaded += uSkinLight * fresnel * 0.09;

  if (uFill > 1.0) {
    shaded += vec3(0.92, 0.22, 0.34) * fresnel * 0.28;
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.016 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.012;
    float liqY = mix(-0.48, 0.42, clamp(uAcid * 0.38 + clamp(uFill, 0.0, 1.1) * 0.48, 0.08, 0.90)) + wave;
    vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
    bool isBack = uPassMode < 2.5;
    if (vWorldPos.y < liqY && (uFill > 0.02 || uAcid > 0.3)) {
      float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
      vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
      gl_FragColor = vec4(liq, (isBack ? 0.18 : (0.32 + fresnel * 0.28)) * vEdgeFade);
    } else {
      vec3 rimCol = mix(shaded, uSkinLight, 0.35);
      gl_FragColor = vec4(rimCol, (isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade);
    }
    return;
  }

  // Smooth studio crop fade at top underbust and bottom hip edges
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
var savedYaw = 0;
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
  const predHipRatio = clamp((state.character.hipSize || 92) / predHeight / 0.557, 0.8, 1.4);
  const spec = MIDRIFF_SPECS[resolvedBuild];
  const stomachPrey = state.items.filter((i) => i.organ === "stomach" && i.type === "Prey");
  const activePrey = stomachPrey.map((item) => ({
    item,
    remL: Math.max(0, item.volume * (1 - clamp(item.progress / 100, 0, 1)))
  })).filter((entry) => entry.remL >= 0.4).slice(0, 3);
  const refL = Math.max(45, t.capacityL * 0.85);
  const fillFrac = clamp(t.fillPct / 100, 0, 1.45);
  const mannequinParts = [];
  const mannequinDraws = [];
  let totalPreySolidL = 0;
  let weightedProgSum = 0;
  let maxStruggle = 0;
  const scales = activePrey.map((e) => clamp(Math.cbrt(e.remL / refL) * 0.96, 0.36, 1.24));
  const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1;
  activePrey.forEach((entry, idx) => {
    const { item, remL } = entry;
    const sc = scales[idx];
    totalPreySolidL += remL;
    weightedProgSum += clamp(item.progress / 100, 0, 1) * remL;
    if (item.lifeState !== "dead" && !item.sleeping && !item.hold) {
      maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1));
    }
    const baseZ = spec.frontDepth * 0.65 + sc * 0.16;
    const depthY = -0.05 + ((item.depthPct ?? 50) - 50) / 280;
    let offset = [0, depthY, baseZ];
    if (activePrey.length === 2) {
      const spreadX = 0.18 * avgScale;
      offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.03 : -0.02)];
    } else if (activePrey.length >= 3) {
      const spreadX = 0.21 * avgScale;
      if (idx === 0) offset = [0, depthY + 0.09 * avgScale, baseZ + 0.06];
      else if (idx === 1) offset = [-spreadX, depthY - 0.05 * avgScale, baseZ - 0.02];
      else offset = [spreadX, depthY - 0.05 * avgScale, baseZ - 0.02];
    }
    const profile = buildPreyBodyProfile(item);
    const parts = buildPosedMannequin(item.posture, sc, offset, profile);
    mannequinParts.push(...parts);
    const mGl = uploadMesh(gl, buildMannequinMesh(parts));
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
  const bellyMeshData = buildMidriffBellyMesh(volBreakdown, mannequinParts, resolvedBuild, predHipRatio);
  const bellyGl = uploadMesh(gl, bellyMeshData);
  if (!bellyGl) return null;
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
  let jiggle = 0;
  let dragging = false;
  let moved = false;
  let lastX = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = false;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    if (Math.abs(dx) > 3) moved = true;
    lastX = e.clientX;
    targetYaw = clamp(targetYaw + dx * 0.012, -1.65, 1.65);
    curYaw = targetYaw;
    savedYaw = curYaw;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = "grab";
    if (!moved) jiggle = 1;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  const buildLabel = resolvedBuild.charAt(0).toUpperCase() + resolvedBuild.slice(1);
  const hint = document.createElement("div");
  hint.className = "bt2-empty";
  hint.style.textAlign = "center";
  hint.style.marginTop = "4px";
  hint.textContent = `3D Midriff (${buildLabel}) \xB7 Drag to rotate \xB7 Tap to jiggle`;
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
    overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(9,11,18,0.97);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:12px;";
    const topBar = document.createElement("div");
    topBar.style.cssText = "width:100%;max-width:460px;display:flex;align-items:center;justify-content:space-between;gap:8px;";
    const modeBar = document.createElement("div");
    modeBar.style.cssText = "display:flex;gap:6px;";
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
    const closeFs = document.createElement("button");
    closeFs.type = "button";
    closeFs.className = "bt2-btn";
    closeFs.textContent = "\u2715 Close";
    closeFs.addEventListener("click", exitFullscreen);
    topBar.append(modeBar, closeFs);
    const sidePx = Math.min(Math.floor(window.innerWidth - 24), Math.floor(window.innerHeight - 130), 540);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(sidePx * dpr);
    canvas.height = Math.round(sidePx * 1.1 * dpr);
    canvas.style.maxWidth = `${sidePx}px`;
    canvas.style.width = `${sidePx}px`;
    canvas.style.height = `${Math.round(sidePx * 1.1)}px`;
    canvas.style.borderRadius = "16px";
    const fsHint = document.createElement("div");
    fsHint.style.cssText = "font-size:12px;color:rgba(255,255,255,0.65);text-align:center;";
    fsHint.textContent = `${t.sizeLabel} (${Math.round(t.fillPct)}%) \xB7 ${buildLabel} build \xB7 Drag to rotate`;
    overlay.append(topBar, canvas, fsHint);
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
    jiggle *= 0.92;
    if (jiggle < 5e-3) jiggle = 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.055, 0.06, 0.088, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.enable(gl.CULL_FACE);
    gl.uniform1f(locYaw, curYaw);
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
    } else {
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
