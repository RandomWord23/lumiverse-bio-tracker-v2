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

export function progressBar(label: string, valueText: string, pct: number): HTMLElement {
  const clamped = Math.max(0, Math.min(100, pct))
  const tier = clamped >= 85 ? 'crit' : clamped >= 60 ? 'warn' : 'safe'
  const fill = h('div', { className: `bt2-bar-fill ${tier}` })
  fill.style.width = `${clamped}%`

  return h('div', { className: 'bt2-bar-wrap' }, [
    h('div', { className: 'bt2-bar-label' }, [
      h('span', { text: label }),
      h('span', { text: valueText }),
    ]),
    h('div', { className: 'bt2-bar' }, [fill]),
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
  return h('div', { className: 'bt2-row' }, [h('span', { text: label }), input])
}

export function toggleRow(
  label: string,
  checked: boolean,
  onChange: (next: boolean) => void,
): HTMLElement {
  const input = h('input')
  input.type = 'checkbox'
  input.checked = checked
  input.addEventListener('change', () => onChange(input.checked))
  return h('label', { className: 'bt2-row' }, [h('span', { text: label }), input])
}
