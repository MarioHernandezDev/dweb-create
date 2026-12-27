import type { Post, PostStatus } from '../types'

/**
 * Reglas de confianza al entregar, revisar y cerrar una colaboración. Solo avisan en la interfaz: el servidor no cambia.
 */

/** La colaboración a la que pertenece una publicación (una marca puede trabajar con varios creadores a la vez). */
export function collaborationOfPost<T extends { id: string }>(post: Pick<Post, 'collaborationId'> | null | undefined, collaborations: T[]): T | null {
  return (post?.collaborationId && collaborations.find((c) => c.id === post.collaborationId)) || null
}

type Deliverable = Pick<Post, 'mediaUrl' | 'draftUrl' | 'caption'>

/** Qué le falta a una entrega para poder revisarla: nada que ver ni leer, solo texto, o `null` si hay imagen o borrador. */
export function deliveryGap(post: Deliverable): 'empty' | 'text_only' | null {
  if (post.mediaUrl || post.draftUrl) return null
  return post.caption?.trim() ? 'text_only' : 'empty'
}

/** Aviso al creador antes de enviar a revisión una pieza de una colaboración sin imagen ni enlace; `null` si no hace falta. */
export function reviewGapWarning(post: Deliverable & Pick<Post, 'collaborationId'>): { title: string; message: string } | null {
  const gap = post.collaborationId ? deliveryGap(post) : null
  if (!gap) return null
  return {
    title: gap === 'empty' ? 'La marca no tendrá nada que revisar' : 'La marca solo verá el texto',
    message: 'Esta pieza no tiene imagen ni enlace al borrador guardados. Añádelos en su ficha (y guarda los cambios) para que la marca vea lo que aprueba.'
  }
}

/** Piezas que aún no están aprobadas ni publicadas. `hidden`: las que la marca no puede ver todavía (ideas y borradores). */
export function pendingPieces(posts: { title: string; status: PostStatus }[], hidden = 0): { count: number; titles: string[] } {
  const open = posts.filter((p) => p.status !== 'scheduled' && p.status !== 'published')
  return { count: open.length + hidden, titles: open.map((p) => p.title) }
}

/** «Quedan 3 piezas sin aprobar» / «Queda 1 pieza sin aprobar». */
export function pendingPiecesLabel(count: number): string {
  return count === 1 ? 'Queda 1 pieza sin aprobar' : `Quedan ${count} piezas sin aprobar`
}

/**
 * Importe que cuenta ahora en una lista. Mientras no hay acuerdo manda la última propuesta (`budget_cents` sigue siendo la
 * inicial hasta que se acepta); una vez aceptada, el acordado. `previousCents`: la cifra anterior, si era distinta.
 */
export function currentAmount(
  c: { status: string; budgetCents: number | null },
  last?: { budgetCents: number; previousCents?: number | null } | null
): { cents: number | null; previousCents: number | null } {
  if (!last || (c.status !== 'requested' && c.status !== 'declined')) return { cents: c.budgetCents, previousCents: null }
  const previous = last.previousCents ?? c.budgetCents
  return { cents: last.budgetCents, previousCents: previous && previous !== last.budgetCents ? previous : null }
}
