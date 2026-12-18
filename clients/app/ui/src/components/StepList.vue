<script setup lang="ts">
import { format, t } from '../i18n'
import type { Step } from '../types'

// What a task did or, in a dry run, would do.
defineProps<{ steps: Step[]; mode: string; state: string }>()

function words(s: Step): string {
  const vars = { detail: s.detail ?? '' }
  if (s.ok && !s.dry_run) return format('step.did.' + s.kind, vars)
  return format(s.ok ? 'step.would' : 'step.failed', { step: format('step.do.' + s.kind, vars) })
}
</script>

<template>
  <ul v-if="steps.length" class="steps" data-testid="steps">
    <li v-for="(s, i) in steps" :key="i">
      {{ words(s) }}<template v-if="s.error">: <small class="error">{{ s.error }}</small></template>
    </li>
  </ul>
  <p v-if="mode === 'dry-run' && state === 'done'" class="muted" data-testid="dry-note">{{ t('step.dry_note') }}</p>
</template>
