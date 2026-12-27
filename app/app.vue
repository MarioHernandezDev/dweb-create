<script setup lang="ts">
useHead({
  titleTemplate: (title) => (title ? `${title} · CIBERAN` : 'CIBERAN — Creadores y marcas')
})
// Mientras se va, la pantalla anterior no recibe foco ni clics: dos formularios a la vez confundían a teclado y lectores.
const freeze = (el: Element) => { (el as HTMLElement).inert = true }
</script>

<template>
  <NuxtLoadingIndicator color="var(--color-cobalto-600)" :height="3" />
  <LoadingOverlay />
  <NuxtPage :transition="{ name: 'page', mode: 'default', onBeforeLeave: freeze }" />
</template>
