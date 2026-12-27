<script setup lang="ts">
import { formatEuros } from '~/utils/mock-data'
import type { Package } from '~/composables/usePackages'

/**
 * «Partir de uno de sus paquetes» dentro de la propuesta (los dos roles). Opcional: solo rellena el formulario, que
 * se puede cambiar antes de enviar. Si la otra parte no tiene paquetes publicados, no ocupa sitio.
 */
const props = defineProps<{ profileId: string | null; kind: 'paquetes' | 'necesidades'; initialId?: string | null }>()
const emit = defineEmits<{ pick: [pkg: Package | null] }>()

const { listPackagesOf } = usePackages()
const list = ref<Package[]>([])
const picked = ref<string | null>(null)

watch(() => props.profileId, async (id) => {
  list.value = []
  picked.value = null
  if (!id) return
  const found = await listPackagesOf(id)
  if (props.profileId !== id) return
  list.value = found
  // Se llega desde el botón de un paquete concreto: ya viene elegido.
  const initial = found.find((p) => p.id === props.initialId)
  if (initial) pick(initial)
}, { immediate: true })

function pick(pkg: Package) {
  picked.value = picked.value === pkg.id ? null : pkg.id
  emit('pick', picked.value ? pkg : null)
}
</script>

<template>
  <fieldset v-if="list.length" class="pkgpick" data-package-picker>
    <legend class="pkgpick__legend">Parte de {{ kind === 'paquetes' ? 'uno de sus paquetes' : 'una de sus necesidades' }} <span class="font-normal">(opcional)</span></legend>
    <div class="pkgpick__list">
      <button v-for="p in list" :key="p.id" type="button" class="pkgpick__item" :aria-pressed="picked === p.id" @click="pick(p)">
        <span class="pkgpick__title">{{ p.title }}</span>
        <strong>{{ formatEuros(p.priceCents) }}</strong>
      </button>
    </div>
  </fieldset>
</template>
