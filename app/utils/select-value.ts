/**
 * Lee lo elegido en un `<select>` y lo devuelve a su valor real. Si el cambio se confirma, Vue lo actualiza; si se cancela o
 * falla, el selector no se queda enseñando una opción que no se aplicó.
 */
export function takeSelected<T extends string>(event: Event, current: T): T {
  const el = event.target as HTMLSelectElement
  const chosen = el.value as T
  el.value = current
  return chosen
}
