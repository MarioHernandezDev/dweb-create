<template>
  <section class="hero" data-companion data-companion-mood="happy" data-companion-tone="dark" data-companion-say="Soy Raya. Te acompaño por la portada.">
    <div class="container">
      <div class="hero__grid">
        <div>
          <h1 class="hero__title">
            Creadores y marcas, de la primera oferta a la <span class="hero__accent">última entrega</span>.
          </h1>
          <p class="hero__lead">
            Encuentra con quién colaborar, acordad las condiciones, revisad cada entrega y cerrad la colaboración, todo en un mismo sitio.
          </p>
          <div class="hero__cta">
            <BaseButton to="/onboarding" variant="brand" size="lg" icon="ph:arrow-right-bold">Crear cuenta</BaseButton>
            <NuxtLink to="/login" class="hero__login">Ya tengo cuenta</NuxtLink>
          </div>
        </div>

        <div class="hero__art max-md:hidden" aria-hidden="true">
          <WaveMotif class="hero__waves" />
          <AnimatedMark class="hero__mark" />
        </div>
      </div>

      <!-- El producto de verdad: captura de la aplicación con datos de ejemplo. -->
      <figure class="hero__shot">
        <img
          src="/img/landing/tablero.webp" width="2040" height="1275" fetchpriority="high"
          alt="Tablero de publicaciones de CIBERAN: columnas de idea, en producción, para revisar, programado y publicado, con una tarjeta por entrega."
        >
      </figure>
    </div>
  </section>
</template>
