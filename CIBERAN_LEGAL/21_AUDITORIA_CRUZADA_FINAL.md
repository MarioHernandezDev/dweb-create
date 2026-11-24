# AUDITORÍA JURÍDICA CRUZADA FINAL — CIBERAN

**Fecha:** 24-nov-2026 · **Versión:** 1.0 · **Naturaleza:** registro interno de la auditoría que sirve de base al expediente para abogado y gestor. **No es asesoramiento jurídico ni fiscal.** Todos los borradores de la Fase 5 siguen siendo **BORRADOR NO PUBLICABLE — REQUIERE REVISIÓN PROFESIONAL**.
**Alcance y límites:** auditoría y documentación. **No se modificó código, base de datos, migraciones, configuración, secretos ni despliegues.** Solo se corrigieron referencias cruzadas y afirmaciones inexactas en los borradores (§4).
**Clasificación de cada hallazgo:** **(1)** obligación legal confirmada · **(2)** interpretación jurídica que requiere validación · **(3)** recomendación preventiva · **(4)** decisión empresarial pendiente · **(5)** implementación técnica pendiente.

---

## 1. Qué se ha revisado
| Bloque | Qué | Cómo |
|---|---|---|
| Expediente | `00`–`04` y los 9 borradores (05, 06, 07, 08, 11, 15, 16, 17, 18), versiones, referencias cruzadas y dependencias | Lectura completa y comprobación de referencias (`doc. N`, `§`, `Tn`, `Dn`) |
| Código | Nuxt (páginas, composables, componentes), endpoints de servidor, utilidades de pagos, exportación, borrado de cuenta, reportes, administración, almacenamiento local, configuración | Búsquedas y lectura dirigida; **sin ejecutar nada** |
| Supabase (proyecto compartido de desarrollo y pruebas) | Tablas, **RLS** (41 tablas), buckets y políticas de almacenamiento, disparadores, funciones, extensiones, tarea programada (`pg_cron`), **avisos de seguridad** (asesor oficial de Supabase), columnas con IP | **Solo consultas de lectura** |
| Web pública | `ciberan.com` (cabeceras, contenido, cookies iniciales, políticas publicadas) | Lectura pública (curl y navegador); sin interacciones ni envíos |
| Fuentes oficiales | Texto consolidado del BOE y DOUE ya leído en fases anteriores | **No se reinvestigó**; solo se volvió a comprobar lo necesario (p. ej. Reglamento 2026/1744, ya leído) |
| **No comprobable** | Paneles de Netlify, Supabase Auth, Stripe, proveedor de correo, registrador del dominio; valores reales de variables de entorno | Sin acceso; se marca «NO SE HA PODIDO COMPROBAR» |

## 2. Datos de partida: lo comprobado frente a lo declarado
| Dato declarado | Resultado | Qué se comprobó |
|---|---|---|
| La app no está desplegada; `ciberan.com` muestra una página de próxima apertura | **Coincide** | Hoy `ciberan.com` sirve la página «Muy pronto» en Netlify; `/login`, `/registro`, `/creator`, `/partner`, `/chat` y `/admin/login` devuelven 404 (comprobado el 24-nov). **Pendiente V01**: panel de Netlify (despliegues de rama) y V02: registro abierto en Supabase Auth. |
| No hay usuarios públicos ni actividad comercial | **Coincide con matiz** | La base compartida contiene **5 perfiles, 4 colaboraciones, 0 mensajes, 0 reportes, 0 filas en el registro de acciones del equipo**: son **datos de prueba/demostración**, no usuarios públicos. Esa base es **la misma** para desarrollo, pruebas y la futura producción (D15). |
| Pagos, comisiones y suscripciones no activos | **Coincide en el código** | Tres interruptores por variable de entorno (`PAYMENTS_ENABLED`, `PREDICTIONS_ENABLED`, `GOOGLE_AUTH_ENABLED`), apagados salvo `'true'`; los endpoints de Stripe devuelven 403 si está apagado; `subscriptions` 0 filas. **No se pudo comprobar** el valor real en el alojamiento (no hay despliegue). |
| La IA de predicción está apagada | **Coincide en el código** | `/api/ml/predict` responde 403 apagado; `ml_predictions` 0 filas. |
| Redes sociales y métricas aplazadas | **Coincide** | Código apartado en `_disabled/`; `social_accounts` y `metrics` con 0 filas. |
| Dos fundadores 50/50; ninguno de alta de autónomo; SL en estudio; PI y acuerdo sin formalizar | **No verificable en repositorio; coherente con los documentos** | Autoría en el historial: dos personas (cuatro identidades de git); el remoto del repositorio está en la cuenta personal de uno de los fundadores. |
| Stripe pendiente de activación | **Coincide** | Código y webhook con verificación de firma presentes; claves reales: no comprobables. |

**Ningún dato de partida ha dejado de coincidir.** Matices nuevos: (a) el proyecto de Supabase contiene datos de prueba; (b) hay **una tarea programada** (`send_due_reminders`, cada hora) que genera avisos de entrega; (c) Supabase Auth guarda **IP y agente de usuario** en sus propias tablas.

## 3. Contradicciones y problemas encontrados
| ID | Hallazgo | Tipo | Documentos afectados | Estado |
|---|---|---|---|---|
| **F01** | **Ficha pública por defecto**: el borrador 06 decía que la ficha **no** es pública por defecto; en la base de datos `profiles.public_profile_enabled` tiene valor por defecto **verdadero** (visible sin sesión). | (1) **RGPD art. 25 (protección de datos por defecto) [D, no leído]** / (2) / (4) **Decisión nueva D23** | 06, 17 | **Texto corregido**; **decisión D23 abierta** (valor por defecto) |
| **F02** | **Registro de accesos a mensajes**: 06, 08 y 15 afirman que el equipo accede solo por reporte y «deja registro». **No existe función de lectura de mensajes en el panel ni registro de ese tipo** (el registro de acciones del equipo existe pero no cubre lecturas; 0 filas). | (5) + (2) | 06, 08, 15 | Marcado **NO PUBLICAR** hasta implantarlo |
| **F03** | **Declaración de mayoría de edad y declaración profesional del partner** (06, 08, 11, 15): **no existen en el código** (solo texto de la plantilla antigua de la app). | (5) | 06, 08, 11, 15 | Ya señalado en el índice §4; pendiente de Fase 6 |
| **F04** | **Reportes**: el borrador 15 decía que se puede reportar «desde la colaboración o el perfil»; en la base de datos **`reports.collaboration_id` es obligatorio**: **no hay reportes desde un perfil ni de terceros**. **No existe canal público DSA** (arts. 11, 12 y 16 del DSA). | (1) DSA 11, 12, 16 [A] + (5) | 15, 08 | Texto **corregido**; canal público = **requisito futuro** |
| **F05** | **Retención**: la política 16 describe plazos, pero **no hay borrado programado**; la única tarea programada es la de recordatorios. | (1) RGPD 5.1.e [A] + (5) | 06, 16 | Ya marcado como propuesta; **pendiente de Fase 6** |
| **F06** | **IP**: el borrador 16 decía que «no se guardan IP en la base de datos». **Falso para el esquema `auth` de Supabase** (sesiones y registros de auditoría guardan IP y agente de usuario). | (1) RGPD 13 [A] | 06, 16, 17 | **Corregido** |
| **F07** | **Caducidad de solicitudes** estaba como hueco: el sistema la fija en **7 días desde la creación** (disparador `BEFORE INSERT`). No se verificó si las contraofertas la renuevan. | Hecho | 08, 11 | **Corregido** |
| **F08** | **Texto de retención ambiguo** en 06 («avisos» confundía aviso previo y notificaciones). | Redacción | 06 | **Corregido** |
| **F09** | **Referencia cruzada**: 08 §17 remitía a «§ Controversias» de 11; en v0.3 es **§12**. | Referencia | 08 | **Corregido** |
| **F10** | **Plantillas antiguas de la app** (`/privacidad` y `/terminos`, con huecos y afirmaciones como «Stripe y OpenRouter como encargados», «plan Pro»): **contradicen los borradores** y no deben publicarse. | (5) | 06, 08 vs código | Pendiente: sustituir al publicar |
| **F11** | **Landing** (publicada): la política nombra **un único responsable** y el aviso un único titular; en los borradores son **ambos fundadores**. | (1) RGPD 13.1.a y 26 [A] | 05, 06 | **Pendiente (T13)**; incumplimiento menor ya identificado (R07) |
| **F12** | **Confirmación y prueba de la aceptación** (LSSI arts. 27 y 28): **no existe**; el sistema solo guarda versión y fecha de los términos de plataforma y orden cronológico de eventos. | (1) condicional [A] + (5) | 08, 11 | **Marcado como requisito futuro** (Anexo B del 11) |
| **F13** | **Cabeceras de seguridad (CSP, HSTS)**: la landing las tiene (cabeceras de Netlify comprobadas); **la app no tiene configuración equivalente en el repositorio**. | (3)/(5) | 06 §9, 17 | **Pendiente de configuración** al desplegar |
| **F14** | **Avisos del asesor de seguridad de Supabase**: (a) **protección frente a contraseñas filtradas desactivada**; (b) 2 funciones ejecutables sin sesión (`current_creator_id`, `current_partner_id`) y 39 por usuarios autenticados — **por diseño** (documentado en `docs/15`); (c) 3 tablas con RLS y sin políticas — **deniegan todo por diseño**. | (3)/(5) | 17 (§4) | Informar al asesor; la parte (a) requiere Supabase Pro |
| **F15** | **Entorno único**: desarrollo, pruebas y futura producción comparten base y plan gratuito sin copias descargables. | (2) RGPD 32.1.b–c [A] + (4) D15 | 06, 17 | Decisión D15 ya cerrada; ejecución pendiente |
| **F16** | **Documentos históricos** (00, 01, 03) contenían afirmaciones superadas (p. ej. titular sin identificar, IA sin texto oficial). | Referencia | 00, 01, 03 | **Nota de vigencia** añadida |
| **F17** | **Administración con contraseña compartida** (`ADMIN_PASSWORD`) y tabla de miembros del equipo vacía (0 filas). | (2) RGPD 32 [A] + (4) | 17, R21 | Pendiente (cuentas personales) |
| **F18** | **Almacenamiento local**: la app guarda 4 claves (`ciberan:tour`, `launch-notice`, `post-draft` y la antigua `discover-searches`); **D13** exige moverlas a la base de datos. | (2) LSSI 22.2 [B] + (5) | 07 | Pendiente de Fase 6; bloque B del 07 no publicable |
| **F19** | **Rol de CIBERAN y condiciones**: no se detectó contradicción entre «intermediario no parte» (D17) y las condiciones (08 §2 y §9; 11 §1 y §10). Las **reglas de proceso** de CIBERAN (aceptación bloquea condiciones, caducidad, cancelación, terminación, reportes) existen y están **correctamente separadas** del contrato de campaña. | — | 08, 11 | Sin cambios |
| **F20** | **Datos del partner**: la tabla de partners **no tiene** campos de NIF/CIF, tipo de entidad ni declaración (D08 los exige). | (5) | 08, 17 | Pendiente de Fase 6 |

**Coherencia de responsables:** los borradores 05, 06, 17 y 18 identifican de forma coherente a **ambos fundadores como corresponsables**, con buzón único, responsable de respuesta (Alejandro) y suplente (Mario) para derechos; **responsable de brechas por asignar**.
**Coherencia de menores:** 06, 08, 11 y 15 coinciden en acceso solo ≥ 18; 11 distingue menores que aparecen en contenidos (LO 1/1982 art. 3 [A]).
**Coherencia de plazos:** 06 y 16 coinciden tras corregir el texto de F08. **Todas las cifras son propuestas sin validar.**
**LO 1/2025:** 08 §17 y 11 §12 coinciden (negociación previa de buena fe y acreditación); **el canal técnico no existe** (Anexo B, REQ-12).

## 4. Cambios realizados en los documentos
| N.º | Archivo | Cambio |
|---|---|---|
| C1 | `06_POLITICA_DE_PRIVACIDAD.md` | Ficha pública: corregida la afirmación de «no pública por defecto» (F01) |
| C2 | `06` | Texto de conservación de cuentas inactivas (F08) |
| C3 | `06` | Datos técnicos: IP y navegador del servicio de autenticación (F06) |
| C4 | `06`, `08`, `15` | Marca «NO PUBLICAR» sobre el registro de accesos a mensajes (F02) |
| C5 | `08` | Caducidad de solicitudes = 7 días; referencia a `11 §12` (F07, F09) |
| C6 | `11` | Caducidad de solicitudes = 7 días (F07) |
| C7 | `15` | Reportes solo dentro de una colaboración (F04) |
| C8 | `16`, `17` | IP en el esquema `auth` (F06); tarea programada de recordatorios en T05 |
| C9 | `00`, `01`, `03` | **Nota de vigencia** al principio de los tres documentos históricos (F16) |
| C10 | `21` (este) y `00_INDICE_Y_ESTADO.md` | Nuevo documento y actualización del índice |
| C11 | `04_FASE4_DECISIONES.md` | Nueva decisión pendiente **D23** (privacidad por defecto de la ficha pública) |
| C12 | `EXPEDIENTE_PROFESIONAL_CIBERAN_ABOGADO_GESTOR.pdf`, `EXPEDIENTE_COMPLEMENTARIO_CIBERAN.zip` y `_herramientas_pdf/` | Entregables nuevos (ver índice §1.4) |

*No se eliminó ni se sustituyó ninguna versión anterior; las correcciones son ediciones puntuales dentro de cada documento.*

## 5. Estado de implementación técnica de las medidas de cumplimiento
**Leyenda:** **IV** implementada y verificada · **IP** implementada parcialmente · **EC** existe código, no se ha verificado su funcionamiento · **NI** no implementada · **PC** pendiente de configuración o proveedor · **NC** no se ha podido comprobar.

| # | Medida (documento) | Estado | Qué se comprobó |
|---|---|---|---|
| 1 | Control de acceso por fila (RLS) en todas las tablas (17) | **IV** | 41 tablas con RLS; 3 sin políticas por diseño (deniegan todo); avisos oficiales de Supabase revisados |
| 2 | Visibilidad de publicaciones al partner desde su primer envío a revisión (17) | **IV** | Migraciones aplicadas; política y función comprobadas; E2E del partner en verde |
| 3 | Condiciones de colaboración fijadas tras aceptar; caducidad a 7 días; cronología con orden (11, 08) | **IV** | Disparadores y tablas comprobados en el esquema |
| 4 | Terminación por incumplimiento abre reporte (08, 11, 15) | **IV** | La función de terminación referencia la tabla de reportes |
| 5 | Aceptación de términos con versión y fecha en servidor (08) | **IP** | Función y columnas existen; **no hay texto/huella ni casilla explícita en el registro**; sin confirmación del art. 28 LSSI |
| 6 | Declaración de mayoría de edad (06, 08) | **NI** | Ausente del código |
| 7 | Declaración y datos profesionales del partner; cola de revisión (08, 11, D08) | **NI** | No hay campos NIF/CIF ni declaración |
| 8 | Canal público DSA y notificaciones de terceros (15) | **NI** | No existe; los reportes exigen colaboración |
| 9 | Reportes entre usuarios y panel de revisión (15) | **EC** | Código y tabla (0 filas); pruebas unitarias de revisión de reportes |
| 10 | Registro de acciones del equipo (06, 17) | **EC** | Tabla y código existen (0 filas); **no cubre lecturas de contenido** |
| 11 | Acceso del equipo a mensajes por reporte con registro (D11) | **NI** | No hay función de lectura en el panel; la regla no tiene soporte técnico |
| 12 | Descargar mis datos (06, 18) | **EC** | 23 secciones definidas; excluye tokens e identificadores de pago |
| 13 | Eliminación de cuenta (inmediata o por solicitud) y anonimización por el equipo (06, 16, 18) | **EC** | Endpoints, reglas y pruebas unitarias de gestión de cuenta |
| 14 | Calendario por enlace secreto (06, 17) | **EC** | Tabla, funciones y pruebas |
| 15 | Privacidad del chat (`chat_privacy`) (06) | **EC** | Columna y lógica de interfaz |
| 16 | Almacenamiento local conforme a D13 (07) | **NI** | 4 claves en el dispositivo; sesión de Supabase |
| 17 | Borrado programado y plazos de conservación (16) | **NI** | Solo existe la tarea de recordatorios |
| 18 | Registro de solicitudes de derechos (18) | **NI** | Solo existe la tabla de solicitudes de eliminación |
| 19 | Protocolo de brechas (18) | **NI** | Solo documento |
| 20 | Proyecto de producción separado y copias (17, D15) | **NI** | Un único proyecto, plan gratuito |
| 21 | Cuentas de administración personales y doble factor (17) | **NI** | Contraseña compartida; 0 miembros en la tabla |
| 22 | Protección de contraseñas filtradas (17) | **PC** | Aviso oficial de Supabase: desactivada (plan Pro) |
| 23 | Landing: banner de consentimiento y analítica con consentimiento (07) | **IP** | Estado inicial **sin cookies ni terceros comprobado**; flujo completo (aceptar, rechazar, retirar) **no probado** |
| 24 | Cabeceras de seguridad de la landing | **IV** | Comprobadas en la respuesta pública |
| 25 | Cabeceras de seguridad de la app | **PC** | Sin configuración en el repositorio |
| 26 | Correo con dominio propio y proveedor con contrato de encargo (D07) | **PC** | Hoy Gmail (según documentación); configuración real **NC** |
| 27 | Ajustes de Supabase Auth (confirmar correo, redirecciones, cambio seguro de contraseña) | **NC** | Sin acceso al panel |
| 28 | Interruptores de pagos, IA y Google en el despliegue real | **NC** | La app no está desplegada |
| 29 | Webhook de Stripe con verificación de firma | **EC** | Código presente; Stripe no activo |
| 30 | Sentry apagado sin DSN | **EC** | Código y configuración sin datos personales; sin DSN no envía |
| 31 | Ficha pública configurable | **IP** | Existe el interruptor; **por defecto visible** (F01) |
| 32 | Buckets: `post-media` público y `collab-files` privado | **IV** | Comprobados con sus políticas y límites (8 MB y 10 MB) |
| 33 | Confirmación de aceptación y copia descargable (11, Anexo B) | **NI** | No existe |
| 34 | Canal de solicitud de negociación previa con justificante (11, Anexo B) | **NI** | No existe |
| 35 | Campos obligatorios de licencia en el flujo (11, Anexo A) | **NI** | Existen campos de texto libre para derechos de uso y exclusividad |
| 36 | Limitación de uso (rate limit) | **IP** | Existe, en memoria del servidor; comportamiento en el despliegue **NC** |

## 6. Cuestiones abiertas hacia los profesionales (resumen; detalle en el expediente PDF)
- **Abogado:** acuerdo de fundadores y estatutos; cesión de PI y código con IA; marca y dominio; corresponsabilidad (art. 26); privacidad por defecto de la ficha (D23); revisión de los 9 borradores; DSA; LSSI (arts. 27–28); consumidores; licencias, imagen, voz y menores; publicidad; AI Act (art. 50.4); LO 1/2025; responsabilidad y moderación; acceso a mensajes.
- **Gestor/asesor fiscal:** SL frente a autónomos; Seguridad Social de los dos fundadores; IVA e IS; facturación de la comisión; retenciones y facturas de creadores; creadores aficionados; DAC7; suscripciones; viabilidad de la comisión del 10 %; qué hacer antes del primer euro.

## 7. Pendientes para considerar cerrado el expediente
**Bloqueos reales:** ninguno impide **enviar** el expediente. **Sí bloquean publicar** los borradores: T01 (datos de ambos fundadores), D20 (proveedores), V01–V09, la revisión profesional y la implantación de los requisitos de la columna NI/PC.
