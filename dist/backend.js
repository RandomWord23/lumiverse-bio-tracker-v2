// src/shared/defaults.ts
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
function hydrateItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.map((i) => {
    const depth = i.depth ?? "middle";
    const depthPct = typeof i.depthPct === "number" ? clamp(i.depthPct, 0, 100) : depth === "bottom" ? 18 : depth === "top" ? 82 : 50;
    return {
      ...i,
      initialVolume: typeof i.initialVolume === "number" ? i.initialVolume : i.volume,
      remainsFraction: typeof i.remainsFraction === "number" ? i.remainsFraction : i.type === "Prey" ? 0.08 : 0,
      effect: i.effect ?? "none",
      hold: Boolean(i.hold),
      entry: i.entry ?? "head-first",
      posture: i.posture ?? (i.entry === "feet-first" ? "crouched" : "curled"),
      depth,
      depthPct,
      submersion: typeof i.submersion === "number" ? i.submersion : 0,
      headSubmerged: Boolean(i.headSubmerged),
      lifeState: i.lifeState ?? (i.type === "Prey" ? "alert" : "dead"),
      sleeping: Boolean(i.sleeping),
      breath: typeof i.breath === "number" ? i.breath : 100,
      arousal: typeof i.arousal === "number" ? i.arousal : 0,
      orgasmCount: typeof i.orgasmCount === "number" ? i.orgasmCount : 0,
      gear: Array.isArray(i.gear) ? i.gear.map((g) => ({ ...g, zone: normalizeGearZone(g.zone) })) : [],
      zones: i.zones ? {
        head: i.zones.head ?? 100,
        torso: i.zones.torso ?? 100,
        arms: i.zones.arms ?? i.zones.torso ?? 100,
        pelvis: i.zones.pelvis ?? i.zones.torso ?? 100,
        legs: i.zones.legs ?? 100,
        feet: i.zones.feet ?? i.zones.legs ?? 100
      } : { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
      morale: i.morale ?? (i.willingness === "willing" || i.willingness === "eager" ? "Calm / Content" : "Defiant")
    };
  });
}
function hydrateState(raw) {
  const base = createDefaultState();
  if (!raw || raw.version !== 2) return base;
  const rawChar = raw.character ?? {};
  const character = {
    ...createDefaultCharacter(),
    ...rawChar,
    wornGear: Array.isArray(rawChar.wornGear) ? rawChar.wornGear.map((g) => ({ ...g, zone: normalizeGearZone(g.zone) })) : [],
    // Migrate legacy string ballsSize if present
    ballsSize: typeof rawChar.ballsSize === "number" ? rawChar.ballsSize : 2
  };
  const items = hydrateItems(raw.items);
  const smallIntestineGear = Array.isArray(raw.smallIntestineGear) ? raw.smallIntestineGear.map((t) => ({ transitPct: t.transitPct ?? 0, item: { ...t.item } })) : [];
  const colonRemains = Array.isArray(raw.colonRemains) ? raw.colonRemains.map((r) => ({ ...r })) : [];
  const colonGear = Array.isArray(raw.colonGear) ? raw.colonGear.map((g) => ({ ...g })) : [];
  const activeActorId = typeof raw.activeActorId === "string" && raw.activeActorId ? raw.activeActorId : "player";
  let actors;
  if (Array.isArray(raw.actors) && raw.actors.length > 0) {
    actors = raw.actors.map((a) => ({
      ...createDefaultActor(a.id || "player", a.role === "npc" ? "npc" : "player"),
      ...a,
      character: {
        ...createDefaultCharacter(),
        ...a.character ?? {},
        wornGear: Array.isArray(a.character?.wornGear) ? a.character.wornGear.map((g) => ({ ...g, zone: normalizeGearZone(g.zone) })) : []
      },
      items: hydrateItems(a.items),
      smallIntestineGear: Array.isArray(a.smallIntestineGear) ? a.smallIntestineGear.map((t) => ({ transitPct: t.transitPct ?? 0, item: { ...t.item } })) : [],
      colonRemains: Array.isArray(a.colonRemains) ? a.colonRemains.map((r) => ({ ...r })) : [],
      colonGear: Array.isArray(a.colonGear) ? a.colonGear.map((g) => ({ ...g })) : [],
      acid2: typeof a.acid2 === "number" ? a.acid2 : 35,
      slurry2L: typeof a.slurry2L === "number" ? a.slurry2L : 0,
      tempC: typeof a.tempC === "number" ? a.tempC : 37,
      digestedLog: Array.isArray(a.digestedLog) ? a.digestedLog.map((d) => ({ ...d })) : [],
      colonClenching: Boolean(a.colonClenching),
      colonGasL: typeof a.colonGasL === "number" ? a.colonGasL : 0,
      holdStrain: typeof a.holdStrain === "number" ? a.holdStrain : 0,
      upperSlipRisk: typeof a.upperSlipRisk === "number" ? a.upperSlipRisk : 0,
      lowerSlipRisk: typeof a.lowerSlipRisk === "number" ? a.lowerSlipRisk : 0,
      wasteConsistency: a.wasteConsistency ?? "normal",
      arousal: typeof a.arousal === "number" ? a.arousal : 0,
      sensitivity: typeof a.sensitivity === "number" ? a.sensitivity : 1,
      edgeLock: Boolean(a.edgeLock),
      climaxCount: typeof a.climaxCount === "number" ? a.climaxCount : 0,
      pregnant: Boolean(a.pregnant),
      pregCount: typeof a.pregCount === "number" ? a.pregCount : 1,
      pregProgress: typeof a.pregProgress === "number" ? a.pregProgress : 0,
      pregFluidL: typeof a.pregFluidL === "number" ? a.pregFluidL : 0,
      eggs: a.eggs ? { ...a.eggs } : null,
      inflateGasL: typeof a.inflateGasL === "number" ? a.inflateGasL : 0,
      inflateLiquidL: typeof a.inflateLiquidL === "number" ? a.inflateLiquidL : 0,
      inflatePressure: typeof a.inflatePressure === "number" ? a.inflatePressure : 0,
      anatomy: { ...createDefaultAnatomy(), ...a.anatomy ?? {} }
    }));
  } else {
    actors = [
      {
        ...createDefaultActor("player", "player"),
        character,
        activity: raw.activity ?? "normal",
        capacityRatio: raw.capacityRatio ?? 1.2,
        acid: raw.acid ?? 25,
        acidPotency: raw.acidPotency ?? 1,
        slurryL: raw.slurryL ?? 0,
        gasL: raw.gasL ?? 0,
        airL: raw.airL ?? 2,
        oxygenPct: raw.oxygenPct ?? 100,
        alcoholBoost: raw.alcoholBoost ?? 0,
        indigestion: raw.indigestion ?? 0,
        suppressing: Boolean(raw.suppressing),
        sleeping: Boolean(raw.sleeping),
        smallIntestineL: raw.smallIntestineL ?? 0,
        smallIntestineGear,
        colonWasteL: raw.colonWasteL ?? 0,
        colonGasL: raw.colonGasL ?? 0,
        colonRemains,
        colonGear,
        colonClenching: Boolean(raw.colonClenching),
        holdStrain: raw.holdStrain ?? 0,
        wasteConsistency: raw.wasteConsistency ?? "normal",
        upperSlipRisk: raw.upperSlipRisk ?? 0,
        lowerSlipRisk: raw.lowerSlipRisk ?? 0,
        wombCapacity: raw.wombCapacity ?? 40,
        ballsCapacity: raw.ballsCapacity ?? 30,
        ballsFluidL: raw.ballsFluidL ?? 0,
        totalDigestedVol: raw.totalDigestedVol ?? 0,
        items
      }
    ];
  }
  const hydrated = {
    ...base,
    ...raw,
    activeActorId,
    actors,
    character,
    items,
    smallIntestineGear,
    colonRemains,
    colonGear,
    anatomy: { ...createDefaultAnatomy(), ...raw.anatomy ?? {} },
    pendingActions: Array.isArray(raw.pendingActions) ? raw.pendingActions.map((a) => ({ ...a })) : [],
    recentEvents: Array.isArray(raw.recentEvents) ? [...raw.recentEvents] : []
  };
  return syncActiveActorToRoster(hydrated);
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
function depthToPct(depth) {
  if (depth === "bottom") return 18;
  if (depth === "top") return 82;
  return 50;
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

// src/backend/patch.ts
var VALID_ORGANS = /* @__PURE__ */ new Set(["stomach", "womb", "balls"]);
var VALID_TYPES = /* @__PURE__ */ new Set(["Food", "Drink", "Prey", "Object", "Fluid"]);
var VALID_WILL = /* @__PURE__ */ new Set(["eager", "willing", "reluctant", "fighting"]);
var VALID_ENTRY = /* @__PURE__ */ new Set(["head-first", "feet-first"]);
var VALID_POSTURE = /* @__PURE__ */ new Set(["curled", "inverted", "folded", "crouched", "sprawled", "upright"]);
var VALID_DEPTH = /* @__PURE__ */ new Set(["bottom", "middle", "top"]);
var VALID_GEAR_MAT = /* @__PURE__ */ new Set(["cloth", "leather", "metal", "plastic", "silicone", "magic"]);
var VALID_SKIN = /* @__PURE__ */ new Set([
  "fair",
  "light",
  "warm",
  "tan",
  "olive",
  "brown",
  "deep",
  "pale",
  "leaf",
  "crimson",
  "tawny",
  "obsidian",
  "slime",
  "custom"
]);
var VALID_BODY_TYPE = /* @__PURE__ */ new Set(["humanoid", "feral", "serpentine", "plant", "slime"]);
var VALID_BELLY_BUILD = /* @__PURE__ */ new Set(["auto", "petite", "average", "athletic", "muscular", "soft", "fat"]);
var VALID_BUST_SHAPE = /* @__PURE__ */ new Set(["auto", "perky", "natural", "heavy", "pendulous"]);
var VALID_GROWTH = /* @__PURE__ */ new Set(["balanced", "pear", "bust", "all-around"]);
var VALID_VENT_ATT = /* @__PURE__ */ new Set(["prim", "neutral", "shameless"]);
var VALID_PENIS_TYPE = /* @__PURE__ */ new Set(["human", "canine", "equine", "feline", "draconic", "demonic", "tentacle"]);
var VALID_PENIS_STATE = /* @__PURE__ */ new Set(["soft", "half-hard", "hard", "engorged"]);
var VALID_PENIS_CUT = /* @__PURE__ */ new Set(["uncut", "cut"]);
var VALID_EFFECTS = /* @__PURE__ */ new Set([
  "none",
  "alcohol",
  "water",
  "spicy",
  "soothing",
  "fatty",
  "sedative"
]);
var VALID_ACTIVITY = /* @__PURE__ */ new Set(["resting", "normal", "active", "strenuous"]);
var VALID_ACTIONS = /* @__PURE__ */ new Set([
  "rub",
  "squeeze",
  "burp",
  "swallowAir",
  "flex",
  "crush",
  "expelColon",
  "passChamber",
  "secreteNectar",
  "constrictPod",
  "formAirBubble",
  "constrictCoils",
  "thrash",
  "pushUp",
  "settle",
  "flip",
  "pressOut",
  "massage",
  "masturbate",
  "gaspAir",
  "tease"
]);
var PATCH_TAG_RE = /<bio_patch>([\s\S]*?)<\/bio_patch>/gi;
var TYPE_CANON = {
  food: "Food",
  drink: "Drink",
  prey: "Prey",
  object: "Object",
  fluid: "Fluid"
};
var DEFAULT_VOL = {
  Prey: 55,
  Food: 0.5,
  Drink: 0.4,
  Object: 0.2,
  Fluid: 0.5
};
function inferZoneFromName(name) {
  const s = name.toLowerCase();
  if (/\b(plugs?|buttplugs?|beads?|vibrators?|dildos?|eggs?|internal)\b/.test(s)) return "internal";
  if (/\b(hats?|caps?|beanies?|hoods?|glasses|goggles|visors?|crowns?|tiaras?|headbands?|blindfolds?|earrings?|hairpins?|ribbons?|bows?|helmets?)\b/.test(s)) return "head";
  if (/\b(chokers?|collars?|necklaces?|scarfs?|scarves|ties?|bowties?|pendants?|amulets?|lanyards?)\b/.test(s)) return "neck";
  if (/\b(backpacks?|packs?|capes?|cloaks?|quivers?|wings?|bags?|satchels?)\b/.test(s)) return "back";
  if (/\b(jackets?|coats?|hoodies?|cardigans?|blazers?|vests?|parkas?|trench(?:coat)?s?|armor|cuirass|breastplates?|robes?|sweaters?)\b/.test(s)) return "outerwear";
  if (/\b(bras?|bralettes?|binders?|pasties|corsets?|bustiers?)\b/.test(s)) return "underwear_top";
  if (/\b(gloves?|gauntlets?|mittens?|bracelets?|bangles?|cuffs?|watches?|rings?|wristbands?)\b/.test(s)) return "hands";
  if (/\b(panties|panty|boxers?|briefs?|thongs?|g-strings?|lingerie|underwear|undies|garters?|bikini bottoms?)\b/.test(s)) return "underwear_bottom";
  if (/\b(socks?|stockings?|tights|thigh-highs?|knee-highs?|hose|pantyhose|legwarmers?)\b/.test(s)) return "socks";
  if (/\b(shoes?|boots?|sneakers?|heels?|sandals?|slippers?|loafers?|flats?|stilettos?|pumps?|greaves?)\b/.test(s)) return "shoes";
  if (/\b(pants?|jeans|trousers?|shorts|skirts?|leggings|sweatpants|joggers|kilts?|cargos?)\b/.test(s)) return "bottoms";
  if (/\b(shirts?|tees?|t-shirts?|tops?|blouses?|tanks?|crops?|tunics?|dresses?|jerseys?|polos?|camisoles?|bodysuits?|jumpsuits?)\b/.test(s)) return "top";
  return "accessory";
}
function inferMaterialFromName(name) {
  const s = name.toLowerCase();
  if (/\b(magic|enchanted|runed?|arcane|cursed|mithril)\b/.test(s)) return "magic";
  if (/\b(silicone|rubber|latex)\b/.test(s)) return "silicone";
  if (/\b(metal|steel|iron|silver|gold|brass|copper|chains?|buckles?|armor|plate|mail|rings?|piercings?|watches?|glasses|pendants?|keys?|swords?|daggers?)\b/.test(s)) return "metal";
  if (/\b(plastic|vinyl|acrylic|nylon|pvc)\b/.test(s)) return "plastic";
  if (/\b(leather|suede|boots?|belts?|holsters?|saddles?|collars?)\b/.test(s)) return "leather";
  return "cloth";
}
function parseOutfitTextToGear(outfit) {
  const parts = outfit.split(/[,;\n]+|\band\b/gi).map((p) => p.replace(/^(?:a|an|some|wearing|wears|pair of)\s+/i, "").trim()).filter((p) => p.length >= 2 && !/^(?:none|nude|naked|nothing|unclothed)$/i.test(p));
  return parts.slice(0, 14).map((p) => {
    const name = p.slice(0, 60);
    return {
      name,
      zone: inferZoneFromName(name),
      material: inferMaterialFromName(name),
      volume: 0.25
    };
  });
}
function normalizeGearList(raw) {
  const out = [];
  for (const entry of asArray(raw)) {
    if (typeof entry === "string" && entry.trim()) {
      out.push({ name: entry.trim().slice(0, 60) });
      continue;
    }
    if (!entry || typeof entry !== "object") continue;
    const e = entry;
    const name = shortStr(e.name, 60);
    if (!name) continue;
    const item = { name };
    const matRaw = typeof e.material === "string" ? e.material.trim().toLowerCase() : "";
    if (VALID_GEAR_MAT.has(matRaw)) item.material = matRaw;
    if (typeof e.zone === "string" && e.zone.trim()) {
      item.zone = normalizeGearZone(e.zone, "top");
    }
    const intVal = parseNum(e.integrity);
    if (intVal !== null) item.integrity = clamp(intVal, 0, 100);
    const volVal = parseNum(e.volume);
    if (volVal !== null && volVal > 0) item.volume = clamp(volVal, 0.02, 20);
    out.push(item);
  }
  return out;
}
function parseNum(val) {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const m = /-?\d+(?:\.\d+)?/.exec(val.trim());
    if (m) {
      const n = Number(m[0]);
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}
function asArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === "object") return [val];
  return [];
}
function shortStr(val, max) {
  if (typeof val !== "string") return void 0;
  const s = val.trim();
  return s ? s.slice(0, max) : void 0;
}
function parseRelaxedJson(raw) {
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace <= firstBrace) return null;
  cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function extractJsonPatches(content) {
  const patches = [];
  const cleanedContent = content.replace(PATCH_TAG_RE, (_match, inner) => {
    const obj = parseRelaxedJson(inner);
    if (obj) {
      const patch = normalizePatch(obj);
      if (patch) patches.push(patch);
    }
    return "";
  }).replace(/\n{3,}/g, "\n\n").trimEnd();
  return { patches, cleanedContent };
}
function addMinutesToClock(clock, minutes) {
  const cur = parseClock(clock) ?? 12;
  const totalMins = Math.round(cur * 60 + clamp(minutes, 1, 1440)) % 1440;
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
var VALID_PUSSY = /* @__PURE__ */ new Set(["calm", "aroused", "soaked", "creampied"]);
var VALID_WOMB = /* @__PURE__ */ new Set(["empty", "ovulating", "entering", "flooding", "bloated"]);
var VALID_MOUTH = /* @__PURE__ */ new Set(["closed", "parted", "tongue-out", "wide-open", "cum-filled"]);
var VALID_SHAFT = /* @__PURE__ */ new Set(["up", "down", "side"]);
var VALID_EGG_SHELL = /* @__PURE__ */ new Set(["soft-gel", "leathery", "hard"]);
function normalizeBodyInput(raw) {
  const src = raw.body && typeof raw.body === "object" && !Array.isArray(raw.body) ? raw.body : {};
  const out = {};
  const ar = parseNum(src.arousal ?? raw.arousal);
  if (ar !== null) out.arousal = clamp(Math.round(ar), 0, 100);
  if (typeof (src.edgeLock ?? raw.edgeLock) === "boolean") out.edgeLock = Boolean(src.edgeLock ?? raw.edgeLock);
  if (typeof (src.pregnant ?? raw.pregnant) === "boolean") out.pregnant = Boolean(src.pregnant ?? raw.pregnant);
  const pc = parseNum(src.pregCount ?? raw.pregCount);
  if (pc !== null) out.pregCount = Math.max(1, Math.min(20, Math.round(pc)));
  const pp = parseNum(src.pregProgress ?? raw.pregProgress);
  if (pp !== null) out.pregProgress = clamp(pp, 0, 100);
  const ig = parseNum(src.inflateGasL ?? raw.inflateGasL);
  if (ig !== null) out.inflateGasL = clamp(ig, 0, 200);
  const il = parseNum(src.inflateLiquidL ?? raw.inflateLiquidL);
  if (il !== null) out.inflateLiquidL = clamp(il, 0, 200);
  const rawEggs = src.eggs !== void 0 ? src.eggs : raw.eggs;
  if (rawEggs === null) {
    out.eggs = null;
  } else if (rawEggs && typeof rawEggs === "object" && !Array.isArray(rawEggs)) {
    const e = rawEggs;
    const count = parseNum(e.count);
    const unitVolumeL = parseNum(e.unitVolumeL);
    const incubatingPct = parseNum(e.incubatingPct);
    const shellRaw = typeof e.shell === "string" ? e.shell.trim().toLowerCase() : "";
    out.eggs = {
      ...count !== null ? { count: Math.max(0, Math.round(count)) } : {},
      ...unitVolumeL !== null ? { unitVolumeL: clamp(unitVolumeL, 0.05, 20) } : {},
      ...incubatingPct !== null ? { incubatingPct: clamp(incubatingPct, 0, 100) } : {},
      ...VALID_EGG_SHELL.has(shellRaw) ? { shell: shellRaw } : {}
    };
  }
  const rawAnat = src.anatomy && typeof src.anatomy === "object" && !Array.isArray(src.anatomy) ? src.anatomy : raw.anatomy && typeof raw.anatomy === "object" && !Array.isArray(raw.anatomy) ? raw.anatomy : {};
  const anat = {};
  const pluggedVal = rawAnat.plugged ?? src.plugged ?? raw.plugged;
  if (typeof pluggedVal === "boolean") anat.plugged = pluggedVal;
  if (typeof rawAnat.bustFlush === "boolean") anat.bustFlush = rawAnat.bustFlush;
  if (typeof rawAnat.bustMilk === "boolean") anat.bustMilk = rawAnat.bustMilk;
  if (typeof rawAnat.assSpread === "boolean") anat.assSpread = rawAnat.assSpread;
  if (typeof rawAnat.assSlapped === "boolean") anat.assSlapped = rawAnat.assSlapped;
  if (typeof rawAnat.assSlick === "boolean") anat.assSlick = rawAnat.assSlick;
  if (typeof rawAnat.assCream === "boolean") anat.assCream = rawAnat.assCream;
  const ps = typeof rawAnat.pussyState === "string" ? rawAnat.pussyState.trim().toLowerCase() : "";
  if (VALID_PUSSY.has(ps)) anat.pussyState = ps;
  const ws = typeof rawAnat.wombState === "string" ? rawAnat.wombState.trim().toLowerCase() : "";
  if (VALID_WOMB.has(ws)) anat.wombState = ws;
  const ms = typeof rawAnat.mouthState === "string" ? rawAnat.mouthState.trim().toLowerCase() : "";
  if (VALID_MOUTH.has(ms)) anat.mouthState = ms;
  const sa = typeof rawAnat.shaftAngle === "string" ? rawAnat.shaftAngle.trim().toLowerCase() : "";
  if (VALID_SHAFT.has(sa)) anat.shaftAngle = sa;
  if (Object.keys(anat).length > 0) out.anatomy = anat;
  return Object.keys(out).length > 0 ? out : void 0;
}
function normalizePatch(raw) {
  const patch = {};
  let hasAnything = false;
  const actorTarget = shortStr(raw.actor, 60);
  if (actorTarget) {
    patch.actor = actorTarget;
    hasAnything = true;
  }
  if (typeof raw.inScene === "boolean") {
    patch.inScene = raw.inScene;
    hasAnything = true;
  }
  if (typeof raw.time === "string" && parseClock(raw.time) !== null) {
    patch.time = raw.time.trim();
    hasAnything = true;
  }
  const advMins = parseNum(raw.advanceMinutes);
  if (advMins !== null && advMins > 0) {
    patch.advanceMinutes = clamp(advMins, 1, 1440);
    hasAnything = true;
  }
  if (typeof raw.activity === "string" && VALID_ACTIVITY.has(raw.activity)) {
    patch.activity = raw.activity;
    hasAnything = true;
  }
  if (typeof raw.suppressing === "boolean") {
    patch.suppressing = raw.suppressing;
    hasAnything = true;
  }
  if (typeof raw.sleeping === "boolean") {
    patch.sleeping = raw.sleeping;
    hasAnything = true;
  }
  if (typeof raw.colonClenching === "boolean") {
    patch.colonClenching = raw.colonClenching;
    hasAnything = true;
  }
  const body = normalizeBodyInput(raw);
  if (body) {
    patch.body = body;
    hasAnything = true;
  }
  const note = shortStr(raw.note, 200);
  if (note) {
    patch.note = note;
    hasAnything = true;
  }
  if (raw.character && typeof raw.character === "object" && !Array.isArray(raw.character)) {
    const c = raw.character;
    const out = {};
    if (typeof c.name === "string") out.name = c.name.trim().slice(0, 80);
    if (typeof c.species === "string") out.species = c.species.trim().slice(0, 40);
    const btRaw = typeof c.bodyType === "string" ? c.bodyType.trim().toLowerCase() : "";
    if (VALID_BODY_TYPE.has(btRaw)) out.bodyType = btRaw;
    const sc = parseNum(c.stomachCount);
    if (sc === 1 || sc === 2) out.stomachCount = sc;
    if (Array.isArray(c.stomachNames) && c.stomachNames.length >= 2) {
      const s0 = shortStr(c.stomachNames[0], 30) || "Upper Stomach";
      const s1 = shortStr(c.stomachNames[1], 30) || "Lower Stomach";
      out.stomachNames = [s0, s1];
    }
    if (typeof c.gender === "string") out.gender = c.gender.trim().slice(0, 30);
    if (typeof c.pronouns === "string") out.pronouns = c.pronouns.trim().slice(0, 30);
    if (typeof c.age === "string" || typeof c.age === "number") out.age = String(c.age).trim().slice(0, 20);
    if (typeof c.hair === "string") out.hair = c.hair.trim().slice(0, 60);
    if (typeof c.eyes === "string") out.eyes = c.eyes.trim().slice(0, 40);
    if (typeof c.build === "string") out.build = c.build.trim().slice(0, 60);
    const bbRaw = typeof c.bellyBuild === "string" ? c.bellyBuild.trim().toLowerCase() : "";
    if (VALID_BELLY_BUILD.has(bbRaw)) out.bellyBuild = bbRaw;
    if (typeof c.features === "string") out.features = c.features.trim().slice(0, 120);
    if (typeof c.outfit === "string") {
      const outfitStr = c.outfit.trim().slice(0, 180);
      if (c.wornGear === void 0 && outfitStr) {
        out.wornGear = parseOutfitTextToGear(outfitStr);
        out.outfit = "";
      } else {
        out.outfit = outfitStr;
      }
    }
    if (c.wornGear !== void 0) {
      out.wornGear = normalizeGearList(c.wornGear);
      out.outfit = "";
    }
    const cAddGear = normalizeGearList(c.addGear);
    if (cAddGear.length > 0) out.addGear = cAddGear;
    if (Array.isArray(c.removeGear)) {
      const rm = c.removeGear.filter((x) => typeof x === "string" && x.trim().length > 0);
      if (rm.length > 0) out.removeGear = rm;
    }
    const ht = parseNum(c.heightCm);
    if (ht !== null) out.heightCm = clamp(ht, 20, 500);
    const wt = parseNum(c.weightKg);
    if (wt !== null) out.weightKg = clamp(wt, 1, 5e3);
    const bs = parseNum(c.breastSize);
    if (bs !== null) out.breastSize = clamp(bs, 0, 50);
    const hs = parseNum(c.hipSize);
    if (hs !== null) out.hipSize = clamp(hs, 20, 500);
    const skinRaw = typeof c.skinTone === "string" ? c.skinTone.trim().toLowerCase() : "";
    if (VALID_SKIN.has(skinRaw)) out.skinTone = skinRaw;
    const bustRaw = typeof c.bustShape === "string" ? c.bustShape.trim().toLowerCase() : "";
    if (VALID_BUST_SHAPE.has(bustRaw)) out.bustShape = bustRaw;
    const growRaw = typeof c.growthProfile === "string" ? c.growthProfile.trim().toLowerCase() : "";
    if (VALID_GROWTH.has(growRaw)) out.growthProfile = growRaw;
    const ventRaw = typeof c.ventAttitude === "string" ? c.ventAttitude.trim().toLowerCase() : "";
    if (VALID_VENT_ATT.has(ventRaw)) out.ventAttitude = ventRaw;
    if (typeof c.hasPenis === "boolean") out.hasPenis = c.hasPenis;
    const ptRaw = typeof c.penisType === "string" ? c.penisType.trim().toLowerCase() : "";
    if (VALID_PENIS_TYPE.has(ptRaw)) out.penisType = ptRaw;
    const pl = parseNum(c.penisLengthCm);
    if (pl !== null) out.penisLengthCm = clamp(pl, 1, 100);
    const pg = parseNum(c.penisGirthCm);
    if (pg !== null) out.penisGirthCm = clamp(pg, 1, 60);
    const psRaw = typeof c.penisState === "string" ? c.penisState.trim().toLowerCase() : "";
    if (VALID_PENIS_STATE.has(psRaw)) out.penisState = psRaw;
    const pcRaw = typeof c.penisCut === "string" ? c.penisCut.trim().toLowerCase() : "";
    if (VALID_PENIS_CUT.has(pcRaw)) out.penisCut = pcRaw;
    const bsz = parseNum(c.ballsSize);
    if (bsz !== null) out.ballsSize = clamp(bsz, 1, 20);
    if (Object.keys(out).length > 0) {
      patch.character = out;
      hasAnything = true;
    }
  }
  if (Array.isArray(raw.actions)) {
    const actions = [];
    for (const entry of raw.actions) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry;
      if (typeof e.kind !== "string" || !VALID_ACTIONS.has(e.kind)) continue;
      const act = { kind: e.kind };
      if (typeof e.targetId === "string" && e.targetId.trim()) act.targetId = e.targetId.trim();
      if (typeof e.volume === "number" && Number.isFinite(e.volume)) act.volume = clamp(e.volume, 0.2, 20);
      actions.push(act);
    }
    if (actions.length > 0) {
      patch.actions = actions;
      hasAnything = true;
    }
  }
  const rawAdds = asArray(raw.add ?? raw.items ?? raw.prey);
  if (rawAdds.length > 0) {
    const adds = [];
    for (const entry of rawAdds) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry;
      const organRaw = typeof e.organ === "string" ? e.organ.trim().toLowerCase() : "stomach";
      const organ = VALID_ORGANS.has(organRaw) ? organRaw : "stomach";
      const name = shortStr(e.name, 80) ?? "";
      if (!name) continue;
      const typeRaw = typeof e.type === "string" ? e.type.trim().toLowerCase() : "";
      const itemType = TYPE_CANON[typeRaw];
      const parsedVol = parseNum(e.volume) ?? parseNum(e.weightKg) ?? parseNum(e.weight);
      const volume = parsedVol !== null && parsedVol > 0 ? parsedVol : DEFAULT_VOL[itemType ?? "Food"];
      const item = { organ, name, volume };
      const ch = parseNum(e.chamber);
      if (ch === 0 || ch === 1) item.chamber = ch;
      if (itemType) item.type = itemType;
      const effRaw = typeof e.effect === "string" ? e.effect.trim().toLowerCase() : "";
      if (VALID_EFFECTS.has(effRaw)) item.effect = effRaw;
      const willRaw = typeof e.willingness === "string" ? e.willingness.trim().toLowerCase() : "";
      if (VALID_WILL.has(willRaw)) item.willingness = willRaw;
      const entryRaw = typeof e.entry === "string" ? e.entry.trim().toLowerCase() : "";
      if (VALID_ENTRY.has(entryRaw)) item.entry = entryRaw;
      const postureRaw = typeof e.posture === "string" ? e.posture.trim().toLowerCase() : "";
      if (VALID_POSTURE.has(postureRaw)) item.posture = postureRaw;
      const depthRaw = typeof e.depth === "string" ? e.depth.trim().toLowerCase() : "";
      if (VALID_DEPTH.has(depthRaw)) item.depth = depthRaw;
      const stam = parseNum(e.stamina);
      if (stam !== null) item.stamina = clamp(stam, 0, 100);
      const matRaw = typeof e.material === "string" ? e.material.trim().toLowerCase() : "";
      if (VALID_GEAR_MAT.has(matRaw)) item.material = matRaw;
      if (typeof e.zone === "string" && e.zone.trim()) item.zone = normalizeGearZone(e.zone, "accessory");
      const gearList = normalizeGearList(e.gear);
      if (gearList.length > 0) item.gear = gearList;
      const rem = parseNum(e.remainsFraction);
      if (rem !== null) item.remainsFraction = clamp(rem, 0, 0.3);
      if (typeof e.hold === "boolean") item.hold = e.hold;
      const ht = parseNum(e.heightCm);
      if (ht !== null) item.heightCm = clamp(ht, 10, 500);
      const pBs = parseNum(e.breastSize);
      if (pBs !== null) item.breastSize = clamp(pBs, 0, 50);
      const pBustRaw = typeof e.bustShape === "string" ? e.bustShape.trim().toLowerCase() : "";
      if (VALID_BUST_SHAPE.has(pBustRaw)) item.bustShape = pBustRaw;
      const pHs = parseNum(e.hipSize);
      if (pHs !== null) item.hipSize = clamp(pHs, 20, 500);
      const pSkinRaw = typeof e.skinTone === "string" ? e.skinTone.trim().toLowerCase() : "";
      if (VALID_SKIN.has(pSkinRaw)) item.skinTone = pSkinRaw;
      if (typeof e.hasPenis === "boolean") item.hasPenis = e.hasPenis;
      const pPl = parseNum(e.penisLengthCm);
      if (pPl !== null) item.penisLengthCm = clamp(pPl, 1, 100);
      const pBsz = parseNum(e.ballsSize);
      if (pBsz !== null) item.ballsSize = clamp(pBsz, 1, 20);
      const build = shortStr(e.build, 60);
      if (build) item.build = build;
      const appearance = shortStr(e.appearance, 120);
      if (appearance) item.appearance = appearance;
      const pose = shortStr(e.pose, 60);
      if (pose) item.pose = pose;
      const doing = shortStr(e.doing, 60);
      if (doing) item.doing = doing;
      const speech = shortStr(e.speech, 100);
      if (speech) item.speech = speech;
      const itemNote = shortStr(e.note, 140);
      if (itemNote) item.note = itemNote;
      adds.push(item);
    }
    if (adds.length > 0) {
      patch.add = adds;
      hasAnything = true;
    }
  }
  if (Array.isArray(raw.update)) {
    const updates = [];
    for (const entry of raw.update) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry;
      const id = shortStr(e.id ?? e.name, 60) ?? "";
      if (!id) continue;
      const upd = { id };
      if (typeof e.organ === "string" && VALID_ORGANS.has(e.organ)) upd.organ = e.organ;
      const uch = parseNum(e.chamber);
      if (uch === 0 || uch === 1) upd.chamber = uch;
      const name = shortStr(e.name, 80);
      if (name) upd.name = name;
      if (typeof e.type === "string" && VALID_TYPES.has(e.type)) upd.type = e.type;
      if (typeof e.volume === "number" && Number.isFinite(e.volume)) upd.volume = Math.max(0.01, e.volume);
      if (typeof e.progress === "number" && Number.isFinite(e.progress)) upd.progress = clamp(e.progress, 0, 100);
      if (typeof e.effect === "string" && VALID_EFFECTS.has(e.effect)) upd.effect = e.effect;
      if (typeof e.willingness === "string" && VALID_WILL.has(e.willingness)) upd.willingness = e.willingness;
      if (typeof e.entry === "string" && VALID_ENTRY.has(e.entry)) upd.entry = e.entry;
      if (typeof e.posture === "string" && VALID_POSTURE.has(e.posture)) upd.posture = e.posture;
      if (typeof e.depth === "string" && VALID_DEPTH.has(e.depth)) upd.depth = e.depth;
      if (typeof e.stamina === "number" && Number.isFinite(e.stamina)) upd.stamina = clamp(e.stamina, 0, 100);
      const addGearList = normalizeGearList(e.addGear);
      if (addGearList.length > 0) upd.addGear = addGearList;
      if (Array.isArray(e.removeGear)) {
        const rm = e.removeGear.filter((x) => typeof x === "string" && x.trim().length > 0);
        if (rm.length > 0) upd.removeGear = rm;
      }
      if (typeof e.hold === "boolean") upd.hold = e.hold;
      if (typeof e.sleeping === "boolean") upd.sleeping = e.sleeping;
      const uAr = parseNum(e.arousal);
      if (uAr !== null) upd.arousal = clamp(Math.round(uAr), 0, 100);
      if (typeof e.heightCm === "number" && Number.isFinite(e.heightCm)) upd.heightCm = clamp(e.heightCm, 10, 500);
      const uBs = parseNum(e.breastSize);
      if (uBs !== null) upd.breastSize = clamp(uBs, 0, 50);
      const uBustRaw = typeof e.bustShape === "string" ? e.bustShape.trim().toLowerCase() : "";
      if (VALID_BUST_SHAPE.has(uBustRaw)) upd.bustShape = uBustRaw;
      const uHs = parseNum(e.hipSize);
      if (uHs !== null) upd.hipSize = clamp(uHs, 20, 500);
      const uSkinRaw = typeof e.skinTone === "string" ? e.skinTone.trim().toLowerCase() : "";
      if (VALID_SKIN.has(uSkinRaw)) upd.skinTone = uSkinRaw;
      if (typeof e.hasPenis === "boolean") upd.hasPenis = e.hasPenis;
      const uPl = parseNum(e.penisLengthCm);
      if (uPl !== null) upd.penisLengthCm = clamp(uPl, 1, 100);
      const uBsz = parseNum(e.ballsSize);
      if (uBsz !== null) upd.ballsSize = clamp(uBsz, 1, 20);
      if (typeof e.build === "string") upd.build = e.build.trim().slice(0, 60);
      if (typeof e.appearance === "string") upd.appearance = e.appearance.trim().slice(0, 120);
      if (typeof e.pose === "string") upd.pose = e.pose.trim().slice(0, 60);
      if (typeof e.doing === "string") upd.doing = e.doing.trim().slice(0, 60);
      if (typeof e.speech === "string") upd.speech = e.speech.trim().slice(0, 100);
      if (typeof e.note === "string") upd.note = e.note.trim().slice(0, 140);
      updates.push(upd);
    }
    if (updates.length > 0) {
      patch.update = updates;
      hasAnything = true;
    }
  }
  if (Array.isArray(raw.remove)) {
    const removes = raw.remove.filter((x) => typeof x === "string" && x.trim().length > 0).map((x) => x.trim());
    if (removes.length > 0) {
      patch.remove = removes;
      hasAnything = true;
    }
  }
  if (Array.isArray(raw.actors)) {
    const subPatches = [];
    for (const entry of raw.actors) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const obj = entry;
      const normalizedObj = !obj.actor && (typeof obj.name === "string" || typeof obj.id === "string") ? { ...obj, actor: obj.name ?? obj.id } : obj;
      const sub = normalizePatch(normalizedObj);
      if (sub) {
        delete sub.actors;
        subPatches.push(sub);
      }
    }
    if (subPatches.length > 0) {
      patch.actors = subPatches;
      hasAnything = true;
    }
  }
  return hasAnything ? patch : null;
}
function nameJitter(name, salt) {
  const s = (name ?? "npc").trim().toLowerCase();
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295 * 2 - 1;
}
function isMaleIdentity(gender, pronouns) {
  const g = (gender ?? "").trim().toLowerCase();
  const p = (pronouns ?? "").trim().toLowerCase();
  if (/^(male|man|boy|guy|masc|trans\s*man|femboy)\b/.test(g)) return true;
  if (/^he(\/|\b)/.test(p)) return true;
  return false;
}
function likelyHasPenis(c) {
  const g = (c.gender ?? "").trim().toLowerCase();
  const desc = `${g} ${c.build ?? ""} ${c.features ?? ""}`.toLowerCase();
  if (/\b(futa|futanari|herm|hermaphrodite|shemale|dickgirl|cock|penis|hung|bulge)\b/.test(desc)) return true;
  if (/^trans\s*man\b/.test(g)) return false;
  return isMaleIdentity(c.gender, c.pronouns);
}
function inferPenisType(c) {
  const s = `${c.species ?? ""} ${c.features ?? ""}`.toLowerCase();
  if (/\b(wolf|canine|dog|fox|kitsune|hyena|jackal|werewolf|hellhound|hound)\b/.test(s)) return "canine";
  if (/\b(horse|equine|centaur|stallion|pony|unicorn|pegasus|minotaur)\b/.test(s)) return "equine";
  if (/\b(cat|feline|lion|tiger|panther|lynx|neko|cheetah|leopard|cougar)\b/.test(s)) return "feline";
  if (/\b(dragon|draconic|wyvern|drake|kobold|lizard|reptile|serpent|naga|snake|lamia|argonian)\b/.test(s)) return "draconic";
  if (/\b(demon|incubus|succubus|devil|fiend|imp|tiefling|oni)\b/.test(s)) return "demonic";
  if (/\b(tentacle|octopus|squid|kraken|slime|plant|alraune|vine)\b/.test(s)) return "tentacle";
  return "human";
}
function estimatePenisMetrics(c) {
  const h = clamp(c.heightCm || 175, 40, 500);
  const desc = `${c.build ?? ""} ${c.features ?? ""}`.toLowerCase();
  const pType = c.penisType ?? inferPenisType(c);
  const hScale = clamp(h / 175, 0.55, 2.8);
  const speciesMult = pType === "equine" ? 1.38 : pType === "draconic" || pType === "demonic" ? 1.24 : pType === "canine" ? 1.12 : 1;
  let descMult = 1;
  if (/\b(hyper|enormous|massive|gigantic|monstrous|colossal)\b/.test(desc)) descMult = 1.65;
  else if (/\b(hung|well-endowed|endowed|big cock|large cock|huge|thick|horse-hung|heavy balls)\b/.test(desc)) descMult = 1.32;
  else if (/\b(small|tiny|petite|slender|femboy|twink)\b/.test(desc)) descMult = 0.82;
  const jitter = 1 + nameJitter(c.name, 137) * 0.14;
  const lengthCm = Number(clamp(15 * hScale * speciesMult * descMult * jitter, 5, 95).toFixed(1));
  const girthRatio = pType === "equine" || pType === "draconic" ? 0.82 : 0.77;
  const girthJitter = 1 + nameJitter(c.name, 251) * 0.08;
  const girthCm = Number(clamp(lengthCm * girthRatio * girthJitter, 4, 58).toFixed(1));
  const rawBalls = 2.4 * Math.pow(hScale, 0.85) * (speciesMult * 0.95) * descMult * (1 + nameJitter(c.name, 389) * 0.18);
  const ballsSize = Math.round(clamp(rawBalls, 1, 16));
  return { lengthCm, girthCm, ballsSize };
}
function estimateHipSizeCm(c) {
  const h = clamp(c.heightCm || 165, 40, 500);
  const w = clamp(c.weightKg || 60, 5, 5e3);
  const male = isMaleIdentity(c.gender, c.pronouns);
  const desc = `${c.build ?? ""} ${c.features ?? ""}`.toLowerCase();
  const bmi = w / (h / 100 * (h / 100));
  const bmiScale = clamp(Math.sqrt(bmi / 21.8), 0.78, 1.55);
  let baseRatio = male ? 0.532 : 0.562;
  if (/\b(pear|wide hips|thick|thicc|voluptuous|hourglass|curvy|plump|chubby|bottom-heavy|dummy thicc|big ass)\b/.test(desc)) {
    baseRatio *= 1.11;
  } else if (/\b(slim|slender|petite|lean|thin|lanky|waif|narrow|lithe|athletic)\b/.test(desc)) {
    baseRatio *= 0.94;
  }
  const jitter = 1 + nameJitter(c.name, 73) * 0.04;
  return Math.round(clamp(h * baseRatio * bmiScale * jitter, 30, 500));
}
function estimateBreastSize(c) {
  if (isMaleIdentity(c.gender, c.pronouns)) return 0;
  const desc = `${c.build ?? ""} ${c.features ?? ""}`.toLowerCase();
  if (/\b(flat|flat-chested)\b/.test(desc)) return 0;
  if (/\b(petite|small chest|small bust|slender)\b/.test(desc)) return 1;
  if (/\b(hyper|enormous|massive|gigantic|huge bust|huge breasts)\b/.test(desc)) return 8;
  if (/\b(busty|voluptuous|large bust|heavy chest|stacked|well-endowed)\b/.test(desc)) return 5;
  if (/\b(curvy|plump|chubby|soft|thick)\b/.test(desc)) return 3.5;
  return void 0;
}
function applyPatch(base, patch) {
  let next = cloneState(base);
  const originalActorId = next.activeActorId;
  let justCreatedNpc = false;
  if (patch.actor) {
    const needle = patch.actor.toLowerCase();
    const match = next.actors.find(
      (a) => a.id.toLowerCase() === needle || a.character.name.toLowerCase() === needle
    );
    if (match) {
      if (match.id !== next.activeActorId) next = switchActiveActor(next, match.id);
    } else if (needle !== "player" && needle !== "you") {
      next = addNpcActor(next, patch.actor);
      justCreatedNpc = true;
    }
  }
  const resolvedTime = patch.time ?? (patch.advanceMinutes ? addMinutesToClock(next.time, patch.advanceMinutes) : null);
  const clockNow = parseClock(resolvedTime ?? next.time) ?? 12;
  if (typeof patch.inScene === "boolean") {
    next.actors = next.actors.map((a) => a.id === next.activeActorId ? { ...a, inScene: patch.inScene } : a);
  }
  if (patch.character) {
    const { wornGear: pWorn, addGear: pAddGear, removeGear: pRmGear, ...charRest } = patch.character;
    let wornGear = Array.isArray(next.character.wornGear) ? next.character.wornGear.map((g) => ({ ...g })) : [];
    const effectiveWorn = pWorn !== void 0 ? pWorn : typeof charRest.outfit === "string" && charRest.outfit.trim() ? parseOutfitTextToGear(charRest.outfit) : void 0;
    if (effectiveWorn !== void 0) {
      charRest.outfit = "";
      wornGear = effectiveWorn.map(
        (g) => ({
          id: `wg${next.nextItemId++}`,
          name: g.name,
          material: g.material ?? "cloth",
          zone: normalizeGearZone(g.zone, "top"),
          integrity: g.integrity ?? 100,
          volume: g.volume ?? 0.25
        })
      );
    }
    if (pAddGear?.length) {
      for (const g of pAddGear) {
        wornGear.push({
          id: `wg${next.nextItemId++}`,
          name: g.name,
          material: g.material ?? "cloth",
          zone: normalizeGearZone(g.zone, "top"),
          integrity: g.integrity ?? 100,
          volume: g.volume ?? 0.25
        });
      }
    }
    if (pRmGear?.length) {
      const rmSet = new Set(pRmGear.map((s) => s.toLowerCase()));
      wornGear = wornGear.filter((g) => !rmSet.has(g.id.toLowerCase()) && !rmSet.has(g.name.toLowerCase()));
    }
    const prevHip = next.character.hipSize;
    const prevBust = next.character.breastSize;
    const prevHasPenis = next.character.hasPenis;
    const prevPenisLen = next.character.penisLengthCm;
    const prevPenisGirth = next.character.penisGirthCm;
    const prevBalls = next.character.ballsSize;
    const prevPenisType = next.character.penisType;
    next.character = { ...next.character, ...charRest, wornGear };
    const passedPenisDetail = charRest.penisLengthCm !== void 0 || charRest.penisGirthCm !== void 0 || charRest.penisType !== void 0 || charRest.ballsSize !== void 0 || charRest.penisState !== void 0 || charRest.penisCut !== void 0;
    if (charRest.hasPenis === void 0 && passedPenisDetail) {
      next.character.hasPenis = true;
    }
    const touchedBody = charRest.heightCm !== void 0 || charRest.weightKg !== void 0 || charRest.species !== void 0 || charRest.build !== void 0 || charRest.features !== void 0 || charRest.gender !== void 0 || charRest.pronouns !== void 0;
    if (charRest.hipSize === void 0 && (justCreatedNpc || prevHip === 90 && touchedBody)) {
      next.character.hipSize = estimateHipSizeCm(next.character);
    }
    if (charRest.breastSize === void 0 && (justCreatedNpc || prevBust === 2 && touchedBody)) {
      const estBust = estimateBreastSize(next.character);
      if (estBust !== void 0) next.character.breastSize = estBust;
    }
    if (charRest.hasPenis === void 0 && (justCreatedNpc || !prevHasPenis && touchedBody)) {
      if (likelyHasPenis(next.character)) {
        next.character.hasPenis = true;
      }
    }
    if (next.character.hasPenis) {
      const newlyEnabledPenis = !prevHasPenis || justCreatedNpc;
      if (charRest.penisType === void 0 && (newlyEnabledPenis || prevPenisType === "human" && touchedBody)) {
        next.character.penisType = inferPenisType(next.character);
      }
      const est = estimatePenisMetrics(next.character);
      if (charRest.penisLengthCm === void 0 && (newlyEnabledPenis || prevPenisLen === 15 && touchedBody)) {
        next.character.penisLengthCm = est.lengthCm;
      }
      if (charRest.penisGirthCm === void 0 && (newlyEnabledPenis || prevPenisGirth === 12 && touchedBody)) {
        next.character.penisGirthCm = est.girthCm;
      }
      if (charRest.ballsSize === void 0 && (newlyEnabledPenis || prevBalls === 2 && touchedBody)) {
        next.character.ballsSize = est.ballsSize;
      }
    }
  }
  if (patch.activity) next.activity = patch.activity;
  if (typeof patch.suppressing === "boolean") next.suppressing = patch.suppressing;
  if (typeof patch.colonClenching === "boolean") next.colonClenching = patch.colonClenching;
  if (typeof patch.sleeping === "boolean") {
    next.sleeping = patch.sleeping;
    if (patch.sleeping) {
      next.suppressing = false;
      next.activity = "resting";
    }
  }
  if (patch.body) {
    const b = patch.body;
    if (typeof b.arousal === "number") next.arousal = clamp(Math.round(b.arousal), 0, 100);
    if (typeof b.edgeLock === "boolean") next.edgeLock = b.edgeLock;
    if (typeof b.pregnant === "boolean") next.pregnant = b.pregnant;
    if (typeof b.pregCount === "number") next.pregCount = b.pregCount;
    if (typeof b.pregProgress === "number") next.pregProgress = b.pregProgress;
    if (typeof b.inflateGasL === "number") next.inflateGasL = b.inflateGasL;
    if (typeof b.inflateLiquidL === "number") next.inflateLiquidL = b.inflateLiquidL;
    if (b.eggs === null) {
      next.eggs = null;
    } else if (b.eggs) {
      next.eggs = {
        count: b.eggs.count ?? next.eggs?.count ?? 3,
        unitVolumeL: b.eggs.unitVolumeL ?? next.eggs?.unitVolumeL ?? 0.5,
        shell: b.eggs.shell ?? next.eggs?.shell ?? "soft-gel",
        incubatingPct: b.eggs.incubatingPct ?? next.eggs?.incubatingPct ?? 0
      };
    }
    if (b.anatomy) {
      next.anatomy = { ...next.anatomy, ...b.anatomy };
    }
  }
  if (patch.remove?.length) {
    const dropNeedles = new Set(patch.remove.map((r) => r.toLowerCase()));
    const removed = next.items.filter(
      (item) => dropNeedles.has(item.id.toLowerCase()) || dropNeedles.has(item.name.toLowerCase())
    );
    next.items = next.items.filter(
      (item) => !dropNeedles.has(item.id.toLowerCase()) && !dropNeedles.has(item.name.toLowerCase())
    );
    for (const rem of removed) {
      if (rem.type === "Prey" && rem.lifeState !== "dead") {
        const needle = rem.name.toLowerCase();
        next.actors = next.actors.map(
          (a) => a.id !== next.activeActorId && a.character.name.toLowerCase() === needle ? { ...a, inScene: true } : a
        );
      }
    }
  }
  if (patch.update?.length) {
    const findUpd = (item) => patch.update.find(
      (u) => u.id.toLowerCase() === item.id.toLowerCase() || u.id.toLowerCase() === item.name.toLowerCase()
    );
    next.items = next.items.map((item) => {
      const upd = findUpd(item);
      if (!upd) return item;
      return {
        ...item,
        organ: upd.organ ?? item.organ,
        chamber: upd.chamber ?? item.chamber,
        name: upd.name ?? item.name,
        type: upd.type ?? item.type,
        volume: upd.volume ?? item.volume,
        progress: upd.progress ?? item.progress,
        effect: upd.effect ?? item.effect,
        willingness: upd.willingness ?? item.willingness,
        entry: upd.entry ?? item.entry,
        posture: upd.posture ?? item.posture,
        depth: upd.depth ?? item.depth,
        depthPct: upd.depth ? depthToPct(upd.depth) : item.depthPct,
        stamina: upd.stamina ?? item.stamina,
        sleeping: upd.sleeping ?? item.sleeping,
        arousal: upd.arousal ?? item.arousal,
        gear: (() => {
          let list = item.gear.map((g) => ({ ...g }));
          if (upd.removeGear?.length) {
            const rmSet = new Set(upd.removeGear.map((r) => r.toLowerCase()));
            list = list.filter((g) => !rmSet.has(g.id.toLowerCase()) && !rmSet.has(g.name.toLowerCase()));
          }
          if (upd.addGear?.length) {
            for (const ag of upd.addGear) {
              list.push({
                id: `g${next.nextItemId++}`,
                name: ag.name,
                material: ag.material ?? "cloth",
                zone: normalizeGearZone(ag.zone, "top"),
                integrity: ag.integrity ?? 100,
                volume: ag.volume ?? 0.25
              });
            }
          }
          return list;
        })(),
        hold: upd.hold ?? item.hold,
        heightCm: upd.heightCm ?? item.heightCm,
        breastSize: upd.breastSize ?? item.breastSize,
        bustShape: upd.bustShape ?? item.bustShape,
        hipSize: upd.hipSize ?? item.hipSize,
        skinTone: upd.skinTone ?? item.skinTone,
        hasPenis: upd.hasPenis ?? item.hasPenis,
        penisLengthCm: upd.penisLengthCm ?? item.penisLengthCm,
        ballsSize: upd.ballsSize ?? item.ballsSize,
        build: upd.build !== void 0 ? upd.build : item.build,
        appearance: upd.appearance !== void 0 ? upd.appearance : item.appearance,
        pose: upd.pose !== void 0 ? upd.pose : item.pose,
        doing: upd.doing !== void 0 ? upd.doing : item.doing,
        speech: upd.speech !== void 0 ? upd.speech : item.speech,
        lastWords: upd.speech && upd.speech.trim() ? upd.speech.trim() : item.lastWords,
        note: upd.note !== void 0 ? upd.note : item.note
      };
    });
  }
  if (patch.add?.length) {
    const existingStomachCount = next.items.filter((i) => i.organ === "stomach").length;
    let offset = 0;
    for (const add of patch.add) {
      const type = add.type ?? "Food";
      if (type === "Prey") {
        const existingPrey = next.items.find(
          (i) => i.organ === add.organ && i.type === "Prey" && i.name.toLowerCase() === add.name.toLowerCase()
        );
        if (existingPrey) {
          if (add.willingness) existingPrey.willingness = add.willingness;
          if (add.posture) existingPrey.posture = add.posture;
          if (add.pose) existingPrey.pose = add.pose;
          if (add.doing) existingPrey.doing = add.doing;
          if (add.speech) {
            existingPrey.speech = add.speech;
            existingPrey.lastWords = add.speech;
          }
          continue;
        }
      }
      let linkedNpc = type === "Prey" ? next.actors.find(
        (a) => a.id !== next.activeActorId && a.character.name.toLowerCase() === add.name.toLowerCase()
      ) : void 0;
      if (linkedNpc) {
        next.actors = next.actors.map((a) => a.id === linkedNpc.id ? { ...a, inScene: false } : a);
      }
      const linkedAppearance = linkedNpc ? [linkedNpc.character.species, linkedNpc.character.hair, linkedNpc.character.eyes, linkedNpc.character.features].filter(Boolean).join(", ") : void 0;
      const vol = add.volume ?? add.weightKg ?? linkedNpc?.character.weightKg ?? 0.5;
      const will = add.willingness ?? "reluctant";
      const autoDepth = add.depth ?? (existingStomachCount + offset === 0 ? "bottom" : existingStomachCount + offset === 1 ? "middle" : "top");
      const autoDepthPct = add.depth ? depthToPct(add.depth) : clamp(18 + (existingStomachCount + offset) * 30, 12, 88);
      offset++;
      const id = `i${next.nextItemId++}`;
      if (add.organ === "stomach") {
        const gulpedAir = Number((0.2 + Math.random() * 0.8).toFixed(2));
        mixFreshAir(next, gulpedAir);
      }
      const mergedGearInputs = [];
      const seenGear = /* @__PURE__ */ new Set();
      if (add.gear?.length) {
        for (const g of add.gear) {
          seenGear.add(g.name.toLowerCase());
          mergedGearInputs.push({
            id: `g${next.nextItemId++}`,
            name: g.name,
            material: g.material ?? "cloth",
            zone: normalizeGearZone(g.zone, "top"),
            integrity: g.integrity ?? 100,
            volume: g.volume ?? 0.25
          });
        }
      }
      if (linkedNpc?.character.wornGear?.length) {
        for (const g of linkedNpc.character.wornGear) {
          if (seenGear.has(g.name.toLowerCase())) continue;
          seenGear.add(g.name.toLowerCase());
          mergedGearInputs.push({
            ...g,
            id: `g${next.nextItemId++}`
          });
        }
      }
      next.items.push({
        id,
        organ: add.organ,
        chamber: add.chamber ?? 0,
        name: add.name,
        type,
        initialVolume: vol,
        volume: vol,
        remainsFraction: add.remainsFraction ?? (type === "Prey" ? 0.08 : 0),
        progress: 0,
        effect: add.effect ?? "none",
        hold: add.hold ?? false,
        willingness: will,
        entry: add.entry ?? "head-first",
        posture: add.posture ?? ((add.entry ?? "head-first") === "head-first" ? "inverted" : vol >= 35 ? "crouched" : "upright"),
        depth: autoDepth,
        depthPct: autoDepthPct,
        submersion: 20,
        headSubmerged: false,
        lifeState: type === "Prey" ? "alert" : "dead",
        sleeping: false,
        stamina: add.stamina ?? 100,
        breath: 100,
        arousal: 0,
        orgasmCount: 0,
        lastWords: add.speech,
        swallowedTime: resolvedTime ?? next.time,
        gear: mergedGearInputs,
        material: add.material,
        zone: add.zone,
        zones: { head: 100, torso: 100, arms: 100, pelvis: 100, legs: 100, feet: 100 },
        morale: will === "willing" || will === "eager" ? "Calm / Content" : "Defiant",
        struggleRate: 0,
        addedAt: clockNow,
        heightCm: add.heightCm ?? linkedNpc?.character.heightCm,
        breastSize: add.breastSize ?? linkedNpc?.character.breastSize,
        bustShape: add.bustShape ?? linkedNpc?.character.bustShape,
        hipSize: add.hipSize ?? linkedNpc?.character.hipSize,
        skinTone: add.skinTone ?? linkedNpc?.character.skinTone,
        skinCustomHex: linkedNpc?.character.skinCustomHex,
        hasPenis: add.hasPenis ?? linkedNpc?.character.hasPenis,
        penisLengthCm: add.penisLengthCm ?? linkedNpc?.character.penisLengthCm,
        ballsSize: add.ballsSize ?? linkedNpc?.character.ballsSize,
        build: add.build ?? (linkedNpc?.character.build || void 0),
        appearance: add.appearance ?? (linkedAppearance || void 0),
        pose: add.pose,
        doing: add.doing,
        speech: add.speech,
        note: add.note
      });
    }
  }
  if (patch.note) {
    next.recentEvents = [...next.recentEvents.slice(-11), patch.note];
  }
  const targetActorId = next.activeActorId;
  const stampedActions = (patch.actions ?? []).map((a) => ({
    ...a,
    actorId: a.actorId ?? targetActorId
  }));
  next = syncActiveActorToRoster(next);
  if (next.activeActorId !== originalActorId) {
    next = switchActiveActor(next, originalActorId);
  }
  const allActions = [...stampedActions];
  let finalTime = resolvedTime;
  if (patch.actors?.length) {
    for (const sub of patch.actors) {
      const subRes = applyPatch(next, { ...sub, actors: void 0 });
      next = subRes.state;
      if (subRes.newTime) finalTime = subRes.newTime;
      if (subRes.actions.length) allActions.push(...subRes.actions);
    }
  }
  return { state: next, newTime: finalTime, actions: allActions };
}

// src/prompts/base.txt
var base_default = "[Bio-Tracker] Backend owns all math (acid, digestion %, struggle, absorption, growth). Report ONLY what changed this turn\u2014never rewrite the whole state.\n";

// src/prompts/protocol-tools.txt
var protocol_tools_default = 'Update state by calling `bio_patch` AT MOST ONCE per turn \u2014 combine ALL changes (`actor`, `actors`, `inScene`, `advanceMinutes`, `time`, `activity`, `character`, `add`, `update`, `actions`, `remove`, `suppressing`, `sleeping`) into a single call, then immediately write your reply. Never call `bio_patch` multiple times in one turn.\n- `advanceMinutes` (preferred) or `time`: ALWAYS advance time whenever ANY narrative time passes \u2014 even 1\u201315 minutes for normal dialogue, movement, or struggle (e.g. `advanceMinutes: 2`, `5`, `15`, or `60` for skips). Do NOT wait for 30+ minutes to pass; small ticks drive oxygen, stamina, acid, and digestion! Only omit if literally zero seconds passed.\n- `actor`: optional character id or name to target a single NPC (auto-creates the NPC if new; omit for active character). Only create NPC slots for named predators, characters with active body/NSFW states to track, or main recurring characters \u2014 NOT background extras or one-off prey (add one-off prey directly via `add`).\n- `actors`: array of per-character patch objects `[ { actor: "NameA", inScene: true, character?, add?, update?, actions?, ... }, { actor: "NameB", ... } ]` \u2014 USE THIS whenever 2+ characters/preds are created or updated in the same turn!\n- `inScene`: true/false to mark a character present or off-screen\n- `character`: update character sheet fields. **When first creating/introducing a character, ALWAYS populate their full profile right away** (`name`, `species`, `gender`, `pronouns`, `age`, `skinTone`, `hair`, `eyes`, `build`, `features`, `wornGear`: `[{ name, material, zone }]` with `zone` in `head|neck|back|outerwear|top|underwear_top|hands|bottoms|underwear_bottom|socks|shoes|accessory|internal`, `heightCm`, `weightKg`, `breastSize`, `bustShape`, `hipSize`, and `hasPenis` + `penisType`/`penisLengthCm`/`penisGirthCm`/`ballsSize` whenever applicable) \u2014 don\'t leave measurements or clothing blank! Use `addGear`/`removeGear` for later outfit changes.\n- `body`: update Body/Anatomy states (`arousal`, `edgeLock`, `pregnant`, `inflateGasL`, `inflateLiquidL`, `anatomy: { plugged, pussyState, mouthState, assCream, ... }`)\n- `activity`: "resting"|"normal"|"active"|"strenuous"\n- `add`: new items `{ organ, chamber? (0|1), name, type ("Prey"|"Food"|"Drink"|"Object"), weightKg|volume, effect?, material?, zone?, gear?: [{ name, material, zone }], willingness?, entry?, posture? ("curled"|"inverted"|"folded"|"crouched"|"sprawled"|"upright"), heightCm?, breastSize?, bustShape?, hipSize?, skinTone?, hasPenis?, penisLengthCm?, ballsSize?, build?, appearance? (physical body only), pose?, doing?, speech? }` (1kg\u22481L; swallowing a tracked NPC auto-inherits their measurements & wornGear!)\n- `update`: changed items `{ id (or name), chamber?, willingness?, posture?, pose?, doing?, speech?, hold?, sleeping?, arousal?, breastSize?, hipSize?, addGear?, removeGear? }`\n- `remove`: item IDs or names released/regurgitated\n- `actions`: `[{ kind: "rub"|"squeeze"|"burp"|"swallowAir"|"flex"|"crush"|"expelColon"|"passChamber"|"secreteNectar"|"constrictPod"|"formAirBubble"|"constrictCoils"|"thrash"|"pushUp"|"flip"|"pressOut"|"massage"|"tease"|"masturbate"|"gaspAir"|"settle", targetId? (id or name), volume? }]`\n- `suppressing` / `sleeping` / `colonClenching`: true/false\nDo NOT emit XML or JSON patch tags in your reply when calling the tool.\n';

// src/prompts/protocol-json.txt
var protocol_json_default = 'If anything changed (including even 1\u201315 minutes of story time passing during dialogue/action!), end your reply with one compact block (stripped from chat automatically):\n<bio_patch>{"advanceMinutes":5,"add":[{"organ":"stomach","name":"...","type":"Prey","weightKg":60,"willingness":"fighting","entry":"head-first","pose":"curled","doing":"pushing"}],"update":[{"id":"i1","pose":"...","doing":"...","speech":"..."}],"actions":[{"kind":"burp"}],"remove":[]}</bio_patch>\nAlways include `advanceMinutes` (e.g. `2`, `5`, `15`, `60`) or `"time":"HH:MM"` whenever any narrative time passes \u2014 do not wait for 30+ minutes. Include only fields that changed this turn. Omit the block only if zero time passed and nothing changed.\n';

// src/prompts/organs.txt
var organs_default = "Extra organs enabled: {{ORGANS}}. Use the matching `organ` name in `add`/`update` when items enter them.\n";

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
  const calc = (h) => Math.round(clamp(100 - (p + (0.5 - h) * maxSwing), 0, 100));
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
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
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

// src/backend/store.ts
var MAX_SNAPSHOTS_PER_CHAT = 40;
var SETTINGS_PATH = "settings.json";
function chatPath(chatId) {
  const safe = chatId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `chats/${safe}.json`;
}
function recordSnapshot(snapshots, messageId, swipeIndex, beforeState, afterState) {
  const next = [...snapshots];
  const exactIdx = next.findIndex((s) => s.messageId === messageId && s.swipeIndex === swipeIndex);
  const snap = {
    messageId,
    swipeIndex,
    beforeState: cloneState(beforeState),
    state: cloneState(afterState)
  };
  if (exactIdx !== -1) {
    next[exactIdx] = snap;
  } else {
    next.push(snap);
  }
  return next.length > MAX_SNAPSHOTS_PER_CHAT ? next.slice(-MAX_SNAPSHOTS_PER_CHAT) : next;
}
function findSwipeState(snapshots, messageId, swipeIndex) {
  const exact = snapshots.find((s) => s.messageId === messageId && s.swipeIndex === swipeIndex);
  if (exact) return cloneState(exact.state);
  const anyForMsg = snapshots.find((s) => s.messageId === messageId);
  if (anyForMsg) return cloneState(anyForMsg.beforeState);
  return null;
}
function rollbackDeletedMessage(snapshots, messageId) {
  const firstIdx = snapshots.findIndex((s) => s.messageId === messageId);
  if (firstIdx === -1) return { snapshots, restoredState: null };
  const restoredState = cloneState(snapshots[firstIdx].beforeState);
  return {
    snapshots: snapshots.slice(0, firstIdx),
    restoredState
  };
}
var BioStore = class {
  activeChatId = null;
  settings = createDefaultSettings();
  settingsLoaded = false;
  chats = /* @__PURE__ */ new Map();
  /** Pre-turn baseline captured right before generation starts (for tool calls & swipes). */
  turnBaselines = /* @__PURE__ */ new Map();
  getActiveChatId() {
    return this.activeChatId;
  }
  setActiveChatId(chatId) {
    this.activeChatId = chatId;
  }
  async loadSettings() {
    if (this.settingsLoaded) return this.getSettings();
    try {
      const saved = await spindle.storage.getJson(SETTINGS_PATH, { fallback: {} });
      const defaults = createDefaultSettings();
      this.settings = {
        ...defaults,
        ...saved,
        toasts: { ...defaults.toasts, ...saved?.toasts ?? {} },
        ui: { ...defaults.ui, ...saved?.ui ?? {} }
      };
    } catch {
      this.settings = createDefaultSettings();
    }
    this.settingsLoaded = true;
    return this.getSettings();
  }
  getSettings() {
    return {
      ...this.settings,
      toasts: { ...this.settings.toasts },
      ui: { ...this.settings.ui }
    };
  }
  async saveSettings(next) {
    const defaults = createDefaultSettings();
    this.settings = {
      ...defaults,
      ...next,
      toasts: { ...defaults.toasts, ...next.toasts ?? {} },
      ui: { ...defaults.ui, ...next.ui ?? {} }
    };
    this.settingsLoaded = true;
    await spindle.storage.setJson(SETTINGS_PATH, this.settings, { indent: 2 });
    return this.getSettings();
  }
  async ensureChat(chatId) {
    const cached = this.chats.get(chatId);
    if (cached) return cached;
    try {
      const loaded = await spindle.storage.getJson(chatPath(chatId), { fallback: {} });
      const record = {
        current: hydrateState(loaded?.current),
        snapshots: Array.isArray(loaded?.snapshots) ? loaded.snapshots.map((s) => ({
          messageId: s.messageId,
          swipeIndex: typeof s.swipeIndex === "number" ? s.swipeIndex : 0,
          beforeState: hydrateState(s.beforeState ?? s.state),
          state: hydrateState(s.state)
        })) : []
      };
      this.chats.set(chatId, record);
      return record;
    } catch {
      const fresh = { current: createDefaultState(), snapshots: [] };
      this.chats.set(chatId, fresh);
      return fresh;
    }
  }
  async getState(chatId) {
    const rec = await this.ensureChat(chatId);
    return cloneState(rec.current);
  }
  /**
   * Called by promptInterceptor before a generation starts.
   * For swipes/regenerations, rolls `current` back to the pre-turn baseline of
   * the last recorded snapshot so both the prompt AND any tool calls start cleanly.
   */
  async prepareTurnBaseline(chatId, isReplacement) {
    const rec = await this.ensureChat(chatId);
    if (isReplacement && rec.snapshots.length > 0) {
      const last = rec.snapshots[rec.snapshots.length - 1];
      rec.current = cloneState(last.beforeState);
      await spindle.storage.setJson(chatPath(chatId), rec);
    }
    const baseline = cloneState(rec.current);
    this.turnBaselines.set(chatId, baseline);
    return baseline;
  }
  getTurnBaseline(chatId) {
    const b = this.turnBaselines.get(chatId);
    return b ? cloneState(b) : null;
  }
  async commitState(chatId, state, messageId, swipeIndex = 0) {
    const rec = await this.ensureChat(chatId);
    const beforeState = this.turnBaselines.get(chatId) ?? rec.current;
    const cloned = cloneState(state);
    rec.current = cloned;
    if (messageId) {
      rec.snapshots = recordSnapshot(rec.snapshots, messageId, swipeIndex, beforeState, cloned);
    }
    await spindle.storage.setJson(chatPath(chatId), rec);
  }
  async restoreSwipe(chatId, messageId, swipeIndex) {
    const rec = await this.ensureChat(chatId);
    const restored = findSwipeState(rec.snapshots, messageId, swipeIndex);
    if (!restored) return null;
    rec.current = cloneState(restored);
    await spindle.storage.setJson(chatPath(chatId), rec);
    return cloneState(restored);
  }
  async handleMessageDeleted(chatId, messageId) {
    const rec = await this.ensureChat(chatId);
    const { snapshots, restoredState } = rollbackDeletedMessage(rec.snapshots, messageId);
    if (!restoredState) return null;
    rec.snapshots = snapshots;
    rec.current = cloneState(restoredState);
    await spindle.storage.setJson(chatPath(chatId), rec);
    return cloneState(restoredState);
  }
  async copyChatState(sourceChatId, targetChatId) {
    const src = await this.ensureChat(sourceChatId);
    const cloned = {
      current: cloneState(src.current),
      snapshots: src.snapshots.map((s) => ({
        messageId: s.messageId,
        swipeIndex: s.swipeIndex,
        beforeState: cloneState(s.beforeState),
        state: cloneState(s.state)
      }))
    };
    this.chats.set(targetChatId, cloned);
    await spindle.storage.setJson(chatPath(targetChatId), cloned);
  }
  async resetChat(chatId) {
    const fresh = { current: createDefaultState(), snapshots: [] };
    this.chats.set(chatId, fresh);
    this.turnBaselines.delete(chatId);
    await spindle.storage.setJson(chatPath(chatId), fresh);
    return cloneState(fresh.current);
  }
};
var bioStore = new BioStore();

// src/backend/entry.ts
var toolCommittedChat = /* @__PURE__ */ new Set();
var turnCommittedChat = /* @__PURE__ */ new Set();
function advanceClockByMinutes(clock, minutes) {
  const cur = parseClock(clock) ?? 12;
  const totalMins = Math.round(cur * 60 + clamp(minutes, 1, 1440)) % 1440;
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
function emitToasts(settings, events) {
  for (const evt of events) {
    if (evt.category === "digestion" && settings.toasts.digestion) {
      spindle.toast.info(evt.message);
    } else if (evt.category === "struggle" && settings.toasts.struggle) {
      spindle.toast.warning(evt.message);
    } else if (evt.category === "absorption" && settings.toasts.absorption) {
      spindle.toast.success(evt.message);
    } else if (evt.category === "organs" && settings.toasts.organs) {
      spindle.toast.info(evt.message);
    }
  }
}
async function commitTurn(chatId, messageId, patches, swipeIndex = 0) {
  const settings = await bioStore.loadSettings();
  let state = await bioStore.getState(chatId);
  let latestTime = null;
  const patchActions = [];
  for (const patch of patches) {
    const applied = applyPatch(state, patch);
    state = applied.state;
    if (applied.newTime) latestTime = applied.newTime;
    if (applied.actions.length) patchActions.push(...applied.actions);
  }
  if (!latestTime && settings.autoAdvanceMinutes > 0) {
    latestTime = advanceClockByMinutes(state.time, settings.autoAdvanceMinutes);
  }
  const result = runTick(state, latestTime, settings, patchActions);
  turnCommittedChat.add(chatId);
  await bioStore.commitState(chatId, result.state, messageId, swipeIndex);
  emitToasts(settings, result.events);
  if (chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({
      type: "STATE_UPDATED",
      state: result.state,
      events: result.events
    });
  }
  return result;
}
var GEAR_ZONE_ENUM = [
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
var CHARACTER_SCHEMA = {
  type: "object",
  description: "Update the target character profile. When first introducing a character, fill out ALL known fields right away (species, gender, appearance, structured wornGear slots, heightCm, weightKg, hipSize, breastSize/bustShape, and hasPenis + penis/balls stats when applicable).",
  properties: {
    name: { type: "string" },
    species: { type: "string" },
    bodyType: { type: "string", enum: ["humanoid", "feral", "serpentine", "plant", "slime"] },
    stomachCount: { type: "number", enum: [1, 2], description: "1 = normal stomach, 2 = dual-chamber (e.g. Centaur Upper -> Lower)." },
    gender: { type: "string" },
    pronouns: { type: "string" },
    age: { type: "string" },
    skinTone: {
      type: "string",
      enum: ["fair", "light", "warm", "tan", "olive", "brown", "deep", "pale", "leaf", "crimson", "tawny", "obsidian", "slime"]
    },
    hair: { type: "string" },
    eyes: { type: "string" },
    build: { type: "string" },
    bellyBuild: {
      type: "string",
      enum: ["auto", "petite", "average", "athletic", "muscular", "soft", "fat"],
      description: "Midriff/flat-belly shape preset for the 3D Belly model (auto infers from build & BMI)."
    },
    features: { type: "string" },
    wornGear: {
      type: "array",
      description: "Structured clothing & gear slots worn by this character (ALWAYS use this for clothing/outfits instead of plain text).",
      items: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          material: { type: "string", enum: ["cloth", "leather", "metal", "plastic", "silicone", "magic"] },
          zone: { type: "string", enum: GEAR_ZONE_ENUM },
          volume: { type: "number" }
        }
      }
    },
    addGear: {
      type: "array",
      description: "Equip additional clothing/gear items without replacing existing slots.",
      items: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          material: { type: "string", enum: ["cloth", "leather", "metal", "plastic", "silicone", "magic"] },
          zone: { type: "string", enum: GEAR_ZONE_ENUM },
          volume: { type: "number" }
        }
      }
    },
    removeGear: { type: "array", items: { type: "string" }, description: "Names/IDs of worn items removed or stripped." },
    heightCm: { type: "number", description: "Height in cm." },
    weightKg: { type: "number", description: "Weight in kg." },
    breastSize: { type: "number", description: "EU cup scale (0=Flat/Male, 1=A, 2=B, 3=C, 4=D, 6=F, ...)." },
    bustShape: { type: "string", enum: ["auto", "perky", "natural", "heavy", "pendulous"] },
    hipSize: { type: "number", description: "Hip/ass circumference in cm \u2014 set realistically for their height, weight, and build (do not default to 90)." },
    hasPenis: { type: "boolean", description: "Set true for male/futa characters with a penis & balls." },
    penisType: { type: "string", enum: ["human", "canine", "equine", "feline", "draconic", "demonic", "tentacle"] },
    penisLengthCm: { type: "number", description: "Penis length in cm \u2014 vary realistically by height/species/build (do not default to 15)." },
    penisGirthCm: { type: "number", description: "Penis girth circumference in cm \u2014 vary realistically (do not default to 12)." },
    penisState: { type: "string", enum: ["soft", "half-hard", "hard", "engorged"] },
    penisCut: { type: "string", enum: ["uncut", "cut"] },
    ballsSize: { type: "number", description: "Balls size scale (1=Grape, 2=Walnut, 3=Plum, 4=Egg, 5=Kiwi, 6=Apple, ...) \u2014 vary realistically." },
    growthProfile: { type: "string", enum: ["balanced", "pear", "bust", "all-around"] }
  }
};
var ACTIONS_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    required: ["kind"],
    properties: {
      kind: {
        type: "string",
        enum: [
          "rub",
          "squeeze",
          "burp",
          "swallowAir",
          "flex",
          "crush",
          "expelColon",
          "passChamber",
          "secreteNectar",
          "constrictPod",
          "formAirBubble",
          "constrictCoils",
          "thrash",
          "pushUp",
          "flip",
          "pressOut",
          "massage",
          "tease",
          "masturbate",
          "gaspAir",
          "settle"
        ]
      },
      targetId: { type: "string" },
      volume: { type: "number" }
    }
  }
};
var ADD_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    required: ["organ", "name"],
    properties: {
      organ: { type: "string", enum: ["stomach", "womb", "balls"] },
      chamber: { type: "number", enum: [0, 1], description: "For dual-stomach preds: 0 = Upper/1st, 1 = Lower/2nd." },
      name: { type: "string" },
      type: { type: "string", enum: ["Food", "Drink", "Prey", "Object", "Fluid"] },
      volume: { type: "number", description: "Volume in liters (1 kg \u2248 1 L)." },
      weightKg: { type: "number", description: "Weight in kg (converted 1:1 to liters)." },
      effect: { type: "string", enum: ["none", "alcohol", "water", "spicy", "soothing", "fatty", "sedative"] },
      material: { type: "string", enum: ["cloth", "leather", "metal", "plastic", "silicone", "magic"] },
      zone: { type: "string", enum: GEAR_ZONE_ENUM },
      gear: {
        type: "array",
        description: "Individual clothing/equipment items on prey (separate from physical appearance).",
        items: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
            material: { type: "string", enum: ["cloth", "leather", "metal", "plastic", "silicone", "magic"] },
            zone: { type: "string", enum: GEAR_ZONE_ENUM },
            integrity: { type: "number" },
            volume: { type: "number" }
          }
        }
      },
      willingness: { type: "string", enum: ["eager", "willing", "reluctant", "fighting"] },
      entry: { type: "string", enum: ["head-first", "feet-first"] },
      posture: { type: "string", enum: ["curled", "inverted", "folded", "crouched", "sprawled", "upright"] },
      depth: { type: "string", enum: ["bottom", "middle", "top"] },
      heightCm: { type: "number" },
      breastSize: { type: "number", description: "EU cup scale (0=Flat, 1=A, 2=B, 3=C, 4=D, ...)." },
      bustShape: { type: "string", enum: ["auto", "perky", "natural", "heavy", "pendulous"] },
      hipSize: { type: "number", description: "Hip circumference in cm." },
      skinTone: {
        type: "string",
        enum: ["fair", "light", "warm", "tan", "olive", "brown", "deep", "pale", "leaf", "crimson", "tawny", "obsidian", "slime"]
      },
      hasPenis: { type: "boolean" },
      penisLengthCm: { type: "number" },
      ballsSize: { type: "number" },
      build: { type: "string" },
      appearance: { type: "string" },
      pose: { type: "string" },
      doing: { type: "string" },
      speech: { type: "string" }
    }
  }
};
var UPDATE_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string" },
      willingness: { type: "string", enum: ["eager", "willing", "reluctant", "fighting"] },
      entry: { type: "string", enum: ["head-first", "feet-first"] },
      posture: { type: "string", enum: ["curled", "inverted", "folded", "crouched", "sprawled", "upright"] },
      depth: { type: "string", enum: ["bottom", "middle", "top"] },
      hold: { type: "boolean" },
      sleeping: { type: "boolean" },
      arousal: { type: "number" },
      heightCm: { type: "number" },
      breastSize: { type: "number" },
      bustShape: { type: "string", enum: ["auto", "perky", "natural", "heavy", "pendulous"] },
      hipSize: { type: "number" },
      skinTone: {
        type: "string",
        enum: ["fair", "light", "warm", "tan", "olive", "brown", "deep", "pale", "leaf", "crimson", "tawny", "obsidian", "slime"]
      },
      hasPenis: { type: "boolean" },
      penisLengthCm: { type: "number" },
      ballsSize: { type: "number" },
      pose: { type: "string" },
      doing: { type: "string" },
      speech: { type: "string" }
    }
  }
};
var REMOVE_SCHEMA = {
  type: "array",
  items: { type: "string" }
};
var BODY_SCHEMA = {
  type: "object",
  description: "Update Body/Anatomy & NSFW module states (arousal, plugged, pussyState, mouthState, inflation, pregnancy, eggs).",
  properties: {
    arousal: { type: "number" },
    edgeLock: { type: "boolean" },
    pregnant: { type: "boolean" },
    pregCount: { type: "number" },
    pregProgress: { type: "number" },
    inflateGasL: { type: "number" },
    inflateLiquidL: { type: "number" },
    anatomy: {
      type: "object",
      properties: {
        plugged: { type: "boolean" },
        bustFlush: { type: "boolean" },
        bustMilk: { type: "boolean" },
        assSpread: { type: "boolean" },
        assSlapped: { type: "boolean" },
        assSlick: { type: "boolean" },
        assCream: { type: "boolean" },
        pussyState: { type: "string", enum: ["calm", "aroused", "soaked", "creampied"] },
        wombState: { type: "string", enum: ["empty", "ovulating", "entering", "flooding", "bloated"] },
        mouthState: { type: "string", enum: ["closed", "parted", "tongue-out", "wide-open", "cum-filled"] }
      }
    }
  }
};
spindle.registerTool({
  name: "bio_patch",
  display_name: "Bio-Tracker Update",
  description: "Record what changed this turn in the character tracker (time/advanceMinutes, activity, added/updated/removed items, pred/prey actions, suppressing). Always advance time via advanceMinutes (even 1-15 min for dialogue/action turns) whenever story time moves forward. Use `actors` array when updating 2+ characters in the same turn.",
  inline_available: true,
  parameters: {
    type: "object",
    properties: {
      actor: {
        type: "string",
        description: "Optional character id or name to target a single character (defaults to active character; auto-creates a new NPC if not found)."
      },
      actors: {
        type: "array",
        description: "Batch multiple per-character updates in ONE bio_patch call (use whenever 2+ predators/NPCs are created or updated in the same turn).",
        items: {
          type: "object",
          required: ["actor"],
          properties: {
            actor: { type: "string", description: "Character name or id (auto-creates NPC if new)." },
            inScene: { type: "boolean" },
            activity: { type: "string", enum: ["resting", "normal", "active", "strenuous"] },
            suppressing: { type: "boolean" },
            sleeping: { type: "boolean" },
            colonClenching: { type: "boolean" },
            character: CHARACTER_SCHEMA,
            body: BODY_SCHEMA,
            add: ADD_SCHEMA,
            update: UPDATE_SCHEMA,
            remove: REMOVE_SCHEMA,
            actions: ACTIONS_SCHEMA
          }
        }
      },
      inScene: { type: "boolean", description: "Mark targeted character as present in or absent from the current scene." },
      time: { type: "string", description: "Exact new story clock in HH:MM format (or use advanceMinutes instead)." },
      advanceMinutes: {
        type: "number",
        description: "Preferred way to advance the story clock by N minutes \u2014 use even for short 1-15 min turns (e.g. 2, 5, 10, 30, 120). Do not wait for 30+ min."
      },
      activity: { type: "string", enum: ["resting", "normal", "active", "strenuous"] },
      suppressing: { type: "boolean" },
      sleeping: { type: "boolean" },
      colonClenching: { type: "boolean" },
      note: { type: "string" },
      character: CHARACTER_SCHEMA,
      body: BODY_SCHEMA,
      actions: ACTIONS_SCHEMA,
      add: ADD_SCHEMA,
      update: UPDATE_SCHEMA,
      remove: REMOVE_SCHEMA
    }
  }
});
spindle.on("TOOL_INVOCATION", async (payload) => {
  if (payload.toolName !== "bio_patch") return "";
  const chatId = bioStore.getActiveChatId();
  if (!chatId) return "No active chat. Stop calling tools and write your reply now.";
  const patch = normalizePatch(payload.args);
  if (!patch) {
    spindle.log.warn(`[Bio-Tracker v2] Ignored empty/invalid bio_patch args: ${JSON.stringify(payload.args)}`);
    return "No valid changes recognized. Do NOT call bio_patch again \u2014 write your narrative reply now.";
  }
  const alreadyCalled = toolCommittedChat.has(chatId);
  const result = await commitTurn(chatId, void 0, [patch]);
  toolCommittedChat.add(chatId);
  const st = result.state;
  const t = computeBellyTelemetry(st);
  const preySummary = st.items.filter((i) => i.organ === "stomach" && i.type === "Prey").map((p) => `${p.name}: ${p.lifeState} ${Math.round(p.progress)}%${p.headSubmerged ? " (head under)" : ""}`).join("; ");
  const eventLine = result.events.length > 0 ? `Events: ${result.events.map((e) => e.message).join(" | ")}
` : "";
  const otherSummaries = st.actors.filter((a) => a.id !== st.activeActorId && a.inScene).map((a) => {
    const aItems = a.items.map((p) => `${p.name}(${p.lifeState} ${Math.round(p.progress)}%)`).join(", ");
    return `${a.character.name || a.id}: ${aItems || "empty"}`;
  }).join(" | ");
  const nowLine = `Now (${st.time}): Stomach ${t.totalBellyL}/${t.capacityL}L (solid:${t.solidL}L slurry:${t.slurryL}L) | Acid ${Math.round(st.acid)}% | Indigestion ${Math.round(st.indigestion)}% | Belly: ${t.sizeLabel} (${t.shape}, ${t.feel}, ${t.loudnessLabel})` + (preySummary ? ` | Prey: ${preySummary}` : "") + (otherSummaries ? ` | Other in-scene: ${otherSummaries}` : "");
  spindle.log.info(`[Bio-Tracker v2] TOOL_INVOCATION committed for ${chatId}: ${nowLine}`);
  const stopRule = alreadyCalled ? "STOP calling bio_patch \u2014 you already updated this turn. Narrate the outcomes above now." : "Narrate these updated outcomes accurately. Do NOT call bio_patch again this turn.";
  return `${eventLine}${nowLine}
${stopRule}`;
});
spindle.registerInterceptor(async (messages, context) => {
  const ctx = context;
  const chatId = ctx?.chatId;
  if (!chatId) return messages;
  toolCommittedChat.delete(chatId);
  turnCommittedChat.delete(chatId);
  bioStore.setActiveChatId(chatId);
  const settings = await bioStore.loadSettings();
  const isReplacement = ctx.generationType === "swipe" || ctx.generationType === "regenerate";
  const state = await bioStore.prepareTurnBaseline(chatId, isReplacement);
  if (isReplacement) {
    spindle.sendToFrontend({ type: "STATE_UPDATED", state });
  }
  const promptText = buildCompactPrompt(state, settings);
  const cleaned = messages.map((msg) => {
    if (typeof msg.content === "string" && msg.content.includes("<bio_patch>")) {
      return { ...msg, content: msg.content.replace(/<bio_patch>[\s\S]*?<\/bio_patch>/gi, "").trimEnd() };
    }
    return msg;
  });
  return {
    messages: [{ role: "system", content: promptText }, ...cleaned],
    breakdown: [{ messageIndex: 0, name: "Bio-Tracker v2" }]
  };
}, 50);
spindle.registerMessageContentProcessor(async (ctx) => {
  if (ctx.origin === "render") return;
  const hasJsonBlock = ctx.content.includes("<bio_patch>");
  if (ctx.origin === "update" && !hasJsonBlock) return;
  const currentState = await bioStore.getState(ctx.chatId);
  const hasQueuedUiActions = currentState.pendingActions.length > 0;
  const alreadyCommitted = toolCommittedChat.has(ctx.chatId);
  if (!hasJsonBlock && !hasQueuedUiActions) {
    if (alreadyCommitted) {
      await bioStore.commitState(ctx.chatId, currentState, ctx.messageId, ctx.swipeIndex ?? 0);
      toolCommittedChat.delete(ctx.chatId);
    }
    return;
  }
  toolCommittedChat.delete(ctx.chatId);
  const { patches: jsonPatches, cleanedContent } = hasJsonBlock ? extractJsonPatches(ctx.content) : { patches: [], cleanedContent: ctx.content };
  if (jsonPatches.length > 0 || hasQueuedUiActions) {
    await commitTurn(ctx.chatId, ctx.messageId, jsonPatches, ctx.swipeIndex ?? 0);
  }
  return hasJsonBlock ? { content: cleanedContent } : void 0;
}, 50);
spindle.on("GENERATION_ENDED", async (raw) => {
  const payload = raw;
  if (payload?.error || !payload?.chatId) return;
  const alreadyCommitted = toolCommittedChat.has(payload.chatId);
  const turnRan = turnCommittedChat.has(payload.chatId);
  toolCommittedChat.delete(payload.chatId);
  turnCommittedChat.delete(payload.chatId);
  const settings = await bioStore.loadSettings();
  const currentState = await bioStore.getState(payload.chatId);
  if (alreadyCommitted && payload.messageId) {
    await bioStore.commitState(payload.chatId, currentState, payload.messageId, 0);
  }
  if (currentState.pendingActions.length > 0) {
    await commitTurn(payload.chatId, payload.messageId, []);
    return;
  }
  if (!turnRan && settings.autoAdvanceMinutes > 0) {
    await commitTurn(payload.chatId, payload.messageId, []);
  }
});
spindle.on("MESSAGE_SWIPED", async (payload) => {
  const chatId = payload?.chatId;
  const messageId = payload?.message?.id;
  if (!chatId || !messageId) return;
  if (payload.action === "navigated" || payload.action === "deleted") {
    const activeSwipe = typeof payload.message.swipe_id === "number" ? payload.message.swipe_id : payload.swipeId;
    const restored = await bioStore.restoreSwipe(chatId, messageId, activeSwipe);
    if (restored && chatId === bioStore.getActiveChatId()) {
      spindle.sendToFrontend({ type: "STATE_UPDATED", state: restored });
      spindle.log.info(`[Bio-Tracker v2] Restored swipe ${activeSwipe} for message ${messageId}`);
    }
  }
});
spindle.on("MESSAGE_DELETED", async (raw) => {
  const payload = raw;
  const chatId = payload?.chatId ?? bioStore.getActiveChatId();
  const messageId = payload?.messageId ?? payload?.id ?? payload?.message?.id;
  if (!chatId || !messageId) return;
  const restored = await bioStore.handleMessageDeleted(chatId, messageId);
  if (restored && chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({ type: "STATE_UPDATED", state: restored });
    spindle.toast.info("Bio-Tracker rolled back after message delete.");
  }
});
spindle.on("CHAT_FORKED", async (payload) => {
  const p = payload;
  if (p?.sourceChatId && p?.forkedChatId) {
    await bioStore.copyChatState(p.sourceChatId, p.forkedChatId);
  }
});
spindle.on("CHAT_SWITCHED", async (raw) => {
  const payload = raw;
  const chatId = payload?.chatId ?? null;
  bioStore.setActiveChatId(chatId);
  if (!chatId) return;
  const [settings, state] = await Promise.all([bioStore.loadSettings(), bioStore.getState(chatId)]);
  spindle.sendToFrontend({ type: "SETTINGS_UPDATED", settings });
  spindle.sendToFrontend({ type: "STATE_UPDATED", state });
});
spindle.onFrontendMessage(async (raw) => {
  const msg = raw;
  const chatId = bioStore.getActiveChatId();
  if (msg.type === "GET_STATE") {
    const settings = await bioStore.loadSettings();
    spindle.sendToFrontend({ type: "SETTINGS_UPDATED", settings });
    if (chatId) {
      const state = await bioStore.getState(chatId);
      spindle.sendToFrontend({ type: "STATE_UPDATED", state });
    }
    return;
  }
  if (msg.type === "UPDATE_SETTINGS") {
    const saved = await bioStore.saveSettings(msg.settings);
    spindle.sendToFrontend({ type: "SETTINGS_UPDATED", settings: saved });
    return;
  }
  if (msg.type === "UPDATE_STATE") {
    if (!chatId) return;
    await bioStore.commitState(chatId, msg.state);
    spindle.sendToFrontend({ type: "STATE_UPDATED", state: msg.state });
    return;
  }
  if (msg.type === "RESET_STATE") {
    if (!chatId) return;
    const fresh = await bioStore.resetChat(chatId);
    spindle.sendToFrontend({ type: "STATE_UPDATED", state: fresh });
    spindle.toast.info("Bio-Tracker state reset for this chat.");
    return;
  }
  if (msg.type === "GET_THEME") {
    try {
      const theme = await spindle.theme.getCurrent();
      spindle.sendToFrontend({
        type: "THEME_INFO",
        mode: theme.mode,
        accent: theme.accent,
        fontScale: theme.fontScale,
        radiusScale: theme.radiusScale
      });
    } catch {
      spindle.sendToFrontend({
        type: "THEME_INFO",
        mode: "dark",
        accent: { h: 210, s: 70, l: 55 },
        fontScale: 1,
        radiusScale: 1
      });
    }
  }
});
spindle.log.info("Bio-Tracker v2 backend loaded");
