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
var MIDRIFF_VERT_COUNT = 2790;
var MIDRIFF_QUANT = 1e4;
var MIDRIFF_MIN_Y = -0.47938;
var MIDRIFF_MAX_Y = 0.47938;
var MIDRIFF_BASIS_B64 = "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";
var MIDRIFF_INDICES_B64 = "NQHrBkgINQFICCwH6wYqACME6wYjBEgISAgjBCIASAgiAOkGLAdICOkGLAfpBjQBdwKAA0kIdwJJCNkCLQCBA0kILQBJCIADLgDZAkkILgBJCIEDXAJ7B0oIXAJKCJ0HewdbAuoGewfqBkoISgjqBiUASgglACQEnQdKCCQEnQckBCwAXgHtBksIXgFLCCIF7QYnAMkE7QbJBEsISwjJBBUASwgVAJoHIgVLCJoHIgWaB1QBdgLMBkwIdgJMCJ8HzAZ1AiIEzAYiBEwITAgiBCAATAggANMEnwdMCNMEnwfTBCkASgGCA00ISgFNCOIHggMrAJ4HggOeB00ITQieBw4ATQgOAH0D4gdNCH0D4gd9A00BWgHGBE4IWgFOCG0ExgQPAIQDxgSEA04ITgiEAx4ATggeAOYGbQROCOYGbQTmBlsBWwHmBk8IWwFPCIMG5gYeAIgF5gaIBU8ITwiIBSQATwgkAJsHgwZPCJsHgwabB1wBSAHXAlAISAFQCHwG1wIdACUE1wIlBFAIUAglBCMAUAgjADQGfAZQCDQGfAY0BkkBhwI4BlEIhwJRCA8EOAYoAIIFOAaCBVEIUQiCBQsAUQgLAMgEDwRRCMgEDwTIBH8CNAHpBlIINAFSCHQG6QYiACYE6QYmBFIIUggmBBwAUggcACEEdAZSCCEEdAYhBDMBYQIVBlMIYQJTCDEGcAJnA1MIcAJTCBUGdgIWBlMIdgJTCGcDGwA3BlMIGwBTCBYGGQAxBlMIGQBTCDcGMgGDBVQIMgFUCBgFgwUXAIMDgwWDA1QIVAiDAxIAVAgSAOIGGAVUCOIGGAXiBjEBWwKEB1UIWwJVCOoGhAdiAs4EhAfOBFUIVQjOBBQAVQgUANsC6gZVCNsC6gbbAiUAXAGbB1YIXAFWCMkFJAA2BlYIJABWCJsHGADJBVYIGABWCDYGMwEhBFcIMwFXCMQFIQQcAC0GIQQtBlcIVwgtBhcAVwgXAIMFxAVXCIMFxAWDBTIBcwJqBVgIcwJYCOMGagV0AtYCagXWAlgIWAjWAhoAWAgaAH4F4wZYCH4F4wZ+BRYAcQISBFkIcQJZCBEEcwLjBlkIcwJZCBIEFgDMBFkIFgBZCOMGLQCAA1kILQBZCMwEdwIRBFkIdwJZCIADYgINBloIYgJaCM4EDQZhAjEGDQYxBloIWggxBhkAWggZANIEzgRaCNIEzgTSBBQANQErCFsINQFbCOsGKwhgAi4GKwguBlsIWwguBhMAWwgTAIcF6wZbCIcF6waHBSoAYAK0BFwIYAJcCC4GtARfAh4EtAQeBFwIXAgeBBAAXAgQAOgGLgZcCOgGLgboBhMASQE0Bl0ISQFdCDgHNAYjANgCNAbYAl0IXQjYAg8AXQgPAMYEOAddCMYEOAfGBFoBgAKABV4IgAJeCLcEEQDaAl4IEQBeCIAFLwA5CF4ILwBeCNoChQIUBl4IhQJeCDkIggK3BF4IggJeCBQGdAIcBl8IdAJfCNYCHAaDAjMGHAYzBl8IXwgzBiEAXwghANQE1gJfCNQE1gLUBBoAhQI5CGAIhQJgCOQGLwDsBmAILwBgCDkIDADkBmAIDABgCOwGMQHiBmEIMQFhCGYE4gYSADAG4gYwBmEIYQgwBg0AYQgNAIQFZgRhCIQFZgSEBTABTQF9A2IITQFiCMkDfQMOAM0EfQPNBGIIYgjNBAgAYggIAMcEyQNiCMcEyQPHBEwBRgEeBWMIRgFjCB8FTAF/A2MITAFjCB4FBwCgB2MIBwBjCH8DHQDXAmMIHQBjCKAHSAEfBWMISAFjCNcCMAGEBWQIMAFkCMIDhAUNAKEHhAWhB2QIZAihBwYAZAgGAOUGwgNkCOUGwgPlBi8BfwLIBGUIfwJlCBMEyAQLACAEyAQgBGUIZQggBBEAZQgRAIAFEwRlCIAFEwSABYACXwIMBGYIXwJmCB4EDAReAn8FDAR/BWYIZgh/BQoAZggKAM8EHgRmCM8EHgTPBBAATAHHBGcITAFnCH8DCADVBGcICABnCMcEBwB/A2cIBwBnCNUEhAJpA2gIhAJoCC8GaQOFAuQGaQPkBmgIaAjkBgwAaAgMANwCLwZoCNwCLwbcAgUAeAI4CGkIeAJpCIEFOAh3AtkCOAjZAmkIaQjZAi4AaQguAMoFgQVpCMoFgQXKBQQAXQIuCGoIXQJqCB8ELghcAp0HLgidB2oIagidBywAaggsADIGHwRqCDIGHwQyBgMAgwLUBmsIgwJrCDMG1AaEAi8G1AYvBmsIawgvBgUAawgFACcEMwZrCCcEMwYnBCEArQJHCGwIrQJsCDoGRwilAu4GRwjuBmwIbAjuBjEAbAgxAO8GOgZsCO8GOgbvBjAAXgJhA20IXgJtCH8FYQNdAh8EYQMfBG0IbQgfBAMAbQgDANEEfwVtCNEEfwXRBAoANwHQBG4INwFuCBcD0AQAADkG0AQ5Bm4Ibgg5BgEAbggBAIUFFwNuCIUFFwOFBTYBSwF+A28ISwFvCOEHfgMCANYEfgPWBG8IbwjWBCsAbwgrAIID4QdvCIID4QeCA0oBLwHlBnAILwFwCNED5QYGACgE5QYoBHAIcAgoBAAAcAgAANAE0QNwCNAE0QPQBDcBNgGFBXEINgFxCBoDAQCFA3EIAQBxCIUFCQDKA3EICQBxCIUDSwFpBHEISwFxCMoDRQEaA3EIRQFxCGkEvwIoBnIIvwJyCNcEvgIsBnIIvgJyCCgGMwDXBHIIMwByCCwG0AIkBnMI0AJzCIYDyAIpBHMIyAJzCCQGMgCGA3MIMgBzCCkEyAJ5BXQIyAJ0CCkEeQW/AtcEeQXXBHQIdAjXBDMAdAgzACoEKQR0CCoEKQQqBDIAMgAqBHUIMgB1CCsEKgQzANgEKgTYBHUIdQjYBDYAdQg2ACwEKwR1CCwEKwQsBDUAtQIpBnYItQJ2CIwFtAKZB3YItAJ2CCkGNwCMBXYINwB2CJkH1QKPB3cI1QJ3CN0CzwKHA3cIzwJ3CI8HNADdAncINAB3CIcD0AKGA3gI0AJ4CHgFMgArBHgIMgB4CIYDNQCIA3gINQB4CCsENACHA3gINAB4CIgDzwJ4BXgIzwJ4CIcDrAI7BnkIrAJ5CCYGOwY8AN4COwbeAnkIeQjeAjgAeQg4AC0EJgZ5CC0EJgYtBMcCxwItBHoIxwJ6CCUGLQQ4AN8CLQTfAnoIegjfAjkAegg5ANoEJQZ6CNoEJQbaBL0CpALwBnsIpAJ7CEYI8AY9AIkD8AaJA3sIewiJAzoAewg6ANsERgh7CNsERgjbBLwCvALbBHwIvAJ8CJYH2wQ6AIoD2wSKA3wIfAiKAzsAfAg7AI0Flgd8CI0FlgeNBbMCswKNBX0IswJ9CCoGjQU7AC4EjQUuBH0IfQguBDwAfQg8ADsGKgZ9CDsGKgY7BqwCvQLaBH4IvQJ+CJUHOQCiB34IOQB+CNoEngKVB34IngJ+CKIHPADcBH8IPAB/CN4C3ARKAPEG3ATxBn8IfwjxBj8Afwg/AOAC3gJ/COAC3gLgAjgAnQKjB4AInQKACMUEowdGAI4FoweOBYAIgAiOBUUAgAhFAPIGxQSACPIGxQTyBqMCOADgAoEIOACBCN8C4AI/APMG4ALzBoEIgQjzBkAAgQhAAIsD3wKBCIsD3wKLAzkA1ALhAoII1AKCCHMD4QJHADwG4QI8BoIIggg8BkYAgghGAKMHcwOCCKMHcwOjB50CuwLdBIMIuwKDCJMH3QRCAOIC3QTiAoMIgwjiAkEAgwhBAC8EkweDCC8EkwcvBMYCPQCPBYQIPQCECIkDjwVLAKQHjwWkB4QIhAikB0gAhAhIAIwDiQOECIwDiQOMAzoAsgKQBYUIsgKFCHkDkAVDAI0DkAWNA4UIhQiNA0IAhQhCAN0EeQOFCN0EeQPdBLsCOgCMA4YIOgCGCIoDjANIAKUHjAOlB4YIhgilB0kAhghJADAEigOGCDAEigMwBDsAqwI9BocIqwKHCOEGPQZEADEEPQYxBIcIhwgxBEMAhwhDAJAF4QaHCJAF4QaQBbICOwAwBIgIOwCICC4EMARJAOMCMATjAogIiAjjAkoAiAhKANwELgSICNwELgTcBDwAowLyBokIowKJCHsD8gZFAN4E8gbeBIkIiQjeBEQAiQhEAD0GewOJCD0GewM9BqsCSgCOA4oISgCKCPEGjgNYAJEFjgORBYoIigiRBU0AighNAPQG8QaKCPQG8Qb0Bj8ARgA/BosIRgCLCI4FPwZUADIEPwYyBIsIiwgyBFMAiwhTAJIFjgWLCJIFjgWSBUUAPwD0BowIPwCMCPMG9AZNAJMF9AaTBYwIjAiTBU4AjAhOAKcH8waMCKcH8wanB0AARwD1Bo0IRwCNCDwG9QZVAN8E9QbfBI0IjQjfBFQAjQhUAD8GPAaNCD8GPAY/BkYAQgCPA44IQgCOCOICjwNQAPYGjwP2Bo4Ijgj2Bk8AjghPAOQC4gKOCOQC4gLkAkEASwAzBI8ISwCPCKQHMwRZAEAGMwRABo8IjwhABlYAjwhWAKgHpAePCKgHpAeoB0gAQwA0BJAIQwCQCI0DNARRAKkHNASpB5AIkAipB1AAkAhQAI8DjQOQCI8DjQOPA0IASACoB5EISACRCKUHqAdWAEEGqAdBBpEIkQhBBlcAkQhXAOUCpQeRCOUCpQflAkkARADgBJIIRACSCDEE4ARSAOYC4ATmApIIkgjmAlEAkghRADQEMQSSCDQEMQQ0BEMASQDlApMISQCTCOMC5QJXAPcG5QL3BpMIkwj3BlgAkwhYAI4D4wKTCI4D4wKOA0oARQCSBZQIRQCUCN4EkgVTAJADkgWQA5QIlAiQA1IAlAhSAOAE3gSUCOAE3gTgBEQAQACnB5UIQACVCD4GpwdOAOEEpwfhBJUIlQjhBEwAlQhMAEIGPgaVCEIGPgZCBj4AWACqB5YIWACWCJEFqgdmADUEqgc1BJYIlgg1BFsAlghbAJQFkQWWCJQFkQWUBU0AVADiBJcIVACXCDIE4gRiAOcC4gTnApcIlwjnAmEAlwhhADYEMgSXCDYEMgQ2BFMATQCUBZgITQCYCJMFlAVbADcElAU3BJgImAg3BFwAmAhcAEMGkwWYCEMGkwVDBk4AVQCVBZkIVQCZCN8ElQVjAJEDlQWRA5kImQiRA2IAmQhiAOIE3wSZCOIE3wTiBFQAUACrB5oIUACaCPYGqwdeAJYFqweWBZoImgiWBV0AmghdAPgG9gaaCPgG9gb4Bk8AWQDoApsIWQCbCEAG6AJnAOME6ALjBJsImwjjBGQAmwhkAEQGQAabCEQGQAZEBlYAUQDpApwIUQCcCKkH6QJfAEUG6QJFBpwInAhFBl4AnAheAKsHqQecCKsHqQerB1AAVgBEBp0IVgCdCEEGRAZkAOQERAbkBJ0InQjkBGUAnQhlAPkGQQadCPkGQQb5BlcAUgCSA54IUgCeCOYCkgNgAPoGkgP6Bp4Ingj6Bl8AnghfAOkC5gKeCOkC5gLpAlEAVwD5Bp8IVwCfCPcG+QZlAJcF+QaXBZ8InwiXBWYAnwhmAKoH9wafCKoH9waqB1gAUwA2BKAIUwCgCJADNgRhAKwHNgSsB6AIoAisB2AAoAhgAJIDkAOgCJIDkAOSA1IATgBDBqEITgChCOEEQwZcAJMDQwaTA6EIoQiTA1oAoQhaAOUE4QShCOUE4QTlBEwAXADmBKIIXACiCJMD5gRqAK0H5gStB6IIogitB2gAoghoAJQDkwOiCJQDkwOUA1oAZgBGBqMIZgCjCDUERgZ0AOoCRgbqAqMIowjqAmkAowhpADgENQSjCDgENQQ4BFsAYgCVA6QIYgCkCOcClQNwAPsGlQP7BqQIpAj7Bm8ApAhvAOsC5wKkCOsC5wLrAmEAWwA4BKUIWwClCDcEOARpAOwCOATsAqUIpQjsAmoApQhqAOYENwSlCOYENwTmBFwAYwA5BKYIYwCmCJEDOQRxAK4HOQSuB6YIpgiuB3AApghwAJUDkQOmCJUDkQOVA2IAXgBHBqcIXgCnCJYFRwZsADoERwY6BKcIpwg6BGsApwhrAJgFlgWnCJgFlgWYBV0AZwD8BqgIZwCoCOME/AZ1AJYD/AaWA6gIqAiWA3IAqAhyAOcE4wSoCOcE4wTnBGQAXwD9BqkIXwCpCEUG/QZtAOgE/QboBKkIqQjoBGwAqQhsAEcGRQapCEcGRQZHBl4AZADnBKoIZACqCOQE5wRyAJcD5wSXA6oIqgiXA3MAqghzAJkF5ASqCJkF5ASZBWUAYACvB6sIYACrCPoGrwduAJoFrweaBasIqwiaBW0AqwhtAP0G+garCP0G+gb9Bl8AZQCZBawIZQCsCJcFmQVzADsEmQU7BKwIrAg7BHQArAh0AEYGlwWsCEYGlwVGBmYAYQDrAq0IYQCtCKwH6wJvAEgG6wJIBq0IrQhIBm4ArQhuAK8HrAetCK8HrAevB2AAbwD+Bq4IbwCuCEgG/gZ9AOkE/gbpBK4IrgjpBHwArgh8AEkGSAauCEkGSAZJBm4AagCYA68IagCvCK0HmAN4AEoGmANKBq8IrwhKBnYArwh2ALAHrQevCLAHrQewB2gAdADqBLAIdACwCOoC6gSCAP8G6gT/BrAIsAj/BncAsAh3AO0C6gKwCO0C6gLtAmkAcACxB7EIcACxCPsGsQd+AJsFsQebBbEIsQibBX0AsQh9AP4G+waxCP4G+wb+Bm8AaQDtArIIaQCyCOwC7QJ3AAAH7QIAB7IIsggAB3gAsgh4AJgD7AKyCJgD7AKYA2oAcQDuArMIcQCzCK4H7gJ/AEsG7gJLBrMIswhLBn4Aswh+ALEHrgezCLEHrgexB3AAbADrBLQIbAC0CDoE6wR6AO8C6wTvArQItAjvAnkAtAh5ADwEOgS0CDwEOgQ8BGsAdQCcBbUIdQC1CJYDnAWDALIHnAWyB7UItQiyB4AAtQiAAJkDlgO1CJkDlgOZA3IAbQCdBbYIbQC2COgEnQV7AJoDnQWaA7YItgiaA3oAtgh6AOsE6AS2COsE6ATrBGwAcgCZA7cIcgC3CJcDmQOAALMHmQOzB7cItwizB4EAtwiBAD0ElwO3CD0ElwM9BHMAbgBJBrgIbgC4CJoFSQZ8AD4ESQY+BLgIuAg+BHsAuAh7AJ0FmgW4CJ0FmgWdBW0AcwA9BLkIcwC5CDsEPQSBAPACPQTwArkIuQjwAoIAuQiCAOoEOwS5COoEOwTqBHQA6gC0B7oI6gC6COwEtAeQALUHtAe1B7oIugi1B5EAugiRAPEC7AS6CPEC7ATxAukAfQCeBbsIfQC7COkEngWMAD8EngU/BLsIuwg/BIsAuwiLAO0E6QS7CO0E6QTtBHwA7ABNBrwI7AC8CEwGTQaGAO4ETQbuBLwIvAjuBIQAvAiEAO8ETAa8CO8ETAbvBOsA6QDxAr0I6QC9CPAE8QKRAJ8F8QKfBb0IvQifBYUAvQiFAKAF8AS9CKAF8ASgBe0AfgBOBr4IfgC+CJsFTgaNAPEETgbxBL4IvgjxBIwAvgiMAJ4FmwW+CJ4FmwWeBX0A7QCgBb8I7QC/CAEHoAWFAKEFoAWhBb8IvwihBYYAvwiGAE0GAQe/CE0GAQdNBuwAfwACB8AIfwDACEsGAgeOAKIFAgeiBcAIwAiiBY0AwAiNAE4GSwbACE4GSwZOBn4AegCbA8EIegDBCO8CmwOJALYHmwO2B8EIwQi2B4gAwQiIAPIC7wLBCPIC7wLyAnkAewBABMIIewDCCJoDQASKAPMCQATzAsIIwgjzAokAwgiJAJsDmgPCCJsDmgObA3oAfADtBMMIfADDCD4E7QSLAJwD7QScA8MIwwicA4oAwwiKAEAEPgTDCEAEPgRABHsAkAC3B8QIkADECLUHtweeAE8GtwdPBsQIxAhPBp8AxAifAPQCtQfECPQCtQf0ApEA8ABBBMUI8ADFCJ0DQQSbAJ4DQQSeA8UIxQieA5oAxQiaAJ8DnQPFCJ8DnQOfA+8AhgBQBsYIhgDGCO4EUAaVAEIEUAZCBMYIxghCBJMAxgiTAPIE7gTGCPIE7gTyBIQAkQD0AscIkQDHCJ8F9AKfAPME9ALzBMcIxwjzBJQAxwiUAKMFnwXHCKMFnwWjBYUA8QD0BMgI8QDICEME9AScAEQE9AREBMgIyAhEBJsAyAibAEEEQwTICEEEQwRBBPAAhQCjBckIhQDJCKEFowWUAPUEowX1BMkIyQj1BJUAyQiVAFAGoQXJCFAGoQVQBoYA8gCkBcoI8gDKCPYEpAWdAPcEpAX3BMoIygj3BJwAygicAPQE9gTKCPQE9gT0BPEA9AC4B8sI9ADLCFEGuAeYAAMHuAcDB8sIywgDB5cAywiXAAQHUQbLCAQHUQYEB/MA9gD1AswI9gDMCAUH9QKZALkH9QK5B8wIzAi5B5gAzAiYALgHBQfMCLgHBQe4B/QA7wCfA80I7wDNCKADnwOaAPYCnwP2As0IzQj2ApkAzQiZAPUCoAPNCPUCoAP1AvYAxAAHB84IxADOCAYHBwfFAPcCBwf3As4Izgj3Aq4AzgiuAPgCBgfOCPgCBgf4ArQAWgCUA88IWgDPCKEDlANoALoHlAO6B88Izwi6B8QAzwjEAFIGoQPPCFIGoQNSBsMAxAAGB9AIxADQCFIGBge0AAgHBgcIB9AI0AgIB7oA0Ai6AKUFUgbQCKUFUgalBcMATADlBNEITADRCPgE5QRaAKED5QShA9EI0QihA8MA0QjDAPkE+ATRCPkE+AT5BKEA+gBTBtII+gDSCLsHUwaWAAkHUwYJB9II0ggJB48A0giPAAoHuwfSCAoHuwcKB/UAwwClBdMIwwDTCPkEpQW6AKYFpQWmBdMI0wimBcAA0wjAAPoE+QTTCPoE+QT6BKEA9QAKB9QI9QDUCLwHCgePAAsHCgcLB9QI1AgLB6MA1AijAFQGvAfUCFQGvAdUBvgANgD7BNUINgDVCCwE+wSnAPkC+wT5AtUI1Qj5AqYA1QimAEUELATVCEUELARFBDUA+QAMB9YI+QDWCPwEDAeHAA0HDAcNB9YI1ggNB5YA1giWAFMG/ATWCFMG/ARTBvoAPgBCBtcIPgDXCFUGQgZMAPgEQgb4BNcI1wj4BKEA1wihAP0EVQbXCP0EVQb9BKIAtQBWBtgItQDYCL0HVgarAP4EVgb+BNgI2Aj+BKkA2AipAP8EvQfYCP8EvQf/BLcApwCiA9kIpwDZCPkCogOtAA4HogMOB9kI2QgOB6wA2QisAPoC+QLZCPoC+QL6AqYAoQD6BNoIoQDaCP0E+gTAAKcF+gSnBdoI2ginBTcA2gg3AKgF/QTaCKgF/QSoBaIAtwD/BNsItwDbCKMD/wSpAL4H/wS+B9sI2wi+B6UA2wilAL8HowPbCL8HowO/B7sAsQCkA9wIsQDcCAAFpAOvAFcGpANXBtwI3AhXBqsA3AirAFYGAAXcCFYGAAVWBrUAvQDAB90IvQDdCKkFwAe1AL0HwAe9B90I3Qi9B7cA3Qi3AKoFqQXdCKoFqQWqBaoAqgCqBd4IqgDeCA8HqgW3AKMDqgWjA94I3gijA7sA3gi7ABAHDwfeCBAHDwcQB6QAwQABBd8IwQDfCMEHAQWxAAAFAQUABd8I3wgABbUA3wi1AMAHwQffCMAHwQfAB70ArQDCB+AIrQDgCA4HwgezAKsFwgerBeAI4AirBbIA4AiyABEHDgfgCBEHDgcRB6wAnAKmB+EInALhCEUIpgc+AFUGpgdVBuEI4QhVBqIA4QiiAEYERQjhCEYERQhGBMUCvAATB+IIvADiCBIHEwfBAMEHEwfBB+II4gjBB70A4gi9AMMHEgfiCMMHEgfDB8IAsACsBeMIsADjCEcErAWqAA8HrAUPB+MI4wgPB6QA4wikABQHRwTjCBQHRwQUB7YAwgDDB+QIwgDkCEgEwwe9AKkFwwepBeQI5AipBaoA5AiqAKwFSATkCKwFSASsBbAAswBYBuUIswDlCKsFWAa5AEkEWAZJBOUI5QhJBLgA5Qi4AK0FqwXlCK0FqwWtBbIAzgKmA+YIzgLmCJAHpgOwAEcEpgNHBOYI5ghHBLYA5gi2AFkGkAfmCFkGkAdZBqoC0wL7AucI0wLnCHQD+wLCAEgE+wJIBOcI5whIBLAA5wiwAKYDdAPnCKYDdAOmA84C/ACnA+gI/ADoCFoGpwO/APwCpwP8AugI6Aj8Ar4A6Ai+AP0CWgboCP0CWgb9AvsANgDZBOkINgDpCPsE2QQ3AKcF2QSnBekI6QinBcAA6QjAAKgD+wTpCKgD+wSoA6cArQCiA+oIrQDqCMQHogOnAKgDogOoA+oI6gioA8AA6gjAAKYFxAfqCKYFxAemBboAswDCB+sIswDrCFsGwgetAMQHwgfEB+sI6wjEB7oA6wi6AAgHWwbrCAgHWwYIB7QAswBbBuwIswDsCFgGWwa0APgCWwb4AuwI7Aj4Aq4A7AiuAP4CWAbsCP4CWAb+ArkA/AAVB+0I/ADtCKcDFQf9AEoEFQdKBO0I7QhKBKgA7QioAEsEpwPtCEsEpwNLBL8AaACwB+4IaADuCLoHsAd2AFwGsAdcBu4I7ghcBsUA7gjFAAcHugfuCAcHugcHB8QA9wD/Au8I9wDvCKkD/wLGAEwE/wJMBO8I7whMBKgA7wioAEoEqQPvCEoEqQNKBP0A6wDvBPAI6wDwCF0G7wSEAAIF7wQCBfAI8AgCBcYA8AjGAP8CXQbwCP8CXQb/AvcANACIA/EINADxCKUDiAM1AEUEiANFBPEI8QhFBKYA8QimAAADpQPxCAADpQMAA7wApgD6AvIIpgDyCAAD+gKsABYH+gIWB/II8ggWB8EA8gjBABMHAAPyCBMHAAMTB7wAsQABBfMIsQDzCAMFAQXBABYHAQUWB/MI8wgWB6wA8wisABEHAwXzCBEHAwURB7IArwCkA/QIrwD0CKoDpAOxAAMFpAMDBfQI9AgDBbIA9AiyAK0FqgP0CK0FqgOtBbgA+QCrA/UI+QD1CAQFqwOvAKoDqwOqA/UI9QiqA7gA9Qi4AE0EBAX1CE0EBAVNBPsA/gCuBfYI/gD2CMUHrgXqAAEDrgUBA/YI9ggBA4EA9giBALMHxQf2CLMHxQezB4AA7gACA/cI7gD3CE4EAgP+AMUHAgPFB/cI9wjFB4AA9wiAALIHTgT3CLIHTgSyB4MAyQAFBfgIyQD4CE8EBQXOAMYHBQXGB/gI+AjGB80A+AjNAFAETwT4CFAETwRQBMgAygCvBfkIygD5CAYFrwXPAAMDrwUDA/kI+QgDA84A+QjOAAUFBgX5CAUFBgUFBckAywBeBvoIywD6CLAFXgbQAKwDXgasA/oI+gisA88A+gjPAK8FsAX6CK8FsAWvBcoAzAAXB/sIzAD7CF8GFwfRAFEEFwdRBPsI+whRBNAA+wjQAF4GXwb7CF4GXwZeBssAzgAEA/wIzgD8CMYHBAPTALEFBAOxBfwI/AixBdIA/AjSAMcHxgf8CMcHxgfHB80AzwCtA/0IzwD9CAMDrQPUAGAGrQNgBv0I/QhgBtMA/QjTAAQDAwP9CAQDAwMEA84A0ABSBP4I0AD+CKwDUgTVABgHUgQYB/4I/ggYB9QA/gjUAK0DrAP+CK0DrAOtA88A0QAHBf8I0QD/CFEEBwXWAMgHBwXIB/8I/wjIB9UA/wjVAFIEUQT/CFIEUQRSBNAA0gCxBQAJ0gAACbIFsQXTAGAGsQVgBgAJAAlgBtQAAAnUABkHsgUACRkHsgUZB9cA1AAYBwEJ1AABCRkHGAfVAMgHGAfIBwEJAQnIB9YAAQnWAAUDGQcBCQUDGQcFA9cAyQBPBAIJyQACCRoHTwTIAGEGTwRhBgIJAglhBqMAAgmjAAsHGgcCCQsHGgcLB48AvgAGAwMJvgADCRsHBgPbAFMEBgNTBAMJAwlTBNgAAwnYABwHGwcDCRwHGwccB4cAvwCuAwQJvwAECfwCrgPcAGIGrgNiBgQJBAliBtsABAnbAAYD/AIECQYD/AIGA74AxgAHAwUJxgAFCUwEBwPdALMFBwOzBQUJBQmzBdoABQnaAFQETAQFCVQETARUBKgAqABUBAYJqAAGCUsEVATaALQFVAS0BQYJBgm0BdwABgncAK4DSwQGCa4DSwSuA78AhwAcBwcJhwAHCQ0HHAfYAFUEHAdVBAcJBwlVBNkABwnZAGMGDQcHCWMGDQdjBpYAhADyBAgJhAAICQIF8gSTAFYE8gRWBAgJCAlWBN0ACAndAAcDAgUICQcDAgUHA8YAjwAJBwkJjwAJCRoHCQeWAGMGCQdjBgkJCQljBtkACQnZAAgFGgcJCQgFGgcIBckA3AAdBwoJ3AAKCWIGHQfnAAgDHQcIAwoJCgkIA+YACgnmAGQGYgYKCWQGYgZkBtsA2gC1BQsJ2gALCbQFtQXlAMkHtQXJBwsJCwnJB+cACwnnAB0HtAULCR0HtAUdB9wAngBlBgwJngAMCU8GZQbhAAkFZQYJBQwJDAkJBeIADAniAB4HTwYMCR4HTwYeB58A3QDKBw0J3QANCbMFygfoAMsHygfLBw0JDQnLB+UADQnlALUFswUNCbUFswW1BdoAnwAeBw4JnwAOCfMEHgfiAK8DHgevAw4JDgmvA98ADgnfAAoF8wQOCQoF8wQKBZQA2wBkBg8J2wAPCVMEZAbmAGYGZAZmBg8JDwlmBuMADwnjAFcEUwQPCVcEUwRXBNgAkwBYBBAJkwAQCVYEWATeAAkDWAQJAxAJEAkJA+gAEAnoAMoHVgQQCcoHVgTKB90AlQC2BREJlQARCUIEtgXgAAoDtgUKAxEJEQkKA94AEQneAFgEQgQRCVgEQgRYBJMAlAAKBRIJlAASCfUECgXfALADCgWwAxIJEgmwA+AAEgngALYF9QQSCbYF9QS2BZUA2ABXBBMJ2AATCVUEVwTjAGcGVwRnBhMJEwlnBuQAEwnkAAsFVQQTCQsFVQQLBdkA2QALBRQJ2QAUCQgFCwXkALcFCwW3BRQJFAm3BcoAFAnKAAYFCAUUCQYFCAUGBckAgQABAxUJgQAVCfACAQPqAOwEAQPsBBUJFQnsBOkAFQnpALED8AIVCbED8AKxA4IAeADMBxYJeAAWCUoGzAfsAEwGzAdMBhYJFglMBusAFgnrAGgGSgYWCWgGSgZoBnYAggCxAxcJggAXCf8GsQPpAPAEsQPwBBcJFwnwBO0AFwntAB8H/wYXCR8H/wYfB3cAdwAfBxgJdwAYCQAHHwftAAEHHwcBBxgJGAkBB+wAGAnsAMwHAAcYCcwHAAfMB3gAjAAMBRkJjAAZCT8EDAXwAJ0DDAWdAxkJGQmdA+8AGQnvAFkEPwQZCVkEPwRZBIsAjQC4BRoJjQAaCfEEuAXxAEMEuAVDBBoJGglDBPAAGgnwAAwF8QQaCQwF8QQMBYwAjgBpBhsJjgAbCaIFaQbyAPYEaQb2BBsJGwn2BPEAGwnxALgFogUbCbgFogW4BY0AiQALAxwJiQAcCbYHCwP0AFEGCwNRBhwJHAlRBvMAHAnzAM0HtgccCc0HtgfNB4gAigCyAx0JigAdCfMCsgP2AAUHsgMFBx0JHQkFB/QAHQn0AAsD8wIdCQsD8wILA4kAiwBZBB4JiwAeCZwDWQTvAKADWQSgAx4JHgmgA/YAHgn2ALIDnAMeCbIDnAOyA4oAqwBqBh8JqwAfCf4Eagb6ALsHaga7Bx8JHwm7B/UAHwn1AA0F/gQfCQ0F/gQNBakAqQANBSAJqQAgCb4HDQX1ALwHDQW8ByAJIAm8B/gAIAn4AM4HvgcgCc4HvgfOB6UArwCrAyEJrwAhCVcGqwP5APwEqwP8BCEJIQn8BPoAIQn6AGoGVwYhCWoGVwZqBqsAuQAOBSIJuQAiCUkEDgX8AFoGDgVaBiIJIglaBvsAIgn7AE0ESQQiCU0ESQRNBLgAuQD+AiMJuQAjCQ4F/gKuAAwD/gIMAyMJIwkMA/0AIwn9ABUHDgUjCRUHDgUVB/wAxQDPByQJxQAkCfcCzwf3AKkDzwepAyQJJAmpA/0AJAn9AAwD9wIkCQwD9wIMA64AdgBoBiUJdgAlCVwGaAbrAF0GaAZdBiUJJQldBvcAJQn3AM8HXAYlCc8HXAbPB8UAhwAMByYJhwAmCRsHDAf5AAQFDAcEBSYJJgkEBfsAJgn7AP0CGwcmCf0CGwf9Ar4AxwDQBycJxwAnCbMD0AeQALQH0Ae0BycJJwm0B+oAJwnqAK4FswMnCa4FswOuBf4AkgC1AygJkgAoCbQDtQPHALMDtQOzAygJKAmzA/4AKAn+AAIDtAMoCQIDtAMCA+4A3gANAykJ3gApCQkDDQMGAQ4DDQMOAykJKQkOAwcBKQkHAVoECQMpCVoECQNaBOgA5QDRByoJ5QAqCckH0Qf/ALYD0Qe2AyoJKgm2AwgBKgkIAbcDyQcqCbcDyQe3A+cA3wC4AysJ3wArCbADuAMFASAHuAMgBysJKwkgBwQBKwkEAVsEsAMrCVsEsANbBOAA4wBrBiwJ4wAsCWcGawYBAVwEawZcBCwJLAlcBAABLAkAASEHZwYsCSEHZwYhB+QA5AAhBy0J5AAtCbcFIQcAAWwGIQdsBi0JLQlsBssALQnLALAFtwUtCbAFtwWwBcoA5wC3Ay4J5wAuCQgDtwMIAV0EtwNdBC4JLgldBAkBLgkJAQ8DCAMuCQ8DCAMPA+YA4QAPBS8J4QAvCQkFDwUDAbkFDwW5BS8JLwm5BQIBLwkCAboFCQUvCboFCQW6BeIA6ABaBDAJ6AAwCcsHWgQHAbkDWgS5AzAJMAm5A/8AMAn/ANEHywcwCdEHywfRB+UA5gAPAzEJ5gAxCWYGDwMJARAFDwMQBTEJMQkQBQEBMQkBAWsGZgYxCWsGZgZrBuMA4ABbBDIJ4AAyCQoDWwQEASIHWwQiBzIJMgkiBwYBMgkGAQ0DCgMyCQ0DCgMNA94A4gC6BTMJ4gAzCa8DugUCAbsFugW7BTMJMwm7BQUBMwkFAbgDrwMzCbgDrwO4A98AAwEPBTQJAwE0CW0GDwXhABEFDwURBTQJNAkRBQsBNAkLAW4GbQY0CW4GbQZuBgwB4QBlBjUJ4QA1CREFZQaeAG8GZQZvBjUJNQlvBgoBNQkKAbwFEQU1CbwFEQW8BQsBngC3BzYJngA2CW8GtweQANAHtwfQBzYJNgnQB8cANgnHALoDbwY2CboDbwa6AwoBkgC7AzcJkgA3CbUDuwOgANIHuwPSBzcJNwnSBwoBNwkKAboDtQM3CboDtQO6A8cAnAASBTgJnAA4CUQEEgUSARMFEgUTBTgJOAkTBREBOAkRAV4ERAQ4CV4ERAReBJsAmADTBzkJmAA5CQMH0wcOAdQH0wfUBzkJOQnUBw0BOQkNASMHAwc5CSMHAwcjB5cAmwBeBDoJmwA6CZ4DXgQRAV8EXgRfBDoJOglfBBABOgkQAbwDngM6CbwDngO8A5oAmgC8AzsJmgA7CfYCvAMQAb0DvAO9AzsJOwm9Aw8BOwkPARAD9gI7CRAD9gIQA5kAnQC9BTwJnQA8CfcEvQUTAb4FvQW+BTwJPAm+BRIBPAkSARIF9wQ8CRIF9wQSBZwAmQAQAz0JmQA9CbkHEAMPAREDEAMRAz0JPQkRAw4BPQkOAdMHuQc9CdMHuQfTB5gADwG+Az4JDwE+CREDvgMWAdUHvgPVBz4JPgnVBxUBPgkVARIDEQM+CRIDEQMSAw4BEgG/BT8JEgE/CRMFvwUZAWAEvwVgBD8JPwlgBBgBPwkYARQFEwU/CRQFEwUUBREBDgESA0AJDgFACdQHEgMVASQHEgMkB0AJQAkkBxQBQAkUAdYH1AdACdYH1AfWBw0BEQEUBUEJEQFBCV8EFAUYAb8DFAW/A0EJQQm/AxcBQQkXAWEEXwRBCWEEXwRhBBABEAFhBEIJEAFCCb0DYQQXARMDYQQTA0IJQgkTAxYBQgkWAb4DvQNCCb4DvQO+Aw8BEwFwBkMJEwFDCb4FcAYaARUFcAYVBUMJQwkVBRkBQwkZAb8FvgVDCb8FvgW/BRIBoADXB0QJoABECdIH1wciAXEG1wdxBkQJRAlxBgsBRAkLAbwF0gdECbwF0ge8BQoBIgHABUUJIgFFCXEGwAUjASUHwAUlB0UJRQklBwwBRQkMAW4GcQZFCW4GcQZuBgsBZwFyBkYJZwFGCWIEcgYrAcEFcgbBBUYJRgnBBSoBRgkqAcIFYgRGCcIFYgTCBWYBaQEUA0cJaQFHCcMFFAMmAdgHFAPYB0cJRwnYByUBRwklAdkHwwVHCdkHwwXZB2gBagHAA0gJagFICXMGwAMnARUDwAMVA0gJSAkVAyYBSAkmARQDcwZICRQDcwYUA2kBbAFjBEkJbAFJCSYHYwQoAcEDYwTBA0kJSQnBAycBSQknAcADJgdJCcADJgfAA2oBbQEWBUoJbQFKCRYDFgUpAWQEFgVkBEoJSglkBCgBSgkoAWMEFgNKCWMEFgNjBGwBawEnB0sJawFLCdoHJwcsASgHJwcoB0sJSwkoByQBSwkkASkH2gdLCSkH2gcpB24BZgHCBUwJZgFMCWUEwgUqARcFwgUXBUwJTAkXBSkBTAkpARYFZQRMCRYFZQQWBW0BLAEqB00JLAFNCSgHKgcuAdsHKgfbB00JTQnbBy0BTQktASsHKAdNCSsHKAcrByQBcAF1Bk4JcAFOCRkFdQY4AXYGdQZ2Bk4JTgl2BjsBTgk7ARgDGQVOCRgDGQUYA28BcgHDA08JcgFPCXcGwwM8AcQDwwPEA08JTwnEAz0BTwk9AWcEdwZPCWcEdwZnBHEBbwEYA1AJbwFQCRoFGAM7AdwHGAPcB1AJUAncBzoBUAk6Ad0HGgVQCd0HGgXdB3MBcwHdB1EJcwFRCS0H3Qc6Ad4H3QfeB1EJUQneBzwBUQk8AcMDLQdRCcMDLQfDA3IBdAEuB1IJdAFSCcUFLgc5AXgGLgd4BlIJUgl4BjgBUgk4AXUGxQVSCXUGxQV1BnABOQEvB1MJOQFTCXgGLwc/ARsFLwcbBVMJUwkbBT4BUwk+AXkGeAZTCXkGeAZ5BjgBOAF5BlQJOAFUCXYGeQY+ARwFeQYcBVQJVAkcBUEBVAlBARkDdgZUCRkDdgYZAzsBPAHFA1UJPAFVCcQDxQNCAd8HxQPfB1UJVQnfB0MBVQlDAWgExANVCWgExANoBD0BOwEZA1YJOwFWCdwHGQNBAXoGGQN6BlYJVgl6BkABVglAAeAH3AdWCeAH3AfgBzoBOgHgB1cJOgFXCd4H4AdAAXsG4Ad7BlcJVwl7BkIBVwlCAcUD3gdXCcUD3gfFAzwBRQFpBFgJRQFYCcYDaQRLAeEHaQThB1gJWAnhB0oBWAlKAccDxgNYCccDxgPHA0QBRAHHA1kJRAFZCcgDxwNKAeIHxwPiB1kJWQniB00BWQlNAcYFyANZCcYFyAPGBUcBRwHGBVoJRwFaCR0FxgVNAckDxgXJA1oJWgnJA0wBWglMAR4FHQVaCR4FHQUeBUYBdAFqBFsJdAFbCS4HagRuASkHagQpB1sJWwkpByQBWwkkATAHLgdbCTAHLgcwBzkBJAErB1wJJAFcCTAHKwctAeMHKwfjB1wJXAnjBz8BXAk/AS8HMAdcCS8HMAcvBzkBCQCLBV0JCQBdCcoDAgB+A10JAgBdCYsFSwHKA10JSwFdCX4DUAHlB14JUAFeCeQH5QdWAX0G5Qd9Bl4JXgl9Bl4BXgleAX4G5AdeCX4G5Ad+Bl0BXwHLA18JXwFfCSAFywNSAcwDywPMA18JXwnMA1MBXwlTAWsEIAVfCWsEIAVrBGABYAFrBGAJYAFgCccFawRTARsDawQbA2AJYAkbA1EBYAlRARwDxwVgCRwDxwUcA2UBZQEcA2EJZQFhCX8GHANRAeYHHAPmB2EJYQnmB1ABYQlQAecHfwZhCecHfwbnB2EBZAExB2IJZAFiCSEFMQdPATIHMQcyB2IJYgkyB1IBYglSAcsDIQViCcsDIQXLA18BTwEzB2MJTwFjCTIHMwdVAcgFMwfIBWMJYwnIBVgBYwlYAc0DMgdjCc0DMgfNA1IBUwFsBGQJUwFkCRsDbARZATQHbAQ0B2QJZAk0B1cBZAlXAR0DGwNkCR0DGwMdA1EBUgHNA2UJUgFlCcwDzQNYAegHzQPoB2UJZQnoB1kBZQlZAWwEzANlCWwEzANsBFMBXQF+BmYJXQFmCYAGfgZeASIFfgYiBWYJZgkiBVQBZglUAYEGgAZmCYEGgAaBBk4BUQEdA2cJUQFnCeYHHQNXAYIGHQOCBmcJZwmCBlYBZwlWAeUH5gdnCeUH5gflB1ABYgGFBmgJYgFoCYQGhQZhAecHhQbnB2gJaAnnB1ABaAlQAeQHhAZoCeQHhAbkB10BXQGABmkJXQFpCYQGgAZOAYYGgAaGBmkJaQmGBmMBaQljATUHhAZpCTUHhAY1B2IBIQEjBWoJIQFqCW4EIwVnAWIEIwViBGoJagliBGYBaglmAW8EbgRqCW8EbgRvBCABHAE2B2sJHAFrCYcGNgdpAcMFNgfDBWsJawnDBWgBawloAYgGhwZrCYgGhwaIBhsBHQHpB2wJHQFsCTcH6QdqAXMG6QdzBmwJbAlzBmkBbAlpATYHNwdsCTYHNwc2BxwBHgEeA20JHgFtCeoHHgNsASYHHgMmB20JbQkmB2oBbQlqAekH6gdtCekH6gfpBx0BHwHOA24JHwFuCR8DzgNtARYDzgMWA24JbgkWA2wBbglsAR4DHwNuCR4DHwMeAx4BIAFvBG8JIAFvCc8DbwRmAWUEbwRlBG8JbwllBG0BbwltAc4DzwNvCc4DzwPOAx8BPQFoBHAJPQFwCXAEaARDASADaAQgA3AJcAkgA1UBcAlVATMHcARwCTMHcAQzB08BcQFnBHEJcQFxCSEDZwQ9AXAEZwRwBHEJcQlwBE8BcQlPATEHIQNxCTEHIQMxB2QBpAJ3A3IJpAJyCfAGxAJxBHIJxAJyCXcDPQDwBnIJPQByCXEExgIvBHMJxgJzCd8GQQAiA3MJQQBzCS8ESwCPBXMJSwBzCSIDPQBxBHMJPQBzCY8FxALfBnMJxAJzCXEEQQDkAnQJQQB0CSID5AJPADkH5AI5B3QJdAk5B1kAdAlZADMEIgN0CTMEIgMzBEsATwD4BnUJTwB1CTkH+AZdAMsF+AbLBXUJdQnLBWcAdQlnAOgCOQd1CegCOQfoAlkAXQCYBXYJXQB2CcsFmAVrAHIEmAVyBHYJdglyBHUAdgl1APwGywV2CfwGywX8BmcAawA8BHcJawB3CXIEPAR5ACMDPAQjA3cJdwkjA4MAdwmDAJwFcgR3CZwFcgScBXUA7gBOBHgJ7gB4CesHTgSDACMDTgQjA3gJeAkjA3kAeAl5APIC6wd4CfIC6wfyAogAiADNB3kJiAB5CesHzQfzANADzQfQA3kJeQnQA5IAeQmSALQD6wd5CbQD6we0A+4A8wAEB3oJ8wB6CdADBAeXADoHBAc6B3oJegk6B6AAegmgALsD0AN6CbsD0AO7A5IAlwAjB3sJlwB7CToHIwcNAewHIwfsB3sJewnsByIBewkiAdcHOgd7CdcHOgfXB6AADQHWB3wJDQF8CewH1gcUATsH1gc7B3wJfAk7ByMBfAkjAcAF7Ad8CcAF7AfABSIBGwGIBn0JGwF9CYkGiAZoATwHiAY8B30JfQk8BywBfQksAScHiQZ9CScHiQYnB2sBaAHZB34JaAF+CTwH2QclAe0H2QftB34JfgntBy4BfgkuASoHPAd+CSoHPAcqBywBqQKKBn8JqQJ/CRwEigZ1AT0HigY9B38Jfwk9B3YBfwl2AT4HHAR/CT4HHAQ+B6ICugIkBYAJugKACXoDeAEdBIAJeAGACSQFuQJ6A4AJuQKACR0EwwKSB4EJwwKBCXMEzQLSA4EJzQKBCZIHdwFzBIEJdwGBCdIDwwJzBIIJwwKCCXgDcwR3AXQEcwR0BIIJggl0BHgBggl4ASQFeAOCCSQFeAMkBboCdwF1BIMJdwGDCXQEdQR6AXYEdQR2BIMJgwl2BHsBgwl7ASUFdASDCSUFdAQlBXgBsQLMBYQJsQKECZcHfAF9BYQJfAGECcwFsAKXB4QJsAKECX0FzAK8BIUJzAKFCdMD0gIkA4UJ0gKFCbwEeQHTA4UJeQGFCSQDzALTA4YJzAKGCZEHeQHUA4YJeQGGCdMDegF1BIYJegGGCdQDdwHSA4YJdwGGCXUEzQKRB4YJzQKGCdIDrwLABIcJrwKHCc0FwATCAncEwAR3BIcJhwl3BH0Bhwl9Ae4HzQWHCe4HzQXuB4EBwgIaBIgJwgKICXcEGgS4AicFGgQnBYgJiAknBX4BiAl+Ae8HdwSICe8HdwTvB30BqAJ6BYkJqAKJCYsGegXBAngEegV4BIkJiQl4BH8BiQl/AfAHiwaJCfAHiwbwB4IBwQLBBIoJwQKKCXgEwQS3AigFwQQoBYoJigkoBYABigmAAfEHeASKCfEHeATxB38BtwLDBIsJtwKLCSgFwwSvAs0FwwTNBYsJiwnNBYEBiwmBASUDKAWLCSUDKAUlA4ABuALCBIwJuAKMCScFoQI/B4wJoQKMCcIEfgEnBYwJfgGMCT8HgQHuB40JgQGNCdUD7gd9AfIH7gfyB40JjQnyB4QBjQmEAc4F1QONCc4F1QPOBY4BoALEBI4JoAKOCUAHxASnAowGxASMBo4JjgmMBooBjgmKAXkEQAeOCXkEQAd5BIsBfQHvB48JfQGPCfIH7wd+ASYD7wcmA48JjwkmA4UBjwmFAc8F8gePCc8F8gfPBYQB1AJDCJAJ1AKQCeECQwigAkAHQwhAB5AJkAlAB4sBkAmLAUEH4QKQCUEH4QJBB0cAwAJ1A5EJwAKRCXoEdQPLAtYDdQPWA5EJkQnWA4YBkQmGAUIHegSRCUIHegRCB4cBggHwB5IJggGSCXsE8Ad/AfMH8AfzB5IJkgnzB4wBkgmMAdAFewSSCdAFewTQBY8BtgInBpMJtgKTCSkFJwbAAnoEJwZ6BJMJkwl6BIcBkwmHAfQHKQWTCfQHKQX0B4gBfwHxB5QJfwGUCfMH8QeAAScD8QcnA5QJlAknA40BlAmNAdEF8weUCdEF8wfRBYwBrgJ7BZUJrgKVCdIFewW2AikFewUpBZUJlQkpBYgBlQmIASgD0gWVCSgD0gUoA4kBgAElA5YJgAGWCScDJQOBAdUDJQPVA5YJlgnVA44BlgmOAY0GJwOWCY0GJwONBo0BpwKYB5cJpwKXCYwGmAeuAtIFmAfSBZcJlwnSBYkBlwmJAdcDjAaXCdcDjAbXA4oBjgHOBZgJjgGYCUQHzgWEAdMFzgXTBZgJmAnTBZEBmAmRAdgDRAeYCdgDRAfYA5sBiwF5BJkJiwGZCSsFeQSKAXwEeQR8BJkJmQl8BJcBmQmXAfUHKwWZCfUHKwX1B5gBhAHPBZoJhAGaCdMFzwWFAY4GzwWOBpoJmgmOBpIBmgmSAdkD0wWaCdkD0wXZA5EBRwBBB5sJRwCbCfUGQQeLASsFQQcrBZsJmwkrBZgBmwmYAdQF9QabCdQF9QbUBVUAhwFCB5wJhwGcCfYHQgeGAUUHQgdFB5wJnAlFB5MBnAmTASwF9gecCSwF9gcsBZQBjwHQBZ0JjwGdCfcH0AWMAdUF0AXVBZ0JnQnVBZkBnQmZAdoD9wedCdoD9wfaA5wBiAH0B54JiAGeCSkD9AeHAfYH9Af2B54Jngn2B5QBngmUAdYFKQOeCdYFKQPWBZUBjAHRBZ8JjAGfCdUF0QWNAY8G0QWPBp8JnwmPBpoBnwmaAdsD1QWfCdsD1QXbA5kBiQEoA6AJiQGgCdwDKAOIASkDKAMpA6AJoAkpA5UBoAmVAZAG3AOgCZAG3AOQBpYBjQGNBqEJjQGhCY8GjQaOAUQHjQZEB6EJoQlEB5sBoQmbAX0EjwahCX0EjwZ9BJoBigHXA6IJigGiCXwE1wOJAdwD1wPcA6IJogncA5YBogmWAUYHfASiCUYHfARGB5cBhQEqBaMJhQGjCY4GKgWDAS0FKgUtBaMJowktBZABowmQASoDjgajCSoDjgYqA5IBmwHYA6QJmwGkCS4F2AORAd0D2APdA6QJpAndA54BpAmeAUcHLgWkCUcHLgVHB6gBmAH1B6UJmAGlCSsD9QeXAfgH9Qf4B6UJpQn4B6QBpQmkAdcFKwOlCdcFKwPXBaUBkQHZA6YJkQGmCd0D2QOSAX4E2QN+BKYJpgl+BJ8BpgmfAUgH3QOmCUgH3QNIB54BVQDUBacJVQCnCZUF1AWYASsD1AUrA6cJpwkrA6UBpwmlAX8ElQWnCX8ElQV/BGMAlAEsBagJlAGoCdgFLAWTAS8FLAUvBagJqAkvBaABqAmgASwD2AWoCSwD2AUsA6EBnAHaA6kJnAGpCdkF2gOZAd4D2gPeA6kJqQneA6YBqQmmAUkH2QWpCUkH2QVJB6kBlQHWBaoJlQGqCZEG1gWUAdgF1gXYBaoJqgnYBaEBqgmhAd8DkQaqCd8DkQbfA6IBmQHbA6sJmQGrCd4D2wOaAYAE2wOABKsJqwmABKcBqwmnAUoH3gOrCUoH3gNKB6YBlgGQBqwJlgGsCUsHkAaVAZEGkAaRBqwJrAmRBqIBrAmiAYEESwesCYEESweBBKMBmgF9BK0JmgGtCYAEfQSbAS4FfQQuBa0JrQkuBagBrQmoAfkHgAStCfkHgAT5B6cBlwFGB64JlwGuCfgHRgeWAUsHRgdLB64JrglLB6MBrgmjATAF+AeuCTAF+AcwBaQBkgEqA68JkgGvCX4EKgOQAS0DKgMtA68JrwktA50BrwmdAZIGfgSvCZIGfgSSBp8BnwGSBrAJnwGwCfoHkgadAZMGkgaTBrAJsAmTBqoBsAmqAYIE+gewCYIE+geCBKwBqAFHB7EJqAGxCS4DRweeAUwHRwdMB7EJsQlMB6sBsQmrATEFLgOxCTEFLgMxBbUBpQHXBbIJpQGyCZQG1wWkAdoF1wXaBbIJsgnaBbEBsgmxAeADlAayCeADlAbgA7IBngFIB7MJngGzCUwHSAefAfoHSAf6B7MJswn6B6wBswmsATIFTAezCTIFTAcyBasBoQEsA7QJoQG0CeEDLAOgAS8DLAMvA7QJtAkvA60BtAmtAZUG4QO0CZUG4QOVBq4BqQFJB7UJqQG1CeIDSQemAU0HSQdNB7UJtQlNB7MBtQmzATMF4gO1CTMF4gMzBbYBogHfA7YJogG2CYME3wOhAeED3wPhA7YJtgnhA64BtgmuAU4HgwS2CU4HgwROB68BpgFKB7cJpgG3CU0HSgenAfsHSgf7B7cJtwn7B7QBtwm0ATQFTQe3CTQFTQc0BbMBowGBBLgJowG4CTUFgQSiAYMEgQSDBLgJuAmDBK8BuAmvAfwHNQW4CfwHNQX8B7ABpwH5B7kJpwG5CfsH+QeoAS4D+QcuA7kJuQkuA7UBuQm1AdsF+we5CdsF+wfbBbQBpAEwBboJpAG6CdoFMAWjATUFMAU1BboJugk1BbABugmwATAD2gW6CTAD2gUwA7EBsQEwA7sJsQG7CeMDMAOwATEDMAMxA7sJuwkxA70Buwm9AZYG4wO7CZYG4wOWBr4BrAGCBLwJrAG8CdwFggSqAYQEggSEBLwJvAmEBLcBvAm3Af0H3AW8Cf0H3AX9B7kBtQExBb0JtQG9CZcGMQWrATYFMQU2Bb0JvQk2BbgBvQm4ATIDlwa9CTIDlwYyA8IBsgHgA74JsgG+CYUE4AOxAeMD4APjA74JvgnjA74Bvgm+AU8HhQS+CU8HhQRPB78BqwEyBb8JqwG/CTYFMgWsAdwFMgXcBb8JvwncBbkBvwm5ATMDNgW/CTMDNgUzA7gBcQA0A8AJcQDACe4CNAOyAYUENAOFBMAJwAmFBL8BwAm/AVAH7gLACVAH7gJQB38ArgGVBsEJrgHBCVEHlQatAZgGlQaYBsEJwQmYBroBwQm6AYYEUQfBCYYEUQeGBLsBtgEzBcIJtgHCCVIHMwWzATcFMwU3BcIJwgk3BcABwgnAATUDUgfCCTUDUgc1A8MBrwFOB8MJrwHDCf4HTgeuAVEHTgdRB8MJwwlRB7sBwwm7ATgF/gfDCTgF/gc4BbwBswE0BcQJswHECTcFNAW0Ad0FNAXdBcQJxAndBcEBxAnBATYDNwXECTYDNwU2A8ABsAH8B8UJsAHFCTED/AevAf4H/Af+B8UJxQn+B7wBxQm8Ad4FMQPFCd4FMQPeBb0BtAHbBcYJtAHGCd0F2wW1AZcG2wWXBsYJxgmXBsIBxgnCAeQD3QXGCeQD3QXkA8EBHAJTB8cJHALHCf8HUwcbAjcDUwc3A8cJxwk3A9ABxwnQAQAI/wfHCQAI/wcACM8BvgGWBsgJvgHICVQHlga9AZkGlgaZBsgJyAmZBssByAnLATkFVAfICTkFVAc5BcwBHgI4A8kJHgLJCVUHOAMdAt8FOAPfBckJyQnfBcQByQnEAeAFVQfJCeAFVQfgBcYBGwJWB8oJGwLKCTcDVgcfApoGVgeaBsoJygmaBsUBygnFAZsGNwPKCZsGNwObBtABvwFPB8sJvwHLCQEITwe+AVQHTwdUB8sJywlUB8wBywnMAeEFAQjLCeEFAQjhBc0BHwLlA8wJHwLMCZoG5QMeAlUH5QNVB8wJzAlVB8YBzAnGAZwGmgbMCZwGmgacBsUBfwBQB80JfwDNCQIHUAe/AQEIUAcBCM0JzQkBCM0BzQnNAZ0GAgfNCZ0GAgedBo4AuwGGBM4JuwHOCToFhgS6AYcEhgSHBM4JzgmHBMgBzgnIATkDOgXOCTkDOgU5A8kBvAE4Bc8JvAHPCeIFOAW7AToFOAU6Bc8Jzwk6BckBzwnJAeYD4gXPCeYD4gXmA8oBvQHeBdAJvQHQCZkG3gW8AeIF3gXiBdAJ0AniBcoB0AnKAYgEmQbQCYgEmQaIBMsBzwEACNEJzwHRCQIIAAjQAToDAAg6A9EJ0Qk6A90B0QndAeMFAgjRCeMFAgjjBdwBIgLkBdIJIgLSCYkE5AUhAucD5AXnA9IJ0gnnA9kB0gnZAegDiQTSCegDiQToA9oBxgHgBdMJxgHTCVcH4AXEAeUF4AXlBdMJ0wnlBdIB0wnSAYoEVwfTCYoEVweKBNQB0AGbBtQJ0AHUCToDmwbFAZ4GmwaeBtQJ1AmeBtMB1AnTATsFOgPUCTsFOgM7Bd0BIwKfBtUJIwLVCTwFnwYiAokEnwaJBNUJ1QmJBNoB1QnaAYsEPAXVCYsEPAWLBNsBxQGcBtYJxQHWCZ4GnAbGAVcHnAZXB9YJ1glXB9QB1gnUAT0FngbWCT0FngY9BdMB8gDmBdcJ8gDXCaQF5gUjAjwF5gU8BdcJ1wk8BdsB1wnbAecFpAXXCecFpAXnBZ0AJQIECNgJJQLYCQMIBAgkAlgHBAhYB9gJ2AlYB9YB2AnWAVkHAwjYCVkHAwhZB9cBJwI8A9kJJwLZCTsDPAMlAgMIPAMDCNkJ2QkDCNcB2QnXAQUIOwPZCQUIOwMFCNgBIQLoBdoJIQLaCecD6AUnAjsD6AU7A9oJ2gk7A9gB2gnYAT0D5wPaCT0D5wM9A9kB/QGMBNsJ/QHbCT4DjATvAekFjATpBdsJ2wnpBekB2wnpAeoFPgPbCeoFPgPqBf4BnQGgBtwJnQHcCZMGoAb8AQYIoAYGCNwJ3AkGCP0B3An9AY0EkwbcCY0EkwaNBKoB/QEGCN0J/QHdCYwEBgj8AQcIBggHCN0J3QkHCPQB3Qn0AY4EjATdCY4EjASOBO8BkAE/A94JkAHeCS0DPwPfAY8EPwOPBN4J3gmPBPwB3gn8AaAGLQPeCaAGLQOgBp0BKgLpA98JKgLfCaEG6QMmAloH6QNaB98J3wlaB84B3wnOAVsHoQbfCVsHoQZbB9UB/AGPBOAJ/AHgCQcIjwTfAZAEjwSQBOAJ4AmQBPkB4An5AQgIBwjgCQgIBwgICPQBJgKRBOEJJgLhCVoHkQT4AFQGkQRUBuEJ4QlUBqMA4QmjAKIGWgfhCaIGWgeiBs4BewF2BOIJewHiCT4FdgR6AZIEdgSSBOIJ4gmSBOEB4gnhAesFPgXiCesFPgXrBeIBKQLsBeMJKQLjCQkI7AUqAqEG7AWhBuMJ4wmhBtUB4wnVAQoICQjjCQoICQgKCMcBgwE/BeQJgwHkCS0FPwXgAZMEPwWTBOQJ5AmTBN8B5AnfAT8DLQXkCT8DLQU/A5AB8AFABeUJ8AHlCeoDQAXxAQsIQAULCOUJ5QkLCOQB5QnkAQwI6gPlCQwI6gMMCOYB4gHrBeYJ4gHmCaMG6wXhAe0F6wXtBeYJ5gntBecB5gnnAZQEowbmCZQEowaUBOgB3wGTBOcJ3wHnCZAEkwTgAe4FkwTuBecJ5wnuBXwB5wl8Ae8FkATnCe8FkATvBfkB8QGkBugJ8QHoCQsIpAa7AL8HpAa/B+gJ6Am/B6UA6AmlAA0ICwjoCQ0ICwgNCOQB7AEOCOkJ7AHpCaUGDgjwAeoDDgjqA+kJ6QnqA+YB6QnmAesDpQbpCesDpQbrA+oB9gFAA+oJ9gHqCUEFQAPlAUEDQANBA+oJ6glBA/EB6gnxAUAFQQXqCUAFQQVABfAB5QFcB+sJ5QHrCUEDXAekABAHXAcQB+sJ6wkQB7sA6wm7AKQGQQPrCaQGQQOkBvEB+gHsA+wJ+gHsCQ8I7AP2AUEF7ANBBewJ7AlBBfAB7AnwAQ4IDwjsCQ4IDwgOCOwB6AGUBO0J6AHtCUIFlATnAZUElASVBO0J7QmVBO0B7QntAUIDQgXtCUIDQgVCA+4BnwK+BO4JnwLuCUMHvgTKAu0DvgTtA+4J7gntA+AB7gngAT8FQwfuCT8FQwc/BYMB9QFEA+8J9QHvCUMDRAP7Ae4DRAPuA+8J7wnuA/YB7wn2AewDQwPvCewDQwPsA/oB6wFGA/AJ6wHwCUUDRgO2ABQHRgMUB/AJ8AkUB6QA8AmkAFwHRQPwCVwHRQNcB+UB+wFdB/EJ+wHxCe4DXQfrAUUDXQdFA/EJ8QlFA+UB8QnlAUAD7gPxCUAD7gNAA/YB7gFCA/IJ7gHyCe8DQgPtAUcDQgNHA/IJ8glHA/IB8gnyAaYG7wPyCaYG7wOmBvMB0QK9BPMJ0QLzCUgDvQSmAqcGvQSnBvMJ8wmnBusB8wnrAV0HSAPzCV0HSANdB/sBLAJeB/QJLAL0CUMFXgcrApYEXgeWBPQJ9AmWBPcB9An3AZcEQwX0CZcEQwWXBPgBewE+BfUJewH1CSYFPgXiAagGPgWoBvUJ9QmoBvkB9Qn5Ae8FJgX1Ce8FJgXvBXwB6AFEBfYJ6AH2CaMGRAX0AQgIRAUICPYJ9gkICPkB9gn5AagGowb2CagGowaoBuIB7gHxA/cJ7gH3CUIF8QPvAY4E8QOOBPcJ9wmOBPQB9wn0AUQFQgX3CUQFQgVEBegB7gHvA/gJ7gH4CfED7wPzAfAF7wPwBfgJ+AnwBekB+AnpAekF8QP4CekF8QPpBe8BLAJDBfkJLAL5CRAIQwX4AV8HQwVfB/kJ+QlfB+MB+QnjAWAHEAj5CWAHEAhgBy0CqgGNBPoJqgH6CYQEjQT9AT4DjQQ+A/oJ+gk+A/4B+gn+AREIhAT6CREIhAQRCLcBKAJFBfsJKAL7CZgERQUtAmAHRQVgB/sJ+wlgB+MB+wnjAWEHmAT7CWEHmARhB/8BHQJJA/wJHQL8Cd8FSQMoApgESQOYBPwJ/AmYBP8B/An/AfEF3wX8CfEF3wXxBcQBeQHwA/0JeQH9CdQD8AP1AfIF8APyBf0J/QnyBeEB/QnhAZIE1AP9CZIE1AOSBHoB4QHyBf4J4QH+Ce0F8gX1AUMD8gVDA/4J/glDA/oB/gn6AZkE7QX+CZkE7QWZBOcB7AESCP8J7AH/CQ8IEgjtAZUEEgiVBP8J/wmVBOcB/wnnAZkEDwj/CZkEDwiZBPoB6gGpBgAK6gEACqUGqQbyAUcDqQZHAwAKAApHA+0BAArtARIIpQYAChIIpQYSCOwBKQLzBQEKKQIBCqoG8wUrAqsG8wWrBgEKAQqrBvIBAQryAakGqgYBCqkGqgapBuoBLgJKAwIKLgICChMISgPAATYDSgM2AwIKAgo2A8EBAgrBAfIDEwgCCvIDEwjyAxwCIAJHBQMKIAIDCkYFRwXDATUDRwU1AwMKAwo1A8ABAwrAAUoDRgUDCkoDRgVKAy4CAQKaBAQKAQIECvQFmgTIAFAEmgRQBAQKBApQBM0ABArNABQI9AUEChQI9AUUCAQCAgL1BQUKAgIFCqwG9QUBAvQF9QX0BQUKBQr0BQQCBQoEAhUIrAYFChUIrAYVCAUCAwKtBgYKAwIGCmIHrQYCAqwGrQasBgYKBgqsBgUCBgoFAksDYgcGCksDYgdLAwYCzABjBwcKzAAHChcHYwcDAmIHYwdiBwcKBwpiBwYCBwoGAkgFFwcHCkgFFwdIBdEABQIVCAgKBQIICkwDFQgEAhYIFQgWCAgKCAoWCAcCCAoHApsETAMICpsETAObBAgCBgJLAwkKBgIJCvMDSwMFAkwDSwNMAwkKCQpMAwgCCQoIAkkF8wMJCkkF8wNJBQkC0QBIBQoK0QAKCgcFSAUGAvMDSAXzAwoKCgrzAwkCCgoJAk0DBwUKCk0DBwVNA9YA0gCyBQsK0gALCvYFsgXXAPQDsgX0AwsKCwr0AwgCCwoIApsE9gULCpsE9gWbBAcCCAL0AwwKCAIMCkkF9APXAAUD9AMFAwwKDAoFA9YADArWAE0DSQUMCk0DSQVNAwkCAQJkBw0KAQINCpoEZAfOAaIGZAeiBg0KDQqiBqMADQqjAGEGmgQNCmEGmgRhBsgA9wEXCA4K9wEOCpwEFwjHARgIFwgYCA4KDgoYCAoCDgoKAq4GnAQOCq4GnASuBg0C+AGXBA8K+AEPCkoFlwT3AZwElwScBA8KDwqcBA0CDwoNAk4DSgUPCk4DSgVOAw4C/wFhBxAK/wEQCp0EYQfjAWUHYQdlBxAKEAplBwwCEAoMAhkInQQQChkInQQZCA8C4wFfBxEK4wERCmUHXwf4AUoFXwdKBREKEQpKBQ4CEQoOAhoIZQcRChoIZQcaCAwCxwEKCBIKxwESChgICgjVAa8GCgivBhIKEgqvBgsCEgoLArAGGAgSCrAGGAiwBgoCxAHxBRMKxAETCuUF8QX/AZ0E8QWdBBMKEwqdBA8CEwoPAp4E5QUTCp4E5QWeBNIBzgFkBxQKzgEUClsHZAcBAvcFZAf3BRQKFAr3BQsCFAoLAq8GWwcUCq8GWwevBtUBDgJOAxUKDgIVCvUDTgMNAk8DTgNPAxUKFQpPAxgCFQoYAksF9QMVCksF9QNLBRkCDAIaCBYKDAIWChsIGggOAvUDGgj1AxYKFgr1AxkCFgoZAp8EGwgWCp8EGwifBBcC3AHjBRcK3AEXCvgF4wXdAbEG4wWxBhcKFwqxBhQCFwoUAmYH+AUXCmYH+AVmBxMCDwIZCBgKDwIYCqAEGQgMAhsIGQgbCBgKGAobCBcCGAoXAqEEoAQYCqEEoAShBBoC3QE7BRkK3QEZCrEGOwXTAUwFOwVMBRkKGQpMBRECGQoRAvkFsQYZCvkFsQb5BRQCDQKuBhoKDQIaCk8DrgYKArIGrgayBhoKGgqyBhUCGgoVAlADTwMaClADTwNQAxgC0gGeBBsK0gEbCqIEngQPAqAEngSgBBsKGwqgBBoCGwoaAk0FogQbCk0FogRNBRAC1AGKBBwK1AEcCvoFigTSAaIEigSiBBwKHAqiBBACHAoQAk4F+gUcCk4F+gVOBRIC0wE9BR0K0wEdCkwFPQXUAfoFPQX6BR0KHQr6BRICHQoSAvsFTAUdCvsFTAX7BRECCgKwBh4KCgIeCrIGsAYLAmcHsAZnBx4KHgpnBxYCHgoWAlEDsgYeClEDsgZRAxUCCwL3BR8KCwIfCmcH9wUBAvUF9wX1BR8KHwr1BQICHwoCArMGZwcfCrMGZwezBhYCwQHkAyAKwQEgCvID5APCAaME5AOjBCAKIAqjBBsCIAobAlMH8gMgClMH8gNTBxwCuQH9ByEKuQEhCvYD/Qe3ARwI/QccCCEKIQocCB0CIQodAjgD9gMhCjgD9gM4Ax4CwgEyAyIKwgEiCqMEMgO4AVIDMgNSAyIKIgpSAx8CIgofAlYHowQiClYHowRWBxsCuAEzAyMKuAEjClIDMwO5AfYDMwP2AyMKIwr2Ax4CIwoeAuUDUgMjCuUDUgPlAx8CzAE5BSQKzAEkCvwFOQXLAU8FOQVPBSQKJApPBSECJAohAuQF/AUkCuQF/AXkBSICzQHhBSUKzQElCrQG4QXMAfwF4QX8BSUKJQr8BSICJQoiAp8GtAYlCp8GtAafBiMCjgCdBiYKjgAmCmkGnQbNAbQGnQa0BiYKJgq0BiMCJgojAuYFaQYmCuYFaQbmBfIAyQE5AycKyQEnCvcDOQPIAVMDOQNTAycKJwpTAyQCJwokAgQI9wMnCgQI9wMECCUCygHmAygKygEoCqQE5gPJAfcD5gP3AygKKAr3AyUCKAolAjwDpAQoCjwDpAQ8AycCywGIBCkKywEpCk8FiATKAaQEiASkBCkKKQqkBCcCKQonAugFTwUpCugFTwXoBSEC5gEMCCoK5gEqCvgDDAjkAR0IDAgdCCoKKgodCCYCKgomAukD+AMqCukD+APpAyoC5AENCCsK5AErCh0IDQilAM4HDQjOBysKKwrOB/gAKwr4AJEEHQgrCpEEHQiRBCYC6gHrAywK6gEsCqoG6wPmAfgD6wP4AywKLAr4AyoCLAoqAuwFqgYsCuwFqgbsBSkC8wGmBi0K8wEtCmgHpgbyAasGpgarBi0KLQqrBisCLQorAl4HaActCl4HaAdeBywC8wFoBy4K8wEuCvAFaAcsAhAIaAcQCC4KLgoQCC0CLgotAv0F8AUuCv0F8AX9BekB/gHqBS8K/gEvCvkD6gXpAf0F6gX9BS8KLwr9BS0CLwotAkUF+QMvCkUF+QNFBSgCtwERCDAKtwEwChwIEQj+AfkDEQj5AzAKMAr5AygCMAooAkkDHAgwCkkDHAhJAx0CxwEXCDEKxwExCgkIFwj3AZYEFwiWBDEKMQqWBCsCMQorAvMFCQgxCvMFCQjzBSkCAAJQBTIKAAIyCh4IUAUuAhMIUAUTCDIKMgoTCBwCMgocAv8HHggyCv8HHgj/B88B0QH7AzMK0QEzCvoD+wMgAkYF+wNGBTMKMwpGBS4CMwouAlAF+gMzClAF+gNQBQACEAJNBTQKEAI0ClEFTQUaArUGTQW1BjQKNAq1BjcCNAo3AvwDUQU0CvwDUQX8AzYCFwKfBDUKFwI1CqUEnwQZAv4FnwT+BTUKNQr+BTgCNQo4AqYEpQQ1CqYEpQSmBC8CEQL7BTYKEQI2Cv8F+wUSArYG+wW2BjYKNgq2BjQCNgo0Ah8I/wU2Ch8I/wUfCDUCFQJRAzcKFQI3ClQDUQMWAv0DUQP9AzcKNwr9AzACNwowAlIFVAM3ClIFVANSBTECFgKzBjgKFgI4Cv0DswYCAq0GswatBjgKOAqtBgMCOAoDAmkH/QM4CmkH/QNpBzACGQJLBTkKGQI5Cv4FSwUYAlMFSwVTBTkKOQpTBTkCOQo5AlQF/gU5ClQF/gVUBTgCEwJmBzoKEwI6CmoHZgcUAiAIZgcgCDoKOgogCDICOgoyArcGagc6CrcGage3BjMCGgKhBDsKGgI7CrUGoQQXAqUEoQSlBDsKOwqlBC8COwovAqcEtQY7CqcEtQanBDcCGAJQAzwKGAI8ClMFUAMVAlQDUANUAzwKPApUAzECPAoxAgAGUwU8CgAGUwUABjkCEgJOBT0KEgI9CrYGTgUQAlEFTgVRBT0KPQpRBTYCPQo2AiEItgY9CiEItgYhCDQCFAL5BT4KFAI+CiAI+QURAv8F+QX/BT4KPgr/BTUCPgo1ArgGIAg+CrgGIAi4BjICywC5Bj8KywA/Cl8GuQZiATUHuQY1Bz8KPwo1B2MBPwpjAWsHXwY/CmsHXwZrB8wAYgG5BkAKYgFACoUGuQbLAGwGuQZsBkAKQApsBgABQAoAAagEhQZACqgEhQaoBGEBYQGoBEEKYQFBCn8GqAQAAVwEqARcBEEKQQpcBAEBQQoBAVUFfwZBClUFfwZVBWUBZQFVBUIKZQFCCscFVQUBARAFVQUQBUIKQgoQBQkBQgoJAVYFxwVCClYFxwVWBWABYAFWBUMKYAFDCiAFVgUJAV0EVgVdBEMKQwpdBAgBQwoIAakEIAVDCqkEIAWpBF8BXwGpBEQKXwFECiEFqQQIAbYDqQS2A0QKRAq2A/8ARAr/AP4DIQVECv4DIQX+A2QBBwH/A0UKBwFFCrkD/wNxASED/wMhA0UKRQohA2QBRQpkAf4DuQNFCv4DuQP+A/8ABgFVA0YKBgFGCg4DVQNyAXcGVQN3BkYKRgp3BnEBRgpxAf8DDgNGCv8DDgP/AwcBcgFVA0cKcgFHCi0HVQMGASIHVQMiB0cKRwoiBwQBRwoEAWwHLQdHCmwHLQdsB3MBBQEiCEgKBQFICiAHIghvARoFIggaBUgKSAoaBXMBSApzAWwHIAdICmwHIAdsBwQBKwG6BkkKKwFJCsEFugY1ASwHugYsB0kKSQosBzQBSQo0AQEGwQVJCgEGwQUBBioBbwEiCEoKbwFKChkFIggFAbsFIgi7BUoKSgq7BQIBSgoCAQIGGQVKCgIGGQUCBnABMwJtB0sKMwJLCmoHbQc8Am4HbQduB0sKSwpuBzsCSwo7Am8HagdLCm8HagdvBxMCEwJvB0wKEwJMCvgFbwc7ArsGbwe7BkwKTAq7BjoCTAo6AgMG+AVMCgMG+AUDBtwB3AEDBk0K3AFNCgIIAwY6AlcFAwZXBU0KTQpXBQACTQoAAh4IAghNCh4IAggeCM8B0QH6A04K0QFOCgAE+gMAAlcF+gNXBU4KTgpXBToCTgo6AnAHAAROCnAHAARwB94B2wGLBE8K2wFPClgFiwTaAaoEiwSqBE8KTwqqBEECTwpBAgQGWAVPCgQGWAUEBkIC1wFZB1AK1wFQCiMIWQfWAXEHWQdxB1AKUApxBz0CUAo9AlYDIwhQClYDIwhWAz4C2gHoA1EK2gFRCqoE6APZAQEE6AMBBFEKUQoBBEACUQpAAlkFqgRRClkFqgRZBUEC2QE9A1IK2QFSCgEEPQPYAVcDPQNXA1IKUgpXAz8CUgo/AqsEAQRSCqsEAQSrBEACnQDnBVMKnQBTCr0F5wXbAVgF5wVYBVMKUwpYBUICUwpCArwGvQVTCrwGvQW8BhMB2AEFCFQK2AFUClcDBQjXASMIBQgjCFQKVAojCD4CVAo+AgIEVwNUCgIEVwMCBD8CPwICBFUKPwJVCqwEAgQ+AgMEAgQDBFUKVQoDBEQCVQpEAiQIrARVCiQIrAQkCEUCQgIEBlYKQgJWCr0GBAZBAgUGBAYFBlYKVgoFBkcCVgpHAq0EvQZWCq0EvQatBEgCPgJWA1cKPgJXCgMEVgM9AlgDVgNYA1cKVwpYA0MCVwpDAnIHAwRXCnIHAwRyB0QCQQJZBVgKQQJYCgUGWQVAAloFWQVaBVgKWApaBUYCWApGAgQEBQZYCgQEBQYEBEcCQAKrBFkKQAJZCloFqwQ/AqwEqwSsBFkKWQqsBEUCWQpFAlkDWgVZClkDWgVZA0YCEwG8BloKEwFaCnAGvAZCAr0GvAa9BloKWgq9BkgCWgpIAgYGcAZaCgYGcAYGBhoBAwG+BlsKAwFbCrkFvgZ0AcUFvgbFBVsKWwrFBXABWwpwAQIGuQVbCgIGuQUCBgIBdAG+BlwKdAFcCmoEvgYDAW0GvgZtBlwKXAptBgwBXAoMAXMHagRcCnMHagRzB24BbgFzB10KbgFdCtoHcwcMASUHcwclB10KXQolByMBXQojAb8G2gddCr8G2ge/BmsBFAF0B14KFAFeCjsHdAcbAYkGdAeJBl4KXgqJBmsBXgprAb8GOwdeCr8GOwe/BiMBFQElCF8KFQFfCiQHJQgcAYcGJQiHBl8KXwqHBhsBXwobAXQHJAdfCnQHJAd0BxQBFgFaA2AKFgFgCtUHWgMdATcHWgM3B2AKYAo3BxwBYAocASUI1QdgCiUI1QclCBUBFwEFBGEKFwFhChMDBQQeAeoHBQTqB2EKYQrqBx0BYQodAVoDEwNhCloDEwNaAxYBGAGuBGIKGAFiCr8DrgQfAR8DrgQfA2IKYgofAx4BYgoeAQUEvwNiCgUEvwMFBBcBGQFbBWMKGQFjCmAEWwUgAc8DWwXPA2MKYwrPAx8BYwofAa4EYARjCq4EYASuBBgBGgEHBmQKGgFkChUFBwYhAW4EBwZuBGQKZApuBCABZAogAVsFFQVkClsFFQVbBRkBGgEGBmUKGgFlCgcGBgZIAlwFBgZcBWUKZQpcBU4CZQpOAl0FBwZlCl0FBwZdBSEBTgJcBWYKTgJmClsDXAVIAq0EXAWtBGYKZgqtBEcCZgpHAq8EWwNmCq8EWwOvBE0C3gFwB2cK3gFnCnUHcAc6ArsGcAe7BmcKZwq7BjsCZwo7AnYHdQdnCnYHdQd2B08CTwJ2B2gKTwJoCrAEdgc7Am4HdgduB2gKaApuBzwCaAo8AiYIsARoCiYIsAQmCFACTQKvBGkKTQJpCicIrwRHAgQErwQEBGkKaQoEBEYCaQpGAgYEJwhpCgYEJwgGBEwCZwFeBWoKZwFqCnIGXgWOArEEXgWxBGoKagqxBFcCagpXAsAGcgZqCsAGcgbABisBkAJ4B2sKkAJrCncHeAePAsEGeAfBBmsKawrBBlICawpSAsIGdwdrCsIGdwfCBlMCkQIpCGwKkQJsCigIKQiQAncHKQh3B2wKbAp3B1MCbApTAnkHKAhsCnkHKAh5B1QCkwJdA20KkwJtClwDXQORAigIXQMoCG0KbQooCFQCbQpUAioIXANtCioIXAMqCFUClAKyBG4KlAJuCgcEsgSTAlwDsgRcA24KbgpcA1UCbgpVAl4DBwRuCl4DBwReA1YCkgIIBG8KkgJvCl8FCASVAggGCAQIBm8KbwoIBlECbwpRAgkGXwVvCgkGXwUJBlgCjgLDBnAKjgJwCrEEwwaUAgcEwwYHBHAKcAoHBFYCcApWAgkEsQRwCgkEsQQJBFcCKwHABnEKKwFxCroGwAZXArMEwAazBHEKcQqzBGACcQpgAisIugZxCisIugYrCDUBWAIJBnIKWAJyCmAFCQZRAgoGCQYKBnIKcgoKBlkCcgpZAgsGYAVyCgsGYAULBloCYAKzBHMKYAJzCrQEswRXAgkEswQJBHMKcwoJBFYCcwpWAgoEtARzCgoEtAQKBF8CKgEBBnQKKgF0ChcFAQY0AXQGAQZ0BnQKdAp0BjMBdAozAWEFFwV0CmEFFwVhBSkBKQFhBXUKKQF1CmQEYQUzAcQFYQXEBXUKdQrEBTIBdQoyAbUEZAR1CrUEZAS1BCgBKAG1BHYKKAF2CsEDtQQyARgFtQQYBXYKdgoYBTEBdgoxAQsEwQN2CgsEwQMLBCcBJwELBHcKJwF3ChUDCwQxAWYECwRmBHcKdwpmBDABdwowAV8DFQN3Cl8DFQNfAyYBJgFfA3gKJgF4CtgHXwMwAcIDXwPCA3gKeArCAy8BeAovASwI2Ad4CiwI2AcsCCUBJQEsCHkKJQF5Cu0HLAgvAdEDLAjRA3kKeQrRAzcBeQo3AWAD7Qd5CmAD7QdgAy4BNgEtCHoKNgF6ChcDLQgtAdsHLQjbB3oKegrbBy4BegouAWADFwN6CmADFwNgAzcBLQEtCHsKLQF7CuMHLQg2ARoDLQgaA3sKewoaA0UBewpFAQwG4wd7CgwG4wcMBj8BPwEMBnwKPwF8ChsFDAZFAcYDDAbGA3wKfArGA0QBfApEAWIFGwV8CmIFGwViBT4BRwF6B30KRwF9CsgDegdBARwFegccBX0KfQocBT4BfQo+AWIFyAN9CmIFyANiBUQBQQF6B34KQQF+CnoGegdHAR0FegcdBX4KfgodBUYBfgpGAcQGegZ+CsQGegbEBkABSAEvCH8KSAF/Ch8FLwhCAXsGLwh7Bn8Kfwp7BkABfwpAAcQGHwV/CsQGHwXEBkYBlwLFBoAKlwKACmMFxQaWAnwHxQZ8B4AKgAp8B2YCgApmAmQFYwWACmQFYwVkBWMCmQIxCIEKmQKBCjAIMQiYAmIDMQhiA4EKgQpiA2gCgQpoAjIIMAiBCjIIMAgyCGcClgLGBoIKlgKCCnwHxgaaAscGxgbHBoIKggrHBmUCggplAsgGfAeCCsgGfAfIBmYCmgJjA4MKmgKDCscGYwOZAjAIYwMwCIMKgwowCGcCgwpnAskGxwaDCskGxwbJBmUCmwJ9B4QKmwKECg4GfQeXAmMFfQdjBYQKhApjBWMChApjAmUFDgaECmUFDgZlBWQCZAJlBYUKZAKFCg8GZQVjAmYFZQVmBYUKhQpmBWkChQppAg0EDwaFCg0EDwYNBGoCYwJkBYYKYwKGCmYFZAVmAn4HZAV+B4YKhgp+B2wChgpsAg4EZgWGCg4EZgUOBGkCZwIyCIcKZwKHCjMIMghoAmQDMghkA4cKhwpkA24ChwpuAsoGMwiHCsoGMwjKBm0CZgLIBogKZgKICn4HyAZlAssGyAbLBogKiArLBmsCiAprAmcFfgeICmcFfgdnBWwCZQLJBokKZQKJCssGyQZnAjMIyQYzCIkKiQozCG0CiQptAmgFywaJCmgFywZoBWsCQgEvCIoKQgGKCt8HLwhIAXwGLwh8BooKigp8BkkBigpJAWUD3weKCmUD3wdlA0MBQwFlA4sKQwGLCiADZQNJATgHZQM4B4sKiwo4B1oBiwpaARAGIAOLChAGIAMQBlUBWwE0CIwKWwGMCm0ENAhYAcgFNAjIBYwKjArIBVUBjApVARAGbQSMChAGbQQQBloBXAFmA40KXAGNCoMGZgNZAegHZgPoB40KjQroB1gBjQpYATQIgwaNCjQIgwY0CFsBJgCcB44KJgCOCooFVwE0B44KVwGOCpwHWQFmA44KWQGOCjQHXAHJBY4KXAGOCmYDGACKBY4KGACOCskFHwCGBY8KHwCPCssEhgVWAYIGhgWCBo8KjwqCBlcBjwpXAZwHywSPCpwHywScByYAJwDtBpAKJwCQCsoE7QZeAX0G7QZ9BpAKkAp9BlYBkApWAYYFygSQCoYFygSGBR8AKAA4BpEKKACRCjUGOAaHAmkFOAZpBZEKkQppBVQBkQpUAZoHNQaRCpoHNQaaBxUAcAI1CJIKcAKSCmcDNQhvAjYINQg2CJIKkgo2CHUCkgp1AswGZwOSCswGZwPMBnYCbwI3CJMKbwKTCjYINwhyArYENwi2BJMKkwq2BHgCkwp4As0GNgiTCs0GNgjNBnUCcgIQBJQKcgKUCrYEEARxAhEEEAQRBJQKlAoRBHcClAp3AjgItgSUCjgItgQ4CHgCmwIOBpUKmwKVChEGDgZkAhIGDgYSBpUKlQoSBlEClQpRAggGEQaVCggGEQYIBpUCUQISBpYKUQKWCgoGEgZkAg8GEgYPBpYKlgoPBmoClgpqAhMGCgaWChMGCgYTBlkCGwAWBpcKGwCXCokFdgKfB5cKdgKXChYGKQCJBZcKKQCXCp8HegIYBpgKegKYChcGGAaGAs4GGAbOBpgKmArOBocCmAqHAg8EFwaYCg8EFwYPBH8CiAJrBZkKiAKZCn8HawWJAjoIawU6CJkKmQo6CH0CmQp9AoAHfweZCoAHfweAB3wCiQIZBpoKiQKaCjoIGQaNAs8GGQbPBpoKmgrPBnsCmgp7AtAGOgiaCtAGOgjQBn0CjQLRBpsKjQKbCs8G0QaKAhoG0QYaBpsKmwoaBnoCmwp6AhsGzwabChsGzwYbBnsCjAJtBZwKjAKcCmwFbQWIAn8HbQV/B5wKnAp/B3wCnAp8Am4FbAWcCm4FbAVuBXkCeQJuBZ0KeQKdCm8FbgV8AoEHbgWBB50KnQqBB4ECnQqBAmgDbwWdCmgDbwVoA34CfQLQBp4KfQKeCjsI0AZ7AtIG0AbSBp4KngrSBoACngqAArcEOwieCrcEOwi3BIICfAKAB58KfAKfCoEHgAd9AjsIgAc7CJ8Knwo7CIICnwqCAnAFgQefCnAFgQdwBYEChgLTBqAKhgKgCs4G0wZOAYEG0waBBqAKoAqBBlQBoApUAWkFzgagCmkFzgZpBYcCewIbBqEKewKhCtIGGwZ6AhcGGwYXBqEKoQoXBn8CoQp/AhME0gahChME0gYTBIACggIUBqIKggKiCnAFFAaFAmkDFAZpA6IKogppA4QCogqEAnEFcAWiCnEFcAVxBYECgQJxBaMKgQKjCmgDcQWEAtQGcQXUBqMKowrUBoMCowqDAmoDaAOjCmoDaANqA34CgwIcBqQKgwKkCmoDHAZ0AoIHHAaCB6QKpAqCB24CpApuAoMHagOkCoMHagODB34CcwLVBqUKcwKlCmoF1QZtAsoG1QbKBqUKpQrKBm4CpQpuAoIHagWlCoIHagWCB3QCbQLVBqYKbQKmCmgF1QZzAhIE1QYSBKYKpgoSBHECpgpxAnIFaAWmCnIFaAVyBWsCcgIdBqcKcgKnChAEHQZsAmcFHQZnBacKpwpnBWsCpwprAnIFEASnCnIFEARyBXECbAIdBqgKbAKoCg4EHQZyAjcIHQY3CKgKqAo3CG8CqApvAhQEDgSoChQEDgQUBGkCcAK4BKkKcAKpCjUIuARqAg0EuAQNBKkKqQoNBGkCqQppAhQENQipChQENQgUBG8CYQIeBqoKYQKqChUGHgZZAhMGHgYTBqoKqgoTBmoCqgpqArgEFQaqCrgEFQa4BHACWQIeBqsKWQKrCgsGHgZhAg0GHgYNBqsKqwoNBmICqwpiAtYGCwarCtYGCwbWBloCUgLYBqwKUgKsCtcG2AZaAtYG2AbWBqwKrArWBmICrApiAoQH1wasCoQH1waEB1sCTAIGBK0KTAKtCoUHBgRGAlkDBgRZA60KrQpZA0UCrQpFAmsDhQetCmsDhQdrA0sCSwJrA64KSwKuCtkGawNFAiQIawMkCK4KrgokCEQCrgpEAjwI2QauCjwI2QY8CEoCSgI8CK8KSgKvCh8GPAhEAnIHPAhyB68KrwpyB0MCrwpDAoYHHwavCoYHHwaGB0kCQwKHB7AKQwKwCoYHhwdQAnMFhwdzBbAKsApzBZICsAqSAiAGhgewCiAGhgcgBkkCPAI9CLEKPAKxCiYIPQiVAggEPQgIBLEKsQoIBJICsQqSAnMFJgixCnMFJghzBVACMwKIB7IKMwKyCm0HiAebAhEGiAcRBrIKsgoRBpUCsgqVAj0IbQeyCj0IbQc9CDwCmwKIB7MKmwKzCn0HiAczArcGiAe3BrMKswq3BjICswoyAtoGfQezCtoGfQfaBpcCNQJsA7QKNQK0CrgGbAOWAsUGbAPFBrQKtArFBpcCtAqXAtoGuAa0CtoGuAbaBjICiwLcBrUKiwK1CtsG3AaGAhgG3AYYBrUKtQoYBnoCtQp6AhoG2wa1ChoG2wYaBooChgLcBrYKhgK2CtMG3AaLAj4I3AY+CLYKtgo+CGMBtgpjAYYG0wa2CoYG0waGBk4BIQFdBbcKIQG3CiMFXQVOAhUEXQUVBLcKtwoVBI4CtwqOAl4FIwW3Cl4FIwVeBWcBSgIfBrgKSgK4Ct0GHwZJAiEGHwYhBrgKuAohBo8CuAqPAngH3Qa4CngH3QZ4B5ACSwLZBrkKSwK5CokH2QZKAt0G2QbdBrkKuQrdBpACuQqQAikIiQe5CikIiQcpCJECTAKFB7oKTAK6Cj8IhQdLAokHhQeJB7oKugqJB5ECugqRAl0DPwi6Cl0DPwhdA5MCTQInCLsKTQK7Cm0DJwhMAj8IJwg/CLsKuwo/CJMCuwqTArIEbQO7CrIEbQOyBJQClgJsA7wKlgK8CsYGbAM1Ah8IbAMfCLwKvAofCDQCvAo0AkAIxga8CkAIxgZACJoCTgJbA70KTgK9ChUEWwNNAm0DWwNtA70KvQptA5QCvQqUAsMGFQS9CsMGFQTDBo4CNgIWBL4KNgK+CiEIFgSZAmMDFgRjA74KvgpjA5oCvgqaAkAIIQi+CkAIIQhACDQCmQIWBL8KmQK/CjEIFgQ2AvwDFgT8A78Kvwr8AzcCvwo3ArkEMQi/CrkEMQi5BJgCmAK5BMAKmALACkEIuQQ3AqcEuQSnBMAKwAqnBC8CwAovAroEQQjACroEQQi6BIwCOAJ0BcEKOALBCqYEdAWIAm0FdAVtBcEKwQptBYwCwQqMAroEpgTBCroEpgS6BC8COQIiBsIKOQLCClQFIgaJAmsFIgZrBcIKwgprBYgCwgqIAnQFVAXCCnQFVAV0BTgCMQIjBsMKMQLDCgAGIwaNAhkGIwYZBsMKwwoZBokCwwqJAiIGAAbDCiIGAAYiBjkCXAKKB8QKXALECnsHigdTAsIGigfCBsQKxArCBlICxApSAtcGewfECtcGewfXBlsCaAJuA8UKaALFCmQDbgN5Am8FbgNvBcUKxQpvBX4CxQp+AoMHZAPFCoMHZAODB24CmAJBCMYKmALGCmIDQQiMAmwFQQhsBcYKxgpsBXkCxgp5Am4DYgPGCm4DYgNuA2gCMAJ1BccKMALHClIFdQWKAtEGdQXRBscKxwrRBo0CxwqNAiMGUgXHCiMGUgUjBjECXQJCCMgKXQLICi4IQghUAnkHQgh5B8gKyAp5B1MCyApTAooHLgjICooHLgiKB1wCyQK/BMkKyQLJChcEqAKLBskKqALJCr8EggEXBMkKggHJCosGyQIXBMoKyQLKCkQIggF7BMoKggHKChcEjwGLB8oKjwHKCnsEhgHWA8oKhgHKCosHywJECMoKywLKCtYDhgGLB8sKhgHLCkUHiwePAfcHiwf3B8sKywr3B5wBywqcAXYFRQfLCnYFRQd2BZMBkwF2BcwKkwHMCi8FdgWcAdkFdgXZBcwKzArZBakBzAqpAW8DLwXMCm8DLwVvA6ABoAFvA80KoAHNCi8DbwOpAeIDbwPiA80KzQriA7YBzQq2Ad4GLwPNCt4GLwPeBq0BrQHeBs4KrQHOCpgG3ga2AVIH3gZSB84KzgpSB8MBzgrDAbsEmAbOCrsEmAa7BLoBIAJwA88KIALPCkcFcAPIAYcEcAOHBM8KzwqHBLoBzwq6AbsERwXPCrsERwW7BMMByAFwA9AKyAHQClMDcAMgAvsDcAP7A9AK0Ar7A9EB0ArRARgEUwPQChgEUwMYBCQCJAIYBNEKJALRClgHGATRAQAEGAQABNEK0QoABN4B0QreAYwHWAfRCowHWAeMB9YB1gGMB9IK1gHSCnEHjAfeAXUHjAd1B9IK0gp1B08C0gpPAnEDcQfSCnEDcQdxAz0CPQJxA9MKPQLTClgDcQNPArAEcQOwBNMK0wqwBFAC0wpQAocHWAPTCocHWAOHB0MCAwKNB9QKAwLUCmkHjQeLAtsGjQfbBtQK1ArbBooC1AqKAnUFaQfUCnUFaQd1BTACiwKNB9UKiwLVCj4IjQcDAmMHjQdjB9UK1QpjB8wA1QrMAGsHPgjVCmsHPghrB2MBSQIgBtYKSQLWCiEGIAaSAl8FIAZfBdYK1gpfBVgC1gpYAncFIQbWCncFIQZ3BY8CjwJ3BdcKjwLXCsEGdwVYAmAFdwVgBdcK1wpgBVoC1wpaAtgGwQbXCtgGwQbYBlICXgJyA9gKXgLYCmEDcgNVAioIcgMqCNgK2AoqCFQC2ApUAkIIYQPYCkIIYQNCCF0CXwIKBNkKXwLZCgwECgRWAl4DCgReA9kK2QpeA1UC2QpVAnIDDATZCnIDDARyA14CpgJ8A9oKpgLaCqcGfAOqAlkGfANZBtoK2gpZBrYA2gq2AEYDpwbaCkYDpwZGA+sBBAIUCNsKBALbChYIFAjNAMcHFAjHB9sK2wrHB9IA2wrSAPYFFgjbCvYFFgj2BQcCYwB/BNwKYwDcCjkEfwSlAZQGfwSUBtwK3AqUBrIB3AqyATQDOQTcCjQDOQQ0A3EANAClA90KNADdCt0CvAASB90KvADdCqUDwgD7At0KwgDdChIH0wKOB90K0wLdCvsC1QLdAt0K1QLdCo4HeQEkA94KeQHeCvAD0gIZBN4K0gLeCiQD0QJIA94K0QLeChkE+wFEA94K+wHeCkgD9QHwA94K9QHeCkQDfAHuBd8KfAHfCn0F7gXgAe0D7gXtA98K3wrtA8oC3wrKAnYDfQXfCnYDfQV2A7ACNwCZB+AKNwDgCqgFmQe0ApQHmQeUB+AK4AqUB8UC4ArFAkYEqAXgCkYEqAVGBKIAMwAsBuEKMwDhCtgEvgLgBuEKvgLhCiwGtQKMBeEKtQLhCuAGNwDZBOEKNwDhCowFNgDYBOEKNgDhCtkEeAElBeIKeAHiCh0EewEmBeIKewHiCiUFfAHMBeIKfAHiCiYFsQIbBOIKsQLiCswFuQIdBOIKuQLiChsEdQLNBuMKdQLjCiIEzQZ4AoEFzQaBBeMK4wqBBQQA4woEAOcGIgTjCucGIgTnBiAAfgE/B+QKfgHkCiYDoQJ8BeQKoQLkCj8HnwJDB+QKnwLkCnwFgwEqBeQKgwHkCkMHhQEmA+QKhQHkCioFOQCLA+UKOQDlCqIHQAA+BuUKQADlCosDPgCmB+UKPgDlCj4GnAIrBuUKnALlCqYHngKiB+UKngLlCisG";
var MIDRIFF_MORPHS_B64 = {
  petite: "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",
  athletic: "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",
  muscular: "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",
  soft: "GP2PAIb9jvxzABj+7fsvADD/bQGWANr8EgTJ/ycBhwGO//ECnf2KABr9sfx9/woCS/ya/74BNPxSAJ3+FgGfANn8ggDH/tgDKAGZ/3YDHv6LAOP87vvJ/ycB9P1m/5ICyQCfAMn80gA4/70Dk/6WANr8dQChALz86AKPAIb9AQBY/hsEGwNy/ycC6v6fANn8/v6A/6IDcgNzABj+oQJg/18CzANSAJ3+N/+fAMn85fxy/ycCef6O//ECfv/H/tgDRAT6/zIADAJm/5ICjP+hALz8X/1g/18C2P6Z/3YDYwKKABr9Lv84/70DxP95/v0DPQB5/v0DEwQvADD/AQCnAK/8vPv6/zIA4gGLAOP8TwN9/woCtQOa/74BAgGA/6IDbwAO/uX/YgAd/iYAnv5q/lcBgv5b/k0B8v6N/jUBvf57/iIBnf5c/hsBff4w/h8BJf6o/o4AIf53/rQASP75/gT/Iv7z/p3/H/7d/iYAgf74/nz+U/57/tAAKv7Z/pkASP6z/rEAhf4u//f9x/5C/6/9Cv9f/3z9S/+E/1D9l/+k/yn95f+o/x39AACu/yL9EP4W/xT/9f0F/7X/BP71/j4AQv4g/2/+mf7P/pcAF/4I/6UAcP79/p8AS/5k//f9mf58/6z95f6c/3P9N//G/z79kf/o/w795P/q/wr9AADt/xv9zP0u/yr/tv0l/83/zf0Z/1kAAv5L/3X+uf4G/4EA6v0h/58AX/4a/54AIP6W/+79b/6z/5j9v/7U/1b9If8AACH9jv8kAPb85/8sAPj8AAAtABD9mf09/xn/ef01/7z/j/0y/04A1P1p/27+jP7z/q4Arv0c/5MAIv4F/7UA//3J/9L9Sv7m/3z9nf4CAED9Cv8qABP9fv9LAOv83f9aAOn8AABcAP/8ev1c//j+VP1L/6H/XP1B/y4AuP2T/0/+Sv7E/uoAh/0U/40A5v3l/scA+P3k/8v9SP7+/3j9mv4TAEX9/f4wABn9bf9GAPL80P9fAO78AABkAAL9ff2G/+7+Vv1s/5P/V/1N/x4Atv20/1P+FP6V/jIBmP3r/okAxv24/uQA3/wM/jEDCv4EAOn9W/4OAJn9rf4WAF79Af8mADD9Z/84AA/9yv9RAA79AABWAB792P7G/ekEYP2Z/2j/dP07/wAAtP0ZADP+IP6g/ioBj/0K/5IAzP3K/uMAjv3Z/RUECP44AJT9a/43AEL9xf4lAA/9G/8MAPH8cP/3/+b8wP/u/+z8AADj/+D8OP26/1T/Yf1f/wQAnf0rAAb+of6e/qgAT/5A/usAAADK/TAFAAB8/pYBAAAv/h4D2f6r/vEAwv6V/uYAZP54/qUBF/82/uwCYP+E/oQBTf48/nMC3P7K/uUA1P7O/sgAuP6e/ikB9v1b/usBc/+b/kEBn/6U/lwBi/60/hEBsP7G/uIA3v7N/s0Axv50/r0BAACW/lABTv9r/gwC9v2B/oABYf6X/j8B6f7Q/qwAAABn/ikC//6x/hQB/P6Y/lUB5fxD/nQCpv1m/usBt/6H/tYA+f60/hoBEf+t/iMB4v7o/ocA0f7e/rgAov6p/hEBav6B/nkBbv3s/8T+AABU/fIFIv8e/dMF2/7d/P0FKf8C/TQGAAAV/X0GAAAA/T0Gev/W/EMGcv+r/FAGov+o/GkGAACe/HsGAAC9/C0GrP+x/DcGuP+L/DQGw/91/EQGAABZ/D4GAAB7/B4GkPzD/bYDav1t/bkERP6B/rABmvwV/uQCZ/1S/i4Caf6L/mwBHf6l/hgBhv0a/6QAzf3T/uYAFv3a/1D/Sv15/xsAbfxA/QEERP3V/AwFMf6D/rMBm/zO/T8DY/0w/mgCW/6T/ksBbv1P/xcAcv2Q/4//HP6n/hsBx/3O/tkAhv0G/48Ayv3q/1z+DP8XACz9Zf8XABv9xf8iAB79AAAgABn9Dv4qAMn9aP4qAH397v4H/u0Du/4dAEv9ef6H/mABAAAD/i8ET/00/pIC1/0N/kkDVP1Y/gAC/P1x/qcBjv57/oMBkf2+//T+LP6G/rIBaf2d/CoFjfzp/BcEC/2a/zcA2PwJAGD/s/3U/vIAX/0l/7MAA/6q/hwBQf6d/kUBjP0h/nICzfyY/VYDSf0EAKD+Lf0lAIv+Af1aAIT+A/5PAGL9cP5HAA/9y/4wAN/8Hv8PAMX8cP/w/7n8vf/U/7b8AADD/638+P1tADj9a/5ZAOb8xf48ALr8F/8aAKn8Zf/8/6D8sv/k/5n8AADT/5H83/2FACP9W/5sANP8uv5NAKr8Ef8tAJv8Yv8SAJP8rf8GAJD8AAD+/5D8if1HAOD9cf10AMD9l/x5AHH+vP2dAC39Rv6NAOv8uP59AM/8Gv9tAMz8ZP9iAM78rf9mAM78AAB2ANf8Lv2YAKX9fPx7AF3+Hv2cAKP9o/2TACL9Kv6KAOf8p/6JANf8Bv+KANv8Rv+LANT8nP+XAND8AQCmAM/8cvx6AEP+EP2aAJb9Vvza/0wAP/w7AG3/Ff0x/04Btfx4/+gAe/0K/5IB3f37/r0BAvz4/0gAC/xHAFX/wPxz/44BV/yr/wkBNP1U/9sBsP1H/wICz/sEAEQA8vtFADf/evyU/7oBFfzG/yMB8fx1/xQCdf1i/0UCvvv9/zgA7Ps0ADL/UfyZ/70B9fvI/ycBAQCm/FcFHv7f/hICWP4//ZwEzP23/RIE/P2c/rUCq/0v/nkDAQC4/X4EJv42/1ACKP8w/hUEt/6b/uADWP4m/+ECcP7z/oADA/5l/38Cdv6A//YCy/5//3wDGv/Z/CkFl//g/VMEuv07/n4CIP20/VwDvf2c/A4F6f5s/OIFAABy/DAGIv6d/swBCv0l/RwEr/8uAKT8AAA0ALH8z/2WACX9U/6BANz8uf5mALb8Sf2OAKr9GP9KAKf8Z/81AKL8xvx1AH3+GP1H/8sAtfzB/04AD/65/nEBx/3I/ksBc/3z/hYBh/wwAHb/kf8O/uX/nv8d/iYAYgFq/lcBfgFb/k0BDgGN/jUBQwF7/iIBYwFc/hsBgwEw/h8B2wGo/o4A3wF3/rQAuAH5/gT/3gHz/p3/4QHd/iYAfwH4/nz+rQF7/tAA1gHZ/pkAuAGz/rEAewEu//f9OQFC/6/99gBf/3z9tQCE/1D9aQCk/yn9GwCo/x398AEW/xT/CwIF/7X//AH1/j4AvgEg/2/+ZwHP/pcA6QEI/6UAkAH9/p8AtQFk//f9ZwF8/6z9GwGc/3P9yQDG/z79bwDo/w79HADq/wr9NAIu/yr/SgIl/83/MwIZ/1kA/gFL/3X+RwEG/4EAFgIh/58AoQEa/54A4AGW/+79kQGz/5j9QQHU/1b93wAAACH9cgAkAPb8GQAsAPj8ZwI9/xn/hwI1/7z/cQIy/04ALAJp/27+dAHz/q4AUgIc/5MA3gEF/7UAAQLJ/9L9tgHm/3z9YwECAED99gAqABP9ggBLAOv8IwBaAOn8hgJc//j+rAJL/6H/pAJB/y4ASAKT/0/+tgHE/uoAeQIU/40AGgLl/scACALk/8v9uAH+/3j9ZgETAEX9AwEwABn9kwBGAPL8MABfAO78gwKG/+7+qgJs/5P/qQJN/x4ASgK0/1P+7AGV/jIBaALr/okAOgK4/uQAIQMM/jED9gEEAOn9pQEOAJn9UwEWAF79/wAmADD9mQA4AA/9NgBRAA79KAHG/ekEoAKZ/2j/jAI7/wAATAIZADP+4AGg/ioBcQIK/5IANALK/uMAcgLZ/RUE+AE4AJT9lQE3AEL9OwElAA/95QAMAPH8kAD3/+b8QADu/+z8yAK6/1T/nwJf/wQAYwIrAAb+XwGe/qgAsQFA/usAJwGr/vEAPgGV/uYAnAF4/qUB6QA2/uwCoACE/oQBswE8/nMCJAHK/uUALAHO/sgASAGe/ikBCgJb/usBjQCb/kEBYQGU/lwBdQG0/hEBUAHG/uIAIgHN/s0AOgF0/r0BsgBr/gwCCgKB/oABnwGX/j8BFwHQ/qwAAQGx/hQBBAGY/lUBGwND/nQCWgJm/usBSQGH/tYABwG0/hoB7wCt/iMBHgHo/ocALwHe/rgAXgGp/hEBlgGB/nkBkgLs/8T+3gAe/dMFJQHd/P0F1wAC/TQGhgDW/EMGjgCr/FAGXgCo/GkGVACx/DcGSACL/DQGPQB1/EQGcAPD/bYDlgJt/bkEvAGB/rABZgMV/uQCmQJS/i4ClwGL/mwB4wGl/hgBegIa/6QAMwLT/uYA6gLa/1D/tgJ5/xsAkwNA/QEEvALV/AwFzwGD/rMBZQPO/T8DnQIw/mgCpQGT/ksBkgJP/xcAjgKQ/4//5AGn/hsBOQLO/tkAegIG/48ANgLq/1z+9AAXACz9mwAXABv9OwAiAB798gEqAMn9mAEqAH39EgEH/u0DRQEdAEv9hwGH/mABsQI0/pICKQIN/kkDrAJY/gACBAJx/qcBcgF7/oMBbwK+//T+1AGG/rIBlwKd/CoFcwPp/BcE9QKa/zcAKAMJAGD/TQLU/vIAoQIl/7MA/QGq/hwBvwGd/kUBdAIh/nICMwOY/VYDtwIEAKD+0wIlAIv+/wJaAIT+/QFPAGL9kAFHAA/9NQEwAN/84gAPAMX8kADw/7n8QwDU/7b8CAJtADj9lQFZAOb8OwE8ALr86QAaAKn8mwD8/6D8TgDk/5n8IQKFACP9pQFsANP8RgFNAKr87wAtAJv8ngASAJP8UwAGAJD8dwJHAOD9jwJ0AMD9aQN5AHH+RAKdAC39ugGNAOv8SAF9AM/85gBtAMz8nABiAM78UwBmAM780gKYAKX9hAN7AF3+4gKcAKP9XQKTACL91gGKAOf8WQGJANf8+gCKANv8ugCLANT8ZQCXAND8jgN6AEP+8AKaAJb9qgPa/0wAwQM7AG3/6wIx/04BSwN4/+gAhQIK/5IBIwL7/r0B/gP4/0gA9QNHAFX/QANz/44BqQOr/wkBzAJU/9sBUAJH/wICMQQEAEQADgRFADf/hgOU/7oB6wPG/yMBDwN1/xQCiwJi/0UCQgT9/zgAFAQ0ADL/rwOZ/70BCwTI/ycB4gHf/hICqAE//ZwENAK3/RIEBAKc/rUCVQIv/nkD2gE2/1AC2AAw/hUESQGb/uADqAEm/+ECkAHz/oAD/QFl/38CigGA//YCNQF//3wD5wDZ/CkFagDg/VMERgI7/n4C4AK0/VwDQwKc/A4FFwFs/OIF3gGd/swB9gIl/RwEUQAuAKT8MQKWACX9rQGBANz8RwFmALb8twKOAKr96ABKAKf8mQA1AKL8OgN1AH3+6AJH/8sASwPB/04A8QG5/nEBOQLI/ksBjQLz/hYBeQMwAHb/AP47/v4A4/91/zz9EP5a/ssAAAI7/v4AHQB1/zz98AFa/ssApv8W/icAqv9j/0X9kP7u/n7+WgAW/icAgwCd/jMBVgBj/0X9cAHu/n7+k/8L/uX/AACb/kMBZP9I/139L/7N/h4AbQAL/uX/nABI/1390QHN/h4AvAEh/jABnAEo/kgBL/8q/4L9Nf7l/pP/RP4h/jABZP4o/kgB0QAq/4L9ywHl/pP/5AFt/rQAlAE7/k8BhgFy/lIBAv8P/7f9W/7r/v3+HP5t/rQAbP47/k8Bev5y/lIB/gAP/7f9pQHr/v3+1gGZ/osAagF8/l0BtP7z/j3+EP4g/hQB1/78/gH+Kv6Z/osAlv58/l0BTAHz/j3+8AEg/hQBKQH8/gH+DAF7/mwBNQFy/noBff+d/jMB9P57/mwBy/5y/noB2QCj/h8B9ACP/jYBJ/+j/h8BAACC/zj9DP+P/jYBmgJj/1YC4vx2/x8Cqv1e/3gCuQOb/7sB7gBj/68DpAKPAEr9UQGY/zgDAv+R/jQBI/7E/mEAJP6N/qcAKf6+/pIAAACW/yv9pv43/879+P3+/v3/Zf5K//b91/0V/8T/Df+w/1j9wf8rAPD86f1a/3X+0v65/2b9ff0v/2gAh/88AO785v0O/6wAlv0X/48AAABkAPz8H/7z/5v9Uf1g/9z/df1C/wwAAP7y/9z9hP4SAHn9bP1J//7/wP4hAC798P4ZAP78uv6h/iABzP63/vcAyv6h/ukA4v7A/uYAG/+q/h4BN/1X/icCF/1O/jsCl/6b/jEBb/6B/nMB7v6w/gIBZv2B/5T/rP3V/6X+af+8/EgGkf/A/EEGAABi/CcGufww/qwCav6F/nYB9PwC/tUCQv6Z/i4B9f25/gABY/4cAJP9o/6I/lsBFP6m/hUBJ/6h/i0BsPys/VEDyf4qAPX8n/49APP8b/5QAPn87v4rALD8Tv6JAOX8gv6EANn8Qf8+AKT8wPyPAOT96Pxe/9kAg/yT//gAKvxhALb+qv3z/csDYf1i/RwESP4o/vsDE/87AJ38Ov8eAJb88P0//yECJf6x/pQBY/4l/y3+1f3O/wr+/gCR/jQB4wHr/uT/0QGO/rYA8QH6/qf/1gBx/2b9CQF9/3r9dQHq/pkAGgAMAAH9uQGl/7/9TwHz/oUAjgI6/z4A8wGx/+D9vAA9APz8/gAxABP9mAIy/1sATQL6/rAADABcAPf8aAKb/57+mgJ4/0H/iwJC/wwAEQK5/vkAzwEKAL79lAJJ//7/QAEhAC79bgEkAGH9EAEZAP78RgHE/uMAYwG1/psA3wCN/m8BpgB5/r0BaQG//vYA/gC3/hEB/ACw/hwBlwCR/lsBSACX/k0BugGc/kMB5QCq/h4BtAGV/j8BdgKi//T+ewCo/FwGawCX/EgGJABl/EAGEAM1/oQCbgPz/RgDlwOK/ZwDTQP8/H8EfgIQ/44A8gEZAOD9jgMF/RAE6f20/i8BxAFNADP9NwEqAPX8AQJeAEv9EgErALD8v/5DAK/8eQALAJH85QBcALr8FwFYAK38vwBmAM78OP6MAOv8Ff2cAJ39JQGJANn8CwLW/pYBYgLZ/jQBOAIk/+ABkf1b/yYCr/5H/38DDwQ+AC3/uQEw/5ICXAGE/z8D6QFU/2oCQQFDAK/8wAI0/74AnAAiAJX8+gHx/t8BBwKB/yf+GAL5/x7+OgJNAJv97gB9ANf89P9+/zn9Sv+i/iYBFAEE/9z91wEe/iEBpP7w/ln+ewF9/lUBGf8b/5r9jgFX/lABhv9X/0/9RQCb/j4B8PvI/ycB6fsvADb/hfyJ/+wBewOJ/+wBfgOJ/+wBvPv7/zQAwv6cANv8Of56/7kCW/xiAF3+tf5u/mUB7v6A/lAB2f6F/i4BZP74/rr+Mf73/lH/L/6O/rYAMP4H/wr/6f5P/5T96/0H/04Ar/5f/679Y//a/yP9+v8tAAf9LP/k/y/9kv4S/48Aqv4F/5IA5P9IAO/8l/10/6H+Y/1P/0//Af70/r8Adv1v/+/+cP4HAFz9Uf4FAIr91f4eAEX9N/8VACH9Rv8AAOj8FP8QABH94/4ZADn90v74/n8A0P63/tMApf9o/iICUP54/p0B+f6g/iABef+f/jYBz/1q/swBvf6L/uIAlv5//nUB6f1v/rEBnf1F/j4Chf+o/FwGlf+X/EgGgf1e/gwCaP1I/2oAqP30/soAYv1S/xwAtf4ZAFz9hf3Y/+D+wv0FAEz+jP0HAHj+6f1b/gkCdf0l/nECd/0e/6sARv6Z/nEBWv35/6/+p/0jABv+H/8MANj89f4gAND8yf41AMv8Pv8KAKT8uv5zAMP87P51AMv86P2OAP78of3m/m0Brf0C/6cBV/0y/7cB0vsmAL//xPsBAD4A6fvk/7wAIPyv/30BE/xHANb+1/1j/pcCzv1p/hgDLf7h/s4CZP8iAJX8h/8LAJH84P0kAPn9XP2aAFX9SwFu/mUBEgGA/lABJwGF/i4B7AHn/i8AVAET//39kQCX/zv9EwIQ/4oAugEF/6gAHAI7/83+RAIo/3//vwCl/0n9/QEY/6QAUAI1/yb/agHC/3X9TABVAOT8pgHP/4r9PAJ+/17+jABMAOz8rwJg/9z/XQLo/rgAfAESAHn97AAQABH9ugAAAOj8pgEH/qMDcQFZ/hAC6wFJ/i0CCgGm/jgB0wEq/gIB+ACm/jUBcwGw/gsBBwGg/iABNAHJ/tYAmgKB/5T/SwCD/FcGJQCA/CQGowJB/lACLgLa/tAAnQEcAJP98gEj/t0CdQGU/j0BdAIHAHj+PgIFAEz+2QGh/i0BsgKv/CAFJ/6N/rkBKv6n/lUBWQIjABv+4QAMANj8YQE9APP8kQFQAPn8wgAKAKT8E/8iAKD87QAiAKD8lwBKALn8/gKHAAv+eQBhAM38qgB4ANb8sf6DANT82gCKANj8CAQhANP/2gPQ/7AAnwAE/jIEuwOr/3cBnQOY/8ABTAOC/+4BEwFk/vwDHAQBAEcAUgAYAJX8FwK0/i8BZQH3/lL+IAIkAPn96gCb/iQB3QGA/qcAlwEt/k0Bnf8Q/gYAiQFK/k0BxACXAM/8YwGPANj8qwAA/8oDPP+XAM/8RAT7/zQAw/+lALP8IgKIAPj8Gf1o/0ICXv+fAML8xwF6/7kCXP2PAEr9lf5w/l0Bjf5l/lABrf5t/kIBqv5u/hsBJv6d/owAHf7r/uT/rP4T//39D/76/qf/Kv9x/2b9v//r/wb9H/43/3L+9/59/3r9tv0p/4EAkf8IAAH9Jf4d/6cAzP0g/5kAAABIAAf9JP7a/6P9UP1J/+z/9/3Y/8j9UP1a/5f/yf4hAC/9Mv8uAB39o/4VAFP9av8FAAX99P2y/gYBl/8dABz9mv/z/+r8zP6R/gYBLf4q/gIBuP+X/k0BOP+k/jEBJP6O/loBeP52/poBFf5x/sEBfP58/pABof1q/sEBwv3N/1z+ov9C/e4FAAAl/ScGzf+j/HYGtf+D/FcGevzu/UkDUv59/qwB3PyY/TIESv6S/kwBePyF/eQDIf6k/iABBf8eADX9UP6X/kIBxP3S/uoA1Pyr/JgEJ/3i/ecCcv/w/8z8R////778jP/w/538G/8UALb81/8xAKz8G/9cALr8Qf9mAM78i/8vAKH8a/6JANr89f3W/pYByP0k/+AB8fs+AC3/mvxZAPj+W/3l/WoDEP6P/n8DQP5y/7MC1v8AAJD8rv8YAJX8Bv7x/t8Bm/73/lL+2/2x/wr+awFw/l0BcwFl/lABUwFt/kIBVgFu/hsB2gGd/owAqwHw/gD/PgCo/x/9HAEn/7L9mQEJ/3P+bQDG/xz9RQIg/xgAkQET/5wABgAtAAf9agIu/8n/EgHp/zv9pgH9/rIAVAHu/0n9lgHb/s0AKgBgAOj84QHz/5v9AALy/9z9KwEeAEX9lgAFAAX9DAKy/gYBZgDz/+r8IAHU/sMATAHp/rAAFgHY/rMANwHM/o8AVAGO/sAAhQAF/h4ENAGR/gYBiQFq/ssALgHO/tUAQQHF/vMA6QJO/jsCyQJX/icCkQGB/nMBEwHA/v0AXgBC/e4FUQCe/DQGRwMw/qwClgGF/nYBtgGS/kwBKQJf/gUCnAGP/lsBpQGR/nUB3wGk/iABngJS/xwASwEZAFz90gGE/rEBFwJb/gkCugGZ/nEBjf2P/CYFo/0n/nQCjgDw/8z8CwEgAND8NwE1AMv8dADw/538Yv8GAJj8ngAGAJj8gQJeAM/9UABJALr8vwA+AKT8WwCCANT8kgCPANH8Ev99ANf8AATI/ycBcwHN/rgDBgRIAEb/1gGn/lUB2QGN/rkBKwLO/wr+/gCE/lIBtgCi/iYB/gEr/gsBXAHw/ln+0gG1/lwAvAHp/kj/6QFj/rwA0AHc/tv/NgBt/z/9yv9t/z/9+P1p/4sCR/yb/7sBoACF/u8D4/9h/hEEo/+b/ukDVf8A/8oDNgN3/xkCGfyx/34B7gKWAI797wCfANL8Ev2WAI79PgGcANv8MAOEAM79NAQWAKj/VgJe/3gCgvyJ/+wBzPsWAKj/ff5n/lQBjP5V/jgBkf5H/h8BHP5v/rMAVf7w/gD/FP7n/i8A5P4n/7L9b/+X/zv99//r/xT9Qf+l/0n9i/7q/pkA5v8MAAH9tP1Q/8L+hP02/23/sf7z/oUAQ/4U/6kAhv1L/wj/cv7z/1z9NP88AAP9U/1H/yMARf71/3T9bf1y/9X//f4sACT96f2l/gsBFP6b/ioBdf0q/1cAnf9FAAv9Gv6Y/jEBeP0z/1IAwv8HAAv9qv3n/sAA5v8iABz94v/n/+X8nf61/psAyf7M/o8ArP6O/sAAsP50/v8AgP0e/uwCd/5q/ssAqP44/rUCNf9T/nQCq/6C/owB2P6o/jIBQ/6J/lgBkv6m/jMBPf1I/kMCav/w/CkG6/7r/OwFAABq/F8GPP5D/UgFK/2r/7n/jP0V/5wAUv0c/esEZf8pABz9Av8d/mwDLv6A/nYB+/zw/1X/kfw//bMDF/0EAOr+v//c/878l//h/7j8a//0/6v82f/Z/5T8af9KALn8h/9hAM382/6JANn85fyC/5cAR/0X//QA+PshANP/JvzQ/7AARfyr/3cBY/yY/8ABtPyC/+4BaP35/e8C/f10/hsCzP/E/XEEAAAXAJ38gwFn/lQBdAFV/jgBbwFH/h8B5AFv/rMA0gHs/pf/5ABE/3/9sAGZ/r8AHADI/xL9jgFw/879iAGl/rMAUgIo/1gAywF9//X9qQAUAAj9gwIv/2gAGgIO/6wAaQJ0/6H+nQJP/0//6wAZABf9agIX/48AigJv/+/+kAEHAFz9zgAuAB39rwEFAIr9iAIz/1IAPgAHAAv9VgLn/sAAUAF0/v8AswFb/twAAQFu/ukBFwGJ/oABNwHR/swAMQJq/swBIQHN/rsAagF//nUBVALV/6X+PgLN/1z+MwCj/HYGQgB+/DoGfwJe/gwCDAMC/tUCdAIV/5wAvgGZ/i4BCwK5/gAB+wAeADX9ewLY/+D+7AGm/hUBLAOr/JgEUAOs/VED2QLi/ecCwfz3/BoE8vya/VYDpgL5/6/+QQDc/878uQD//7785QAUALb8rv/0/5L8UgD0/5L8KgAAAJD8KQAxAKz8xwKUAKb92gKaAKX9Vv94ANb85PsBAEcAegPO/08AfgOn/6IAwwMNAOT/1wPp/0oAdQOM/1MBBwNg/7sBNQDE/XEEzwJq/y4CmAL5/e8C4gG5/u0BAwJ0/hsC5gHD/lsC2wEM/zMCngER/zUDkgFd/+8CZgOJ/6kBowKEALP9XQIn/nQCcwKP/CYF2wFZ/y7+gAKbAF394v50/noBhf59/lUBigHt/rf+uAA5/279+QFM/uUAowEh/ioB5wJo/0ICCAGVANv8AQH3/ssDEATI/ycBXQCb/ukD+P6VANv8Iv6KAOT8evx2ADT+YP+F/u8DPgClALP8r/6Y/zgD8ANCANz+Ev9j/68DEPxCANz+dP4q/joBLv7s/pf/wv+o/x/9Z/4J/3P+HP9E/3/97f0Q/4oAk//G/xz9Rv4F/6gAA/4Y/6QAAAAOABb9R/6l/7/9e/01/wkADf6x/+D9Y/0//67/0f4WACn9o/9UAOv8s/2j/0z+mP4OAD/9af9AAP/8hf0Q/0kAkf31/osArP3P/rsA6f9WABj9lf33/osAAAAAAAD96v7a/pgA1f6y/roAmv5Y/vkAY/4z/gIBIf+N/m8BWv95/r0Bl/6//vYAaf+R/lsBRv6c/kMBfv2o/0P/RP/J/DsG8P7u/BQGzf+4/DAGAACb/CEGbf6I/ooB4/1t/ucBOP6C/rIBz/3S/uQAGP7W/JIFyP89AB396fzU/9L/L/2I/ykANP1e/4AAO/0RAJT+AADN/8T83//I/7H8uP/Y/6X8f/1eAM/91v9wANT8sP9JALr8Ff6NAPv8Jv+KANj8k/z8/+v/APzI/ycB/fxu/bsDR/4w/5IC5/55/5sD5wOx/34B+f2B/yf+jAEq/joB2QHU/iEA6QHp/nQAxQHI/qkA2gEc/7/+AgIO/2f/qQBl/1f93AHz/qEACQDr/xT9EwIk/yL/QQGK/4/9PwArAPD8fAGX/6X9FwJa/3X+eQA8AO78sAJJ/+z//wH0/r8AsAJa/5f/NwEiAC/97AGb/ioBFwKl/gsBYwBFAAv9XQEVAFP9twKN/67/yQAVACH95gGY/jEBGgAiABz9HgDn/+X8HQEZADn9NAG3/vcARgGh/iABNgGh/ukAgAIe/uwCHgHA/uYAnQEz/gIBZgFY/vkAaQGb/jEBvQGJ/lgBEgGw/gIBwwJI/kMClgDw/CkGFQHr/OwFMwC4/DAGxAFD/UgF2ALJ/1D/mAJI/2oAMQLS/uQAWAL0/soAmwApABz9XQGI/lsBiwIl/nECiQIe/6sAbwM//bMDpf+CANT84vyv/0UAyQLj//n+aQDh/7j8lQD0/6v8JwDZ/5T8AADn/4z8VAN4AHf+IgONAAL+eAN6AGj+NQOPAPf9+vtIAEb/QAOPAOT9nwM3AHX/3gNBAGL/F/5U/2oCZgNZAPj+oQNeAO7+xwNkANX+UQFH/38D1gNhALb+7QNHANb+OgG7/VMETQEI/egEAwNu/bsDAQLZ/N4E+AF6/VUEQgJg/1wCzgO8/xgBjAN8AFD+3wF6APX8awKNAF79KgKPACL9DgOa/VYDPwP3/BoEr/52/mwBI/6A/qcALv61/lwA5wAb/5r9cv5X/lABWP4l/j4BMP7c/tv/B/5M/uUAd/5K/k0BEf+fANL8bQCgAMf8iAGN//UCXP6QANr8hgN2ADT+pAGQANr8CAJp/4sCZv1j/1YCHwBh/hEE7/6R/5UDpQNiAF3+SgA6/hsE0PyEAM79bgAN/uX/J/7U/iEA+P+r/yD9V/9l/1f9UP6Z/r8A5P/I/xL95P07/83+vP0o/3//eP6l/rMAb/4T/5wAsP01/yb/lv7C/3X9cv06/z4AWv7P/4r9RP89APz8Av8xABP9GP7T/tkA7f9kAPr87/25/vkAxP3A/uAAzP9bAP38Sf2N/67/yf2+/uQAO/4sAJ/94f7t/pcArP33/bIDAADt/bQETf5b/twAj/5Z/hACFf5J/i0Cjf6w/gsBAACb/kUBnP1m/swBzP7J/tYAev61/v4ATP6V/j8BhP/p/GQGqf8R/W0Gr/+e/DQGAACR/Z0F8Pw1/oQCe/2t/XAEkvzz/RgDKP3J/1D/afyK/ZwDs/z8/H8ELv6z/gUBAAA/ACP9Dv4j/t0CcvwF/RAEP/7F/LUF4fw4APD+Gf1AAIf+N/3j//n+AADG/5z8VP06ADH+AABUAMf8iP50AMX8bv+PANH8hvzO/08Agvyn/6IA7v2+/lwBPfwNAOT/Kfzp/0oAi/yM/1MB+fxg/7sBMf1q/y4CYf8E/jIEWv9e/bUETP3a/JEEi/+0/E0FAQAs/d8E7f5k/vwDpP6E/z8D8v58/JIFTv54/IQFAABh/NAFIf56APX81v2PACL9lf2NAF79kv8N/uX/dAHw/oD+YQCD/zf9CAL+/v3/oAHb/qgAKQIV/8T/8wCw/1j9LgG5/2b9bgES/48AVgEF/5IAHABIAO/83AHa/6P9zAA8AAP9rQJH/yMACQLY/8j9AwEsACT9bwL1/osAewIQ/0kAVALP/rsAFwBWABj9awL3/osAaQAdABz9LgH4/n8AVAL3/bIDjQDH/R8FMAG3/tMAWwBo/iICsAF4/p0B3AGO/loBhwCf/jYBQwGL/uIAFwJv/rEBYwJF/j4CXwJq/sEBvADJ/DsGEAHu/BQGhgPu/UkDhQKt/XAEJAOY/TIEqAJu/w4AiAOF/eQD6AHW/JIFOAA9AB39sAGX/kIBPALS/uoAFwPU/9L/zAJe/4AA//6z/BMGAACTANn8xQIRAJT+IQDI/7H8SADY/6X8sPwgAG3/Xf2EALP9KwBwANT8OQKcACv9/AGWAAf9dQAvAKH8mvyJ/6kBGwOC/5cAuQIX//QAuwIP/zABGwNQ/yABuQIa/3QBjwJN/+8BFwNU/28BNQQaAK7/MATh/7kApgBe/bUEnwJi/RwEVgLz/csDtALa/JEEuAEo/vsDdwC0/E0FwAFy/7MC8AJq//wB6wKcAJ39UQKZACn9kQKgAGH9cwFdALv8HgOv/0UAsgF4/IQFDwF8/JIFqgF3ANX8JQKx/wr+xP73/iH+af4t/k0BSP85/279nf6PANj8HgN2/x8CLAGW/3kDnv2OAB39eP6N//UCNQTh/7YAogCfAML8k/+gAMf8YgKOAB39AQCrAMD8EQGR/5UDt/86/hsEXgAa/icAaQAW/gYAjP7w/oD+F/7p/nQAn/+D/zf9O/7I/qkAJP7z/qEAAADM/x79cv5w/879u/0g/xgANf59//X9lv0u/8n/7v7p/zv9tP9VAOT8xP1+/17+rP7u/0n9dP9MAOz8aP0y/1sAs/36/rAAo/3o/rgAAABhAA/9O/45AGf9C/4zAK79kv4kAGH94P7U/sMAuv7E/uMA6v7Y/rMALP7L/YoE2/7v/W0Ec//H/R8FEf0i/uQCH/3w/aAD0v7O/tUArf9+/pEBAAB0/tMBv/7F/vMABP+w/hwBAv+3/hEBAACK/msBVf53/pEB7f7A/v0AAADx/IUGvv9+/DoG2/+A/CQG9f59/V8Fyfwp/s0CtPzv/XkDXf1B/lACWP1u/w4Agv0Q/44Aif33/tYATv2v/CAF3P26/gkBBv5BAHr9Nf5kAAn9M/1uAB3+6f5YAK38Of2UAKb93vyNAAL+rPx4AHf+Jv2aAKX9iPx6AGj+zv+hAM/8nv3Z/jQBYfw3AHX/IvxBAGL/X/xeAO7+Hv65/u0BGv7D/lsCJf4M/zMCjf7N/rgDef9u/B0GVv53ANX8jf5dALv8vv1g/1wCJf5Z/y7+0v00AMj9tP1zAHT9gP2bAF39l/8W/gYAov8a/icA5QFn/sAAGwCN/yv9CACr/yD9WgE3/8791wFY/ugAFQIH/04AmwFK//b9nQDa/yP9SgIp/4EA2wEd/6cATAJQ/8L+fAI2/23/1ADk/y/9NAIg/5kAegJL/wj/jgHz/1z9XQBUAOv8EwBkAPr8uwH1/3T9TQKj/0z+kwJy/9X/lwBAAP/8PALA/uAAiwIq/1cANwK+/uQA9QEzAK79xQE5AGf9JQHv/W0E1AHL/YoEUwB+/pEByACk/jEBZAJm/swB6wFx/sEBiAF2/poBhAF8/pABfADp/GQGVwAR/W0GCwF9/V8FrgF9/qwB1QKr/7n/rgIc/esE0gGA/nYBwQHF/LUFBQPw/1X/AADP/GYGmP3f/gEBHwM4APD+5wJAAIf+6QIEAOr+kwIcAE7++gFBAHr9ywFkAAn94/xsAIH+7P16ACr9bQI2APL9rAI6ADH+sgGJAOX86wGNAPv8fgGEANn8Mvy8/xgBGAKOAP78GANe/9kAbQP8/+v/fQOT//gAKQJj/pcCMgJp/hgD0wHh/s4CbwJb/yYCEAI//yECpAKaAFX9GgE9AKH8FAJ6ACr9TAJzAHT9UAMgAG3/RwFZAK38yAGMAOv8nQEl/y3+LgI0AMj9AQGz/BMGFv+b/iQBAv+E/lIBu/+b/j4BHgF0/noBUQF2/mwB7P4E/9z9Kf4e/iEBF/5j/rwARP7p/kj/qAEl/j4BegBX/0/9Xf4h/ioBAQAX/kIE1P6W/3kD//73/ssD3gGKAOT8y/vh/7YAFwQvADb/yvx3/xkC3v2IAPj8G/5n/sAA5f+N/yv9Jv4c/7/+/v0O/2f/Kf5Y/ugAYP7b/qgA7f0k/yL/v/6K/4/9rv0o/1gAhP6X/6X9V/8UAAj9Wv79/rIA9P9cAPf8Ff8ZABf9av7b/s0A1v9gAOj8mP2b/57+Zv14/0H/b/2V/33/Z/1p/7b/Mf4KAL79TP2n/1v/af4xAGD9mP4wACX9tP7p/rAAWv4H/qMDe/8F/h4E//5u/ukBi/8y/hEDAABN/psC6f6J/oAB9v6m/jgByf7R/swACP+m/jUB3/7N/rsAiv2i//T+sf/y/D8GAADe/DoG3P9l/EAG1/1f/gUCZP6P/lsBW/6R/nUB0v3a/tAADv4ZAOD9AAAX/qcDi/6U/j0BYf3G/xb/Lv6E/rEBbf0cAE7+bf4+ACf9PP5NADP9mv5LAMz8//1eAEv9k/02APL9BP6WAAf9x/2cACv9Av2HAAv+y/yPAPf95fxQ/yABRf0P/zABR/0a/3QBcf1N/+8B6fxU/28By/saAK7/0Pvh/7kAOfxkANX+s/4I/egExv67/VMECP56/VUE//3Z/N4EYv4R/zUDuf5ZAK385v49AKH86P35/x7+xv1NAJv9b/2gAGH93QHE/mEA3AGN/qcAnAH4/rr+zwH3/lH/1wG+/pIA0AEH/wr/FwFP/5T9QQDr/wb9UQFf/6794QE3/3L+bwAIAAH9hQI1/wkAvQEU/6kAnQI//67/LwEWACn96AHT/tkAaAEOAD/9kQKV/33/mQJp/7b/NABbAP38tAKn/1v/lwExAGD9xQEsAJ/9aAEwACX9HwHt/pcAFgHa/pgAKwGy/roA7wIi/uQC4QLw/aADywBT/nQCWAE4/rUCdQAy/hEDVQGC/owBKAGo/jIBqwF3/pEBhgG1/v4AbgGm/jMBggKo/0P/TwDy/D8GlwC8/EgGbwDA/EEGNwMp/s0CTAPv/XkDkwGI/ooBHQJt/ucByAGC/rIB0gGz/gUB/gAd/mwDnwLG/xb/dwL3/tYA0QKI/ykAJAK6/gkBQP00/74AkwE+ACf9ZgFLAMz8Y/5iANn8zQJuAB3+xgAeAJb8RgFzAMP8eAF0AMX8FAF1AMv8NAChAM/8r/2ZACn9dPx8AFD+lQGJANr8EP1q//wBXwLm/m0BEgK+/lwBUwIC/6cBqQIy/7cBbv5d/+8CLgQmAL//PAQBAD4AFwTk/7wA4AOv/30BGQF5/5sDpQLl/WoD8AGP/n8DnQFiANn8HQNsAIH+hwBu/B0G7QA7AJ38aALf/gEB2wGx/pQBTwGDANT8DAB+/zn9PAH3/iH+Av4r/gsBdv7t/rf+YwAQ/gYAyf+nAML8kQON/98BHwKKAPr83f8h/jUENQQXAKv/zPvh/7cAO/57/7gCrf6W/z0DIP1r/zwCcgBb/gMEZP+aAMr80QNaAKb+z/6SANr8pgKVAE/96P6R/5MDGv+WANb84AJr/zwCXAOE//oBOwOKANr9OQCnAML8nACaAMr8sP1h/20CJQE1/6wDUAJh/20CGAGR/5MDYv6MANr8Gvyw/30BpPyE//oB4f2KAPr80gC8/t8D5gCWANb8b/yN/98BUwGW/z0D5gOw/30BngGMANr8xQF7/7gCZgAT/gYAMQGSANr8xfyKANr9y/sXAKv/Wv2VAE/9L/xaAKb+dv5Z/lIBpv5w/mYBh/5v/lcBmf5j/jkBZv4j/jgB/f6H/kgBzv52/lQBJ/67/l0AIv6C/qYAcf7w/rn+Pf7v/kz/KP7k/t7/Gf5m/roAH/7U/mkAxf+J/y/9Lv6m/qgA9v+T/yv9x/4d/9T9Sf4I/7v+AP81/5b9G/4B/1r/Of9U/2r9Dv7z/u//ef92/0X9Bf79/oEAwP/J/xL9Rf7p/qkA9//K/xn9iv5T/879A/4t/8f+0/5s/5P93f0c/3b/G/+Q/2H92/0P/w4AaP+5/zD9cv7D/qsA0v0f/4oAwf8MAPv8O/4X/6cA+P8NAA/9Xf6K/8n9yv1F/8z+q/6n/4T9nv0v/3r//v7O/0r9mv0s/xUAXv/5/xT9l/4G/44Ae/4N/50Al/0u/3QAvP9FAOj8B/4Z/6kA+P9IAP78M/7C/7H9o/1h/7D+gf7d/2f9cP1A/13/3v4DAC/9Yf0///r/Tv8tAAD9O/9AAP38OP7n/scAbf0w/18Aq/9YAOT8yf0D/64A8P9jAPT8Hv7p/5n9k/2G/5v+bP4AAFf9X/1i/0X/yv4fACn9Sv1U/+H/b/1s/8b/Mv82AA/96P2s/gUBgP0Z/1AAn/9PAPn8p/3Y/roA6/9gAAj9J/79/679ev4MAGz9zv4gADv9Wf14/67/Pv8JAAj97v2p/gsBgP0d/0oAmP8GAAn9rP3Y/rwA5P8DAAX9O/40AIP9lv4qAET96v4YAB79zf68/u4AzP75/pAA7P7h/qQAwP7e/oQAO/7w/RkE0f68/qQAcv/u/aIEu/6E/v8ASv0J/kgDdv6F/rwA1/5U/kcC1f69/toAhv5b/uMAmf9P/pECZv5m/tUBFf9//qMBq/91/s0B2/6X/lkBvv7N/t0AJ/4+/vYAAf+v/iQBsv+L/mcBLP+b/kkBY/6o/iIBuv+b/kEBQf+m/icBZf1e/vsBp/5j/gAB0v6y/skA2/7U/r8AtP60/v8ANP5x/q4Bl/7P/tcAh/57/okBRP6M/lEB5P6b/hQB9f69/voAzP64/g8BQ/6L/mwBjv1Z/voBdf2R/0X/pf22/6b+rv8T/ScGR//T/DAGWv/W/E0GwP/w/HsGvv/V/D0Giv+p/EQGov+N/E8G1v9z/F0G1v+b/CYG3f9s/CwGiP+H/ZEFnPwR/g4DDf1K/lUCdP6C/pAB+f1w/tQB+/zO/fADR/6M/lYBNP6O/fME6fwc/rIC2P1m/vkBPP2d/7L/ZP6N/oABcv1A/14Aavy//XoDSf6W/j0B9/24/gIBq/3x/sUAwfxL/WEEJ/4A/XcFYP1s/9r///3F/uoAbP0x/1oApv3y/rQAM/8iACb9mf80ABr96P8/ACH9OP4cALf9jf4bAHX93P4bAEb9fv4e/isDg/8a/pcDxf0y/owC3v13/pQBd/6F/mUBp/6M/lABX/6i/iMB/fw5/okCdf25/y//oP3x/5L+OP6c/igB3v1b/gkCnf30/s8AuPzE/JEEJv7O/KkFC/3u/eQCDv2+/8T/Uv6U/m8Bdvxa/a0D7P24/gEBU/1R/3UA//wdAOv+KP3x/+/+S/3U/wX/e/0TAGH+mv/m/878O/5CAEz9Sf/9/8/89P4bAOT84f/S/8n8nP42AAr9nv5EAN78kv/l/6j8O/5YABz9Q/8EAK/88/4lAL/83P/M/5/8Yf0oAD7+Rv1UACb+1/9QAML8D/6UAAP9hv5+AND87P5nALz8RP9SALr87vyLAAb+jP9HALj80/yOAP39tPyU/50Azf3c/oABGP0y/wkBc/32/lIBZ/wGAOv/F/wXANz/Ufy8/6kAkP0q/8sBtvxw/zoBH/0//5gBzfsgALX/2fvk/7sALvyv/30BevxdAPb+SfxhAOL+BPw+APL+Dv+K/YUEk/0m/gIDSf2l/cUDof0c/XoECP6V/jgCNP77/nkCIP5d/sUDGv68/ioDrP87/dQEgv7x/ScEcv6j/EEFeP9n/MEF1v8XAJr8G/6EAPb8if5oAL385/5JAKP8Pf8tAJn8if8bAJT8/v0a/wECFP7M/rgBnP7x/mH+kP4J/zT+Qf5B/yz+Df5t/y7+6P2a/xn+1P3A/wX+3/3h/xf+5/0SABH+2f0tAOD9zP0+ALH9v/1gAIb9if2VAFv9eP2fAGD9mv8T/gYAigFZ/lIBWgFw/mYBeQFv/lcBZwFj/jkBmgEj/jgBAwGH/kgBMgF2/lQB2QG7/l0A3gGC/qYAjwHw/rn+wwHv/kz/2AHk/t7/5wFm/roA4QHU/mkAOwCJ/y/90gGm/qgACgCT/yv9OQEd/9T9twEI/7v+AAE1/5b95QEB/1r/xwBU/2r98gHz/u//hwB2/0X9+wH9/oEAQADJ/xL9uwHp/qkACQDK/xn9dgFT/879/QEt/8f+LQFs/5P9IwIc/3b/5QCQ/2H9JQIP/w4AmAC5/zD9jgHD/qsALgIf/4oAPwAMAPv8xQEX/6cACAANAA/9owGK/8n9NgJF/8z+VQGn/4T9YgIv/3r/AgHO/0r9ZgIs/xUAogD5/xT9aQEG/44AhQEN/50AaQIu/3QARABFAOj8+QEZ/6kAzQHC/7H9XQJh/7D+fwHd/2f9kAJA/13/IgEDAC/9nwI///r/sgAtAAD9xQBAAP38yAHn/scAkwIw/18AVQBYAOT8NwID/64AEABjAPT84gHp/5n9bQKG/5v+lAEAAFf9oQJi/0X/NgEfACn9tgJU/+H/kQJs/8b/zgA2AA/9GAKs/gUBgAIZ/1AAYQBPAPn8WQLY/roAFQBgAAj92QH9/679hgEMAGz9MgEgADv9pwJ4/67/wgAJAAj9EgKp/gsBgAId/0oAaAAGAAn9VALY/rwAHAADAAX9xQE0AIP9agEqAET9FgEYAB79MwG8/u4ANAH5/pAAFAHh/qQAQAHe/oQAxQHw/RkELwG8/qQAjgDu/aIERQGE/v8AtgIJ/kgDigGF/rwAKQFU/kcCKwG9/toAegFb/uMAZwBP/pECmgFm/tUB6wB//qMBVQB1/s0BJQGX/lkBQgHN/t0A2QE+/vYA/wCv/iQBTgCL/mcB1ACb/kkBnQGo/iIBvwCm/icBmwJe/vsBWQFj/gABLgGy/skAJQHU/r8ATAG0/v8AzAFx/q4BaQHP/tcAeQF7/okBvAGM/lEBHAGb/hQBCwG9/voANAG4/g8BvQGL/mwBcgJZ/voBiwKR/0X/WwK2/6b+UgAT/ScGuQDT/DAGpgDW/E0GQADw/HsGdgCp/EQGXgCN/E8GKgBz/F0GKgCb/CYGIwBs/CwGeACH/ZEFZAMR/g4D8wJK/lUCjAGC/pABBwJw/tQBBQPO/fADuQGM/lYBzAGO/fMEFwMc/rICKAJm/vkBxAKd/7L/nAGN/oABjgJA/14AlgO//XoDtwGW/j0BCQK4/gIBVQLx/sUAPwNL/WEE2QEA/XcFoAJs/9r/AQLF/uoAlAIx/1oAWgLy/rQAzQAiACb9ZwA0ABr9GAA/ACH9yAEcALf9cwEbAHX9JAEbAEb9ggEe/isDfQAa/pcDOwIy/owCIgJ3/pQBiQGF/mUBWQGM/lABoQGi/iMBAwM5/okCiwK5/y//YALx/5L+yAGc/igBIgJb/gkCYwL0/s8ASAPE/JEE2gHO/KkF9QLu/eQC8gK+/8T/rgGU/m8BigNa/a0DFAK4/gEBrQJR/3UAjf/H/FIGRP6W/KoFB/2z/JoEv/xJ/bYDRf3k/ecC8/1i/g0CN/6h/nwBDf6s/j8Bwf3F/hoBbf0D/+MA0v+NANf8D/1v/4wAAQMdAOv+2ALx/+/+tQLU/wX/hQITAGH+ZgDm/878xQFCAEz9twD9/8/8DAEbAOT8HwDS/8n8ZAE2AAr9YgFEAN78bgDl/6j8xQFYABz9vQAEAK/8DQElAL/8JADM/5/8v/zr/+H/vvxMAPb+Gv1+ABP+pf2CAGb9K/5vAPz8lP5TAMD86v4zAKX8O/8TAJv8iP/8/5X81//r/478KQDr/478eAD8/5X8nwIoAD7+ugJUACb+xQATAJv8KQBQAML88QGUAAP9egF+AND8FAFnALz8vABSALr8EgOLAAb+dABHALj8LgCNANf8LQOOAP39hQB7ANT8e/97ANT8Nf95ANf85f6AANX8d/6HANv89f2TAAT9ZP2eAFz9w/yQAO79LvxlAMX+4fsmAMn/A/zd/7cAZPyg/2gB0/x3/9kBTAOU/50AMwLc/oAB6AIy/wkBjQL2/lIBmQMGAOv/6QMXANz/rwO8/6kAcAIq/8sBSgNw/zoB4QI//5gBT/1h/xIC1/1V/0ECSP5Z/6YCj/5W/zwD2/41/6wDLv+8/t8Djv9b/gMEJQAh/jUEMwQgALX/JwTk/7sA0gOv/30BhgNdAPb+twNhAOL+/AM+APL+8gCK/YUEbQIm/gIDtwKl/cUDXwIc/XoE+AGV/jgCzAH7/nkC4AFd/sUD5gG8/ioDVQA7/dQEfgHx/ScEcQFW/zwDuAFZ/6YCKQJV/0ECsQJh/xICLQN3/9kBnAOg/2gB/QPd/7cAHwQmAMn/0gNlAMX+PQOQAO79nAKeAFz9FgEzAKX8bAFTAMD81QFvAPz8WwKCAGb95gJ+ABP+QgNMAPb+QQPr/+H/8QJv/4wAjgGj/EEFiQBn/MEFKgAXAJr85QGEAPb8dwFoAL38GQFJAKP8wwAtAJn8kwID/+MAdwAbAJT8PwLF/hoB8wGs/j8ByQGh/nwBDQJi/g0CuwLk/ecCQQNJ/bYDCwKTAAT9AgIa/wEC7AHM/rgB+QKz/JoEiQGHANv8ZAHx/mH+cAEJ/zT+vwFB/yz+8wFt/y7+GAKa/xn+LALA/wX+IQLh/xf+GQISABH+JwItAOD9NAI+ALH9QQJgAIb9vAGW/KoFcwDH/FIGdwKVAFv9iAKfAGD9GwGAANX8ywB5ANf8RgCb/kEBQgDV/D0GCABIAP78CP+j/iEB+ACj/iEBvAEi/hUBRP4i/hUBff48/j0BgwE8/j0BNATh/7cA1wFw/s0AKf5w/s0A",
  fat: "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",
  hipsWide: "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",
  pregnant: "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"
};

// src/ui/webgl-belly.ts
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
function decodeBase64Bytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function decodeInt16Floats(b64) {
  const bytes = decodeBase64Bytes(b64);
  const view = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
  const out = new Float32Array(view.length);
  const inv = 1 / MIDRIFF_QUANT;
  for (let i = 0; i < view.length; i++) out[i] = view[i] * inv;
  return out;
}
function decodeUint16(b64) {
  const bytes = decodeBase64Bytes(b64);
  return new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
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
  const steps = 40;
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
function buildRealMidriffMesh(vol, parts, build, predHipRatio) {
  const asset = getMidriffAsset();
  const vCount = MIDRIFF_VERT_COUNT;
  const hasPrey = parts.length > 0 && vol.preyProg < 0.96;
  const tightness = hasPrey ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1) : 0;
  const skinPad = 0.038 + (1 - tightness) * 0.03;
  const fluidLin = vol.nonPreyFrac > 2e-3 ? Math.cbrt(vol.nonPreyFrac) : 0;
  const liqLin = vol.liquidFrac > 2e-3 ? Math.cbrt(vol.liquidFrac) : 0;
  const totalLin = vol.totalFrac > 2e-3 ? Math.cbrt(vol.totalFrac) : 0;
  const buildMorph = build === "average" ? null : asset.morphs[build];
  const hipDelta = asset.morphs.hipsWide;
  const pregDelta = asset.morphs.pregnant;
  const hipWeight = clamp((predHipRatio - 1) * 1.35, -0.35, 1.35);
  const pregWeight = hasPrey ? clamp(0.45 + totalLin * 0.85 + fluidLin * 0.45, 0.35, 1.85) : clamp(totalLin * 1.35, 0, 1.95);
  let mOrigin = [0, -0.05, 0.22];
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
  }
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
    const frontFactor = smoothstep(-0.04, 0.22, pz);
    const vFactor = smoothstep(0.04, 0.24, yNorm) * smoothstep(0.96, 0.78, yNorm);
    const mask = frontFactor * vFactor * (asset.isBoundary[i] ? 0 : 1);
    bellyMask[i] = mask;
    if (liqLin > 0.05 && mask > 0.01) {
      py -= liqLin * 0.055 * mask;
    }
    if (hasPrey && tightness > 0.06 && mask > 0.03) {
      const rel = [px - mOrigin[0], py - mOrigin[1], pz - mOrigin[2]];
      const rBase = vLen(rel);
      if (rBase > 1e-4) {
        const dir = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase];
        const rHit = findMannequinHitRadius(mOrigin, dir, parts, skinPad, 0.046);
        if (rHit > 0) {
          const rPush = smax(rBase, rHit, 0.078);
          const rFinal = rBase + (rPush - rBase) * tightness * mask;
          px = mOrigin[0] + dir[0] * rFinal;
          py = mOrigin[1] + dir[1] * rFinal;
          pz = mOrigin[2] + dir[2] * rFinal;
        }
      }
    }
    verts[i] = [px, py, pz];
  }
  if (hasPrey) {
    const relaxPasses = Math.round(6 + (1 - tightness) * 5);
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
        const blend = 0.36 * w;
        let nx = cur[0] + (ax - cur[0]) * blend;
        let ny = cur[1] + (ay - cur[1]) * blend;
        let nz = cur[2] + (az - cur[2]) * blend;
        if (tightness > 0.14 && w > 0.16) {
          const dist = evalMannequinDist([nx, ny, nz], parts, 0.046);
          if (dist < skinPad) {
            const g = evalMannequinGrad([nx, ny, nz], parts, 0.046);
            const push = (skinPad - dist) * clamp(tightness * 0.92, 0, 1) * w;
            nx += g[0] * push;
            ny += g[1] * push;
            nz += g[2] * push;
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
  float frontMask = smoothstep(-0.02, 0.35, p.z) * aEdgeFade;
  float breath = sin(uTime * 1.9) * 0.007;
  float jig = uJiggle * sin(uTime * 15.0) * 0.032;
  p.z += breath * frontMask;
  p.y -= jig * frontMask;
  if (uStruggle > 0.05) {
    p += aNorm * sin(uTime * 4.2 + p.y * 8.0 + p.x * 6.0) * 0.005 * uStruggle * frontMask;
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
  float nearP = 0.5;
  float farP = 6.0;
  float fovScale = 2.15;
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
    vec3 mBase = mix(mDark, mLight, wrapDiff);
    mBase += vec3(0.36, 0.28, 0.44) * rimDiff * 0.45;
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
    float liqY = mix(-0.44, 0.38, clamp(uAcid * 0.38 + clamp(uFill, 0.0, 1.1) * 0.48, 0.08, 0.90)) + wave;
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
  const predHipRatio = clamp((state.character.hipSize || 92) / predHeight / 0.557, 0.78, 1.45);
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
  const scales = activePrey.map((e) => clamp(Math.cbrt(e.remL / refL) * 0.84, 0.34, 1.12));
  const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1;
  activePrey.forEach((entry, idx) => {
    const { item, remL } = entry;
    const sc = scales[idx];
    totalPreySolidL += remL;
    weightedProgSum += clamp(item.progress / 100, 0, 1) * remL;
    if (item.lifeState !== "dead" && !item.sleeping && !item.hold) {
      maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1));
    }
    const baseZ = 0.26 + sc * 0.19;
    const depthY = -0.05 + ((item.depthPct ?? 50) - 50) / 300;
    let offset = [0, depthY, baseZ];
    if (activePrey.length === 2) {
      const spreadX = 0.17 * avgScale;
      offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.03 : -0.02)];
    } else if (activePrey.length >= 3) {
      const spreadX = 0.2 * avgScale;
      if (idx === 0) offset = [0, depthY + 0.08 * avgScale, baseZ + 0.05];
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
  const bellyMeshData = buildRealMidriffMesh(volBreakdown, mannequinParts, resolvedBuild, predHipRatio);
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
