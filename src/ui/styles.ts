export const bioStyles = `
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
`
