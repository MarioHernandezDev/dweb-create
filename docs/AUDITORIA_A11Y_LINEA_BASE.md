# Auditoría de accesibilidad de plantillas — línea base

Resultado de `npm run lint:a11y` (eslint-plugin-vuejs-accessibility) al empezar la fase 1 de la hoja de ruta de diseño. Son avisos por revisar, no errores confirmados: cada uno se valora en la fase 2. Reglas ajustadas en `eslint.config.mjs` para evitar falsos positivos (`label-has-for` acepta una de las dos formas; `aria-role` ignora la prop `role` de componentes propios).

**Total: 40 avisos.**

| Regla | Avisos |
|---|---|
| `form-control-has-label` | 16 |
| `no-static-element-interactions` | 10 |
| `click-events-have-key-events` | 6 |
| `no-autofocus` | 3 |
| `interactive-supports-focus` | 3 |
| `mouse-events-have-key-events` | 2 |

## Detalle

| Archivo | Línea | Regla |
|---|---|---|
| `app/components/collab/NegotiationPanel.vue` | 125 | `form-control-has-label` |
| `app/components/collab/NegotiationPanel.vue` | 129 | `form-control-has-label` |
| `app/components/collab/NegotiationPanel.vue` | 171 | `form-control-has-label` |
| `app/components/collab/NegotiationPanel.vue` | 177 | `form-control-has-label` |
| `app/components/collab/RatingPrompt.vue` | 45 | `form-control-has-label` |
| `app/components/collab/RatingStars.vue` | 23 | `mouse-events-have-key-events` |
| `app/components/collab/RatingStars.vue` | 23 | `mouse-events-have-key-events` |
| `app/components/discover/ResultsCarousel.vue` | 215 | `no-static-element-interactions` |
| `app/components/discover/ResultsCarousel.vue` | 216 | `click-events-have-key-events` |
| `app/components/discover/ResultsCarousel.vue` | 216 | `no-static-element-interactions` |
| `app/components/landing/LandingCompanion.vue` | 218 | `click-events-have-key-events` |
| `app/components/landing/LandingCompanion.vue` | 218 | `no-static-element-interactions` |
| `app/components/layout/CommandPalette.vue` | 134 | `no-static-element-interactions` |
| `app/components/layout/ProfileSearchBar.vue` | 52 | `form-control-has-label` |
| `app/components/layout/ProfileSearchBar.vue` | 95 | `form-control-has-label` |
| `app/components/layout/ProfileSearchBar.vue` | 96 | `no-autofocus` |
| `app/components/library/MediaPicker.vue` | 84 | `form-control-has-label` |
| `app/components/profile/PackageFormSheet.vue` | 218 | `form-control-has-label` |
| `app/components/profile/ProfileCoverEdit.vue` | 77 | `form-control-has-label` |
| `app/components/timeline/BoardCard.vue` | 31 | `click-events-have-key-events` |
| `app/components/timeline/BoardCard.vue` | 31 | `no-static-element-interactions` |
| `app/components/timeline/CoverUploader.vue` | 96 | `form-control-has-label` |
| `app/components/timeline/DeliverableCard.vue` | 34 | `click-events-have-key-events` |
| `app/components/timeline/DeliverableCard.vue` | 34 | `no-static-element-interactions` |
| `app/components/timeline/PhaseBoard.vue` | 303 | `form-control-has-label` |
| `app/components/timeline/PostCalendar.vue` | 65 | `interactive-supports-focus` |
| `app/components/timeline/PostComposerSheet.vue` | 347 | `no-autofocus` |
| `app/components/timeline/PostReviewActions.vue` | 83 | `form-control-has-label` |
| `app/components/ui/AvatarUploader.vue` | 104 | `form-control-has-label` |
| `app/components/ui/BottomSheet.vue` | 71 | `click-events-have-key-events` |
| `app/components/ui/BottomSheet.vue` | 71 | `no-static-element-interactions` |
| `app/components/ui/ChoiceChips.vue` | 23 | `interactive-supports-focus` |
| `app/components/ui/ConfirmDialogHost.vue` | 50 | `click-events-have-key-events` |
| `app/components/ui/ConfirmDialogHost.vue` | 50 | `no-static-element-interactions` |
| `app/components/ui/CoverPhotoUploader.vue` | 108 | `form-control-has-label` |
| `app/components/ui/DatePicker.vue` | 94 | `no-static-element-interactions` |
| `app/components/ui/DatePicker.vue` | 115 | `interactive-supports-focus` |
| `app/pages/admin/login.vue` | 32 | `no-autofocus` |
| `app/pages/creator/library.vue` | 72 | `form-control-has-label` |
| `app/pages/creator/library.vue` | 87 | `no-static-element-interactions` |
