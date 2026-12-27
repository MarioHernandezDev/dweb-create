export interface FormRule { id: string; missing: boolean; message: string }

/**
 * Comprobación al enviar: el botón nunca se apaga de antemano (nadie sabía qué faltaba). Al pulsarlo con algo pendiente se
 * señala cada campo y el foco va al primero. Después, cada aviso desaparece en cuanto se corrige su campo.
 */
export function useFormCheck(rules: () => FormRule[]) {
  const tried = ref(false)
  const errors = computed<Record<string, string | undefined>>(() => (tried.value
    ? Object.fromEntries(rules().filter((r) => r.missing).map((r) => [r.id, r.message]))
    : {}))

  function check(): boolean {
    tried.value = true
    const first = rules().find((r) => r.missing)
    if (!first) return true
    nextTick(() => document.getElementById(first.id)?.focus())
    return false
  }
  function reset() { tried.value = false }

  return { errors, check, reset }
}
