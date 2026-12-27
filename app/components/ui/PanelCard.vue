<script setup lang="ts">
/** Tarjeta con título, descripción y una acción opcional (slot `action`). El contenido va en el slot por defecto; `footer` para el pie. */
defineProps<{ title: string; description?: string; /** Plegable: solo enseña el título hasta que se pulsa. */ foldable?: boolean; startOpen?: boolean; padding?: 'none' | 'sm' | 'md' | 'lg' }>()
</script>

<template>
  <BaseCard :padding="padding" radius="lg" class="panel">
    <details v-if="foldable" class="panel__fold" :open="startOpen">
      <summary class="panel__header"><SectionTitle :title="title" :description="description" /><Icon name="ph:caret-down-bold" class="panel__caret size-4" /></summary>
      <slot />
    </details>
    <template v-else>
    <div class="panel__header">
      <SectionTitle :title="title" :description="description" />
      <slot name="action" />
    </div>
    <slot />
    </template>
    <div v-if="$slots.footer" class="panel__footer"><slot name="footer" /></div>
  </BaseCard>
</template>
