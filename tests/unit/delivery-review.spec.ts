import { describe, expect, it } from 'vitest'
import { collaborationOfPost, currentAmount, deliveryGap, pendingPieces, pendingPiecesLabel, reviewGapWarning } from '../../app/utils/delivery-review'

describe('de quién es la pieza que se revisa', () => {
  const collabs = [{ id: 'c1', creatorName: 'Elena Ruiz' }, { id: 'c2', creatorName: 'Nora Blake' }]
  it('con dos creadores activos sale el de la colaboración de la pieza, no el de la más reciente', () => {
    expect(collaborationOfPost({ collaborationId: 'c2' }, collabs)?.creatorName).toBe('Nora Blake')
    expect(collaborationOfPost({ collaborationId: 'c1' }, collabs)?.creatorName).toBe('Elena Ruiz')
  })
  it('sin colaboración conocida no se inventa un nombre', () => {
    expect(collaborationOfPost({ collaborationId: 'otra' }, collabs)).toBeNull()
    expect(collaborationOfPost({ collaborationId: null }, collabs)).toBeNull()
    expect(collaborationOfPost(null, collabs)).toBeNull()
  })
})

describe('entrega sin nada que revisar', () => {
  it('distingue vacía, solo texto y revisable', () => {
    expect(deliveryGap({ caption: '  ' })).toBe('empty')
    expect(deliveryGap({ caption: 'Hola' })).toBe('text_only')
    expect(deliveryGap({ caption: '', draftUrl: 'https://ejemplo.test/v' })).toBeNull()
    expect(deliveryGap({ caption: '', mediaUrl: 'https://ejemplo.test/i.jpg' })).toBeNull()
  })
  it('solo avisa en piezas de una colaboración', () => {
    expect(reviewGapWarning({ caption: '', collaborationId: 'c1' })?.title).toMatch(/nada que revisar/)
    expect(reviewGapWarning({ caption: 'Hola', collaborationId: 'c1' })?.title).toMatch(/solo verá el texto/)
    expect(reviewGapWarning({ caption: '', collaborationId: null })).toBeNull()
    expect(reviewGapWarning({ caption: '', collaborationId: 'c1', draftUrl: 'https://ejemplo.test/v' })).toBeNull()
  })
})

describe('piezas pendientes al completar', () => {
  it('cuenta lo que no está aprobado ni publicado, y lo que la marca no ve', () => {
    const posts = [{ title: 'A', status: 'idea' as const }, { title: 'B', status: 'ready_for_review' as const }, { title: 'C', status: 'scheduled' as const }, { title: 'D', status: 'published' as const }]
    expect(pendingPieces(posts)).toEqual({ count: 2, titles: ['A', 'B'] })
    expect(pendingPieces(posts, 1).count).toBe(3)
    expect(pendingPieces([posts[3]!]).count).toBe(0)
  })
  it('singular y plural', () => {
    expect(pendingPiecesLabel(1)).toBe('Queda 1 pieza sin aprobar')
    expect(pendingPiecesLabel(3)).toBe('Quedan 3 piezas sin aprobar')
  })
})

describe('importe vigente en las listas', () => {
  const c = { status: 'requested', budgetCents: 70000 }
  it('mientras se negocia manda la última propuesta, con la cifra anterior', () => {
    expect(currentAmount(c, { budgetCents: 85000, previousCents: 95000 })).toEqual({ cents: 85000, previousCents: 95000 })
    expect(currentAmount(c, { budgetCents: 95000, previousCents: null })).toEqual({ cents: 95000, previousCents: 70000 })
    expect(currentAmount(c, { budgetCents: 70000, previousCents: null })).toEqual({ cents: 70000, previousCents: null })
  })
  it('sin contraofertas, la inicial; ya aceptada, la acordada', () => {
    expect(currentAmount(c)).toEqual({ cents: 70000, previousCents: null })
    expect(currentAmount({ status: 'accepted', budgetCents: 85000 }, { budgetCents: 99000, previousCents: 95000 })).toEqual({ cents: 85000, previousCents: null })
  })
})
