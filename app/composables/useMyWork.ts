import { collaborationWork, hasRated, type WorkCollab, type WorkRole, type WorkTask, type WorkWaiting } from '~/utils/collaboration-work'
import { formatEuros } from '~/utils/mock-data'
import { relativeTime } from '~/utils/status'

/** Oferta sobre un paquete enviada por el chat y aún sin respuesta. */
export interface ChatOffer {
  id: string
  counterpart: string
  title: string
  cents: number
  createdAt: string
  incoming: boolean
  to: string
}

interface PendingOfferRow {
  id: string
  conversation_id: string
  from_profile_id: string
  to_profile_id: string
  proposed_price_cents: number
  package_title: string | null
  created_at: string
}

/**
 * «Qué me toca»: las acciones que de verdad dependen del usuario, calculadas
 * con datos que ya existen (colaboraciones, fase de sus publicaciones, la
 * cronología y las ofertas del chat pendientes de respuesta). Mismo cálculo
 * (`collaborationWork`) que el «Siguiente paso» de la página de colaboración,
 * así las dos pantallas no pueden contradecirse. No guarda nada.
 */
export function useMyWork() {
  const client = useSupabaseClient()
  const { role } = useMyRole()
  const { resolveMyProfileId } = useMyProfileId()
  const { requests, ensureLoaded: ensureRequests } = useCollabRequests()
  const { collaborations, ensureLoaded: ensureCollaborations } = useMyCollaborations()
  const { posts: myPosts, ensureLoaded: ensureMyPosts } = useMyPosts()
  const { posts: partnerPosts, hidden: hiddenPosts, ensureLoaded: ensurePartnerPosts } = usePartnerPosts()
  const { eventsByCollab, loadMany } = useCollabEvents()
  const { byCollab: deliverablesByCollab, loadMany: loadManyDeliverables } = useCollabDeliverables()

  const myProfileId = useState<string | null>('my-work-profile-id', () => null)
  const offers = useState<WorkTask[]>('my-work-offers', () => [])
  // Las mismas ofertas, recibidas y enviadas, para verlas en «Solicitudes» junto al resto de propuestas.
  const chatOffers = useState<ChatOffer[]>('my-work-chat-offers', () => [])
  const loaded = useState<boolean>('my-work-loaded', () => false)
  const loading = useState<boolean>('my-work-loading', () => false)
  const loadedAt = useState<number>('my-work-loaded-at', () => 0)
  // Número de tareas para el contador de la barra lateral: vive en un estado
  // aparte para que SideRail/BottomTabBar lo lean sin montar todo este cálculo.
  const taskCount = useState<number>('my-work-task-count', () => 0)

  const myRole = computed<WorkRole>(() => (role.value === 'partner' ? 'partner' : 'creator'))

  const collabs = computed<WorkCollab[]>(() =>
    myRole.value === 'partner'
      ? collaborations.value.map((c) => ({ ...c, counterpartName: c.creatorName ?? 'el creador', hiddenPosts: hiddenPosts.value[c.id]?.hidden ?? 0 }))
      : requests.value.map((c) => ({ ...c, counterpartName: c.partnerName }))
  )
  const posts = computed(() => (myRole.value === 'partner' ? partnerPosts.value : myPosts.value))

  const computedWork = computed(() => {
    const tasks: WorkTask[] = []
    const waiting: WorkWaiting[] = []
    for (const c of collabs.value) {
      const events = eventsByCollab.value[c.id] ?? []
      const work = collaborationWork(myRole.value, c, posts.value, events, myProfileId.value, deliverablesByCollab.value[c.id] ?? [])
      tasks.push(...work.tasks)
      if (work.waiting) waiting.push(work.waiting)
    }
    return { tasks, waiting }
  })

  const tasks = computed(() => [...offers.value, ...computedWork.value.tasks].sort((a, b) => a.priority - b.priority))
  const waiting = computed(() => computedWork.value.waiting)
  watch(tasks, (list) => { if (loaded.value) taskCount.value = list.length }, { immediate: true })

  /** Lo que le toca a esta colaboración (tarea principal) o a lo que espera, para las tarjetas de las listas. */
  function hintFor(collaborationId: string): { text: string; tone: 'action' | 'waiting' } | null {
    if (!loaded.value) return null
    const task = tasks.value.find((t) => t.collaborationId === collaborationId)
    if (task) return { text: task.title, tone: 'action' }
    const wait = waiting.value.find((w) => w.collaborationId === collaborationId)
    return wait ? { text: wait.text, tone: 'waiting' } : null
  }

  async function loadOffers(me: string) {
    const { data, error } = await client
      .from('offers')
      .select('id, conversation_id, from_profile_id, to_profile_id, proposed_price_cents, package_title, created_at')
      .or(`to_profile_id.eq.${me},from_profile_id.eq.${me}`)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) {
      console.error('[useMyWork] fallo al cargar las ofertas pendientes:', error.message)
      return
    }
    const rows = (data ?? []) as PendingOfferRow[]
    const other = (r: PendingOfferRow) => (r.from_profile_id === me ? r.to_profile_id : r.from_profile_id)
    const senderIds = [...new Set(rows.map(other))]
    const names: Record<string, string> = {}
    if (senderIds.length) {
      const [{ data: crs }, { data: prs }] = await Promise.all([
        client.from('creators').select('profile_id, display_name').in('profile_id', senderIds),
        client.from('partners').select('profile_id, company_name').in('profile_id', senderIds)
      ])
      for (const r of (crs ?? []) as { profile_id: string; display_name: string }[]) names[r.profile_id] = r.display_name
      for (const r of (prs ?? []) as { profile_id: string; company_name: string }[]) names[r.profile_id] = r.company_name
    }
    chatOffers.value = rows.map((r) => ({
      id: r.id, counterpart: names[other(r)] ?? 'Alguien', title: r.package_title ?? 'Paquete', cents: r.proposed_price_cents,
      createdAt: r.created_at, incoming: r.to_profile_id === me, to: `/chat/${r.conversation_id}`
    }))
    offers.value = rows.filter((r) => r.to_profile_id === me).map((r) => {
      const who = names[r.from_profile_id] ?? 'Alguien'
      return {
        id: `offer:${r.id}`, kind: 'respond_offer', collaborationId: null, counterpartName: who, priority: 11,
        title: `Responde a la oferta de ${who}`,
        detail: `${r.package_title ? `«${r.package_title}» · ` : ''}${formatEuros(r.proposed_price_cents)} · ${relativeTime(r.created_at)}`,
        cta: 'Abrir chat', to: `/chat/${r.conversation_id}`
      }
    })
  }

  async function load(force = false) {
    if (loading.value || (loaded.value && !force)) return
    loading.value = true
    try {
      const me = await resolveMyProfileId()
      myProfileId.value = me
      // Dos viajes en serie, no cuatro: las colaboraciones (y las ofertas, que no dependen de nada) primero;
      // con sus ids, publicaciones, cronología y entregables a la vez.
      const offersPromise = me ? loadOffers(me) : Promise.resolve()
      await (myRole.value === 'partner' ? ensureCollaborations() : ensureRequests())
      const ids = collabs.value.map((c) => c.id)
      await Promise.all([
        myRole.value === 'partner' ? ensurePartnerPosts() : ensureMyPosts(),
        loadMany(ids), loadManyDeliverables(ids), offersPromise
      ])
      loaded.value = true
      loadedAt.value = Date.now()
      taskCount.value = tasks.value.length
    } finally {
      loading.value = false
    }
  }

  /** «2 de 3 resueltos» de una colaboración con entregables exigibles (null si no tiene: modo libre). */
  function progressFor(collaborationId: string): { done: number; total: number } | null {
    if (!loaded.value) return null
    const list = (deliverablesByCollab.value[collaborationId] ?? []).filter((d) => d.enforceable)
    return list.length ? { done: list.filter((d) => d.resolved).length, total: list.length } : null
  }

  /** Vuelve a calcular solo si lo último tiene más de `maxAgeMs` (se llama desde la barra superior en cada pantalla). */
  async function refreshIfStale(maxAgeMs = 30_000) {
    if (loaded.value && Date.now() - loadedAt.value < maxAgeMs) return
    await load(true)
  }

  return { tasks, waiting, chatOffers, loaded, loading, load, refreshIfStale, hintFor, progressFor, taskCount, myRole, myProfileId, hasRated }
}
