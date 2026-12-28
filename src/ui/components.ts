export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: { className?: string; text?: string; title?: string },
  children?: (HTMLElement | string)[],
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (attrs?.className) el.className = attrs.className
  if (attrs?.text !== undefined) el.textContent = attrs.text
  if (attrs?.title) el.title = attrs.title
  if (children) {
    for (const child of children) {
      el.append(typeof child === 'string' ? document.createTextNode(child) : child)
    }
  }
  return el
}

export function progressBar(
  label: string,
  valueText: string,
  pct: number,
  forceTone?: 'safe' | 'warn' | 'crit' | 'accent',
): HTMLElement {
  const rawPct = Number.isFinite(pct) ? pct : 0
  const clamped = Math.max(0, Math.min(100, rawPct))
  const tone =
    rawPct > 100
      ? 'overflow'
      : forceTone === 'accent'
        ? ''
        : forceTone ?? (clamped >= 85 ? 'crit' : clamped >= 60 ? 'warn' : 'safe')

  const fill = h('div', { className: `bt2-bar-fill ${tone}`.trim() })
  fill.style.width = `${clamped}%`

  return h('div', { className: 'bt2-bar-wrap' }, [
    h('div', { className: 'bt2-bar-label' }, [
      h('span', { text: label }),
      h('span', { className: 'bt2-bar-pct', text: valueText }),
    ]),
    h('div', { className: 'bt2-bar' }, [fill]),
  ])
}

export function statTileInput(
  label: string,
  value: number,
  step: number,
  onChange: (next: number) => void,
): HTMLElement {
  const input = h('input', { className: 'bt2-input' })
  input.type = 'number'
  input.step = String(step)
  input.value = String(value)
  input.addEventListener('change', () => {
    const parsed = Number(input.value)
    if (Number.isFinite(parsed)) onChange(parsed)
  })
  return h('div', { className: 'bt2-stat-tile' }, [
    h('div', { className: 'bt2-stat-label', text: label }),
    input,
  ])
}

export function numberRow(
  label: string,
  value: number,
  step: number,
  onChange: (next: number) => void,
): HTMLElement {
  const input = h('input', { className: 'bt2-input' })
  input.type = 'number'
  input.step = String(step)
  input.value = String(value)
  input.addEventListener('change', () => {
    const parsed = Number(input.value)
    if (Number.isFinite(parsed)) onChange(parsed)
  })
  return h('div', { className: 'bt2-row' }, [
    h('span', { className: 'bt2-row-label', text: label }),
    input,
  ])
}

export function switchRow(
  label: string,
  checked: boolean,
  onChange: (next: boolean) => void,
): HTMLElement {
  const input = h('input')
  input.type = 'checkbox'
  input.checked = checked
  input.addEventListener('change', () => onChange(input.checked))
  const track = h('span', { className: 'bt2-switch-track' })
  return h('label', { className: 'bt2-switch-row' }, [
    h('span', { className: 'bt2-row-label', text: label }),
    h('span', { className: 'bt2-switch' }, [input, track]),
  ])
}

export function segmentedControl<T extends string>(
  options: { value: T; label: string }[],
  selected: T,
  onChange: (value: T) => void,
): HTMLElement {
  const group = h('div', { className: 'bt2-segmented' })
  for (const opt of options) {
    const btn = h('button', {
      className: `bt2-seg-btn${opt.value === selected ? ' active' : ''}`,
      text: opt.label,
    })
    btn.type = 'button'
    btn.addEventListener('click', () => onChange(opt.value))
    group.append(btn)
  }
  return group
}

export function rangeRow(
  label: string,
  value: number,
  min: number,
  max: number,
  step: number,
  format: (next: number) => string,
  onInput: (next: number) => void,
  onCommit: (next: number) => void,
): HTMLElement {
  const valSpan = h('span', { className: 'bt2-bar-pct', text: format(value) })
  const input = h('input', { className: 'bt2-range' })
  input.type = 'range'
  input.min = String(min)
  input.max = String(max)
  input.step = String(step)
  input.value = String(value)
  input.addEventListener('input', () => {
    const next = Number(input.value)
    if (!Number.isFinite(next)) return
    valSpan.textContent = format(next)
    onInput(next)
  })
  input.addEventListener('change', () => {
    const next = Number(input.value)
    if (Number.isFinite(next)) onCommit(next)
  })
  return h('div', { className: 'bt2-bar-wrap' }, [
    h('div', { className: 'bt2-bar-label' }, [h('span', { text: label }), valSpan]),
    input,
  ])
}
