import { describe, expect, it } from 'vitest'
import css from '../src/style.css?raw'

// The Mac app checks its text colours against WCAG AA (OnboardingStyle.swift); so does this one.
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]!]))
const light = tokens(css.slice(css.indexOf(':root {'), css.indexOf('@media (prefers-color-scheme: dark)')))
const dark = { ...light, ...tokens(css.slice(css.indexOf('@media (prefers-color-scheme: dark)'), css.indexOf('@media (prefers-contrast'))) }

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const TEXT: Array<[string, string]> = [
  ...['ink', 'ink2', 'accent-text', 'danger-text', 'ok-text'].flatMap((t): Array<[string, string]> => [[t, 'surface'], [t, 'sunken']]),
  ['ink', 'canopy-soft'], ['ink2', 'canopy-soft'], ['accent-text', 'canopy-soft'], ['on-action', 'action'],
]

describe.each([['light', light], ['dark', dark]] as const)('%s colours', (_, c) => {
  it.each(TEXT)('%s on %s is readable (4.5:1)', (text, on) => {
    expect(contrast(c[text]!, c[on]!)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(['surface', 'sunken'])('a field border shows on %s (3:1)', (on) => {
    expect(contrast(c['field-line']!, c[on]!)).toBeGreaterThanOrEqual(3)
  })
})
