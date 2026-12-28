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
function progressBar(label, valueText, pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  const tier = clamped >= 85 ? "crit" : clamped >= 60 ? "warn" : "safe";
  const fill = h("div", { className: `bt2-bar-fill ${tier}` });
  fill.style.width = `${clamped}%`;
  return h("div", { className: "bt2-bar-wrap" }, [
    h("div", { className: "bt2-bar-label" }, [
      h("span", { text: label }),
      h("span", { text: valueText })
    ]),
    h("div", { className: "bt2-bar" }, [fill])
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
  return h("div", { className: "bt2-row" }, [h("span", { text: label }), input]);
}
function toggleRow(label, checked, onChange) {
  const input = h("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  return h("label", { className: "bt2-row" }, [h("span", { text: label }), input]);
}

// src/ui/styles.ts
var bioStyles = `
#bt2-fab {
  position: fixed;
  right: 16px;
  bottom: 84px;
  z-index: 9998;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.2);
  background: var(--bt2-accent, #5b8def);
  color: #fff;
  font-size: 18px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(0,0,0,0.35);
  transition: opacity 0.2s, transform 0.15s;
}
#bt2-fab:hover { opacity: 1 !important; transform: scale(1.06); }
#bt2-fab.dragging { cursor: grabbing; opacity: 1 !important; transform: scale(1.08); transition: none; }

#bt2-panel {
  position: fixed;
  top: 64px;
  right: 16px;
  width: var(--bt2-width, 360px);
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 100px);
  max-height: calc(100dvh - 100px);
  z-index: 9999;
  display: none;
  flex-direction: column;
  border-radius: 12px;
  background: var(--bt2-bg, #181a20);
  color: var(--bt2-fg, #e6e8ef);
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.12));
  box-shadow: 0 12px 32px rgba(0,0,0,0.45);
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  overflow: hidden;
  box-sizing: border-box;
}
#bt2-panel.open { display: flex; }

.bt2-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--bt2-border, rgba(255,255,255,0.12));
  font-weight: 600;
}
.bt2-close {
  background: transparent;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 16px;
  padding: 4px 8px;
  opacity: 0.7;
}
.bt2-close:hover { opacity: 1; }

.bt2-tabs {
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 6px 8px 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-bottom: 1px solid var(--bt2-border, rgba(255,255,255,0.12));
}
.bt2-tab-btn {
  flex: 1 0 auto;
  padding: 8px 10px;
  white-space: nowrap;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  font-weight: 500;
  font-size: 13px;
}
.bt2-tab-btn.active {
  opacity: 1;
  border-bottom-color: var(--bt2-accent, #5b8def);
}

.bt2-body {
  padding: 12px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  gap: 10px;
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
    border-radius: 14px;
  }
  .bt2-input, .bt2-select {
    font-size: 14px;
    padding: 7px 9px;
  }
  .bt2-tab-btn {
    padding: 10px 8px;
  }
}

.bt2-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
}
.bt2-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.7;
}

.bt2-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.bt2-input, .bt2-select {
  background: rgba(0,0,0,0.28);
  color: inherit;
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.16));
  border-radius: 6px;
  padding: 5px 8px;
  font-size: 12px;
}
.bt2-input[type="number"] { width: 84px; text-align: right; }
.bt2-input.full { width: 100%; box-sizing: border-box; }

.bt2-bar-wrap {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.bt2-bar-label {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  opacity: 0.85;
}
.bt2-bar {
  height: 7px;
  border-radius: 999px;
  background: rgba(255,255,255,0.1);
  overflow: hidden;
}
.bt2-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--bt2-accent, #5b8def);
  transition: width 0.2s ease;
}
.bt2-bar-fill.warn { background: #e6a23c; }
.bt2-bar-fill.crit { background: #ef5350; }
.bt2-bar-fill.safe { background: #4caf50; }

.bt2-item {
  padding: 8px;
  border-radius: 6px;
  background: rgba(0,0,0,0.22);
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.08));
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.bt2-item-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}
.bt2-btn {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--bt2-border, rgba(255,255,255,0.16));
  background: rgba(255,255,255,0.08);
  color: inherit;
  cursor: pointer;
  font-size: 12px;
}
.bt2-btn:hover { background: rgba(255,255,255,0.14); }
.bt2-btn.danger { color: #ff8a80; border-color: rgba(239,83,80,0.4); }
.bt2-btn.primary { background: var(--bt2-accent, #5b8def); color: #fff; border-color: transparent; }

.bt2-empty { font-size: 12px; opacity: 0.55; font-style: italic; }
.bt2-events { font-size: 11px; opacity: 0.78; line-height: 1.4; }
`;

// src/ui/tabs/character-tab.ts
function renderCharacterTab(state, _settings, onSaveState) {
  const wrap = h("div", { className: "bt2-body" });
  const nameInput = h("input", { className: "bt2-input full" });
  nameInput.type = "text";
  nameInput.placeholder = "Character name";
  nameInput.value = state.character.name;
  nameInput.addEventListener("change", () => {
    onSaveState({ ...state, character: { ...state.character, name: nameInput.value.trim() } });
  });
  const timeInput = h("input", { className: "bt2-input" });
  timeInput.type = "text";
  timeInput.value = state.time;
  timeInput.placeholder = "HH:MM";
  timeInput.style.width = "74px";
  timeInput.addEventListener("change", () => {
    onSaveState({ ...state, time: timeInput.value.trim() });
  });
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Identity & Clock" }),
      nameInput,
      h("div", { className: "bt2-row" }, [h("span", { text: "Story Time (HH:MM)" }), timeInput]),
      h("div", { className: "bt2-row" }, [
        h("span", { text: "Turn / Absorbed" }),
        h("span", { text: `#${state.turn} \xB7 ${state.totalDigestedVol.toFixed(2)}L` })
      ])
    ])
  );
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Body Stats" }),
      numberRow(
        "Height (cm)",
        state.character.heightCm,
        1,
        (v) => onSaveState({ ...state, character: { ...state.character, heightCm: v } })
      ),
      numberRow(
        "Weight (kg)",
        state.character.weightKg,
        0.1,
        (v) => onSaveState({ ...state, character: { ...state.character, weightKg: v } })
      ),
      numberRow(
        "Hip Size",
        state.character.hipSize,
        0.5,
        (v) => onSaveState({ ...state, character: { ...state.character, hipSize: v } })
      ),
      numberRow(
        "Breast Size",
        state.character.breastSize,
        0.1,
        (v) => onSaveState({ ...state, character: { ...state.character, breastSize: v } })
      )
    ])
  );
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Capacities (L)" }),
      numberRow(
        "Stomach",
        state.stomachCapacity,
        0.5,
        (v) => onSaveState({ ...state, stomachCapacity: Math.max(0.5, v) })
      ),
      numberRow(
        "Womb",
        state.wombCapacity,
        0.5,
        (v) => onSaveState({ ...state, wombCapacity: Math.max(0.5, v) })
      ),
      numberRow(
        "Balls",
        state.ballsCapacity,
        0.5,
        (v) => onSaveState({ ...state, ballsCapacity: Math.max(0.5, v) })
      )
    ])
  );
  return wrap;
}

// src/ui/tabs/metabolism-tab.ts
function renderOrganSection(title, organ, capacity, state, onSaveState) {
  const items = state.items.filter((i) => i.organ === organ);
  const used = items.reduce((acc, i) => acc + i.volume, 0);
  const sec = h("div", { className: "bt2-section" });
  sec.append(h("div", { className: "bt2-section-title", text: title }));
  if (capacity !== null) {
    sec.append(progressBar("Capacity", `${used.toFixed(1)} / ${capacity.toFixed(1)}L`, used / capacity * 100));
  }
  if (items.length === 0) {
    sec.append(h("div", { className: "bt2-empty", text: "Empty" }));
  } else {
    for (const item of items) {
      const rmBtn = h("button", { className: "bt2-btn danger", text: "\xD7", title: "Remove item" });
      rmBtn.addEventListener("click", () => {
        onSaveState({ ...state, items: state.items.filter((i) => i.id !== item.id) });
      });
      const card = h("div", { className: "bt2-item" }, [
        h("div", { className: "bt2-item-head" }, [
          h("span", { text: `${item.name} (${item.volume.toFixed(1)}L)` }),
          rmBtn
        ]),
        progressBar(item.type, `${Math.round(item.progress)}%`, item.progress)
      ]);
      if (item.type === "Prey") {
        const willSel = h("select", { className: "bt2-select" });
        for (const w of ["willing", "reluctant", "fighting"]) {
          const opt = h("option", { text: w });
          opt.value = w;
          if (item.willingness === w) opt.selected = true;
          willSel.append(opt);
        }
        willSel.addEventListener("change", () => {
          onSaveState({
            ...state,
            items: state.items.map(
              (i) => i.id === item.id ? { ...i, willingness: willSel.value } : i
            )
          });
        });
        card.append(
          h("div", { className: "bt2-row" }, [
            h("span", { text: `Stamina ${Math.round(item.stamina)}% \xB7 Struggle ${item.struggleRate}` }),
            willSel
          ])
        );
      }
      sec.append(card);
    }
  }
  return sec;
}
function renderMetabolismTab(state, settings, onSaveState) {
  const wrap = h("div", { className: "bt2-body" });
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Vitals" }),
      progressBar("Stomach Acid", `${Math.round(state.acid)}%`, state.acid),
      progressBar("Indigestion", `${Math.round(state.indigestion)}%`, state.indigestion),
      toggleRow(
        "Actively suppressing prey",
        state.suppressing,
        (checked) => onSaveState({ ...state, suppressing: checked })
      )
    ])
  );
  wrap.append(renderOrganSection("Stomach", "stomach", state.stomachCapacity, state, onSaveState));
  wrap.append(renderOrganSection("Bowels", "bowels", null, state, onSaveState));
  if (settings.unbirthEngine) {
    wrap.append(renderOrganSection("Womb", "womb", state.wombCapacity, state, onSaveState));
  }
  if (settings.cockVoreEngine) {
    wrap.append(renderOrganSection("Balls", "balls", state.ballsCapacity, state, onSaveState));
  }
  const nameIn = h("input", { className: "bt2-input full" });
  nameIn.placeholder = "Item name";
  const volIn = h("input", { className: "bt2-input" });
  volIn.type = "number";
  volIn.step = "0.1";
  volIn.value = "0.5";
  const organSel = h("select", { className: "bt2-select" });
  for (const o of ["stomach", "bowels", "womb", "balls"]) {
    const opt = h("option", { text: o });
    opt.value = o;
    organSel.append(opt);
  }
  const typeSel = h("select", { className: "bt2-select" });
  for (const t of ["Food", "Drink", "Prey"]) {
    const opt = h("option", { text: t });
    opt.value = t;
    typeSel.append(opt);
  }
  const addBtn = h("button", { className: "bt2-btn primary", text: "Add" });
  addBtn.addEventListener("click", () => {
    const name = nameIn.value.trim();
    const volume = Number(volIn.value);
    if (!name || !Number.isFinite(volume) || volume <= 0) return;
    onSaveState({
      ...state,
      nextItemId: state.nextItemId + 1,
      items: [
        ...state.items,
        {
          id: `i${state.nextItemId}`,
          organ: organSel.value,
          name,
          type: typeSel.value,
          volume,
          progress: 0,
          willingness: "reluctant",
          stamina: 100,
          struggleRate: 0,
          addedAt: 0
        }
      ]
    });
  });
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Quick Add Item" }),
      nameIn,
      h("div", { className: "bt2-row" }, [organSel, typeSel, volIn, addBtn])
    ])
  );
  if (state.recentEvents.length > 0) {
    wrap.append(
      h("div", { className: "bt2-section" }, [
        h("div", { className: "bt2-section-title", text: "Recent Events" }),
        h("div", { className: "bt2-events", text: state.recentEvents.slice(-5).join("\n") })
      ])
    );
  }
  return wrap;
}

// src/ui/tabs/settings-tab.ts
function renderSettingsTab(settings, onSaveSettings, onResetState) {
  const wrap = h("div", { className: "bt2-body" });
  const protoSel = h("select", { className: "bt2-select" });
  for (const mode of ["auto", "tools", "json"]) {
    const opt = h("option", {
      text: mode === "auto" ? "Auto (Tool + JSON fallback)" : mode === "tools" ? "Tool Calls only" : "Inline JSON only"
    });
    opt.value = mode;
    if (settings.protocol === mode) opt.selected = true;
    protoSel.append(opt);
  }
  protoSel.addEventListener("change", () => {
    onSaveSettings({ ...settings, protocol: protoSel.value });
  });
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Update Protocol" }),
      h("div", { className: "bt2-row" }, [h("span", { text: "Mode" }), protoSel])
    ])
  );
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Simulation Modules" }),
      toggleRow(
        "Digestion & Bowels",
        settings.digestionEngine,
        (v) => onSaveSettings({ ...settings, digestionEngine: v })
      ),
      toggleRow(
        "Struggle / Vomit / Escape",
        settings.struggleEngine,
        (v) => onSaveSettings({ ...settings, struggleEngine: v })
      ),
      toggleRow(
        "Nutrient Absorption & Growth",
        settings.nutrientAbsorption,
        (v) => onSaveSettings({ ...settings, nutrientAbsorption: v })
      ),
      toggleRow(
        "Unbirth (Womb)",
        settings.unbirthEngine,
        (v) => onSaveSettings({ ...settings, unbirthEngine: v })
      ),
      toggleRow(
        "Cock Vore (Balls)",
        settings.cockVoreEngine,
        (v) => onSaveSettings({ ...settings, cockVoreEngine: v })
      )
    ])
  );
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Notifications" }),
      toggleRow(
        "Digestion toasts",
        settings.toasts.digestion,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, digestion: v } })
      ),
      toggleRow(
        "Struggle toasts",
        settings.toasts.struggle,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, struggle: v } })
      ),
      toggleRow(
        "Absorption toasts",
        settings.toasts.absorption,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, absorption: v } })
      ),
      toggleRow(
        "Womb / Balls toasts",
        settings.toasts.organs,
        (v) => onSaveSettings({ ...settings, toasts: { ...settings.toasts, organs: v } })
      )
    ])
  );
  const resetBtn = h("button", { className: "bt2-btn danger", text: "Reset Chat State" });
  resetBtn.addEventListener("click", () => {
    if (confirm("Reset all Bio-Tracker data for this chat?")) onResetState();
  });
  wrap.append(
    h("div", { className: "bt2-section" }, [
      h("div", { className: "bt2-section-title", text: "Chat Data" }),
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
  let activeTab = "metabolism";
  const send = (msg) => ctx.sendToBackend(msg);
  const fab = h("button", { text: "\u{1FAC3}", title: "Bio-Tracker v2" });
  fab.id = "bt2-fab";
  fab.style.opacity = String(settings.ui.btnOpacity);
  const closeBtn = h("button", { className: "bt2-close", text: "\u2715" });
  const header = h("div", { className: "bt2-header" }, [
    h("span", { text: "Bio-Tracker v2" }),
    closeBtn
  ]);
  const tabBar = h("div", { className: "bt2-tabs" });
  const tabDefs = [
    { id: "metabolism", label: "Metabolism" },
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
  const panel = h("div", {}, [header, tabBar, contentHost]);
  panel.id = "bt2-panel";
  const saveState = (next) => {
    state = next;
    render();
    send({ type: "UPDATE_STATE", state: next });
  };
  const saveSettings = (next) => {
    settings = next;
    panel.style.setProperty("--bt2-width", `${next.ui.panelWidth}px`);
    fab.style.opacity = String(next.ui.btnOpacity);
    render();
    send({ type: "UPDATE_SETTINGS", settings: next });
  };
  const render = () => {
    for (const [id, btn] of tabButtons) {
      btn.classList.toggle("active", id === activeTab);
    }
    contentHost.innerHTML = "";
    if (activeTab === "character") {
      contentHost.append(renderCharacterTab(state, settings, saveState));
    } else if (activeTab === "metabolism") {
      contentHost.append(renderMetabolismTab(state, settings, saveState));
    } else {
      contentHost.append(
        renderSettingsTab(settings, saveSettings, () => send({ type: "RESET_STATE" }))
      );
    }
  };
  const FAB_POS_KEY = "bt2-fab-pos";
  const FAB_SIZE = 44;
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
      const rect = fab.getBoundingClientRect();
      const pos = applyFabPos(rect.left, rect.top);
      try {
        localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos));
      } catch {
      }
    } else {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) send({ type: "GET_STATE" });
    }
  };
  fab.addEventListener("pointerup", endDrag);
  fab.addEventListener("pointercancel", endDrag);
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
      const { h: hue, s, l } = msg.accent;
      panel.style.setProperty("--bt2-accent", `hsl(${hue}, ${s}%, ${l}%)`);
      fab.style.setProperty("--bt2-accent", `hsl(${hue}, ${s}%, ${l}%)`);
      if (msg.mode === "light") {
        panel.style.setProperty("--bt2-bg", "#f7f8fa");
        panel.style.setProperty("--bt2-fg", "#1c1e24");
        panel.style.setProperty("--bt2-border", "rgba(0,0,0,0.12)");
      } else {
        panel.style.setProperty("--bt2-bg", "#181a20");
        panel.style.setProperty("--bt2-fg", "#e6e8ef");
        panel.style.setProperty("--bt2-border", "rgba(255,255,255,0.12)");
      }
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
