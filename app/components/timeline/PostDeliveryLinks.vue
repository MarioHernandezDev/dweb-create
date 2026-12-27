<script setup lang="ts">
import { linkHost } from '~/utils/delivery-links'
import { deliveryGap } from '~/utils/delivery-review'
import type { PostStatus } from '~/types'

/**
 * Lo que la marca necesita antes de decidir: el enlace al borrador (y al resultado) y, si la pieza llega a revisión sin
 * nada que ver, un aviso. Lo comparten la hoja de detalle y la vista previa dentro de la colaboración.
 */
const props = defineProps<{
  post: { status: PostStatus; caption?: string | null; mediaUrl?: string | null; draftUrl?: string | null; resultUrl?: string | null }
  /** Quien mira es la marca: enseña el aviso de entrega incompleta. */
  reviewer?: boolean
}>()
const gap = computed(() => (props.reviewer && props.post.status === 'ready_for_review' ? deliveryGap({ ...props.post, caption: props.post.caption ?? '' }) : null))
</script>

<template>
  <div v-if="post.draftUrl || post.resultUrl" class="flex flex-wrap gap-2 mb-4" data-post-links>
    <a v-if="post.draftUrl" :href="post.draftUrl" target="_blank" rel="noopener noreferrer nofollow" class="btn btn--secondary btn--sm" data-draft-link>
      <Icon name="ph:play-circle-bold" class="btn__icon" /><span>Ver el borrador ({{ linkHost(post.draftUrl) }})</span>
    </a>
    <a v-if="post.resultUrl" :href="post.resultUrl" target="_blank" rel="noopener noreferrer nofollow" class="btn btn--primary btn--sm" data-result-link>
      <Icon name="ph:arrow-square-out-bold" class="btn__icon" /><span>Ver la publicación ({{ linkHost(post.resultUrl) }})</span>
    </a>
  </div>
  <p v-if="gap" class="flex gap-2 text-sm rounded-[var(--radius-sm)] bg-[var(--color-mantequilla)] text-[var(--color-tinta-950)] px-3 py-2 mb-4" data-review-incomplete>
    <Icon name="ph:info-bold" class="size-4 mt-0.5 shrink-0" />
    {{ gap === 'empty' ? 'Esta pieza llega sin imagen, texto ni enlace al borrador.' : 'Esta pieza llega solo con texto, sin imagen ni enlace al borrador.' }} Si no es lo que esperabas, usa «Pedir cambios» antes de aprobarla.
  </p>
</template>
