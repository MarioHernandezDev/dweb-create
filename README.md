<div align="center">

<img src="docs/media/banner.png" alt="CIBERAN — de la primera oferta a la última métrica" width="100%">

<br>

![Estado](https://img.shields.io/badge/estado-preview-c6f24e?style=flat-square&labelColor=121019)
![Nuxt](https://img.shields.io/badge/Nuxt_4-00DC82?style=flat-square&logo=nuxtdotjs&logoColor=white)
![Vue](https://img.shields.io/badge/Vue_3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-unitarios_%2B_E2E_%2B_a11y-7fa71a?style=flat-square)

**El sitio donde creadores de contenido y marcas se encuentran, acuerdan condiciones y gestionan cada entrega.**

[Qué es](#-qué-es-ciberan) · [Capturas](#-un-vistazo) · [Cómo funciona](#-cómo-funciona-una-colaboración) · [Funcionalidades](#-funcionalidades) · [Stack](#-stack-y-arquitectura) · [Inicio rápido](#-inicio-rápido) · [Documentación](#-documentación)

</div>

---

## ✨ Qué es CIBERAN

Hoy encontrar a la persona o la marca adecuada, ponerse de acuerdo en precio y alcance y seguir las entregas se reparte entre mensajes, hojas de cálculo y correos. **CIBERAN lo junta en un solo lugar**: descubres perfiles, negocias, fijas las condiciones, gestionas entregables con revisión y aprobación, y cierras con una valoración mutua.

CIBERAN es una **plataforma intermediaria**: el contrato de campaña lo celebran directamente creador y marca; la plataforma facilita el encuentro, la negociación y la gestión.

| 🎬 Creador | 🏷️ Partner |
|---|---|
| Persona mayor de edad, profesional o aficionada, que ofrece servicios de creación de contenido. | Marca, empresa, agencia o profesional que contrata colaboraciones en el marco de su actividad. |
| Ficha pública, **paquetes** con precio y entregables, biblioteca de imágenes. | Busca creadores, filtra por categoría y presupuesto y publica sus **necesidades**. |
| **Tablero, calendario y lista** de publicaciones; calendario `.ics` para su móvil. | Revisa y **aprueba o pide cambios** sobre cada entrega. |
| Recibe solicitudes, **contraoferta** y negocia por chat. | Propone, contrapropone y sigue el estado de cada colaboración. |

> [!NOTE]
> **Estado: preview.** La aplicación no está desplegada públicamente (hoy solo hay una página de próxima apertura en `ciberan.com`) y **no hay cobros activos**. Pagos, comisión, suscripción, predicción con IA y acceso con Google están implementados pero **apagados por configuración**.

---

## 🎨 Un vistazo

<table>
  <tr>
    <td width="50%"><img src="docs/media/landing.jpg" alt="Portada de CIBERAN con la mantarraya Raya"><br><sub><b>Portada</b> — «de la primera oferta a la última métrica».</sub></td>
    <td width="50%"><img src="docs/media/creador-inicio.jpg" alt="Inicio del creador con tareas y resumen"><br><sub><b>Inicio del creador</b> — qué tienes entre manos hoy.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/creador-tablero.jpg" alt="Tablero de publicaciones por fases"><br><sub><b>Tablero</b> — arrastra una tarjeta para cambiarla de fase.</sub></td>
    <td width="50%"><img src="docs/media/creador-calendario.jpg" alt="Calendario mensual de entregas"><br><sub><b>Calendario</b> — reprograma arrastrando una entrega a otro día.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/creador-detalle.jpg" alt="Detalle de una colaboración con su siguiente paso"><br><sub><b>Colaboración</b> — fases, siguiente paso y acuerdo, en una pantalla.</sub></td>
    <td width="50%"><img src="docs/media/creador-colaboraciones.jpg" alt="Tablero de colaboraciones por estado"><br><sub><b>Mis colaboraciones</b> — del «aceptada» al «publicada».</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/creador-descubrir.jpg" alt="Descubrir marcas con filtros"><br><sub><b>Descubrir (creador)</b> — marcas interesadas en tu contenido.</sub></td>
    <td width="50%"><img src="docs/media/partner-descubrir.jpg" alt="Descubrir creadores con filtros"><br><sub><b>Descubrir (partner)</b> — contacta directo con un creador.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/partner-inicio.jpg" alt="Inicio del partner con entregas y publicaciones por fase"><br><sub><b>Inicio del partner</b> — entregas próximas y publicaciones por fase.</sub></td>
    <td width="50%" align="center"><img src="docs/media/movil-creador.jpg" alt="Inicio en móvil" height="330"> <img src="docs/media/movil-partner.jpg" alt="Descubrir en móvil" height="330"><br><sub><b>Pensada también para el móvil</b> — barra inferior y botón de acción.</sub></td>
  </tr>
</table>

<sub>Las capturas usan datos de demostración; los nombres se han sustituido por otros ficticios.</sub>

---

## 🔄 Cómo funciona una colaboración

```mermaid
flowchart LR
  A(["Solicitud<br/>con brief y presupuesto"]) --> B{"¿Contraoferta?"}
  B -- "sí" --> A
  B -- "no" --> C["Aceptada<br/>condiciones fijadas"]
  C --> D["En producción<br/>entregables y versiones"]
  D --> E["Revisión de marca"]
  E -- "pide cambios" --> D
  E -- "aprueba" --> F["Publicada"]
  F --> G(["Valoración mutua"])
  C -. "de común acuerdo" .-> X["Cancelada"]
  D -. "incumplimiento" .-> T["Terminada<br/>y reporte al equipo"]
```

- Al **aceptar**, las condiciones quedan fijadas; cualquier cambio exige un nuevo acuerdo.
- Una publicación se **ve para la marca desde que se envía a revisión**; si pide cambios, sigue visible como «Cambios pedidos».
- Las solicitudes **caducan a los 7 días**; la cronología conserva cada paso en orden.
- CIBERAN **no es árbitro**: registra y notifica; no decide quién tiene razón ni gestiona pagos.

---

## 🧩 Funcionalidades

| | Qué incluye |
|---|---|
| ✅ **Cuentas** | Registro con correo, dos roles, recuperación y cambio de contraseña con código por correo, aceptación de términos con versión y fecha. |
| ✅ **Perfiles y descubrimiento** | Fichas, paquetes, búsqueda con filtros, favoritos y búsquedas guardadas, plantillas de propuesta. |
| ✅ **Chat y ofertas** | Conversaciones con ajuste de privacidad y ofertas sobre un paquete. |
| ✅ **Colaboraciones** | Solicitud, contraoferta, aceptación, entregables, aprobación, cancelación, terminación y valoración. |
| ✅ **Publicaciones** | Tablero, calendario y lista; versiones; biblioteca de imágenes (con optimización al subir). |
| ✅ **Avisos** | Notificaciones en la app, resumen por correo con baja y recordatorios de entrega. |
| ✅ **Moderación** | Reportes dentro de cada colaboración y panel interno con revisión, bloqueo y anonimización. |
| ✅ **Tus datos** | Descarga de tus datos y eliminación de cuenta. |
| ✅ **Experiencia** | Responsive, paleta de comandos <kbd>Ctrl</kbd>+<kbd>K</kbd>, deshacer, accesibilidad auditada con axe y la mascota **Raya**, una mantarraya. |
| 🔒 **Apagado por configuración** | Pagos con Stripe Connect y comisión, suscripción PRO, predicción de éxito con IA, acceso con Google. |
| ⏳ **Aplazado** | Métricas de redes sociales («Próximamente»). |

---

## 🧱 Stack y arquitectura

<p align="center">
  <img src="https://skillicons.dev/icons?i=nuxtjs,vue,tailwind,ts,supabase,postgres,stripe,nodejs,vite,playwright,sentry&perline=11&theme=dark" alt="Tecnologías de CIBERAN">
</p>

| Capa | Tecnología |
|---|---|
| **Interfaz** | [Nuxt 4](https://nuxt.com/) · [Vue 3](https://vuejs.org/) · [Tailwind CSS 4](https://tailwindcss.com/) · tipografías Bricolage Grotesque y Hanken Grotesk |
| **Servidor** | Nitro (rutas `/api` de Nuxt) |
| **Datos y auth** | [Supabase](https://supabase.com/): PostgreSQL, Auth, Storage y **RLS en todas las tablas** |
| **Pagos** *(apagado)* | [Stripe](https://stripe.com/) Checkout y Connect con webhook firmado |
| **Correo** | SMTP con Nodemailer |
| **Errores** *(opcional)* | Sentry, sin datos personales |
| **Calidad** | Vitest · Playwright + axe · `vue-tsc` |

```mermaid
flowchart TB
  U["Navegador / PWA<br/>Vue 3 + Nuxt 4"] --> N["Servidor Nitro<br/>rutas /api"]
  U --> S[("Supabase<br/>Postgres · Auth · RLS · Storage")]
  N --> S
  N --> M["SMTP<br/>avisos por correo"]
  N -. "apagado" .-> ST["Stripe Connect"]
  N -. "apagado" .-> IA["Modelo de IA"]
  U -. "opcional" .-> SE["Sentry"]
```

### 🔐 Seguridad

- **RLS en las 41 tablas** de la base de datos: cada persona solo ve lo suyo y lo que le corresponde por colaboración.
- Las acciones sensibles (aceptar, cancelar, terminar, aprobar) pasan por **funciones del servidor de la base de datos** que validan quién las llama.
- Los **interruptores** de pagos, IA y Google están apagados por defecto: solo el valor `true` los enciende.
- El `.env` nunca se sube a git; los secretos viven en variables de entorno.

---

## 🚀 Inicio rápido

**Requisitos:** Node.js 22+ y un proyecto de [Supabase](https://supabase.com/) (ver [`docs/6-SUPABASE-SETUP.md`](docs/6-SUPABASE-SETUP.md)).

> [!TIP]
> ¿Te incorporas al equipo? Con `npm run db:local` y `npm run dev:local` tienes la app con datos de ejemplo sin tocar la base compartida: [`docs/20-PONERSE-AL-DIA.md`](docs/20-PONERSE-AL-DIA.md).

```bash
git clone https://github.com/MarioHernandezDev/dweb-create.git
cd dweb-create
npm install
cp .env.example .env      # rellena los valores de Supabase (el resto es opcional)
npm run dev               # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm run preview` | Compilación de producción y vista previa |
| `npm run db:local` / `npm run dev:local` | Base de datos en tu equipo (Docker) y servidor conectado a ella |
| `npm run typecheck` | Comprobación de tipos con `vue-tsc` |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:e2e` | Pruebas de extremo a extremo y de accesibilidad (Playwright + axe); ver [`docs/18-TESTS-E2E.md`](docs/18-TESTS-E2E.md) |
| `npm run db:seed-users` | Crea cuentas de demostración en tu proyecto de Supabase |

> [!WARNING]
> El proyecto de Supabase que uses **recibe datos reales** de las pruebas y de los scripts de semilla. No ejecutes los scripts contra una base con datos que quieras conservar.

---

## 📁 Estructura

```text
app/                 Interfaz: páginas, componentes, composables y utilidades (Nuxt)
server/              Rutas /api y utilidades de servidor (Nitro)
supabase/migrations/ Esquema, RLS y funciones: más de 70 migraciones
tests/               Pruebas unitarias (Vitest) y E2E con accesibilidad (Playwright)
docs/                Arquitectura, esquema, guías, auditorías y manuales
scripts/             Semillas de demostración y utilidades
CIBERAN_LEGAL/       Documentación jurídica de trabajo (borradores NO publicables)
```

---

## 📚 Documentación

| Tema | Documento |
|---|---|
| **Ponerse al día** | [`docs/20-PONERSE-AL-DIA.md`](docs/20-PONERSE-AL-DIA.md) |
| Arquitectura | [`docs/1-ARCHITECTURE.md`](docs/1-ARCHITECTURE.md) |
| Esquema de la base de datos y RLS | [`docs/2-DATABASE-SCHEMA.md`](docs/2-DATABASE-SCHEMA.md) |
| Pruebas E2E y accesibilidad | [`docs/18-TESTS-E2E.md`](docs/18-TESTS-E2E.md) |
| Seguridad de la cuenta | [`docs/19-SEGURIDAD-CUENTA.md`](docs/19-SEGURIDAD-CUENTA.md) |
| Cierre del lanzamiento gratuito | [`docs/15-cierre-lanzamiento-gratis.md`](docs/15-cierre-lanzamiento-gratis.md) |
| Métricas de redes («Próximamente») | [`docs/17-METRICAS-REDES-PROXIMAMENTE.md`](docs/17-METRICAS-REDES-PROXIMAMENTE.md) |
| Hoja de ruta y cambios | [`docs/HOJA_DE_RUTA.md`](docs/HOJA_DE_RUTA.md) · [`docs/CHANGELOG.md`](docs/CHANGELOG.md) |
| Historia de las primeras fases | [`docs/FASES-DEL-PROYECTO-HISTORICO.md`](docs/FASES-DEL-PROYECTO-HISTORICO.md) |

---

## 🧭 Estado y próximos pasos

- [x] Marketplace de dos roles con negociación y gestión de colaboraciones.
- [x] Tablero, calendario y lista de publicaciones; biblioteca; calendario `.ics`.
- [x] Chat, avisos, reportes y panel de administración.
- [x] RLS en toda la base de datos, pruebas unitarias y E2E con accesibilidad.
- [ ] Despliegue público de la aplicación y apertura gradual por cohortes.
- [ ] Revisión profesional de la documentación jurídica y constitución de la sociedad.
- [ ] Activación de cobros (Stripe Connect, comisión y suscripción) cuando se cumplan los requisitos previos.
- [ ] Predicción con IA y métricas de redes sociales.

> [!IMPORTANT]
> `CIBERAN_LEGAL/` contiene **borradores de trabajo no publicables** y material para que los revise un abogado y un asesor fiscal. **No es asesoramiento jurídico ni fiscal.**

---

<div align="center">

**CIBERAN** · Granada, 2026
<br>
<sub>Hecho por <a href="https://github.com/AlejandroSD2006">AlejandroSD2006</a> y <a href="https://github.com/MarioHernandezDev">MarioHernandezDev</a> · Código propietario: aún sin licencia de uso definida</sub>

</div>
