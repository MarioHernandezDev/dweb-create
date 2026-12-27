/** Lista de textos cortos a partir de un valor que llega de fuera (o se guardó sin validar). Lo que no encaja se descarta. */
export function stringList(value: unknown, maxItems = 30, maxLength = 60): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= maxLength).slice(0, maxItems)
}

export function finiteOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}
