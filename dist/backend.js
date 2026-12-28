// src/shared/defaults.ts
function createDefaultSettings() {
  return {
    protocol: "auto",
    digestionEngine: true,
    struggleEngine: true,
    nutrientAbsorption: true,
    unbirthEngine: false,
    cockVoreEngine: false,
    toasts: {
      digestion: true,
      struggle: true,
      absorption: false,
      organs: true,
      errors: true
    },
    ui: {
      btnOpacity: 0.55,
      panelWidth: 360
    }
  };
}
function createDefaultState() {
  return {
    version: 2,
    time: "12:00",
    turn: 0,
    character: {
      name: "",
      heightCm: 165,
      weightKg: 60,
      breastSize: 2,
      hipSize: 90
    },
    stomachCapacity: 5,
    acid: 25,
    indigestion: 0,
    suppressing: false,
    wombCapacity: 3,
    ballsCapacity: 2,
    totalDigestedVol: 0,
    items: [],
    nextItemId: 1,
    recentEvents: []
  };
}
function cloneState(state) {
  return {
    ...state,
    character: { ...state.character },
    items: state.items.map((item) => ({ ...item })),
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

// src/backend/patch.ts
var VALID_ORGANS = /* @__PURE__ */ new Set(["stomach", "bowels", "womb", "balls"]);
var VALID_TYPES = /* @__PURE__ */ new Set(["Food", "Drink", "Prey", "Waste", "Fluid"]);
var VALID_WILL = /* @__PURE__ */ new Set(["willing", "reluctant", "fighting"]);
var PATCH_TAG_RE = /<bio_patch>([\s\S]*?)<\/bio_patch>/gi;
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
function normalizePatch(raw) {
  const patch = {};
  let hasAnything = false;
  if (typeof raw.time === "string" && parseClock(raw.time) !== null) {
    patch.time = raw.time.trim();
    hasAnything = true;
  }
  if (typeof raw.suppressing === "boolean") {
    patch.suppressing = raw.suppressing;
    hasAnything = true;
  }
  if (typeof raw.note === "string" && raw.note.trim()) {
    patch.note = raw.note.trim().slice(0, 200);
    hasAnything = true;
  }
  if (raw.character && typeof raw.character === "object" && !Array.isArray(raw.character)) {
    const c = raw.character;
    const out = {};
    if (typeof c.name === "string") out.name = c.name.trim().slice(0, 80);
    if (typeof c.heightCm === "number" && Number.isFinite(c.heightCm)) out.heightCm = clamp(c.heightCm, 20, 500);
    if (typeof c.weightKg === "number" && Number.isFinite(c.weightKg)) out.weightKg = clamp(c.weightKg, 1, 2e3);
    if (typeof c.breastSize === "number" && Number.isFinite(c.breastSize)) out.breastSize = clamp(c.breastSize, 0, 50);
    if (typeof c.hipSize === "number" && Number.isFinite(c.hipSize)) out.hipSize = clamp(c.hipSize, 20, 500);
    if (Object.keys(out).length > 0) {
      patch.character = out;
      hasAnything = true;
    }
  }
  if (Array.isArray(raw.add)) {
    const adds = [];
    for (const entry of raw.add) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry;
      const organ = typeof e.organ === "string" && VALID_ORGANS.has(e.organ) ? e.organ : "stomach";
      const name = typeof e.name === "string" ? e.name.trim().slice(0, 80) : "";
      const volume = typeof e.volume === "number" && Number.isFinite(e.volume) ? Math.max(0.01, e.volume) : 0;
      if (!name || volume <= 0) continue;
      const item = { organ, name, volume };
      if (typeof e.type === "string" && VALID_TYPES.has(e.type)) item.type = e.type;
      if (typeof e.willingness === "string" && VALID_WILL.has(e.willingness)) {
        item.willingness = e.willingness;
      }
      if (typeof e.stamina === "number" && Number.isFinite(e.stamina)) item.stamina = clamp(e.stamina, 0, 100);
      if (typeof e.note === "string" && e.note.trim()) item.note = e.note.trim().slice(0, 160);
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
      const id = typeof e.id === "string" ? e.id.trim() : "";
      if (!id) continue;
      const upd = { id };
      if (typeof e.organ === "string" && VALID_ORGANS.has(e.organ)) upd.organ = e.organ;
      if (typeof e.name === "string" && e.name.trim()) upd.name = e.name.trim().slice(0, 80);
      if (typeof e.type === "string" && VALID_TYPES.has(e.type)) upd.type = e.type;
      if (typeof e.volume === "number" && Number.isFinite(e.volume)) upd.volume = Math.max(0.01, e.volume);
      if (typeof e.progress === "number" && Number.isFinite(e.progress)) upd.progress = clamp(e.progress, 0, 100);
      if (typeof e.willingness === "string" && VALID_WILL.has(e.willingness)) {
        upd.willingness = e.willingness;
      }
      if (typeof e.stamina === "number" && Number.isFinite(e.stamina)) upd.stamina = clamp(e.stamina, 0, 100);
      if (typeof e.note === "string") upd.note = e.note.trim().slice(0, 160);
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
  return hasAnything ? patch : null;
}
function applyPatch(base, patch) {
  const next = cloneState(base);
  const clockNow = parseClock(patch.time ?? next.time) ?? 12;
  if (patch.character) {
    next.character = { ...next.character, ...patch.character };
  }
  if (typeof patch.suppressing === "boolean") {
    next.suppressing = patch.suppressing;
  }
  if (patch.remove?.length) {
    const dropIds = new Set(patch.remove);
    next.items = next.items.filter((item) => !dropIds.has(item.id));
  }
  if (patch.update?.length) {
    const byId = new Map(patch.update.map((u) => [u.id, u]));
    next.items = next.items.map((item) => {
      const upd = byId.get(item.id);
      if (!upd) return item;
      return {
        ...item,
        organ: upd.organ ?? item.organ,
        name: upd.name ?? item.name,
        type: upd.type ?? item.type,
        volume: upd.volume ?? item.volume,
        progress: upd.progress ?? item.progress,
        willingness: upd.willingness ?? item.willingness,
        stamina: upd.stamina ?? item.stamina,
        note: upd.note !== void 0 ? upd.note : item.note
      };
    });
  }
  if (patch.add?.length) {
    for (const add of patch.add) {
      const id = `i${next.nextItemId++}`;
      next.items.push({
        id,
        organ: add.organ,
        name: add.name,
        type: add.type ?? "Food",
        volume: add.volume,
        progress: 0,
        willingness: add.willingness ?? "reluctant",
        stamina: add.stamina ?? 100,
        struggleRate: 0,
        addedAt: clockNow,
        note: add.note
      });
    }
  }
  if (patch.note) {
    next.recentEvents = [...next.recentEvents.slice(-9), patch.note];
  }
  return { state: next, newTime: patch.time ?? null };
}

// src/prompts/base.txt
var base_default = "[Bio-Tracker] Backend owns all math (acid, digestion %, struggle, absorption, growth). Report ONLY what changed this turn\u2014never rewrite the whole state.\n";

// src/prompts/protocol-tools.txt
var protocol_tools_default = 'Update state by calling `bio_patch` once with only changed fields:\n- `time`: new "HH:MM" clock when story time advances\n- `add`: new items `{ organ, name, type?, volume, willingness? }` (volume in liters)\n- `update`: changed items `{ id, organ?, willingness?, stamina?, volume?, note? }`\n- `remove`: item IDs removed/released/regurgitated\n- `suppressing`: true/false if actively suppressing prey\nDo NOT emit XML or JSON patch tags in your reply when calling the tool.\n';

// src/prompts/protocol-json.txt
var protocol_json_default = 'If anything changed, end your reply with one compact block (stripped from chat automatically):\n<bio_patch>{"time":"HH:MM","add":[{"organ":"stomach","name":"...","type":"Food|Drink|Prey","volume":0.5,"willingness":"willing|reluctant|fighting"}],"update":[{"id":"p1","willingness":"fighting"}],"remove":["p2"],"suppressing":false}</bio_patch>\nInclude only fields that changed this turn. Omit the block entirely if nothing changed.\n';

// src/prompts/organs.txt
var organs_default = "Extra organs enabled: {{ORGANS}}. Use the matching `organ` name in `add`/`update` when items enter them.\n";

// src/backend/prompt-builder.ts
function sumOrgan(state, organ) {
  return state.items.filter((i) => i.organ === organ).reduce((acc, i) => acc + i.volume, 0);
}
function formatItems(state, organ) {
  const list = state.items.filter((i) => i.organ === organ);
  if (list.length === 0) return "none";
  return list.map((i) => {
    const extras = i.type === "Prey" ? ` ${i.willingness} stam:${Math.round(i.stamina)}%` : "";
    return `[${i.id} "${i.name}" ${i.type} ${i.volume.toFixed(1)}L ${Math.round(i.progress)}%${extras}]`;
  }).join(", ");
}
function buildCompactPrompt(state, settings) {
  const lines = [base_default.trim()];
  const charName = state.character.name || "Character";
  lines.push(
    `State (${charName}) | Time: ${state.time} | Wt: ${state.character.weightKg.toFixed(1)}kg | Stomach: ${sumOrgan(state, "stomach").toFixed(1)}/${state.stomachCapacity.toFixed(1)}L (acid ${Math.round(state.acid)}%, indigestion ${Math.round(state.indigestion)}%, suppressing: ${state.suppressing ? "yes" : "no"})`
  );
  lines.push(`Stomach items: ${formatItems(state, "stomach")}`);
  lines.push(`Bowels: ${formatItems(state, "bowels")}`);
  const extraOrgans = [];
  if (settings.unbirthEngine) {
    extraOrgans.push("womb");
    lines.push(
      `Womb (${sumOrgan(state, "womb").toFixed(1)}/${state.wombCapacity.toFixed(1)}L): ${formatItems(state, "womb")}`
    );
  }
  if (settings.cockVoreEngine) {
    extraOrgans.push("balls");
    lines.push(
      `Balls (${sumOrgan(state, "balls").toFixed(1)}/${state.ballsCapacity.toFixed(1)}L): ${formatItems(state, "balls")}`
    );
  }
  if (state.recentEvents.length > 0) {
    lines.push(`Recent: ${state.recentEvents.slice(-3).join(" | ")}`);
  }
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

// src/backend/sim/absorption.ts
function runAbsorption(state, digestedVolume) {
  if (digestedVolume <= 0) return [];
  state.totalDigestedVol = Number((state.totalDigestedVol + digestedVolume).toFixed(3));
  const weightGain = Number((digestedVolume * 0.35).toFixed(2));
  const hipGain = Number((digestedVolume * 0.2).toFixed(2));
  const breastGain = Number((digestedVolume * 0.08).toFixed(2));
  state.character.weightKg = Number((state.character.weightKg + weightGain).toFixed(2));
  state.character.hipSize = Number((state.character.hipSize + hipGain).toFixed(2));
  state.character.breastSize = Number((state.character.breastSize + breastGain).toFixed(2));
  return [
    {
      category: "absorption",
      message: `Absorbed ${digestedVolume.toFixed(2)}L (+${weightGain.toFixed(2)}kg).`
    }
  ];
}

// src/backend/sim/digestion.ts
var BASE_RATE_PER_HOUR = 18;
var WILL_SPEED = {
  willing: 1.25,
  reluctant: 1,
  fighting: 0.75
};
function runDigestion(state, elapsedHours) {
  const events = [];
  let digestedVolume = 0;
  const stomachItems = state.items.filter((i) => i.organ === "stomach");
  const stomachVol = stomachItems.reduce((acc, i) => acc + i.volume, 0);
  const fillRatio = state.stomachCapacity > 0 ? stomachVol / state.stomachCapacity : 0;
  if (stomachItems.length > 0) {
    const rise = (8 + fillRatio * 14) * elapsedHours;
    state.acid = clamp(state.acid + rise, 0, 100);
  } else {
    state.acid = clamp(state.acid - 10 * elapsedHours, 20, 100);
  }
  const acidMult = 0.5 + state.acid / 100;
  const updated = [];
  for (const item of state.items) {
    if (item.organ === "stomach") {
      const typeMult = item.type === "Drink" ? 1.8 : item.type === "Prey" ? 0.8 : 1;
      const willMult = item.type === "Prey" ? WILL_SPEED[item.willingness] ?? 1 : 1;
      const delta = BASE_RATE_PER_HOUR * acidMult * typeMult * willMult * elapsedHours;
      const nextProgress = clamp(item.progress + delta, 0, 100);
      if (nextProgress >= 100) {
        digestedVolume += item.volume;
        if (item.type === "Drink") {
          events.push({ category: "digestion", message: `${item.name} fully absorbed.` });
          continue;
        }
        updated.push({
          ...item,
          organ: "bowels",
          name: item.type === "Prey" ? `${item.name} (remains)` : `${item.name} (waste)`,
          type: "Waste",
          progress: 0,
          volume: Math.max(0.05, Number((item.volume * 0.25).toFixed(2))),
          stamina: 0,
          struggleRate: 0
        });
        events.push({
          category: "digestion",
          message: `${item.name} finished digesting and moved to bowels.`
        });
      } else {
        updated.push({ ...item, progress: nextProgress });
      }
      continue;
    }
    if (item.organ === "bowels") {
      const transit = 15 * elapsedHours;
      const nextProgress = clamp(item.progress + transit, 0, 100);
      if (nextProgress >= 100) {
        events.push({ category: "digestion", message: `${item.name} passed through bowels.` });
        continue;
      }
      updated.push({ ...item, progress: nextProgress });
      continue;
    }
    updated.push(item);
  }
  state.items = updated;
  return { digestedVolume, events };
}

// src/backend/sim/organs.ts
function runExtraOrgans(state, settings, elapsedHours) {
  const events = [];
  let absorbedVolume = 0;
  const remaining = [];
  for (const item of state.items) {
    if (item.organ === "womb" && settings.unbirthEngine) {
      const nextProgress = clamp(item.progress + 12 * elapsedHours, 0, 100);
      if (nextProgress >= 100) {
        absorbedVolume += item.volume;
        events.push({ category: "organs", message: `${item.name} was absorbed in the womb.` });
        continue;
      }
      remaining.push({ ...item, progress: nextProgress });
      continue;
    }
    if (item.organ === "balls" && settings.cockVoreEngine) {
      const nextProgress = clamp(item.progress + 14 * elapsedHours, 0, 100);
      if (nextProgress >= 100) {
        events.push({ category: "organs", message: `${item.name} was fully converted in the balls.` });
        remaining.push({
          ...item,
          name: `${item.name} (fluid)`,
          type: "Fluid",
          progress: 100,
          stamina: 0,
          struggleRate: 0
        });
        continue;
      }
      remaining.push({ ...item, progress: nextProgress });
      continue;
    }
    remaining.push(item);
  }
  state.items = remaining;
  return { absorbedVolume, events };
}

// src/backend/sim/struggle.ts
var WILL_FACTOR = {
  willing: 0.1,
  reluctant: 0.6,
  fighting: 1.5
};
function runStruggle(state, elapsedHours) {
  const events = [];
  let totalStruggle = 0;
  let hasLivePrey = false;
  for (const item of state.items) {
    if (item.organ !== "stomach" || item.type !== "Prey") {
      if (item.struggleRate !== 0) item.struggleRate = 0;
      continue;
    }
    hasLivePrey = true;
    const will = WILL_FACTOR[item.willingness] ?? 0.6;
    const consciousness = clamp(1 - item.progress / 120, 0.1, 1);
    const sizeFactor = clamp(item.volume / Math.max(0.5, state.stomachCapacity * 0.5), 0.3, 2);
    const staminaDrain = (10 + 18 * will + state.acid * 0.1) * elapsedHours;
    item.stamina = clamp(item.stamina - staminaDrain, 0, 100);
    const stamFactor = clamp(item.stamina / 100, 0.1, 1);
    const rate = Number((12 * will * consciousness * stamFactor * sizeFactor).toFixed(2));
    item.struggleRate = rate;
    totalStruggle += rate;
  }
  if (hasLivePrey) {
    const suppressionMult = state.suppressing ? 0.45 : 1;
    const gain = totalStruggle * suppressionMult * elapsedHours;
    state.indigestion = clamp(state.indigestion + gain - 6 * elapsedHours, 0, 100);
    if (state.indigestion >= 100) {
      const escapingIdx = state.items.findIndex(
        (i) => i.organ === "stomach" && i.type === "Prey" && i.willingness !== "willing"
      );
      if (escapingIdx !== -1) {
        const escaped = state.items[escapingIdx];
        state.items.splice(escapingIdx, 1);
        events.push({
          category: "struggle",
          message: `Indigestion hit 100%! ${escaped.name} was regurgitated and escaped.`
        });
      } else {
        events.push({
          category: "struggle",
          message: "Indigestion hit 100% \u2014 severe nausea!"
        });
      }
      state.indigestion = 40;
    }
  } else {
    state.indigestion = clamp(state.indigestion - 14 * elapsedHours, 0, 100);
  }
  return events;
}

// src/backend/sim/tick.ts
function runTick(inputState, newTime, settings) {
  const state = cloneState(inputState);
  const events = [];
  const elapsedHours = newTime ? clockDelta(state.time, newTime) : 0;
  if (newTime) {
    state.time = newTime;
  }
  state.turn += 1;
  if (elapsedHours <= 0) {
    return { state, elapsedHours: 0, events };
  }
  let totalDigested = 0;
  if (settings.digestionEngine) {
    const dig = runDigestion(state, elapsedHours);
    totalDigested += dig.digestedVolume;
    events.push(...dig.events);
  }
  if (settings.unbirthEngine || settings.cockVoreEngine) {
    const org = runExtraOrgans(state, settings, elapsedHours);
    totalDigested += org.absorbedVolume;
    events.push(...org.events);
  }
  if (settings.struggleEngine) {
    events.push(...runStruggle(state, elapsedHours));
  }
  if (settings.nutrientAbsorption && totalDigested > 0) {
    events.push(...runAbsorption(state, totalDigested));
  }
  if (events.length > 0) {
    state.recentEvents = [
      ...state.recentEvents,
      ...events.map((e) => e.message)
    ].slice(-10);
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
var BioStore = class {
  activeChatId = null;
  settings = createDefaultSettings();
  settingsLoaded = false;
  chats = /* @__PURE__ */ new Map();
  getActiveChatId() {
    return this.activeChatId;
  }
  setActiveChatId(chatId) {
    this.activeChatId = chatId;
  }
  async loadSettings() {
    if (this.settingsLoaded) return { ...this.settings };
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
    return { ...this.settings };
  }
  getSettings() {
    return {
      ...this.settings,
      toasts: { ...this.settings.toasts },
      ui: { ...this.settings.ui }
    };
  }
  async saveSettings(next) {
    this.settings = {
      ...next,
      toasts: { ...next.toasts },
      ui: { ...next.ui }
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
        current: loaded?.current?.version === 2 ? cloneState(loaded.current) : createDefaultState(),
        snapshots: Array.isArray(loaded?.snapshots) ? loaded.snapshots : []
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
   * Returns the baseline state for a message:
   * - If we're regenerating/swiping an existing `messageId`, return the snapshot
   *   from immediately BEFORE that message (so the tick is idempotent).
   * - Otherwise return `current`.
   */
  async getBaselineForMessage(chatId, messageId) {
    const rec = await this.ensureChat(chatId);
    if (!messageId) return cloneState(rec.current);
    const idx = rec.snapshots.findIndex((s) => s.messageId === messageId);
    if (idx === -1) return cloneState(rec.current);
    if (idx === 0) return createDefaultState();
    return cloneState(rec.snapshots[idx - 1].state);
  }
  async commitState(chatId, state, messageId) {
    const rec = await this.ensureChat(chatId);
    const cloned = cloneState(state);
    rec.current = cloned;
    if (messageId) {
      const idx = rec.snapshots.findIndex((s) => s.messageId === messageId);
      if (idx !== -1) {
        rec.snapshots[idx] = { messageId, state: cloneState(cloned) };
        rec.snapshots = rec.snapshots.slice(0, idx + 1);
      } else {
        rec.snapshots.push({ messageId, state: cloneState(cloned) });
        if (rec.snapshots.length > MAX_SNAPSHOTS_PER_CHAT) {
          rec.snapshots = rec.snapshots.slice(-MAX_SNAPSHOTS_PER_CHAT);
        }
      }
    }
    await spindle.storage.setJson(chatPath(chatId), rec);
  }
  async resetChat(chatId) {
    const fresh = { current: createDefaultState(), snapshots: [] };
    this.chats.set(chatId, fresh);
    await spindle.storage.setJson(chatPath(chatId), fresh);
    return cloneState(fresh.current);
  }
};
var bioStore = new BioStore();

// src/backend/entry.ts
var pendingToolPatches = /* @__PURE__ */ new Map();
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
async function commitTurn(chatId, messageId, patches) {
  const settings = await bioStore.loadSettings();
  let state = await bioStore.getBaselineForMessage(chatId, messageId);
  let latestTime = null;
  for (const patch of patches) {
    const applied = applyPatch(state, patch);
    state = applied.state;
    if (applied.newTime) latestTime = applied.newTime;
  }
  const result = runTick(state, latestTime, settings);
  await bioStore.commitState(chatId, result.state, messageId);
  emitToasts(settings, result.events);
  if (chatId === bioStore.getActiveChatId()) {
    spindle.sendToFrontend({
      type: "STATE_UPDATED",
      state: result.state,
      events: result.events
    });
  }
}
spindle.registerTool({
  name: "bio_patch",
  display_name: "Bio-Tracker Update",
  description: "Record only what changed this turn in the character tracker (time, added/updated/removed items, suppressing state).",
  inline_available: true,
  parameters: {
    type: "object",
    properties: {
      time: { type: "string", description: "New story clock in HH:MM format." },
      suppressing: { type: "boolean", description: "Whether actively suppressing prey." },
      note: { type: "string", description: "Short one-line note of what happened." },
      add: {
        type: "array",
        items: {
          type: "object",
          required: ["organ", "name", "volume"],
          properties: {
            organ: { type: "string", enum: ["stomach", "bowels", "womb", "balls"] },
            name: { type: "string" },
            type: { type: "string", enum: ["Food", "Drink", "Prey", "Waste", "Fluid"] },
            volume: { type: "number", description: "Volume in liters." },
            willingness: { type: "string", enum: ["willing", "reluctant", "fighting"] },
            stamina: { type: "number" },
            note: { type: "string" }
          }
        }
      },
      update: {
        type: "array",
        items: {
          type: "object",
          required: ["id"],
          properties: {
            id: { type: "string" },
            organ: { type: "string", enum: ["stomach", "bowels", "womb", "balls"] },
            name: { type: "string" },
            type: { type: "string", enum: ["Food", "Drink", "Prey", "Waste", "Fluid"] },
            volume: { type: "number" },
            willingness: { type: "string", enum: ["willing", "reluctant", "fighting"] },
            stamina: { type: "number" },
            note: { type: "string" }
          }
        }
      },
      remove: {
        type: "array",
        items: { type: "string" },
        description: "Item IDs removed/released/regurgitated."
      }
    }
  }
});
spindle.on("TOOL_INVOCATION", async (payload) => {
  if (payload.toolName !== "bio_patch") return "";
  const chatId = bioStore.getActiveChatId();
  if (!chatId) return "No active chat.";
  const patch = normalizePatch(payload.args);
  if (!patch) return "No valid changes provided.";
  const queue = pendingToolPatches.get(chatId) ?? [];
  queue.push(patch);
  pendingToolPatches.set(chatId, queue);
  return "Bio-Tracker patch staged.";
});
spindle.registerInterceptor(async (messages, context) => {
  const ctx = context;
  const chatId = ctx?.chatId;
  if (!chatId) return messages;
  bioStore.setActiveChatId(chatId);
  const settings = await bioStore.loadSettings();
  const state = await bioStore.getState(chatId);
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
  if (ctx.origin === "render" || ctx.origin === "update") return;
  const hasJsonBlock = ctx.content.includes("<bio_patch>");
  const queued = pendingToolPatches.get(ctx.chatId) ?? [];
  if (!hasJsonBlock && queued.length === 0) return;
  pendingToolPatches.delete(ctx.chatId);
  const { patches: jsonPatches, cleanedContent } = hasJsonBlock ? extractJsonPatches(ctx.content) : { patches: [], cleanedContent: ctx.content };
  const allPatches = [...queued, ...jsonPatches];
  if (allPatches.length > 0) {
    await commitTurn(ctx.chatId, ctx.messageId, allPatches);
  }
  return hasJsonBlock ? { content: cleanedContent } : void 0;
}, 50);
spindle.on("GENERATION_ENDED", async (payload) => {
  if (payload?.error || !payload?.chatId) return;
  const queued = pendingToolPatches.get(payload.chatId);
  if (!queued || queued.length === 0) return;
  pendingToolPatches.delete(payload.chatId);
  await commitTurn(payload.chatId, payload.messageId, queued);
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
