<script setup lang="ts">
import { formatEuros } from '~/utils/mock-data'
import { collabColumn, collabColumns, readyPostCount, type CollabColumn } from '~/utils/collab-phase'
import { PLATFORM_SHORT } from '~/utils/discover-view'
import { initialsFromName, hueFromString } from '~/utils/avatar'
import type { HubItem } from '~/composables/useCollabHub'

/** Tablero por fases de las colaboraciones activas. Las tarjetas son enlaces: la fase avanza sola, no se arrastra. */
const props = defineProps<{
  items: HubItem[]
  role: 'creator' | 'partner'
  progressFor: (id: string) => { done: number; total: number } | null
  hintOf: (c: HubItem) => { text: string; tone: 'action' | 'waiting' } | null
}>()

// Sin cobros activos no hay columna «Pagada», salvo que ya exista alguna colaboración pagada que enseñar.
const { paymentsEnabled } = useLaunchMode()
const phases = computed(() => collabColumns(paymentsEnabled || props.items.some((i) => i.phase === 'paid'), props.items.some((i) => collabColumn(i) === 'completed')))
const short = (p: string) => PLATFORM_SHORT[p] ?? p
const byPhase = (items: HubItem[], phase: CollabColumn) => items.filter((i) => collabColumn(i) === phase)
const dueLabel = (d: string | null) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '') : null)
</script>

<template>
  <div class="hboard">
    <section v-for="ph in phases" :key="ph.value" class="hboard__col" :data-phase="ph.value" :aria-label="ph.label">
      <header class="hboard__head"><h3>{{ ph.label }}</h3><span>{{ byPhase(items, ph.value).length }}</span></header>
      <div class="hboard__cards">
        <NuxtLink
          v-for="c in byPhase(items, ph.value)" :key="c.id" :to="`/${role}/collaborations/${c.id}`" class="hcard"
          :data-attention="hintOf(c)?.tone === 'action' ? 'true' : undefined"
        >
          <span v-if="c.payment !== 'none'" class="hcard__pay" :data-pay="c.payment">{{ c.payment === 'paid' ? 'Pagado' : 'Pago pendiente' }}</span>
          <span class="hcard__title">{{ c.title }}</span>
          <span class="hcard__meta">
            <span class="hcard__who"><BaseAvatar :initials="initialsFromName(c.counterpart)" :hue="hueFromString(c.counterpart)" size="sm" /><span>{{ c.counterpart }}</span></span>
          </span>
          <span class="hcard__brief">{{ c.brief }}</span>
          <span v-if="progressFor(c.id) || c.posts.length" class="hcard__progress">
            <span class="hcard__bar"><span :style="{ width: `${(progressFor(c.id) ? progressFor(c.id)!.done / progressFor(c.id)!.total : readyPostCount(c.posts) / c.posts.length) * 100}%` }" /></span>
            <span>{{ progressFor(c.id) ? `${progressFor(c.id)!.done}/${progressFor(c.id)!.total}` : `${readyPostCount(c.posts)}/${c.posts.length}` }}</span>
          </span>
          <span v-if="hintOf(c)" class="hcard__hint" :data-tone="hintOf(c)!.tone">{{ hintOf(c)!.text }}</span>
          <span v-if="c.platforms.length || c.budgetCents || c.dueDate" class="hcard__foot">
            <span class="hcard__due"><template v-if="dueLabel(c.dueDate)"><Icon name="ph:calendar-blank" class="size-3.5" />{{ dueLabel(c.dueDate) }}</template><template v-if="dueLabel(c.dueDate) && c.platforms.length"> · </template>{{ c.platforms.map(short).join(' · ') }}</span>
            <strong v-if="c.budgetCents" class="hcard__price">{{ formatEuros(c.budgetCents) }}</strong>
          </span>
        </NuxtLink>
        <p v-if="!byPhase(items, ph.value).length" class="hboard__empty">Sin colaboraciones</p>
      </div>
    </section>
  </div>
</template>
