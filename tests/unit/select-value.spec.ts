import { expect, it } from 'vitest'
import { takeSelected } from '../../app/utils/select-value'

it('devuelve lo elegido y deja el selector en su valor real hasta que el cambio se confirme', () => {
  const target = { value: 'ready_for_review' }
  expect(takeSelected({ target } as unknown as Event, 'in_production')).toBe('ready_for_review')
  expect(target.value).toBe('in_production')
})
