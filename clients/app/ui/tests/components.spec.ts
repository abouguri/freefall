import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import AskBox from '../src/components/AskBox.vue'
import BrainLine from '../src/components/BrainLine.vue'
import ModeSwitch from '../src/components/ModeSwitch.vue'
import StepList from '../src/components/StepList.vue'
import TaskList from '../src/components/TaskList.vue'
import { setLang, tables } from '../src/i18n'
import type { Step, TaskInfo } from '../src/types'

beforeEach(() => setLang('en'))

const task = (over: Partial<TaskInfo>): TaskInfo => ({
  id: 1, text: 'open the settings', mode: 'dry-run', state: 'running', lines: [], error: null, ...over,
})

describe('ModeSwitch', () => {
  const props = { modes: ['dry-run', 'background', 'guide', 'drive'] as const, gated: ['drive'] as const, modelValue: 'dry-run' as const }
  it('shows drive but gated, and never selects it', async () => {
    const w = mount(ModeSwitch, { props: { ...props, modes: [...props.modes], gated: [...props.gated] } })
    const drive = w.get('[data-mode="drive"]')
    expect(drive.attributes('disabled')).toBeDefined()
    expect(drive.text()).toContain('Locked')
    await drive.trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
  it('selects an allowed mode', async () => {
    const w = mount(ModeSwitch, { props: { ...props, modes: [...props.modes], gated: [...props.gated] } })
    await w.get('[data-mode="guide"]').trigger('click')
    expect(w.emitted('update:modelValue')![0]).toEqual(['guide'])
  })
  it('translates to Dutch', () => {
    setLang('nl')
    const w = mount(ModeSwitch, { props: { ...props, modes: [...props.modes], gated: [...props.gated] } })
    expect(w.text()).toContain('Proefrun')
    expect(w.text()).toContain('Vergrendeld')
  })
})

describe('AskBox', () => {
  it('ignores an empty request and sends a trimmed one', async () => {
    const w = mount(AskBox)
    expect(w.get('button').attributes('disabled')).toBeDefined()
    await w.get('input').setValue('  hello  ')
    await w.get('form').trigger('submit')
    expect(w.emitted('submit')![0]).toEqual(['hello'])
    expect((w.get('input').element as HTMLInputElement).value).toBe('')
    await w.get('form').trigger('submit')
    expect(w.emitted('submit')).toHaveLength(1)
  })
})

describe('TaskList', () => {
  it('shows an empty line, then tasks with Stop only while running', async () => {
    const empty = mount(TaskList, { props: { tasks: [] } })
    expect(empty.text()).toContain('No tasks yet.')
    const w = mount(TaskList, { props: { tasks: [task({ id: 1 }), task({ id: 2, state: 'done', text: 'done one' })] } })
    expect(w.findAll('button')).toHaveLength(1)
    await w.get('button').trigger('click')
    expect(w.emitted('stop')![0]).toEqual([1])
  })
  it('shows a failure reason', () => {
    const w = mount(TaskList, { props: { tasks: [task({ state: 'failed', error: 'cannot reach the brain' })] } })
    expect(w.text()).toContain('Failed')
    expect(w.text()).toContain('cannot reach the brain')
  })
})

describe('BrainLine', () => {
  it('offers a retry only when disconnected, with the reason', async () => {
    const ok = mount(BrainLine, { props: { status: { state: 'started' } } })
    expect(ok.text()).toContain('Brain started by Freefall')
    expect(ok.find('button').exists()).toBe(false)
    const bad = mount(BrainLine, { props: { status: { state: 'disconnected', detail: 'nothing answers' } } })
    expect(bad.text()).toContain('Brain not reachable')
    expect(bad.text()).toContain('nothing answers')
    await bad.get('button').trigger('click')
    expect(bad.emitted('retry')).toHaveLength(1)
  })
})

describe('StepList', () => {
  const step = (over: Partial<Step>): Step => ({ kind: 'click', detail: null, ok: true, dry_run: true, error: null, ...over })
  const show = (steps: Step[], mode = 'dry-run', state = 'done') => mount(StepList, { props: { steps, mode, state } })

  it('says what a dry run would do, and that nothing happened', () => {
    const w = show([step({ kind: 'open', detail: 'Calculator' }), step({}), step({ kind: 'type', detail: '7' })])
    expect(w.findAll('li').map((l) => l.text())).toEqual(['Would open Calculator', 'Would click', 'Would type "7"'])
    expect(w.get('[data-testid="dry-note"]').text()).toContain('nothing was clicked')
  })
  it('a dry run with no steps still says nothing happened', () => {
    const w = show([])
    expect(w.find('[data-testid="steps"]').exists()).toBe(false)
    expect(w.find('[data-testid="dry-note"]').exists()).toBe(true)
  })
  it('a real step says it was done, or not, with the reason', () => {
    const w = show([step({ dry_run: false }), step({ dry_run: false, ok: false, error: 'stale_target' })], 'background')
    expect(w.findAll('li').map((l) => l.text())).toEqual(['Clicked', 'Not done: click: stale_target'])
    expect(w.find('[data-testid="dry-note"]').exists()).toBe(false)
  })
  it('has words for every kind the core sends', () => {
    for (const k of ['click', 'double', 'drag', 'move', 'scroll', 'type', 'press', 'hold', 'release', 'control', 'open', 'other'])
      for (const form of ['do', 'did']) expect(tables.en[`step.${form}.${k}`], k).toBeTruthy()
  })
})
