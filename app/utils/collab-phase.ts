/**
 * Fase visible de una colaboración. No se guarda en ninguna parte: se deduce del estado de la colaboración, de sus
 * publicaciones y de si está pagada — así nunca se desincroniza con lo que de verdad ha pasado.
 *
 *   Aceptada       → aceptada, sin ninguna publicación empezada
 *   En producción  → alguna publicación en marcha
 *   Revisión       → alguna publicación esperando la aprobación de la marca
 *   Publicada      → todo publicado (o colaboración completada), pendiente de pago
 *   Pagada         → `paid_at` informado
 *
 * Las solicitudes pendientes y las rechazadas no tienen fase: viven en «Solicitudes».
 */
import type { PostStatus } from '../types'

export type CollabPhase = 'accepted' | 'in_production' | 'brand_review' | 'published' | 'paid'

export const COLLAB_PHASES: { value: CollabPhase; label: string }[] = [
  { value: 'accepted', label: 'Aceptada' },
  { value: 'in_production', label: 'En producción' },
  { value: 'brand_review', label: 'Revisión de marca' },
  { value: 'published', label: 'Publicada' },
  { value: 'paid', label: 'Pagada' }
]

/** Fases que se enseñan: sin cobros activos (lanzamiento gratis) el recorrido acaba en «Publicada». */
export function visiblePhases(paymentsEnabled: boolean) {
  return paymentsEnabled ? COLLAB_PHASES : COLLAB_PHASES.filter((p) => p.value !== 'paid')
}

/** Columnas del tablero, la lista y el CSV: las fases más «Completada», que antes se quedaba dentro de «Publicada». */
export type CollabColumn = CollabPhase | 'completed'
export function collabColumn(c: { status: string; phase: CollabPhase | null }): CollabColumn | null {
  return c.status === 'completed' && c.phase === 'published' ? 'completed' : c.phase
}
export function collabColumns(paymentsEnabled: boolean, withCompleted: boolean): { value: CollabColumn; label: string }[] {
  const phases = visiblePhases(paymentsEnabled)
  return withCompleted ? [...phases, { value: 'completed', label: 'Completada' }] : phases
}

export interface PhaseSubject { status: string; paidAt: string | null }
export interface PhasePost { status: PostStatus }

/** Lo que el partner NO ve (ideas y borradores): solo cuántas hay y cuántas están ya en producción. */
export interface HiddenPostCounts { hidden: number; started: number }

export function collabPhase(c: PhaseSubject, posts: PhasePost[], hidden?: HiddenPostCounts | null): CollabPhase | null {
  if (c.status !== 'accepted' && c.status !== 'in_progress' && c.status !== 'completed') return null
  if (c.paidAt) return 'paid'
  if (c.status === 'completed') return 'published'
  if (posts.some((p) => p.status === 'ready_for_review')) return 'brand_review'
  if (posts.length && !hidden?.hidden && posts.every((p) => p.status === 'published')) return 'published'
  if (posts.some((p) => p.status !== 'idea') || (hidden?.started ?? 0) > 0) return 'in_production'
  return 'accepted'
}

/** Estado del pago: el dinero va directo al creador por Stripe, así que solo hay «pagado» o «por pagar». */
export function paymentState(c: PhaseSubject & { budgetCents: number | null }, paymentsEnabled = true): 'paid' | 'pending' | 'none' {
  if (c.paidAt) return 'paid'
  // Sin cobros activos no hay nada «por pagar» dentro de CIBERAN.
  if (!paymentsEnabled) return 'none'
  if (c.status !== 'accepted' && c.status !== 'in_progress' && c.status !== 'completed') return 'none'
  return c.budgetCents ? 'pending' : 'none'
}

/**
 * Publicaciones «listas»: aprobadas por la marca (estado Programado) o ya publicadas. Es el avance que se enseña cuando la
 * colaboración no tiene entregables formales: antes solo contaba las publicadas y una pieza aprobada seguía en «0/2».
 */
export function readyPostCount(posts: { status: string }[]): number {
  return posts.filter((p) => p.status === 'scheduled' || p.status === 'published').length
}

/** Título corto de una colaboración: el del paquete aceptado o la primera frase del brief. */
export function collabTitle(c: { campaignName?: string | null; packageTitle?: string | null; brief: string }, max = 60): string {
  const base = (c.campaignName?.trim() || c.packageTitle?.trim() || c.brief.trim().split(/(?<=[.!?])\s|\n/)[0] || 'Colaboración').trim().replace(/\.$/, '')
  return base.length > max ? `${base.slice(0, max - 1).trimEnd()}…` : base
}

/**
 * Nombre con el que se reconoce una colaboración en su página: el del paquete aceptado; si no hay, la primera frase
 * del brief solo si es corta y entera (nunca cortada con «…»); y si tampoco, «Colaboración con {persona}». El texto
 * completo del brief se enseña aparte (`collabBriefExcerpt`), así que el título deja de depender de una frase truncada.
 * Si quien creó la solicitud puso «nombre de la campaña» (`campaign_name`), manda ese nombre.
 */
export function collabDisplayName(c: { campaignName?: string | null; packageTitle?: string | null; brief: string }, counterpart: string, max = 48): string {
  const named = c.campaignName?.trim()
  if (named) return named
  const pkg = c.packageTitle?.trim()
  if (pkg) return pkg
  const first = (c.brief.trim().split(/(?<=[.!?])\s|\n/)[0] ?? '').trim().replace(/\.$/, '')
  if (first && first.length <= max && first.length >= 6) return first
  return counterpart ? `Colaboración con ${counterpart}` : 'Colaboración'
}

/** Brief para enseñar bajo el título, solo si el título no es ya ese mismo texto. */
export function collabBriefExcerpt(c: { brief: string }, title: string, max = 160): string | null {
  const brief = c.brief.trim().replace(/\s+/g, ' ')
  if (!brief || brief.replace(/[.:]$/, '') === title) return null
  return brief.length > max ? `${brief.slice(0, max - 1).trimEnd()}…` : brief
}


/**
 * Nombre con el que se reconoce una colaboración en contexto (chips, filtros, tarjetas del tablero): el nombre de la
 * campaña si quien envió la solicitud lo puso; si no, el de la marca (o `fallback`). Campaña ≠ marca ≠ creador: la
 * marca sigue saliendo donde se habla de la marca (p. ej. «tienes una colaboración activa con …»).
 */
export function collabContextLabel(c: { campaignName?: string | null; partnerName?: string | null } | null | undefined, fallback = 'Colaboración'): string {
  return c?.campaignName?.trim() || c?.partnerName?.trim() || fallback
}
