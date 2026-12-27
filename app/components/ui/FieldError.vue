<script setup lang="ts">
/** Error de un campo suelto (los que no usan BaseField). El control se enlaza con `aria-describedby="<for>-error"`. */
defineProps<{ for: string; message?: string }>()
</script>

<template>
  <p v-if="message" :id="`${$props.for}-error`" class="field__error mt-1.5" role="alert">
    <Icon name="ph:warning-circle-bold" class="size-4 shrink-0 mt-0.5" />{{ message }}
  </p>
</template>
