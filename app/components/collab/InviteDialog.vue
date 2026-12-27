<script setup lang="ts">
import type { DiscoveryResult } from '~/composables/useDiscover'
import type { Package } from '~/composables/usePackages'
import { sanitizeInviteTemplate, type InviteTemplateData } from '~/utils/proposal-templates'

/**
 * «Proponer colaboración» de una marca a un creador (hoja con el formulario de solicitud). Compartido por Descubrir y por el
 * perfil público del creador («Proponer colaboración»). Las condiciones opcionales quedan fijadas al enviar.
 */
const props = defineProps<{ target: DiscoveryResult | null; packageId?: string | null }>()
const sheetOpen = defineModel<boolean>({ required: true })
const emit = defineEmits<{ sent: [] }>()

const client = useSupabaseClient()
const { paymentsEnabled } = useLaunchMode()
const { partner } = useMyPartner()

const sheetStage = ref<'form' | 'sent'>('form')
const message = ref('')
const budgetEuros = ref<number | null>(null)
const sending = ref(false)
const termsOpen = ref(false)
const campaignGoal = ref('')
const targetAudience = ref('')
const tone = ref('')
const scopeNotes = ref('')
const revisionsIncluded = ref<number | null>(null)
const exclusivity = ref(false)
const usageRights = ref('')
const campaignName = ref('')

watch(sheetOpen, (open) => {
  if (!open) return
  sheetStage.value = 'form'
  message.value = ''
  campaignName.value = ''
  budgetEuros.value = null
  termsOpen.value = false
  campaignGoal.value = ''
  targetAudience.value = ''
  tone.value = ''
  scopeNotes.value = ''
  revisionsIncluded.value = null
  exclusivity.value = false
  usageRights.value = ''
})

// Plantillas: lo que se repite de una invitación a otra.
const templateData = computed<InviteTemplateData>(() => ({
  message: message.value, budgetEuros: budgetEuros.value || null, scopeNotes: scopeNotes.value, usageRights: usageRights.value,
  campaignGoal: campaignGoal.value, targetAudience: targetAudience.value, tone: tone.value, revisionsIncluded: revisionsIncluded.value, exclusivity: exclusivity.value
}))
function applyTemplate(raw: unknown) {
  const t = sanitizeInviteTemplate(raw)
  message.value = t.message
  budgetEuros.value = t.budgetEuros
  scopeNotes.value = t.scopeNotes; usageRights.value = t.usageRights
  campaignGoal.value = t.campaignGoal; targetAudience.value = t.targetAudience; tone.value = t.tone
  revisionsIncluded.value = t.revisionsIncluded
  exclusivity.value = t.exclusivity
  termsOpen.value = !!(t.scopeNotes || t.usageRights || t.campaignGoal || t.targetAudience || t.tone || t.revisionsIncluded !== null || t.exclusivity)
}

// Partir de un paquete suyo: rellena mensaje, importe y entregables.
// Al cambiar o quitar el paquete se va lo que él puso; lo que la persona haya escrito se respeta.
let auto = { message: '', budget: null as number | null, scope: '' }
function applyPackage(pkg: Package | null) {
  const next = pkg
    ? { message: `Me interesa tu paquete «${pkg.title}».`, budget: Math.round(pkg.priceCents / 100), scope: pkg.deliverables.join(', ') }
    : { message: '', budget: null, scope: '' }
  if (!message.value.trim() || message.value === auto.message) message.value = next.message
  if (!budgetEuros.value || budgetEuros.value === auto.budget) budgetEuros.value = next.budget
  if (!scopeNotes.value.trim() || scopeNotes.value === auto.scope) scopeNotes.value = next.scope
  if (next.scope) termsOpen.value = true
  auto = next
}

const sendError = ref('')
const { errors, check, reset: resetCheck } = useFormCheck(() => [
  { id: 'brief', missing: !message.value.trim(), message: 'Cuenta qué necesitas: es lo primero que leerá.' },
  { id: 'budget', missing: !budgetEuros.value || budgetEuros.value <= 0, message: 'Indica el importe que propones.' }
])
watch(sheetOpen, (isOpen) => { if (isOpen) { resetCheck(); sendError.value = '' } })

async function send() {
  const target = props.target
  if (!target || sending.value || !check() || !budgetEuros.value) return
  sendError.value = ''
  const me = partner.value
  if (!me) {
    sendError.value = 'No hemos podido cargar tu cuenta. Recarga la página e inténtalo de nuevo.'
    return
  }

  sending.value = true
  const { error: insertError } = await client.from('collaborations').insert({
    partner_id: me.id,
    creator_id: target.id,
    initiated_by: 'partner',
    brief: message.value,
    campaign_name: campaignName.value.trim() || null,
    budget_cents: Math.round(budgetEuros.value * 100),
    campaign_goal: campaignGoal.value.trim() || null,
    target_audience: targetAudience.value.trim() || null,
    tone: tone.value.trim() || null,
    scope_notes: scopeNotes.value.trim() || null,
    revisions_included: revisionsIncluded.value,
    exclusivity: exclusivity.value,
    usage_rights: usageRights.value.trim() || null
  } as never)
  sending.value = false

  if (insertError) {
    console.error('[contactar] fallo al enviar la solicitud:', insertError.message)
    sendError.value = 'No se ha podido enviar la propuesta. Inténtalo de nuevo.'
    return
  }
  sheetStage.value = 'sent'
  emit('sent')
}
</script>

<template>
  <BottomSheet v-model="sheetOpen" :title="target ? `Proponer colaboración a ${target.name}` : 'Proponer colaboración'">
      <template v-if="sheetStage === 'form'">
        <PackagePicker v-if="sheetOpen" :profile-id="target?.profileId ?? null" :initial-id="packageId" kind="paquetes" @pick="applyPackage" />
        <ProposalTemplateBar kind="invite" :current="{ ...templateData }" @apply="applyTemplate" />
        <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="campaign-name">Nombre de la campaña <span class="font-normal">(opcional)</span></label>
        <input id="campaign-name" v-model="campaignName" maxlength="80" placeholder="Ej.: Lanzamiento de primavera" class="input w-full h-11 mb-4">
        <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="brief">Qué necesitas</label>
        <textarea
          id="brief" v-model="message" rows="4" placeholder="Cuéntale la idea y para cuándo…"
          class="textarea w-full resize-none" :aria-invalid="!!errors.brief" aria-describedby="brief-error"
        />
        <FieldError for="brief" :message="errors.brief" />

        <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5 mt-4" for="budget">Presupuesto (€)</label>
        <input
          id="budget" v-model.number="budgetEuros" type="number" min="1" step="1" placeholder="Ej. 300"
          class="input w-full h-11" :aria-invalid="!!errors.budget" aria-describedby="budget-error"
        >
        <FieldError for="budget" :message="errors.budget" />
        <p class="text-micro text-[var(--color-text-faint)] mt-1.5">{{ paymentsEnabled ? 'Lo pagas desde CIBERAN cuando acordéis los detalles — el dinero llega directo, descontando la comisión de la plataforma.' : 'Es el importe que propones. Durante el lanzamiento CIBERAN es gratis y no gestiona pagos: lo pagáis entre vosotros.' }}</p>

        <button
          type="button"
          class="flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] mt-4"
          @click="termsOpen = !termsOpen"
        >
          <Icon :name="termsOpen ? 'ph:caret-down-bold' : 'ph:caret-right-bold'" class="size-3.5" />
          Detalles de la propuesta (opcional)
        </button>
        <div v-if="termsOpen" class="flex flex-col gap-3 mt-3 p-3.5 rounded-[var(--radius-md)] bg-[var(--color-ink-overlay)]/60 border border-[var(--color-hairline)]">
          <p class="text-sm font-semibold text-[var(--text-muted)]">Sobre la campaña</p>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="campaign-goal">Objetivo</label>
            <textarea
              id="campaign-goal" v-model="campaignGoal" rows="2" placeholder="Qué buscáis conseguir con esta colaboración…"
              class="textarea w-full resize-none"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="target-audience">Público objetivo</label>
            <input
              id="target-audience" v-model="targetAudience" type="text" placeholder="Ej. mujeres 25-35, moda sostenible"
              class="input w-full h-10"
            >
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="tone">Tono</label>
            <input
              id="tone" v-model="tone" type="text" placeholder="Ej. cercano y divertido"
              class="input w-full h-10"
            >
          </div>

          <p class="text-sm font-semibold text-[var(--text-muted)] mt-2">Condiciones</p>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="scope-notes">Alcance (entregables concretos)</label>
            <textarea
              id="scope-notes" v-model="scopeNotes" rows="2" placeholder="Ej. 1 reel + 2 stories"
              class="textarea w-full resize-none"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="revisions">Revisiones incluidas</label>
            <input
              id="revisions" v-model.number="revisionsIncluded" type="number" min="0" step="1" placeholder="Déjalo en blanco si no hay límite"
              class="input w-full h-10"
            >
          </div>
          <label class="flex items-center gap-2 text-sm text-[var(--color-text)]">
            <input v-model="exclusivity" type="checkbox" class="size-4 accent-[var(--color-primary-500)]">
            Exclusividad (no trabajará con la competencia mientras dure)
          </label>
          <div>
            <label class="block text-sm font-medium text-[var(--color-text-muted)] mb-1.5" for="usage-rights">Derechos de uso del contenido</label>
            <textarea
              id="usage-rights" v-model="usageRights" rows="2" placeholder="Ej. uso en redes propias durante 6 meses"
              class="textarea w-full resize-none"
            />
          </div>
          <p class="text-micro text-[var(--color-text-faint)]">Quedan fijadas tal cual al enviar — no se pueden editar después.</p>
        </div>

        <ProposalTemplateBar part="save" kind="invite" :current="{ ...templateData }" class="mt-4" />
        <p v-if="sendError" class="field__error mt-4" role="alert">{{ sendError }}</p>
        <BaseButton
          variant="primary" size="lg" class="w-full mt-4" :icon-spin="sending" :disabled="sending"
          @click="send"
        >
          {{ sending ? 'Enviando…' : 'Enviar propuesta' }}
        </BaseButton>
      </template>
      <template v-else>
        <div class="flex flex-col items-center text-center gap-3 py-4">
          <span class="flex items-center justify-center size-12 rounded-full bg-[var(--color-status-published)]/15 text-[var(--color-status-published)]">
            <Icon name="ph:paper-plane-tilt-fill" class="size-5" />
          </span>
          <p class="text-base text-[var(--color-text)]">Propuesta enviada a {{ target?.name }}</p>
          <p class="text-sm text-[var(--color-text-muted)]">Te avisamos en cuanto responda.</p>
          <div class="flex flex-wrap justify-center gap-2 mt-2">
            <BaseButton variant="secondary" @click="sheetOpen = false">Cerrar</BaseButton>
            <BaseButton to="/partner/requests?vista=solicitudes" variant="outline">Ver mis propuestas</BaseButton>
          </div>
        </div>
      </template>
    </BottomSheet>
</template>
