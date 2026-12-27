<script setup lang="ts">
import { collabContextLabel } from '~/utils/collab-phase'
import { emptyFilters, filterPosts, projectStats, type PostFilters, type PostSort } from '~/utils/post-library'
import type { Post, PostStatus } from '~/types'

useHead({ title: 'Publicaciones' })

const route = useRoute()
const router = useRouter()
const { posts, ensureLoaded, hasMore, loadingMore, loadMoreError, loadMore, updatePost } = useMyPosts()
const toast = useToast()
const { requests: collabRequests, ensureLoaded: ensureCollabRequestsLoaded } = useCollabRequests()
const { changeStatus, remove } = usePostActions()
const composerOpen = ref(false)
// Día del calendario desde el que se pulsó «+» (vacío = fecha por defecto).
const composerDate = ref<string | undefined>(undefined)
function createOn(dueDate: string) { composerDate.value = dueDate; composerOpen.value = true }
watch(composerOpen, (open) => { if (!open) composerDate.value = undefined })

const dayFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })
async function reschedule(post: Post, dueDate: string) {
  const previous = post.dueDate
  try {
    await updatePost(post.id, { dueDate })
    toast.success(`«${post.title}» movida al ${dayFmt.format(new Date(`${dueDate}T12:00:00`))}`)
  } catch (err) {
    console.error('[timeline] fallo al reprogramar:', err)
    post.dueDate = previous
    toast.error(`No se ha podido mover «${post.title}». Sigue en su fecha.`)
  }
}
// «Crear publicación» desde un entregable llega con ?nueva=1&colaboracion=<id>&entregable=<id>.
const composerPreset = computed(() => ({
  collaborationId: route.query.nueva === '1' && typeof route.query.colaboracion === 'string' ? route.query.colaboracion : undefined,
  deliverableId: route.query.nueva === '1' && typeof route.query.entregable === 'string' ? route.query.entregable : undefined
}))
onMounted(() => { if (route.query.nueva === '1') composerOpen.value = true })

await Promise.all([ensureLoaded(), ensureCollabRequestsLoaded()])

// Dos vistas del MISMO conjunto de publicaciones y de los MISMOS filtros: el
// estado vive aquí (no en cada vista) para no perderlo al cambiar de una a otra.
// La vista y el proyecto activo van en la URL (`?vista=lista&colaboracion=<id>`).
const view = computed<'tablero' | 'calendario' | 'lista'>(() => (route.query.vista === 'lista' ? 'lista' : route.query.vista === 'calendario' ? 'calendario' : 'tablero'))
const viewOptions = [
  { value: 'tablero', label: 'Tablero' },
  { value: 'calendario', label: 'Calendario' },
  { value: 'lista', label: 'Lista' }
]
function setView(value: string) {
  router.replace({ query: { ...route.query, vista: value === 'lista' || value === 'calendario' ? value : undefined } })
}

const filters = ref<PostFilters>({ ...emptyFilters(), project: typeof route.query.colaboracion === 'string' ? route.query.colaboracion : '' })
const sort = ref<PostSort>('due_asc')
watch(() => filters.value.project, (project) => {
  router.replace({ query: { ...route.query, colaboracion: project && project !== 'own' ? project : undefined } })
})

function projectNameOf(post: Post): string | null {
  if (!post.collaborationId) return null
  return collabContextLabel(collabRequests.value.find((c) => c.id === post.collaborationId))
}

// Indicadores del proyecto activo (cálculo local sobre lo ya cargado).
const activeCollab = computed(() => collabRequests.value.find((c) => c.id === filters.value.project) ?? null)
const stats = computed(() => projectStats(filterPosts(posts.value, { ...emptyFilters(), project: filters.value.project })))

async function onMove(post: Post, status: PostStatus) {
  await changeStatus(post, status)
}

// La semana y el calendario trabajan sobre lo mismo que el tablero: mismos filtros, sin el de estado.
const visiblePosts = computed(() => filterPosts(posts.value, filters.value, { ignoreStatus: true }))

// Ficha rápida al pulsar una publicación del resumen semanal o del calendario (el tablero tiene la suya).
const phases: PostStatus[] = ['idea', 'in_production', 'ready_for_review', 'scheduled', 'published']
const editingPost = ref<Post | null>(null)
const editOpen = ref(false)
function openEdit(post: Post) { editingPost.value = post; editOpen.value = true }
async function onRemove(post: Post) {
  await remove(post)
}

</script>

<template>
  <AppShell
    role="creator" title="Publicaciones" full-width
    :subtitle="view === 'tablero' ? 'Arrastra una tarjeta para cambiarla de fase' : view === 'calendario' ? 'Arrastra una entrega a otro día para reprogramarla' : 'Busca, ordena y gestiona todas tus publicaciones'"
  >
    <div class="flex items-center justify-between gap-3 mb-4">
      <SegmentedTabs class="min-w-0 max-md:flex-1" :model-value="view" :options="viewOptions" label="Vista de las publicaciones" @update:model-value="setView" />
      <BaseButton variant="brand" icon="ph:plus-bold" class="shrink-0 max-md:w-11 max-md:px-0 max-md:gap-0" data-new-post @click="composerOpen = true"><span class="sr-only md:not-sr-only">Nueva publicación</span></BaseButton>
      <p v-if="activeCollab" class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-text-muted)]" data-project-stats>
        <span class="font-medium text-[var(--color-text)]">{{ activeCollab.partnerName }}</span>
        <span>{{ stats.total }} entrega{{ stats.total === 1 ? '' : 's' }}</span>
        <span v-if="stats.overdue" class="text-[var(--color-status-alert)]">{{ stats.overdue }} atrasada{{ stats.overdue === 1 ? '' : 's' }}</span>
        <span v-if="stats.inReview">{{ stats.inReview }} en revisión</span>
        <span>{{ stats.published }} publicada{{ stats.published === 1 ? '' : 's' }}</span>
        <NuxtLink to="/creator/requests" class="font-medium text-[var(--color-primary-500)] hover:text-[var(--color-primary-600)]">Ver colaboración</NuxtLink>
      </p>
    </div>

    <PhaseBoard v-if="view === 'tablero'" v-model:filters="filters" @create="composerOpen = true" />

    <template v-else-if="view === 'calendario'">
      <PostFilterBar v-if="posts.length" v-model:filters="filters" :collabs="collabRequests" :posts="posts" class="mb-4" />
      <PostSummary v-if="posts.length" :posts="visiblePosts" @open="openEdit" />
      <PostCalendar :posts="visiblePosts" @open="openEdit" @reschedule="reschedule" @create="createOn" />
    </template>

    <template v-else>
      <PostFilterBar v-if="posts.length" v-model:filters="filters" v-model:sort="sort" :collabs="collabRequests" :posts="posts" show-status show-sort class="mb-4">
        <template #end>
          <button type="button" class="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-500)] hover:text-[var(--color-primary-600)]" data-go-board @click="setView('tablero')">
            <Icon name="ph:kanban-bold" class="size-4" /> Ir al tablero{{ activeCollab ? ` de ${activeCollab.partnerName}` : '' }}
          </button>
        </template>
      </PostFilterBar>
      <PostLibraryList
        v-model:filters="filters" v-model:sort="sort" :posts="posts" :project-name-of="projectNameOf"
        @move="onMove" @remove="onRemove" @clear="filters = emptyFilters()" @create="composerOpen = true"
      />
    </template>

    <!-- Paginación: se traen de 300 en 300 por fecha de entrega; los filtros y el tablero trabajan sobre lo ya cargado. -->
    <div v-if="hasMore" class="mt-6 flex flex-col items-center gap-2" data-load-more>
      <p class="text-sm text-[var(--color-text-muted)]">Hay más publicaciones sin cargar: los filtros y el tablero solo ven las {{ posts.length }} cargadas.</p>
      <BaseButton variant="secondary" size="sm" icon="ph:arrow-down-bold" :icon-spin="loadingMore" :disabled="loadingMore" @click="loadMore">
        {{ loadingMore ? 'Cargando…' : 'Cargar más publicaciones' }}
      </BaseButton>
      <p v-if="loadMoreError" class="text-micro text-[var(--color-status-alert)]" role="alert">{{ loadMoreError }}</p>
    </div>

    <div class="md:hidden"><Fab :active="composerOpen" @click="composerOpen = true" /></div>
    <PostEditSheet v-model="editOpen" :post="editingPost" :phases="phases" @move="(status) => editingPost && onMove(editingPost, status)" />
    <PostComposerSheet v-model="composerOpen" :collaboration-id="composerPreset.collaborationId" :deliverable-id="composerPreset.deliverableId" :preset-date="composerDate" />
  </AppShell>
</template>
