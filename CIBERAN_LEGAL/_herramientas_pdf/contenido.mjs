// Contenido del expediente profesional (HTML). Fuente de verdad: los documentos de CIBERAN_LEGAL/.
// Este archivo NO es parte de la aplicación. Se usa solo para regenerar el PDF.

export const META = {
  version: '1.0',
  fecha: '24 de noviembre de 2026',
  titulo: 'Expediente profesional',
  subtitulo: 'Preparación jurídica y fiscal previa a la constitución y el lanzamiento',
}

const b = (c, t) => `<span class="badge b-${c}">${t}</span>`
export const EST = {
  IV: b('iv', 'Implementada y verificada'),
  IP: b('ip', 'Parcial'),
  EC: b('ec', 'Código sin verificar'),
  NI: b('ni', 'No implementada'),
  PC: b('pc', 'Pendiente de configuración'),
  NC: b('nc', 'No comprobable'),
}
const P = { 1: '<span class="prio p1">P1</span>', 2: '<span class="prio p2">P2</span>', 3: '<span class="prio p3">P3</span>', 4: '<span class="prio p4">P4</span>' }
const BL = { c: '<span class="blk bc">Constituir SL</span>', a: '<span class="blk ba">Abrir la app</span>', k: '<span class="blk bk">Cobrar</span>', n: '<span class="blk bn">No bloquea</span>' }

const tabla = (cabeceras, filas, cls = '') =>
  `<table class="${cls}"><thead><tr>${cabeceras.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${filas
    .map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`
const caja = (titulo, html, tipo = '') => `<div class="caja ${tipo}"><div class="caja-t">${titulo}</div>${html}</div>`
const ul = (xs) => `<ul>${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`

export const SECCIONES = [
  // ───────────────────────────────────────────────── Cómo leer
  {
    id: 'leer', nivel: 1, sinNumero: true, titulo: 'Cómo leer este expediente',
    html: `
<p>Este expediente reúne, de forma ordenada y honesta, lo que CIBERAN ha preparado hasta la fecha desde el punto de vista jurídico y fiscal, para que un <strong>abogado mercantil y digital</strong> y un <strong>asesor fiscal o gestor</strong> puedan preparar una primera reunión sin tener que empezar de cero. <strong>No es asesoramiento jurídico ni fiscal</strong>: es el material de partida para recibirlo.</p>
${caja('Cuatro avisos importantes', ul([
  '<strong>Los nueve documentos adjuntos son borradores de trabajo NO PUBLICABLES</strong> y requieren revisión profesional antes de cualquier uso.',
  '<strong>La aplicación no está desplegada.</strong> Hoy solo está publicada la página de presentación («Muy pronto») en ciberan.com.',
  '<strong>No hay pagos, comisiones ni suscripciones activos.</strong> Lo que se describe del modelo económico es una <em>hipótesis</em> de negocio.',
  'Este expediente <strong>no afirma que CIBERAN cumpla técnicamente</strong> medidas que todavía no están implantadas: la sección 9 lo distingue medida por medida.',
], ), 'aviso')}
<h3>Cómo se etiqueta cada afirmación</h3>
${tabla(['Etiqueta', 'Significado'], [
  ['<strong>OLC</strong>', 'Obligación legal confirmada, apoyada en un texto oficial leído.'],
  ['<strong>IJR</strong>', 'Interpretación jurídica razonable que requiere validación profesional.'],
  ['<strong>REC</strong>', 'Recomendación preventiva (no es una obligación legal).'],
  ['<strong>DEC</strong>', 'Decisión empresarial pendiente de los fundadores.'],
  ['<strong>IMP</strong>', 'Implementación técnica pendiente.'],
  ['<strong>ASE</strong>', 'Cuestión que debe resolver un profesional (abogado o asesor fiscal).'],
], 'compacta')}
<h3>Cómo se etiqueta el nivel de verificación de una fuente</h3>
${tabla(['Nivel', 'Significado'], [
  ['<strong>[A]</strong>', 'Texto oficial leído (BOE o Diario Oficial de la UE).'],
  ['<strong>[B]</strong>', 'Fuente oficial leída de forma parcial o resumida.'],
  ['<strong>[C]</strong>', 'Fuente secundaria (despachos, prensa especializada): orientativa, no citable.'],
  ['<strong>[D]</strong>', 'Conocimiento general no contrastado: debe verificarse antes de usarse.'],
], 'compacta')}
`,
  },

  // ───────────────────────────────────────────────── 1
  {
    id: 's1', nivel: 1, titulo: 'Resumen ejecutivo',
    html: `
<p><strong>CIBERAN</strong> es una plataforma web que conecta a <strong>creadores de contenido</strong> con <strong>marcas, empresas, agencias y profesionales</strong> (los «partners»). El problema que resuelve: hoy encontrarse, acordar condiciones y gestionar una colaboración (propuesta, precio, entregables, revisiones y aprobaciones) se hace por mensajes dispersos. CIBERAN reúne <em>en un mismo sitio</em> el descubrimiento de perfiles, la negociación, la gestión de entregas y la comunicación.</p>
<h3>Cómo funciona</h3>
${ul([
  '<strong>Dos roles</strong> por cuenta: creador (profesional o aficionado, mayor de 18 años) o partner (actúa en el marco de su actividad económica).',
  '<strong>Descubrir</strong> perfiles y paquetes; <strong>chatear</strong>; enviar una <strong>solicitud</strong> con brief y presupuesto de referencia; <strong>contraofertar</strong>; <strong>aceptar</strong> (las condiciones quedan fijadas).',
  '<strong>Gestionar</strong> entregables y publicaciones con versiones, revisión y aprobación; cancelar de común acuerdo o terminar por incumplimiento; <strong>valorar</strong> al terminar.',
  '<strong>CIBERAN es intermediaria y no es parte</strong> del contrato de campaña, que se celebra directamente entre creador y partner.',
])}
<h3>En qué punto está</h3>
${tabla(['Aspecto', 'Estado a 24-nov-2026'], [
  ['Producto', 'Aplicación desarrollada y probada en un entorno de desarrollo; <strong>no desplegada públicamente</strong>.'],
  ['Presencia pública', 'Página de presentación «Muy pronto» en <em>ciberan.com</em>, con aviso legal, privacidad y cookies propios.'],
  ['Dinero', '<strong>Sin cobros</strong>: pagos (Stripe), comisión y suscripción están apagados. Cualquier importe en una colaboración es una referencia; se paga fuera de CIBERAN.'],
  ['Estructura', 'Dos fundadores con intención de reparto 50/50. <strong>Sin sociedad</strong> constituida y <strong>sin alta de autónomo</strong>.'],
  ['Documentación jurídica', 'Fases de análisis y decisiones completadas; <strong>nueve borradores</strong> redactados, <strong>ninguno publicable</strong>.'],
], 'compacta')}
<h3>Qué se pide a los profesionales</h3>
<p>Revisar el planteamiento, validar o corregir las decisiones tomadas y <strong>asesorar sobre los pasos para constituir la sociedad, abrir la aplicación al público y empezar a cobrar</strong>. Las cuestiones concretas están en las secciones 10 y 11; la hoja de ruta, en la 13.</p>
`,
  },

  // ───────────────────────────────────────────────── 2
  {
    id: 's2', nivel: 1, salto: true, titulo: 'Situación actual del proyecto y estado de lanzamiento',
    html: `
<p>Datos comprobados el 24-nov-2026 mediante lectura del repositorio, consultas de solo lectura a la base de datos y lectura de la web pública. <strong>No se ha modificado nada</strong>.</p>
${tabla(['Dato', 'Resultado', 'Cómo se comprobó'], [
  ['La aplicación no está desplegada', '<strong>Coincide</strong>', '<em>ciberan.com</em> sirve solo la página de próxima apertura; las rutas de la aplicación (<em>/login, /registro, /creator, /partner, /chat, /admin/login</em>) devuelven «no encontrada». <strong>Pendiente</strong>: confirmar en el panel de Netlify que no hay despliegues de rama públicos, y en Supabase Auth si el registro está abierto.'],
  ['No hay usuarios públicos ni actividad comercial', '<strong>Coincide, con matiz</strong>', 'La base de datos compartida contiene 5 perfiles, 4 colaboraciones, 0 mensajes y 0 reportes: <strong>datos de prueba y demostración</strong>. Es <strong>la misma base</strong> para desarrollo, pruebas y futura producción.'],
  ['Pagos y comisiones apagados; Stripe pendiente', '<strong>Coincide en el código</strong>', 'Interruptores por variable de entorno (apagados salvo que valgan «true»); los endpoints de pago responden «prohibido» si están apagados; 0 suscripciones. <strong>No comprobable</strong> el valor real en un alojamiento (no hay despliegue).'],
  ['IA de predicción apagada', '<strong>Coincide en el código</strong>', 'La ruta de predicción responde «prohibido» apagada; 0 predicciones guardadas.'],
  ['Redes sociales y métricas aplazadas', '<strong>Coincide</strong>', 'Código apartado; 0 cuentas sociales y 0 métricas.'],
  ['Dos fundadores 50/50; sin SL; sin alta; PI sin formalizar', '<strong>Coherente con los documentos</strong>', 'No verificable desde el repositorio. El historial de código muestra <strong>dos autores</strong> (cuatro identidades de git); el repositorio remoto está en la cuenta personal de uno de ellos.'],
], 'ancha')}
${caja('Matices que conviene que conozcan los profesionales', ul([
  'Existe <strong>una tarea programada</strong> (cada hora) que genera avisos de entrega.',
  'El servicio de autenticación guarda <strong>IP y navegador</strong> en sus propias tablas.',
  'El dominio <em>ciberan.com</em> consta registrado el <strong>16-nov-2026</strong>; el titular no es visible en el registro público y <strong>no se ha confirmado</strong> el titular de <em>ciberan.es</em>.',
]))}
`,
  },

  // ───────────────────────────────────────────────── 3
  {
    id: 's3', nivel: 1, titulo: 'Los dos fundadores y las decisiones empresariales tomadas',
    html: `
<p>CIBERAN la impulsan <strong>dos fundadores</strong> que quieren repartirse el proyecto <strong>al 50 %</strong>. Hoy <strong>no existe sociedad</strong>, <strong>ninguno está dado de alta como autónomo</strong> y <strong>ni el reparto ni la propiedad intelectual están formalizados</strong>. Los datos de identificación (nombre, NIF, domicilio) <strong>no se incluyen</strong> en este expediente y deben aportarse aparte.</p>
${tabla(['Tema', 'Decisión adoptada (Fase 4)', 'Qué falta'], [
  ['Titulares de la web', '<strong>Ambos</strong> fundadores figuran como titulares y <strong>corresponsables</strong> del tratamiento (D01), hasta que exista una SL.', 'Datos de ambos (T01); acuerdo del art. 26 RGPD (T08).'],
  ['Contacto de privacidad', '<strong>Buzón único</strong>; responsable de respuesta y suplente (D02).', 'Buzón con dominio propio (D07).'],
  ['Estructura', '<strong>SL obligatoria antes del primer cobro</strong>; sin fecha para constituirla; apertura gradual por lista de espera y cohortes (D03).', 'Asesoramiento fiscal y mercantil sobre costes y calendario.'],
  ['Desbloqueo 50/50', 'Ámbitos de decisión más mediación; decisiones clave por unanimidad (D04a).', 'Definir ámbitos y confidencialidad (D04c); redacción por abogado.'],
  ['Salida de un fundador', 'Consolidación gradual (vesting) y salida pactada (D04b).', 'Plazos, valoración y supuestos por el abogado.'],
  ['Propiedad intelectual', 'Copropiedad 50/50 a efectos del proyecto y compromiso de aportación a la SL (D05).', 'Cesión escrita; inventario de activos; regularizar identidades de git.'],
  ['Dominio y cuentas', 'Dominio a nombre de uno con acta de tenencia por cuenta de ambos; cuentas críticas con dos administradores (D06a).', 'Acta firmada; migrar repositorio y cuentas.'],
  ['Marca', 'Comprobar disponibilidad y solicitar a nombre de ambos antes de la lista de espera (D06b).', 'Búsqueda de anterioridades; clases; tasas.'],
  ['Financiación de asesores', 'Los fundadores necesitan fondos para asesores: <strong>no hay fecha</strong> para la SL (D03).', '—'],
], 'ancha')}
`,
  },

  // ───────────────────────────────────────────────── 4
  {
    id: 's4', nivel: 1, titulo: 'Modelo de negocio: actual y previsto',
    html: `
<h3>Hoy</h3>
<p><strong>Gratuito y sin cobros.</strong> CIBERAN no recibe, no custodia ni intermedia ningún pago. El importe de una colaboración es una referencia entre las partes; <strong>se paga fuera de la plataforma</strong>.</p>
<h3>Previsto (hipótesis, no condiciones definitivas)</h3>
${tabla(['Elemento', 'Qué hay', 'Estado'], [
  ['Comisión por colaboración', 'El código fija una <strong>comisión del 10 %</strong> sobre el importe pagado por el partner a través de la plataforma.', 'Apagada. <strong>Hipótesis</strong>: viabilidad y régimen fiscal sin validar.'],
  ['Pago a través de Stripe Connect', 'El dinero iría <strong>directamente a la cuenta del creador</strong>, y CIBERAN retendría su comisión.', 'Apagado. <strong>Calificación como servicio de pago sin resolver</strong> (ver sección 10, cuestión L17).'],
  ['Suscripción «CIBERAN PRO»', 'Planes de pago para creadores (precio orientativo de unos 30 € al mes mencionado por los fundadores).', '<strong>No está en el código</strong> con un precio definitivo; <strong>no confirmado</strong>.'],
  ['Predicción de éxito con IA', 'Función de evaluación de borradores con un modelo de tercero.', 'Apagada; sin proveedor definitivo.'],
], 'ancha')}
${caja('Puerta de entrada a la monetización (decisión D16)', '<p>No se activará ningún cobro hasta cumplir <strong>todas</strong> estas condiciones: SL constituida y Stripe a nombre de la SL; opinión escrita de abogado sobre Stripe Connect y servicios de pago; modelo de facturación, IVA e IRPF validado por asesor fiscal; análisis de DAC7; términos y política de pagos y reembolsos publicados; flujo de suscripción conforme a consumo; calendario de factura electrónica comprobado; identificación fiscal de creadores definida.</p>')}
`,
  },

  // ───────────────────────────────────────────────── 5
  {
    id: 's5', nivel: 1, titulo: 'Funcionamiento de la plataforma desde el punto de vista jurídico',
    html: `
<h3>5.1 Qué hace la plataforma</h3>
${tabla(['Área', 'Funcionamiento', 'Relevancia jurídica'], [
  ['Cuentas y acceso', 'Registro con correo y contraseña; un rol por cuenta; recuperación y cambio de contraseña con código por correo; aceptación de términos con versión y fecha.', 'RGPD; contratación electrónica; edad; condiciones generales.'],
  ['Perfiles y descubrimiento', 'Fichas con foto, descripción, ubicación y paquetes; <strong>visibles sin sesión por defecto</strong>, con interruptor para ocultarlas; búsqueda, favoritos y búsquedas guardadas; se registran las búsquedas.', 'Privacidad por defecto; perfilado; datos públicos.'],
  ['Chat y ofertas', 'Conversaciones entre usuarios con ajuste de privacidad; ofertas dentro del chat.', 'Secreto de las comunicaciones; moderación.'],
  ['Colaboración', 'Solicitud con brief y presupuesto de referencia → contraofertas → aceptación (<strong>condiciones fijadas</strong>; solicitud caduca a los 7 días) → entregables, versiones, revisión y aprobación → cancelación de común acuerdo o terminación por incumplimiento → valoración.', 'Papel de intermediaria; prueba de la aceptación; licencias de contenido.'],
  ['Publicaciones y archivos', 'Calendario y estados; el partner ve una publicación <strong>desde su primer envío a revisión</strong>; archivos de colaboración en almacenamiento privado; imágenes y biblioteca en almacenamiento público.', 'Propiedad intelectual; imagen y voz; menores en contenidos.'],
  ['Reportes y administración', 'Reportes <strong>solo dentro de una colaboración</strong>; la terminación por incumplimiento abre un reporte; panel interno con revisión, bloqueo, anonimización o borrado y registro de acciones.', 'DSA; moderación; derechos de los usuarios.'],
  ['Cuenta y derechos', '«Descargar mis datos» (23 secciones, sin tokens ni identificadores de pago); eliminación de cuenta inmediata sin historial o por solicitud con historial.', 'Derechos RGPD; conservación.'],
  ['Calendario y avisos', 'Enlace secreto para suscribir fechas de entrega a un calendario externo; avisos en la app y resumen por correo con baja; recordatorios horarios.', 'Datos personales; comunicaciones.'],
], 'ancha')}
<h3>5.2 Datos tratados</h3>
<p>Cuenta (nombre, correo, rol), perfil público, ofertas y condiciones comerciales, mensajes, archivos, publicaciones, valoraciones, búsquedas y preferencias, reportes, registros técnicos (incluida IP). <strong>No se solicitan categorías especiales de datos</strong>, aunque los textos libres y los archivos podrían contenerlas; no se guardan datos de tarjeta.</p>
<h3>5.3 Proveedores</h3>
${tabla(['Proveedor', 'Para qué', 'Estado'], [
  ['Supabase', 'Base de datos, autenticación y almacenamiento (proyecto actual en la UE).', 'En uso. Plan gratuito; DPA <strong>por archivar</strong>.'],
  ['Netlify', 'Alojamiento de la página de presentación.', 'En uso. Alojamiento de la app <strong>sin decidir</strong>.'],
  ['Google (Gmail y Analytics/Tag Manager)', 'Correo del servicio (cuenta Gmail) y analítica de la landing con consentimiento.', 'En uso. <strong>A migrar</strong> el correo antes de abrir la app.'],
  ['Sentry', 'Registro de errores sin datos personales.', 'Opcional; <strong>inactivo</strong> sin DSN.'],
  ['Stripe, OpenRouter y acceso con Google', 'Pagos; IA; inicio de sesión.', '<strong>Apagados</strong>. No se tratan datos.'],
], 'ancha')}
`,
  },

  // ───────────────────────────────────────────────── 6
  {
    id: 's6', nivel: 1, titulo: 'Resumen de las decisiones jurídicas adoptadas (Fase 4)',
    html: `
<p>Registro completo en <em>04_FASE4_DECISIONES.md</em>. Resumen:</p>
${tabla(['ID', 'Decisión', 'Naturaleza', 'Estado'], [
  ['D01', 'Ambos fundadores como titulares y corresponsables.', 'OLC + decisión', 'Cerrada'],
  ['D02', 'Buzón único con responsable de respuesta y suplente.', 'OLC/REC', 'Cerrada'],
  ['D03', 'SL antes del primer cobro; apertura por lista de espera y cohortes; sin fecha.', 'DEC/REC', 'Cerrada con disparador'],
  ['D04a/b', 'Desbloqueo por ámbitos y mediación; vesting y salida pactada.', 'REC · ASE', 'Principios cerrados'],
  ['D05', 'Copropiedad 50/50 de la PI y compromiso de aportación a la SL.', 'OLC (cesión escrita) + decisión', 'Forma cerrada'],
  ['D06', 'Dominio por cuenta de ambos; dos administradores; marca a nombre de ambos.', 'REC', 'Cerrada'],
  ['D07', 'Correo con dominio propio antes de abrir la app.', 'REC', 'Cerrada'],
  ['D08', 'Control de partner: declaración, datos mínimos y revisión manual; acceso gradual.', 'IJR/REC', 'Cerrada'],
  ['D09', 'Solo mayores de 18 mediante casilla de declaración.', 'IJR/REC', 'Cerrada'],
  ['D10', 'Aviso neutro a creadores sobre obligaciones fiscales; sin recoger estado de alta.', 'REC · ASE', 'Cerrada'],
  ['D11', 'El equipo accede a mensajes solo por reporte o requerimiento, con registro.', 'IJR · ASE', 'Cerrada como regla; <strong>sin soporte técnico</strong>'],
  ['D12', 'Plazos de conservación cortos por defecto (cifras propuestas, sin validar).', 'OLC (principio) + REC', 'Enfoque cerrado'],
  ['D13', 'Mover tutorial, avisos y borradores a la base de datos; solo la sesión en el dispositivo.', 'IJR', 'Cerrada; <strong>no implantada</strong>'],
  ['D14', 'Canal DSA: formulario público más buzón; plazos objetivo de 2 y 7 días hábiles.', 'OLC + REC', 'Cerrada; <strong>no implantada</strong>'],
  ['D15', 'Producción separada y copias manuales verificadas; plan de pago cuando haya ingresos.', 'IJR/REC', 'Cerrada; <strong>no implantada</strong>'],
  ['D16', 'Puerta de cobro con lista completa de condiciones.', 'REC', 'Cerrada'],
  ['D17', 'CIBERAN es intermediaria; no es parte del contrato de campaña.', 'OLC/IJR', 'Cerrada'],
  ['D18', 'El creador conserva sus derechos; el partner recibe licencia no exclusiva limitada; usos adicionales con autorización expresa.', 'OLC + IJR', 'Cerrada'],
  ['D19', 'Ley española; negociación previa de buena fe (<em>no</em> «voluntaria») y acreditable; tribunales competentes; derechos de consumidores intactos.', 'OLC', 'Cerrada'],
  ['D22', 'Alcance territorial de usuarios (provisional: España).', 'DEC', '<strong>Pendiente</strong>'],
  ['D23', 'Privacidad por defecto de la ficha pública (hoy «visible» por defecto).', 'IJR · IMP · DEC', '<strong>Pendiente (nueva)</strong>'],
], 'ancha idcol')}
<p class="nota">Siguen abiertas: D04c (ámbitos y confidencialidad entre fundadores), D20 (proveedores de lista de espera y correo), D21 (tamaño de cohortes) y las comprobaciones V01 a V09.</p>
`,
  },

  // ───────────────────────────────────────────────── 7
  {
    id: 's7', nivel: 1, titulo: 'Resumen de los nueve documentos preparados (Fase 5)',
    html: `
${caja('Todos son BORRADORES DE TRABAJO NO PUBLICABLES', '<p>Requieren revisión profesional, contienen huecos «POR COMPLETAR» y no afirman medidas técnicas que todavía no existen. Se entregan íntegros y por separado (ver Anexo C).</p>', 'aviso')}
${tabla(['N.º', 'Documento', 'Qué contiene', 'Versión', 'Qué le falta'], [
  ['05', 'Aviso legal', 'Identificación de los dos titulares, naturaleza del servicio, propiedad intelectual, responsabilidad y contacto.', '0.1', 'Datos de ambos fundadores; buzones con dominio propio.'],
  ['06', 'Política de privacidad', 'Dos capas; corresponsabilidad; datos; bases; destinatarios; derechos; conservación; menores.', '0.1', 'Datos de los fundadores; DPAs; decisión sobre ficha pública (D23); no publicar medidas no implantadas.'],
  ['07', 'Cookies y almacenamiento local', 'Landing (analítica con consentimiento) y app (solo sesión).', '0.1', 'Comprobación de cookies reales; implantar D13 antes de publicar el bloque de la app.'],
  ['08', 'Términos de uso de la plataforma', 'Reglas comunes, creadores y partners; intermediación; proceso de colaboración; moderación; controversias.', '0.1', 'Revisión de la cláusula de responsabilidad; declaraciones técnicas de edad y de partner.'],
  ['11', 'Condiciones de colaboración creador–partner', 'Licencia y cesión, exclusividades, imagen y voz, IA, publicidad, incumplimientos, negociación previa y anexos de fichas y requisitos técnicos.', '0.3', '15 cuestiones para abogado; campos obligatorios y registro de aceptación (futuros).'],
  ['15', 'Moderación, reportes y contacto', 'Normas, reportes, notificaciones de contenido ilícito, plazos objetivo, declaración de motivos y recurso.', '0.1', 'Formulario público y buzones; régimen sancionador del DSA.'],
  ['16', 'Política de conservación', 'Tabla de 24 categorías con plazos <strong>propuestos</strong>.', '0.1', 'Validación de todos los plazos; borrado programado (inexistente).'],
  ['17', 'Registro de actividades de tratamiento', '16 tratamientos con fines, datos, destinatarios, bases y medidas; estado real de seguridad.', '0.1', 'Datos de corresponsables; DPAs; actualización al abrir.'],
  ['18', 'Protocolos de brechas y de derechos', 'Plazos del RGPD, roles, pasos, registros y plantillas.', '0.1', 'Asignar coordinador de incidentes; registros técnicos.'],
], 'ancha')}
`,
  },

  // ───────────────────────────────────────────────── 8
  {
    id: 's8', nivel: 1, titulo: 'Resultado de la auditoría cruzada',
    html: `
<p>Se revisaron los documentos como lo haría un abogado externo y se contrastaron con el código y la base de datos (lectura, sin modificar nada). <strong>Se encontraron 20 hallazgos; 8 ya están corregidos o marcados en los textos y el resto son pendientes de implantación, de configuración o de decisión.</strong> Registro completo en <em>21_AUDITORIA_CRUZADA_FINAL.md</em>.</p>
<h3>8.1 Hallazgos principales</h3>
${tabla(['ID', 'Hallazgo', 'Tipo', 'Estado'], [
  ['F01', '<strong>Ficha pública por defecto.</strong> El borrador decía que no era pública por defecto; en la base de datos <em>sí lo es</em> (visible sin sesión).', 'IJR (privacidad por defecto) · DEC · IMP', 'Texto corregido; <strong>decisión D23 abierta</strong>'],
  ['F02', '<strong>Acceso del equipo a mensajes «con registro».</strong> No existe función de lectura en el panel ni registro de ese tipo.', 'IMP · IJR', 'Marcado «no publicar»'],
  ['F03', '<strong>Declaración de mayoría de edad</strong> y <strong>declaración profesional del partner</strong>: no existen en el código.', 'IMP', 'Pendiente (Fase 6)'],
  ['F04', '<strong>Reportes</strong>: solo existen dentro de una colaboración; <strong>no hay canal público</strong> para notificar contenido ilícito (DSA arts. 11, 12 y 16).', 'OLC + IMP', 'Texto corregido; canal pendiente'],
  ['F05', '<strong>Conservación</strong>: no hay borrado programado; la única tarea programada son los recordatorios.', 'OLC (principio) + IMP', 'Pendiente'],
  ['F06', '<strong>IP</strong>: el servicio de autenticación guarda IP y navegador; el borrador decía lo contrario.', 'OLC (transparencia)', 'Corregido'],
  ['F10', '<strong>Plantillas antiguas</strong> de privacidad y términos dentro de la app: contradicen los borradores.', 'IMP', 'Sustituir al publicar'],
  ['F11', '<strong>Landing</strong>: nombra a un único responsable; los borradores, a los dos.', 'OLC (RGPD 13 y 26)', 'Pendiente de corregir'],
  ['F12', '<strong>Confirmación y prueba de la aceptación</strong> (LSSI 27 y 28): no existe; solo versión y fecha de los términos.', 'OLC condicional + IMP', 'Requisito futuro'],
  ['F13', '<strong>Cabeceras de seguridad</strong>: la landing las tiene; la app, no configuradas en el repositorio.', 'REC/IMP', 'Pendiente al desplegar'],
  ['F14', '<strong>Asesor de seguridad de Supabase</strong>: contraseñas filtradas desactivadas; funciones y tablas señaladas por diseño.', 'REC/IMP', 'Informar'],
  ['F15', '<strong>Entorno único</strong> para desarrollo, pruebas y producción, sin copias descargables.', 'IJR (RGPD 32) + DEC', 'D15 cerrada; sin ejecutar'],
  ['F17', '<strong>Administración con contraseña compartida</strong> y sin miembros dados de alta.', 'IJR + IMP', 'Pendiente'],
  ['F18', '<strong>Almacenamiento local</strong>: 4 claves en el dispositivo; D13 pide moverlas.', 'IJR + IMP', 'Pendiente'],
  ['F20', '<strong>Datos del partner</strong>: sin campos de NIF/CIF, tipo de entidad ni declaración.', 'IMP', 'Pendiente'],
], 'ancha idcol')}
<h3>8.2 Correcciones realizadas en los documentos</h3>
<p>Corregidos o marcados «no publicar» los borradores <strong>06, 08, 11, 15, 16 y 17</strong> (ficha pública, caducidad de solicitudes, reportes, IP de autenticación, tarea programada y registro de accesos), y añadida una <strong>nota de vigencia</strong> a los documentos históricos 00, 01 y 03. Detalle en 21 §4.</p>
<h3>8.3 Qué se comprobó que es coherente</h3>
<p><strong>Ambos fundadores como corresponsables</strong> (05, 06, 17, 18); <strong>acceso solo a mayores de 18</strong> y menores en contenidos (06, 08, 11, 15); <strong>CIBERAN como intermediaria</strong> con las reglas de proceso separadas del contrato de campaña (08, 11); <strong>negociación previa y acreditación</strong> (08, 11); plazos de conservación coherentes entre 06 y 16.</p>
`,
  },

  // ───────────────────────────────────────────────── 9
  {
    id: 's9', nivel: 1, salto: true, titulo: 'Estado de implementación técnica de las medidas de cumplimiento',
    html: `
<p>Contraste de las medidas descritas en los borradores con el código y la base de datos. <strong>Ninguna medida marcada «No implementada» debe presentarse al público como existente.</strong></p>
${tabla(['Medida', 'Estado', 'Qué se comprobó'], [
  ['Control de acceso por fila (RLS) en todas las tablas', EST.IV, '41 tablas con RLS; 3 sin políticas por diseño (deniegan todo); avisos oficiales revisados.'],
  ['Publicaciones visibles al partner desde el primer envío a revisión', EST.IV, 'Migraciones aplicadas; E2E del partner en verde.'],
  ['Condiciones fijadas tras aceptar; caducidad 7 días; cronología ordenada', EST.IV, 'Disparadores y tablas comprobados.'],
  ['Terminación por incumplimiento abre un reporte', EST.IV, 'La función referencia la tabla de reportes.'],
  ['Almacenamiento: archivos de colaboración privados; imágenes públicas', EST.IV, 'Buckets y políticas comprobados (límites de 10 MB y 8 MB).'],
  ['Aceptación de términos con versión y fecha en servidor', EST.IP, 'Existe; <strong>sin texto/huella ni casilla explícita ni confirmación</strong>.'],
  ['Ficha pública configurable', EST.IP, 'Existe el interruptor; <strong>por defecto visible</strong>.'],
  ['Landing: consentimiento de cookies y analítica', EST.IP, 'Estado inicial sin cookies ni terceros comprobado; falta probar aceptar, rechazar y retirar.'],
  ['Limitación de uso (rate limit)', EST.IP, 'Existe en memoria del servidor; comportamiento en despliegue no comprobable.'],
  ['Reportes entre usuarios y panel de revisión', EST.EC, 'Código y tabla (0 filas); pruebas unitarias de revisión.'],
  ['Registro de acciones del equipo', EST.EC, 'Tabla y código (0 filas); <strong>no cubre lecturas de contenido</strong>.'],
  ['«Descargar mis datos»', EST.EC, '23 secciones; sin tokens ni identificadores de pago.'],
  ['Eliminación de cuenta y anonimización por el equipo', EST.EC, 'Endpoints, reglas y pruebas unitarias.'],
  ['Calendario por enlace secreto; privacidad del chat', EST.EC, 'Tablas, funciones y lógica de interfaz.'],
  ['Webhook de Stripe con verificación de firma; Sentry apagado sin DSN', EST.EC, 'Código presente; servicios no activos.'],
  ['Declaración de mayoría de edad', EST.NI, 'Ausente del código.'],
  ['Declaración y datos profesionales del partner; cola de revisión', EST.NI, 'Sin campos NIF/CIF ni declaración.'],
  ['Canal público DSA; notificaciones de terceros', EST.NI, 'No existe; los reportes exigen colaboración.'],
  ['Acceso del equipo a mensajes por reporte, con registro', EST.NI, 'Sin función de lectura en el panel; sin registro de ese acceso.'],
  ['Almacenamiento local conforme a D13', EST.NI, '4 claves en el dispositivo.'],
  ['Borrado programado y plazos de conservación', EST.NI, 'Solo la tarea de recordatorios.'],
  ['Registro de solicitudes de derechos; protocolo de brechas', EST.NI, 'Solo documentos.'],
  ['Producción separada y copias; cuentas de administración personales', EST.NI, 'Un proyecto, plan gratuito; contraseña compartida.'],
  ['Confirmación de aceptación, copia descargable y canal de negociación previa', EST.NI, 'No existen (requisitos del Anexo B del documento 11).'],
  ['Campos obligatorios de licencia en el flujo', EST.NI, 'Solo texto libre para derechos de uso y exclusividad.'],
  ['Protección de contraseñas filtradas', EST.PC, 'Desactivada (requiere plan de pago).'],
  ['Cabeceras de seguridad de la app; correo con dominio propio', EST.PC, 'Sin configuración / hoy Gmail según la documentación.'],
  ['Ajustes de Supabase Auth; interruptores reales de pagos, IA y Google', EST.NC, 'Sin acceso al panel; la app no está desplegada.'],
], 'ancha')}
`,
  },

  // ───────────────────────────────────────────────── 10 (horizontal)
  {
    id: 's10', nivel: 1, apaisada: true, titulo: 'Cuestiones que debe revisar el abogado, por prioridad',
    html: `
<p><strong>Prioridad:</strong> P1 antes de constituir la sociedad o de captar usuarios · P2 antes de abrir la aplicación · P3 antes de cobrar · P4 funciones futuras. <strong>Bloqueo:</strong> qué hito detiene.</p>
${tabla(['Prio.', 'Cuestión y qué necesitamos saber', 'Decisión actual y documentación', 'Qué debe confirmar o recomendar el abogado', 'Bloquea'], [
  [P[1], '<strong>L1 · Constitución de la SL y reparto 50/50.</strong> Estatutos, administración, mayorías, desbloqueo, vesting, salida, confidencialidad y no competencia.', 'D03, D04a y D04b (principios). Doc. 04 §D04.', 'Redactar estatutos y pacto de socios; viabilidad del desbloqueo; régimen del administrador.', BL.c],
  [P[1], '<strong>L2 · Acuerdo previo de fundadores y cesión de propiedad intelectual.</strong> Código, diseño, textos y documentación, incluido el desarrollado con asistencia de IA y bajo cuatro identidades de git.', 'D05 (copropiedad 50/50 y aportación a la SL). Doc. 04 §D05; 03 §2.5.', 'Cesión escrita con derechos, modalidades, tiempo y territorio (TRLPI arts. 43 y 45); tratamiento del código con IA; aportación posterior a la SL.', BL.a],
  [P[1], '<strong>L3 · Dominio y marca.</strong> Titularidad del dominio y registro de la marca CIBERAN.', 'D06a/b. El dominio .com está a nombre de uno de los fundadores; marca sin registrar.', 'Acta de tenencia; búsqueda de anterioridades; clases; solicitud (OEPM o EUIPO); cesión a la SL.', BL.a],
  [P[1], '<strong>L4 · Corresponsabilidad RGPD.</strong> Acuerdo del art. 26 y aspectos esenciales que se ponen a disposición.', 'D01 y D02. Docs. 05, 06 y 17.', 'Redactar el acuerdo; confirmar la lectura de la corresponsabilidad; responsabilidad personal de los dos.', BL.a],
  [P[1], '<strong>L5 · Responsabilidad personal durante la beta sin SL.</strong> Identidad y domicilio públicos de dos personas físicas.', 'D03 (apertura por oleadas). Doc. 03 §2.1 y R85.', 'Si es admisible abrir una primera cohorte antes de la SL; si se puede usar un domicilio distinto; seguros.', BL.a],
  [P[2], '<strong>L6 · Revisión de los nueve borradores.</strong>', 'Docs. 05, 06, 07, 08, 11, 15, 16, 17, 18.', 'Orden sugerido: 08, 11, 15 y 06; luego el resto. Marcar lo que no sea publicable tal cual.', BL.a],
  [P[2], '<strong>L7 · Papel de intermediaria y responsabilidad de CIBERAN.</strong> «No es parte», obligaciones propias y límites.', 'D17. Docs. 08 §2 y §11; 11 §1.', 'Validar la cláusula de responsabilidad frente a consumidores y la ausencia de lenguaje de mandato.', BL.a],
  [P[2], '<strong>L8 · Condiciones de colaboración.</strong> Licencia no exclusiva, cesión en exclusiva, remuneración (TRLPI art. 46), derecho de revocación (art. 48 bis), exclusividad comercial, autónomo dependiente, silencio como aprobación, incumplimientos y trabajo realizado.', 'D18. Doc. 11 §5, §7, §10 y Anexos A y A2.', 'Corregir y completar; valorar la exclusividad comercial frente a TRLPI 43.4, competencia y dependencia económica (Ley 20/2007).', BL.a],
  [P[2], '<strong>L9 · Imagen, voz, menores, publicidad e IA.</strong> Consentimientos de terceros, menores que aparecen en contenidos de adultos, identificación de publicidad y obligaciones de IA (AI Act art. 50.4).', 'Doc. 11 §6, §8 y §9; Anexo C.', 'Madurez del menor y forma de autorización (LO 1/1982 art. 3); normas laborales de menores en publicidad; cuándo un creador es «responsable del despliegue».', BL.a],
  [P[2], '<strong>L10 · Aceptación electrónica y prueba.</strong> Qué debe registrarse para acreditar el acuerdo y la cesión por escrito; confirmación del art. 28 LSSI.', 'Doc. 11 §2 y Anexo B (requisitos futuros).', 'Eficacia probatoria sin firma cualificada; sello de tiempo; quién es «oferente»; uso de la exclusión por acuerdo.', BL.a],
  [P[2], '<strong>L11 · DSA y moderación.</strong> Canal público, declaración de motivos, régimen sancionador en España y acceso del equipo a mensajes.', 'D11 y D14. Doc. 15; doc. 08 §10.', 'Confirmar el alcance como micro/pequeña empresa; validar plazos y el protocolo de acceso a mensajes (secreto de las comunicaciones).', BL.a],
  [P[2], '<strong>L12 · LO 1/2025.</strong> Negociación previa y acreditación.', 'D19. Doc. 11 §12.', 'Adaptar el procedimiento; valor probatorio del registro de la plataforma.', BL.a],
  [P[2], '<strong>L13 · RGPD y LOPDGDD.</strong> Bases legales, perfilado por búsquedas, transferencias, DPAs, plazos de conservación, registro de actividades, umbral de evaluación de impacto y <strong>privacidad por defecto de la ficha pública (D23)</strong>.', 'Docs. 06, 16, 17 y 18.', 'Validar ponderaciones de interés legítimo y plazos; decidir el valor por defecto de la ficha.', BL.a],
  [P[2], '<strong>L14 · Consumidores y condición de cada usuario.</strong> Creador aficionado como posible consumidor frente a CIBERAN; partners solo profesionales (control L0, L1 y L3).', 'D08 y D10. Docs. 08 y 11 §1.', 'Calificación jurídica; cláusulas abusivas; alcance del control de partner.', BL.a],
  [P[2], '<strong>L15 · Edad.</strong> Solo mayores de 18 por declaración.', 'D09. Docs. 06 y 08.', 'Suficiencia de la casilla; riesgo de menores de 16 a 17 años como creadores.', BL.a],
  [P[2], '<strong>L16 · Cookies y almacenamiento local.</strong>', 'D13. Doc. 07.', 'Exención de las claves actuales; texto de la guía de la AEPD.', BL.a],
  [P[3], '<strong>L17 · Pagos con Stripe Connect y comisión del 10 %.</strong> Calificación como servicio de pago y papel de agente.', 'D16. Doc. 03 §7; EBA Q&amp;A 2020_5354 [B].', 'Opinión escrita; términos de Stripe para plataformas; estado de la normativa de pagos.', BL.k],
  [P[3], '<strong>L18 · Suscripción PRO y consumo.</strong> Información precontractual, desistimiento, renovación y baja.', 'D16. TRLGDCU arts. 97 a 108 [A].', 'Diseñar el flujo y los textos; qué usuarios pueden ser consumidores.', BL.k],
  [P[3], '<strong>L19 · DAC7 (con el gestor).</strong> Operador de plataforma.', 'D16. Doc. 01 §7.4 [C/D].', 'Aplicabilidad y calendario; datos a recoger.', BL.k],
  [P[4], '<strong>L20 · IA y redes sociales futuras.</strong> Proveedor con acuerdo de encargo y sin entrenamiento; integración con redes.', 'Fase D. Docs. 03 y 11 §9.', 'Revisión antes de activar.', BL.n],
], 'ancha apaisada densa')}
`,
  },

  // ───────────────────────────────────────────────── 11 (horizontal)
  {
    id: 's11', nivel: 1, apaisada: true, titulo: 'Cuestiones que debe revisar el asesor fiscal o gestor, por prioridad',
    html: `
<p>Todas las cifras fiscales y de Seguridad Social que aparecen en el expediente proceden de <strong>fuentes secundarias [C] o de conocimiento no contrastado [D]</strong> y <strong>deben validarse</strong>.</p>
${tabla(['Prio.', 'Cuestión y qué necesitamos saber', 'Decisión actual y documentación', 'Qué debe confirmar o recomendar el gestor', 'Bloquea'], [
  [P[1], '<strong>G1 · SL o autónomos para dos socios.</strong> Alternativas: un autónomo y luego el otro; ambos autónomos (comunidad de bienes o sociedad civil); SL al 50 %.', 'D03: SL obligatoria antes del primer cobro; sin fecha. Doc. 03 §4 (comparación).', 'Recomendar la vía más adecuada y su calendario según presupuesto; riesgos de recalificación de una comunidad de bienes.', BL.c],
  [P[1], '<strong>G2 · Constitución de la SL.</strong> Capital, aportaciones, costes, trámites y obligaciones contables.', 'Capital mínimo de 1 € tras la Ley 18/2022 [C]; costes sin verificar.', 'Costes reales; reserva legal y alcance de la responsabilidad solidaria con capital inferior a 3.000 € (LSC); encaje en la Ley 28/2022 de empresas emergentes.', BL.c],
  [P[1], '<strong>G3 · Seguridad Social de los dos fundadores.</strong> Encuadramiento como socios o administradores; compatibilidad con otras actividades.', 'Ninguno de los dos está dado de alta. Situación laboral de cada uno: <strong>por aportar</strong>.', 'Régimen aplicable, tarifas y bonificaciones; cuándo nace la obligación de alta.', BL.c],
  [P[1], '<strong>G4 · Retribución de administradores y socios.</strong>', 'Sin decisión.', 'Régimen de retribución y su reflejo en estatutos; deducibilidad.', BL.c],
  [P[1], '<strong>G5 · Aportación del software, marca y dominio a la SL.</strong>', 'D05: aportación o cesión a la SL.', 'Aportación no dineraria o cesión onerosa; valoración; tributación (IRPF, IS, IVA).', BL.c],
  [P[2], '<strong>G6 · Costes y calendario hasta abrir.</strong> Qué parte del gasto es imprescindible antes de la primera cohorte.', 'D03: fondos limitados para asesores.', 'Priorizar el gasto entre constitución, abogado y gestoría.', BL.a],
  [P[2], '<strong>G7 · Creadores aficionados.</strong> Habitualidad, alta en el censo y en Seguridad Social, ingresos en especie.', 'D10: aviso neutro; sin recoger el estado de alta. Doc. 03 §15 [C].', 'Criterios por circunstancia; texto del aviso; qué pasa con quien cobra sin alta.', BL.a],
  [P[3], '<strong>G8 · Qué hacer antes de recibir el primer euro.</strong>', 'D16. Doc. 04 §D16.', 'Altas censales, series de facturas, software de facturación, calendario real de factura electrónica y Verifactu.', BL.k],
  [P[3], '<strong>G9 · IVA e Impuesto sobre Sociedades de la actividad.</strong>', 'Sin modelo fiscal definido.', 'Tipo reducido de nueva creación [D]; gastos deducibles (alojamiento, proveedores, asesores).', BL.k],
  [P[3], '<strong>G10 · Facturación de la comisión del 10 % y de los servicios de CIBERAN.</strong> A quién se factura y con qué IVA.', 'Sin definir. Hoy no hay facturación.', 'Quién factura qué; tratamiento con Stripe Connect; viabilidad fiscal y de márgenes de la comisión.', BL.k],
  [P[3], '<strong>G11 · Colaboraciones entre marcas y creadores.</strong> Facturas del creador, IVA y retenciones.', 'CIBERAN no interviene en el pago hoy. Doc. 11 §4.', 'Retención de IRPF aplicable; qué debe emitir un creador; cómo evitar que la plataforma induzca a error.', BL.k],
  [P[3], '<strong>G12 · DAC7.</strong> Posible condición de operador de plataforma.', 'D16. Fuentes secundarias.', 'Si aplica sin pagos por la plataforma; registro y calendario de información.', BL.k],
  [P[3], '<strong>G13 · Ingresos por suscripciones PRO.</strong>', 'Precio no definitivo; hipótesis.', 'IVA, facturación recurrente y, si hay usuarios de la UE, régimen aplicable.', BL.k],
  [P[3], '<strong>G14 · Factura electrónica y Verifactu.</strong>', 'Fuentes secundarias contradictorias en fechas.', 'Calendario vigente y software conforme.', BL.k],
], 'ancha apaisada densa')}
`,
  },

  // ───────────────────────────────────────────────── 12
  {
    id: 's12', nivel: 1, titulo: 'Documentación que debemos aportar o completar',
    html: `
${tabla(['Elemento', 'Qué falta', 'Quién', 'Para'], [
  ['Datos de los dos fundadores', 'Nombre completo, NIF y domicilio (T01); situación laboral o de autónomo de cada uno.', 'Fundadores', 'Aviso legal, privacidad y constitución'],
  ['Presupuesto y financiación', 'Importe disponible para asesores y capital inicial (sin datos económicos en este expediente).', 'Fundadores', 'Decidir calendario'],
  ['Acuerdo de fundadores', 'Contenido (D04c) y firma; cesión de PI; acta de tenencia del dominio.', 'Fundadores y abogado', 'Antes de la primera cohorte'],
  ['Dominio y marca', 'Titular del <em>.es</em> y del registrador; resultado de la búsqueda de anterioridades.', 'Fundadores', 'Marca y dominio'],
  ['Contratos de encargo', 'Acuerdos de tratamiento de datos de Supabase, Netlify, Google y del proveedor de correo; proveedor de la lista de espera (D20).', 'Fundadores', 'Privacidad y registro de actividades'],
  ['Comprobaciones técnicas', 'Despliegues de Netlify (V01); registro abierto en Supabase Auth (V02); script de Netlify (V05); flujo de cookies de la landing (V06); Sentry (V09).', 'Fundadores', 'Confirmar el estado real'],
  ['Inventario de cuentas', 'Quién administra GitHub, Netlify, Supabase, registrador y correo (V08).', 'Fundadores', 'Continuidad y propiedad'],
  ['Decisiones abiertas', 'D22 (territorio), D23 (ficha pública), D04c, D20, D21.', 'Fundadores', 'Cerrar borradores'],
  ['Documentos que debe redactar el abogado', 'Acuerdo del art. 26, acuerdo de fundadores, estatutos, cesión de PI y contratos de encargo.', 'Abogado', 'Constitución y apertura'],
  ['Datos que NO se han inventado', 'Ingresos, costes, capital, precios definitivos, NIF y domicilios: <strong>no constan</strong> en este expediente.', '—', '—'],
], 'ancha')}
`,
  },

  // ───────────────────────────────────────────────── 13
  {
    id: 's13', nivel: 1, titulo: 'Hoja de ruta recomendada',
    html: `
<p>Propuesta de orden, no un compromiso: la <strong>secuencia exacta depende del asesoramiento</strong> y de los fondos disponibles.</p>
<h3>Paso 0 · Ahora, sin gasto</h3>
${ul(['Aportar los datos de los fundadores y comprobar V01 a V09.', 'Inventariar cuentas y dominios; decidir D22, D23, D04c, D20 y D21.', 'Concertar la primera reunión con el abogado y el gestor con este expediente.'])}
<h3>Paso 1 · Antes de constituir la SL</h3>
${ul(['<strong>Gestor:</strong> G1 a G5 (vía societaria, Seguridad Social, retribución y aportaciones).', '<strong>Abogado:</strong> L1 a L3 (estatutos, acuerdo de fundadores, cesión de PI, dominio y marca).', 'Constituir la sociedad y aportar los activos; trasladar cuentas y contratos.'])}
<h3>Paso 2 · Antes de abrir la aplicación (primera cohorte)</h3>
${tabla(['Bloque', 'Qué debe estar hecho'], [
  ['Documentos', 'Revisión profesional de los nueve borradores y publicación solo de lo que se ajuste a lo implantado; sustituir las plantillas antiguas de la app.'],
  ['Técnico', 'Declaración de mayoría de edad; datos y declaración del partner y cola de revisión; canal público DSA; registro de aceptación, confirmación y copia descargable; almacenamiento local en base de datos (D13); decisión sobre la ficha pública (D23); registro de derechos y de brechas; borrado programado; cabeceras de seguridad.'],
  ['Entorno', 'Proyecto de producción separado; copias manuales verificadas; cuentas de administración personales; correo con dominio propio; DPAs archivados.'],
  ['Operación', 'Buzones de privacidad, contenido ilícito y soporte; responsables designados; lista de espera y tamaño de la primera cohorte.'],
], 'ancha idcol')}
<h3>Paso 3 · Antes de cobrar</h3>
<p>Cumplir <strong>todas</strong> las condiciones de la decisión D16 (sección 4): SL y Stripe a su nombre; opinión sobre Stripe Connect; modelo fiscal y de facturación; DAC7; textos de pagos y suscripciones; flujo de consumo; factura electrónica; identificación fiscal de creadores.</p>
<h3>Paso 4 · Después</h3>
<p>IA de predicción, integración de redes sociales, cuentas de equipo para marcas y usuarios de otros países: se evaluarán antes de activarse.</p>
`,
  },

  // ───────────────────────────────────────────────── Anexo A
  {
    id: 'anexoA', nivel: 1, apaisada: true, anexo: 'A', titulo: 'Riesgos abiertos más relevantes y referencias',
    html: `
<p>Extracto del mapa de riesgos (<em>03_FASE3_MAPA_RIESGOS_CUMPLIMIENTO.md</em>, v0.8) con los riesgos que más importan. Los riesgos «mitigados por decisión» <strong>no desaparecen hasta ejecutar las tareas</strong>.</p>
${tabla(['Riesgo', 'Descripción', 'Gravedad', 'Situación', 'Dónde se desarrolla'], [
  ['R02, R03', 'Reparto 50/50 sin acuerdo escrito; cadena de titularidad del código incompleta (dos autores, uso de IA).', 'Alta', 'Abierto', '03 §2.5 · 04 D04, D05'],
  ['R06, R85', 'Estructura y alta; exposición personal de los dos fundadores durante la beta sin SL.', 'Alta / Media', 'Abierto (ASE)', '03 §4, §17 · 04 D03'],
  ['R07, F11', 'Corresponsabilidad: la landing nombra a un único responsable.', 'Baja (landing)', 'Pendiente', '03 §12.2 · 05, 06'],
  ['R01, R10', 'Aviso legal y privacidad de la app sin titular ni contenido definitivo.', 'Alta', 'Obligación antes de abrir', '05, 06'],
  ['R11, R15, R16', 'Sin registro de actividades vigente, protocolo de brechas ni procedimiento de derechos operativos.', 'Media', 'Borradores; sin implantar', '17, 18'],
  ['R12, R13', 'Contratos de encargo sin archivar; correo desde cuenta Gmail.', 'Media / Alta', 'Pendiente', '17 §3 · 04 D07'],
  ['R14, F15', 'Entorno único, plan gratuito sin copias descargables.', 'Alta', 'D15 cerrada; sin ejecutar', '17 §4 · 04 D15'],
  ['R17, F05', 'Plazos de conservación sin validar ni ejecución técnica.', 'Media', 'Propuesta', '16'],
  ['R20, F02', 'Acceso del equipo a mensajes sin soporte técnico ni registro.', 'Alta', 'Marcado «no publicar»', '06, 08, 15 · 04 D11'],
  ['R21, F17', 'Administración con contraseña compartida.', 'Media', 'Pendiente', '17 §4'],
  ['R22, R97', 'Menores: acceso por declaración; menores que aparecen en contenidos.', 'Media', 'Mitigado; ASE', '11 §6 · 04 D09'],
  ['R42 a R44, F04', 'DSA: sin canal público de notificación ni plantilla de motivos operativa.', 'Media', 'Obligación antes de abrir', '15 · 04 D14'],
  ['R50 a R52, R89', 'Condiciones de colaboración, cesión de derechos, imagen y voz.', 'Alta', 'Mitigado en parte; ASE', '11'],
  ['R91, R92', 'Exclusividad comercial y riesgo de dependencia económica del creador.', 'Media', 'Potencial; ASE', '11 §7'],
  ['R93, F12', 'Prueba insuficiente de la aceptación electrónica y confirmación del art. 28 LSSI.', 'Media', 'Requisito futuro', '11 Anexo B'],
  ['R81, R95', 'Creadores aficionados sin alta y calificación como consumidores.', 'Media', 'Pendiente de verificación', '03 §15 · 04 D10'],
  ['R88', 'Negociación previa mal planteada frente a la LO 1/2025.', 'Media', 'Obligación procesal verificada', '11 §12 · 04 D19'],
  ['R60 a R66, R90', 'Monetización: servicios de pago, facturación, DAC7, suscripción, lenguaje de mandato.', 'Crítica', 'Bloqueado hasta la puerta de cobro', '03 §5.6 · 04 D16'],
  ['R70 a R74, R94', 'IA: proveedor, transparencia y confusión entre obligaciones legales y contractuales.', 'Alta', 'Fase D', '11 §9'],
  ['F01 (D23)', 'Ficha pública visible por defecto (privacidad por defecto).', 'Media', 'Decisión nueva', '21 · 04 §4.2'],
], 'ancha apaisada densa')}
`,
  },

  // ───────────────────────────────────────────────── Anexo B
  {
    id: 'anexoB', nivel: 1, anexo: 'B', titulo: 'Fuentes normativas y oficiales utilizadas',
    html: `
<p>Indica <strong>qué se comprobó en texto oficial</strong> y <strong>qué necesita validación profesional</strong>. Los textos se leyeron del BOE y del Diario Oficial de la UE (DOUE); el sitio EUR-Lex no estuvo accesible para las herramientas utilizadas.</p>
${tabla(['Norma o fuente', 'Uso en el expediente', 'Nivel', 'Validación necesaria'], [
  ['Reglamento (UE) 2016/679 (RGPD)', 'Roles, derechos, brechas, registro, DPD, EIPD, menores.', '[A] arts. leídos', 'Derechos (arts. 15 a 22) y arts. 6, 13, 28 y 44 a 46 no extraídos literalmente.'],
  ['LO 3/2018 (LOPDGDD)', 'Información por capas, menores, bloqueo.', '[B]', 'Confirmar el literal.'],
  ['Ley 34/2002 (LSSI-CE)', 'Aviso legal, cookies, contratación electrónica.', '[A] arts. 23, 24, 27 y 28; [B] el resto', 'Arts. 10, 21 y 22 y sanciones.'],
  ['Reglamento (UE) 2022/2065 (DSA)', 'Hosting, plataforma, contacto, notificación, motivos, exclusión de pequeñas empresas.', '[A]', 'Régimen sancionador en España; arts. 9 y 10.'],
  ['Reglamento (UE) 2019/1150 (P2B)', 'Preaviso de cambios y motivación (estándar).', '[A]', 'No aplica hoy (relación entre empresas).'],
  ['RDL 1/2007 (consumidores) y Ley 7/1998 (condiciones generales)', 'Consumidor, desistimiento, cláusulas abusivas, incorporación.', '[A]', 'Cambios de 2026 en el art. 20 sin verificar.'],
  ['RDL 1/1996 (TRLPI)', 'Autoría, cesión, exclusiva, revocación, transformación.', '[A] arts. 14, 17, 21, 43 a 46, 48 y 48 bis', 'Pacto sobre el art. 48 bis; art. 46.'],
  ['LO 1/1982', 'Imagen, voz y menores.', '[A] arts. 2, 3, 7 y 8', 'Madurez del menor y forma documental.'],
  ['Leyes 3/1991 y 34/1988; RD 444/2024', 'Publicidad e influencers.', '[A]', 'Código de conducta de Autocontrol no leído.'],
  ['LO 1/2025', 'Negociación previa y acreditación.', '[A] arts. 2 a 12', 'Adaptación del procedimiento.'],
  ['Ley 20/2007 y Código Civil', 'Autónomo económicamente dependiente; incumplimientos.', '[A] arts. 11, 11 bis y 12; 1100, 1101, 1124 y 1588 a 1595', 'Calificación del contrato; falsa autonomía.'],
  ['Reglamentos (UE) 2024/1689 y 2026/1744 (AI Act y ómnibus)', 'Transparencia, alfabetización y fechas.', '[A] (leídos completos los pasajes relevantes)', 'Aplicación al creador; directrices de la Comisión.'],
  ['PSD2, normativa de servicios de pago; EBA Q&amp;A 2020_5354', 'Calificación del flujo con comisión.', '[B] EBA; [D] PSD2', 'Opinión específica del abogado.'],
  ['DAC7 (Directiva 2021/514, RD 117/2024)', 'Operador de plataforma.', '[C]/[D]', 'Análisis del gestor.'],
  ['Factura electrónica y Verifactu', 'Calendario.', '[C] (contradictorio)', 'Calendario vigente.'],
  ['Cuotas de autónomos, Ley 18/2022 y Ley 28/2022', 'Estructura y costes.', '[B]/[C]', 'Cifras y requisitos vigentes.'],
  ['Guía de cookies de la AEPD; «Ómnibus digital» sobre RGPD', 'Criterio de cookies; reformas del RGPD.', '[C] / sin confirmar', 'Texto oficial y estado de aprobación.'],
], 'ancha densa')}
`,
  },

  // ───────────────────────────────────────────────── Anexo C
  {
    id: 'anexoC', nivel: 1, salto: true, anexo: 'C', titulo: 'Archivos complementarios que debe recibir el profesional',
    html: `
<p>Se entregan junto con este PDF, en la carpeta o archivo comprimido <strong>EXPEDIENTE_COMPLEMENTARIO_CIBERAN.zip</strong> (copias; los originales permanecen en <em>CIBERAN_LEGAL/</em>). <strong>Los nueve borradores son documentos de trabajo NO PUBLICABLES.</strong></p>
<p class="nota"><strong>Orden de lectura sugerido:</strong> este PDF → 00 → 04 → 21 → 03; después los borradores 08, 11, 15 y 06. Los datos personales y fiscales de los fundadores se aportan aparte.</p>

${tabla(['Archivo', 'Para qué', 'Destinatario'], [
  ['<strong>EXPEDIENTE_PROFESIONAL_CIBERAN_ABOGADO_GESTOR.pdf</strong>', 'Este expediente.', 'Ambos'],
  ['00_INDICE_Y_ESTADO.md', 'Índice y estado de cada documento.', 'Ambos'],
  ['21_AUDITORIA_CRUZADA_FINAL.md', 'Auditoría cruzada: hallazgos, correcciones y estado técnico.', 'Ambos'],
  ['04_FASE4_DECISIONES.md', 'Decisiones D01 a D23 con justificación, consecuencias y tareas.', 'Ambos'],
  ['03_FASE3_MAPA_RIESGOS_CUMPLIMIENTO.md', 'Mapa de riesgos, comparación de estructuras y matriz de cumplimiento.', 'Ambos'],
  ['05_AVISO_LEGAL.md', 'Borrador del aviso legal.', 'Abogado'],
  ['06_POLITICA_DE_PRIVACIDAD.md', 'Borrador de la política de privacidad.', 'Abogado'],
  ['07_POLITICA_DE_COOKIES.md', 'Borrador de la política de cookies y almacenamiento local.', 'Abogado'],
  ['08_TERMINOS_Y_CONDICIONES.md', 'Borrador de los términos de uso (creadores y partners).', 'Abogado'],
  ['11_CONTRATACION_COLABORACIONES.md', 'Borrador de condiciones de colaboración (v0.3).', 'Abogado'],
  ['15_MODERACION_Y_USO_ACEPTABLE.md', 'Borrador de moderación, reportes y contacto.', 'Abogado'],
  ['16_POLITICA_DE_CONSERVACION.md', 'Borrador de conservación de datos.', 'Abogado y gestor'],
  ['17_REGISTRO_DE_ACTIVIDADES.md', 'Borrador del registro de tratamiento.', 'Abogado'],
  ['18_PROTOCOLOS_BRECHAS_Y_DERECHOS.md', 'Borrador de protocolos de brechas y derechos.', 'Abogado'],
  ['00_FASE1_DESCUBRIMIENTO.md y 01_FASE2_INVESTIGACION_NORMATIVA.md', 'Contexto histórico (con nota de vigencia).', 'Opcional'],
], 'ancha densa colancha')}
`,
  },
]
