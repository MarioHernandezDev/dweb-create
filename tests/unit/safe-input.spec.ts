import { describe, expect, it } from 'vitest'
import { finiteOrNull, stringList } from '../../server/utils/safe-input'
import { completeFirst } from '../../app/utils/ficha'

describe('entrada sin fiarse de quien la manda', () => {
  it('stringList descarta todo lo que no sea una lista de textos cortos', () => {
    expect(stringList(['belleza', 3, null, '', 'x'.repeat(61), 'moda'])).toEqual(['belleza', 'moda'])
    for (const malo of [undefined, null, 'belleza', 42, { a: 1 }]) expect(stringList(malo)).toEqual([])
    expect(stringList(Array.from({ length: 100 }, () => 'a'))).toHaveLength(30)
  })
  it('finiteOrNull solo deja pasar números de verdad', () => {
    expect([finiteOrNull(10), finiteOrNull('10'), finiteOrNull(Number.NaN), finiteOrNull(null)]).toEqual([10, null, null, null])
  })
})

it('las fichas a medias van al final sin alterar el resto del orden', () => {
  const llena = (id: string) => ({ id, bio: 'Hola', categories: ['moda'], minCents: 100, maxCents: 200 })
  const lista = [{ id: 'vacia', bio: null, categories: [], minCents: null, maxCents: null }, llena('a'), llena('b')]
  expect(completeFirst(lista).map((f) => f.id)).toEqual(['a', 'b', 'vacia'])
})
