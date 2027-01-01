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
  const skinPad = 0.048 + (1 - tightness) * 0.032;
  const fluidLin = vol.nonPreyFrac > 2e-3 ? Math.cbrt(vol.nonPreyFrac) : 0;
  const liqLin = vol.liquidFrac > 2e-3 ? Math.cbrt(vol.liquidFrac) : 0;
  const totalLin = vol.totalFrac > 2e-3 ? Math.cbrt(vol.totalFrac) : 0;
  const buildMorph = build === "average" ? null : asset.morphs[build];
  const hipDelta = asset.morphs.hipsWide;
  const pregDelta = asset.morphs.pregnant;
  const hipWeight = clamp((predHipRatio - 1) * 1.35, -0.35, 1.35);
  const pregWeight = hasPrey ? clamp(0.65 + totalLin * 0.95 + fluidLin * 0.35, 0.55, 1.9) : clamp(totalLin * 1.35, 0, 1.95);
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
    const frontFactor = smoothstep(-0.02, 0.24, pz);
    const vFactor = smoothstep(0.06, 0.22, yNorm) * smoothstep(0.95, 0.78, yNorm);
    const mask = frontFactor * vFactor * (asset.isBoundary[i] ? 0 : 1);
    bellyMask[i] = mask;
    if (liqLin > 0.05 && mask > 0.01) {
      py -= liqLin * 0.048 * mask;
    }
    if (hasPrey && tightness > 0.06 && mask > 0.03) {
      const rel = [px - mOrigin[0], py - mOrigin[1], pz - mOrigin[2]];
      const rBase = vLen(rel);
      if (rBase > 1e-4) {
        const dir = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase];
        const rHit = findMannequinHitRadius(mOrigin, dir, parts, skinPad, 0.055);
        if (rHit > 0) {
          const rPush = smax(rBase, rHit, 0.115);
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
    const relaxPasses = Math.round(9 + (1 - tightness) * 6);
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
          const dist = evalMannequinDist([nx, ny, nz], parts, 0.055);
          if (dist < skinPad) {
            const g = evalMannequinGrad([nx, ny, nz], parts, 0.055);
            const push = (skinPad - dist) * clamp(tightness * 0.88, 0, 1) * w;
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
  const scales = activePrey.map((e) => clamp(Math.cbrt(e.remL / refL) * 0.68, 0.32, 0.84));
  const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1;
  activePrey.forEach((entry, idx) => {
    const { item, remL } = entry;
    const sc = scales[idx];
    totalPreySolidL += remL;
    weightedProgSum += clamp(item.progress / 100, 0, 1) * remL;
    if (item.lifeState !== "dead" && !item.sleeping && !item.hold) {
      maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1));
    }
    const baseZ = 0.14 + sc * 0.17;
    const maxShiftY = Math.max(0.02, 0.34 - sc * 0.34);
    const depthY = clamp(-0.01 + ((item.depthPct ?? 50) - 50) / 360, -maxShiftY, maxShiftY);
    let offset = [0, depthY, baseZ];
    if (activePrey.length === 2) {
      const spreadX = 0.15 * avgScale;
      offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.03 : -0.02)];
    } else if (activePrey.length >= 3) {
      const spreadX = 0.18 * avgScale;
      if (idx === 0) offset = [0, clamp(depthY + 0.07 * avgScale, -maxShiftY, maxShiftY), baseZ + 0.04];
      else if (idx === 1) offset = [-spreadX, clamp(depthY - 0.04 * avgScale, -maxShiftY, maxShiftY), baseZ - 0.02];
      else offset = [spreadX, clamp(depthY - 0.04 * avgScale, -maxShiftY, maxShiftY), baseZ - 0.02];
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
