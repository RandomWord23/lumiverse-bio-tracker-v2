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
var MIDRIFF_VERT_COUNT = 3424;
var MIDRIFF_QUANT = 1e4;
var MIDRIFF_MIN_Y = -0.52;
var MIDRIFF_MAX_Y = 0.52;
var MIDRIFF_BASIS_B64 = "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";
var MIDRIFF_INDICES_B64 = "4gL+CSQK4gIkChoE4QLTBSQK4QIkCv4JQAAUCSQKQAAkCtMFQQD/CSQKQQAkChQJ5wIaBCQK5wIkCv8JRwN3AyUKRwMlCmkHPAB4AyUKPAAlCncDOgBpByUKOgAlCngD4QLwCCYK4QImCtMF8AjgAqwG8AisBiYKJgqsBjkAJgo5ADsE0wUmCjsE0wU7BEAAVAFbCScKVAEnCpAIWgFcCScKWgEnClsJPQBrBycKPQAnClwJNQCrBCcKNQAnCmsHUwGQCCcKUwEnCqsEDwMOCigKDwMoCmoHEgO9BSgKEgMoCg4KFgMmCCgKFgMoCr0FNADUBSgKNAAoCiYIQgBqBygKQgAoCtQF4AIVCCkK4AIpCqwGMwB5AykKMwApChUIOQCsBikKOQApCnkD2QIUCCoK2QIqCu8I2AKACSoK2AIqChQIMgAVCSoKMgAqCoAJMwAVCCoKMwAqChUJ4ALvCCoK4AIqChUIUgHUBysKUgErCukGMACpBisKMAArCtQHJwDpBisKJwArCqkGWQOQBiwKWQMsCn8JkAZYA6sIkAarCCwKLAqrCCYALAomANYHfwksCtYHfwnWBy8A5QJABy0K5QItChwJ3wJBBy0K3wItCkAH5gLSBS0K5gItCkEHLQBtBy0KLQAtCtIFJQAcCS0KJQAtCm0HwQE7Bi4KwQEuCoIDwwFsBS4KwwEuCjsGxAHMBy4KxAEuCmwFMQA9BC4KMQAuCswHIQCCAy4KIQAuCj0E2AJCCC8K2AIvCoAJQgjlAhwJQggcCS8KLwocCSUALwolAEoIgAkvCkoIgAlKCDIAwwFtBTAKwwEwCmwFxQERBTAKxQEwCm0FNgAWCTAKNgAwChEFIgA5BDAKIgAwChYJxAFsBTAKxAEwCjkEWAE4BDEKWAExCh4GIADYBTEKIAAxCjgEKAAQBTEKKAAxCtgFWQEfBjEKWQExChAFUQEeBjEKUQExCh8GSgHoBjIKSgEyCh0GUgHpBjIKUgEyCugGJwD7BjIKJwAyCukGHwATCTIKHwAyCvsGSQEdBjIKSQEyChMJSQETCTMKSQEzCj0GEwkfANUHEwnVBzMKMwrVByAAMwogADgEPQYzCjgEPQY4BFgBNgNFCDQKNgM0CnEHHgBLCDQKHgA0CkUIHQBxBzQKHQA0CksIwQGCAzUKwQE1CmsFIQBCBDUKIQA1CoIDFABrBTUKFAA1CkIEsQF2AzYKsQE2CtEFFgDbBTYKFgA2CnYDFwDRBTYKFwA2CtsFswH6BjcKswE3CnQF+gYrAE0I+gZNCDcKNwpNCBYANwoWAHYDdAU3CnYDdAV2A7EBwQFrBTgKwQE4CnYFFADaBTgKFAA4CmsFJAAPBTgKJAA4CtoFqgE4BjgKqgE4Cg8FuQF2BTgKuQE4CjgGWQGEAzkKWQE5Cu8GhAMpABoFhAMaBTkKOQoaBRIAOQoSAGYH7wY5CmYH7wZmB4UBRQPFBToKRQM6CkUEGQCqBDoKGQA6CsUFDQBFBDoKDQA6CqoERgM6CDsKRgM7CjsIRwNpBzsKRwM7CjoIOgBBBDsKOgA7CmkHDgAOBTsKDgA7CkEESAM7CDsKSAM7Cg4FMgMQCTwKMgM8Cg8JSANlBzwKSAM8ChAJDwCAAzwKDwA8CmUHHgBFCDwKHgA8CoADNgMPCTwKNgM8CkUIRQNFBD0KRQM9CgQFDQBsBz0KDQA9CkUEGgDGBT0KGgA9CmwHRwM6CD0KRwM9CsYFRgMEBT0KRgM9CjoIiwEbCT4KiwE+CpQEGwkVAHwDGwl8Az4KPgp8AwsAPgoLAA0FlAQ+Cg0FlAQNBYoB1wFECD8K1wE/CpUERAgTAKcGRAinBj8KPwqnBgoAPwoKABIJlQQ/ChIJlQQSCdYBXAFbBUAKXAFACoUEXgGGBEAKXgFAClsFCAB7A0AKCABACoYEBwARCUAKBwBACnsDWwGFBEAKWwFAChEJhQFmB0EKhQFBCpIEZgcSABcJZgcXCUEKQQoXCQkAQQoJAE8IkgRBCk8IkgRPCIQBEAMNCkIKEANCCs8FDQoPA2oHDQpqB0IKQgpqB0IAQgpCAEAEzwVCCkAEzwVABAQA6QLsBEMK6QJDCrkF6AJ1A0MK6AJDCuwEDAAXBUMKDABDCnUDAwAcBEMKAwBDChcF6gK5BUMK6gJDChwEFgMPCkQKFgNECoMDDwoVA0cIDwpHCEQKRApHCEMARApDABYFgwNEChYFgwMWBQUA5gJQB0UK5gJFCqwIUAcQA88FUAfPBUUKRQrPBQQARQoEANcFrAhFCtcFrAjXBS4AWwERCUYKWwFGCsMDEQkHAEwIEQlMCEYKRgpMCAAARgoAAHQDwwNGCnQDwwN0A1oB6AIbBEcK6AJHCnUDGwTnAgoFGwQKBUcKRwoKBQIARwoCAH0DdQNHCn0DdQN9AwwAwgELBUgKwgFICkAGAQBEBEgKAQBICgsFGAA3BEgKGABICkQEXgFcBUgKXgFICjcEXwFABkgKXwFIClwFrQGpCEkKrQFJCq0IsQHRBUkKsQFJCqkIFwBvB0kKFwBJCtEFNwBoB0kKNwBJCm8HxQGtCEkKxQFJCmgHOAPLBUoKOANKCswFywU2A3EHywVxB0oKSgpxBx0ASgodABkFzAVKChkFzAUZBRsARQPOBUsKRQNLCsUFPgOcBksKPgNLCs4FqgEPBUsKqgFLCpwGJACqBksKJABLCg8FGQDFBUsKGQBLCqoGUwGrBEwKUwFMCq8HqwQ1AHoDqwR6A0wKTAp6AzAATAowANQHrwdMCtQHrwfUB1IBYQPcBU0KYQNNCoIJ3AVOAFAI3AVQCE0KTQpQCEQATQpEAIUDgglNCoUDggmFA3MD3QEdCU4K3QFOCqwJHQlKAK0GHQmtBk4KTgqtBkkATgpJAFEIrAlOClEIrAlRCOIBcwOFA08KcwNPCoEJRACyCU8KRABPCoUD4QGBCU8K4QFPCrIJcgOGA1AKcgNQCoQJhgNLAHIHhgNyB1AKUApyB0oAUApKAB0JhAlQCh0JhAkdCd0BYAPdBVEKYANRCpQJ3QVGAIcD3QWHA1EKUQqHA0UAUQpFABwFlAlRChwFlAkcBWgD7QGuBlIK7QFSCowJrgZPAB4JrgYeCVIKUgoeCUwAUgpMAEYEjAlSCkYEjAlGBG4D7AGvBlMK7AFTCpwJrwZHAEcErwZHBFMKUwpHBEYAUwpGAN0FnAlTCt0FnAndBWADbgNGBFQKbgNUCosJRgRMAB8JRgQfCVQKVAofCU0AVApNAB0FiwlUCh0FiwkdBWcD5gFzB1UK5gFVCqMJcwdIAB4FcwceBVUKVQoeBUcAVQpHAK8GowlVCq8GowmvBuwBZwMdBVYKZwNWCpUJHQVNAIgDHQWIA1YKVgqIA04AVgpOANwFlQlWCtwFlQncBWED4gFRCFcK4gFXCqkJUQhJAN4FUQjeBVcKVwreBUgAVwpIAHMHqQlXCnMHqQlzB+YBTgBIBFgKTgBYClAISARcALAGSASwBlgKWAqwBlEAWApRAFIIUAhYClIIUAhSCEQASgB0B1kKSgBZCq0GdAdYAB8FdAcfBVkKWQofBVcAWQpXALEGrQZZCrEGrQaxBkkASwBTCFoKSwBaCnIHUwhZAN8FUwjfBVoKWgrfBVgAWgpYAHQHcgdaCnQHcgd0B0oARgBJBFsKRgBbCocDSQRUAFQISQRUCFsKWwpUCFMAWwpTAIkDhwNbCokDhwOJA0UATwAgBVwKTwBcCh4JIAVdAHUHIAV1B1wKXAp1B1oAXApaACEJHglcCiEJHgkhCUwARwAhBV0KRwBdCkcEIQVVACIJIQUiCV0KXQoiCVQAXQpUAEkERwRdCkkERwRJBEYATAAhCV4KTABeCh8JIQlaAHYHIQl2B14KXgp2B1sAXgpbAIoDHwleCooDHwmKA00ASADgBV8KSABfCh4F4AVWAIsD4AWLA18KXwqLA1UAXwpVACEFHgVfCiEFHgUhBUcATQCKA2AKTQBgCogDigNbAFUIigNVCGAKYApVCFwAYApcAEgEiANgCkgEiANIBE4ASQCxBmEKSQBhCt4FsQZXAEoEsQZKBGEKYQpKBFYAYQpWAOAF3gVhCuAF3gXgBUgA3AEgCWIK3AFiCqoJIAlSAOEFIAnhBWIKYgrhBVAAYgpQAHcHqgliCncHqgl3B+UBXAAjCWMKXABjCrAGIwlqACIFIwkiBWMKYwoiBV8AYwpfALMGsAZjCrMGsAazBlEAWADiBWQKWABkCh8F4gVmAIwD4gWMA2QKZAqMA2UAZAplACMFHwVkCiMFHwUjBVcAUQCzBmUKUQBlCrIGswZfACQFswYkBWUKZQokBWAAZQpgAHgHsgZlCngHsgZ4B1IAWQC0BmYKWQBmCt8FtAZnAEsEtAZLBGYKZgpLBGYAZgpmAOIF3wVmCuIF3wXiBVgAVAAkCWcKVABnClQIJAliALUGJAm1BmcKZwq1BmEAZwphAFYIVAhnClYIVAhWCFMAXQCNA2gKXQBoCnUHjQNrAOMFjQPjBWgKaArjBWgAaApoAHkHdQdoCnkHdQd5B1oAVQCOA2kKVQBpCiIJjgNjAHoHjgN6B2kKaQp6B2IAaQpiACQJIglpCiQJIgkkCVQAWgB5B2oKWgBqCnYHeQdoAOQFeQfkBWoKagrkBWkAagppAFcIdgdqClcIdgdXCFsAVgBMBGsKVgBrCosDTARkAFgITARYCGsKawpYCGMAawpjAI4DiwNrCo4DiwOOA1UAWwBXCGwKWwBsClUIVwhpALYGVwi2BmwKbAq2BmoAbApqACMJVQhsCiMJVQgjCVwAVwAjBW0KVwBtCkoEIwVlACUJIwUlCW0KbQolCWQAbQpkAEwESgRtCkwESgRMBFYAUgB4B24KUgBuCuEFeAdgAE0EeAdNBG4KbgpNBF4AbgpeAOUF4QVuCuUF4QXlBVAAYADmBW8KYABvCk0E5gVuACYJ5gUmCW8KbwomCWwAbwpsAE4ETQRvCk4ETQROBF4AagB7B3AKagBwCiIFewd4AI8DewePA3AKcAqPA20AcAptACUFIgVwCiUFIgUlBV8AZgBPBHEKZgBxCowDTwR0AFkITwRZCHEKcQpZCHMAcQpzAJADjANxCpADjAOQA2UAXwAlBXIKXwByCiQFJQVtAJEDJQWRA3IKcgqRA24AcgpuAOYFJAVyCuYFJAXmBWAAZwAmBXMKZwBzCksEJgV1ACcJJgUnCXMKcwonCXQAcwp0AE8ESwRzCk8ESwRPBGYAYgB8B3QKYgB0CrUGfAdwACcFfAcnBXQKdAonBW8AdApvALcGtQZ0CrcGtQa3BmEAawBaCHUKawB1CuMFWgh5AFAEWghQBHUKdQpQBHYAdQp2AOcF4wV1CucF4wXnBWgAYwBbCHYKYwB2CnoHWwhxAOgFWwjoBXYKdgroBXAAdgpwAHwHegd2CnwHegd8B2IAaADnBXcKaAB3CuQF5wV2AFEE5wVRBHcKdwpRBHcAdwp3ALgG5AV3CrgG5AW4BmkAZAAoCXgKZAB4ClgIKAlyALkGKAm5BngKeAq5BnEAeApxAFsIWAh4ClsIWAhbCGMAaQC4BnkKaQB5CrYGuAZ3ACgFuAYoBXkKeQooBXgAeQp4AHsHtgZ5CnsHtgZ7B2oAZQCQA3oKZQB6CiUJkANzAH0HkAN9B3oKegp9B3IAegpyACgJJQl6CigJJQkoCWQAcwBcCHsKcwB7Cn0HXAiBAOkFXAjpBXsKewrpBYAAewqAAH4HfQd7Cn4HfQd+B3IAbgBSBHwKbgB8CiYJUgR8AH8HUgR/B3wKfAp/B3oAfAp6ACkJJgl8CikJJgkpCWwAeADqBX0KeAB9Co8D6gWGAF0I6gVdCH0KfQpdCHsAfQp7AJIDjwN9CpIDjwOSA20AdAAqCX4KdAB+ClkIKgmCALoGKgm6Bn4Kfgq6BoEAfgqBAFwIWQh+ClwIWQhcCHMAbQCSA38KbQB/CpEDkgN7AF4IkgNeCH8KfwpeCHwAfwp8AFIEkQN/ClIEkQNSBG4AdQCTA4AKdQCACicJkwODAIAHkwOAB4AKgAqAB4IAgAqCACoJJwmACioJJwkqCXQAcADrBYEKcACBCicF6wV+AJQD6wWUA4EKgQqUA30AgQp9ACkFJwWBCikFJwUpBW8AeQC7BoIKeQCCClAEuwaHACsJuwYrCYIKggorCYQAggqEAFMEUASCClMEUARTBHYAcQC8BoMKcQCDCugFvAZ/AFQEvAZUBIMKgwpUBH4Agwp+AOsF6AWDCusF6AXrBXAAdgBTBIQKdgCEClEEUwSEACwJUwQsCYQKhAosCYUAhAqFACoFUQSECioFUQQqBXcAcgB+B4UKcgCFCrkGfgeAACsFfgcrBYUKhQorBX8AhQp/ALwGuQaFCrwGuQa8BnEAdwAqBYYKdwCGCigFKgWFAJUDKgWVA4YKhgqVA4YAhgqGAOoFKAWGCuoFKAXqBXgA6gAtCYcK6gCHCuwFLQmUAC4JLQkuCYcKhwouCZUAhwqVAJYD7AWHCpYD7AWWA+kAgQC9BogKgQCICukFvQaQACwFvQYsBYgKiAosBY8AiAqPAO0F6QWICu0F6QXtBYAA7ACCB4kK7ACJCoEHggeKAO4FggfuBYkKiQruBYgAiQqIAO8FgQeJCu8FgQfvBesA6QCWA4oK6QCKCvAFlgOVAL4GlgO+BooKigq+BokAigqJAL8G8AWKCr8G8AW/Bu0AggCDB4sKggCLCroGgweRAPEFgwfxBYsKiwrxBZAAiwqQAL0GugaLCr0Guga9BoEA7QC/BowK7QCMCl8IvwaJAMAGvwbABowKjArABooAjAqKAIIHXwiMCoIHXwiCB+wAgwBgCI0KgwCNCoAHYAiSAMEGYAjBBo0KjQrBBpEAjQqRAIMHgAeNCoMHgAeDB4IAfgBVBI4KfgCOCpQDVQSNAC8JVQQvCY4KjgovCYwAjgqMAJcDlAOOCpcDlAOXA30AfwAtBY8KfwCPClQELQWOAJgDLQWYA48KjwqYA40AjwqNAFUEVASPClUEVARVBH4AgADtBZAKgACQCisF7QWPAFYE7QVWBJAKkApWBI4AkAqOAC0FKwWQCi0FKwUtBX8AlAAwCZEKlACRCi4JMAmiAIQHMAmEB5EKkQqEB6MAkQqjAJkDLgmRCpkDLgmZA5UA8AAuBZIK8ACSClcELgWfAFgELgVYBJIKkgpYBJ4AkgqeAFkEVwSSClkEVwRZBO8AigCFB5MKigCTCu4FhQeZAC8FhQcvBZMKkwovBZcAkwqXAPIF7gWTCvIF7gXyBYgAlQCZA5QKlQCUCr4GmQOjAPMFmQPzBZQKlArzBZgAlAqYAMIGvgaUCsIGvgbCBokA8QD0BZUK8QCVCjAF9AWgADEF9AUxBZUKlQoxBZ8AlQqfAC4FMAWVCi4FMAUuBfAAiQDCBpYKiQCWCsAGwgaYAPUFwgb1BZYKlgr1BZkAlgqZAIUHwAaWCoUHwAaFB4oA8gDDBpcK8gCXCvYFwwahAPcFwwb3BZcKlwr3BaAAlwqgAPQF9gWXCvQF9gX0BfEA9AAxCZgK9ACYCoYHMQmcAGEIMQlhCJgKmAphCJsAmAqbAGIIhgeYCmIIhgdiCPMA9gCaA5kK9gCZCmMImgOdADIJmgMyCZkKmQoyCZwAmQqcADEJYwiZCjEJYwgxCfQA7wBZBJoK7wCaCloEWQSeAJsDWQSbA5oKmgqbA50AmgqdAJoDWgSaCpoDWgSaA/YAxABlCJsKxACbCmQIZQjFAJwDZQicA5sKmwqcA7EAmwqxAJ0DZAibCp0DZAidA7YAXgBOBJwKXgCcClsETgRsADMJTgQzCZwKnAozCcQAnArEAIcHWwScCocHWwSHB8MAxABkCJ0KxACdCocHZAi2AGYIZAhmCJ0KnQpmCLsAnQq7AMQGhwedCsQGhwfEBsMAUADlBZ4KUACeCvgF5QVeAFsE5QVbBJ4KngpbBMMAngrDAPkF+AWeCvkF+AX5BaUA+gCIB58K+gCfCjQJiAeaAGcIiAdnCJ8KnwpnCJMAnwqTAGgINAmfCmgINAloCPUAwwDEBqAKwwCgCvkFxAa7AMUGxAbFBqAKoArFBsEAoArBAPoF+QWgCvoF+QX6BaUA9QBoCKEK9QChCjUJaAiTAGkIaAhpCKEKoQppCKYAoQqmAIkHNQmhCokHNQmJB/gAXwP7BaIKXwOiCpYJ+wWqAJ4D+wWeA6IKogqeA6kAogqpADIFlgmiCjIFlgkyBWYD+QBqCKMK+QCjCvwFagiLAGsIaghrCKMKowprCJoAowqaAIgH/AWjCogH/AWIB/oA5QF3B6QK5QGkCp8JdwdQAPgFdwf4BaQKpAr4BaUApAqlALUJnwmkCrUJnwm1CV4DtwCKB6UKtwClCjYJigeuAP0Figf9BaUKpQr9BawApQqsAP4FNgmlCv4FNgn+BbgAqgBcBKYKqgCmCp4DXASwAGwIXARsCKYKpgpsCK8ApgqvAJ8DngOmCp8DngOfA6kAuAD+BacKuACnCl0E/gWsADcJ/gU3CacKpwo3CagApwqoADgJXQSnCjgJXQQ4CbwAswBeBKgKswCoCv8FXgSyAIsHXgSLB6gKqAqLB64AqAquAIoH/wWoCooH/wWKB7cAvgA5CakKvgCpCscGOQm3ADYJOQk2CakKqQo2CbgAqQq4AMgGxwapCsgGxwbIBq0ArQDIBqoKrQCqCm0IyAa4AF0EyAZdBKoKqgpdBLwAqgq8AG4IbQiqCm4IbQhuCKcAwgAABqsKwgCrCjoJAAazAP8FAAb/BasKqwr/BbcAqwq3ADkJOgmrCjkJOgk5Cb4AsAA7CawKsACsCmwIOwm1AMkGOwnJBqwKrArJBrQArAq0AG8IbAisCm8IbAhvCK8A6gG0Ca0K6gGtCqUJtAmtAG0ItAltCK0KrQptCKcArQqnALAJpQmtCrAJpQmwCd8B2wGvCa4K2wGuCqQJrwm+AMcGrwnHBq4KrgrHBq0ArgqtALQJpAmuCrQJpAm0CeoBtQCMB68KtQCvCskGjAe6ADMFjAczBa8KrwozBbkArwq5AMoGyQavCsoGyQbKBrQAbQNfBLAKbQOwCo4JvQCxCbAKvQCwCl8E4AGOCbAK4AGwCrEJ/ABgBLEK/ACxCo0HYATAAKADYASgA7EKsQqgA78AsQq/AKEDjQexCqEDjQehA/sAXwOdCbIKXwOyCvsFnQnrAcYGnQnGBrIKsgrGBsEAsgrBAGEE+wWyCmEE+wVhBKoAsABcBLMKsACzCjwJXASqAGEEXARhBLMKswphBMEAswrBAMUGPAmzCsUGPAnFBrsAtQA7CbQKtQC0Co4HOwmwADwJOwk8CbQKtAo8CbsAtAq7AGYIjge0CmYIjgdmCLYAtQCOB7UKtQC1CowHjge2AJ0DjgedA7UKtQqdA7EAtQqxAKIDjAe1CqIDjAeiA7oA/ABxCLYK/AC2CmAEcQj9ADQFcQg0BbYKtgo0BasAtgqrADUFYAS2CjUFYAQ1BcAAbAApCbcKbAC3CjMJKQl6AI8HKQmPB7cKtwqPB8UAtwrFAGUIMwm3CmUIMwllCMQA9wCjA7gK9wC4CmIEowPGADYFowM2BbgKuAo2BasAuAqrADQFYgS4CjQFYgQ0Bf0A6wDvBbkK6wC5CpAH7wWIAAEG7wUBBrkKuQoBBsYAuQrGAKMDkAe5CqMDkAejA/cAbQONCboKbQO6Cl8EjQlmAzIFjQkyBboKugoyBakAugqpAKQDXwS6CqQDXwSkA70AqQCfA7sKqQC7CqQDnwOvAHIInwNyCLsKuwpyCMIAuwrCAHAIpAO7CnAIpANwCL0AswAABrwKswC8CgIGAAbCAHIIAAZyCLwKvApyCK8AvAqvAG8IAga8Cm8IAgZvCLQAsgBeBL0KsgC9CmMEXgSzAAIGXgQCBr0KvQoCBrQAvQq0AMoGYwS9CsoGYwTKBrkA+QBkBL4K+QC+CgMGZASyAGMEZARjBL4KvgpjBLkAvgq5ADcFAwa+CjcFAwY3BfsA/gDLBr8K/gC/Cj0JywbqAKUDywalA78KvwqlA4UAvwqFACwJPQm/CiwJPQksCYQA7gCmA8AK7gDACjgFpgP+AD0JpgM9CcAKwAo9CYQAwAqEACsJOAXACisJOAUrCYcAyQAEBsEKyQDBCjkFBAbOAD4JBAY+CcEKwQo+Cc0AwQrNADoFOQXBCjoFOQU6BcgAygDMBsIKygDCCgUGzAbPAKcDzAanA8IKwgqnA84AwgrOAAQGBQbCCgQGBQYEBskAywCRB8MKywDDCs0GkQfQAGUEkQdlBMMKwwplBM8AwwrPAMwGzQbDCswGzQbMBsoAzABzCMQKzADECpIHcwjRADsFcwg7BcQKxAo7BdAAxArQAJEHkgfECpEHkgeRB8sAzgCoA8UKzgDFCj4JqAPTAM4GqAPOBsUKxQrOBtIAxQrSAD8JPgnFCj8JPgk/Cc0AzwBmBMYKzwDGCqcDZgTUAJMHZgSTB8YKxgqTB9MAxgrTAKgDpwPGCqgDpwOoA84A0AA8BccK0ADHCmUEPAXVAHQIPAV0CMcKxwp0CNQAxwrUAGYEZQTHCmYEZQRmBM8A0QAGBsgK0QDICjsFBgbWAEAJBgZACcgKyApACdUAyArVADwFOwXICjwFOwU8BdAA0gDOBskK0gDJCs8GzgbTAJMHzgaTB8kKyQqTB9QAyQrUAHUIzwbJCnUIzwZ1CNcA1AB0CMoK1ADKCnUIdAjVAEAJdAhACcoKygpACdYAygrWAKkDdQjKCqkDdQipA9cAyQA5BcsKyQDLCnYIOQXIAJQHOQWUB8sKywqUB6YAywqmAGkIdgjLCmkIdghpCJMAvwCqA8wKvwDMCncIqgPbAD0FqgM9BcwKzAo9BdgAzArYAHgIdwjMCngIdwh4CIsAwABnBM0KwADNCqADZwTcAJUHZwSVB80KzQqVB9sAzQrbAKoDoAPNCqoDoAOqA78AxgCrA84KxgDOCjYFqwPdANAGqwPQBs4KzgrQBtoAzgraAD4FNgXOCj4FNgU+BasAqwA+Bc8KqwDPCjUFPgXaANEGPgXRBs8KzwrRBtwAzwrcAGcENQXPCmcENQVnBMAAiwB4CNAKiwDQCmsIeAjYAD8FeAg/BdAK0Ao/BdkA0ArZAJYHawjQCpYHawiWB5oAiADyBdEKiADRCgEG8gWXAEAF8gVABdEK0QpABd0A0QrdAKsDAQbRCqsDAQarA8YAkwBnCNIKkwDSCnYIZwiaAJYHZwiWB9IK0gqWB9kA0grZAAcGdgjSCgcGdggHBskA3AB5CNMK3ADTCpUHeQjnAKwDeQisA9MK0wqsA+YA0wrmAJcHlQfTCpcHlQeXB9sA2gDSBtQK2gDUCtEG0gblAEEJ0gZBCdQK1ApBCecA1ArnAHkI0QbUCnkI0QZ5CNwAogCYB9UKogDVCoQHmAfhAAgGmAcIBtUK1QoIBuIA1QriAHoIhAfVCnoIhAd6CKMA3QBCCdYK3QDWCtAGQgnoAEMJQglDCdYK1gpDCeUA1grlANIG0AbWCtIG0AbSBtoAowB6CNcKowDXCvMFegjiAGgEeghoBNcK1wpoBN8A1wrfAAkG8wXXCgkG8wUJBpgA2wCXB9gK2wDYCj0FlwfmAJkHlweZB9gK2AqZB+MA2ArjAEEFPQXYCkEFPQVBBdgAlwBCBdkKlwDZCkAFQgXeAK0DQgWtA9kK2QqtA+gA2QroAEIJQAXZCkIJQAVCCd0AmQDTBtoKmQDaCi8F0wbgAK4D0wauA9oK2gquA94A2greAEIFLwXaCkIFLwVCBZcAmAAJBtsKmADbCvUFCQbfAGkECQZpBNsK2wppBOAA2wrgANMG9QXbCtMG9QXTBpkA2ABBBdwK2ADcCj8FQQXjAJoHQQWaB9wK3AqaB+QA3ArkAAoGPwXcCgoGPwUKBtkA2QAKBt0K2QDdCgcGCgbkANQGCgbUBt0K3QrUBsoA3QrKAAUGBwbdCgUGBwYFBskAhQClA94KhQDeCpUDpQPqAOwFpQPsBd4K3grsBekA3grpAGoElQPeCmoElQNqBIYAfABECd8KfADfCn8HRAnsAIEHRAmBB98K3wqBB+sA3wrrAJsHfwffCpsHfwebB3oAhgBqBOAKhgDgCl0IagTpAPAFagTwBeAK4ArwBe0A4ArtAHsIXQjgCnsIXQh7CHsAewB7COEKewDhCl4IewjtAF8IewhfCOEK4QpfCOwA4QrsAEQJXgjhCkQJXghECXwAkAALBuIKkADiCiwFCwbwAFcECwZXBOIK4gpXBO8A4grvAEMFLAXiCkMFLAVDBY8AkQDVBuMKkQDjCvEF1QbxADAF1QYwBeMK4wowBfAA4wrwAAsG8QXjCgsG8QULBpAAkgCcB+QKkgDkCsEGnAfyAPYFnAf2BeQK5Ar2BfEA5ArxANUGwQbkCtUGwQbVBpEAjQCvA+UKjQDlCi8JrwP0AIYHrwOGB+UK5QqGB/MA5QrzAEUJLwnlCkUJLwlFCYwAjgBrBOYKjgDmCpgDawT2AGMIawRjCOYK5gpjCPQA5gr0AK8DmAPmCq8DmAOvA40AjwBDBecKjwDnClYEQwXvAFoEQwVaBOcK5wpaBPYA5wr2AGsEVgTnCmsEVgRrBI4ArgCdB+gKrgDoCv0FnQf6ADQJnQc0CegK6Ao0CfUA6Ar1AAwG/QXoCgwG/QUMBqwArAAMBukKrADpCjcJDAb1ADUJDAY1CekK6Qo1CfgA6Qr4AEYJNwnpCkYJNwlGCagAsgBkBOoKsgDqCosHZAT5APwFZAT8BeoK6gr8BfoA6gr6AJ0HiwfqCp0HiwedB64AugANBusKugDrCjMFDQb8AI0HDQaNB+sK6wqNB/sA6wr7ADcFMwXrCjcFMwU3BbkAugCiA+wKugDsCg0GogOxALADogOwA+wK7AqwA/0A7Ar9AHEIDQbsCnEIDQZxCPwAxQBHCe0KxQDtCpwDRwn3AGIERwliBO0K7QpiBP0A7Qr9ALADnAPtCrADnAOwA7EAegCbB+4KegDuCo8HmwfrAJAHmweQB+4K7gqQB/cA7gr3AEcJjwfuCkcJjwdHCcUAiwBqCO8KiwDvCncIagj5AAMGaggDBu8K7woDBvsA7wr7AKEDdwjvCqEDdwihA78AxwBICfAKxwDwCmwESAmUAC0JSAktCfAK8AotCeoA8ArqAMsGbATwCssGbATLBv4AlgBuBPEKlgDxCm0EbgTHAGwEbgRsBPEK8QpsBP4A8Qr+AKYDbQTxCqYDbQSmA+4A3gCxA/IK3gDyCq0DsQMGAbIDsQOyA/IK8gqyAwcB8goHAUQFrQPyCkQFrQNEBegA5QBJCfMK5QDzCkEJSQn/AG8ESQlvBPMK8wpvBAgB8woIAXAEQQnzCnAEQQlwBOcA3wBxBPQK3wD0CmkEcQQFAXwIcQR8CPQK9Ap8CAQB9AoEAUUFaQT0CkUFaQRFBeAA4wCeB/UK4wD1CpoHngcBAUYFngdGBfUK9QpGBQAB9QoAAX0Imgf1Cn0Imgd9COQA5AB9CPYK5AD2CtQGfQgAAZ8HfQifB/YK9gqfB8sA9grLAM0G1Ab2Cs0G1AbNBsoA5wBwBPcK5wD3CqwDcAQIAUcFcARHBfcK9wpHBQkB9woJAbMDrAP3CrMDrAOzA+YA4QAOBvgK4QD4CggGDgYDAdYGDgbWBvgK+ArWBgIB+AoCAdcGCAb4CtcGCAbXBuIA6ABEBfkK6AD5CkMJRAUHAXIERAVyBPkK+QpyBP8A+Qr/AEkJQwn5CkkJQwlJCeUA5gCzA/oK5gD6CpkHswMJAQ8GswMPBvoK+goPBgEB+goBAZ4HmQf6Cp4HmQeeB+MA4ABFBfsK4AD7Cq4DRQUEAX4IRQV+CPsK+wp+CAYB+woGAbEDrgP7CrEDrgOxA94A4gDXBvwK4gD8CmgE1wYCAdgG1wbYBvwK/ArYBgUB/AoFAXEEaAT8CnEEaARxBN8AAwEOBv0KAwH9CqAHDgbhABAGDgYQBv0K/QoQBgsB/QoLAaEHoAf9CqEHoAehBwwB4QCYB/4K4QD+ChAGmAeiAKIHmAeiB/4K/gqiBwoB/goKAdkGEAb+CtkGEAbZBgsBogAwCf8KogD/CqIHMAmUAEgJMAlICf8K/wpICccA/wrHAHMEogf/CnMEogdzBAoBlgB0BAALlgAAC24EdASkAEoJdARKCQALAAtKCQoBAAsKAXMEbgQAC3MEbgRzBMcAoAARBgELoAABCzEFEQYSARIGEQYSBgELAQsSBhEBAQsRAUgFMQUBC0gFMQVIBZ8AnABLCQILnAACC2EISwkOAUwJSwlMCQILAgtMCQ0BAgsNAX8IYQgCC38IYQh/CJsAnwBIBQMLnwADC1gESAURAUkFSAVJBQMLAwtJBRABAwsQAXUEWAQDC3UEWAR1BJ4AngB1BAQLngAEC5sDdQQQAXYEdQR2BAQLBAt2BA8BBAsPAbQDmwMEC7QDmwO0A50AoQDaBgULoQAFC/cF2gYTAdsG2gbbBgULBQvbBhIBBQsSAREG9wUFCxEG9wURBqAAnQC0AwYLnQAGCzIJtAMPAbUDtAO1AwYLBgu1Aw4BBgsOAUsJMgkGC0sJMglLCZwADwF3BAcLDwEHC7UDdwQWAU0JdwRNCQcLBwtNCRUBBwsVAbYDtQMHC7YDtQO2Aw4BEgHcBggLEgEICxIG3AYZAUoF3AZKBQgLCAtKBRgBCAsYARMGEgYICxMGEgYTBhEBDgG2AwkLDgEJC0wJtgMVAYAItgOACAkLCQuACBQBCQsUAU4JTAkJC04JTAlOCQ0BEQETBgoLEQEKC0kFEwYYAXgEEwZ4BAoLCgt4BBcBCgsXAUsFSQUKC0sFSQVLBRABEAFLBQsLEAELC3YESwUXAbcDSwW3AwsLCwu3AxYBCwsWAXcEdgQLC3cEdgR3BA8BEwGjBwwLEwEMC9sGowcaARQGowcUBgwLDAsUBhkBDAsZAdwG2wYMC9wG2wbcBhIBpABPCQ0LpAANC0oJTwkiAaQHTwmkBw0LDQukBwsBDQsLAdkGSgkNC9kGSgnZBgoBIgHdBg4LIgEOC6QH3QYjAYEI3QaBCA4LDguBCAwBDgsMAaEHpAcOC6EHpAehBwsBxwGlBw8LxwEPC0wFpQcrAd4GpQfeBg8LDwveBioBDwsqAd8GTAUPC98GTAXfBsYByQG4AxALyQEQC+AGuAMmAVAJuANQCRALEAtQCSUBEAslAVEJ4AYQC1EJ4AZRCcgBygF5BBELygERC6YHeQQnAbkDeQS5AxELEQu5AyYBEQsmAbgDpgcRC7gDpge4A8kBzAFNBRILzAESC4IITQUoAXoETQV6BBILEgt6BCcBEgsnAXkEgggSC3kEggh5BMoBzQEVBhMLzQETC7oDFQYpAU4FFQZOBRMLEwtOBSgBEwsoAU0FugMTC00FugNNBcwBywGDCBQLywEUC1IJgwgsAYQIgwiECBQLFAuECCQBFAskAYUIUgkUC4UIUgmFCM4BxgHfBhULxgEVC08F3wYqARYG3wYWBhULFQsWBikBFQspARUGTwUVCxUGTwUVBs0BLAGGCBYLLAEWC4QIhgguAVMJhghTCRYLFgtTCS0BFgstAYcIhAgWC4cIhAiHCCQBMAFQBRcLMAEXC3sEUAU4AXwEUAV8BBcLFwt8BDcBFws3AX0EewQXC30EewR9BC8BMQEXBhgLMQEYC1EFFwY5AVIFFwZSBRgLGAtSBTgBGAs4AVAFUQUYC1AFUQVQBTABMgHhBhkLMgEZCxgG4QY6ARkG4QYZBhkLGQsZBjkBGQs5ARcGGAYZCxcGGAYXBjEBMwGnBxoLMwEaC+IGpwc7AeMGpwfjBhoLGgvjBjoBGgs6AeEG4gYaC+EG4gbhBjIBNAGICBsLNAEbC6gHiAg8AakHiAipBxsLGwupBzsBGws7AacHqAcbC6cHqAenBzMBNQFUCRwLNQEcC4kIVAk9AYoIVAmKCBwLHAuKCDwBHAs8AYgIiQgcC4gIiQiICDQBOAFTBR0LOAEdC3wEUwVBAVQFUwVUBR0LHQtUBUABHQtAAX4EfAQdC34EfAR+BDcBOQEaBh4LOQEeC1IFGgZCARsGGgYbBh4LHgsbBkEBHgtBAVMFUgUeC1MFUgVTBTgBPgG8Ax8LPgEfC7sDvANHAX8EvAN/BB8LHwt/BD8BHws/Ab0DuwMfC70DuwO9AzYBOgHkBiALOgEgCxkG5AZDAeUG5AblBiALIAvlBkIBIAtCARoGGQYgCxoGGQYaBjkBOwGqByELOwEhC+MGqgdEAasHqgerByELIQurB0MBIQtDAeQG4wYhC+QG4wbkBjoBPAGLCCILPAEiC6kHiwhFAYwIiwiMCCILIguMCEQBIgtEAaoHqQciC6oHqQeqBzsBPQFVCSMLPQEjC4oIVQlGAVYJVQlWCSMLIwtWCUUBIwtFAYsIiggjC4sIigiLCDwBRgG+AyQLRgEkC1YJvgNPAb8DvgO/AyQLJAu/A04BJAtOAVcJVgkkC1cJVglXCUUBQQEcBiULQQElC1QFHAZKAR0GHAYdBiULJQsdBkkBJQtJAVUFVAUlC1UFVAVVBUABQgHmBiYLQgEmCxsG5gZLAecG5gbnBiYLJgvnBkoBJgtKARwGGwYmCxwGGwYcBkEBRwGABCcLRwEnC38EgARQAVYFgARWBScLJwtWBUgBJwtIAYEEfwQnC4EEfwSBBD8BQwGsBygLQwEoC+UGrAdMAa0HrAetBygLKAutB0sBKAtLAeYG5QYoC+YG5QbmBkIBRAGNCCkLRAEpC6sHjQhNAY4IjQiOCCkLKQuOCEwBKQtMAawHqwcpC6wHqwesB0MBRQFXCSoLRQEqC4wIVwlOAVgJVwlYCSoLKgtYCU0BKgtNAY0IjAgqC40IjAiNCEQBTwGCBCsLTwErC78DggRXAYMEggSDBCsLKwuDBFYBKwtWAcADvwMrC8ADvwPAA04BSwGuBywLSwEsC+cGrgdTAa8HrgevBywLLAuvB1IBLAtSAegG5wYsC+gG5wboBkoBUAFXBS0LUAEtC1YFVwVYAR4GVwUeBi0LLQseBlEBLQtRAVgFVgUtC1gFVgVYBUgBTAGPCC4LTAEuC60HjwhUAZAIjwiQCC4LLguQCFMBLgtTAa4HrQcuC64HrQeuB0sBTQFZCS8LTQEvC44IWQlVAVoJWQlaCS8LLwtaCVQBLwtUAY8IjggvC48IjgiPCEwBTgHAAzALTgEwC1gJwANWAcEDwAPBAzALMAvBA1UBMAtVAVkJWAkwC1kJWAlZCU0BVQHCAzELVQExC1oJwgNbAcMDwgPDAzELMQvDA1oBMQtaAVsJWgkxC1sJWglbCVQBVgGEBDILVgEyC8EDhARcAYUEhASFBDILMguFBFsBMgtbAcIDwQMyC8IDwQPCA1UBVwFZBTMLVwEzC4MEWQVdAVoFWQVaBTMLMwtaBVwBMwtcAYQEgwQzC4QEgwSEBFYBKABJCDQLKAA0CxAFKQCEAzQLKQA0C0kIWQEQBTQLWQE0C4QDXQEgBjULXQE1C1oFIAZfAVwFIAZcBTULNQtcBV4BNQteAVsFWgU1C1sFWgVbBVwB0AGwBzYL0AE2CyEGsAdgAbEHsAexBzYLNguxB2MBNgtjAcQDIQY2C8QDIQbEA88B0gGHBDcL0gE3C7IHhwRkAYgEhwSIBDcLNwuIBGUBNwtlAV0Fsgc3C10FsgddBdEBzwHEAzgLzwE4CyIGxANjAV0JxANdCTgLOAtdCWIBOAtiAV4JIgY4C14JIgZeCdMB0wFeCTkL0wE5C5EIXgliAV8JXglfCTkLOQtfCWQBOQtkAYcEkQg5C4cEkQiHBNIB1AGSCDoL1AE6C+oGkghhAbMHkgizBzoLOguzB2ABOgtgAbAH6gY6C7AH6gawB9ABYQGTCDsLYQE7C7MHkwhnASMGkwgjBjsLOwsjBmYBOwtmAbQHswc7C7QHswe0B2ABYAG0BzwLYAE8C7EHtAdmASQGtAckBjwLPAskBmkBPAtpAcUDsQc8C8UDsQfFA2MBZAGJBD0LZAE9C4gEiQRqAWAJiQRgCT0LPQtgCWsBPQtrAV4FiAQ9C14FiAReBWUBYwHFAz4LYwE+C10JxQNpAbUHxQO1Bz4LPgu1B2gBPgtoAWEJXQk+C2EJXQlhCWIBYgFhCT8LYgE/C18JYQloAbYHYQm2Bz8LPwu2B2oBPwtqAYkEXwk/C4kEXwmJBGQBbQFfBUALbQFAC4oEXwVzAWIJXwViCUALQAtiCXIBQAtyAYsEigRAC4sEigSLBGwBbAGLBEELbAFBC4wEiwRyAWMJiwRjCUELQQtjCXUBQQt1AesGjARBC+sGjATrBm8BcAG4B0ILcAFCC7cHuAd2ASUGuAclBkILQgslBncBQgt3AZQItwdCC5QItweUCHEBbwHrBkMLbwFDCyYG6wZ1AY0E6waNBEMLQwuNBHQBQwt0AScGJgZDCycGJgYnBm4BbgEnBkQLbgFECygGJwZ0AY4EJwaOBEQLRAuOBHYBRAt2AbgHKAZEC7gHKAa4B3ABcwHGA0ULcwFFC2IJxgN5AbkHxgO5B0ULRQu5B3gBRQt4AWQJYglFC2QJYglkCXIBcgFkCUYLcgFGC2MJZAl4AboHZAm6B0YLRgu6B3sBRgt7AWAFYwlGC2AFYwlgBXUBdgEpBkcLdgFHCyUGKQZ8AY8EKQaPBEcLRwuPBH0BRwt9AewGJQZHC+wGJQbsBncBdQFgBUgLdQFIC40EYAV7AWUJYAVlCUgLSAtlCXoBSAt6AZAEjQRIC5AEjQSQBHQBdAGQBEkLdAFJC44EkAR6AWYJkARmCUkLSQtmCXwBSQt8ASkGjgRJCykGjgQpBnYBeQGVCEoLeQFKC7kHlQh/ASoGlQgqBkoLSgsqBn4BSgt+AbsHuQdKC7sHuQe7B3gBeAG7B0sLeAFLC7oHuwd+ASsGuwcrBksLSwsrBoEBSwuBAccDugdLC8cDugfHA3sBfAGRBEwLfAFMC48EkQSCAWcJkQRnCUwLTAtnCYMBTAuDAWEFjwRMC2EFjwRhBX0BewHHA00LewFNC2UJxwOBAbwHxwO8B00LTQu8B4ABTQuAAWgJZQlNC2gJZQloCXoBegFoCU4LegFOC2YJaAmAAb0HaAm9B04LTgu9B4IBTguCAZEEZglOC5EEZgmRBHwBfwHtBk8LfwFPCyoG7QaFAZIE7QaSBE8LTwuSBIQBTwuEASwGKgZPCywGKgYsBn4BfgEsBlALfgFQCysGLAaEAZMELAaTBFALUAuTBIcBUAuHAZYIKwZQC5YIKwaWCIEBggFpCVELggFRC2cJaQmIAb4HaQm+B1ELUQu+B4kBUQuJAcgDZwlRC8gDZwnIA4MBgQGWCFILgQFSC7wHlgiHAS0GlggtBlILUgstBoYBUguGAb8HvAdSC78HvAe/B4ABgAG/B1MLgAFTC70HvweGAS4GvwcuBlMLUwsuBogBUwuIAWkJvQdTC2kJvQdpCYIBhwHuBlQLhwFUCy0G7gaLAZQE7gaUBFQLVAuUBIoBVAuKAS8GLQZUCy8GLQYvBoYB1AFiBVUL1AFVC5IIYgXOAYUIYgWFCFULVQuFCCQBVQskAZcIkghVC5cIkgiXCGEBJAGHCFYLJAFWC5cIhwgtAWsJhwhrCVYLVgtrCWcBVgtnAZMIlwhWC5MIlwiTCGEBNgG9A1cLNgFXC8kDvQM/AZYEvQOWBFcLVwuWBHMBVwtzAV8FyQNXC18FyQNfBW0BPwGBBFgLPwFYC5YEgQRIAWMFgQRjBVgLWAtjBXkBWAt5AcYDlgRYC8YDlgTGA3MBSAFYBVkLSAFZC2MFWAVRATAGWAUwBlkLWQswBn8BWQt/AZUIYwVZC5UIYwWVCHkBUQEfBloLUQFaCzAGHwZZAe8GHwbvBloLWgvvBoUBWguFAe0GMAZaC+0GMAbtBn8BjgFtCVsLjgFbC2wJbQmUAcAHbQnAB1sLWwvAB7UBWwu1AcEHbAlbC8EHbAnBB7QBugGXBFwLugFcCzEGlwSQAZgElwSYBFwLXAuYBJEBXAuRAWQFMQZcC2QFMQZkBbsBuwFkBV0LuwFdC/AGZAWRAcoDZAXKA10LXQvKA48BXQuPAcsD8AZdC8sD8AbLA8ABwAHLA14LwAFeC8IHywOPAW4JywNuCV4LXgtuCY4BXguOAW8JwgdeC28JwgdvCbwBvwGYCF8LvwFfCzIGmAiNAZkImAiZCF8LXwuZCJABXwuQAZcEMgZfC5cEMgaXBLoBjQGaCGALjQFgC5kImgiTAfEGmgjxBmALYAvxBpYBYAuWAZkEmQhgC5kEmQiZBJABkQFlBWELkQFhC8oDZQWXAZsIZQWbCGELYQubCJUBYQuVAcwDygNhC8wDygPMA48BkAGZBGILkAFiC5gEmQSWAXAJmQRwCWILYgtwCZcBYguXAWUFmARiC2UFmARlBZEBtAHBB2MLtAFjC8MHwQe1ATMGwQczBmMLYwszBpIBYwuSAcQHwwdjC8QHwwfEB4wBjwHMA2QLjwFkC24JzAOVAcUHzAPFB2QLZAvFB5QBZAuUAW0JbglkC20JbgltCY4BmQFnBWULmQFlC2YFZwWfAc0DZwXNA2ULZQvNA6IBZQuiAcYHZgVlC8YHZgXGB5wBnQGcCGYLnQFmC/IGnAijAWgFnAhoBWYLZgtoBaEBZguhAfMG8gZmC/MG8gbzBpsBnAHGB2cLnAFnC8cHxgeiATQGxgc0BmcLZws0BqMBZwujAZwIxwdnC5wIxwecCJ0BtgFxCWgLtgFoC5oEcQm3AXIJcQlyCWgLaAtyCZ4BaAueAZsEmgRoC5sEmgSbBJgBmwHzBmkLmwFpCzUG8wahAZwE8wacBGkLaQucBKABaQugATYGNQZpCzYGNQY2BpoBnwHOA2oLnwFqC80DzgOlAZ0IzgOdCGoLagudCKgBaguoATcGzQNqCzcGzQM3BqIBowH0BmsLowFrC2gF9AapAc8D9AbPA2sLawvPA6cBawunAWkFaAVrC2kFaAVpBaEBogE3BmwLogFsCzQGNwaoAZ0ENwadBGwLbAudBKkBbAupAfQGNAZsC/QGNAb0BqMBtwHQA20LtwFtC3IJ0AO4AcgH0APIB20LbQvIB6QBbQukAXMJcgltC3MJcglzCZ4BoQFpBW4LoQFuC5wEaQWnAXQJaQV0CW4Lbgt0CaYBbgumAZ4EnARuC54EnASeBKABpQGeCG8LpQFvC50IngirAfUGngj1Bm8Lbwv1Bq4BbwuuAZ8EnQhvC58EnQifBKgBqQFqBXALqQFwC88DagWvAZ8IagWfCHALcAufCK0BcAutAdEDzwNwC9EDzwPRA6cBqAGfBHELqAFxC50EnwSuAXUJnwR1CXELcQt1Ca8BcQuvAWoFnQRxC2oFnQRqBakBuAGgBHILuAFyC8gHoAS5ATgGoAQ4BnILcgs4BqoBcguqAckHyAdyC8kHyAfJB6QBpwHRA3MLpwFzC3QJ0QOtAcoH0QPKB3MLcwvKB6wBcwusAXYJdAlzC3YJdAl2CaYBqwH2BnQLqwF0C/UG9gawAaEE9gahBHQLdAuhBLIBdAuyAXcJ9QZ0C3cJ9QZ3Ca4BrgF3CXULrgF1C3UJdwmyATkGdwk5BnULdQs5BrMBdQuzAdIDdQl1C9IDdQnSA68BmgE2BnYLmgF2CzoGNgagAaIENgaiBHYLdguiBLcBdgu3AXEJOgZ2C3EJOgZxCbYBoAGeBHcLoAF3C6IEngSmAXgJngR4CXcLdwt4CbgBdwu4AdADogR3C9ADogTQA7cBpgF2CXgLpgF4C3gJdgmsAcsHdgnLB3gLeAvLB7kBeAu5AaAEeAl4C6AEeAmgBLgBvQHOB3kLvQF5C80Hzge8AW8JzgdvCXkLeQtvCY4BeQuOAWwJzQd5C2wJzQdsCbQBtAHDB3oLtAF6C80HwweMAc8HwwfPB3oLegvPB74Begu+AaAIzQd6C6AIzQegCL0BIQE8BnsLIQF7C24FPAbHAUwFPAZMBXsLewtMBcYBewvGAW8FbgV7C28FbgVvBSABHAGhCHwLHAF8C9AHoQjJAeAGoQjgBnwLfAvgBsgBfAvIAdEH0Ad8C9EH0AfRBxsBHQF5CX0LHQF9C6IIeQnKAaYHeQmmB30LfQumB8kBfQvJAaEIogh9C6EIogihCBwBHgHTA34LHgF+C3oJ0wPMAYII0wOCCH4LfguCCMoBfgvKAXkJegl+C3kJegl5CR0BHwGjBH8LHwF/C9QDowTNAboDowS6A38Lfwu6A8wBfwvMAdMD1AN/C9MD1APTAx4BIAFvBYALIAGAC6QEbwXGAU8FbwVPBYALgAtPBc0BgAvNAaMEpASAC6MEpASjBB8BdwHsBoELdwGBC/cG7AZ9AXAF7AZwBYELgQtwBaUBgQulAc4D9waBC84D9wbOA58BZQFeBYILZQGCC3EFXgVrAdUDXgXVA4ILggvVA5MBgguTAZoIcQWCC5oIcQWaCI0B0QFdBYML0QGDC9YDXQVlAXEFXQVxBYMLgwtxBY0BgwuNAZgI1gODC5gI1gOYCL8BgwHIA4QLgwGEC9cDyAOJAaMIyAOjCIQLhAujCLABhAuwAfYG1wOEC/YG1wP2BqsBcQGUCIULcQGFC6QIlAh3AfcGlAj3BoULhQv3Bp8BhQufAWcFpAiFC2cFpAhnBZkBfQFhBYYLfQGGC3AFYQWDAdcDYQXXA4YLhgvXA6sBhgurAZ4IcAWGC54IcAWeCKUBaAMcBYcLaAOHC5MJHAVFANgDHAXYA4cLhwvYA08AhwtPAK4GkwmHC64GkwmuBu0BRQCJA4gLRQCIC9gDiQNTAKUIiQOlCIgLiAulCF0AiAtdACAF2AOICyAF2AMgBU8AUwBWCIkLUwCJC6UIVghhAPgGVgj4BokLiQv4BmsAiQtrAI0DpQiJC40DpQiNA10AYQC3BooLYQCKC/gGtwZvAHIFtwZyBYoLigtyBXkAigt5AFoI+AaKC1oI+AZaCGsAbwApBYsLbwCLC3IFKQV9ANkDKQXZA4sLiwvZA4cAiwuHALsGcgWLC7sGcgW7BnkA7gA4BYwL7gCMC3sJOAWHANkDOAXZA4wLjAvZA30AjAt9AJcDewmMC5cDewmXA4wAjABFCY0LjACNC3sJRQnzAKUERQmlBI0LjQulBJYAjQuWAG0EewmNC20EewltBO4A8wBiCI4L8wCOC6UEYgibAKYIYgimCI4LjgumCKQAjgukAHQEpQSOC3QEpQR0BJYAmwB/CI8LmwCPC6YIfwgNAXwJfwh8CY8Ljwt8CSIBjwsiAU8JpgiPC08JpghPCaQADQFOCZALDQGQC3wJTgkUAacITgmnCJALkAunCCMBkAsjAd0GfAmQC90GfAndBiIBGwHRB5ELGwGRC9IH0QfIAagI0QeoCJELkQuoCCwBkQssAYMI0geRC4MI0geDCMsByAFRCZILyAGSC6gIUQklAX0JUQl9CZILkgt9CS4BkgsuAYYIqAiSC4YIqAiGCCwBLwF9BJMLLwGTC6YEfQQ3AacEfQSnBJMLkwunBEcBkwtHAbwDpgSTC7wDpgS8Az4BNwF+BJQLNwGUC6cEfgRAAXMFfgRzBZQLlAtzBVABlAtQAYAEpwSUC4AEpwSABEcBQAFVBZULQAGVC3MFVQVJAT0GVQU9BpULlQs9BlgBlQtYAVcFcwWVC1cFcwVXBVABrQGfCJYLrQGWC6kInwivAdIDnwjSA5YLlgvSA7MBlguzAXQFqQiWC3QFqQh0BbEBFQAbCZcLFQCXC0MEiwFqCZcLiwGXCxsJPgBDBJcLPgCXC2oJKwD6BpgLKwCYCxQFswE5BpgLswGYC/oGsgE+BpgLsgGYCzkG1QH5BpgL1QGYCz4GKgAUBZgLKgCYC/kGiQGqCJkLiQGZC6MIqgjXAZUEqgiVBJkLmQuVBNYBmQvWAagEowiZC6gEowioBLAB1QE+BpoL1QGaC34JPgayAaEEPgahBJoLmguhBLABmguwAagEfgmaC6gEfgmoBNYBNwATBZsLNwCbC2gHNgARBZsLNgCbCxMFxQFoB5sLxQGbCxEFPwA6BJwLPwCcCz4EOgTVAX4JOgR+CZwLnAt+CdYBnAvWARIJPgScCxIJPgQSCQoAPwDWBZ0LPwCdCzoEKgD5Bp0LKgCdC9YF1QE6BJ0L1QGdC/kGEwBECJ4LEwCeCxUFRAjXAXUFRAh1BZ4Lngt1BdgBngvYAWcHFQWeC2cHFQVnBywA2AF1BZ8L2AGfC9MHdQXXAaoIdQWqCJ8LnwuqCIkBnwuJAb4H0wefC74H0we+B4gBiAEuBqALiAGgC9MHLgaGAS8GLgYvBqALoAsvBooBoAuKAakE0wegC6kE0wepBNgBLABnB6ELLAChC0gIZwfYAakEZwepBKELoQupBIoBoQuKAQ0FSAihCw0FSAgNBQsAAAAbBaILAACiC3QDPQBcCaILPQCiCxsFWgF0A6ILWgGiC1wJhAFPCKMLhAGjC5MECQCoBqMLCQCjC08IPgBqCaMLPgCjC6gGiwHuBqMLiwGjC2oJhwGTBKMLhwGjC+4GwgFABqQLwgGkCwwFXwF+BqQLXwGkC0AG6gKrBqQL6gKkC34GEQA/BKQLEQCkC6sGBgAMBaQLBgCkCz8ExAE5BKULxAGlC6YGIgA/BqULIgClCzkEIwCmBqULIwClCz8GMQDMB6YLMQCmC/wGxAGmBqYLxAGmC8wHIwD8BqYLIwCmC6YGrAHKB6cLrAGnC9cHygetAa0IygetCKcLpwutCMUBpwvFAW0F1wenC20F1wdtBcMBuQHLB6gLuQGoC3YFywesAdcHywfXB6gLqAvXB8MBqAvDATsGdgWoCzsGdgU7BsEBAQALBakLAQCpC24HwgGuCKkLwgGpCwsFOABuB6kLOACpC64IGAAYCaoLGACqCzcECACGBKoLCACqCxgJXgE3BKoLXgGqC4YEbAOPCasLbAOrC6wEjwnaAbgJjwm4CasLqwu4Ce4BqwvuAf0GrASrC/0GrAT9BvcB3gGrCawL3gGsC68IqwnkAdgHqwnYB6wLrAvYB/MBrAvzAXcFrwisC3cFrwh3BfQB2gGnCa0L2gGtC7gJ6QGzCa0L6QGtC6cJ7gG4Ca0L7gGtC7MJcgODCa4LcgOuC4YDgwneAa8IgwmvCK4LrguvCPQBrgv0AbAIhgOuC7AIhgOwCEsAZQORCa8LZQOvC3gFkQlrA60EkQmtBK8LrwutBO8BrwvvAbEIeAWvC7EIeAWxCPABZAOYCbALZAOwC3kFmAnZAbkJmAm5CbALsAu5CfUBsAv1Af4GeQWwC/4GeQX+BvgBXQOXCbELXQOxC0EGlwllA3gFlwl4BbELsQt4BfABsQvwAboJQQaxC7oJQQa6CfEB2QGGCbIL2QGyC7kJhglxA9oDhgnaA7ILsgvaA/YBsgv2Af8GuQmyC/8GuQn/BvUB6AGgCbML6AGzCwAHoAldA0EGoAlBBrMLswtBBvEBswvxAdsDAAezC9sDAAfbA/IBcQOFCbQLcQO0C9oDhQlsA6wEhQmsBLQLtAusBPcBtAv3AdkH2gO0C9kH2gPZB/YB5AGoCbUL5AG1C9gHqAnoAQAHqAkAB7ULtQsAB/IBtQvyAa4E2Ae1C64E2AeuBPMB9wH9BrYL9wG2C7II/QbuAQEH/QYBB7YLtgsBB/oBtgv6Aa8Esgi2C68EsgivBAQC9AF3BbcL9AG3C0IGdwXzAXoFdwV6BbcLtwt6BQACtwsAArsJQga3C7sJQga7CQECSwCwCLgLSwC4C1MIsAj0AUIGsAhCBrgLuAtCBgECuAsBAgIHUwi4CwIHUwgCB1kA8AGxCLkL8AG5C7wJsQjvAbMIsQizCLkLuQuzCPwBuQv8AUMGvAm5C0MGvAlDBv0B+AH+BroL+AG6C70J/gb1AQMH/gYDB7oLugsDBwICugsCArEEvQm6C7EEvQmxBAUC8QG6CbsL8QG7C9wDugnwAbwJugm8CbsLuwu8Cf0Buwv9AQQH3AO7CwQH3AMEB/4B9QH/BrwL9QG8CwMH/wb2AdsH/wbbB7wLvAvbBwMCvAsDArIEAwe8C7IEAweyBAIC8gHbA70L8gG9C7ME2wPxAdwD2wPcA70LvQvcA/4BvQv+AdwHswS9C9wHswTcB/8B9gHZB74L9gG+C9sH2Qf3AbII2QeyCL4LvguyCAQCvgsEAnsF2we+C3sF2wd7BQMC8wGuBL8L8wG/C3oFrgTyAbMErgSzBL8LvwuzBP8Bvwv/AbQIegW/C7QIegW0CAAC4wGhCcAL4wHAC9oHoQlcA0QGoQlEBsALwAtEBvkBwAv5Ad0D2gfAC90D2gfdA/sBBAKvBMELBALBC0UGrwT6AbQErwS0BMELwQu0BAcCwQsHArUIRQbBC7UIRQa1CBECAQK7CcILAQLCC94DuwkAAr4Juwm+CcILwgu+CQ0CwgsNAgUH3gPCCwUH3gMFBw4C+gGwBMML+gHDC7QEsAT7AXwFsAR8BcMLwwt8BQgCwwsIArYItATDC7YItAS2CAcCWQACB8QLWQDEC7QGAgcBAt4DAgfeA8QLxAveAw4CxAsOAn0FtAbEC30FtAZ9BWcA/QFDBsUL/QHFCwYHQwb8AUYGQwZGBsULxQtGBgkCxQsJAt8DBgfFC98DBgffAwoCBQKxBMYLBQLGCwcHsQQCArUEsQS1BMYLxgu1BA8CxgsPArcIBwfGC7cIBwe3CBIC/gEEB8cL/gHHC90HBAf9AQYHBAcGB8cLxwsGBwoCxwsKArYE3QfHC7YE3Qe2BAsCAgKyBMgLAgLIC7UEsgQDAn4FsgR+BcgLyAt+BRACyAsQArgItQTIC7gItQS4CA8C/wHcB8kL/wHJC7kI3Af+Ad0H3AfdB8kLyQvdBwsCyQsLAn8FuQjJC38FuQh/BQwCAwJ7BcoLAwLKC34FewUEAkUGewVFBsoLygtFBhECygsRAr8JfgXKC78JfgW/CRACAAK0CMsLAALLC74JtAj/AbkItAi5CMsLywu5CAwCywsMAkcGvgnLC0cGvglHBg0C+wHdA8wL+wHMC3wF3QP5AeAD3QPgA8wLzAvgAwYCzAsGAt4HfAXMC94HfAXeBwgCCALeB80LCALNC8AJ3gcGAt8H3gffB80LzQvfBxMCzQsTAoAFwAnNC4AFwAmABRUCEQK1CM4LEQLOC+EDtQgHAroItQi6CM4Lzgu6CBQCzgsUAkgG4QPOC0gG4QNIBh4CDgIFB88LDgLPC+AHBQcNAggHBQcIB88LzwsIBxoCzwsaArcE4AfPC7cE4Ae3BBsCBwK2CNALBwLQC7oItggIAsAJtgjACdAL0AvACRUC0AsVAkkGugjQC0kGughJBhQCCgLfA9ELCgLRC7gE3wMJAuID3wPiA9EL0QviAxYC0QsWAuEHuATRC+EHuAThBxcCEgK3CNILEgLSC7kEtwgPArsItwi7CNIL0gu7CBwC0gscAkoGuQTSC0oGuQRKBh8CCwK2BNMLCwLTC4EFtgQKArgEtgS4BNML0wu4BBcC0wsXArwIgQXTC7wIgQW8CBgCDwK4CNQLDwLUC7sIuAgQAsEJuAjBCdQL1AvBCR0C1AsdAksGuwjUC0sGuwhLBhwCDAJ/BdULDALVC0wGfwULAoEFfwWBBdUL1QuBBRgC1QsYAsIJTAbVC8IJTAbCCRkCEAK/CdYLEALWC8EJvwkRAuEDvwnhA9YL1gvhAx4C1gseAgkHwQnWCwkHwQkJBx0CDQJHBtcLDQLXCwgHRwYMAkwGRwZMBtcL1wtMBhkC1wsZAuMDCAfXC+MDCAfjAxoCGgLjA9gLGgLYC7oE4wMZAuQD4wPkA9gL2AvkAyYC2AsmAuIHugTYC+IHugTiBycCFQKABdkLFQLZCwoHgAUTAoIFgAWCBdkL2QuCBSAC2QsgAsMJCgfZC8MJCgfDCSICHgJIBtoLHgLaC+MHSAYUAk0GSAZNBtoL2gtNBiEC2gshAuUD4wfaC+UD4wflAysCGwK3BNsLGwLbC4MFtwQaAroEtwS6BNsL2wu6BCcC2wsnAr0IgwXbC70IgwW9CCgCFAJJBtwLFALcC00GSQYVAgoHSQYKB9wL3AsKByIC3AsiAuYDTQbcC+YDTQbmAyECdQDnA90LdQDdC5MD5wMbAoMF5wODBd0L3QuDBSgC3QsoAr4IkwPdC74IkwO+CIMAFwLhB94LFwLeC78I4QcWAuQH4QfkB94L3gvkByMC3gsjAoQFvwjeC4QFvwiEBSQCHwJKBt8LHwLfC8AISgYcAk4GSgZOBt8L3wtOBikC3wspAugDwAjfC+gDwAjoAywCGAK8COALGALgC8QJvAgXAr8IvAi/COAL4Au/CCQC4AskAk8GxAngC08GxAlPBiUCHAJLBuELHALhC04GSwYdAgsHSwYLB+EL4QsLByoC4QsqAukDTgbhC+kDTgbpAykCGQLCCeILGQLiC+QDwgkYAsQJwgnECeIL4gvECSUC4gslAgwH5APiCwwH5AMMByYCHQIJB+MLHQLjCwsHCQceAuMHCQfjB+ML4wvjBysC4wsrArsECwfjC7sECwe7BCoCggLBCOQLggLkC8UJwQiBAuoDwQjqA+QL5AvqAzkC5As5AsYJxQnkC8YJxQnGCTgCJwLiB+ULJwLlC8II4gcmAuUH4gflB+UL5QvlBzQC5Qs0AlAGwgjlC1AGwghQBjUChALrA+YLhALmC8MI6wODAg0H6wMNB+YL5gsNBy0C5gstAg4HwwjmCw4HwwgOBy8CgQLECOcLgQLnC+oDxAiFAuYHxAjmB+cL5wvmBy4C5wsuAucH6gPnC+cH6gPnBzkCKAK9COgLKALoC8cJvQgnAsIIvQjCCOgL6AvCCDUC6As1Ag8HxwnoCw8HxwkPBzYChQK8BOkLhQLpC+YHvASEAsMIvATDCOkL6QvDCC8C6QsvAugH5gfpC+gH5gfoBy4CgwC+COoLgwDqC2AIvggoAscJvgjHCeoL6gvHCTYC6gs2AukHYAjqC+kHYAjpB5IAJAKEBesLJALrC1EGhAUjAoUFhAWFBesL6wuFBTEC6wsxAuwDUQbrC+wDUQbsAzICJQJPBuwLJQLsCxAHTwYkAlEGTwZRBuwL7AtRBjIC7AsyAr0EEAfsC70EEAe9BDMCJgIMB+0LJgLtC+UHDAclAhAHDAcQB+0L7QsQBzMC7QszAoYF5QftC4YF5QeGBTQCOALGCe4LOALuC8gJxgk5Au0DxgntA+4L7gvtA0YC7gtGAhEHyAnuCxEHyAkRB0UCiAISB+8LiALvC4cFEgeHAr4EEge+BO8L7wu+BEIC7wtCAr8EhwXvC78EhwW/BEMCLwIOB/ALLwLwC8UIDgctAhMHDgcTB/AL8AsTBzsC8As7AogFxQjwC4gFxQiIBT0COQLnB/ELOQLxC+0D5wcuAuoH5wfqB/EL8QvqBzwC8Qs8AlIG7QPxC1IG7QNSBkYCiQLrB/ILiQLyC1MG6weIAocF6weHBfIL8guHBUMC8gtDAokFUwbyC4kFUwaJBUQCLgLoB/MLLgLzC+oH6AcvAsUI6AfFCPML8wvFCD0C8ws9AlQG6gfzC1QG6gdUBjwC8gAUB/QL8gD0C8MGFAeJAlMGFAdTBvQL9AtTBkQC9AtEAhUHwwb0CxUHwwYVB6EAiwLKCfULiwL1C8kJygmKAsYIygnGCPUL9QvGCD8C9Qs/AscIyQn1C8cIyQnHCEACjQLvA/YLjQL2C+4D7wOLAskJ7wPJCfYL9gvJCUAC9gtAAssJ7gP2C8sJ7gPLCUEChwIWB/cLhwL3C74EFgeNAu4DFgfuA/cL9wvuA0EC9wtBAvADvgT3C/ADvgTwA0ICYwKKBfgLYwL4C/EDigVWAhcHigUXB/gL+AsXB1EC+AtRAhgH8QP4CxgH8QMYB2QCBgLsB/kLBgL5C98H7AdiAswJ7AfMCfkL+QvMCWMC+QtjAosF3wf5C4sF3weLBRMCYwLMCfoLYwL6C4oFzAliAs0JzAnNCfoL+gvNCVsC+gtbAowFigX6C4wFigWMBVYC+QHyA/sL+QH7C+AD8gNIAo0F8gONBfsL+wuNBWIC+wtiAuwH4AP7C+wH4APsBwYCkALABPwLkAL8C+0HwASMAsgIwATICPwL/AvICDcC/As3AskI7Qf8C8kI7QfJCD4CYgKNBf0LYgL9C80JjQVIAo4FjQWOBf0L/QuOBWAC/QtgAs4JzQn9C84JzQnOCVsCjAKPBf4LjAL+C8gIjwX4AIkHjwWJB/4L/guJB6YA/gumAO4HyAj+C+4HyAjuBzcCWwOZCf8LWwP/C1UGmQljA5AFmQmQBf8L/wuQBUkC/wtJAhkHVQb/CxkHVQYZB0oCjwIaBwAMjwIADM8JGgeQAu0HGgftBwAMAAztBz4CAAw+AtAJzwkADNAJzwnQCTACXAObCQEMXAMBDEQGmwliA7YJmwm2CQEMAQy2CUgCAQxIAvIDRAYBDPIDRAbyA/kBVwJWBgIMVwICDMEEVgZYAtEJVgbRCQIMAgzRCUwCAgxMAtIJwQQCDNIJwQTSCU4CSgIZBwMMSgIDDO8HGQdJAhsHGQcbBwMMAwwbB08CAwxPApEF7wcDDJEF7weRBVACWALwBwQMWAIEDNEJ8Ae8ADgJ8Ac4CQQMBAw4CagABAyoANMJ0QkEDNMJ0QnTCUwCUwLUCQUMUwIFDPEH1AlXAsEE1AnBBAUMBQzBBE4CBQxOAsIE8QcFDMIE8QfCBFICXQLzAwYMXQIGDFcG8wNNAvQD8wP0AwYMBgz0A1gCBgxYAlYGVwYGDFYGVwZWBlcCTQLKCAcMTQIHDPQDyginAG4IyghuCAcMBwxuCLwABwy8APAH9AMHDPAH9APwB1gCYQLDBAgMYQIIDNUJwwRdAlcGwwRXBggMCAxXBlcCCAxXAtQJ1QkIDNQJ1QnUCVMCUAKRBQkMUAIJDFgGkQVPApIFkQWSBQkMCQySBVQCCQxUAvUDWAYJDPUDWAb1A1UCbwOKCQoMbwMKDCIKignfAbAJigmwCQoMCgywCacACgynAMoIIgoKDMoIIgrKCE0CagOJCQsMagMLDLcJiQlvAyIKiQkiCgsMCwwiCk0CCwxNAvMDtwkLDPMDtwnzA10CVQL1AwwMVQIMDMQE9QNUAvcD9QP3AwwMDAz3A1kCDAxZAvIHxAQMDPIHxATyB1oCaQOHCQ0MaQMNDMUEcAMjCg0McAMNDIcJXALFBA0MXAINDCMKkgLLCA4MkgIODFkGywiRApMFywiTBQ4MDgyTBV4CDgxeApQFWQYODJQFWQaUBV8CWwNVBg8MWwMPDKIJVQZKAvMHVQbzBw8MDwzzB2ACDwxgAhwHogkPDBwHogkcB+cBUAJaBhAMUAIQDO8HWgZbAs4JWgbOCRAMEAzOCWACEAxgAvMH7wcQDPMH7wfzB0oCVQLGBBEMVQIRDFgGxgRWAowFxgSMBREMEQyMBVsCEQxbAloGWAYRDFoGWAZaBlACVQLEBBIMVQISDMYExARaAh0HxAQdBxIMEgwdB1ECEgxRAhcHxgQSDBcHxgQXB1YCkgJZBhMMkgITDNYJWQZfAswIWQbMCBMMEwzMCEsCEwxLAs0I1gkTDM0I1gnNCJMCEwKLBRQMEwIUDIIFiwVjAvEDiwXxAxQMFAzxA2QCFAxkAtcJggUUDNcJggXXCSACjgJbBhUMjgIVDJUFWwaTAs0IWwbNCBUMFQzNCEsCFQxLAs4IlQUVDM4IlQXOCGUCgwL4AxYMgwIWDA0H+AOOApUF+AOVBRYMFgyVBWUCFgxlAh4HDQcWDB4HDQceBy0CaQPFBBcMaQMXDJIJxQRcAh8HxQQfBxcMFwwfB0kCFwxJApAFkgkXDJAFkgmQBWMDSQIfBxgMSQIYDBsHHwdcAvYDHwf2AxgMGAz2A2ECGAxhApYFGwcYDJYFGweWBU8CUwLYCRkMUwIZDNUJ2AlUApIF2AmSBRkMGQySBU8CGQxPApYF1QkZDJYF1QmWBWECUgL0BxoMUgIaDPEH9AdZAvcD9Af3AxoMGgz3A1QCGgxUAtgJ8QcaDNgJ8QfYCVMCjwIgBxsMjwIbDPUHIAeRAvYHIAf2BxsMGwz2B1kCGwxZAvQH9QcbDPQH9Qf0B1IClAL5AxwMlAIcDNkJ+QMpAukD+QPpAxwMHAzpAyoCHAwqAscE2QkcDMcE2QnHBIIChgJdBh0MhgIdDFwGXQYsAugDXQboAx0MHQzoAykCHQwpAvkDXAYdDPkDXAb5A5QCZwKXBR4MZwIeDCEHlwXIADoFlwU6BR4MHgw6Bc0AHgzNANoJIQceDNoJIQfaCWoCaAIiBx8MaAIfDPcHIgdnAiEHIgchBx8MHwwhB2oCHwxqAtsJ9wcfDNsJ9wfbCWsCaQL4ByAMaQIgDM8I+AdoAvcH+Af3ByAMIAz3B2sCIAxrAvoDzwggDPoDzwj6A2wCzADQCCEMzAAhDHMI0AhpAs8I0AjPCCEMIQzPCGwCIQxsAl4GcwghDF4GcwheBtEAawLbCSIMawIiDPsD2wlqAtwJ2wncCSIMIgzcCW0CIgxtApgF+wMiDJgF+wOYBW4CbAL6AyMMbAIjDMgE+gNrAvsD+gP7AyMMIwz7A24CIwxuAl8GyAQjDF8GyARfBm8C0QBeBiQM0QAkDAYGXgZsAsgEXgbIBCQMJAzIBG8CJAxvAvwDBgYkDPwDBgb8A9YA0gDPBiUM0gAlDCMHzwbXAMkEzwbJBCUMJQzJBG4CJQxuApgFIwclDJgFIweYBW0CbgLJBCYMbgImDF8GyQTXAKkDyQSpAyYMJgypA9YAJgzWAPwDXwYmDPwDXwb8A28CZwLRCCcMZwInDJcF0Qg3Au4H0QjuBycMJwzuB6YAJwymAJQHlwUnDJQHlwWUB8gAXgLdCSgMXgIoDJkF3QkwAt4J3QneCSgMKAzeCXACKAxwAvkHmQUoDPkHmQX5B3MCXwKUBSkMXwIpDGAGlAVeApkFlAWZBSkMKQyZBXMCKQxzAv0DYAYpDP0DYAb9A3QCZQLOCCoMZQIqDJoFzghLAtIIzgjSCCoMKgzSCHICKgxyAt8JmgUqDN8JmgXfCXUCSwLMCCsMSwIrDNIIzAhfAmAGzAhgBisMKwxgBnQCKwx0AuAJ0ggrDOAJ0gjgCXICMALQCSwMMAIsDN4J0Ak+AvoH0An6BywMLAz6B3ECLAxxAvsH3gksDPsH3gn7B3ACLQIeBy0MLQItDBMHHgdlApoFHgeaBS0MLQyaBXUCLQx1ApsFEwctDJsFEwebBTsCNwLRCC4MNwIuDMkI0QhnAiQH0QgkBy4MLgwkB3ECLgxxAvoHyQguDPoHyQj6Bz4CdAL9Ay8MdAIvDMoE/QNzAv4D/QP+Ay8MLwz+A34CLwx+AmEGygQvDGEGygRhBn8CcgLgCTAMcgIwDOEJ4Al0AsoE4AnKBDAMMAzKBH8CMAx/ApwF4QkwDJwF4QmcBX0CRQIRBzEMRQIxDCUHEQdGAvwHEQf8BzEMMQz8B3oCMQx6AtMIJQcxDNMIJQfTCHkCdQLfCTIMdQIyDJ0F3wlyAuEJ3wnhCTIMMgzhCX0CMgx9Ap4FnQUyDJ4FnQWeBYACRgJSBjMMRgIzDPwHUgY8AmIGUgZiBjMMMwxiBncCMwx3AiYH/AczDCYH/AcmB3oCcwL5BzQMcwI0DP4D+QdwAv0H+Qf9BzQMNAz9B3sCNAx7Av8D/gM0DP8D/gP/A34COwKbBTUMOwI1DJ8FmwV1Ap0FmwWdBTUMNQydBYACNQyAAmMGnwU1DGMGnwVjBnYCPQKIBTYMPQI2DCcHiAU7Ap8FiAWfBTYMNgyfBXYCNgx2AmQGJwc2DGQGJwdkBngCPAJUBjcMPAI3DGIGVAY9AicHVAYnBzcMNwwnB3gCNwx4AigHYgY3DCgHYgYoB3cCcAL7BzgMcAI4DP0H+wdxAtQI+wfUCDgMOAzUCHwCOAx8AgAE/Qc4DAAE/QcABHsCcQIkBzkMcQI5DNQIJAdnAiIHJAciBzkMOQwiB2gCOQxoAv4H1Ag5DP4H1Aj+B3wCKgK7BDoMKgI6DMcEuwQrAqAFuwSgBToMOgygBYECOgyBAsEIxwQ6DMEIxwTBCIICIgLDCTsMIgI7DMsEwwkgAuIJwwniCTsMOwziCYMCOwyDAusDywQ7DOsDywTrA4QCKwLlAzwMKwI8DKAF5QMhAgEE5QMBBDwMPAwBBIUCPAyFAsQIoAU8DMQIoAXECIECIQLmAz0MIQI9DAEE5gMiAssE5gPLBD0MPQzLBIQCPQyEArwEAQQ9DLwEAQS8BIUCNQJQBj4MNQI+DCkHUAY0AmUGUAZlBj4MPgxlBocCPgyHAhIHKQc+DBIHKQcSB4gCNgIPBz8MNgI/DP8HDwc1AikHDwcpBz8MPwwpB4gCPwyIAusH/wc/DOsH/wfrB4kCkgDpB0AMkgBADJwH6Qc2Av8H6Qf/B0AMQAz/B4kCQAyJAhQHnAdADBQHnAcUB/IAMgLsA0EMMgJBDMwE7AMxAgIE7AMCBEEMQQwCBIoCQQyKAsoJzARBDMoJzATKCYsCMwK9BEIMMwJCDKEFvQQyAswEvQTMBEIMQgzMBIsCQgyLAu8DoQVCDO8DoQXvA40CNAKGBUMMNAJDDGUGhgUzAqEFhgWhBUMMQwyhBY0CQwyNAhYHZQZDDBYHZQYWB4cCTgLSCUQMTgJEDM0E0glMAuMJ0gnjCUQMRAzjCYwCRAyMAsAEzQREDMAEzQTABJACTALTCUUMTAJFDOMJ0wmoAEYJ0wlGCUUMRQxGCfgARQz4AI8F4wlFDI8F4wmPBYwCUgLCBEYMUgJGDPUHwgROAs0EwgTNBEYMRgzNBJACRgyQAhoH9QdGDBoH9QcaB48CWgLyB0cMWgJHDNUI8gdZAvYH8gf2B0cMRwz2B5ECRwyRAssI1QhHDMsI1QjLCJICWgLVCEgMWgJIDB0H1QiSAtYJ1QjWCUgMSAzWCZMCSAyTAioHHQdIDCoHHQcqB1ECZAIYB0kMZAJJDM4EGAdRAioHGAcqB0kMSQwqB5MCSQyTAlsGzgRJDFsGzgRbBo4CIALXCUoMIAJKDOIJ1wlkAs4E1wnOBEoMSgzOBI4CSgyOAvgD4glKDPgD4gn4A4MCMALdCUsMMAJLDM8J3QleApMF3QmTBUsMSwyTBZECSwyRAiAHzwlLDCAHzwkgB48CZgJmBkwMZgJMDOQJZgaUAtkJZgbZCUwMTAzZCYICTAyCAsUJ5AlMDMUJ5AnFCTgCOgLQBE0MOgJNDM8E0ASGAlwG0ARcBk0MTQxcBpQCTQyUAmYGzwRNDGYGzwRmBmYCdgJjBk4MdgJODGcGYwaAAgAIYwYACE4MTgwACJ0CTgydAtEEZwZODNEEZwbRBJwCfQKcBU8MfQJPDKIFnAV/AisHnAUrB08MTwwrB54CTwyeAqMFogVPDKMFogWjBZUCdwIoB1AMdwJQDCwHKAd4AgEIKAcBCFAMUAwBCJoCUAyaAuUJLAdQDOUJLAflCZsCewIABFEMewJRDAMEAAR8AtIEAATSBFEMUQzSBJYCUQyWAmgGAwRRDGgGAwRoBpcCfAL+B1IMfAJSDNIE/gdoAvgH/gf4B1IMUgz4B2kCUgxpAtYI0gRSDNYI0gTWCJYCfwJhBlMMfwJTDCsHYQZ+AmkGYQZpBlMMUwxpBp8CUwyfAmoGKwdTDGoGKwdqBp4CeQLTCFQMeQJUDNcI0wh6AuYJ0wjmCVQMVAzmCZgCVAyYAgII1whUDAII1wgCCJkCgAKeBVUMgAJVDAAIngV9AqIFngWiBVUMVQyiBZUCVQyVAqQFAAhVDKQFAAikBZ0CfgL/A1YMfgJWDGkG/wN7AgME/wMDBFYMVgwDBJcCVgyXAi0HaQZWDC0HaQYtB58CeAJkBlcMeAJXDAEIZAZ2AmcGZAZnBlcMVwxnBpwCVwycAucJAQhXDOcJAQjnCZoCegImB1gMegJYDOYJJgd3AiwHJgcsB1gMWAwsB5sCWAybAgMI5glYDAMI5gkDCJgCywAECFkMywBZDJIHBAi9AaAIBAigCFkMWQygCL4BWQy+AdgIkgdZDNgIkgfYCMwAvQEECFoMvQFaDM4HBAjLAJ8HBAifB1oMWgyfBwABWgwAAaUFzgdaDKUFzgelBbwBvAGlBVsMvAFbDMIHpQUAAUYFpQVGBVsMWwxGBQEBWwwBAWsGwgdbDGsGwgdrBsABwAFrBlwMwAFcDPAGawYBAQ8GawYPBlwMXAwPBgkBXAwJAWwG8AZcDGwG8AZsBrsBuwFsBl0MuwFdDDEGbAYJAUcFbAZHBV0MXQxHBQgBXQwIAaYFMQZdDKYFMQamBboBugGmBV4MugFeDDIGpgUIAW8EpgVvBF4MXgxvBP8AXgz/ANMEMgZeDNMEMgbTBL8BBwHUBF8MBwFfDHIE1ATRAdYD1ATWA18MXwzWA78BXwy/AdMEcgRfDNMEcgTTBP8ABgEEBGAMBgFgDLIDBATSAbIHBASyB2AMYAyyB9EBYAzRAdQEsgNgDNQEsgPUBAcB0gEEBGEM0gFhDJEIBAQGAX4IBAR+CGEMYQx+CAQBYQwEAdkIkQhhDNkIkQjZCNMBBQHoCWIMBQFiDHwI6AnPASIG6AkiBmIMYgwiBtMBYgzTAdkIfAhiDNkIfAjZCAQBKwEFCGMMKwFjDN4GBQg1AYkIBQiJCGMMYwyJCDQBYww0AS4H3gZjDC4H3gYuByoBzwHoCWQMzwFkDCEG6AkFAdgG6AnYBmQMZAzYBgIBZAwCAS8HIQZkDC8HIQYvB9ABmQLaCGUMmQJlDNcI2giiAtsI2gjbCGUMZQzbCKECZQyhAtwI1whlDNwI1wjcCHkCeQLcCGYMeQJmDCUH3AihAgYI3AgGCGYMZgwGCKACZgygAjAHJQdmDDAHJQcwB0UCRQIwB2cMRQJnDMgJMAegAm0GMAdtBmcMZwxtBmYCZwxmAuQJyAlnDOQJyAnkCTgCOgLPBGgMOgJoDNUEzwRmAm0GzwRtBmgMaAxtBqACaAygAt0I1QRoDN0I1QTdCEcCRAKJBWkMRAJpDG4GiQVDAqcFiQWnBWkMaQynBacCaQynAjEHbgZpDDEHbgYxB6gCQALHCGoMQAJqDOkJxwg/At4IxwjeCGoMagzeCKMCagyjAgUE6QlqDAUE6QkFBKQCQwK/BGsMQwJrDKcFvwRCAtYEvwTWBGsMawzWBKYCawymAm8GpwVrDG8GpwVvBqcCQgLwA2wMQgJsDNYE8ANBAgYE8AMGBGwMbAwGBKUCbAylAqgF1gRsDKgF1gSoBaYCoQAVB20MoQBtDNoGFQdEAm4GFQduBm0MbQxuBqgCbQyoAgcI2gZtDAcI2gYHCBMBQQLLCW4MQQJuDAYEywlAAukJywnpCW4MbgzpCaQCbgykAtcEBgRuDNcEBgTXBKUCpQLXBG8MpQJvDKkF1wSkAtgE1wTYBG8MbwzYBKoCbwyqAuoJqQVvDOoJqQXqCasCqAIxB3AMqAJwDAgIMQenAjIHMQcyB3AMcAwyB60CcAytAqoFCAhwDKoFCAiqBa4CpAIFBHEMpAJxDNgEBQSjAgcEBQQHBHEMcQwHBKkCcQypAt8I2ARxDN8I2ATfCKoCpwJvBnIMpwJyDDIHbwamAnAGbwZwBnIMcgxwBqwCcgysAtkEMgdyDNkEMgfZBK0CpgKoBXMMpgJzDHAGqAWlAqkFqAWpBXMMcwypBasCcwyrAggEcAZzDAgEcAYIBKwCEwEHCHQMEwF0DKMHBwioAggIBwgICHQMdAwICK4CdAyuAjMHowd0DDMHowczBxoBAwEJCHUMAwF1DNYGCQjUAeoGCQjqBnUMdQzqBtABdQzQAS8H1gZ1DC8H1gYvBwIB1AEJCHYM1AF2DGIFCQgDAaAHCQigB3YMdgygBwwBdgwMAeAIYgV2DOAIYgXgCM4BzgHgCHcMzgF3DFIJ4AgMAYEI4AiBCHcMdwyBCCMBdwwjAQoIUgl3DAoIUgkKCMsBFAHhCHgMFAF4DKcI4QgbAdIH4QjSB3gMeAzSB8sBeAzLAQoIpwh4DAoIpwgKCCMBFQHrCXkMFQF5DIAI6wkcAdAH6wnQB3kMeQzQBxsBeQwbAeEIgAh5DOEIgAjhCBQBFgEJBHoMFgF6DE0JCQQdAaIICQSiCHoMegyiCBwBegwcAesJTQl6DOsJTQnrCRUBFwHaBHsMFwF7DLcD2gQeAXoJ2gR6CXsMewx6CR0BewwdAQkEtwN7DAkEtwMJBBYBGAGrBXwMGAF8DHgEqwUfAdQDqwXUA3wMfAzUAx4BfAweAdoEeAR8DNoEeATaBBcBGQFxBn0MGQF9DEoFcQYgAaQEcQakBH0MfQykBB8BfQwfAasFSgV9DKsFSgWrBRgBGgE0B34MGgF+DBQGNAchAW4FNAduBX4MfgxuBSABfgwgAXEGFAZ+DHEGFAZxBhkBGgEzB38MGgF/DDQHMweuAnIGMwdyBn8MfwxyBrQCfwy0AnMGNAd/DHMGNAdzBiEBtAJyBoAMtAKADAoEcgauAqoFcgaqBYAMgAyqBa0CgAytAqwFCgSADKwFCgSsBbMCRwLdCIEMRwKBDOII3QigAgYI3QgGCIEMgQwGCKECgQyhAuMI4giBDOMI4gjjCLUCtQLjCIIMtQKCDK0F4wihAtsI4wjbCIIMggzbCKICggyiAuwJrQWCDOwJrQXsCbYCswKsBYMMswKDDO0JrAWtAtkErAXZBIMMgwzZBKwCgwysAtsE7QmDDNsE7QnbBLICxwF0BoQMxwGEDKUHdAZJA64FdAauBYQMhAyuBb0ChAy9AgsIpQeEDAsIpQcLCCsBSwPlCIUMSwOFDOQI5QhKAwwI5QgMCIUMhQwMCLgChQy4Ag0I5AiFDA0I5AgNCLkCTAPvCYYMTAOGDO4J7wlLA+QI7wnkCIYMhgzkCLkChgy5AuYI7gmGDOYI7gnmCLoCTgMMBIcMTgOHDAsEDARMA+4JDATuCYcMhwzuCboChwy6AvAJCwSHDPAJCwTwCbsCTwOvBYgMTwOIDNwErwVOAwsErwULBIgMiAwLBLsCiAy7Ag0E3ASIDA0E3AQNBLwCTQPdBIkMTQOJDHUG3QRQAzUH3QQ1B4kMiQw1B7cCiQy3AjYHdQaJDDYHdQY2B74CSQMOCIoMSQOKDK4FDghPA9wEDgjcBIoMigzcBLwCigy8At4ErgWKDN4ErgXeBL0CKwELCIsMKwGLDAUICwi9ArAFCwiwBYsMiwywBcYCiwzGAvEJBQiLDPEJBQjxCTUBvgI2B4wMvgKMDHYGNge3AjcHNgc3B4wMjAw3B78CjAy/AjgHdgaMDDgHdgY4B8ACxgKwBY0MxgKNDLEFsAW9At4EsAXeBI0MjQzeBLwCjQy8At8EsQWNDN8EsQXfBMUCKgEuB44MKgGODBYGLgc0AagHLgeoB44MjgyoBzMBjgwzAXcGFgaODHcGFgZ3BikBKQF3Bo8MKQGPDE4FdwYzAeIGdwbiBo8MjwziBjIBjwwyAbIFTgWPDLIFTgWyBSgBKAGyBZAMKAGQDHoEsgUyARgGsgUYBpAMkAwYBjEBkAwxAeAEegSQDOAEegTgBCcBJwHgBJEMJwGRDLkD4AQxAVEF4ARRBZEMkQxRBTABkQwwAQ4EuQORDA4EuQMOBCYBJgEOBJIMJgGSDFAJDgQwAXsEDgR7BJIMkgx7BC8BkgwvAfIJUAmSDPIJUAnyCSUBJQHyCZMMJQGTDH0J8gkvAaYE8gmmBJMMkwymBD4Bkww+AQ8EfQmTDA8EfQkPBC4BNgHzCZQMNgGUDLsD8wktAVMJ8wlTCZQMlAxTCS4BlAwuAQ8EuwOUDA8EuwMPBD4BLQHzCZUMLQGVDGsJ8wk2AckD8wnJA5UMlQzJA20BlQxtATkHawmVDDkHawk5B2cBZwE5B5YMZwGWDCMGOQdtAYoEOQeKBJYMlgyKBGwBlgxsAXgGIwaWDHgGIwZ4BmYBbwHnCJcMbwGXDIwE5whpASQG5wgkBpcMlwwkBmYBlwxmAXgGjASXDHgGjAR4BmwBaQHnCJgMaQGYDLUH5whvASYG5wgmBpgMmAwmBm4BmAxuAQ8ItQeYDA8ItQcPCGgBwgLoCJkMwgKZDPQJ6AjBAukI6AjpCJkMmQzpCMgCmQzIAhAI9AmZDBAI9AkQCMkCwwL1CZoMwwKaDBAE9QnCAvQJ9Qn0CZoMmgz0CckCmgzJAuoIEASaDOoIEATqCMoCcAH2CZsMcAGbDCgG9glqAbYH9gm2B5sMmwy2B2gBmwxoAQ8IKAabDA8IKAYPCG4BxAIRBJwMxAKcDOEEEQTDAhAEEQQQBJwMnAwQBMoCnAzKAvcJ4QScDPcJ4QT3CcsCxQLiBJ0MxQKdDLMF4gTEAuEE4gThBJ0MnQzhBMsCnQzLAhIEswWdDBIEswUSBMwCxgKxBZ4MxgKeDHkGsQXFArMFsQWzBZ4MngyzBcwCngzMAuMEeQaeDOMEeQbjBM0CNQHxCZ8MNQGfDFQJ8QnGAnkG8Ql5Bp8Mnwx5Bs0CnwzNAvgJVAmfDPgJVAn4CT0ByQIQCKAMyQKgDOsIEAjIAhEIEAgRCKAMoAwRCNACoAzQAhII6wigDBII6wgSCNECygLqCKEMygKhDPkJ6gjJAusI6gjrCKEMoQzrCNECoQzRAuwI+QmhDOwI+QnsCNICzgI6B6IMzgKiDHoGOgfHAjsHOgc7B6IMogw7B88CogzPAjwHegaiDDwHegY8B9YCywL3CaMMywKjDBME9wnKAvkJ9wn5CaMMowz5CdICowzSAvoJEwSjDPoJEwT6CdMCzAISBKQMzAKkDOQEEgTLAhMEEgQTBKQMpAwTBNMCpAzTAhQE5ASkDBQE5AQUBNQCzQLjBKUMzQKlDLQF4wTMAuQE4wTkBKUMpQzkBNQCpQzUAuUEtAWlDOUEtAXlBNUCPQH4CaYMPQGmDFUJ+AnNArQF+Am0BaYMpgy0BdUCpgzVAhUEVQmmDBUEVQkVBEYBRgEVBKcMRgGnDL4DFQTVArUFFQS1BacMpwy1Bd0CpwzdAuYEvgOnDOYEvgPmBE8B0QISCKgM0QKoDO0IEgjQAhMIEggTCKgMqAwTCNgCqAzYAhQI7QioDBQI7QgUCNkC0gLsCKkM0gKpDPsJ7AjRAu0I7AjtCKkMqQztCNkCqQzZAu4I+wmpDO4I+wnuCNoC1gI8B6oM1gKqDHsGPAfPAj0HPAc9B6oMqgw9B9cCqgzXAj4HewaqDD4HewY+B94C0wL6CasM0wKrDBYE+gnSAvsJ+gn7CasMqwz7CdoCqwzaAvwJFgSrDPwJFgT8CdsC1AIUBKwM1AKsDOcEFATTAhYEFAQWBKwMrAwWBNsCrAzbAhcE5wSsDBcE5wQXBNwC1QLlBK0M1QKtDLUF5QTUAucE5QTnBK0MrQznBNwCrQzcAugEtQWtDOgEtQXoBN0CTwHmBK4MTwGuDIIE5gTdArYF5gS2Ba4Mrgy2BeQCrgzkArcFggSuDLcFggS3BVcB2gLuCK8M2gKvDP0J7gjZAu8I7gjvCK8MrwzvCOACrwzgAvAI/QmvDPAI/QnwCOEC3gI+B7AM3gKwDHwGPgfXAj8HPgc/B7AMsAw/B98CsAzfAkAHfAawDEAHfAZAB+UC2wL8CbEM2wKxDBgE/AnaAv0J/An9CbEMsQz9CeECsQzhAv4JGASxDP4JGAT+CeIC3AIXBLIM3AKyDOkEFwTbAhgEFwQYBLIMsgwYBOICsgziAhkE6QSyDBkE6QQZBOMC3QLoBLMM3QKzDLYF6ATcAukE6ATpBLMMswzpBOMCswzjAuoEtgWzDOoEtgXqBOQC4wIZBLQM4wK0DOsEGQTiAhoEGQQaBLQMtAwaBOcCtAznAhsE6wS0DBsE6wQbBOgC5ALqBLUM5AK1DLgF6gTjAusE6gTrBLUMtQzrBOgCtQzoAuwEuAW1DOwEuAXsBOkCVwG3BbYMVwG2DFkFtwXkArgFtwW4BbYMtgy4BekCtgzpAn0GWQW2DH0GWQV9Bl0BLQDSBbcMLQC3DDwE5gKsCLcM5gK3DNIFLgA8BLcMLgC3DKwIXQF9BrgMXQG4DCAGfQbpArkFfQa5BbgMuAy5BeoCuAzqAn4GIAa4DH4GIAZ+Bl8BUgMWCLkMUgO5DH8GFghRA/EIFgjxCLkMuQzxCO4CuQzuAoAGfwa5DIAGfwaABusCVAMBCroMVAO6DAAKAQpTAx0EAQodBLoMugwdBPACugzwAgIKAAq6DAIKAAoCCu8CUQMXCLsMUQO7DPEIFwhVAxgIFwgYCLsMuwwYCO0CuwztAhkI8Qi7DBkI8QgZCO4CVQMeBLwMVQO8DBgIHgRUAwAKHgQACrwMvAwACu8CvAzvAhoIGAi8DBoIGAgaCO0CVgPyCL0MVgO9DEIH8ghSA38G8gh/Br0MvQx/BusCvQzrAoEGQge9DIEGQgeBBuwC7AKBBr4M7AK+DEMHgQbrAoIGgQaCBr4MvgyCBvECvgzxAu0EQwe+DO0EQwftBPIC6wKABr8M6wK/DIIGgAbuAvMIgAbzCL8MvwzzCPQCvwz0Au4Egga/DO4EggbuBPEC7wICCsAM7wLADAMKAgrwAh8EAgofBMAMwAwfBPYCwAz2AhsIAwrADBsIAwobCPUC7gIZCMEM7gLBDPMIGQjtAhwIGQgcCMEMwQwcCPMCwQzzAoMG8wjBDIMG8wiDBvQC7QIaCMIM7QLCDBwIGgjvAgMKGggDCsIMwgwDCvUCwgz1AoQGHAjCDIQGHAiEBvMCagH2CcMMagHDDGAJ9glwAbcH9gm3B8MMwwy3B3EBwwxxASAEYAnDDCAEYAkgBGsBawEgBMQMawHEDNUDIARxAaQIIASkCMQMxAykCJkBxAyZAUQH1QPEDEQH1QNEB5MBnAEECsUMnAHFDGYFBAqWAfEGBArxBsUMxQzxBpMBxQyTAUQHZgXFDEQHZgVEB5kBnQEhBMYMnQHGDMcHIQSXAXAJIQRwCcYMxgxwCZYBxgyWAQQKxwfGDAQKxwcECpwBmwH0CMcMmwHHDPIG9AiVAZsI9AibCMcMxwybCJcBxwyXASEE8gbHDCEE8gYhBJ0BmgEdCMgMmgHIDDUGHQiUAcUHHQjFB8gMyAzFB5UByAyVAfQINQbIDPQINQb0CJsBtgH1CMkMtgHJDDoG9Qi1AcAH9QjAB8kMyQzAB5QByQyUAR0IOgbJDB0IOgYdCJoBtQH1CMoMtQHKDDMG9Qi2AZoE9QiaBMoMygyaBJgBygyYAYUGMwbKDIUGMwaFBpIBOwP2CMsMOwPLDO8E9gg6A4YG9giGBssMywyGBpIBywySAYUG7wTLDIUG7wSFBpgBOgP2CMwMOgPMDPAE9gg7A/cI9gj3CMwMzAz3CCIDzAwiA/EE8ATMDPEE8ATxBB0D+AIFCs0M+ALNDCIEBQr3AgYKBQoGCs0MzQwGCv0CzQz9Ah4IIgTNDB4IIgQeCP4C9wIHCs4M9wLODAYKBwr6AroFBwq6Bc4Mzgy6BQADzgwAAx8IBgrODB8IBgofCP0C+wKIBs8M+wLPDIcGiAb8AkUHiAZFB88MzwxFBwIDzwwCA/IEhwbPDPIEhwbyBAED+gLzBNAM+gLQDLoF8wT5AvQE8wT0BNAM0Az0BP8C0Az/AggKugXQDAgKugUICgAD+QL1BNEM+QLRDPQE9QT7AocG9QSHBtEM0QyHBgED0QwBAwkK9ATRDAkK9AQJCv8C/gIeCNIM/gLSDPgIHgj9AiAIHgggCNIM0gwgCAMD0gwDA4kG+AjSDIkG+AiJBgQD/QIfCNMM/QLTDCAIHwgAAyMEHwgjBNMM0wwjBAYD0wwGA4oGIAjTDIoGIAiKBgMDAQPyBNQMAQPUDPYE8gQCA7sF8gS7BdQM1Ay7BQgD1AwIAwoK9gTUDAoK9gQKCgcDAAMICtUMAAPVDCMECAr/AgsKCAoLCtUM1QwLCgUD1QwFAyEIIwTVDCEIIwQhCAYD/wIJCtYM/wLWDAsKCQoBA/YECQr2BNYM1gz2BAcD1gwHAyIICwrWDCIICwoiCAUDBAOJBtcMBAPXDEYHiQYDA4sGiQaLBtcM1wyLBgkD1wwJA/cERgfXDPcERgf3BAoDAwOKBtgMAwPYDIsGigYGA/kIigb5CNgM2Az5CAwD2AwMA/gEiwbYDPgEiwb4BAkDBwMKCtkMBwPZDAwKCgoIAyQECgokBNkM2QwkBA4D2QwOAyMIDArZDCMIDAojCA0DBgMhCNoMBgPaDPkIIQgFAyQIIQgkCNoM2gwkCAsD2gwLA4wG+QjaDIwG+QiMBgwDBQMiCNsMBQPbDCQIIggHAwwKIggMCtsM2wwMCg0D2wwNA40GJAjbDI0GJAiNBgsDCgP3BNwMCgPcDLwF9wQJA/kE9wT5BNwM3Az5BA8D3AwPAw0KvAXcDA0KvAUNChADCQP4BN0MCQPdDPkE+AQMA0cH+ARHB90M3QxHBxID3QwSAw4K+QTdDA4K+QQOCg8DDQMjCN4MDQPeDCUIIwgOA/oIIwj6CN4M3gz6CBQD3gwUA44GJQjeDI4GJQiOBhMDDAOMBt8MDAPfDEcHjAYLA48GjAaPBt8M3wyPBhED3wwRA/oERwffDPoERwf6BBIDCwONBuAMCwPgDI8GjQYNAyUIjQYlCOAM4AwlCBMD4AwTA/sEjwbgDPsEjwb7BBEDEgP6BOEMEgPhDL0F+gQRA/wE+gT8BOEM4Qz8BBUD4QwVAw8KvQXhDA8KvQUPChYDVgNCB+IMVgPiDEgHQgfsAkkHQgdJB+IM4gxJB7cC4gy3AjUHSAfiDDUHSAc1B1ADtwJJB+MMtwLjDDcHSQfsAkMHSQdDB+MM4wxDB/IC4wzyAkoHNwfjDEoHNwdKB78CHQPxBOQMHQPkDP0E8QQiA/sI8QT7COQM5Az7CCMD5AwjA74F/QTkDL4F/QS+BR4DHgO+BeUMHgPlDL8FvgUjAxAKvgUQCuUM5QwQCiUD5QwlA0sHvwXlDEsHvwVLByADxwJMB+YMxwLmDDsHTAf4AiIETAciBOYM5gwiBP4C5gz+Ak0HOwfmDE0HOwdNB88CzwJNB+cMzwLnDD0HTQf+AvgITQf4COcM5wz4CAQD5wwEA04HPQfnDE4HPQdOB9cC1wJOB+gM1wLoDD8HTgcEA0YHTgdGB+gM6AxGBwoD6AwKA08HPwfoDE8HPwdPB98C3wJPB+kM3wLpDEEHTwcKA7wFTwe8BekM6Qy8BRAD6QwQA1AHQQfpDFAHQQdQB+YCGANSB+oMGAPqDFEHUgc5AycIUgcnCOoM6gwnCDoD6gw6A/AEUQfqDPAEUQfwBB0DPwORBusMPwPrDPwIkQZAAxEKkQYRCusM6wwRChsD6wwbA/0I/AjrDP0I/Aj9CBoDQANTB+wMQAPsDBEKUwdEAygIUwcoCOwM7AwoCBkD7AwZAykIEQrsDCkIEQopCBsDRAMqCO0MRAPtDCgIKghBA1QHKghUB+0M7QxUBxgD7QwYA1UHKAjtDFUHKAhVBxkDQwOTBu4MQwPuDJIGkwY/A/wIkwb8CO4M7gz8CBoD7gwaA5QGkgbuDJQGkgaUBhcDFwOUBu8MFwPvDJUGlAYaA/4IlAb+CO8M7wz+CB8D7wwfAyUElQbvDCUElQYlBBwDGwMpCPAMGwPwDBIKKQgZAysIKQgrCPAM8AwrCB4D8AweA78FEgrwDL8FEgq/BSADGgP9CPEMGgPxDP4I/QgbAxIK/QgSCvEM8QwSCiAD8QwgA5YG/gjxDJYG/giWBh8DOQMsCPIMOQPyDCcILAiMAcQHLAjEB/IM8gzEB5IB8gySAYYGJwjyDIYGJwiGBjoDGQNVB/MMGQPzDCsIVQcYA1EHVQdRB/MM8wxRBx0D8wwdA/0EKwjzDP0EKwj9BB4DIANLB/QMIAP0DJYGSwclAyYESwcmBPQM9AwmBCQD9AwkA5cGlgb0DJcGlgaXBh8DHwOXBvUMHwP1DCUElwYkAy0IlwYtCPUM9QwtCCED9QwhAycEJQT1DCcEJQQnBBwDIQNWB/YMIQP2DCcEVgf8Av8IVgf/CPYM9gz/CPYC9gz2AgAJJwT2DAAJJwQACRwD+wIuCPcM+wL3DIgGLgj1AhsILggbCPcM9wwbCPYC9wz2Av8IiAb3DP8IiAb/CPwC9QIuCPgM9QL4DIQGLgj7AvUELgj1BPgM+Az1BPkC+Az5ApgGhAb4DJgGhAaYBvMC+gJXB/kM+gL5DPMEVwf0AoMGVweDBvkM+QyDBvMC+QzzApgG8wT5DJgG8wSYBvkC9AJXB/oM9AL6DO4EVwf6AgcKVwcHCvoM+gwHCvcC+gz3Av4E7gT6DP4E7gT+BPEC+ALABfsM+AL7DAUKwAXyAu0EwAXtBPsM+wztBPEC+wzxAv4EBQr7DP4EBQr+BPcCxwJYB/wMxwL8DEwHWAe/AkoHWAdKB/wM/AxKB/IC/AzyAsAFTAf8DMAFTAfABfgCvwJYB/0MvwL9DDgHWAfHAjoHWAc6B/0M/Qw6B84C/QzOAi8IOAf9DC8IOAcvCMACIQMtCP4MIQP+DDAILQgkAygELQgoBP4M/gwoBCkD/gwpA8EFMAj+DMEFMAjBBSYDJQMQCv8MJQP/DP8EEAojAxMKEAoTCv8M/wwTCigD/wwoA1kH/wT/DFkH/wRZByoDJAMmBAANJAMADSgEJgQlA/8EJgT/BAANAA3/BCoDAA0qAzEIKAQADTEIKAQxCCkDOwPvBAENOwMBDRQK7wSYAZsE7wSbBAENAQ2bBJ4BAQ2eARUKFAoBDRUKFAoVCjwDIwP7CAINIwMCDRMK+wgiAwEJ+wgBCQINAg0BCScDAg0nA5kGEwoCDZkGEwqZBigDJgPBBQMNJgMDDcIFwQUpAzIIwQUyCAMNAw0yCC4DAw0uAxYKwgUDDRYKwgUWCisDKgNZBwQNKgMEDQIJWQcoA1oHWQdaBwQNBA1aBy0DBA0tAwAFAgkEDQAFAgkABS8DKQMxCAUNKQMFDTIIMQgqAwIJMQgCCQUNBQ0CCS8DBQ0vA8MFMggFDcMFMgjDBS4DPAMVCgYNPAMGDSkEFQqeAXMJFQpzCQYNBg1zCaQBBg2kATMIKQQGDTMIKQQzCD0DKAOZBgcNKAMHDVoHmQYnA5oGmQaaBgcNBw2aBiwDBw0sAyoEWgcHDSoEWgcqBC0DKwMWCggNKwMIDRcKFgouA8QFFgrEBQgNCA3EBTMDCA0zA1sHFwoIDVsHFwpbBzADLwMABQkNLwMJDZsGAAUtAwEFAAUBBQkNCQ0BBTIDCQ0yAwMJmwYJDQMJmwYDCTQDLgPDBQoNLgMKDcQFwwUvA5sGwwWbBgoNCg2bBjQDCg00AxgKxAUKDRgKxAUYCjMDPQMzCAsNPQMLDQIFMwikAckHMwjJBwsNCw3JB6oBCw2qAZwGAgULDZwGAgWcBj4DLQMqBAwNLQMMDQEFKgQsAysEKgQrBAwNDA0rBDEDDA0xAzQIAQUMDTQIAQU0CDIDMANbBw0NMAMNDVwHWwczAxkKWwcZCg0NDQ0ZCjcDDQ03AwMFXAcNDQMFXAcDBTUDMwMYCg4NMwMODRkKGAo0AywEGAosBA4NDg0sBDgDDg04A50GGQoODZ0GGQqdBjcDuAI2CA8NuAIPDTUINgjAAi8INggvCA8NDw0vCM4CDw3OAgQJNQgPDQQJNQgECcECIgP3CBANIgMQDQEJ9wg7AxQK9wgUChANEA0UCjwDEA08A54GAQkQDZ4GAQmeBicDJwOeBhENJwMRDZoGngY8AykEngYpBBENEQ0pBD0DEQ09Ay0EmgYRDS0EmgYtBCwDLAMtBBINLAMSDSsELQQ9AwIFLQQCBRINEg0CBT4DEg0+AzcIKwQSDTcIKwQ3CDEDsgLbBBMNsgITDQUJ2wSsAggE2wQIBBMNEw0IBKsCEw2rAi4EBQkTDS4EBQkuBLECsQIuBBQNsQIUDTgILgSrAuoJLgTqCRQNFA3qCaoCFA2qAhoKOAgUDRoKOAgaCrACsAIaChUNsAIVDV0HGgqqAt8IGgrfCBUNFQ3fCKkCFQ2pAgYJXQcVDQYJXQcGCa8CqQIHCRYNqQIWDQYJBwm2Ap8GBwmfBhYNFg2fBk0DFg1NA14HBgkWDV4HBgleB68CogIbChcNogIXDewJGwpQA90EGwrdBBcNFw3dBE0DFw1NA58G7AkXDZ8G7AmfBrYCmQIICRgNmQIYDdoICAlWA0gHCAlIBxgNGA1IB1ADGA1QAxsK2ggYDRsK2ggbCqICVgMICRkNVgMZDfIICAmZAgIICAkCCBkNGQ0CCJgCGQ2YAjkI8ggZDTkI8gg5CFIDmwIvBBoNmwIaDQMILwRRAxYILwQWCBoNGg0WCFIDGg1SAzkIAwgaDTkIAwg5CJgCQgM9CBsNQgMbDTwIPQg5A1IHPQhSBxsNGw1SBxgDGw0YA1QHPAgbDVQHPAhUB0EDOQM9CBwNOQMcDSwIPQhCAxwKPQgcChwNHA0cCr4BHA2+Ac8HLAgcDc8HLAjPB4wBIQFzBh0NIQEdDTwGcwa0AgUFcwYFBR0NHQ0FBUkDHQ1JA3QGPAYdDXQGPAZ0BscBsAJdBx4NsAIeDT4IXQevAl8HXQdfBx4NHg1fB0oDHg1KA+UIPggeDeUIPgjlCEsDsQI4CB8NsQIfDQkJOAiwAj4IOAg+CB8NHw0+CEsDHw1LA+8JCQkfDe8JCQnvCUwDsgIFCSANsgIgDR0KBQmxAgkJBQkJCSANIA0JCUwDIA1MAwwEHQogDQwEHQoMBE4DswLtCSENswIhDTAE7QmyAh0K7QkdCiENIQ0dCk4DIQ1OA68FMAQhDa8FMASvBU8DUQMvBCINUQMiDRcILwSbAuUJLwTlCSINIg3lCZoCIg2aAh4KFwgiDR4KFwgeClUDtAIKBCMNtAIjDQUFCgSzAjAECgQwBCMNIw0wBE8DIw1PAw4IBQUjDQ4IBQUOCEkDnAIGBSQNnAIkDecJBgVUAx4EBgUeBCQNJA0eBFUDJA1VAx4K5wkkDR4K5wkeCpoCVAMGBSUNVAMlDQEKBgWcAtEEBgXRBCUNJQ3RBJ0CJQ2dAscFAQolDccFAQrHBVMDUwPHBSYNUwMmDR8KxwWdAqQFxwWkBSYNJg2kBZUCJg2VAsgFHwomDcgFHwrIBUMDngKgBicNngInDaMFoAY/A5MGoAaTBicNJw2TBkMDJw1DA8gFowUnDcgFowXIBZUCnwJgBygNnwIoDWoGYAdAA5EGYAeRBigNKA2RBj8DKA0/A6AGagYoDaAGagagBp4ClwJhBykNlwIpDS0HYQdEA1MHYQdTBykNKQ1TB0ADKQ1AA2AHLQcpDWAHLQdgB58CAgPJBSoNAgMqDbsFyQUmA8IFyQXCBSoNKg3CBSsDKg0rAzEEuwUqDTEEuwUxBAgDwgIKCSsNwgIrDegICgm5Ag0ICgkNCCsNKw0NCLgCKw24AjUI6AgrDTUI6Ag1CMEC8AIyBCwN8AIsDR8EMgQXA5UGMgSVBiwNLA2VBhwDLA0cAwAJHwQsDQAJHwQACfYCUwMfCi0NUwMtDR0EHwpDA5IGHwqSBi0NLQ2SBhcDLQ0XAzIEHQQtDTIEHQQyBPACDgMLCS4NDgMuDfoICwkwA1wHCwlcBy4NLg1cBzUDLg01A2IH+gguDWIH+ghiBxQDlgKhBi8NlgIvDWgGoQZBAyoIoQYqCC8NLw0qCEQDLw1EA2EHaAYvDWEHaAZhB5cCwwIgCjANwwIwDfUJIAq6AuYIIArmCDANMA3mCLkCMA25AgoJ9QkwDQoJ9QkKCcIC/AJWBzEN/AIxDUUHVgchAzAIVgcwCDENMQ0wCCYDMQ0mA8kFRQcxDckFRQfJBQIDCAMxBDINCAMyDSQEMQQrAxcKMQQXCjINMg0XCjADMg0wAwsJJAQyDQsJJAQLCQ4DawOQCTMNawMzDa0EkAlkA3kFkAl5BTMNMw15BfgBMw34AQwJrQQzDQwJrQQMCe8B7wEMCTQN7wE0DbMIDAn4Ab0JDAm9CTQNNA29CQUCNA0FAqIGswg0DaIGswiiBvwB/AGiBjUN/AE1DUYGogYFAgcHogYHBzUNNQ0HBxICNQ0SAjMERgY1DTMERgYzBAkCCQIzBDYNCQI2DeIDMwQSArkEMwS5BDYNNg25BB8CNg0fAj8I4gM2DT8I4gM/CBYCFgI/CDcNFgI3DeQHPwgfAsAIPwjACDcNNw3ACCwCNw0sAsoF5Ac3DcoF5AfKBSMChgI0BDgNhgI4DV0GNAQxAoUFNASFBTgNOA2FBSMCOA0jAsoFXQY4DcoFXQbKBSwCMQI0BDkNMQI5DQIENASGAtAENATQBDkNOQ3QBDoCOQ06AgcFAgQ5DQcFAgQHBYoCigIHBToNigI6DcYIBwU6AtUEBwXVBDoNOg3VBEcCOg1HAg0Jxgg6DQ0JxggNCT8CPwINCTsNPwI7Dd4IDQlHAuIIDQniCDsNOw3iCLUCOw21AjUE3gg7DTUE3gg1BKMCowI1BDwNowI8DQcENQS1Aq0FNQStBTwNPA2tBbYCPA22AgcJBwQ8DQcJBwQHCakCaQIOCT0NaQI9DdYIDglCAzwIDgk8CD0NPQ08CEEDPQ1BA6EG1gg9DaEG1gihBpYCQgMOCT4NQgM+DRwKDglpAtAIDgnQCD4NPg3QCMwAPg3MANgIHAo+DdgIHArYCL4BrwJeBz8NrwI/DV8HXgdNA3UGXgd1Bj8NPw11Br4CPw2+AqMGXwc/DaMGXwejBkoDSgOjBkANSgNADQwIowa+AnYGowZ2BkANQA12BsACQA3AAjYIDAhADTYIDAg2CLgCxAI2BEENxAJBDREENgS7AvAJNgTwCUENQQ3wCboCQQ26AiAKEQRBDSAKEQQgCsMCxQLfBEINxQJCDeIE3wS8Ag0E3wQNBEINQg0NBLsCQg27AjYE4gRCDTYE4gQ2BMQCwQIECUMNwQJDDekIBAnOAnoGBAl6BkMNQw16BtYCQw3WAkAI6QhDDUAI6QhACMgCyAJACEQNyAJEDREIQAjWAnsGQAh7BkQNRA17Bt4CRA3eAkEIEQhEDUEIEQhBCNAC0AJBCEUN0AJFDRMIQQjeAnwGQQh8BkUNRQ18BuUCRQ3lAkIIEwhFDUIIEwhCCNgCMgMPCUYNMgNGDQMJDwk2A8sFDwnLBUYNRg3LBTgDRg04AywEAwlGDSwEAwksBDQDBQB/A0cNBQBHDYMDNAAmCEcNNABHDX8DFgODA0cNFgNHDSYIHADNBUgNHABIDRoJVwOkBkgNVwNIDc0FNwOdBkgNNwNIDaQGOAPMBUgNOANIDZ0GGwAaCUgNGwBIDcwFFANiB0kNFANJDWMHYgc1AwgFYgcIBUkNSQ0IBVgDSQ1YA5AGYwdJDZAGYweQBlkDVwMJBUoNVwNKDaQGCQVYAwgFCQUIBUoNSg0IBTUDSg01AwMFpAZKDQMFpAYDBTcDDgAYBUsNDgBLDQ4FDwBlB0sNDwBLDRgFSAMOBUsNSANLDWUHEABwB0wNEABMDdAFcAcmAKsIcAerCEwNTA2rCFgDTA1YAwkF0AVMDQkF0AUJBVcDHABOCE0NHABNDc0FEADQBU0NEABNDU4IVwPNBU0NVwNNDdAFLwDVBU4NLwBODX8J1QU7AEYI1QVGCE4NTg1GCFoDTg1aA2QHfwlODWQHfwlkB1kDWgOlBk8NWgNPDWQHpQYTA44GpQaOBk8NTw2OBhQDTw0UA2MHZAdPDWMHZAdjB1kDEwOlBlANEwNQDfsEpQZaAyEKpQYhClANUA0hChUDUA0VA/wE+wRQDfwE+wT8BBEDOwASBVENOwBRDUYIEgVDAEcIEgVHCFENUQ1HCBUDUQ0VAyEKRghRDSEKRgghCloDAgAKBVINAgBSDYED5wL/CVIN5wJSDQoFQQCBA1INQQBSDf8JXAIjClMNXAJTDfYDcAOICVMNcANTDSMKagO3CVMNagNTDYgJXQLDBFMNXQJTDbcJYQL2A1MNYQJTDcMEGgDZBVQNGgBUDcYFPAB3A1QNPABUDdkFRwPGBVQNRwNUDXcDMQNDCFUNMQNVDTQIQwhGAzsIQwg7CFUNVQ07CEgDVQ1IAxAJNAhVDRAJNAgQCTIDPgPOBVYNPgNWDTcIzgVFAwQFzgUEBVYNVg0EBUYDVg1GA0MINwhWDUMINwhDCDEDBgB+A1cNBgBXDQwFOACuCFcNOABXDX4DwgEMBVcNwgFXDa4ISAK2CVgNSAJYDY4FtgliA5oJtgmaCVgNWA2aCecBWA3nARwHjgVYDRwHjgUcB2ACpQD6BVkNpQBZDbUJ+gXBAMYG+gXGBlkNWQ3GBusBWQ3rAZ4JtQlZDZ4JtQmeCV4D7gGzCVoN7gFaDQEH6QGmCVoN6QFaDbMJ4wHaB1oN4wFaDaYJ+wGwBFoN+wFaDdoH+gEBB1oN+gFaDbAEEQCrBlsNEQBbDRkJ6gIcBFsN6gJbDasGAwAZCVsNAwBbDRwERABSCFwNRABcDbIJUQCyBlwNUQBcDVIIUgAgCVwNUgBcDbIG3AGtCVwN3AFcDSAJ4QGyCVwN4QFcDa0JvQBwCF0NvQBdDbEJwgA6CV0NwgBdDXAIvgCvCV0NvgBdDToJ2wGuCV0N2wFdDa8J4AGxCV0N4AFdDa4JagLaCV4NagJeDdwJ2gnNAD8J2gk/CV4NXg0/CdIAXg3SACMH3AleDSMH3AkjB20CZwB9BV8NZwBfDSYFfQUOAuAHfQXgB18NXw3gBxsCXw0bAucDJgVfDecDJgXnA3UA";
var MIDRIFF_MORPHS_B64 = {
  petite: "2//X/2wAAwC7/zAAJQDX/2wAIwAEADwAzP5n/10AjP5d/5X//f+7/zAA0//5/1QA3f8EADwAdwFj//b/6v9B/+n+FAFX/3H/LQD5/1QA/v9J/zz/qgBy/yP/1wB7/+z+dABI/7n+CADq/zYANAFn/10ASABL/yb/AQBJ/yz/dAFd/5X/Af9k/03+//5x/3P++P/q/zYA//9J/yz//f9K/1b/xwBa/3n+qgBT/5T+/wBk/03+AQFx/3P+UQDW/1ABnADN/yQBAgBJ/zz/yf9U/1j//f9L/2L/AABJ/yX/ZP/N/yQBFgBB/+n+OQDb/1QB0QCs/+oA/QCB/64AVv9T/5T+Of9a/3n+qQBS/1X/L/+s/+oAA/+B/64AuP9L/yb/FgDk/zMBAwBK/1b/r//W/1ABx//b/1QBev5i/8P/3f/H/9YAVv9y/yP/Kf97/+z+AACf/xQA6v/k/zMBNwBU/1j/V/9S/1X/AwBL/2L/2v/J/4wAhgFi/8P/jP9I/7n+IwDH/9YAJgDJ/4wAif5j//b/7P5X/3H/1v89AKf/3P8mAMT/5P8vAML/6P82AMD/5/80ALX/9v8pAIj/+v8ZAFH/AAAWAEH/z/8/ANH/0/9OANP/0/9GAMf/1f8qAMj/HAD+/4b/tP8YANb/8v8PAKr/1P8YAOT/2f8lAOH/3P8rAM//5f8oAKv/9/8bAGr/+v8QAD7/AAAQADz/uf8QAM3/ov8cANP/mf8fAOL/yv8NANj/LwDr/5n/of/y//b/+//t/8n/1P8OABIA1/8cAAEA2f8cANv/6P8YAKb/+v8PAGb//P8JAFH/AAAMAF7/mv/y//j/c//3//X/cf/5//3/wf/7/wkAVADZ/9n/pv/b/xIAEADW//H/1/8JADoA3f8WABkA2v8XAPD/5/8UALr/+v8PAHn//f8LAGb/AAAMAG7/kP/p/zsAbv/m/y4AdP/k/yMAu//0/0MAdQDa/wwAyf/U/yoAIwDR/w4A1v8KAFkA4P8UACwA4/8VAAAA7/8UAM7//P8VAJL//v8XAHr/AAAZAH//sf/s/3gAp//n/2UAqP/i/0oAxf/4/3UAwgDY//X/dgDW/y0AlgDO//T/JgAdANj+zf8JAFEA4P8SACYA7/8VAAEA9v8XAOD/+/8aALr/+v8fAKP/AAAiAKL/9P8dANn+IADY/30AUgDU/2QA0f/4/1EA9wDJ/8P/wgCx/wsA4QC1/87/AgAcAN/+3v8EABEA7/8SAAMA+v8YAP//+v8YAP//9v8XAP7/8/8YAPv/AAAaAPz/OQDH/0gAhQCw/zcA4P/0/yoAIgD2/2//AAAhAND+AAAXAJ//AAAkACv/WgA2ALX/MwAWAKH//ADz/7H/8v8hACv/+f8bAIn//v8cAC3/WgAsAKD/UQAKAJ7/rADc/9P/IgAOAD7/OQAZAH7/TAABAHz/ZgDt/4b/eQDZ/6f/AgAoAHP/7P8qAHb/UAACAFD/jQDy/3z/UAD0/4//AAAnAIL/cwBHALH/DwAqAIP/YQAVAN7+uwAAADj/IQD6/4T/VwA8AJj/RQDp/4L/cADT/8L/ogDY/wgA9ADl//b/6//i/3MAAAAmAND+8P8iAMz+6v8hAKD+7P8jAHX+AAAeAHj+AAAlAMH+3/8gALr+3/8gAJz+5v8XAIb+AAAIAID+AAAeAKH+3f8eAKP+3v8iAIn+5P8eAHv+AAAVAGr+AAAiAHj+KwAbALz+BQAeAMj+DwHv/27/XwAMALL+uQD5//7+GAHd/7z/HAHB/6P/7gCw/+7/FQG0/7v/SQDH/x8AnAC0/w0AKgAKAJf+AwAXAKH+AQHp/z3/WgD//4f+rQDy/87+GAHV/4v/AwDp/2kA9P/s/4kAkADf/xcATADZ/xAAFgDe/zgAyf/5/3gA+/8aAPf/+f8bAOj/9/8bAN//AAAZAOP/0v8KAC4A5/8SABMA8f8YAOz+9/8WAAQAzQDl/x0AAAAbAOX+GgAeAPj+/P8bAPH+UwAWABz/qgD8/3H/3QDr/+P/3P/u/44AwADh/yz///8WAHP+HQACAGj+nwDX//z/SgDK/wcAFAHV/9T/8ADa//H/+wDI/7b/2wDM/4L/dwDt/7L+OwD3/2j+/f/d/0EABgDW/x4A9f/c/wgA3P/2//X/6P8LAOf/8f8WAOj/8v8WAPT/7/8RAAEA7f8NAAgAAAAKAA0AwP8HAOb/zv8SAN3/3v8TAOb/5f8NAPv/6f8JAA0A7/8GABQAAAAIABAAvv8VABMAy/8UABQA3P8OABwA5/8JACQA6v8JACkA8P8PACIAAAAUABwA5P/g/w0Axf/0//v/DwAPAF4AJwDq/9sAFgDs/9cAFQDx/80ABgD5/8EA7P8BAL4A6/8MAKUAAAARAIUA9P8OAHAAagDq/60ASQDq/80ATQCx/0IBJgCy/z4BDgC8/yoB6//P/xAByf/l//IA3f/t/88AAADz/74ArwCw/+EAbgCE/5MBNACC/4cBBgCQ/2gB1v+s/zwBu/+5/wwB1/+1/+8AAACw/8wAhQCw/yQB5wB1//sAcACG/7ABMQCE/58B/v+M/3cB0P+X/0ABu/+b/xAB1P+J//MAAAB6/74AtwCA/2cBCQFn/xUBZgCu/5cBJwCh/4kB/f+P/2ABz/+M/yUBt/+S//wA0P+D/9QAAABg/4MAzAB//4wBDgF0//kAHQDQ/1MB+/+z/xkB2f+q/9kAwv+s/8MA2/+g/54AAAB5/z8AyACf/28BAwGC/78A4P/N/4cA2v/g/3sA7P/Y/2EAAACw/wwA7//y/y4AAADA/wkAMgAiAFIALwAUAEkABAAxACkAKwAnACgA6P85ABoAw/9AAMX/TwAaAHYAeAD//4oA6v89ABAAGgAjACgAzP9oAAcAtP+CAMX/pAD7/3YAvQDL/6UAMABYAPP/YgArACAA/P96AOD/1P+PAKr/AAGV/2IA8wB8/6IAlAAJANP/3QDO/wcAUAAoALT/CAA6AHD/SAE+/1UAHQFS/6oA3ACT/7n/QAFk/+7/awCn/5v/DAC8/1T/cQEv/zEANAFO/5QA+ABW/5r/bQE9/8//ewBn/3r/DwB3/0D/fwFP/wcAOgFi/24AAwFU/4P/dwFN/7D/hgBe/2X/GQBj/zX/DAFY/3f/dQFb/5v/AABbAPH+vf9LAED/2/9QAMj+u/9WAJL+p/9OAND+nv9RAJL+AAANAAX/p/+AAGD/3/8kANz+jv9RALz+aP94AA7/Tv9qANn+AAB6/+v+rf99AGr/7P+6/97+hv8DAMf+Uf9hADP/N/89APT+AABI/+r+rP8vADD/6v9r/+T+d/+e/8j+Vv8GAP3+Tf/W/9D+AABE//n+nv+9/xn/4/9P/+7+YP9y/7/+UP+v/+7+S/+T/7/+AABH/w3/of96/wz/4f9P//z+R/91/6f+U/+C/+f+R/99/6/+sf9h/wD/D/9u/2X+Yv9o/9T+P/9s/5P+6P9WAOT+9v8SAPf+AACJ/+v+AwBR/+z+AwBF//n+AgBG/w3/FgARAKj+7f8eAGH+8P80AJH+5v88AJ3+AABCAJ/+RQAFACL/8P8tAGj+AgBI/yv/AACs/yYA4/9R/yj/9v9M/1T/V/9z//7+7v8ZAEoAAAAeADYA6f8IAHQA6/8GAG8A+P8HAGsAvP8RABgA+/8HAGUA8f8OAF8A5v8BABMAnQALABsAbAABAB8AVAD2/5j/dQD9/+//mwAJABUAMADz/wsAe/9S/8P+zf9O//P+LQBX/y7/lQBa/1z/IQBXAN//HgBHAJz/IwAjAIn//P85AIf//P8aAFr/BAAaAFr/AAAPAJ7/XgA8AKT/6v9CAI3/+/8sAJT/BAA5AIf/BQAsAJT/DAAgAIf/6v84ALf//f8AAH//FgA4ALf/FgBCAI3/CAARAIr/AwAAAH//7P85AL3/5P87ANP/KgA9AKf/JAAmAMT/HAAvAML/GAA2AMD/GQA0ALX/CgApAIj/BgAZAFH/MQA/ANH/LQBOANP/LQBGAMf/KwAqAMj/5P/+/4b/TAAYANb/DgAPAKr/LAAYAOT/JwAlAOH/JAArAM//GwAoAKv/CQAbAGr/BgAQAD7/RwAQAM3/XgAcANP/ZwAfAOL/NgANANj/0f/r/5n/XwDy//b/BQDt/8n/LAAOABIAKQAcAAEAJwAcANv/GAAYAKb/BgAPAGb/BAAJAFH/ZgDy//j/jQD3//X/jwD5//3/PwD7/wkArP/Z/9n/WgDb/xIA8P/W//H/KQAJADoAIwAWABkAJgAXAPD/GQAUALr/BgAPAHn/AwALAGb/cADp/zsAkgDm/y4AjADk/yMARQD0/0MAi//a/wwANwDU/yoA3f/R/w4AKgAKAFkAIAAUACwAHQAVAAAAEQAUAM7/BAAVAJL/AgAXAHr/TwDs/3gAWQDn/2UAWADi/0oAOwD4/3UAPv/Y//X/iv/W/y0Aav/O//T/2v8dANj+MwAJAFEAIAASACYAEQAVAAEACgAXAOD/BQAaALr/BgAfAKP/DAAdANn+4P/Y/30Arv/U/2QALwD4/1EACf/J/8P/Pv+x/wsAH/+1/87//v8cAN/+IgAEABEAEQASAAMABgAYAP//BgAYAP//CgAXAP7/DQAYAPv/x//H/0gAe/+w/zcAIAD0/yoA3v/2/2//pv82ALX/zf8WAKH/BP/z/7H/DgAhACv/BwAbAIn/AgAcAC3/pv8sAKD/r/8KAJ7/VP/c/9P/3v8OAD7/x/8ZAH7/tP8BAHz/mv/t/4b/h//Z/6f//v8oAHP/FAAqAHb/sP8CAFD/c//y/3z/sP/0/4//jf9HALH/8f8qAIP/n/8VAN7+Rf8AADj/3//6/4T/qf88AJj/u//p/4L/kP/T/8L/Xv/Y/wgADP/l//b/FQDi/3MAEAAiAMz+FgAhAKD+FAAjAHX+IQAgALr+IQAgAJz+GgAXAIb+IwAeAKP+IgAiAIn+HAAeAHv+1f8bALz++/8eAMj+8f7v/27/of8MALL+R//5//7+6P7d/7z/5P7B/6P/Ev+w/+7/6/60/7v/t//H/x8AZP+0/w0A1v8KAJf+/f8XAKH+//7p/z3/pv///4f+U//y/87+6P7V/4v//f/p/2kADADs/4kAcP/f/xcAtP/Z/xAA6v/e/zgANwD5/3gABQAaAPf/BwAbAOj/CQAbAN//LgAKAC4AGQASABMADwAYAOz+CQAWAAQAM//l/x0A5v8eAPj+BAAbAPH+rf8WABz/Vv/8/3H/I//r/+P/JADu/44AQP/h/yz/AQAWAHP+4/8CAGj+Yf/X//z/tv/K/wcA7P7V/9T/EP/a//H/Bf/I/7b/Jf/M/4L/if/t/7L+xf/3/2j+AwDd/0EA+v/W/x4ACwDc/wgAJAD2//X/GAALAOf/DwAWAOj/DgAWAPT/EQARAAEAEwANAAgAQAAHAOb/MgASAN3/IgATAOb/GwANAPv/FwAJAA0AEQAGABQAQgAVABMANQAUABQAJAAOABwAGQAJACQAFgAJACkAEAAPACIAHADg/w0AOwD0//v/8f8PAF4A2f/q/9sA6v/s/9cA6//x/80A+v/5/8EAFAABAL4AFQAMAKUADAAOAHAAlv/q/60At//q/80As/+x/0IB2v+y/z4B8v+8/yoBFQDP/xABNwDl//IAIwDt/88AUf+w/+EAkv+E/5MBzP+C/4cB+v+Q/2gBKgCs/zwBRQC5/wwBKQC1/+8Ae/+w/yQBGf91//sAkP+G/7ABz/+E/58BAgCM/3cBMACX/0ABRQCb/xABLACJ//MASf+A/2cB9/5n/xUBmv+u/5cB2f+h/4kBAwCP/2ABMQCM/yUBSQCS//wAMACD/9QANP9//4wB8v50//kA4//Q/1MBBQCz/xkBJwCq/9kAPgCs/8MAJQCg/54AOP+f/28B/f6C/78AIADN/4cAJgDg/3sAFADY/2EAEQDy/y4Azv8iAFIA0f8UAEkA/P8xACkA1f8nACgAGAA5ABoAPQBAAMX/sf8aAHYAiP///4oAFgA9ABAA5v8jACgANABoAAcATACCAMX/XP/7/3YAQ//L/6UA0P9YAPP/nv8rACAABAB6AOD/LACPAKr/AP+V/2IADf98/6IAbP8JANP/I//O/wcAsP8oALT/+P86AHD/uP4+/1UA4/5S/6oAJP+T/7n/wP5k/+7/lf+n/5v/9P+8/1T/j/4v/zEAzP5O/5QACP9W/5r/k/49/8//hf9n/3r/8f93/0D/gf5P/wcAxv5i/24A/f5U/4P/if5N/7D/ev9e/2X/5/9j/zX/9P5Y/3f/i/5b/5v/QwBLAED/JQBQAMj+RQBWAJL+WQBOAND+YgBRAJL+WQCAAGD/IQAkANz+cgBRALz+mAB4AA7/sgBqANn+UwB9AGr/FAC6/97+egADAMf+rwBhADP/yQA9APT+VAAvADD/FgBr/+T+iQCe/8j+qgAGAP3+swDW/9D+YgC9/xn/HQBP/+7+oABy/7/+sACv/+7+tQCT/7/+XwB6/wz/HwBP//z+uQB1/6f+rQCC/+f+uQB9/6/+TwBh/wD/8QBu/2X+ngBo/9T+wQBs/5P+GABWAOT+CgASAPf+AACJ/+v+/f9R/+z+/f9F//n+/v9G/w3/6v8RAKj+EwAeAGH+EAA0AJH+GgA8AJ3+u/8FACL/EAAtAGj+/v9I/yv/HQBR/yj/CgBM/1T/qQBz//7+EgAZAEoAFwAIAHQAFQAGAG8ACAAHAGsARAARABgABQAHAGUADwAOAF8AGgABABMAY/8LABsAlP8BAB8ArP/2/5j/i//9/+//Zf8JABUA0P/z/wsAhQBS/8P+MwBO//P+0/9X/y7/a/9a/1z/8P8JAIf/9P8gAIf/FAA5AL3/+/8JAHr/EAAJAIf/6f8zAMD/6v9WAL//BQAJAHr/1P8aAJX/HAA7ANP/FwAzAMD/LAAaAJX/5v9mANj/5f8uAMj/oP85AKj/3f8jAIn/GwAuAMj/FgBWAL//YAA5AKj/3/9XAN//+P8RAIr/ov88AKT/GgBmANj/AAAXAEL/4v9HAJz/3//U/3QAJgDx/2IABf9o/1P+AwBL/17/EwBN/2L/1P/j/0sB9//W/wgB1P8DAEcASwFa/4H/KgDo/2AA/v+o/x8AfP5g/6z/7QB3/7D+IwDO/3kAAgBJ/zb/i/5d/5X/AQGB/7AA3v9EAJ7/AAAXAEP/4f8qAMP/1P9MAND/2P8fAND/vf82AND/3/8rAMD//P8LAFX/xv8CAO7/2v8jANX/hf/g/x0A+v8OAG7/2f/X/wIAsv/V/x8AAAARAHb/3P8RAEQApv/l/1gALgDj/2wA0v8KAFoA6P8UABIAbwDA/1AA+v8XAAMA+/8ZAP//rADY//X/kgDX/73/RgAnAK3/XwA3ALD/jQALAAL/WwAYAPz+ogDm/6f/4ADn/w8AbABCALb/z//r/3sA0P/y/4YA3P8gAKz+2/8fAK7+AAAeAGv+YgARAMb+CAHh/9r/gAD4/6D+GgHK/5v/GwG5/6z/4v8SABwAxwDk/+L/GAHA/6b/6QDH/5//UAD3/3b+9/8YAPT/7f8TAOX/2/8NANz/4v8RAPD/AgD8/6IAFQDu/9MA9/8JAGMAnQCu/wUBoACU/0kBzQCQ/+8AAABo/6QA5/9t/6EA1P+N/7sAyv+r/7sA0P/G/54A3P/W/4AAXwAeACUAFAAlACkACgFh/6cAXQFH/9//FABq/zn/ugC6/8AAqf9UAIn+1v9FAHr+of9cAKr+ev8cABb/pf/1/yD/Sv+D/7f+AwBI//L+WP9w/7T+Q/91/6L+8P8JAEEA6f8IACgAsf+EAJP/TgD8/1//2P95/yP/2f8mAMb/zv8BAGoAIQBdANX/GgA3AL3/HgAxAMf/9f8HAJf/BQALAET/KQAXAA0A3P/0/4r/lADs/w8AKwALACcADgASAJf/FgAUAMX/TgDb/zoADgDQ/xoAAgALAGv/RgDx/3kAVQDo/3AA0v/j/2wAkv/b/w8AKgAPADsAkf/A/1AABgAXAAMADwAUAAoABQAZAP//d//T/+f/3v/5/3b/BAAhAIH/DwAkAIX/qP/3/37/mf9FAKX/s//8/2f/T//i/x8ANwDu/4kAHwAdAI/+JQAgAJT+EgAZAHD+eP8CAM7+ov8GAJz+wf8FAIr+6v8RAJ/+FQDY/zMAMgAJAEEA2f8BAH3+wgDe/9D/HwABAO3/CQAYAPT/MgD7/+n/HgARAPD/2f8RAPv/FAALACYA+/8DAJIABAAHAGgACAD8/8AAIADR/wwBagDP//sA9/+h/04BAQDF/x0BPQC1/yIBLgCh/0IBQACb/yUBFwB//9IAMgCO/zcBQgCP/w0BLACX/wQBNwCr/8sAIwC+/60AJADW/4AAGwACADsA//8aALD/dv8EAAgAUQBlAMr/wP+TALz/Ov9dAO/+Jv+j/6QA6/6U//v/9P+R/0r/dgB8ADP/ygBRABT/VgCIAGz/rQA4ABz//f9I//L+YABe/9b+HgBN//L+vQB1/6L+AABH//j+JwARAPv/MP/z/wUAEwAMAD4AKwC//zP/QgBGAIT/MwAEABAAOAABAGYAIwDq/wEABQDl/+wA8//v/y0AtwC0/0oB3f9R/1T/hv9M/7/+CQDW/wgBGf+W/80AAgBK/0n/uP9D/9D+AADT/zcAp/5j/ycAcgBj/z//AgBJ/zP/hAFg/6z/AADT/zcA/v9J/zb/2P9NANj/5/8zAMH/uP80ANP/3/8qAM//7v8iAIz//f8LAFj/5v8fAKb/GwDs/7D/QADh/7b//P8JAF3/pv/t/0AAe//n/zQAGADR/wIAnP/q/1wA4f8WABYA3/8UACwA8/8WAPH/+v8bAPD/+P8YAP//+/8ZAP7/+v8YAP7/PADp/4n/RAAUAKT/8/8oAH3/LAAOAGL/bwBCALH/tQAAAFj/JwAGAJP/3QDn/woANwAIAEb/GwAWABj/4f8dAI/+2/8gAJT+uwD9/xr/yACx/wAABwGx/9T/1P/m/1wA9P8VAAIA5f/o/4YAzP/4/2cA2v/s/2MAngDo/+/+mADt/77+9wDC/+n/0QDW/13/8//f/1oA2P/4/zwA9/8YAPr/8v8XAO3/5/8VAOH/5/8LAAUACgD//5sAEAD1/8YANgCx/0MBTwCC/5IBXwCW/28BcgB//6gB1AB6/zUBxQB6/38B/ABp/wwBAABm/2AA7v+I/2IA5f+8/4AA4f/j/3cA5f8CADsAJgAcAAoA1P88APj/zP9SABYAtwDh/5EA1ADN/2wAhAATAEwAugDu/+f/cQAbAMb/OwCz/3r/vQDL/8b/cwB9/4v/YAFW/zsAigFM/9b/SQFZ/4f//P9S/xH/7wB2/8kA3P8vALb+nv9PAKr+gf9pAO7+AAB9/+v+AABV/+f+sv+C/9X+Sf+j/9T+5v9X/+n+UP+U/+z+AwBF/wL/g/9k/+v+AQBb/+v+7f8MAD4A7P8LACYAzv8CAD8AaQCy/zkBkwCD/4YBvv9X//n+zwBZ/2r//v9J/zP/7//A//MAHQBQAMH/HwArAMP/EgAwAKL/XwAbAOH/LgAVAMH/PgANANH/UwAWAM7/GwAwALD/WQADAOj/VwD+/97/KQAdAPD/AwANAGn/JgAYAA4ARAD2/yYABQASAIT/WgDl/1gA0//a/x8AGAAUABIABQAZAP7/CAAYAP//DQAZAO/+AAAiAFT/8v8VADX/y/81AI3/h//s/3//kf9CALH/jf/i/5X/MQDr/3sAHAAaAIL+FAAiAH7+Sv/2/+T+zf/V/xIAHgASABwABAAaAAr/SP/f/xsAJgDs/2MANAD4/2cAF//H/5///v8UAIX+iQDt/yP/nwDa/4j/KAD4/zwACQAYAPr/EwATAOX/JQANANz/GQALAAUA4/8KAAwAHQAKAAwADgAJAI8ANQAKABcAGQAGALUAJQD1/94AFQDZ//0AIgC7/ysBKgDb/wIBPAC4//4ARQCo/xABPQCU/wUBGQBt/6EARwCT/woBQQCP/+8ARgCa/+QANgCr/7sAMADG/54AHwDj/3cAmP8OAIQAzP8fAFAAAAB9/+v+EAAXAOv+GQDx/93+0v8zAJX/uf9DAAMAnv89AOP/6v9qAOv/nf/l/6f/rf47/2QAgv4x//3/hP49/xoAu/5Q/5X/Pv9Z/3X/+P5X/3z/RQA6AMf+iv8RAHoAvwALAOT+tgCD/7f+qABw/7T+/f9F/wL/fQBk/+v+AQBJ/y3/EQAWAC8APv/e/9D/MgACAD8AQgBX//n+YABP/9r+IQDU/3QAAQCz/yoA//+z/yoAEAFY/3T/pABy/xn/AABI/xr/6QCX/90AXP9y/xn/I/9V/2T/Of96/w3/Sv9W/4j+eABP/0H/tf5a/4H/LAADAEcAxwB6/w3/5ABe/2H+FgFx/4oA3f/O/3kA4f8rAMP/3/9dANX/5v83AL3/+v8UAE//z/8cAMz/4v8xAMf/gv/2//7/+f8UAGT/zv/v/+P/oP/l/wQAAAALAGj/3P8RACsAbP/m/ygA2P8JAEwAhP/l/0sA6P8VAOn/+f8YAMz/6f8VAAIA+P8aAPf/6wC9/8P/9/8bAOL/8/8XAPz/SAArAKr/bwD7/2D/7gDx/8//4wD5/3b/AAHs/93/UQANADf/x//5/30A9v8lAND+AAAnAMv+8f8NAIL+5P8aAIL+QgAVALD+CAHy/4//FwAdAMT+CQHT/8X/KwAVAKz+DgHE/67/+f8ZAOz/AwHN/4L/IAHB/8D/DgAMAG/+VADy/4P+8/8UAP//8f8UAPv/6/8HABMA6/8SAPP/9f8dADwABQADAJIA+P/8/8AA7f8UAFYALgCV/2gBGgC1/zUBHQCG/3kBNQB+/5kBTQCF/6sBbACY/6oB8QB0/1YBzgCN/4cBDwFr/w4BAACW/yEA9/+//ywA7f/r/0IA+P/S/xcAAQAaALD/r/9lAMr/2gCj/6QAFQGU//v/DACR/0r/CwD4/wwAEwFd/9sAxv84AHP+c/9jALb+gP9vAE//rv9eAFD/WP+7/8b+a/9//8X+Sf+F/7n+AgBJ/yr/6P9P/z//oP9h/xb/9/8SAB4A7/8WAC8A1f+//zP/vv9GAIT/y//+/0EAnQCF/6gBJv9t/3T+XwBZ/0j/AgBI/xz/BwAgAGr/GAAyAL7/JAA0AMz/CwAjAHn/ZgAfANz/DAD9/7n/AwALAFj/eAAHAOD/IQAbAMP/x//Y/+T/JwAZAOX/mv/Y//f/AgAQAG//JAARAEQALgAKAFoADQAWAPH/CAAaAPf/Ff+9/8P/DQAXAPz/iP/U/7X/m//X/83/m//m/5j/zf/x/3P/4P/1/3b/CgAaAOj+uP8rAKr/rP8bAKH/rv8VAI//pf8YAPz+c/8LAAL/IP/n/w8AoP84AJ7/CgAlAND+JAAgAJf+nv8RAMb++P7h/9r/9/7T/8X/JP/u/wb/4f7a/6D/7f7g/2v/8v7E/67/LADm/1wADAAVAAIAGf/j/zP/Yv/o/+/+L//W/13/+f8iAHn+SwD6/6j+DQAUAP//DgAXAO3/GQAVAOH/FQAHABMA6f8HABkAFwAHABkAKQDl/wEAEwAVAHgACQAJAGMAHAD//78AMgDq/+AA+//l/+wAQQDP/wEBKgCb//YALgCB/+gALACN/7sAEgCI/2IAGwC8/4AAEwDr/0IAYv8HABUA8v/5/1//x/5Y/4AAif5W/6X/eAAyAMT+mgBgAMT+Y//p/50AhgAcABb/WwD1/yD/twCj/9T+sACU/+z+/v9J/yr///9K/1T/Yf/a/4j/d//t/yP/IwA5AE7/MgABAGoA2gBt/3T+wwBj/4f+nQBU/6r+/v9I/xz/yP5m/2MAegBM/7/+BP9w/2v+F/+X/90AEQDA//MAfP5j/9j/iP9P/0H/a/9O/6X+6v5x/4oAugC//wgB/v9K/17/AQBJ/yf/9/5r/1H+4/9QAMH/6P8yAL7/7v8wAKL//P8PADv/5f8wALD/CwAHAJf/+/8LAET/r//0/wAAhP/0//T/JAD0/4r/BgDf/93/kP/s/xkA2/8XAAUA9v8UAK//iP/g/zYA3/8VACUA/f/r/3wA8/8VANf/qgDR/+//pwDd/woACQDj/1IA+/8cAKv/3QDQ/9z/pwCv/yUA9f8aAPD/1QCy/+r/+v8aAOH/+P8aAPv/IgD5/3b/MwDx/3P/IAD1/3b/IgARAJb/CAAdAPP+9P8fACr/7v8oAFT/HgAiAHn/RwArAI3/3QDe//v/RQANAH7/MgAdAAX/5/8iAMP+7P8hALj+AAALAHb++P8fAMv+cQC9/xcA3ACq//r/BQAbALj++v8bANL/8v8bAAb/nQD4/3r/TQDG/xEAKgD8/2L+JADQ/yEA7/8TAAIA7P8PAAUA6/8MAAUA9/8HABIA8v8JAI8A5/8GALUACQCh/04B///F/x0B7f+e/1QBAQCL/3QBFwCG/40BLACP/5oBQgCq/5MB8QCL/zcBBwF+/9sAAAC+/wMAiAAHAB8AowALABkAaAAOAIQANAAfAFAALgAzAJX/RwBDAAMAYgA9AOP/FgBqAOv/YwDl/6f/UwE7/2QAfgEx//3/fAE9/xoARQFQ/5X/wgBZ/3X/CAFX/3z/IAFg/8QA/f8XAHv+MQAMAOL++/8OAAD/Sf/v/+T+v//f/87+7P+N/+D+U//W//D+AQBH/w3/T/9r/7X+/v+d/+f+//9J/y3/AAAbACQAlgCr/44Bbv9c/8n+7f9N/2L/AAC6/xsAFQA4AL3/BgAVAEX/KQAfAOX/7P8OAIb/gAAKAO//LQASAPv/DgAUAIT/ewDg/x0AJwDX/wIAWgDt/0AAhQDn/zQAGQAUAK7/TgDV/x8AZADq/1wAHwAWABYABwAYAMz/IQAUACwAWf+v/yUACwAaAPD/K/+y/+r/3v8RAJb/DwArAHL/+v8rAH//pv/5/5P/S/8AAFj/r//9/5j/I//n/woAMADy/4YAOQD5/30ADwANAIL+IAAiAH/+Rf/9/xr/gP/4/6D+JP+q//r/5v7K/5v/5f65/6z/BwAZAOz/GwDo/4YA6P7A/6b/8v8MAG/+sP/3/3b+rP/y/4P+CQATAGH+FwAGAF/+DQDf/1oAEQATAAIADwAUAPv/FQASAPP/8P8JABoAEAAJABoACQASAB4ACwAdADwALwAUAEAA4f///6AA2//1/94AdgARAHoAKADS/+AAYP+U/0kBO/96/38BMv+N/4cBCQC//ywACADS/xcAt/8VADkAzv8lAD4Azf8bAFAAyv8iAGcAAAAtABQAJgBTABAAAADA//j+BQAOAAD/2P9dAMn/GwCIAMn/zv5E/4EAsP5M/yAAoP4u/0YAxf5K/6//Sf9f/4v/sf9i/0//Af9R/43/BABS/xH/AwAXAHv+CAAnAC7/z/8MAOL+TQBOAAP/WgBrAFH/sABxAPH+qAB2ACv/+/9QAAIATgCC/9X+GgBX/+n+twCF/7n+//9H/w3/sQBr/7X+//9b/+v+RgAFAAEAtf/6/6j+BwAiAHn+MAARAN//EwALAHMAkgBc/8n+c/9c/2D//f9L/17/GgBF/wf/hAFj/9j/LADj/0sB//9J/yf/DQDv/y0A6P/d/0AB+f8gAGr/3P80AMz/6/84AL3/of8bAOH/9f8jAHn/0v8VAMH/p/8DAOj/AAAOAEv/1/8XAA0Abf/5//n/1f8LACcAaf/s/xAA3v8VANf//v8VAID/v//1/18A3f8WAPr/+/8YAKP/ZQDV/0sARgDe/zYAhQDS/wwA/P8hAKH/oADD/x0AAAAaAPP/TADt/4b/OAD5/4j/EAD8/4H//P8hAIH/8f8kAIX/WAD3/37/TQD8/2f/6f/s/48A4/8hAJ/+6/8hAIf+6v8eAKL+AAAhAIz+HQHn/53/6gD0/zf/DQHt/1L//wCw/8D/9f8dAKH++f8dAML/dQDP/wEAowDD////ygDa//f/BADa/y4AAAATAAUA9f8LAAwA7v8IAA8A1//l/wEA9P8QAJAA7f8VAHgA6P8GAHIA3v+7/ysB1v/b/wIBw/+1/yIB0v+h/0IB5f+R/1wB/f+L/3EBEgCX/3gBIgC6/20BLQDX/1sBTwD4/xUAngAHABUADgD5/1//OQFY/4AAdwFW/6X/HAFw/5kA6/8mAFz+iv98ADP/VP8jANb+gf/O/8j+T/+u/8T+cv9///r+qP9r/wb/3f85AE7/zf8EABAAY/9U/6r+Pf9j/4f+QQDX/1YBAgBK/17/LQBBALj/LwAzAM3/LwBJANP/FwA3ALf/OgAtALz/BAAPADv/OwAoAMv/JgApANr/BAALAFX/KQAgAPP/OgACAO7/BgAOAG7/lADm/ygA6P/R/wIAfADl/0sAGAAVAOn/Wf/d/woAVv/R/+//BQAcAKv/FwAVAAIAof+6/0MABgAbAPD/I//Q/9z/BgAaAOH/CAAaAPv/BgAYAP7/bv/X/73/VP/Y//X/uv8nAK3/+P8dAPP+of83ALD/8P/8/4H/Xv/m/6f/I//e//v/lP9CALb/zv8dAAX/GQAiAMP+FAAhALj+FgAeAKL+CAAfAMv+vv/H/zEAOP+x/wAAAf+w/8D/+f6x/9T/BgAbANL/Of/k/+L/aP/t/77+Cf/C/+n/1v/8/2L+5P///78AjADr/wgA6P/T/0gAFAAPAAUAFQAMAAUACQAHABIAAAANABUADgAOADQAAQAPAGoAxf8BAIgApv/p/78AnQDp/50AY/+u/wUBM/+Q/+8ALP96/zUBBP9p/wwBD/90/1YB8f5r/w4BD/+L/zcB+f5+/9sA2f8JACUAsf8PAGwAqv+IAGz/EABvAI3/1f5M/6QAi/5C/77/9f/4/wwA3/8QAFAAif/y/5gAxgBdAO/+Rv+6/8AAEf92/8kA7f5d/9sA4P5g/8QA5P5w/5kAJgBFANb+HgBSANn+FQAmAFz+HABHAK7+MwBTAKz+OwCJAIn/y/8tACYAcP/P/8sAqAC7/8b+lQB//8X+jgB///r+WABr/wb/PAAVABIARwAUABYAMQARAEAA6f8GAF/+9/8TAGH+HABh/xn/3v9d/zL/of9Z/0j/zgB6/+3+OAFm/2MAnwBW/1n/Mv96/+3+IwBR/1T/g/5b//r/1//F/6sA/v9K/0n/Rv+//wgBAgCo/x8AE/93/7D+SABD/9D++wBo/1P+/f8WAET/6f83ALf/+v8VAEX/wv8NANH/rf8WAM7/FAAOAIb/9P/9/7n/qf/+/97/1/8dAPD/bP/s/w8A2v8YAA4A8v8SAJf/6v8UAMX/UADV/woA//8YAHz/bgDb/w8AbgDX/wUA/P8cAIv/XwC6/0MAvQDB/+H/2/8PAB8AWQDd/57//v8cAOX+AAAdANX+AAAiAFT/DgAVADX/eQDs/3//fwAKAED/cwDi/5X/kADa/w4AsQDi/x8A6v8bAH/+9P8gAHb+3P8gAJf+AAAkAND+iAACAM7+BQAeANX+XgAGAJz+QgDH/zEAPwAFAIr+FgARAJ/+gQDd/xgAAAAeAMP//P8aAAr/JwABAH3+8/8gAHX+HgDQ/wkAAADW/xEAGADT/0gAAAAGAA8A8f/b/xcAAAAaAFoA8f8GAG0Av//P/wEBzv/q/+AAxP+4//4Au/+o/xABwP+b/yUBzv+O/zcB5v+M/0IB/v+g/0ABDADC/zsBSQAVADkAMgAlAD4AYQD3/8n/MwAbAFAANgAiAGcAAAAtABQA2v9TABAA5f+IAMn/KABdAMn/MgFE/4EAUAFM/yAAYAEu/0YAOwFK/6//twBf/4v/TwBi/0///wBR/43/8P8XAOv+7v9CAPT+8v8xAH3+8v9aAO3+AABDAAX/u/86AMf+U/84ABz/Nv9RABT/AQBE//n+AABF/wL/mf9h/9j+//9H/wv/AQBK/1T/5f9PAMP+6f83AJr+AABWAMn+xP8VABIAz/8RAEAAuf8UABYAjQBc/2D/GADd/0ABdADU/z4B5v9F/wf/4f9Q/xD/CAArAJD/LABMAND/CwAlAJn/QwA2AND/IQArAMD/JgAjANX/5f/s/7D/wP/h/7b/BAAJAF3/JAARACsACgAUAK//eADg/zYAKAAJAEwADQAWANf/uv/e/zYAm//V/0sAe//S/wwABAAhAKH/YP/D/x0ACQAbAOL/xP/p/4n/AgAcAOX+CAAfANP+vP8UAKT/DQAoAH3/1P8OAGL/kf/7/2D/2f8GAJP/yf8IAEb/5f8WABj/r/8NADf/HQAhAJ/+FQAhAIf+vv8VALD++/8eANX+6f8dAMT+bf+t/yAA1f8VAKz+CwAdAKH+BwAdAML//f7N/4L/4P7B/8D/i//P/wEANv/a//f/6v8tAID+AAAGAKcA/P/a/y4ACwALAAwAEgAIAA4APgDb/wMAuv8FAAEADAAQAJAA9//8/6cA5f/r/9oAEwAUAFYABQBQAAIAsf+C/5IBjv9//6gBs/+F/6sBlP+Y/6oBvv+q/5MB0//X/1sBeP8HAB8AXf8LABkAuf8hACcA6P8sACQACgA2ACgAQgB5AO7/GgA2AB8A5//x/93+BP+F/4MACv+v/zUA2P5j/1wA6v5+/83/X/+e/63/vP9w/1//Ev9r/6n/f/9f/23/ef5e/7L/EgBCAPT+KgBFAHr+VwBUAIn+DgAxAH3+XwBcAKr+DgBaAO3+gABvAE//JAB6APX/lv/P//sAUgBeAFD/twDv/+T+rQDW//D+//9E//n+ZwBh/9j+xP/Q/w8Byf/r/9cAAQBH/wv/LAARABcAdP/r/wgAGABP/z//YABh/xb/FwA3AJr+GwBPAMP+KQAOAD8ANQD+/0EAbf+D/4YBY/+F/6gBav+r/44BHwBQ/xD/OgBR/yv//ABw/2v+Yf9W/1n/8P5Y/3T/3QBV/2T/5wCW/80AjP/U/z4BCQFr/1H+1v/o/2AAHP9e/2H+lQBO/6X+fQFb//r/0/9BALj/+P8rAJD/xv8tALz/AAATADv/1/8fAOX/mv8fANz/0/8SAPv/iP8HAOD/3/8bAMP//f8NAGn/vP/2/yYA2f8ZAOX/+/8SAIT/sv/b/zoA8v/Q/xoALQDa/x8AAAAgAIz/5v8MAAgA2f8JAB8A8f8UAAoAeADU/7X/iQDT/+f/ZQDm/5j/+P8cAN3+8v8aAN/++P8fANP+HwAfAOX+EgAdAN3+VAAbAKH//P8YAJf/AAAgAJf/UgAVAI//ZwBFAKX/ywDy/6v/YAA4AJ7/AAAQAH3+4P8iAH/+7P8iAH7+9P8gANX+QAAbANT+KgAdAMv+tgD2/+T+kwCt/yAA6//Y/zMACgHZ/+P/AgAUAIX+DAHO/8b/4f/7/wMAxv8OAN//1//p/wMA/P8HAGgA0f8UAEAA//8PAGoA8v8OADQAHwD//6AAOwABAIgA2P/S/+AA7v/x/8IA6/+y/9gA1v+b//YAw/+U/wUBuf+T/woBvv+P/w0B1P+X/wQB6v+s//QAigAEAAgAJwAJACUATwAPAGwA8P9vAI3/KwFM/6QAdQFC/77/IQAQAFAA+P8nAC7/s/9OAAP/pv9rAFH/Zv9gAMT+Qf8LAOT+bv+4/wT/nf+U/xP/Pv96/5z+7/9AAJ7+1/8OAD8A1P8RABcA5P9h/xn/xf+JAIn/0P8RAN//3P/9/x0Av//+//D/7f8LAHMAIv91/4X+IgBd/zL/JABH/+7+//6B/7AATv9z/87+AACi/yEABQAaAFj/AwAWAET/HwAqAMP/SAA0ANP/KAAfAND/EgAiAIz/fgD2//7/MgDv/+P/UQD0/wAAfAD0//T/GgAfAKb/YADl/wQAcADs/xkAJQAXAAUAAgAVAID/AQAYAHz/IQAVACUAQQD1/18AAwDr/3wABQAYAKP/kv/X/wUA9//j/1IAQ//B/+H/JwAJAB8AGgAMAAgADgAaAN/+CAAcAN3+BAAYAJf/gf8KAED/Hf/5/3b/Ev/x/8//AP/s/93/FgAbAH/+DAAgAHb+DAAgANX++P7y/4//j/+9/xcA+/8bALj+Y//4/3r/DQAgAHX+s//G/xEAAAAvAIL+5ADu//X/4v/Q/wkAAADW/xEA3P/Q/yEAFQDp/zcAHwD7/wMAOgAOAN//6v/u/wYAuv8RAPT/GgDo/xoADwDb/xcA/v/8/6IAGAAGAHIA6//u/9MANQAtACYAyv+x/0MBof+W/28B4/+G/3kBy/9+/5kB6f+G/40B1P+P/5oB7v+X/3gB3v+6/20B9P/C/zsBof8eACUAsf/4/xUA7P8lACkAiP8yAMT+/P/L//H+BADL//H+AgCd/+f+9v5h/6cAo/5H/9//7P9q/zn/QQDf/87+JAAvALb+YgBPAKr+fwBpAO7+QACTALz/TwCEAJP/FACN/+D+sQCu/8T+wgB6/5z+l/+y/zkBHQALACAARgARAPT/QQD+//D/wv/b/wMAGAALAEEA4P/R/wwBKAB5/yP/JwAmAMb/JAD9/x0AFgAtAID+3gB1/4X+sgBz/87+2v/x/2IA3P9H/+7+WwDE/3YBKQDF/6sAv//X/1YBjv9j/z//WQFj/ycA6v/7/zcAFgD7/zcAtgBW/4j+dQFd/5X/Sf+0/0oB+/8aAFj/0f8zAM3/0f9JANP/9f8lAJn/xf8oAMv/2v8pANr/gP8KAO//1/8gAPP/8v8UAIT/OQDY/+T//v8LAGv/5/8UAK7/ZgDY//f//v8QAG//uv/x/3kAq//o/3AADgDk/4kAOgDV/3QA1v8PADsALgDN/2QA7P8TAAwA9v8WAAAAZQDX/83/8/8ZAO/+9v8aAOj+8f8rAHL/9/8jACv/AAAoAFr/BgAqAH//NQA1AI3/WgD5/5P/UQD9/5j/yf/u/4kA7P8jAMD+AAAhALP+7v8ZAHD+3ADu/wb/HwHa/6D/EwHg/2v/MwDV/xIAzv8KAEEAAAAeAAL/uADf/xsAAwDc/3wA5wDj/zP/6//p/zcA7v8OAPb/4f8BAO3/1/8TAN//zv/7/+n/5v/o/xoAGwDr/9oACQD8/6cAy/8KABcAWgDp/78AAADU/8gAAACS/8oA6f9//9IA0v+B/+gAv/+P/+8Auv+a/+QAyf+r/8sA3f++/60A4P/I/48AGAAsACQARwAhACcA9v82ACgAvv95AO7/5v82AB8A/ACF/4MA9gCv/zUAKAFj/1wAFgF+/83/oQCe/63/RABw/1//7gBr/6n/gQBf/23/hwFe/7L/dwDy/5gA4v9SANn+2v9FANb+zf9TAKz+5P9HAK7+UP9xAPH+AgBi/+n+AQBK/+v+AABE//H+oP9e/9b+Sv+A/8z+4v9N//L+Wf90/9/+AABH//j+6P8LAEEA4/8LACAAyP8BAGYA3f/q/wEANwDr/9cAoP9P/9r+xv9R/yv/pf/E/3YB5P9DAJL/5v9NAK3/AwAXAEj//f8XAEj/FgBgAM7/HwBiAN7/l/8/AKr/vv8xAJb/7/8YAIX//P8PAJf/4f9iAN7/4f9JANr/RwAqAJ//aQA/AKr/GgBNAK3/GwAyAM3/GQAvAMT/uf8qAJ//5f8yAM3/5/8vAMT/6v9gAM7/GgAPAI3/FAA2AL7/HwBJANr/5v8PAI3/BAACAHv//P8TAID/7P82AL7/CQADAIP//P8CAHv/BAATAID/FgA6ALz/+P8uAIj/9/8DAIP/6v86ALz/EQAYAIX/BAAPAJf/DgA/AIn/HABDAJL/DgAzAKr/8v8zAKr/CAAuAIj/AwAiAHf//f8iAHf/8v8/AIn/QgAxAJb/GwAoAIf/AAASAKD/agBDAKr/3/89AJn/IQA9AJn/AQAVAIr/DwD+/3P/8f/+/3P/5f8oAIf/IgBEAJ7/KABNANj/GQAzAMH/BgAUAE//IQAqAM//MQAcAMz/BwAUAGT/kwD5//n/+v/f/93/lwDs/xAAIgAVANf/sP/V/woAIwAWAPr/8v/k/4kAxv/V/3QABAAcAIv/0v/N/2QAFAATAAwAJQAPAB8ACgAWAAAAp//d/57/tP/t/4b/yP/5/4j/4f8fAOX+7v8dAN3+EgAoAFT/DAAfACr/CQAjACv/4v8iAHn/uf8rAI3/Nf/y/6v/cP/a/w4Au/8NAH7/FwDs/48AFAAjAMD+JAAgAKz+JQAfAK7+wP8bANT+1v8dAMv+4/7n/53/Fv/0/zf/8/7t/1L/f//d/xgADgAbAAb//f/c/3wA9v7Z/+P/Xf/D////9P7O/8b/0ADz/wUAEgAOAPb/KQATAN//yP8UAPH/KQDp/wMAFwAIACgA9v///5sADwAGAG0A8P/1/8YAEgDx/8IAPADQ/w8BkADP/8sA0v+V/2gB5v+1/zUB3P96APX/EwCe/1QBFQCy/9gA//+L/3QBGwCR/1wBAwCL/3EBGgCM/0IBAgCg/0ABFgCs//QAIADI/48A2v8cAAoAn//3/8n/LAA8APj/NABSABYAWP92ACv/Sf/h/5EALP/N/2wAfP8TAEwARv/u/+f/j/8bAMb/xf+z/3r/Q//L/8b/jf99/4v/oP5W/zsAdv5M/9b/t/5Z/4f/rAAjANb+OgA4AHP+jQBjALb+fwDO/8j+/v9i/+n+//9K/+v+kgC4/wT/YwCU/xP/tgCA/8z+pwB0/9/+OAAUAPH/FgDu/wYAEQBAAJ7+EAAJAEEAHP/u//X/sv/8/1//6//Z//0AMf9Z/2r///8VAIr/lv9DAKr/HQC9/8AADgBM/1///v/P/x8B4/+9/8AAeP5a/8n/2f/g/08Bxv/F/3IBJwDg/08B9f9L/wz/H/+e/w4BAABK/0H/eP/A/2oBq/9e/zb/4QCe/w4BOgDF/3IBiADA/2oBBQFr/1L+AgBJ/zH/+/5r/1L+IP9l/2j+AQBI/x3/GQFy/44A/v9J/zH/VQBe/zb/4gB3/6j+AABK/0H/SgFa/4P/CwBL/wz/4P/6/1QAXgFf/y8Aov5f/y8AIAD6/1QAtv5a/4P/5/5y/44A3P/i/2sAJADi/2sA/P/L/yUAHv93/6j+4ABl/2j+//9I/x3/AgDP/x8B4P9JAK//+/8iAHP/4P9CAJb//f8XAEj/5P8tAMD/2f9AANP/6/82AL3/2/9YANn/6f85ALz/4/9ZAM7/8P8yAKj/u/8wAMv/+f8bAFv//P8TADz/2/8lANH/yv8gAMr/4f8vAMz/wf8wAM3/4v8yAL//uv83ANT/7f8qAJf/CQAZAI//jf8HAPH/+/8OAE3/zf8AANT//f8MAEf/1v8aAPr/uf/+/+T/2P8jAOb/l/8CANz/3v8iAMD/f/8KAOf/8f8aAIT/EQD4/6D/KgDg/8j/f//p/w0A/f8LAF//0v/h//P//f8KAGT/2f8TAB0AqP/v/yAA2f8ZAPv/ef/r/xMA3v8XAMz/Zf/t/w8A8v8RAIv/9P8TAKP/RQDU//v/lf/b/ywA/f8RAHP/4//R/xAA//8RAHL/3f8RADoArv/u/2AA3v8WABAAjf/n/1QA4v8VAOL/gv/j/0EAIADj/38A+P8WALz/iQDY/wIAOQDh/1MA/P8aAJP/WADa/xkA/v8fAIv/2f8QAEMA5P8VABYA7f8VAO3/TwDF/14A+v8aAPv/ywDH/9j/igDB/zoA9f8aAPP/sADC//v/+f8aAPL/4f8PABQA9P8WAAcA/P8ZAAEAkQDS/9b/TwDf/6f/YgDg/5r/LgDx/3r/9f8aAOP+NgDz/3r/9/8bANj+MgAeAKH/DAAeAOX+FAAFAHr/8v8mAFL/UAAmAKz/9f8oAFj/FgAZAFv/9P8nAH//9v8hAJH/KAAtAIb/VAAHAJD/AAASAJj/BgAcAIP/YwD0/27/cQBEAK//hwAMACL/FwAFAIz/PAAEAJf/YQDu/5b/iQDh/5z/2QD3/5b/fADW//H/7wDs//n/xgDi/xIAXwA4AK//awBDAK3/UgAiAI//PQAEAGX/MgATACT/zP/s/4UAx//z/4cA8f8lAMr+4/8hALT+5f8fAIz+8/8UAHz+6v8gALL+2P8fAKL+3v8gAIr+8P8RAHr+6v8gAJD+7f8gAHL++P8jANL+QgAYAML+jAAGAOb+EQHq/73/6AD3/1b/FQAeANL+9ADZ/+H/+f8eANb+hgD9/7b+5wDx/xv/aQC4/ysAHgHl/4H/uwCp/xEAQQAOAJ7+FwHP/6z/BwG4/7L/8gCs/9z/FwAYALT+9v8eALn+0f/q/20AXADZ/xEA2v/g/0gACwDV/x8A+v8aAN//+f8dAMj/+/8eAML/1/8PAC4A7P8UAA4A9/8XAPf/9P8aAAj/9/8dAAT/CQAYAA//eAAEAFP/uQDs/6//xgDg/wcAoQDf/x4AOAAeAOr++f/l/4wA1f/v/3kADQHF/5j/wwDp//n+EwHB/9X/FAAKAIP+9P8dAIX+cADy/4/+dwDE/wgA+QDY/2H/OgD7/3T+IAG//7H/zwDD//b/JADN/xQAIADS/zIADQDV/2MA4v/r/0wA7/8UAAEA5v8FAPv/9f8WAP3/+P8ZAPb/9v8TAAQA9P8UAPP/4v8TANz/6/8KAAsA0/8GAOD/6/8PAP3/6v8UAOn/9f8HAA8A8f/h/yUA5v/d/wsA9f8ZAGQAAwD7/6YABgD+/58ACgABAJYA+/8GAJEA3f8SADwA7f8PAIYALQAAAJYARACV/28BHACZ/1wB9f+u/z4Byf/H/xYBxv/S//AA7P/T/9AAUQB9/6UBGwCC/4kBuwCQ/x4B6P+W/10Bwf+n/ycBxP+j/wUB6/+V/9oA6P9x/70ASACU/6YBFACM/4kB5gBx/0oB5P+L/1UBvv+S/x0BwP+O//4A6f91/4EAEACs/1sB9QB9/08B6f+Z/yABwv+Y//AAwv+Z/9kA1P/C/6IA1//H/5oA8/+k/0UA8ACP/8gA9//P/xsAWAAbADEAEQAZAOX/VwAgACUANwAfACAAOgAOADAARgAaAG4AJgAkAEkAvP9dAPn//P8rAB0A2P9EACAA2wC2/4oAvQDp/0EADABpAK7/fwAkAPb/RQBPANf/GgFe/4MAKAF3/ysAOgDx/4X/7gCy/9r/jgDb/7n/RQE5/3YAbAE1/xAAPwCI/23/LgFb/77/rgB1/5z/XAFI/04AhwE8/+j/SQBm/1b/QgFJ/6H/vQBZ/37/RwFW/43/DQAKACkASQAGAHcA1gCW/8UABAFk/9QAHQFc/9UAHwFp/60A5/9BAOj+zf8zAIz+y/8/AG7+3/9GAJT+7f8sAO7+lv9qABr/hP9hAKn+c/9mAM3+9v9DAP/+wf9QAL3+fv9MADb/V//u/9D+P/8jAAD/AQBY/+j+u/+s/9H+dP/o/wj/Uv+X/77+S//D/9f+AQBF//H+qP9p/9f+bf+V/wD/Rf98/6z+Sf+O/9L+AQBF/wL/m/9e/9P+ef9v//P+TP92/8L+AQB0/+f+AABO//H+//9G/wD/4/9KAL3+8P9TAMf+9v8aACcA0v8PAD8A3/8NAEAA7f8JAEEA7/8JAEEA7P8RADcA2//7/zz/q/9pAI///P8fAHH/3f9q/x7/1P9rAG3/1P+U/yv/3/8tAMf/1P8cAM7/zv8KAPb/zP8AACkAzf///1kAy/8CAG4Ayf8CAFQA1v8CACwA4P/x/w4Az//w//X/zf8TAEEAEwD+/6UAgACW/2QBmwB+/54BnACW/6MBMf91/4j+hQFf/6b/VP9e/6b+7/9Z/xX/kf9Y/+L+PP95/wr/rf9I/9T+b/9P/6/+awBU/0X/VgBe/0v/yABZ/2//1gBX/2f/4P/O/3sAiAFa/8n/BADL/yUA8v9M/1//AgBK/1z/mv9i//P+//9J/xv/AQCm/yQA6//+/zMAIABJAK//BQAiAHP/IABCAJb/AwAXAEj/HAAtAMD/JwBAANP/FQA2AL3/JQBYANn/FwA5ALz/HQBZAM7/EAAyAKj/RQAwAMv/BwAbAFv/BAATADz/JQAlANH/NgAgAMr/HwAvAMz/PwAwAM3/HgAyAL//RgA3ANT/EwAqAJf/9/8ZAI//cwAHAPH/BQAOAE3/MwAAANT/AwAMAEf/KgAaAPr/RwD+/+T/KAAjAOb/aQACANz/IgAiAMD/gQAKAOf/DwAaAIT/7//4/6D/1v/g/8j/gQDp/w0AAwALAF//LgDh//P/JwATAB0AWADv/yAAJwAZAPv/hwDr/xMAIgAXAMz/mwDt/w8ADgARAIv/DAATAKP/u//U//v/awDb/ywAAwARAHP/HQDR/xAAAQARAHL/IwARADoAUgDu/2AAIgAWABAAcwDn/1QAHgAVAOL/fgDj/0EA4P/j/38ACAAWALz/d//Y/wIAx//h/1MABAAaAJP/qP/a/xkAAgAfAIv/JwAQAEMAHAAVABYAEwAVAO3/sf/F/14ABgAaAPv/Nf/H/9j/dv/B/zoACwAaAPP/UP/C//v/BwAaAPL/HwAPABQADAAWAAcABAAZAAEAb//S/9b/sf/f/6f/nv/g/5r/0v/x/3r/CwAaAOP+yv/z/3r/CQAbANj+zv8eAKH/9P8eAOX+7P8FAHr/DgAmAFL/sP8mAKz/CwAoAFj/6v8ZAFv/DAAnAH//CgAhAJH/2P8tAIb/rP8HAJD/AAASAJj/+v8cAIP/nf/0/27/j/9EAK//ef8MACL/6f8FAIz/xP8EAJf/n//u/5b/d//h/5z/J//3/5b/hP/W//H/Ef/s//n/Ov/i/xIAof84AK//lf9DAK3/rv8iAI//w/8EAGX/zv8TACT/NADs/4UAOQDz/4cADwAlAMr+HQAhALT+GwAfAIz+DQAUAHz+KAAfAKL+IgAgAIr+EAARAHr+FgAgAJD+EwAgAHL+CAAjANL+vv8YAML+dP8GAOb+7/7q/73/GP/3/1b/6/8eANL+DP/Z/+H/BwAeANb+ev/9/7b+Gf/x/xv/l/+4/ysA4v7l/4H/Rf+p/xEAv/8OAJ7+6f7P/6z/+f64/7L/Dv+s/9z/6f8YALT+CgAeALn+LwDq/20ApP/Z/xEAJgDg/0gA9f/V/x8ABgAaAN//BwAdAMj/BQAeAML/KQAPAC4AFAAUAA4ACQAXAPf/DAAaAAj/CQAdAAT/9/8YAA//iP8EAFP/R//s/6//Ov/g/wcAX//f/x4AyP8eAOr+BwDl/4wAKwDv/3kA8/7F/5j/Pf/p//n+7f7B/9X/7P8KAIP+DAAdAIX+kP/y/4/+if/E/wgAB//Y/2H/xv/7/3T+4P6//7H/Mf/D//b/8v8vAIH+7/8oAH/+AwAaAG7+DgAMAFn+LAAAAHr+bgD0/+X+lwDi/1r/rgDZ/7D/1wDn/+b/4gDy////8f8EAK8AsQDx/wgA3P/N/xQA4P/S/zIA8//V/2MAHgDr/0wAEQAUAAEAGgAFAPv/CwAWAP3/CAAZAPb/CgATAAQADAAUAPP/HgATANz/FQAKAAsALQAGAOD/FQAPAP3/FgAUAOn/CwAHAA8AZgDh/wUAEwDh/wQAy//6/wYAtv8MAPv/wP8UAPH/0f8TAPX/3/8OAAQA5v8IABQA6/8HABsA9/8LABcACQALABcAFQAHABsADwDh/yUAGgDd/wsAGgAIABQACwAZAGQA/f/7/6YA+v/+/58A9v8BAJYABQAGAJEAIwASADwAEwAPAIYADwAEAK8A0/8AAJYAJQD7/9AA2//7/9AA6P/t/+YACgDf//QAGgDU/wYBKwDQ/xABUgDQ/wgBfgDN/+UAnADY/7EAkAD9/5AAVQAgAFEAGwA9AAwAvP+V/28B5P+Z/1wB8P9lAP7/CwCu/z4BNwDH/xYBOgDS//AAFADT/9AAr/99/6UB5f+C/4kBRf+Q/x4BGACW/10BPwCn/ycBPACj/wUBFQCV/9oAGABx/70AuP+U/6YB7P+M/4kBGv9x/0oBHACL/1UBQgCS/x0BQACO//4AFwB1/4EA8P+s/1sBC/99/08BFwCZ/yABPgCY//AAPgCZ/9kALADC/6IAKQDH/5oADQCk/0UAEP+P/8gACQDP/xsAqP8bADEA7/8ZAOX/qf8gACUAyf8fACAAxv8OADAAuv8aAG4A2v8kAEkARABdAPn/BAArAB0AKABEACAAy/+LAN7/uv+QAJT/hP9/AEr/PP9rAA3/V/9LANP+vf8RAMz++f/a/+r+/v/D//b+AgDD//b+BwDa/+r+Jf+2/4oAQ//p/0EA9P9pAK7/gf8kAPb/u/9PANf/5v5e/4MA2P53/ysAxv/x/4X/Ev+y/9r/cv/b/7n/u/45/3YAlP41/xAAwf+I/23/0v5b/77/Uv91/5z/pP5I/04Aef48/+j/t/9m/1b/vv5J/6H/Q/9Z/37/uf5W/43/8/8KACkAt/8GAHcAQwARAMz+qQBLANP+Kv+W/8UA/P5k/9QA4/5c/9UA4f5p/60AGQBBAOj+MwAzAIz+NQA/AG7+IQBGAJT+EwAsAO7+agBqABr/fABhAKn+jQBmAM3+CgBDAP/+PwBQAL3+xABrAA3/fAB/AEr/RgCQAJT/NQCLAN7/EABlAP7/5f89AAwAq/8gAFEAcP/9/5AAZP/Y/7EAgv/N/+UAggBMADb/qQDu/9D+wQAjAAD///9Y/+j+RQCs/9H+jADo/wj/rgCX/77+tQDD/9f+//9F//H+WABp/9f+kwCV/wD/uwB8/6z+twCO/9L+//9F/wL/ZQBe/9P+hwBv//P+tAB2/8L+rv/Q/wgB//90/+f+AABO//H+AQBG/wD/IQAOAAQALwATAPX/QAAUAPH/SgAMAPv/NQD6/wYA7f/h/wQAmv/h/wUAT//x/wgAHQBKAL3+EABTAMf+CgAaACcALgAPAD8AIQANAEAAEwAJAEEAEQAJAEEAHv/y////FAARADcAKf/n/+b/Uv/Z/7D/af/i/1r/kv/0/+X+1P8AAHr+8v8MAFn+JQD7/zz/1f/Q/xABVQBpAI//BAAfAHH/IwBq/x7//f8aAG7+5v/U/wYBLABrAG3/LACU/yv/IQAtAMf/LAAcAM7/MgAKAPb/NAAAACkAMwD//1kANQACAG4ANwACAFQAKgACACwAIADx/w4AMQDw//X/EQAoAH/+DgAvAIH+MwATAEEA7f/+/6UA9v/f//QAGADt/+YAgP+W/2QBZf9+/54BZP+W/6MBzwB1/4j+e/5f/6b/rABe/6b+EQBZ/xX/bwBY/+L+xAB5/wr/UwBI/9T+kQBP/6/+lf9U/0X/qv9e/0v/OP9Z/2//Kv9X/2f/IADO/3sAt/86AJj//v9K/1z/ZgBi//P+AQBJ/xv///+m/yQA8//7/3f/DQD7/3f/IgAuAKX/FQD+/zMA3v8uAKX/SQA6AJj/FgAgALL+AwAKAGT/",
  athletic: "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",
  muscular: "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",
  soft: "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",
  fat: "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",
  hipsWide: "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",
  bellyFull: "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",
  bellyHuge: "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"
};

// src/ui/prey-mannequin-data.ts
var MANNEQUIN_VERT_COUNT = 2677;
var MANNEQUIN_QUANT = 16e3;
var MANNEQUIN_INDICES_B64 = "BgANAAcACQAAAAgADwAAAAkAEQAQABIAFgASABMAAwAOABsAGAAXABoAHwAYAIoAGAAfABsAGgAXAB4AGgAeACIAIgAeACQAigAnACkAIQAgACsAWgQdABQAHQBaBC8AWgQ0ADUAHABcBBQANgAtADIANgAyADgANAAtAD0ANQA2ADgANQA0AD0AOwBHADkAOgBDADcARgBIAEkARwBIAEYATgBGAEkAUgBEAEAAUgBcAFQAUQBZAFcAcgB3AG8AcgBiAGkATwBQAF4AYgBkAGkAYgBdAGQAWABhAFwAWwBiAGAAVwBgAF8AVgBbAFkAYABiAHAAUwBVAFYATgBVAFMAYQBoAGMAawBeAGwAZwBxAGgAbgB5AHEAeABvAHcAdABsAHUAfQB4AIEAdgB+AHkAeACAAIEAewCDAH8AiACCAH4AhgB+AH8AmgCWAJsAmwCXAJwApgCjAKUAJQApAOEAlQCZAJQAlgCaAJUAlgCYAJcAlQCnAJYApwCpAJgAqACsAKoAqgCuAKkArACwAK0AqwCzAKwArgCxAK8AsACuAK0AsgCzAOYA2gBpBOcAugC4ANoAzADOAM0A3gDBAMAAqwCoAGcEDwAYAA4ACQAXAA8ApADLAKMAlACSAL0A5wBoBNsAZgSyAOYA6gDPAIwE6QDQAOoA0QDOAMwA0gCMBM4A1gDTANIA1gDSANEA2QDUAOkA2gDYANcA1gDaANcA1QC6ANYA6ADcAMMA4gDfAOAA4QDeAN8AkwCfAMkAkgCZAMgAxgCUAJEAawSUAMYAzQCoAJQAtwC5AL4A4wDdAN4AxQDdAOUAtAC1AEUB5QDdACgAngDJAJ8AoACfAMsAjwCNAJ4AmwDtAJoA0wDqAIwEswDrALAA2gBqBNgAsABFAbEA5gCzAKsA2ADpANMAxQDDANwAAQACAO4ACwAKAO8ABADyAPEA7gADAPEA8gDvAPMA8wDvAAgACADwAPMAAQDwAAAA+wDwAPoA+ADzAPkA8QD2APUA7gD1APQA8wD7APkA9gDxAPcA+gDwAPQA9ADwAO4A9wD+AP0A+QD7AAcB9gD9AAMBAAH0AAEB+AD/AAUB/QD+AAgBAgEDAQoBBgEJAQcB/wARAQsBAAEBAQwBDwEFAQsBDgEKAQMBFwEMAQEBEAEOAQgBBgESAQkBGQEYARUBEwEYARIBFAEKAQ4BDwEZARUBDQEaARcBGgEKARQBFQEQAQ8BuwCRAL0ADAAFABsALAEqASkBQAE5ARwBQQE0ATkBKgEmASkBJQEgASYBHAEdASABNAE1AS0BHQE6AR4BLgE9AS8BLgE2AT0BJgErAeYCIgEeAScBLwE+ATABNwE+AT0BOwEjAR4BPgExATABOwEfASMBKwFTAeYCJwEoASsBIwEoAScBHwEkASMBMQE8AYsBJAGiASgBMQE/ATIBTgZLAUkBQwGdAEQBIQFAASUBMwFBARsBVQFKAUkBSwFVAUkBQgGdAEMBqQBRAVABqQBQAVIBrwCxAEcBTwFSAU4BUgFQAU0BUgFNAU4BtQBwBkUBUAFIAUwBUQFHAUgBUwFDAVQBlwBEAZ0AVAFEAU8BUgFPAUQBRAGXAFIBUwFLAWsGTgFYAVkBTgFMAVgBRQFWAUYBRwFGAVcBTAFcAV0BSAFXAVwBWQFeASEBWQFYAV4BRgFaAVsBXAFgAV8BVwFhAVwBWwFkAVcBaQFnAVsBawFoAWkBVgFrAVoBbAFrAVYBbAFqAWsBXQFcAV8BWwFaAWkBKgEsAVkBIQFeAW8BWAFdAW4BjgFyAfsCeQGJAXIBcgGJAfsCbwF2AXcBbgF1AXYBbgF0AXUBcAF4AXQBigF7AYkBegF/AX4BewHwAu8CdAF+AX0BdwGBAYIBdgGAAYEBNgE3AT0BfQF+AYYBewHxAvACgwGIAXsBhQExAT4BeAGNAXoBPwF7AYoBdQF0AX0BOgEwATsBGwFBAUABOQEtAR0BiwE8ATsBIQFvARsBdwEbAW8BeQF8AYoBQQGPATQBNgGQATcBNwGRAYQBOAGTATYB8QKIAfwCQQEzAZQBkQGIAYMBgQGAAZgBhgGVAZICggGYAZkBkAGcAZEBgAGSApECMwGZAZoBmwGWAY8BkQGYAogBnQGqAZ8BnQGkAZ4BnQGlAaABogEkAZ4BqAGnAaEBpAGjAZ4BpAGgAasBqQGsAagBqgEfAa0BJAEfAaoBrAGvAagBoAEvA7IBqwGyAUoBrQGsAakBoAGuAS8DpQGmAa4BnQGgAaQBowGrAVUBsgGxAbABMgEpAzwBtwG6AV0CtAHGAV4CwwHOAcwBXgLAAc4BxwHAAcYBwAHBAcwBwQG9AcwBtQHMAcoBxAHWAdIB0wG/Ab4BvQHJAVsCtAG5AbsBugHDAbUBbwKzAdABugG4AcMBuAG0AbYBxAHRAdYByAHCAb8B0AHSAcUB0gHPAcQB0gHWAbsBwgHBAb8BwQG+Ab8BwQHCAb0B0QHLAcgB5wHzAfQB6AHkAfMB2QH0AfcB7gH8AWsC8AHkAekBYwLwAfoB7wHnAfgB+QH2AWEC3wHqAdoB1wHdAWQC+wHtAWIC3wHaAdwB6wHbAeoB3QHbAeEB/AHtAfsB2gHqAdkB7wHyAfEB8QHpAeYB7AFjAvUB5QHvAeYBYgLsAWQC5QHoAecB6QHoAeYB6AHlAeYB6AHpAeQB9AHzAfcBYwLkAfAB9QH6AfIBAwIRAgcC/gEbAhkCGgIhAiICFAILAh4CAAIBAgUCCAIHAhwC/wEAAhgCBwIQAv4BFwIPAhsCAgIQAhECIwIaAiICCAL9ARYCJAIVAhQCIAISAhoCFAIeAg4CHQIaAhMCDQIkAg4CIgIhAmYCFwIMAg8CGAIXAhsCZgIhAhUCNAIoAj8CKQIwAj4COQIxAj0CNQI0Aj0CQgI7AjICQQI8AjsCOgIzAjQCKQIvAjACOAI3AjYCYAI1Al8CQAIuAmkCLAI1Ai0CZwIuAkACXwI1AicCPwIpAj4CQAI2AjcCQAI8AjYCaAI4AjACOgJBAkICOgJDAkECMAI2AkMCMQIzAjICVwJJAlYCRQJMAkYC1gJQAlgCSgJMAkUCTQJSAlMCSgJFAlkCRwJEAkkCRgJNAlMCWQJFAlgCVQJHAlcCUQJWAksCSwJPAk4CSgJZAksCWgJIAk0CWAJRAlkCswFbAs0BxgHAAV4CvQFbAsoBXQK1AbMB9gHaAdkB4AHhAd4B5AHZAfcB2AHXAfgB9gHZAeQB2wHXAdgB4QHbAd4BGwL/ARgCAgIBAv8BKgJfAicCCQJgAioCLAJsAisCPgI6Aj8CKwIoAiwCywHJAcgBzwGzAcQBzQHLAcQB1AG7AbkB1gHGAbsBxwHRAdMB+gHwAfEB4wH5Ae4BYQJjAuwB7wFkAvIB+wHdAWUC+wFkAt0BCAISAiACCgIgAh0CBQIiAgACGAJmAiQCAAIiAmYCHgImAg4COwIxAjICPAJpAjsCMAJDAj4CLwIrAm0CbAJtAisCawITAiUCcgIlAmgCagJxAnACcAJxAnYChgIDAosCeQKLAt4CfQIDAuABXAK5AbgBxQHUAdUBZQJrAvwB4gHjAdUBCQIjAgUCCQJnAiUCAgIEAgECEwIjAiUCnAGQAZAClwGPApMBkwKVAZIBkwGQApABmwGOApYB/AKYAv0CmAGVApYClAGZApsBmgKXApMCmQKcAo4CkQKfAp4ClAGaAZ0CmwKlAqQClgKVAqICpQKQAqEClAKgAo8CjwKhApACmQGiAqkCmgGpAqcCngKjAqgC8gKjAqYCpQKhAq8ClAKuAqACowKqArACoAKvAqECnQKrApkCpAKlArECmQKsApwCqAKwArICpwKpArwCvQKqAvICsAKqAr0CrgK2Aq8CsQK+AvMCsQKzAr4CqwK1AqwCswKvArYCwgKnArcCtALsArUCvgKzArYCogK7ArwCsgK9ArsCrQK6Aq4C8wK+Av4CuwLDAsACvQLBAsMCugK/ArYCuALqAuwCwgK8AsYCvALFAsYCuQLJAroCvgLEAscCuALLAuoC/gLHAuICdAJ9AuABbAItAnkCjALfAeIB4gG5AVwCLQKNAnkC4QEDAgYCjQItAmACjQJgAgQCYAIFAgQCRgLSAtECUwJUAtICVAJEAtQCWALVAtYCRwLUAkQCegJQAtMCRQLRAtUC1gLVAtcCgwJUAnUCVALUAnUCegLUAkcCggLXAtgC0QLSAoMC1QLRAtgC2QKAAnsCgwLPAvgC4QEGAmUCeAJ2AnECHQJrAmUCeAJxAnICcgJxAmsChwJ8AoUChwLeAosC2wL5AvoChALYAtECgwKEAtECfwLkAoMC0AKFAsgC3gKHAtAC6gLJArkC7QCbAKMAkwDKAMgAVwBQAFEAXwBQAFcAfQCEAHwAhQCDAIQAawBzAGoAQQBPAD8A5wIdAS0B5wIuAYwB5wItATUB5wI4AS4B6QI1AZYBAAOXAekCpQCjAJwALwA1ADgAfQB1AG0AewCEAIMAewBzAHwAagBmAGsAZgBaAF4ATwBeAFoATQBBAD8AWgQUAC4AIgAqAIkAIgAkACoAIgEmASABjAE6AecCNQHoAucClwHoAukCjgLpApYBhQLQAocCZAFjAWEBZwFlAWQB7gKNAXEB7wJ/AY0B8AKHAX8BhwHxApIBkgH9ApMCkwL9ApoC8gLzAr0CvQL0AsECwQL1As4CBAIRAoYCEQIDAoYCawJxAmoCcwJoAi8C4AHrAXQCbgJcArgBugG3AW4CxQH3Am8CigL2As4CzgKIAooC+AJ3AoQCfgJ8An0C3QL1AuIC4ALhAtoC4QLrAn8CfwLUAtoC4ALdAuMCiAL5AokC+QLdAuAC4AL6AvkC2gL6AuAC+gLaAoACbQLfAi8CfQJ8AocChwIDAn0CcgKJAtwC3AJ4AnICeALcAtsCgQJ2AngCdgL3AnACcAL3AsUBbwL3AncCaQFoAWcBiQHvAu4C3wKKAogC/QKbAp8CnwKkAqYCpgKxAvIC8wL+AvQC9AL+AvUCbQKKAt8CbAJ5AooCtQK5Aq0C/wKcAqwCrQL/ArUCrQIAA/8C9wJ2AoICgQKCAnYCewLTAoECgALUAnoCgwJ1An8C6wLJAuQC5ALLAs8CzgLDAsECyQLMAr8CwgLKArgCzwLKAsgCxQLeAsYCxQLNAvYCzALhAr8CAwNzAY4BcwF8AXkBZgEEA2MBbQECA2oBBgN8AXMBAgMFA2YBCAMyAQEDbQELAwIDDAMGA3MBBgMPAwEDDQMHAzIBCgMRAwkDBQMSAwoDDQMQAwcDDwMUAwgDEwMWAw4DDgMWAw8DCwMaAwUDDQMXAxADFAMYAw0DGgMRAxIDMwgcAxoDFgMbAxQDFQMeAxYDHwMgAxsDIwMoAx8DJQMXAxgDJwMmAx0DrQE8ASkDEAOvAQcDLwMzA7EBrgEuAy8DpwExAywDPQM0AzIDFwM1AyoDNQMtAz0DLgMsAzEDIQMxAzkDNwMiAzgDOgMtAzUDPAMtAzoDOQM7AyIDJgMcAx0DJgMZAxwDIQMiAy4DMgM5AzEDNQM9AzADOwM4AyIDIwNuAygDIwM2Az4DJAM+AzYDRQNEA0IDRwNGA0IDSANJAz4DTQNPA0wDTgNRA00DTwNTA0sDSgNSA0kDUANUA08DUQNUA1ADTgNWA1EDWwNTA1QDVQNbA1QDVgNcA1UDVwNcA1YDXwNZA1oDXwNaA1sDYQNSA1gDYANbA1wDaANdA2EDZgNfA2ADVwNgA1wDXwNjA14DZANpA2MDbQNiA2gDbANmA2ADZwNsA2ADcgNzAzwDbwN0A24DbgN2A3EDdgNwA3EDdQNyA3ADeAN5A3QDeQN2A3QDfAN3A3IDewN1A3YDegNyA3UDfwN9A3wDgAOCA3kDewODA3oDUgN+A3gDXQN+A1IDYgN+A10DiAOaA5kDhwObA5oDiQOIA4UDjgOKA4sDjwOLA4wDkQONA4kDlAOPA4wDkwOMA40DmAOKA44DlQOSA48DlgOTA5EDnQOfAyoFdwOFA3MDgQORA30DfQOJA3cDXwFgAXABYgH7Au0CjgFiAQMDBAMDA2IBCQMDAwQDCQMTAwMDEQMVAxMDGQMVAxEDRANKA0gDSwNYA0oDUwNYA0sDWQNYA1MDXgNhA1kDaANjA20DlAOXA5UDlAOlA4QDhAOXA5QDkwOWA6UDaQNtA2MDogOmA6cDNwWiA6cDawNlA2YDqgNqA2QDaQOtA20DrANtA60DagOrA2kDhAOlA7ADNwWnAzgFsAOXA4QDpgO/A8ADrQOrA7cDvQPZA7wDvgPIA8wDxgPSA7sDwgPQA8QDwwPRA7oDxgO6A9EDywPHA9UD0APUA8MDzAPXA9YD1wPKA9kD0gPVA8cDyQPXA8gD3APSA8YDxgPRA9wDxQPWA9sDwQPYA98DywPdA9kDOQXfAzoF2wPNA8UD3gPVA+ED4gPXA+QD0gPhA9UD3QPkA9kD1APgA9ED3APRA+AD5wPjA9sD3APpA9ID6wPQA9oD2wPiA+cD5gPUA9AD5APdA/ID3wPvA/ADOgXwAzsF8gPtA+ID5QPsA+AD6APgA+wD6QP1A+ED9APuA+cD6AP2A+kD8gP3A+0D5wP3A/QD3gPhA/UD5gPzA+UD/APsA/0D8AMABAEE3gP+A90D3QMCBPID6wP7A+YD8wP9A+wD+wMDBPMDBgQHBPsDAwQJBP0DCAT9AwkEBAT1AwoE/wMFBBME+QMRBA4EOwUBBDwF9gMKBPUDDAQCBP4D/AMLBPYDDgQFBPkDFQQMBAQEPAUBBBYEEwQNBPQDFAQLBAgEBwQSBAMEAQQNBBYEFwQYBAcEEgQaBAkEGQQJBBoEFQQbBB4EHgQMBBUEHAQKBBQEHQQRBAwEIwQNBB8EEwQiBCEEIQQfBBMEGAQsBBIELwQzBQUFKAQvBB4EMAQiBA4ENQQfBDQEIQQ0BB8EMgQtBCsEIgQ5BDQELgQ6BDAEOAQwBDoEVgRPBFEEWQSnBE4EVwRZBFMEVwSrBFkEAwAFAAQAFQAdAC8AFQAvADAAJgAqACQAMgAxADgAvQC2ALsADgEDAQgBEQESARkBWgQ1AC8AEgAVABMAHQAVABIAZARfBGIEYwSLAJAAKwAlACwAOwBeBGIEiQAjACgAiwAsALwAkAC9AMgAygDJAF8EWwQQAA0AFABbBBwAjABfBGAEYASOAIwAlABrBM0AXwSNAGAEYASNAGEEZARjBJAAJwCKAIkAFAEVARYBBAEPARAB/gAFAQQB9wD4AP4ACwANABAAEQEHAQkBXgQhAGMEQgA+AOUCPAA6AC4ALgBcBDwA5QJAAEIAWgBhAFgAZQBuAGcAcwB/AHYAOgAzADQAhQCGAIMAhwCGAIUAhwCIAIYAbgBlAGoAPwBAAOUCKwAfACUAagTZANgAvwDMAGsEnwS+AJ0EoARrBJ4EtgC8AHEEmQRwBG8EcgR3BI0EcAR0BHgEcAR2BG8EdwRyBG0EfQR0BHUEjQR3BIAEfgRuBHsEbASRBHkEbgR8BHMEbAR7BG4EjgSABHcEhgR9BH4EiQSCBJMEigSEBIsEgwSFBIgEgASEBJgEiwSEBI4EgASRBI0EjARmBMcA4wAoAN0AIwDlACgAzgCMBGcEnwQsAOIAeQR/BGwEewRsBH8EfwSCBHsEfgR9BHwElQSFBI8EfQSVBHgEegSVBJIEiASUBIMElgSXBJgEmASXBJMElASIBJcEggR5BIEEkQSABJgEjwSLBJIEhASABI4EnARzBHUEkgR3BHoEmwSeBJEAmQR0BHAEnAS/AKAEmgSdBG8EkQBuBJsEoARzBJwEnwRyBI0EcQS8AGwEvwCcBJkEkQCeBMYAxgCeBGsEjQS8AJ8EcQS7ALYAgwSKBIsEiwSPBIMEmQSdBL8AvgC/AJ0EvgDMAL8AzAC+ANUA1QDRAMwAtwDgALkAuQDfALoAuADAAMEAaQTBAOgAaAToAMIAowSvBLMErARIBVAE/QQvBSEFIAW0BP0EUASoBKwEWASmBKgEKwUCBSMFLwUtBS4FswSxBKUEHwUdBSsFuwS/BLwEuAS3BLkEvATABL0EvAS6BMAEyATCBMUEvwS7BMYE0ATWBNME2wTfBOIE3QTiBN8E2QTgBNwExwTiBOUExwTbBOIEtQStBLYEsATLBKwEVgRTBFQErQRLBa4EuQTCBMEEIgUlBSAFGwUoBSIFBAUABf8EKAQzBDMFNAUEBTIFAgXyBP4EMQU6BC4EHwUMBQ0FHwULBQwF/ATnBPsE+wQTBfwEGQUMBQkF9gT7BPUELgUdBS8F8wT6BPQE+AQCBQYFJAUoBSYFKAUbBSkFMgUGBTAFHQUuBTcEPgUUBRMFLgUxBCoEJAUzBDIELQUkBTEEBQUxBS8EAwUyBQQFNAQwBTUEQAUrBScFnwM2BSoFPgUpBRsFPQUbBRoFEwUpBT4FEgU+BT0FDAUIBQoFJwU1BEAFIwUfBSsF9gQBBfsEqQSyBLEECgUJBQwF9gQABQEFFAX8BBMFtAQlBS0F3ATjBNAELAUnBSsFNgQkBCcFNQUTBfsE+AT/BPoEXQUnBBUFFgUYBV0FQgUnBCYEJgQYBUEFDQUZBUIFQwUhBUQFHgVCBUUFIgVDBRoFQwUgBf0ERQUmBEYFHwUNBR4FRgVBBUcFGgVHBT0FRAVHBUMFHgVEBRwF/gTyBPkEGAUPBRAF4gTeBOUERwShBKME8QQ7BEIEQwRCBEsEQQRDBEgE7QSjBO4E7gSjBKUE7ARIBO0ETQREBEAESQRFBD4ESQQ+BO8ERgTtBEQERwTtBEgErwSrBLMEVwRTBFUEVgRUBE8ETwRSBFEEUARYBKgEqQSzBKsE+QQjBf4EOgQxBTQFBQU0BTEFAAUEBQUFDgURBRAFDgX3BPwERATuBKIEPwQ+BD0EwwS3BLoEugS3BMAEvgTDBLoExATLBMMEsATIBMMEpgSwBKgESAWpBFcEWARQBFUEpwRSBE4EpwSqBFIESwVSBKoEpgRRBEsFrwSqBKcErgSvBKQEoQSkBK8EPARKBAgFQgRJBO8EuwS5BMEEwQTHBLsETQXLBMQExwTJBOEExwThBNsE2gTbBOEE3gTQBOMESQXhBOAE0gTRBNcE1wTUBM4E1gTVBNQE2gTSBM8E0QTZBNME0gRJBUoF5QTeBOMEwgTKBM0EJQQPBCQEDQQABPgD8QMQBPoD+APvA+4D8QP6A+oD6gPPA/ED7gPYA+MD4wPYA80DsQPPA9MDwAPNA84DvAOkA70DsgODA7wDlwOhA5UDkgOhA58DmAOfA50DnQOQA5gDrgOxA6kDqQOjA6gDoANrA2wDPQTxBD8EpATxBPAEPATxBD0EwgTJBMEESgXZBNEEzgTSBNcE3QTVBN4EzQThBMkEtQTKBMgEpAS2BK4EBwX5BPAE8wTNBMoE9AThBM0E9ATgBOEE9ATrBOAECQUKBUwEFQWiBO4EywSyBKwEpQSyBF0FTgRTBFkEUQRYBFYEUQXoBFkFQAQ9BD4EPgRGBE0ETgVRBVkFRQRIBOwETwVQBVYFSARFBEkEWAVbBU4FXAXoBFIFWAVZBeYEVgVVBU8FWAVXBVsFQgRBBEkE5gRZBeQEWgXnBOoEXAXpBEwF6wTnBOYE6ARcBUwF9ATnBOsEDgUQBUwF8gTwBPkE8wS2BPgEzQTzBPQETASiBAkF7gSlBBUF4wQPBeUE5QQWBcwEzARdBbIE6ARMBeMETAUPBeMERQVGBUQFHAUdBR4FNwQlBDYEPAUkBA8EBgT6AxAE6wPqA/oD2gPqA+sD0wPaA8IDwgOxA9MDgQOyA7YDtgOWA4EDawOqA2UDbANnA54DngM/BSoFKgWgA54DKgWjA6ADqAM2BTcFOAWuAzcFpQO1A7QDtAO1A74DOwXPAzoFOwUPBPEDwAS3BL0EvAS4BLsEuAS5BLsE1wTWBNQEzwTOBNQEUQVOBU8FVAVVBVYFWwVQBU4FswOAA7sDuwOsA7kDrQO5A6wDqwNqA7gDvwOmA5cDsAO+A8UDyAO2A8kDsgPJA7YDuwO5A8YDugPGA7kDugO3A8MDwwO4A8QDOAXBAzkFxQO/A7ADpwPAA8EDuAOvA8IDswO9A6QDXwVqBV4FYAVrBV8FYQVrBWAFXgVqBWUFZgUPBmUFawVqBV8FbAlmBW0FFgATAG4FbQVwBW4FfAVwBXEFcgVpBXkFeQVpBXYFegV8BXEFJABwBXwFjAV3BYQFiwWGBYcFiAUxADMA9QV1BXQFawmJBV0EiQWGBYUFjQWKBYMFkQWTBZUFmwWPBZYFlwV3CTcAmAWTBZcFkAWPBZkFkAVMAEgASwCZBZsFnwWWBZQFVABcAJ4FVgBVAKAFngVcAKEFpAWfBaUFXQCdBaMFnAWfBaIFoQVjAKcFZABdAKYFaQCmBa8FpwVoAKoFpQWoBaQFrwWzBXoAqgVxAK4FcgBpAK8FTABLAEkArgV5ALQFegByAK8FswWvBa0FsQWsBakFtgWyBbEFvQWAALkFuwW1BboFugW1BbgFggC8BbgFuAW8BboFyAXNBc4FyQXOBc8FyQXPBdAF0wWhANUF1wXYBdkF1gWiANgFzQXIBdoFygXbBckFyAXbBdoFxwXdBdwF2gXeBd0F2wXfBd4F3AXhBeAF3QXiBeEF3gXjBeIFCgbrALMACga1AOsAAQZ4CecF2wB4CQEGAAbnBegF/wXoBeYF9gX5BXYJ7wUDBu4FaQVyBWsFcQVsBWoFcQVqBWsFoQCiANYF8wXBBdIF2wBoBHgJxAXpBfQFdgncBXUJ8gXgBbIA9wX6BfYF+wX9BfoF1ADZAA0G/QUABugFagTbAHoJCwbEAA4GAgYMBgsGBgZ+BX8FwQWPANEFzwDQAPgFxAXGBcMFxQXGBcQF8QXGBccF/AXrBe0F/wXmBesFAwYHBgQG8AUGBgMGCwbCAMMADgYJBvAF5AAjAHsFAwYCBvAFDgbEAAkGkAWaBcAF0wXSBdEF0QWgANMFjwCeANEFbwnBBfMF0wXVBdQF4QXkBQoG0AD7BfcFegkBBnkJCgayAOAFDQb+BfsF8AULBg4GBQYJBuQAXwVeBRAGDwZkBWMFEwZhBRIGEQZgBRAGFQYPBhQGEQZhBWAFEAZlBRUGGAYTBhIGGwYVBhQGFwYRBhYGHAYWBhUGIwYbBhoGIAYYBh8GHQYXBhYGHwYXBh4GGwYjBiIGJwYZBiYGJAYoBhwGIAYfBioGKgYwBiAGKAYpBh0GJAYsBjMGLQY7Bh4GJgYxBicGOwYvBioGLgYyBjQGOwY4BjYGOgYxBjUGMwY4BigGMAY1BjEGNgYwBi8GSAY9BkIGQgY9BmQGZAZfBmUGTAZHBkgGPQZRBl8GXwZaBlkGqQZTBlIGUgZcBlsGSgZEBkMGQwZABj8GqQZUBlMGUwZUBmMGVAafBmMGTgZKBk0GRQZABkQGQQZhBkAGRQZEBk4GRgZBBkUGYgZWBqgGwwZGBkUGTAZIBkkGQgZkBjwGZAZYBjwGUAZNBksGZwbZBdgFcgbJBdAFbwbfBXEGtQDlBXAGcQbfBcoFcgbKBckFbgZxBnIGaAbjBWkGaQZxBmwGTwZuBnQGbAZuBm0GcwZmBmcG0AVmBnIG2AVCAWcGegZuBnsGaAZ2BnAGeQZuBnoGVgFwBnYGbAZtBnkGdwZpBngGaAZpBncGeAZsBnwGegZ7Bn0GgQaPBoIGggaABoMGdwaBBoQGdgaEBoYGhgaFBocGdgaGBogGDAiHBokGigaIBgwIigZsAVYBbAGJBm0BgQZ8Bn4GdwZ4BoEGSQZ7BkwGjAZ9Bo0GiwZ9BowGfAZ6BosGmQarBqoGkAasBq0GpwaXBpAGpwaQBq0GlAaNBpUGlwasBpAGkwaMBpQGkgaLBpMGlgaOBpIGmgaXBqcGmQaWBp0GDgiaBhkImgaeBpsGnQaSBpgGoQaVBqIGngajBp8GoAaUBqEGnQaYBqQGDwiaBg4IpgaeBpoGmwZVBl0GlgaZBo8GmwZdBpcGkgaTBpgGYAaoBqkGYQaoBmAGYgaoBmEGjQZJBkIGjQZCBjwGPAaVBo0GrwafBqMGpgavBp4GWQZaBrAGEAilBrIGXAauBrUGWAZlBrEGZQawBrEGoAahBrcGsgakBrYGWwa1BrQGtwaiBrgGvga1Bq8GtgagBrwGuAZYBroGEAiyBrgHuAeyBrYGuQa9Bq8GwQbABr8GywbMBskGyAbJBsIGxAbOBsEGygbLBskGxgbHBsIGygbPBssG0AbMBssG1AbKBskGzQbRBs4GzgbSBsUGSAjPBsoGxQbTBsYGwwbBBswGzgbABsEGQQZGBtAGzQbEBnUGagbNBnUG1QbRBmoGsAFqBkkBsQHVBrAB0AZiBkEGSAhXBmIG9QbxBvIG8QbZBtoG3gbbBoYH5AblBuYG4QblBvIG8gaHB/AG/QboBukG4wbrBuIG+wbtBvoG9QbyBuQG7gbhBoUH3gaGB98G3QbxBucG1wbZBtgG3AaHB90G5AbvBtgG+gboBv0G7Ab7BusG9wbuBvgG9wbsBuMG+AbtBuwG6Qb2BuoG6QboBvkG3wbqBt4G/QbpBt8G9wblBuEG4gblBuMGAgcHB9sGGgf+BhAHCAcKBxwHGAcNBxoHFQcLBw8HDQcOBwsHCgcOBw0HGgf/BhgHJAcbBx0HiAcNBwsHIgcIBx4HBwcQBxEHAwcXB40HAAcHBwIHGgcNB4gHFwcDBwEHIAcIBxwHEQcBBwQHAQcDBwQHJQcZBxQHEAcAB/8GjQcLBxUHFgceByQHIgceBxYHIQcWBwwHGQcfByAHHQcfBxIHjAcZByUHDwcWBxUHiwcdBxIHiwcZB4wHDwcOBwwHCgcIByIHJAcdB40HMAcvBywHRAcnB4kHJwdNB0IHQQc4BzcHOwcuBzIHQQcpB0IHSAdDB0kHQQdCBzgHKAcrByoHMgc6BzsHjgcrBygHOgctBzsHSgdDBz0HOQdABzQHPAdHB0MHNAc+BzYHQwdFBz0HSwc/B44HOQdOB00HPwc8B0gHPwdGBzwHVAdTB1UHWwdaB2QHWgddB14HXgdfB2QHbAdiB2sHZgdjB2oHWwdpB2IHUAdeB2EHUwdRB1kHXgdUB18HZwdYB2UHUgdfB1cHWAdPB2UHaAdlBzMHXwdUB1cHXweKB08HYgdmB2sHYgdjB2YHYAdnB2gHYwdpB2cHWQdqB2AHXAdsB10HewdtB34HbgdvB3QHdwd2B4MHbwdzB3QHdQd0B3cHfgeBB4AHewdzB3kHbgd1B3EHcgdzB3sHcAd+B20Hfwd+B3AHeAd2B3cHfAd/B3oHdweDB3UHdweEB3gHhAd0B3MHdgeCB4MHdgeBB3wHgwdxB3UHhQfWBvQG7wbkBusG6wbkBuIGhQfhBvAGiAcXB/4GFweIBwsHCwcOBw8H/wYcBwoHFwcBB/4GLAcvBy0HKAc3BzUHNQc3B04HYQddB2wHUAdRB1QH6Ab0BtYG7gbtBvgG+QbgBvYG9AbzBu0G8wb0BugG7wb9Bt8G6wb7Bu8GIAcJBxQHBgeMByUHFQckB40HjQeLBwMHPAdEB0cHRgdABzwHRwcxB0UHMAdJB0oHNgdOBzkHWwdiB1wHUwdZB48HawdmB2EHYQdqB1kHUwePB5MHTAeXB5gHmAeXB6EHrAeeB5YHrQcXCKMHoweRB54HoweUB5AHBgclByYHCQfbBvwGMwdKB0wHJQcTByYHEwcUB/wGVwdWB1IHiQcyBzEHSgc9B0wHMwdSB1YHvQe2BrcHvge5BhEIvQa5Br4Huwe3BrwHtwe8BrsHtAa7BroHugaxBr8HsQawBr8HwQe2B74GsAa5B8IHxAe3B8MHyQe+B8gHyQfBB70Guwe8B8YHuwa2B8UHxge4Bs8HwgcdCMwHzwe6BssHxwfDB84HxwfRB8oHugfUB9MH0AfHB9UHxQfNB9QHyQfIB9YH1wfNB8EH1QfOB9kH2AfLB78HvwfMB9gH2gfBB8kH2wfPB8sH0wfUB94H0AfhB9EH0AfVB+EH4gfWBxII2gfWB+IH4AfGB88HzAfdB9wH1AfXB+MH6AfbB9gH2AfcB+gH5QfXB9oH3wfGB+QH4QfZB98H4gcSCBoI3AcKCOYH7gfhB+cH5AfgB+sH7QflB+wH7QfXB+UH6AfgB9sH3gfjB+oH7AfiBwAI8wfnB+QH6AfmBx8I8wfkB+sH8wfwB+cHAAgaCBsIHwjpB60HBAjtB+wHVwdVB6sH2wYHB5EHkAfaBoYH2waQB4YHLgcGBzEHqAcvB7QHVge1By8Hegf3B4IHeQdvB/YHfQeCB/cH+AdtB3sH9gduB/kH+gf4B3kH9wemB/sH+wd9B/cHfwdwB6IH+wf5B30HogemB38Hqgf6B/YHbQf4B50HpAf8B6IHpQf8B/0HqQf1BwUI/AaVBxMHmwegBxQIMwdMB2gHqwewB64Hrge0B6sHrgevB7QHmQeYB5wH/AcBCP8H+wemB5sHnwf7BxUIqgf5B58HzgXVBdcFzQXUBdUFzAXSBdQF0gXLBfMFnAWjBZ0FqQWwBbEFlgWfBZwFjwWUBZYFlQWUBY8FPgY9BkMGPgZgBgcIBwhSBggICAhbBgkItAYeCAkIZgbQBdkFzwXXBdkFxQXzBcsFsgW3Ba0FtwW7Bb0FtQWxBbAFpAWpBaIFogWfBaQFeAWMBYcFQwZHBkoGPgYHCFEGqQYHCGAGWwYICFIGtAYJCFsGhAaCBoUGiAaGBgwImQYNCI8GqgYNCJkGpQYOCKsGEQgQCLgHEQi4B70HEQi9B8AHEgjRB+EHEwjhB+4HEwjuB/QHLwe1B7QHOwcvB6gHlQfqBvYGBQcuB6wHEQcFB5YHkweZB1MH5waQB5QHmQeSB1MHVQeSB5oHmwcUCJUHmAeTB0wHPQcUCJcHqQf4B/oHsQf0B7MH3QaUBxYIFwgWCJQHFgjcBt0GnAeyB7EHAQgDCLEHAAgbCAEIBAgACAII8gf+B50HAQgCCAAI/AekBxgInQcCCKQHFQiVB/YGqganBg0IDggZCKoGuQYQCBEIvgcRCMQHyAfEB8oH1gfKB9EHGggSCBMIqweaB7MH3QfSBxwIHgi6Bx0I3gccCNMH0wcdCLoH3QfeBwoIswYeCLkHCgjqB+kHqgcXCKkHpgeiB6UHogdwB6QHbQedB6QH8QfyBwUIGwgTCAMI6QcFCPUHrwfrB+gH6gfyB/EH8Af0B+4HrQfoBx8I5gfpBx8IrwfzB+sH/gfyB+0H9AfwB7AHkQYhCKwGhQaDBiAIiQYgCCMInAYkCJEGIAgoCCMIVwZeBl0GXgYlCJwGbQEpCAsDIAgsCCgIJAgqCJEGVwYnCF4GJwgrCF4GIQgqCC0IKAgsCC8IIwgoCDAILAguCC8IKggkCDEIKAgvCDAIJQgyCDUIKwgnCDIILQgxCDYIJAg1CDQILgg5CC8IMQg0CDoIJwg3CDsINQgyCDwIOghCCDYIOQg/CB0DOAg/CDkIPQhECDsIOwhDCDIIRwgnAx0DRghhCEcIYgbPBkgIVwZICCYIVQhOCFYIJghVCDcISQhSCFUIxwZLCMgG1QYzA00I0wZNCE8ISwhQCFEI0gbVBk0IyAZJCNQGUQhSCEsINwhWCD0ITwhKCNMGPghQCE8IWAg3A1kIWQg3AzgDKwM3A1gIUwg+CFoITAhbCFYIWAhFCCsDQAhdCFwIQQhDCF0IPAhBCEAIPAgyCEEIPwhHCB0DOAhGCD8ITwgrAz4IUQhTCFQIVAhOCFEIOghACFcIQgg6CFcIRQhZCF4IWgheCJ4INAOFA5kDcwMtAzwDOgNwAzwDcQMlAyADXAhXCEAIPgNDA0gDPwNBA0MDQANCAz8DRwNCA0ADQghfCGAIZQhmCGMIYwhmCGcIYghkCGgIRwNuCE4DZwhqCG4IRwNNA0YDRgNMA0UDRQNLA0QDSQN4A28DaghsCG0IaghtCG4IbQhxCHIIbghyCHMITgNvCFcDcQh3CHIIcAh0CHkIcwh3CHgIdQh7CHYIdgh7CHcIdAh9CHkIdwh8CHgIdAiCCH0IewiBCHwIVwN8CGcDewh/CIAIgAiDCIQIfgiHCIIIiQiKCEMIXAhdCIgIXQiOCIwIiQiOCIoIiwiNCIkIiAOJA40DhwONA4wDhgOMA4sDiAiRCJIIjgiRCIwIkAiVCI8IjQiUCI4IjwiTCI0IkgiRCJYIkAiXCJUIkQiaCJkIlAiTCJoIiAhfCFwIoQikCJ8IawiSCHQIlgh+CHQInQifCJ4IngigCJwInwiiCJ4IhgOjCKEIZAiICGsIawhoCGQIpAinCKIIigOlCKMIowimCKQIpwioCKAIpgiqCKQIigOuCKUIqQirCKYIpwisCKgIZQhwCGkIYAhiCGMIrwicA7AIrwiwCLIIsgi0CLMIoQibA4YDfAaOBn4GQwhECIkIPQiJCEQIiwhbCI8IjwhMCJwIngicCEwInAiQCI8IqAiYCJAIZghpCGoIgAasBiEIIQgiCIAGIggtCCwILAgtCC4INgg4CC4IQghGCDgInQheCFkInQg4A5sDYghoCGUIaQhwCGwIcAhxCGwIeQh1CHEIfQh6CHUIfwiCCIcIrQiqCKsItwiqCJsIrQibCKoIrAinCLcIhwiDCH8ISwq0CEoKugi0CLsIgQiACL0IvQiECMMIlgjACMEIfgjBCL4IvgiHCH4Igwi/CMQItwibCM4IlwiYCMYIuwhLCkwKrQjOCJsIrAjGCJgI1Qi6CNYITArXCLsIwghNCkwKxAi/CMwIvgjRCM8I2wjUCOMI1QjfCM4I4wjOCN8I2AjgCOcI1whNCk4K0QjhCOgI6gjhCNMI0wjpCOoI7AjjCOsI7QjpCNwI3AjsCO0I6AjwCNoI4AjaCPAI6wjfCO8I7gjXCPII5AjvCN8I5wjzCNkI9QjsCOsI6QjtCPQI2Qj4CN4I9gj6CO8I8Aj9CPsI7Qj3CP8I5wj8CPkI+wjgCPAI9wjvCPoI/gjxCOoI9Aj+COoI9AjtCP8I6AjxCP0IBAnyCAUJBQlOCk8K/QjxCAkJAwkICfoI+Qj8CAcJCwn6CAgJCgnxCP4I/ggCCQoJDQn8CPsIEgkFCRMJBgn/CBEJ+wgJCQ0JCwkRCf8I+AjzCBUJBwkOCRYJ8wgWCRcJGgkOCQ0JGAkQCSMJGQkRCR8JEwlPClAKCQkPCRwJGQkdCQIJDQkcCRoJGAkfCREJHQklCQoJHgkjCQgJFgkbCSEJJQkPCQoJFwkhCSIJHgkTCSYJKQkbCRoJKwklCS0JIgkhCSgJHQktCSUJGQksCR0JJAkpCRoJMwkxCSYJMgkjCS8JMwkmCVAKKwkwCSQJHgkvCSMJIgkoCTUJIQkqCT0JLQQbBBwEKwQcBBkEKwQaBCwEJQQqBBgEDgQuBDAELwQgBB0EOQksCSEKPgkhCiwJMAlBCTwJNQk7CUQJLwlHCUUJPglICUYJRQkyCS8JHgocChkKaQVhBWIFbAVmBWUFawVhBWkFSglLCVkJXAlVCVQJUAlbCVoJWQlMCUoJCgpJCQsKQgo3CjgKaQm7CcAJaAm+CWEJKAk9CTsJXQlfCWcJZQnACb0JbwVzBWwJhwWGBXcJMQCIBYMFgwWEBTEAEwYPBmMFGgYUBhMGKgYfBh4GNAYyBjoGOwYpBjgGkAXABZIFhwX1BXQFdAV4BYcFvwV5BQYIwgVzCXIJ8wVxCW8JdwVvBRMAcwVvBXcFbglwCW8JcwkGCHkFcwl8CQYIeQV2BXIJdgVqCXIJgQUmAH0FfgV6BX8F6QVzCfQFbQmSBXEJbwlxCZIFvwWABX8FewUmAIEFwAVvCZIFeAVzBXcF+AVmBM8AdQnyBXQJxwXsBfEFcAmPAMEFcQlyCW0JdQVnBWgFYgVoBWcFaAViBWMFvgV6BX4FaAV0BXUFNgY5BjcGMQYlBjAGJgYgBiUGGQYYBiAGEwYYBhkGZAVmBWwJGgYhBiMGIQYuBiMGbQlqCfUFSACaBZAFkQV3CZMF9QV3CZEFNwB3CWsJngWhBZ8FrgW0BbAFvAWIALoFiACHAL0FsAW4BbUF/AX9Bf8F2QB6Cf4F6gXrBeYFBwZ7CQQGggV8CXsJewmxCeYFfQnpBa0Jhgl/Ca0JhQmKCYQJjQmBCYwJhAmKCX4JhgmICY4Jgwl9CZIJjwmLCYkJkAmNCYwJkQmjCYoJqgmdCZcJoQmYCZkJnwmZCZMJmgmeCZwJmwmgCaMJBgaABQcGdgn5BewFCAYFBn4FewUFBuQA9wV0CfgF9gV0CfcFdgl1CfYFggV7CQcGfAmxCXsJhwmNCYgJgwmRCYUJnAmfCZMJnAmdCZoJlQmSCYIJggmTCZUJlAmlCaQJqgmaCZ0JogmTCZcJlwmOCaoJkAmqCY4JkAmWCaQJlgmQCYwJiwmUCZYJpgmeCaUJowmgCaUJqAmnCakJngmmCagJpwmgCZsJoQmfCagJqAmfCZ4JmAmDCZIJmQmSCZUJlgmUCaQJmAmpCZEJqQmbCZEJkwmiCZwJogmdCZwJsgmICbAJsAmtCcMFhwmrCYEJrwmuCbIJfQmtCYIJhgmwCYgJhAmxCYUJrgmvCasJrAnrBeoFpgmlCaAJ8QWyCbAJ7AWvCbIJiwmBCYAJqwmACYEJ6wWrCa8JrwntBesFsQmsCeoFBAbmBegF5wXuBegFeAnvBecFaAQMBngJuAmzCVgJSwlKCSQKwgm2CckJRQoYCjoKxwk5ChgKvAm+CcEJugliCbwJPAkqCSkJQwpFCkQKywnDCcUJxwk9CjkKXwrKCcEJygnFCcEJwgnJCcYJzgnQCdkJ0wnPCdIJ1gnZCdAJ3wnXCdkJ2QnWCd0J3QnjCeYJ5gnfCd0J4QnLCdwJ5QngCd8J7wn4CeoJ9An2Ce4J9Qn5CfIJ+gn+CfMJ5gn8CfYJ9AnmCfYJAQoGCgQKAQoDChEK5AnFCcoJ5gnjCfwJygniCeQJYQrDCcQJGwofChoKHwobCiEKHgoaCh8KHgpHCkgKHQocCiMKRglICUcKJwo4CigKQglWCiAKDgoWCiIKFgpTCiIKMgooCjgJIgoPCg4KQgpECkUKLApUCi0KLAouCisKKgouChYKFQoNCg8KDAoVChQKOwo1CjQKNgpFCjoKEgonCiQKOQo1CjsKIwpICkYKMAkrCToJQwk0CTUJQAlBCTwKPwo6CSAKHQpGClEKQgk5CUkKRApACUMKRQlHCkgJRAk7CUQKIQpGCR8KnAM/BbAIsAhKCrQIPwogClYKVgpXCjUKUgo0ClcKNQpXCjQKDwoiClUKSQobClUKUwpWCkkKLQpXCi4KJgokCicKPgpRCjQJXwq9CcYJaAllCb0JGgoPChsK+Qn7Cf8JLwoyCjgJPQrHCUMK8QnoCesJ6QnzCfQJ7QnxCecJ/Qn1CfgJPgpBCkAKNAlDCT4KIgpTCkkKFQoaChkKMwowCi8KVAoxCjAKFAoZChwKFAocChcKKQo4CSgKWgo6ChgKNwpZCikKOQpaChgKXQo2CjoKXgpYCjYJKQo4CjcKWApeClIKOwpeCloKXgpdCloKNwpbClwKEwoSCh0KEgoXChwKdApUCiwKXAlOCU8JUglOCQoKUglWCU4JtgkJCrkJWgm1CVAJtwlLCbQJUAkJCggKVQkHCggKWwlQCVMJUglRCVcJCApTCVAJCApUCVUJwAnCCcYJZQloCWYJXwldCV4JYglhCbwJvgm8CWEJxgm9CcAJwQm+CV8KLAorCnQKJgooCiUKEQoqChYKCQpQCbUJ3AnRCeEJ0QnXCeAJ3AnYCc8J1QnTCdQJzAnPCdMJzwnMCdwJ2AnSCc8J0gnaCdsJ3AneCdgJ5AnaCdgJ3gncCcsJywnFCd4JwQnFCbwJxQm6CbwJYAlfCWMJYwlhCr8JYgm6CWEKuwm/CcIJuAlYCcIJSQlcCVgJWwlNCUsJVwlOCVYJ3wnmCeUJ/gnmCfQJ9AnzCf4J+An3Cf0J9wn2CfwJ+An1CeoJ6gnyCesJ9wnwCe4JYAr6CfMJ4AnhCdEJNQkgCScJEgkeCQwJAAkUCSAJFAkACQEJBAkMCQMJ7ggDCfYI7gj2COQIAQndCOYI5AjWCOUI3QjHCOYIwQjACNEI0wjACMgItgjKCNIIswitCKsIqQizCKsIrgiyCKkIrwiQA5wDuQi8CMIIvAi5CLgIuAi1CIUIsQiFCLUICgpKCUwJvgloCb0JyQlfCsYJXwlkCWcJ0wnWCdQJ7AlgCvMJ8gnsCesJ+gn5Cf8JywnhCcMJuAnICbMJCwoUChIKswnICRQKyAnDCQwKDArgCQ0KDQr/CRAKJQq1CbcJygnJCTAKaAplCmcKZglkCWUJYQlnCWYJYQleCV0JbwoCCm0KcApoCmcKAwpwCnEKTQlMCVkJYwpvCmYKbQpmCm8KBwpRCVMJTwlXCVUJagptCnIKcgoCCnMKaApuCmMKcgoDCnEKagpxCmsKTwlOCVcJBAoACm4KbwoACvsJ+wkCCm8KBApwCgEKcwoCCgUKBgoQCgAKKwoqCmIKEgpKCQsKyAkMChQK4QkMCsMJDAoNChUK5QkNCuAJJQq0CSYKBQr9CWIKdAr9CfwJMQr8CeMJMArjCcoJdApiCv0JXApbCjcJRAlBCkMJMwk0CVEKLQk6CSsJLAkuCT4JHwk+CS4JUAo0CTMJNQknCSIJIgkUCRcJFwkUCRUJAQkVCRQJ+AjmCN4IxgjKCJcIvAjDCMcIwwi8CL0IuAi9CLwIZwOxCJ4DsQg/BZ4DPwWxCLAIsAi1CEoKuQhLCrUIwghMCksKzgjJCLcIzgjUCMkITgrdCAAJAAlPCk4KTwogCVAK0wnNCcwJ1QnQCc4J8QnrCewJ6gnoCe8J7wnoCe0J7QnpCe8J7QnnCekJZwplCmwKtgiXCMoImgi2CMgIyAjACJoIhAjECM0IwwjNCMsIywjHCMMIzgitCNUI1AjbCMUIxgjbCNwI3AjKCMYIzwjRCNoI2gjQCM8IzAjQCNgIzQjYCNkIywjZCN4IxwjdCMIIuwjWCLoIzwi/CL4IyAjSCNMIEAZgBV8FTgBLAJsFbglhBHAJDwABAAAAAgABAA8AAwACAA4ACgAJAAgADAAEAAUADQAGAAwAAgAPAA4ACgALABAAFgARABIAEAARABkAGAAbAA4AHgAXABkAigAYABoAGQARAB4AEQAWAB4AHgAWACQAJQCKACkAIAAbACsAGwAfACsA4QDiACUAWgQuADQAMgAtADMANgA9AC0AiQUzAF0EMwAtADQANgA1AD0A5QI5AE0AOgA+AEMAQwBCAJcFlwVCAEQARQBBAE0ATQA5AEYAOQBHAEYATQBGAEUATgBFAEYAPwDlAk0APgBCAEMAQABEAEIAUwBRAEUAUgBUAEQARQBOAFMAPwBPAFIAUQBTAFkAQQBFAFEAWABcAFIATwBaAFIAdwB6AIAAcgB6AHcAVwBZAFsAcgBvAGIAYgBbAF0AXABhAGMAVgBdAFsAVwBbAGAAWQBTAFYAYQBnAGgAXwBgAHAAcABiAG8AeABwAG8AawBmAF4AZwBuAHEAXwBwAG0ASwBOAEkAbgB2AHkASQBIAEwAeABtAHAAdABrAGwAfAB0AHUAeQB+AIIAeAB3AIAAdgB/AH4AbQB4AH0AhwCFAIEAfQCBAIUAhgCIAH4AgQCAAIcAOwCMAEcAmwCWAJcAoQCkAKIApACmAKIApgCkAKMAywDtAKMAnACXAJ0AlQCaAJkAlgCnAJgAlQCoAKoAlQCqAKcApwCqAKkAqACrAKwAqQCuAK8AqgCsAK0AqgCtAK4ArgCwALEArACzALAA6wC1ALQA2gC4AGkE3gDcAMEA3wDeAMAAyAC9AJIAqACVAJQAqwBnBMcAqwDHAOYAIQAcACAAHAAMACAACQAZABcAGQAJABAADwAXABgA7ADLAJ8ApAChAMsAlACZAJIA5wBpBGgEzQBnBKgA0QDSAM4A6QDUANAA0gDTAIwE1gDXANMA1QDWANEA1wDYANMA1gC6ANoA5wDbAGoE1QC5ALoA3QDFANwAKQAnACgA6ADBANwA4gDhAN8AvQCRAJQA4QDjAN4A6gDQAM8AwgDoAMMAzQBrBMwA3gDdANwA2ADZAOkAxQDEAMMARwBKAJoFRwCMAEoAngCNAMkAoACeAJ8AmgDsAJkAmgDtAOwAywDsAO0AoQCgAMsAsADrALQAxADFAOUA0wDpAOoA2gDnAGoEsAC0AEUB5ADEAOUACgAIAO8ABgAHAO8A8gAGAO8AAwAEAPEAAQDuAPAACAAAAPAA9wDxAPIA7gDxAPUA+ADyAPMA+wDzAPAAAAH6APQA+wD6AAAB/wD4APkA/AD0APUA9gD3AP0AAQH0APwA+wAGAQcBBgH7AAAB/wD5AAcBAgH8APUAAgH1APYAAgH2AAMBAwH9AAgBBQH/AAsB/wAHAREBAAEMAQYBAQH8AAIBCgENAQIBAgENAQEBEQEPAQsBDAETAQYBDQEXAQEBFwETAQwBBgETARIBCQESAREBEwEXARgBFgEXARoBGQESARgBFgEaARQBDwERARkBFQEUARABFAEOARABIAAMABsAJQFAARwBKgElASYBJQEcASABHAE5AR0BOQE0AS0BIgEdAR4BjAEuAS8BLgE4ATYBJgEnASsBJgEiAScBHgE6ATsBjAEvATABLwE9AT4BNwGFAT4BHgEjAScBMAExAYsBIwEkASgBOwE8AR8BKAGiAaMBMQEyATwBKgEhASUBIQEbAUABSwFTASsBQgGmAKUAQgGlAJ0AVAEsASkBqQCvAFEBUgGYAKkAUgGXAJgAUQGvAEcBUAFRAUgBRwGxAEYBLAFPAU4BRQFGAbEATQFQAUwBVAFDAUQBUwFCAUMBLAFUAU8B5gJTAVQBQgFTAWsGSwErAVUBKAGjAVUBKwEoAVUBRQFwBlYBTgFNAUwBSAFHAVcBLAFOAVkBTAFIAVwBVwFGAVsBWAFMAV0BRgFWAVoBXAFhAWABYwFiAe0CVwFkAWEBZQFmAWMBWwFnAWQBaAFmAWUBaAFqAWYBWgFrAWkBawFqAWgBbAFtAWoBIQEqAVkBXgFYAW4BegGNAX8BbwFeAW4BjgF5AXIBjgFzAXkBbgFdAXABeQGKAYkBbwFuAXYBbgFwAXQBcAFgAXgBiQF7Ae8CdAF4AXoBhAF7AYUBdAF6AX4BewGEAYMBdwF2AYEBdgF9AYABfgF/AYcBewGIAfECgAF9AYYBigF8AT8BhQE3AYQBhQE/ATEBeAFxAY0BdgF1AX0BPwGFAXsBOgGMATABQAFBATkBMAGLATsBdwEzARsBMwF3AYIBcQF4AWABhAGRAYMBNAGPATUBNwGQAZEBhgF+AZUBkgGVAYcBfgGHAZUBNgGTAZABQQGUAY8BgAGGAZICMwGCAZkBOAGXAZMBggGBAZgBjwGWATUBlAEzAZoBlAGbAY8BkQGcAZgCmAGAAZECnwGhAZ0BnQGeAaoBnwGoAaEBnwGqAagBnQGhAaUBngEkAaoBoQGnAaYBngGjAaIBqgGpAagBpQGhAaYBpAGrAaMBqQGqAa0BqAGvAacBqwGgAbIBoAGlAa4BSgFVAasBsAFKAbIBsgEvA7EBSgGwAUkBPAGtAR8BWwK1AcoBwwFeAs4BwwG4AbYBxgG0AbsBzgHAAcwBxwG+AcABtQHDAcwB0wHIAb8BvQHCAbwB0wHRAcgBzAG9AcoBvQG8AckBswFvAl0CxQHSAdQBwwG2AV4CXQK6AbUBuAG5AbQBxAHLAdEB0AHPAdIB1AHSAbsBvgHHAdMBwQHAAb4BWwLJAc0B6wHgAd4B3AHiAd8B9AHqAdgBZAL4AdcBYwL2AeQB7wHlAecB5wHoAfMB2QHqAfQB7QHsAWIC5gHvAfEB+AHnAfQB9gHjAdwBZALvAfgB3wHrAeoB6gHbAdgB1wHbAd0BYQL2AWMC4wH2AfkB6wHeAdsB/AHuAe0B7QFhAuwB8gH6AfEB9QFjAvoB7gH5Ae0B+QFhAu0BZQL8AfsB8gFkAvUB7AH1AWQCEQIEAgICBwIGAgMCHAL+ARkCGwIQAv8BCAIcAv0BBgIHAgoCAQIAAv8BDwIMAhkCFAIWAgsC/gEQAhsCGgISAiECJAIUAg4CGwIPAhkCCAIKAgcCBwIRAhACGQILAv0BBwL+ARwCZgIYAgACAgL/ARACIwITAhoCFQIfAhQCHQIgAhoCJAJmAhUCHgILAiYCJgINAg4CJgIMAhcCFQIhAhICFgL9AQsCFQISAh8CJwI1Aj0CPwIoAikCQgJBAjsCQQJDAjwCaQIuAjECNAIzAjkCPwI6AjQCNAI5Aj0CKQIrAi8CKgIuAgkCNAI1AigCYAItAjUCNgI8AkMCLgInAjECZwIJAi4CLAIoAjUCLgIqAicCKwIpAigCOAJnAjcCMAI4AjYCMgIzAkICMwIxAjkCPQIxAicCSQJIAk8CVgJJAk8CRgJMAk0CSgJOAkwCTQJIAlICRAJUAlICVwJHAkkCSQJEAkgCUgJUAlMCSwJZAlECUQJXAlYCSwJWAk8CVQJXAlACTgJKAksCTgJPAloCWgJMAk4CWgJNAkwCWgJPAkgCWAJQAlECUgJIAkQCUQJQAlcCXgK2AbQBswG1AVsC9AHYAfgB8wHkAfcB3AHaAfYB/QEcAhkCDAILAhkCGAINAhcCJgIXAg0CJgILAgwCOgJCAjMCKgJgAl8CxAGzAc0ByAHJAbwByAG8AcIB0AGzAc8B1gHRAcYBywHNAckBxwHGAdEB8QHwAekB+wFiAmQCCAIWAhICBgIKAh0CHwIWAhQCHwISAhYCCgIIAiACBQIjAiICDQIYAiQCOwJpAjECQAJpAjwCZwJAAjcCLwJoAjACOgI+AkMCawJqAu4BLQJsAiwCagLVAe4B0AHFAW8CawIdAhMC1QFwAsUBeQL2AooCdAKMAn0CjAJuAn4CfQKMAn4CjQKGAosCuQHVAdQBZQLdAeEBCQIlAiMC1QHjAe4BBAIFAgECOAIlAmcC4gHcAeMBkwKSApUBkwGPApAC/AKIAZgCmQGYAZYCmAGRApUCkQKSApcClwGUAo8CkwKXApIC/QKYApsCmwGZAo4CkQKXApoClQKRAp4CkQKaAp8ClAGdApkCmwKYAqUCmQGWAqICpQKYApwBpQKcAZACngKfAqMCpgKjAp8CjwKgAqECogKVAqgClQKeAqgCmgGZAakC8gKqAqMCnQKaAacCqAKjArAClAKtAq4CoAKuAq8CmQKrAqwCswKlAq8CtAKdAqcCnQK0AqsCsQKlArMCogKoArICsgKwAr0CvAKpAqICqwK0ArUCogKyArsCrgK6ArYCwgK0AqcCtALCArgCtAK4AuwCtwKnArwCrQK5AroCvAK7AsACuwK9AsMCvgK2AsQCxAK2Ar8CwgK3ArwCvALAAsUCugLJAr8C/gK+AscCyALCAsYCwALDAs0CxQLAAs0CzgLNAsMCwgLIAsoCXAKMAuIB4QHgAQMCYAIJAgUCzwLLAsoCRgJTAtICRQJGAtECVQJ6AkcCWAJFAtUCegJVAlAC1gLTAlAC1gLXAtMCgwLSAlQC2ALXAtUCewJ6AtMC1wKCAtMCgQLZAnsCgALaAtQCgQLbAtkCgwLkAs8CiQL5AtwC1QG5AeIB1QFqAnACZQIGAh0CeQLeAvYCLwLfAnMC2wLcAvkC2AL3AoICdwL3AtgChAJ3AtgC+ALPAoUC7ALqArkCowCbAJwAnwCZAOwAnwCTAJkAUQBQAEEAXwBeAFAAbABfAG0AdQB9AHwAfQCFAIQAfABzAHQAZgBlAFoAQQBQAE8A5QI7ADkAJgHmAikB5wI6AR0B5wLoAjgB6QLoAjUBnQClAJwAyACZAJMAkwDJAMoAXgBfAGwAbQB1AGwAewB8AIQAawB0AHMAagBlAGYAPAA7AOUCigAaAIkAGgAiAIkAVAEpAeYCHQEiASABlwE4AegCjgIAA+kCYQFjAe0CZAFlAWMB7gLvAo0B7wLwAn8B8ALxAocB7QLuAnEBkgHxAvwCkgH8Av0CmgL9Ap8CvQLzAvQCwQL0AvUCBAKGAo0CawIlAnICcwJyAmgC6wHfAXQCjAJ0At8BjAJcAm4CbgK4AboBaAIlAjgCXQJvArcBbgJ8An4ChQJ8AvgCzgL1AogCfAJuArcBtwH4AnwC+AK3AXcCbwJ3ArcBiQLfAogC3QKIAvUC4wLdAuIC4ALjAuECfwLrAuQCiALdAvkC2QLbAvoC2QL6AoAC2gLhAn8ChwKLAgMCjQKLAnkCiQJzAt8CcgJzAokC2wKBAngCZwFoAWUB+wKJAe4C7QL7Au4CnwKbAqQCpgKkArEC8gKxAvMC9QL+AuIChQLPAsgCbQJsAooCtQLsArkCtQL/AqwC/wIAA5wCrQKUAgADjgKcAgADAAOUApcBhAKDAvgCgQLTAoICewKAAnoCfwJ1AtQC5ALJAuoC6wLMAskC5ALqAssC4gLHAuMC4wLHAsQC0ALIAsYCuALKAssC4wLEAr8CvwLhAuMC4QLMAusCxgLeAtACxQL2At4CzgL2As0CagECA2YBfAEBAz8BYwEEA2IBAQMyAT8BZgEKAwQDZgEFAwoDBgMBA3wBAgMLAwUDBAMKAwkDAwMMA3MBAQMPAwgDCAMNAzIBAwMTAwwDDAMOAwYDBgMOAw8DKQgzCAsDCgMSAxEDDAMTAw4DDwMWAxQDCAMUAw0DEwMVAxYDBQMaAxIDCwMzCBoDDQMYAxcDGgMZAxEDMwgdAxwDFgMfAxsDFAMbAxgDJAM2AxUDFQM2Ax4DFgMeAx8DHgMjAx8DGwMgAxgDHAMZAxoDHwMoAyADIAMlAxgDJgNDAyQDrAGtASkDMgEHAykDKgM1AzADEAMXAyoDMAOnASoDLgMiAysDpwEsA6YBEAMqA68BKgOnAa8BMwMuAysDLwMuAzMDpwEyAzEDBwOvASkDrAEpA68BMgM0AzkDMgOnATADPQMtAzQDpgEsA64BLgOuASwDIQMuAzEDNwMrAyIDIQM5AyIDFwM6AzUDJQM6AxcDOQOaAzsDJgMkAxkDMAM9AzIDIwMeAzYDNAOZAzkDOQOZA5oDKANuAyADQAM/AyYDJwNAAyYDPwNDAyYDJwNHA0ADJANDAz4DQgNGA0UDSANKA0kDTANPA0sDTQNQA08DTQNRA1ADTwNUA1MDSgNYA1IDUQNVA1QDUQNWA1UDTgNXA1YDWgNZA1MDWwNaA1MDVQNcA1sDXwNeA1kDYQNdA1IDYANfA1sDZQNkA18DaANiA10DZgNlA18DVwNnA2ADXwNkA2MDZANqA2kDbANrA2YDcANyAzwDbgN0A3YDcgN3A3MDdgN1A3ADeQN7A3YDfAN9A3cDewN6A3UDegN8A3IDeAN+A3kDegN/A3wDfgOAA3kDfwOBA30DeQOCA3sDPgNJA28DSQNSA3gDYgOAA34DiAOHA5oDhwOGA5sDhQOIA5kDiwOjCIYDjwOOA4sDkQOTA40DkwOUA4wDmAOQA4oDjwOSA44DlAOVA48DkgOYA44DnQMqBZwDnwOhA6IDQgNEA0EDXQFfAXABfQORA4kDdwOJA4UDgQOWA5EDYAFhAXEB7QJxAWEBYgGOAfsCCQMRAxMDGQMkAxUDQQNEA0gDWQNhA1gDXgNoA2EDaANeA2MDpAN7A4IDlAOTA6UDewOkA4MDogOhA6YDNwU2BaIDegODA38DZQOqA2QDaQOrA60DqgOvA2oDYgOsA4ADrANiA20DgQN/A7IDgwOyA38DtwOrA7gDrQO6A7kDywO9A8cDwQPAA84DvQPLA9kDxQPNA78DvAPZA8oDxQO+A8wDxAPQA8MDuwPSA8cDxQPMA9YDwQPOA9gDzAPIA9cD1wPJA8oDwgPaA9ADwwPUA9ED3gPLA9UDywPeA90DOQXBA98D2wPWA+ID4gPWA9cD5APXA9kD2wPjA80D3APoA+kD5APyA+ID6wPmA9AD1APlA+AD6APcA+AD5gPlA9QD0gPpA+ED5wPiA+0D3wPYA+8DOgXfA/AD5wPuA+MD6QP2A/UD9AP4A+4D8gP5A/cD5QPzA+wD5wPtA/cD/APoA+wD9AP3A/8D5gP7A/MD8APvAwAE+QPyAwIEOwXwAwEE3QP+AwIE6AP8A/YD+QP/A/cD+QMFBP8D6wMGBPsD8wMDBP0DBATeA/UD3gMEBP4DCAT8A/0D9AP/AxME+wMHBAMEBAQMBP4D+QMCBBEE9gMLBAoE9AMNBPgDDAQRBAIE/AMIBAsECwQUBAoEBgQXBAcEAwQSBAkEFAQIBAkEFQQEBAoEAQQABA0EGQQUBAkEFQQKBBsEBwQYBBIEHgQdBAwEDgQRBCAEHAQbBAoEEwQfBA0EHQQgBBEEGQQcBBQEIwQWBA0EEwQFBCIEIwQ8BRYEDgQiBAUEFwQlBBgEEgQsBBoELQUlBSQFMwU1BQUFLwQoBDMFKQQoBB4EKQQtBDMEKgQxBCwENQQjBB8EIQQiBDQEJQQ3BCoEMQQyBCwEKwQsBDIEIgQ4BDkE+AQGBQMFOAQiBDAEGwAFAAMACgAQAAkATARKBEAEQwRHBEgEQgQ7BEsERARMBEAESgQ8BD0EUARXBFUEHQUfBR4FWQSrBKcEUARIBVcEUwROBFQEVwSpBKsEZQQdABIAOgBdBDMALgA6ADQAMgAzADEAOAAxAC8AMAAvADEACwAHAA0ADQEKARoBjgBKAIwADABbBA0ALgAUAFwEiwC9AJAAYwQrAIsAKwBjBCEAiwArACwAYARhBI4AOwA8AF4EZATKAF8EjQCPAGEEJwCJACgALAAlAOIAiQAqACMAtgCLALwAIwAqACYAvQCLALYAWwRlBBAAXAReBDwAZQRbBBQAHQBlBBQAYgRfBDsAjAA7AF8EZwSMBMcAzQDOAGcE5gDHAGYEXgRkBGIEXwTJAI0AyADKAGQEZAReBGMEyABkBJAADAAGAAQAEAEIAQQBBAEIAf4ABAAGAPIAigAlAB8ADAAcAFsEZQQSABAAFgEYARcBFQEYARYBBAEFAQ8B/gD4AAUB8gD4APcAXgRcBCEAXQQ6ADcAPgA6ADwARwCaBUgAPADlAj4AHAAhAFwEawldBDcAUgBaAFgAYQBlAGcAbgBzAHYAgwCGAH8AcwB7AH8AbgBqAHMAZQBhAFoAUgBAAD8AvgC5ANUAnwS8ACwA4gDgAJ8EnwTgALcAnwS3AL4AmgRtBHIEbAS8AJEEbgRzBJsEjQSRBLwAcAR4BHYEcQRsBG4EbQRvBHYEdQRzBHwEfAR9BHUEbgR+BHwEfQR4BHQEhgSFBH0EhgR+BJAEkAR+BHsEkwSCBIEEiQR7BIIEhwSGBHsEhQSHBIgEeQSRBIEEjATPAGYE4QApAOMA4wApACgAIwDkAOUAdQR0BJwEiQSHBHsEhwSFBIYElQR9BIUEkgSVBI8ElQR2BHgEegR2BJUEiQSIBIcEhASWBJgEmASTBIEElgSUBJcEigSUBJYElwSIBIkEiQSTBJcEggR/BHkEmASBBJEEhgSQBHsEjwSFBIMEbQSaBG8EmgRyBJ8EkgSOBHcEmQScBHQEmwRzBJ4EmQRvBJ0EcQRuBLsAmgSfBJ0EkQC7AG4EoASeBHMElASKBIMEjgSSBIsEawSgBL8AigSWBIQEdwR2BHoEdgR3BG0EuQDgAN8AugDfAMAAuAC6AMAAaQS4AMEAaARpBOgAswSlBKMEowShBK8ELwW0BC0F/QS0BC8FtQSwBK0EtAQgBSUFvAS+BLoExgRNBb8EuwTHBMYExgTHBMwEywSwBMME1ATfBM8E0ATYBNYE1ATVBN8E1QTdBN8E0ATeBNgE6wTcBOAE4wTcBOQE5AToBOME6gT3BOkE9wTqBOcE5ATrBOYEHQUsBSsFSwVRBFIETgRPBFQExwTlBMwELwUdBRwFIgUoBSUFAQUABQUF/wQDBQQFKAQpBDMEMgU5BDgEKQUzBCYFLwQxBS4E/AT3BOcE+wTnBPUEFQUnBBkFEgURBRQFEgUYBRAFEAURBRIFDgX8BBEF9gT0BPoE8wT4BPoEHAUhBS8F+ATyBAIFOQQyBTAFJAUlBSgFNQQwBUAFJgUoBSkFMgUDBQYFMAUGBUAFNgQlBCQEMgQzBC0EMQQkBTIENwQuBSoEMwUzBCkFLgUtBTEEOAQ6BDQFNAQ5BDAFOAQ0BTIFQAUCBSsFKgU/BZwDnwOiAzYFAgVABQYFMwQkBSYFBwUIBQsFPQU+BRsFAQUFBTUFEwUzBSkFEgUUBT4FDAULBQgFJwUkBDUEIwULBR8FqQRIBbIEFwUZBQkFFAURBfwE3ATrBOQE9gT6BAAFGQUXBRUFNQX7BAEFzwTbBNoE2QTcBNAE2wTPBN8ELAU2BCcFNQUzBRMF/wQABfoEXQUYBScEQgUZBScEJgQnBBgFQQUYBRIFDQUMBRkFQwX9BCEFHgUNBUIFIgUgBUMFRAUhBRwFGwUiBRoFPQVHBUEFRgUmBEEFEgU9BUEFJgRFBUIFGgVDBUcFRAVGBUcFHgVFBUQFIwUCBf4EGAUWBQ8F4gTdBN4E8ATxBDwEoQRDBDsERwRDBKEEQwRBBEIEPwTxBEIEPwRCBO8E7QRHBKMETAREBKIETAQKBUoETQRGBEQERgTsBO0ErwSnBKsEUQSmBFgETwROBFIEqQSxBLMErASyBEgFrQSuBLYE+QQHBSMFCwUjBQcFAwX/BPgEBQUEBTQFRATtBO4EPwTvBD4EyATKBMIEwwTFBLcEvgTEBMMEvgRNBcQEwwTIBMUEtQTIBLAErASoBLAEpgStBLAErwSuBKoErgRLBaoErQSmBEsFOwSkBKEECgUIBUoESwQ7BEMETQXMBMsEzARNBcYESQXgBNkE0ATTBNkE3gTVBNgE0gTaBEkFSQXaBOEExQTCBLcEwQTJBMcEJQQQBA8E8QMPBBAE+AMABO8D7gPvA9gD6gPTA88DzQPYA84DwAO/A80DsQOuA88DvAODA6QDlwOmA6EDkgOVA6EDmAOSA58DnQOcA5ADqAOuA6kDqQNrA6MDoAOjA2sDngOgA2wDpAQ7BPEEvwRNBb4EpQSxBLIEtwTCBLkE0QTSBEoFvwS+BLwEwgTNBMkEuAS9BLcEuAS8BL0E2ATVBNYESgVJBdkE5gTnBFcFBwU8BAgFtgTyBPgEtgTzBLUEogQXBQkFpQRdBRUFTAUQBQ8FywTMBLIEUwRWBFUEVgRYBFUEUwVSBVEFWgVcBVQFUQVSBegEQARKBD0EWQVYBU4FUAVXBVoFTQRABD4EPgRFBEYEUAVaBVQF7ARGBEUETwVOBVAFSQRBBEgEWwVXBVAFWAXmBFcFVAVcBVIFVAVSBVMFWQXoBOQEWgVXBecE6gTpBFoFXAVaBekE9QT0BPYE9AT1BOcEPAQHBfAE8gSkBPAE8gS2BKQEygS1BPMEFwWiBBUFFgXlBA8FzAQWBV0FDgXpBPcE6QQOBUwFLAUdBTcENgQsBTcEIwQ1BCQEPAUjBCQEJQQXBBAEFwQGBBAEBgTrA/oD2gPTA+oDtgO1A5YDqQOxA68DrwOqA6kDawOpA6oDKgU2BaMDqAOjAzYFNwWuA6gDpQOWA7UDsAOlA7QDsAO0A74DOQXPA64DzwM5BToFOwXxA88DOwU8BQ8E1wTRBNME0wTWBNcEzwTSBM4ETwVTBVEFUwVPBVUFVQVUBVMFVgVQBVQFggOzA6QDswOCA4ADuwOAA6wDuANqA68DsAO/A5cDvgO1A8gDyAO1A7YDsgPKA8kDygOyA7wDswPHA70DxwOzA7sDwwO3A7gDxAO4A8IDrgM4BTkFpwOmA8ADOAWnA8EDwgOvA7EDugOtA7cD7gACAAMACwDvAAcAaAVjBWQFagVsBWUFbgVvBWwJEwBvBW4FbgVwBRYAcgV6BXEFfQV8BXoFJAAWAHAFvwVyBXkFvwWCBYAFjAV4BXcFdwUwAIQFjQWIBYkFigWGBYMFiAWNBYMFhgWKBYUFiwWDBYYFiwWMBYQFiQWIBTMAiQWOBY0FiQWFBY4FigWOBYUFjQWOBYoFlAWVBZgFlwWTBXcJNwBDAJcFlwVEAJgFmwWZBY8FTACQBZkFSwBMAJkFmwWdBVUARABUAJ4FmAVEAJ4FoAVVAJ0FnQWbBZYFegC5BYAAXQCgBZ0FXQBWAKAFoQVcAGMApQWhBacFpgVdAKMFVQBOAJsFpwVjAGgAaQBkAKYFpQWnBaoFrwWmBaMFpQWqBagFqQWsBaIFqgVoAHEArQWvBaMFqAWqBasFrgVxAHkAegCzBbkFsQWyBawFtwW5BbMFtAWCALgFtAV5AIIAtwWzBa0FvQWHAIAAvQW5BbcFggCIALwFvQW7BboFwAWaBUoAkQWVBY8F2gXHBcYFzAXGBcsFyQXIBc4FxQXEBfQF1QWhANYF1gXYBdcF0wWgAKEAxgXMBdoFzAXNBdoFyAXJBdsFxwXaBd0F2wXKBd8F2gXbBd4F3AXdBeEF3QXeBeIF3gXfBeMF4AXhBQoG4gXjBeUF4QXiBeQF4gXlBeQFCgazALIAAAYBBucF7wUCBgMG7gUDBgQGwgXFBfQF4AV1CdwF8gV1CeAFbQVuBWwJcQVwBWwFawVyBXEFbQVsBXAF2AWiAKYA1gXXBdUF0gXTBdQF0ADUAA0G9gX6BfkF9wX7BfoF+wV5Cf0F+gX9BfwF+wX+BXkJeQkBBgAG/QV5CQAG/wX9BegFCwbDAMQAAgbvBQwGfgUFBr4FBgZ/BYAF+AXQAPcFBgYIBn4FxQXLBcYF8QXDBcYFdgnHBdwFAwYGBgcG8AUIBgYGCgbkBbUACwYMBsIA8AUJBggGegnbAAEGDQbZAP4F5AXlBbUACAYJBgUG0QXSBcEF0QWeAKAA7QXsBfkFewW+BQUG0AANBvsF8AUCBgsGDwZmBWQFEwZiBWEFFQZlBQ8GEQYSBmEFEAZeBWUFFgYRBhAGGQYaBhMGFwYYBhIGFQYWBhAGFwYSBhEGGgYbBhQGHQYeBhcGIgYcBhUGHAYdBhYGIgYVBhsGHwYYBhcGIgYkBhwGKAYdBhwGLQYeBh0GLQYdBikGJAYiBiwGLgYrBiMGIgYjBisGMgYhBicGKwYsBiIGHgY7BioGKgYvBjAGJAYzBigGJwYxBjIGKwYuBjQGLAYrBjQGNwY0BjoGOgY1BjcGMwY0BjkGNwY5BjQGOgYyBjEGOAYpBigGLAY0BjMGMwY5BjgGNgY1BjAG6QXEBcMFdgVnBXUFZAY9Bl8GZQZfBlkGTAZLBkcGSAZHBj0GPQY+BlEGXwZRBloGSwZNBkoGUgZTBmMGUgZjBlwGcwZrBk4GQwZEBkAGPwZABmAGqQaoBlQGVAabBp8GTgZEBkoGQAZhBmAGqAZVBlQGSwFOBmsGRQZBBkAGqAZWBlUGVgZdBlUGcwZOBk0GQQZiBmEGxAbDBkUGYgZXBlYGVgZXBl0GSQFqBnUGTgZJAXUGTwZLBkwGSQZIBkIGZAZlBlgGUAZzBk0GZwZmBtkFbwbjBd8F5QVoBnAGaAblBeMFcgZxBsoFdAZuBnIGaQbjBW8GaQZvBnEGbAZxBm4GawZzBmcGcwZQBmYGSwZPBnQGcgZmBnQG2AWmAEIBZwZCAWsGdQbEBkUGdQZFBk4GeQZtBm4GeAZpBmwGewZuBk8GdgZoBncGfAZ5BnoGfAZsBnkGgQZ+Bn8GgQZ/Bo8GggYLCIAGhAaBBoIGhQaCBoMGdgZ3BoQGDAiGBocGigZ2BogGigYMCGwBbAEMCIkGgQZ4BnwGigZWAXYGSQZ9BnsGTAZ7Bk8GiwZ6Bn0GjgZ8BosGlAaMBo0GlwaRBqwGkwaLBowGkgaOBosGlgZ/Bo4GGQiaBqcGmgabBpcGngafBpsGnQaWBpIGqwaZBp0GoQaUBpUGoAaYBpQGXAZjBp8GpQarBp0GDwimBpoGpAaYBqAGXQacBpcGmwZUBlUGmAaTBpQGjQZ9BkkGPAZYBpUGogaVBlgGnAaRBpcGXQZeBpwGfwaWBo8GngavBqMGXAafBq4GrwauBp8GsgadBqQGWwZcBrUGsgalBp0GDwi5BqYGZQZZBrAGrwa1Bq4GtgakBqAGuAaiBlgGpga5Bq8GtwahBqIGWgazBrAGtAa1BrsGugZYBrEGvQa+Bq8GvAagBrcGwAbCBr8GwgbJBr8GvwbMBsEGvwbJBswGwAbOBsUGwAbFBsYGwAbGBsIGxwbIBsIGwwbEBsEGxAbNBs4GywbPBtAG0AZGBswGwwbMBkYGyAbUBskG1AZICMoGzgbRBtIGzQZqBtEGxQbSBtMGxgbTBscG1QbSBtEGsAHVBmoG0AbPBmIG8AaHB4UH7wbXBtgG9QbYBvEG3wbXBu8G3gb8BtsG3AbgBtYG2QbXBoYH5AbyBuUG8gbxBocH4wbsBusG+wbsBu0G8AbhBvIG7gb3BuEG5wbxBtoG2AbZBvEG3QaHB/EG9AbuBoUH+gbtBvMG3waGB9cG2gbZBoYH+gbzBugG9wb4BuwG6Qb5BvYG3wbpBuoG9wbjBuUG4gbmBuUGBAcFBxEHGgeIB/4GGAcKBw0HGgcQB/8GJQcUBxMHIQcKByIHJAceBxsHAgcJBxwHBwcABxAH/gYBBxAHIAcfBwgHIAccBwkHEQcQBwEHjQcXBwsHIQciBxYHHgcjBxsHGQcSBx8HGQcgBxQHHQcjBx8HHQcbByMHDwcMBxYHiweNBx0HiwcSBxkHFQcWByQHIQcMBw4HDgcKByEHLQcvBzsHQgcpB4kHSgczBzAHRAdABycHKgcrBywHKAdBBzcHQgdNBzgHNAdABz4HJwc5B00HQQc6BykHSAc8B0MHNgc+B0sHOQcnB0AHKwcwBywHiQcxB0QHMgcpBzoHiQcpBzIHOgdBByoHOgcqBy0HSgdJB0MHjgcoBzUHSwc+Bz8HPgdGBz8HOQc0BzYHQwdHB0UHNQc2B0sHSQeOB0gHNwc4B00Hjgc/B0gHVwdUB1UHZAdfB08HUAdhB1EHWQdRB2EHawdhB2wHYQdeB10HYAdqB2MHbAdcB2IHWwdYB2kHZAdaB14HZQdSBzMHZwdpB1gHUgeKB18HXgdQB1QHWwdPB1gHaAdnB2UHVAdRB1MHYgdpB2MHYAdjB2cHjwdZB2AHWwdcB10HWgdbB10HTwdbB2QHcgd+B4AHeAdyB4AHcgd4B3MHbwd5B3MHcQd9B24Hggd8B3oHfweBB34HdQduB3QHeAeAB3YHdgeAB4EHfAeBB38HfQdxB4IHdwd0B4QHcwd4B4QHdgd8B4IHfgdyB3sHgweCB3EH3AbWBocH4gbkBuYGhQeHB9YG5AbYBvUGHAf/BgAHBAcGBwUHCgcYB/8GHAcABwIHMgcuBzEHQgeJBycHQQcoByoHLQcqBywHTgc3B00HUgdlB4oHTweKB2UH+QboBtYG+QbWBuAG7wb6Bv0G7gb0Bu0G7wb7BvoGHgcIByMHIwcIBx8HBgcDB4wHAweLB4wHPAdAB0QHPgdAB0YHRwdEBzEHMAcrB0kHNQdLB44HKweOB0kHTgc2BzUHYQdmB2oHjwdgB5MHkQcHBxEHaAeTB2AHVQdTB5IH/AbqBpUH2gaQB+cGFAigB6EHrAenB54HpwesB6gHswewB6sHngetB6MHtAevB6cHoweQB5EHBgcuBwUH/AbeBuoGAwcGBwQHFAcJB/wGCQcCB9sGvga2B7UGtwe2BrwGuwa1BrYHvQe4B7YGvAe3BrgGsAazBrkHuwe8BrcGwQe+Br0GwAe9B7cHwwe3B7sHxAfAB7cHvwewBsIHyQe9Br4Hxge8B7gGwge5Bx0IxwfEB8MHuge7BsUHxAfHB8oHzge7B8YHwQfNB7YHzgfDB7sHzwe4BroGxwfQB9EHxQe2B80Hywe6Br8HvwfCB8wH1QfHB84HugfFB9QHzAcdCNIH1AfNB9cH2gfJB9YH2gfXB8EH2QfOB8YH2wfgB88H4QfVB9kH2AfbB8sH2AfMB9wHzAfSB90H3wfZB8YH5QfaB+IH5AfGB+AH3AfdBwoI3gfUB+MH6AfcB+YH5wffB+QH5wfhB98H7AflB+IH5gcKCOkH7QfvB9cH6AfrB+AH8AfuB+cH4wfXB+8H6gfjB+8HAAjiBxoIAAgECOwHngeRB5YHqAesBy4HVwerB7UHqwdVB5oHtQdWB1cHVgcvBzAHrQfpB/UH9gdvB24H+Ad7B3kH+QduB30H+gd5B/YHfwemB3oH9wd6B6YHqgf2B/kHogf8B6UHqQcXCPUH/Qf8B/8H/wcBCLIHlQcUCBMHmwelB6AHRQcxBwYHRQcGByYHMwdWBzAHTAeTB2gHoQeXBxQIPQdFByYHlgcFB6wHngenB68HrwetB54H/AcYCAEImwcVCPsHnwf5B/sHqgepB/oHswecB7EHsweSB5wHnQepBwUICgjeB+oHzwXOBdcFzgXNBdUFzQXMBdQFzAXLBdIF8wXFBcIFjwWQBZIFlgWcBZ0FnAWiBaMFrQWjBawFuwW2BbUFtQW2BbEFqQWrBbAFUAZ0BmYGQwY9BkcGPgY/BmAGBwipBlIGCAhaBlEGCQizBloG2QXQBc8FhAWDBYsFrAWjBaIFrAWyBa0FsgW2BbcFtwW2BbsFqwWpBagFpAWoBakFcgV/BXoFdAZQBksGSgZHBksGPwY+BkMGUQYHCAgIWgYICAkICQgeCLMG6QfqB/EHggaPBgsIhgaEBoUGqwYOCKoGpQYPCA4IjwYNCAsIpQYQCA8IxAcRCMAHEwgSCOEHAwgTCPQHOweoBy4HJgcTBxQImAeZB5MHEQeWB5EHTAc9B5cH2waRB5AH5waUB90G3AYVCOAG9gbgBhUIPQcmBxQIqQedB/gHswf0B7AHsQcDCPQHFgiqB58HFgifB9wGowcXCJQHAQgbCAMI/gcECAIIBQjyB50HsQeyBwEIAggBCBgIGAikBwIInQf+BwIIkgeZB5wHqAe0B6cHtQerB7QHnAeYB7IHmAf/B7IH/weYB6EHoQf9B/8H/QehB6AHoAelB/0HFQibB5UH3AafBxUIDQinBq0GqgYZCKcGDQitBgsIDwgQCLkGyAe+B8QH1gfIB8oHEgjWB9EHGwgaCBMIrQf1BxcIsweaB5IHHAjSBx0I3gfdBxwI0wccCB0IuQceCB0ItAa6Bx4IqgcWCBcImwemB6UHpAdwB20H6QfxBwUI8wewB/AH6gfvB/IHrQevB+gH7QfyB+8HBAj+B+0HrweuB/MHrgewB/MHiQaHBiAIhwaFBiAIbQGJBiMIgwaABiIIIAiDBiIInAYlCCQIbQEjCCkIkQYqCCEIIAgiCCwIVwYmCCcIJQheBisIKQgjCDAILQgqCDEIJQgrCDIIKQgwCDMIMQgkCDQIMAgvCDkIJAglCDUIJwgmCDcILgg4CDkIMQg6CDYIMwgwCDkIMggnCDsIHQMzCDkIOgg0CDwINAg1CDwIOwg3CD0IQQgyCEMIOwhECEMIVQhSCE4IJghJCFUIxwZKCEsIPggrA0UI1AZJCCYITQgzAysDTwhNCCsD1QaxATMDSwhKCFAISAjUBiYI0wbSBk0IyAZLCEkISwhSCEkIUQhOCFIIVAhMCE4INwhVCFYIVghOCEwI0wZKCMcGTwhQCEoIPghTCFAIOgg8CEAIVAhTCFoITAhUCFoIVghbCD0IWgieCEwIQAhBCF0IPwhGCEcIUQhQCFMIPghFCF4IRQhYCFkIWgg+CF4ImwM4AzsDmwM7A5oDNAMtA4UDcwOFAy0DOgMlA3ADcQNwAyUDcQMgA24DXAhfCFcIRwhhCCcDRghgCGEIIwNvA24DbwMjAz4DQQNIA0MDPwNCA0EDJwNjCEcDJwNhCGMIQghXCF8IRwNjCGcIYghfCGQIRwNnCG4IRwNOA00DRgNNA0wDRQNMA0sDRANLA0oDbwN4A3QDaghpCGwITgNuCG8IbQhsCHEIbghtCHIIbwhuCHMIVwNvCHgIcQh1CHYIcQh2CHcIcAhrCHQIcwhyCHcIbwhzCHgIVwN4CHwIdQh6CHsIdwh7CHwIewiACIEIdAh+CIIIfAiBCIYIewh6CH8IgAh/CIMIgQiFCIYIZwN8CIYIXQhDCIoIiAhdCIwIXQiKCI4IiQiNCI4IiwiPCI0IhwOIA40DhgOHA4wDiwOKA6MIiAiMCJEIjgiUCJEIjQiTCJQIjwiVCJMIlQiXCJMIkAiYCJcIlgiRCJkIkQiUCJoIiAhkCF8IoQijCKQIawiICJIIkgiWCHQIngiiCKAInQihCJ8InwikCKIIawhwCGgIoginCKAIowilCKYIpAiqCKcIigOQA64IpQipCKYIpgirCKoIZQhoCHAIpQiuCKkIYQhgCGMIXwhiCGAIsgiwCLQIoQidCJsDYghlCGMIPQiLCIkIiwg9CFsIjwhbCEwIXgidCJ4IoAioCJAInAigCJAIqAisCJgIZghlCGkIfgaOBn8GCwitBoAGrQasBoAGIgghCC0ILggtCDYINghCCDgIRghCCGAInQhZCDgDZwhmCGoIcAh5CHEIeQh9CHUIfQiCCHoIfwh6CIIItwinCKoImgiTCLYIugizCLQIuwi0CEsKlwi2CJMIvQiACIQIgwiHCL8IlgiZCMAIfgiWCMEIvgi/CIcImgjACJkIhAiDCMQIxQisCLcIrAjFCMYIuwjXCNYITApNCtcIzQjECMwIzwjQCL8IvgjBCNEI0wjhCMAI5QjWCNcI0wjSCOII0QjACOEI1QjkCN8I2AjQCOAI2gjgCNAI4wjUCM4I2gjRCOgI2QjYCOcI3AjpCOII6wjjCN8I7gjlCNcI0wjiCOkI7AjbCOMI3AjbCOwI6gjxCOEI8gjXCE4K6AjhCPEI9QjrCO8I6gjpCPQI9Qj3COwI5Aj2CO8I7QjsCPcI2QjzCPgI8AjoCP0I5wjgCPwI+wj8COAI9wj1CO8I5wj5CPMIBAnuCPII9AgCCf4IBgn0CP8IBQnyCE4K9ggDCfoI9AgGCQIJAwkMCQgJ+wj9CAkJ/wj3CAsJCwn3CPoI8wj5CAcJDQkOCfwIEAkLCQgJCgkPCfEIEgkECQUJEwkFCU8KCQnxCA8JCwkQCREJBwn8CA4JGQkGCREJBgkZCQIJEAkYCREJFQnzCBcJ8wgHCRYJFgkOCRsJGgkbCQ4JIwkQCQgJAgkdCQoJDAkeCQgJDQkJCRwJUAomCRMJHAkPCSQJHAkkCRoJJQkkCQ8JFwkWCSEJHgkSCRMJIQkbCSoJKQkqCRsJKwkkCSUJMQkeCSYJHQksCS0JLgkZCR8JGQkuCSwJMgkYCSMJHgkxCS8JJAkwCSkJGAkyCR8JKAkhCT0JLQQpBBsEKwQtBBwEKwQZBBoEGAQqBCwEDgQgBC4ELwQuBCAEPAo9CkMKSQo5CSEKOQktCSwJLQk5CToJMwk/CTEJHgQvBB0EHgQbBCkEPgkfCTIJNQkoCTsJPQlACTsJUQo/CTMJMAk6CUEJPQlBCUAJQQk9CTwJHgojChwKPglGCSEKRQlICTIJbAVtBWYFWglbCUsJUglNCVEJCgpOCUkJXwlgCWQJZgloCWEJaQlgCbsJYwlfCV4JZQlpCcAJhwWMBYsFFQAwAHcFbAlzBXQFvgV9BXoFawl3CYkFMQCEBTAAaQVnBXYFaAVsCXQFZAVsCWgFEwYUBg8GGQYhBhoGJwYhBhkGOwYtBikGLwY7BjYGZwVpBWIFbgmOAGEESgCOAMAF8wXCBXEJFQB3BRMAcwl9CXwJdgV1BWoJgQV9Bb4FggW/BQYIwAVuCW8JbQmRBZIFwgX0BXMJewWBBb4FcwnpBX0JBgh8CYIFewUjACYAkQVtCfUFeAV0BXMFbgnABY4AfwVyBb8F8gVmBHQJsgBmBPIFxwV2CewFbwlwCcEFcglqCW0JcQnCBXIJIAYwBiUGEwZjBWIFfAUmACQANgY4BjkGNwY1BjYGMQYmBiUGJgYZBiAGIQYyBi4GkgWRBY8F9QWHBXcJ9QVqCXUFlQWTBZgFlAWYBZ4FnwWhBaUFsAW0BbgFdwmGBYkFvQW6BYgAsAWrBa4FrgWrBaoFngWfBZQFcwl5BXIJfAV9BSYA2QBqBHoJ/AX/BesF/gV6CXkJBAZ7CeYFrwnsBe0FrQnpBcMFhQl8CX0JqwmsCYAJrQl/CYIJiAmNCY4JiQmLCYAJjQmHCYEJiQmACX4JkQmKCYUJlwmTCX8JggmSCX0JfwmGCZcJjwmUCYsJhgmOCZcJggl/CZMJgwmYCZEJkAmaCaoJpAmaCZAJogmXCZ0JpQmeCZoJnwmhCZkJZgT4BXQJBwaABYIFCQbEAOQA9gV1CXQJrgmHCYgJjQmQCY4JlQmTCZkJnAmeCZ8JqQmnCZsJmAmhCakJpQmPCaMJpgmnCagJqQmhCagJpgmgCacJmQmYCZIJpQmUCY8JpAmlCZoJmwmjCZEJfgmACawJgwmFCX0JsAmGCa0JigmjCY8JhwmuCasJ6wWsCasJsgmuCYgJ8QXsBbIJwwXxBbAJfAmFCbEJjAmLCZYJiwmMCYEJ+QX8Be0F/AX5BfoFjwmJCYoJfgmKCYkJrAmECX4JsQmECawJsQnqBeYF7gUEBugF5wXvBe4FeAkMBu8FaATCAAwGCwpJCbMJWAmzCUkJtgm5CckJwglYCbYJQwrHCUUKwAm7CcIJRQrHCRgKPAk9CSoJOApACkIKxAnICbgJzgnMCdUJ3AnMCdEJ1AnWCdAJ1gnbCd0J3QnfCdkJ3gnFCeQJ7wnwCfgJ8An3CfgJ/Qn7CfUJAQoOCgYKBgoOChAK+wkFCgIKEQoOCgEKQApBCkIKYwliCWEK+wkACv8J/QkFCvsJPAkpCTAJXgliCWMJNgpCCkUKNQo5Cj0KGQoaCh4KIAo6CTkJQgkgCjkJHgofCkcKRQlHCUgKVgo1Cj8KHQoSChwKOAopCigKJwpACjgKDgoRChYKMgolCigKDwoNChAKLQouCiwKKgorCi4KEgoTCicKRgpICkcJQAonChMKNQo9CjwKUQpGCj8JIwoeCkgKHQojCkYKQgpECUQKPwpBCToJQQk/CjwKRAo7CUAJPwo1CjwKSQpWCkIJQwpACTwKRgpHCT8JSApHCkUJHwpGCUcKPwkvCTEJQAoTCh0KHQo+CkAKPgodClEKUgo7CjQKUwouClcKSQohChsKUwpXClYKLQpSClcKVQobCg8KLgpTChYKGgoVCg8KOAkzCi8K6QnnCfMJ7gnpCfQJ+Qn1CfsJLQpUClgKPgpDCUEKVQoiCkkKFAoVChkKMwpUCjAKWQo3CTgJMwo4CTcJNwk2CTMKNglYClQKVAozCjYJKQpZCjgJWgpdCjoKNwpcClkKWgo5CjsKXQpbCjYKXQo2CVsKXQpeCjYJOwpSCl4KUgotClgKNwo2ClsKdAoxClQKVglSCVcJXAm2CVgJXAlJCU4JTQlSCUwJXAlPCVUJtglcCVQJtglUCQkKtAlLCSQKWgm3CbUJtwlaCUsJCAoHClMJyAnECcMJCAoJClQJuQkJCrUJLwk/CUcJPgkyCUgJKAomCicK1QnNCdMJ1QnMCc0J2AnaCdIJ5AnYCd4J5AniCdoJxQnDCboJYwm7CWAJuwljCb8JvwnECcIJvwlhCsQJYQq6CcMJxAm4CcIJSwlNCVkJ2wnaCeIJ3QnbCeMJ5gn+CeUJ8gn5CWAK6gn1CfIJ7wnpCe4J8wnnCewJ/An9CfcJ2QnXCc4J3wngCdcJNQk0CSAJIAkUCScJBAkSCQwJ7ggECQMJAQkACd0I5QjuCOQI5AjVCNYIyAi2CNIIswi6CK0IqQiyCLMIrgivCLIIrwiuCJADwgi8CMcIuAi5CLUIUgkKCkwJCgoLCkoJ0gnbCdYJvQlfCr4JyQnKCV8KzgnXCdEJ0wnSCdYJ2wniCeMJ7wnuCfAJ8glgCuwJ+glgCvkJ7QnoCfEJ9gn3Ce4JBAoGCgAK/gn6CeUJCwqzCRQKDArhCeAJDQrlCfoJDQr6Cf8JJQoyCrUJLwq5CbUJLwowCskJdAorCmIKygnjCeIJaQlkCWAJZAlpCWUJZglnCWQJYQldCWcJYQliCV4JagpmCm0KawpxCmcKcAoECmgKbAppCmsKWwlRCU0JUQlbCVMJYwpuCm8KbgpoCgQKcQpwCmcKBwpXCVEJVwkHClUJbAplCmQKbApkCmkKcgptCgIKcgpzCgMKagpyCnEKZAplCmMKbwpuCgAKAQpwCgMKDgoPChAKJgq0CSQKEgokCkoJEgoUChcKJQq3CbQJLwq1CTIKuQkvCskJdAr8CTEKMAoxCuMJEAr/CQAKEQoDCioKYgpzCgUKcwpiCgMKYgoqCgMKXAo3CVkKNgk3CVsKNgo3CkIKRAlCCkEKRAlDCTUJUAogCTQJIgknCRQJAQn4CBUJAQnmCPgI3gjmCMcIuAiBCL0IgQi4CIUIsQiGCIUIZwOGCLEIsAixCLUItQhLCkoKuQjCCEsKtwjJCMUIyQjUCMUITgpNCt0ITwoACSAJ0QnMCc4J1QnUCdAJ8QnsCecJ6AnqCesJZgpkCmMKZgppCmQKZgpqCmkKawppCmoKawpnCmwKZQpoCmMKwwiECM0I1QitCLoIxgjFCNsI3AjiCMoI0gjKCOIIzQjMCNgIywjNCNkIxwjLCN4IwgjdCE0KzAi/CNAIjwBwCWEE";
var MANNEQUIN_POSES_B64 = {
  curled: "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",
  sprawled: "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"
};
var MANNEQUIN_MORPHS = {
  curled: {
    bust: { scale: 0.090033, b64: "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" },
    hips: { scale: 0.067295, b64: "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" },
    plush: { scale: 0.042071, b64: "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" },
    masculine: { scale: 0.110986, b64: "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" }
  },
  sprawled: {
    bust: { scale: 0.090018, b64: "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" },
    hips: { scale: 0.067295, b64: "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" },
    plush: { scale: 0.042015, b64: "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" },
    masculine: { scale: 0.110986, b64: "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" }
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
  if (liveTune.poseOverride !== "auto") return liveTune.poseOverride;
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
  skinPad: 0.044,
  freezeMotion: false,
  showRibs: false,
  poseOverride: "auto"
};
var liveTune = { ...DEFAULT_TUNE };
function computeTeardropWeights(vol, hasPrey, bloatMult) {
  const totalCurve = vol.totalFrac > 3e-3 ? Math.pow(vol.totalFrac, 0.82) : 0;
  const fluidCurve = vol.nonPreyFrac > 3e-3 ? Math.pow(vol.nonPreyFrac, 0.82) : 0;
  const rawExp = hasPrey ? clamp((totalCurve * 0.88 + fluidCurve * 0.12) * bloatMult, 0, 1.55) : clamp(totalCurve * bloatMult, 0, 1.55);
  if (rawExp <= 0.45) {
    return { fullW: rawExp / 0.45, hugeW: 0 };
  }
  const u = clamp((rawExp - 0.45) / 0.55, 0, 1.45);
  return { fullW: clamp(1 - u, 0, 1), hugeW: u };
}
function buildRealMidriffMesh(vol, preyPositions, build, predHipRatio, tune = liveTune) {
  const asset = getMidriffAsset();
  const vCount = MIDRIFF_VERT_COUNT;
  const hasPrey = preyPositions.length > 0 && vol.preyProg < 0.96;
  const tightness = hasPrey ? clamp(1 - vol.preyProg * 0.84, 0.14, 1) * clamp(1 - vol.slurryRatio * 0.68, 0.22, 1) : 0;
  const skinPad = tune.skinPad + (1 - tightness) * 0.032;
  const liqLin = vol.liquidFrac > 3e-3 ? Math.pow(vol.liquidFrac, 0.82) : 0;
  const buildMorph = build === "average" ? null : asset.morphs[build];
  const hipDelta = asset.morphs.hipsWide;
  const fullDelta = asset.morphs.bellyFull;
  const hugeDelta = asset.morphs.bellyHuge;
  const hipWeight = clamp((predHipRatio - 1) * 1.35, -0.35, 1.35);
  const { fullW, hugeW } = computeTeardropWeights(vol, hasPrey, tune.bloatMult);
  const preyEnv = hasPrey ? buildPreyEnvelope(preyPositions, skinPad) : null;
  const mOrigin = preyEnv ? preyEnv.origin : [0, -0.12, 0.45];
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
    if (fullW > 5e-3) {
      px += fullDelta[i3] * fullW;
      py += fullDelta[i3 + 1] * fullW;
      pz += fullDelta[i3 + 2] * fullW;
    }
    if (hugeW > 5e-3) {
      px += hugeDelta[i3] * hugeW;
      py += hugeDelta[i3 + 1] * hugeW;
      pz += hugeDelta[i3 + 2] * hugeW;
    }
    const yNorm = (asset.basis[i3 + 1] - MIDRIFF_MIN_Y) / ySpan;
    const frontFactor = smoothstep(-0.08, 0.22, asset.basis[i3 + 2]);
    const vFactor = smoothstep(0.04, 0.18, yNorm) * smoothstep(0.97, 0.8, yNorm);
    const mask = frontFactor * vFactor * (asset.isBoundary[i] ? 0 : 1);
    bellyMask[i] = mask;
    if (liqLin > 0.05 && mask > 0.01) {
      py -= liqLin * 0.055 * mask;
    }
    if (preyEnv && tightness > 0.06 && mask > 0.03) {
      const rel = [px - mOrigin[0], py - mOrigin[1], pz - mOrigin[2]];
      const rBase = vLen(rel);
      if (rBase > 1e-4) {
        const dir = [rel[0] / rBase, rel[1] / rBase, rel[2] / rBase];
        const rHit = samplePreyEnvelope(preyEnv, dir);
        if (rHit > 0) {
          const rPush = smax(rBase, rHit, 0.095);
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
uniform vec3 uModelOffset;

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

  vec3 centered = p - uModelOffset;
  float c = cos(uYaw), s = sin(uYaw);
  vec3 rp = vec3(centered.x * c + centered.z * s, centered.y, -centered.x * s + centered.z * c);
  vec3 rn = normalize(vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c));

  vWorldPos = p;
  vNorm = rn;
  vAo = aAo;
  vStretch = aStretch;
  vEdgeFade = aEdgeFade;

  float camZ = 2.75;
  float nearP = 0.35;
  float farP = 7.5;
  float fovScale = 2.25 * uZoom;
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
uniform float uLiqY;
uniform float uShowRibs;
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

  if (uShowRibs > 0.5 && vWorldPos.z > -0.02) {
    // Sketch-matched costal arch guide showing where the lower ribcage ends (high center sternum, curving down flanks)
    float ribY = 0.44 - 1.75 * vWorldPos.x * vWorldPos.x;
    float dRib = abs(vWorldPos.y - ribY);
    float ribLine = smoothstep(0.022, 0.005, dRib) * smoothstep(-0.02, 0.08, vWorldPos.z) * smoothstep(0.46, 0.34, abs(vWorldPos.x));
    vec3 ribCol = vec3(1.0, 0.24, 0.22);
    if (uPassMode > 1.5) {
      float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.014 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.010;
      float liqY = uLiqY + wave;
      float cavityMask = smoothstep(-0.14, 0.14, vWorldPos.z);
      vec3 acidCol = mix(vec3(0.16, 0.84, 0.56), vec3(0.86, 0.62, 0.24), clamp(uSlurry, 0.0, 1.0));
      bool isBack = uPassMode < 2.5;
      if (vWorldPos.y < liqY && cavityMask > 0.05 && (uFill > 0.02 || uAcid > 0.3)) {
        float surf = exp(-abs(vWorldPos.y - liqY) * 28.0);
        vec3 liq = mix(acidCol, shaded, fresnel * 0.35) + vec3(0.68, 0.98, 0.84) * surf * 0.42;
        float baseA = isBack ? 0.07 : (0.09 + fresnel * 0.48);
        float liqA = isBack ? 0.20 : (0.34 + fresnel * 0.28);
        vec3 colOut = mix(mix(shaded, liq, cavityMask), ribCol, ribLine * 0.9);
        float aOut = max(mix(baseA, liqA, cavityMask) * vEdgeFade, ribLine * (isBack ? 0.1 : 0.85));
        gl_FragColor = vec4(colOut, aOut);
      } else {
        vec3 rimCol = mix(shaded, uSkinLight, 0.35);
        vec3 colOut = mix(rimCol, ribCol, ribLine * 0.9);
        float aOut = max((isBack ? 0.07 : (0.09 + fresnel * 0.48)) * vEdgeFade, ribLine * (isBack ? 0.1 : 0.85));
        gl_FragColor = vec4(colOut, aOut);
      }
      return;
    }
    shaded = mix(shaded, ribCol, ribLine * 0.85);
  }

  if (uPassMode > 1.5) {
    float wave = sin(vWorldPos.x * 10.0 + uTime * 3.0) * 0.014 + cos(vWorldPos.z * 8.0 - uTime * 2.2) * 0.010;
    float liqY = uLiqY + wave;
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
  const locModelOffset = u("uModelOffset");
  const locSkinL = u("uSkinLight");
  const locSkinM = u("uSkinMid");
  const locSkinD = u("uSkinDark");
  const locPreyTint = u("uPreyTint");
  const locFill = u("uFill");
  const locSlurry = u("uSlurry");
  const locAcid = u("uAcid");
  const locLiqY = u("uLiqY");
  const locShowRibs = u("uShowRibs");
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
  let modelOffset = [0, 0, 0];
  let autoZoom = 1;
  let liqYWorld = -0.2;
  const rebuildMeshes = () => {
    for (const md of mannequinDraws) deleteGlMesh(gl, md.mesh);
    deleteGlMesh(gl, bellyGl);
    mannequinDraws = [];
    bellyGl = null;
    let totalPreySolidL = 0;
    let weightedProgSum = 0;
    maxStruggle = 0;
    for (const { item, remL } of activePrey) {
      totalPreySolidL += remL;
      weightedProgSum += clamp(item.progress / 100, 0, 1) * remL;
      if (item.lifeState !== "dead" && !item.sleeping && !item.hold) {
        maxStruggle = Math.max(maxStruggle, clamp(0.25 + item.struggleRate / 18, 0.2, 1));
      }
    }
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
    const hasPrey = activePrey.length > 0 && preyProg < 0.96;
    const { fullW, hugeW } = computeTeardropWeights(volBreakdown, hasPrey, liveTune.bloatMult);
    const preyPositionArrays = [];
    const scales = activePrey.map(
      (e) => clamp(Math.cbrt(e.remL / 58) * 1.14 * liveTune.scaleMult, 0.28, 2.25)
    );
    const avgScale = scales.length ? scales.reduce((a, b) => a + b, 0) / scales.length : 1;
    const cavityZ = 0.2 + fullW * 0.24 + hugeW * 0.62;
    const cavityY = -0.04 - fullW * 0.05 - hugeW * 0.22;
    activePrey.forEach((entry, idx) => {
      const { item } = entry;
      const sc = scales[idx];
      const baseZ = cavityZ + liveTune.zOffset;
      const depthShift = ((item.depthPct ?? 50) - 50) / 340;
      const depthY = cavityY + clamp(depthShift, -0.14, 0.14) + liveTune.yOffset;
      let offset = [0, depthY, baseZ];
      if (activePrey.length === 2) {
        const spreadX = 0.22 * avgScale;
        offset = [idx === 0 ? -spreadX : spreadX, depthY, baseZ + (idx === 0 ? 0.04 : -0.03)];
      } else if (activePrey.length >= 3) {
        const spreadX = 0.25 * avgScale;
        if (idx === 0) offset = [0, depthY + 0.09 * avgScale, baseZ + 0.06];
        else if (idx === 1) offset = [-spreadX, depthY - 0.05 * avgScale, baseZ - 0.03];
        else offset = [spreadX, depthY - 0.05 * avgScale, baseZ - 0.03];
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
    const bellyMeshData = buildRealMidriffMesh(volBreakdown, preyPositionArrays, resolvedBuild, predHipRatio, liveTune);
    let minX = 1e9, maxX = -1e9;
    let minY = 1e9, maxY = -1e9;
    let minZ = 1e9, maxZ = -1e9;
    const bp = bellyMeshData.positions;
    for (let i = 0; i < bp.length; i += 3) {
      const x = bp[i], y = bp[i + 1], z = bp[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    modelOffset = [0, (minY + maxY) * 0.5, (minZ + maxZ) * 0.42];
    const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
    autoZoom = clamp(1.18 / Math.max(1.05, span), 0.58, 1.04);
    const liqFrac = clamp(state.acid / 100 * 0.34 + clamp(fillFrac, 0, 1.1) * 0.46, 0.08, 0.86);
    liqYWorld = minY + (maxY - minY) * (0.14 + liqFrac * 0.62);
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
    const motionBtn = document.createElement("button");
    motionBtn.type = "button";
    motionBtn.className = `bt2-btn${liveTune.freezeMotion ? " primary" : ""}`;
    motionBtn.style.cssText = "padding:2px 7px;font-size:10px;";
    motionBtn.textContent = liveTune.freezeMotion ? "\u25B6 Motion" : "\u23F8 Still";
    motionBtn.title = "Toggle breathing, struggle & jiggle motion";
    motionBtn.addEventListener("click", () => {
      liveTune.freezeMotion = !liveTune.freezeMotion;
      motionBtn.classList.toggle("primary", liveTune.freezeMotion);
      motionBtn.textContent = liveTune.freezeMotion ? "\u25B6 Motion" : "\u23F8 Still";
      if (liveTune.freezeMotion) jiggle = 0;
    });
    const ribsBtn = document.createElement("button");
    ribsBtn.type = "button";
    ribsBtn.className = `bt2-btn${liveTune.showRibs ? " primary" : ""}`;
    ribsBtn.style.cssText = "padding:2px 7px;font-size:10px;";
    ribsBtn.textContent = "Ribs";
    ribsBtn.title = "Show lower ribcage / costal-arch guide line";
    ribsBtn.addEventListener("click", () => {
      liveTune.showRibs = !liveTune.showRibs;
      ribsBtn.classList.toggle("primary", liveTune.showRibs);
    });
    const poseLabel = () => liveTune.poseOverride === "curled" ? "Out" : liveTune.poseOverride === "sprawled" ? "In" : "Auto";
    const poseBtn = document.createElement("button");
    poseBtn.type = "button";
    poseBtn.className = `bt2-btn${liveTune.poseOverride !== "auto" ? " primary" : ""}`;
    poseBtn.style.cssText = "padding:2px 7px;font-size:10px;";
    poseBtn.textContent = `Face: ${poseLabel()}`;
    poseBtn.title = "Switch fetal pose facing out / facing in";
    poseBtn.addEventListener("click", () => {
      liveTune.poseOverride = liveTune.poseOverride === "auto" ? "curled" : liveTune.poseOverride === "curled" ? "sprawled" : "auto";
      poseBtn.textContent = `Face: ${poseLabel()}`;
      poseBtn.classList.toggle("primary", liveTune.poseOverride !== "auto");
      rebuildMeshes();
    });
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
    const quickRow = document.createElement("div");
    quickRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;";
    quickRow.append(poseBtn, ribsBtn, motionBtn, copyBtn, resetBtn);
    readout.style.flexDirection = "column";
    readout.style.alignItems = "stretch";
    readout.append(readoutText, quickRow);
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
      motionBtn.classList.remove("primary");
      motionBtn.textContent = "\u23F8 Still";
      ribsBtn.classList.remove("primary");
      poseBtn.classList.remove("primary");
      poseBtn.textContent = "Face: Auto";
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
    gl.uniform1f(locZoom, curZoom * autoZoom);
    gl.uniform1f(locAspect, canvas.width / Math.max(1, canvas.height));
    gl.uniform1f(locTime, liveTune.freezeMotion ? 0 : sec);
    gl.uniform1f(locJiggle, liveTune.freezeMotion ? 0 : jiggle);
    gl.uniform1f(locStruggle, liveTune.freezeMotion ? 0 : maxStruggle);
    gl.uniform3f(locModelOffset, modelOffset[0], modelOffset[1], modelOffset[2]);
    gl.uniform3f(locSkinL, skinL[0], skinL[1], skinL[2]);
    gl.uniform3f(locSkinM, skinM[0], skinM[1], skinM[2]);
    gl.uniform3f(locSkinD, skinD[0], skinD[1], skinD[2]);
    gl.uniform1f(locFill, fillFrac);
    gl.uniform1f(locSlurry, clamp(t.slurryRatio, 0, 1));
    gl.uniform1f(locAcid, clamp(state.acid / 100, 0, 1));
    gl.uniform1f(locLiqY, liqYWorld);
    gl.uniform1f(locShowRibs, liveTune.showRibs ? 1 : 0);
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
