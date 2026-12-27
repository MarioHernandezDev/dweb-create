<script setup lang="ts">
import { coverPhotos } from '~/utils/images'

const creator = coverPhotos.creator
</script>

<template>
  <section class="band band--sunken" data-companion data-companion-mood="wow" data-companion-say="Ofertas, chat, archivos y revisión: todo en un sitio.">
    <div class="container">
      <div class="band__head reveal">
        <h2 class="band__title">Cada uno a lo suyo, los dos al día.</h2>
        <p class="band__intro">El creador organiza, la marca revisa y nadie tiene que preguntar cómo va.</p>
      </div>

      <div class="bento">
        <article class="bento__tile bento__tile--a reveal">
          <NuxtImg
            provider="unsplash" :src="creator.id" :alt="creator.alt" fit="crop" :width="1000" :height="700"
            :quality="78" format="webp" class="bento__photo" loading="lazy"
          />
          <p class="bento__caption">El creador marca el ritmo de la semana: qué se graba y cuándo.</p>
        </article>

        <article class="bento__tile bento__tile--b bento__tile--text bento__tile--menta reveal">
          <PhaseChip status="ready_for_review" class="self-start" />
          <p class="bento__text-title">La marca revisa y aprueba antes de que salga nada.</p>
        </article>

        <article class="bento__tile bento__tile--c bento__tile--text bento__tile--lila reveal">
          <span class="chip chip--outline self-start">Resultados</span>
          <p class="bento__text-title">Cuántas colaboraciones cierras, si llegan a tiempo y cómo te valoran.</p>
        </article>

        <article class="bento__tile bento__tile--d reveal">
          <img
            src="/img/landing/colaboracion.webp" width="2040" height="1275" loading="lazy" class="bento__photo bento__photo--shot"
            alt="Pantalla de una colaboración en CIBERAN: qué toca ahora, fases y lo acordado."
          >
          <p class="bento__caption">Los dos veis lo mismo: qué se acordó, qué falta y a quién le toca.</p>
        </article>
      </div>
    </div>
  </section>
</template>
