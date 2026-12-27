# Ponerse al día con CIBERAN

Para quien se incorpora o vuelve al proyecto. Última revisión: 2026-12-27, rama `mejoras-ux`.

## 1. Arrancar sin tocar la base compartida (recomendado)

Hace falta Node 24 (el de CI; mínimo 22) y Docker en marcha. No necesitas ninguna clave.

```bash
git fetch
git switch mejoras-ux
npm ci
npm run db:local     # la primera vez descarga imágenes: unos minutos
npm run dev:local    # http://localhost:3001
```

`db:local` crea una base Supabase en tu equipo con todas las migraciones y las cuentas de ejemplo. Entra con `creator@feedma.test` o `partner@feedma.test`; la contraseña es `DEMO_PASSWORD`, en el archivo `.env.local-db` que genera (no se sube a git).

| Comando | Para qué |
|---|---|
| `npm run db:local:stop` | Parar la base y conservar los datos |
| `npm run db:local:reset` | Rehacerla desde cero (solo la local) |
| `npm run test:integration:local` | Permisos y funciones de la base |
| `npm run test:e2e:local` | Navegador (Chrome), con `dev:local` en marcha |

Tras traer migraciones nuevas, repite `npm run db:local`: aplica las que falten.

## 2. Trabajar contra la base compartida

Solo si hace falta. Copia `.env.example` a `.env`, pide las claves por un canal privado y usa `npm run dev`. **Esa base tiene datos reales:** `test:integration` y `test:e2e` (sin `:local`) escriben en ella.

## 3. Antes de dar un cambio por bueno

```bash
npm run typecheck
npm test
npm run lint:a11y
```

`lint:a11y` da hoy 31 avisos conocidos (ver [AUDITORIA_UI_FASE2](AUDITORIA_UI_FASE2.md)): lo que importa es no añadir más.

## 4. Qué hay nuevo en esta rama

- **Proponer:** un solo diálogo desde Descubrir, el perfil y cada paquete (`InviteDialog`, `ProposalDialog`, `PackagePicker`). Desde un paquete llega relleno. Las ofertas del chat aparecen también en Solicitudes.
- **Aceptar una propuesta:** solo la otra parte y por el importe vigente. Migración `20261228100000`, **ya aplicada** en la base compartida.
- **Formularios:** el botón no se bloquea; al enviar se señala lo que falta (`useFormCheck`, `FieldError`). Si un campo necesita un id fijo, va en `BaseField` con `field-id`, no en el control.
- **Pantallas:** Publicaciones empieza por el tablero; Colaboraciones tiene columna «Completada»; tarjetas con un importe y un botón.
- **Vocabulario:** en la interfaz se dice «marca», no «partner». En código, rutas y base sigue siendo `partner`.
- **Rutas inexistentes:** dan 404 también sin sesión (`00.unknown-route.global.ts`).

Guías: [sistema de diseño](design/01_DESIGN_SYSTEM.md) y [lista de revisión de interfaz](design/02_GUIA_INTERFAZ.md).

## 5. Pendiente

- **Migración `20261228110000_completion_needs_delivery.sql`: preparada y probada en local, SIN aplicar en la compartida.** Cambia una regla: el creador necesitará al menos una entrega aprobada por la marca para completar; la marca puede completar siempre. El código funciona con y sin ella. No la apliques sin acordarlo con Alejandro.
- Textos legales: faltan los datos reales y la revisión de un abogado (`app/utils/legal.ts`).
- Búsqueda con IA: sin probar con el servicio real.
- Métricas de redes, pagos, predicción y acceso con Google siguen apagados a propósito.

## 6. Detalles que ahorran tiempo

- Los PDF de Ayuda no están en git. Para tenerlos: `npm ci --prefix docs/manual/_build` y `node docs/manual/_build/build.mjs`.
- No uses `supabase db push`: el registro de migraciones de la base compartida no coincide con la carpeta.
- Las capturas de `npm run test:visual` son de Linux con Chrome; en otro sistema no coinciden.
