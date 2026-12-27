<script setup lang="ts">
import type { Post } from '~/types'
import { platformMeta } from '~/utils/mock-data'
import { PLATFORM_SHORT } from '~/utils/discover-view'
import { postsByDay, weekDays, weekRangeLabel } from '~/utils/post-calendar'

/**
 * La semana en curso con lo que vence cada día (vista Calendario). Sale de las publicaciones ya cargadas. Solo tienen
 * fecha, sin hora, así que cada día lista títulos. El reparto por fases ya lo dan los contadores del tablero.
 */
const props = defineProps<{ posts: Post[] }>()
const emit = defineEmits<{ open: [post: Post] }>()

const week = computed(() => weekDays())
const byDay = computed(() => postsByDay(props.posts))
const weekCount = computed(() => week.value.reduce((sum, d) => sum + (byDay.value.get(d.iso)?.length ?? 0), 0))
</script>

<template>
  <div class="psum">
    <section class="psum__card psum__week" aria-label="Esta semana">
      <header class="psum__week-head">
        <h2>Esta semana</h2>
        <span>{{ weekRangeLabel(week) }} · {{ weekCount }} {{ weekCount === 1 ? 'entrega' : 'entregas' }}</span>
      </header>
      <!-- En móvil la semana se desplaza en horizontal: con tabindex el teclado también puede moverla (WCAG 2.1.1). -->
      <div class="psum__days" role="region" aria-label="Días de esta semana" tabindex="0">
        <div v-for="d in week" :key="d.iso" class="psum__day" :class="d.isToday && 'is-today'">
          <p class="psum__day-label">{{ d.label }}<template v-if="d.isToday"> · hoy</template></p>
          <button
            v-for="p in (byDay.get(d.iso) ?? []).slice(0, 2)" :key="p.id" type="button" class="psum__item" :data-status="p.status"
            :title="`${p.title} · ${platformMeta[p.platform].label}`" @click="emit('open', p)"
          >
            <span class="psum__item-title">{{ p.title }}</span>
            <span class="psum__item-net">{{ PLATFORM_SHORT[p.platform] ?? p.platform }}</span>
          </button>
          <p v-if="(byDay.get(d.iso)?.length ?? 0) > 2" class="psum__more">+{{ (byDay.get(d.iso)?.length ?? 0) - 2 }} más</p>
        </div>
      </div>
    </section>
  </div>
</template>
