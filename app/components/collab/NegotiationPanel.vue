<script setup lang="ts">
import { errorMessage } from '~/utils/error-message'
import { formatEuros } from '~/utils/mock-data'
import { relativeTime } from '~/utils/status'
import { currentAmount as amountOf } from '~/utils/delivery-review'
import { revisionsIncludedLabel, type CollaborationTerms } from '~/utils/collaboration-terms'
import type { CollaborationStatus, Role } from '~/types'
import type { ReportReason } from '~/composables/useReports'

const props = defineProps<{
  collaborationId: string
  initialBudgetCents: number | null
  status: CollaborationStatus
  myRole: Role
  initiatedBy: Role
  /** Solicitud caducada: ya no se puede aceptar ni contraofertar (la base de datos lo impide); solo rechazar o retirar. */
  expired?: boolean
  counterpartName: string
  /** «Caduca en 7 días»: va junto al turno, no en un aviso aparte. */
  expiryLabel?: string | null
  /** Lo que se acepta junto con el importe: se enseña al lado de los botones. */
  terms: CollaborationTerms
  packageDeliverables?: string[] | null
}>()

const emit = defineEmits<{ accept: [budgetCents: number | null]; decline: []; countered: [] }>()

const { offersByCollaboration, posting, ensureOffers, proposeOffer } = useCollaborationOffers()
const { reporting, reportCollaboration } = useReports()

// Sin `await` a nivel de script: este componente se monta/desmonta con la
// hoja inferior (v-if en BottomSheet), fuera del Suspense inicial de la
// página — un top-level await aquí no tiene quien lo espere.
onMounted(() => ensureOffers(props.collaborationId))
const offers = computed(() => offersByCollaboration.value[props.collaborationId] ?? [])

// La propuesta inicial es de quien contactó primero (`initiatedBy` — puede
// ser cualquiera de los dos desde /creator/discover y /partner/discover) —
// a partir de ahí, cada fila de `offers` es un turno alternado.
const currentAmount = computed(() => {
  const last = offers.value.at(-1)
  return last ? last.budgetCents : props.initialBudgetCents
})
const currentProposer = computed<Role>(() => offers.value.at(-1)?.proposedBy ?? props.initiatedBy)
const myTurn = computed(() => props.status === 'requested' && currentProposer.value !== props.myRole)
// La cifra anterior (o la inicial, si solo ha habido una contraoferta), para entender el cambio de un vistazo.
const previousAmount = computed(() => {
  const last = offers.value.at(-1)
  return last ? amountOf({ status: props.status, budgetCents: props.initialBudgetCents }, { budgetCents: last.budgetCents, previousCents: offers.value.at(-2)?.budgetCents }).previousCents : null
})
const conditions = computed(() => [
  { label: 'Entregas', value: props.terms.scopeNotes || props.packageDeliverables?.join(' · ') || null },
  { label: 'Revisiones', value: props.terms.revisionsIncluded === null ? null : revisionsIncludedLabel(props.terms.revisionsIncluded) },
  { label: 'Derechos de uso', value: props.terms.usageRights },
  ...(props.terms.exclusivity ? [{ label: 'Exclusividad', value: 'Sí, mientras dure' }] : [])
])
const conditionsMissing = computed(() => conditions.value.some((c) => !c.value))
const otherRoleLabel = computed(() => (props.myRole === 'creator' ? 'de la marca' : 'del creador'))
const initiatorLabel = computed(() => (props.initiatedBy === 'partner' ? 'marca' : 'creador'))

// Tras aceptar, la cifra de `collaborations.budget_cents` ya es el precio ACORDADO,
// no la propuesta inicial (C-03 de docs/audit/08_COLLABORATION_FLOW_AUDIT.md).
const isAgreed = computed(() => ['accepted', 'in_progress', 'completed'].includes(props.status))

const countering = ref(false)
const counterEuros = ref<number | null>(null)
const counterMessage = ref('')

// Rechazar no se deshace — confirmación en dos pasos para que no se vaya
// sin querer desde el pulgar en móvil (ver app/pages/creator/requests.vue).
const confirmingDecline = ref(false)

const counterError = ref('')

const { errors: counterErrors, check: checkCounter, reset: resetCounter } = useFormCheck(() => [
  { id: 'counter-amount', missing: !counterEuros.value || counterEuros.value <= 0, message: 'Escribe el importe que propones.' }
])
function openCounter() {
  resetCounter()
  countering.value = true
  nextTick(() => document.getElementById('counter-amount')?.focus())
}

async function sendCounter() {
  if (posting.value || !checkCounter() || !counterEuros.value) return
  counterError.value = ''
  try {
    await proposeOffer({
      collaborationId: props.collaborationId,
      proposedBy: props.myRole,
      budgetCents: Math.round(counterEuros.value * 100),
      message: counterMessage.value || undefined
    })
    countering.value = false
    counterEuros.value = null
    counterMessage.value = ''
    // Avisa a la página: el «Siguiente paso» y el turno se calculan con los eventos, que hay que refrescar.
    emit('countered')
  } catch (e) {
    counterError.value = errorMessage(e, 'No se ha podido enviar la contraoferta. Inténtalo de nuevo.')
  }
}

const reportOpen = ref(false)
const reportSent = ref(false)
const reportReason = ref<ReportReason>('spam')
const reportDetail = ref('')
const reportReasons: { value: ReportReason; label: string }[] = [
  { value: 'spam', label: 'Spam' },
  { value: 'unrealistic_budget', label: 'Presupuesto poco serio' },
  { value: 'inappropriate', label: 'Contenido inapropiado' },
  { value: 'other', label: 'Otro motivo' }
]

const reportError = ref('')

async function sendReport() {
  reportError.value = ''
  try {
    await reportCollaboration(props.collaborationId, reportReason.value, reportDetail.value || undefined)
    reportSent.value = true
  } catch (e) {
    reportError.value = errorMessage(e, 'No se ha podido enviar el reporte. Inténtalo de nuevo.')
  }
}
</script>

<template>
  <div>
    <div v-if="status === 'requested'" class="nego" data-negotiation>
      <p class="nego__kicker">
        <span class="nego__turn" :data-tone="myTurn && !expired ? 'action' : 'waiting'">{{ expired ? 'Caducada' : myTurn ? 'Te toca' : 'En espera' }}</span>
        {{ myTurn ? `${counterpartName} te propone` : 'Tu propuesta' }}<template v-if="expiryLabel && !expired"> · {{ expiryLabel.toLowerCase() }}</template>
      </p>
      <p class="nego__amount">
        {{ currentAmount ? formatEuros(currentAmount) : 'Sin importe' }}
        <span v-if="previousAmount" class="nego__previous">antes {{ formatEuros(previousAmount) }}</span>
      </p>
      <p v-if="offers.at(-1)?.message" class="nego__quote">«{{ offers.at(-1)!.message }}»</p>
      <dl class="nego__terms">
        <div v-for="c in conditions" :key="c.label"><dt>{{ c.label }}</dt><dd :data-missing="!c.value">{{ c.value ?? 'Sin especificar' }}</dd></div>
      </dl>
      <p v-if="myTurn && !expired && conditionsMissing" class="nego__note">Hay condiciones sin especificar: aclaradlas por el chat antes de aceptar.</p>
    </div>
    <div v-else class="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--color-ink-overlay)] px-3 py-2 text-sm mb-5">
      <span class="text-[var(--color-text-muted)]">{{ isAgreed ? 'Precio acordado' : `Propuesta inicial (${initiatorLabel})` }}</span>
      <span class="font-medium text-[var(--color-text)]">{{ initialBudgetCents ? formatEuros(initialBudgetCents) : 'Sin fijar' }}</span>
    </div>

    <template v-if="status === 'requested'">
      <p v-if="!myTurn" class="text-sm text-[var(--color-text-faint)] mb-4">
        {{ expired ? 'Esta propuesta ha caducado: nadie la respondió a tiempo.' : `Esperando respuesta ${otherRoleLabel}.` }}
      </p>

      <template v-else>
        <div v-if="countering" class="flex flex-col gap-3 mb-4">
          <input
            v-model.number="counterEuros" type="number" min="1" step="1" placeholder="Nuevo importe (€)" aria-label="Nuevo importe en euros"
            id="counter-amount" class="input w-full h-11" :aria-invalid="!!counterErrors['counter-amount']" aria-describedby="counter-amount-error"
          >
          <FieldError for="counter-amount" :message="counterErrors['counter-amount']" />
          <textarea
            v-model="counterMessage" rows="2" placeholder="Mensaje opcional, p. ej. por qué…" aria-label="Mensaje de la contraoferta"
            class="textarea w-full resize-none"
          />
          <div class="flex gap-2.5">
            <BaseButton variant="secondary" size="sm" @click="countering = false">Cancelar</BaseButton>
            <BaseButton
              variant="primary" size="sm" class="flex-1" :disabled="posting" :icon-spin="posting"
              @click="sendCounter"
            >
              Enviar contraoferta
            </BaseButton>
          </div>
          <p v-if="counterError" class="text-micro text-[var(--color-status-alert)]">{{ counterError }}</p>
        </div>

        <div v-else-if="confirmingDecline" class="flex items-center gap-2.5 mb-4">
          <p class="text-sm text-[var(--color-text-muted)] flex-1">¿Seguro? No se puede deshacer.</p>
          <BaseButton variant="secondary" size="sm" @click="confirmingDecline = false">Cancelar</BaseButton>
          <BaseButton variant="danger" size="sm" @click="$emit('decline')">Sí, rechazar</BaseButton>
        </div>

        <!-- Jerarquía: aceptar (principal) → contraoferta (secundaria) → rechazar (poco frecuente, sin peso visual). -->
        <div v-else class="flex flex-col gap-2.5 mb-4">
          <p v-if="expired" class="text-sm text-[var(--color-text-muted)] text-center" data-offer-expired>Ha caducado: ya no se puede aceptar ni contraofertar.</p>
          <!-- En móvil la fila se queda pegada sobre la barra inferior mientras no se responda. -->
          <div v-else class="nego__actions">
            <BaseButton variant="outline" data-counter-open @click="openCounter">Hacer contraoferta</BaseButton>
            <BaseButton variant="brand" @click="$emit('accept', currentAmount)">Aceptar{{ currentAmount ? ` · ${formatEuros(currentAmount)}` : '' }}</BaseButton>
          </div>
          <button type="button" class="mx-auto min-h-[var(--control-md)] px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--color-danger)] transition-colors" data-decline-open @click="confirmingDecline = true">
            Rechazar solicitud
          </button>
        </div>
      </template>
    </template>

    <details v-if="status === 'requested' && offers.length" class="nego__history">
      <summary>Ver historial ({{ offers.length + 1 }} importes)</summary>
      <ul>
        <li><span>Propuesta inicial ({{ initiatorLabel }})</span><strong>{{ initialBudgetCents ? formatEuros(initialBudgetCents) : 'Sin fijar' }}</strong></li>
        <li v-for="offer in offers" :key="offer.id">
          <span>Contraoferta {{ offer.proposedBy === 'creator' ? 'del creador' : 'de la marca' }} · {{ relativeTime(offer.createdAt) }}<template v-if="offer.message"><br>«{{ offer.message }}»</template></span>
          <strong>{{ formatEuros(offer.budgetCents) }}</strong>
        </li>
      </ul>
    </details>

    <div class="pt-3 mt-1 border-t border-[var(--color-hairline)]">
      <button v-if="!reportOpen && !reportSent" type="button" class="inline-flex items-center gap-1.5 min-h-[var(--control-sm)] text-sm font-medium text-[var(--text-muted)] hover:text-[var(--color-danger)] transition-colors" @click="reportOpen = true">
        <Icon name="ph:flag-bold" class="size-4" /> Reportar esta solicitud
      </button>
      <p v-else-if="reportSent" class="text-micro text-[var(--color-text-muted)]">Gracias, la revisaremos. Podemos actuar sobre la cuenta, pero no podemos reclamar ni recuperar importes ni emprender acciones legales.</p>
      <div v-else class="flex flex-col gap-2.5">
        <select
          v-model="reportReason" aria-label="Motivo del reporte"
          class="select w-full h-9"
        >
          <option v-for="r in reportReasons" :key="r.value" :value="r.value">{{ r.label }}</option>
        </select>
        <textarea
          v-model="reportDetail" rows="2" placeholder="Detalles (opcional)…" aria-label="Detalles del reporte"
          class="textarea w-full resize-none"
        />
        <p class="text-micro text-[var(--color-text-muted)]">Revisamos los reportes y podemos avisar o bloquear cuentas, pero no podemos reclamar importes ni emprender acciones legales. Ante un fraude, acude a las autoridades.</p>
        <div class="flex gap-2.5">
          <BaseButton variant="secondary" size="sm" class="flex-1" @click="reportOpen = false">Cancelar</BaseButton>
          <BaseButton variant="danger" size="sm" class="flex-1" :disabled="reporting" :icon-spin="reporting" @click="sendReport">
            Enviar reporte
          </BaseButton>
        </div>
        <p v-if="reportError" class="text-micro text-[var(--color-status-alert)]">{{ reportError }}</p>
      </div>
    </div>
  </div>
</template>
