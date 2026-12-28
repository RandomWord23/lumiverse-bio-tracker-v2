export const bioStyles = `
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
`
