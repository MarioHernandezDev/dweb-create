// Genera EXPEDIENTE_PROFESIONAL_CIBERAN_ABOGADO_GESTOR.pdf a partir de contenido.mjs
// Uso (desde la raíz del repositorio):  node CIBERAN_LEGAL/_herramientas_pdf/generar_expediente.mjs
// Requiere Google Chrome y poppler (pdftotext). No toca la aplicación ni la base de datos.
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { META, SECCIONES } from './contenido.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const SALIDA = resolve(AQUI, '..', 'EXPEDIENTE_PROFESIONAL_CIBERAN_ABOGADO_GESTOR.pdf')
const TMP_HTML = join(AQUI, '_expediente.tmp.html')

const font = (f) => readFileSync(join(AQUI, 'fonts', f)).toString('base64')
const BRICOLAGE = font('bricolage-grotesque-latin-wght-normal.woff2')
const HANKEN = font('hanken-grotesk-latin-wght-normal.woff2')

// Numeración de secciones
let n = 0
const ENTRADAS = SECCIONES.map((s) => {
  let etiqueta = ''
  if (s.anexo) etiqueta = `Anexo ${s.anexo} · `
  else if (!s.sinNumero) etiqueta = `${++n}. `
  return { ...s, etiqueta, texto: `${etiqueta}${s.titulo}` }
})

const CSS = `
@font-face { font-family: 'Bricolage'; src: url(data:font/woff2;base64,${BRICOLAGE}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Hanken'; src: url(data:font/woff2;base64,${HANKEN}) format('woff2'); font-weight: 100 900; }
:root { --ink:#121019; --ink2:#2a2640; --txt:#1d1b27; --muted:#625e74; --rule:#d9d6e3; --soft:#f5f4f9; --volt:#c6f24e; --volt-d:#5f8212; }
* { box-sizing: border-box; }
html { font-family: 'Hanken','Noto Sans',sans-serif; color: var(--txt); font-size: 10pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; }

@page { size: A4; margin: 22mm 18mm 20mm 18mm;
  @top-left { content: 'CIBERAN · Expediente profesional'; font: 600 7.5pt 'Hanken','Noto Sans',sans-serif; color: #625e74; letter-spacing: .04em; }
  @top-right { content: 'Confidencial · documento de trabajo · no es asesoramiento jurídico ni fiscal'; font: 400 7pt 'Hanken','Noto Sans',sans-serif; color: #8a869b; }
  @bottom-left { content: 'Versión ${META.version} · ${META.fecha}'; font: 400 7.5pt 'Hanken','Noto Sans',sans-serif; color: #8a869b; }
  @bottom-right { content: counter(page) ' / ' counter(pages); font: 600 8pt 'Hanken','Noto Sans',sans-serif; color: #121019; }
}
@page apaisada { size: A4 landscape; margin: 20mm 16mm 18mm 16mm;
  @top-left { content: 'CIBERAN · Expediente profesional'; font: 600 7.5pt 'Hanken','Noto Sans',sans-serif; color: #625e74; letter-spacing: .04em; }
  @top-right { content: 'Confidencial · documento de trabajo · no es asesoramiento jurídico ni fiscal'; font: 400 7pt 'Hanken','Noto Sans',sans-serif; color: #8a869b; }
  @bottom-left { content: 'Versión ${META.version} · ${META.fecha}'; font: 400 7.5pt 'Hanken','Noto Sans',sans-serif; color: #8a869b; }
  @bottom-right { content: counter(page) ' / ' counter(pages); font: 600 8pt 'Hanken','Noto Sans',sans-serif; color: #121019; }
}
@page portada { size: A4; margin: 0; @top-left{content:none} @top-right{content:none} @bottom-left{content:none} @bottom-right{content:none} }

/* Portada */
.portada { page: portada; height: 297mm; width: 210mm; background: var(--ink); color: #fff; position: relative; overflow: hidden; break-after: page; }
.portada .aro { position: absolute; right: -60mm; top: -62mm; width: 170mm; height: 170mm; border-radius: 50%; border: 1.2mm solid rgba(198,242,78,.55); }
.portada .aro2 { position: absolute; right: -30mm; top: -32mm; width: 110mm; height: 110mm; border-radius: 50%; background: rgba(198,242,78,.12); }
.portada .marca { position: absolute; left: 22mm; top: 24mm; font: 800 22pt 'Bricolage','Noto Sans',sans-serif; letter-spacing: .12em; }
.portada .marca i { display:inline-block; width: 4.2mm; height: 4.2mm; border-radius: 50%; background: var(--volt); margin-left: 2mm; }
.portada .centro { position: absolute; left: 22mm; right: 22mm; top: 112mm; }
.portada .kicker { font: 700 9pt 'Hanken',sans-serif; letter-spacing: .22em; text-transform: uppercase; color: var(--volt); margin-bottom: 6mm; }
.portada h1 { font: 800 41pt/1.02 'Bricolage','Noto Sans',sans-serif; margin: 0 0 7mm; letter-spacing: -.01em; border: 0; padding: 0; color: #fff; }
.portada .sub { font: 400 14pt/1.35 'Hanken',sans-serif; color: #d7d4e4; max-width: 140mm; }
.portada .barra { width: 36mm; height: 1.4mm; background: var(--volt); margin: 9mm 0 0; }
.portada .pie { position: absolute; left: 22mm; right: 22mm; bottom: 22mm; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; font-size: 9pt; color: #cfcce0; border-top: .25mm solid rgba(255,255,255,.22); padding-top: 6mm; }
.portada .pie b { color: #fff; display:block; font: 700 8pt 'Hanken',sans-serif; letter-spacing: .14em; text-transform: uppercase; margin-bottom: 1.5mm; }
.portada .aviso { position: absolute; left: 22mm; right: 22mm; bottom: 62mm; font-size: 8.8pt; color: #121019; background: var(--volt); padding: 4.5mm 5.5mm; border-radius: 1.5mm; line-height: 1.4; }

/* Índice */
.indice { break-after: page; }
.indice h1 { margin-top: 0; }
.indice ol { list-style: none; margin: 0; padding: 0; }
.indice li { display: flex; align-items: baseline; gap: 2mm; padding: 1.55mm 0; border-bottom: .2mm dotted #bdb9cd; font-size: 10.5pt; }
.indice li .t { flex: 0 1 auto; }
.indice li .p { margin-left: auto; font-weight: 700; font-variant-numeric: tabular-nums; }
.indice li.anexo .t { color: var(--ink2); }
.indice .nota { margin-top: 8mm; font-size: 9pt; color: var(--muted); }

/* Títulos */
h1 { font: 800 19pt/1.15 'Bricolage','Noto Sans',sans-serif; color: var(--ink); margin: 0 0 4mm; padding-bottom: 2.2mm; border-bottom: .7mm solid var(--volt); break-after: avoid; }
h1 .num { color: var(--volt-d); margin-right: 2mm; }
h3 { font: 700 11pt/1.25 'Bricolage','Noto Sans',sans-serif; color: var(--ink2); margin: 5.5mm 0 2mm; break-after: avoid; }
p { margin: 0 0 2.8mm; orphans: 3; widows: 3; }
ul { margin: 0 0 3mm; padding-left: 5mm; } li { margin-bottom: 1.2mm; }
em { font-style: italic; } strong { font-weight: 700; }
.sec { margin-top: 0; }
.sec + .sec:not(.apaisada) { margin-top: 9mm; }
.sec.apaisada { page: apaisada; break-before: page; }
.sec.apaisada + .sec.apaisada { break-before: auto; margin-top: 8mm; }
.sec.apaisada + .sec { break-before: page; }
.nota { font-size: 9pt; color: var(--muted); }
.sec.salto { break-before: page; }
table.idcol td:first-child, table.idcol th:first-child { white-space: nowrap; width: 1%; }
.apaisada table td:first-child, .apaisada table th:first-child { white-space: nowrap; }
.prio { white-space: nowrap; }

/* Cajas */
.caja { border-left: 1.2mm solid var(--volt-d); background: var(--soft); padding: 3.2mm 4.5mm; margin: 3.5mm 0 4mm; border-radius: 0 1.5mm 1.5mm 0; break-inside: avoid; }
.caja .caja-t { font: 700 9.6pt 'Bricolage',sans-serif; color: var(--ink); margin-bottom: 1.5mm; }
.caja p, .caja ul { margin-bottom: 1.5mm; font-size: 9.4pt; } .caja li { margin-bottom: .8mm; }
.caja.aviso { border-left-color: #b4232c; background: #fbeff0; }

/* Tablas */
table { width: 100%; border-collapse: collapse; margin: 2.5mm 0 4.5mm; font-size: 8.5pt; line-height: 1.35; }
thead { display: table-header-group; }
th { background: var(--ink); color: #fff; text-align: left; font: 700 8pt 'Hanken',sans-serif; letter-spacing: .03em; padding: 2.1mm 2.6mm; }
td { padding: 2mm 2.6mm; vertical-align: top; border-bottom: .2mm solid var(--rule); word-break: break-word; overflow-wrap: anywhere; }
tbody tr:nth-child(even) td { background: #faf9fc; }
table.ancha td:first-child { overflow-wrap: normal; word-break: normal; min-width: 25mm; }
tr { break-inside: avoid; }
table.compacta { width: 100%; } table.compacta td:first-child { width: 22%; white-space: nowrap; }
table.apaisada { font-size: 8.3pt; }
table.densa td { padding: 1.15mm 2.3mm; font-size: 8pt; line-height: 1.3; } table.densa th { padding: 1.7mm 2.4mm; }
table.colancha td:first-child, table.colancha th:first-child { width: 42%; }

/* Etiquetas */
.badge { display: inline-block; font: 700 6.9pt 'Hanken',sans-serif; padding: .7mm 2mm; border-radius: 99px; white-space: nowrap; }
.b-iv { background:#dff3c9; color:#2c6208; } .b-ip { background:#fdecc4; color:#7a4f00; } .b-ec { background:#d9e8fb; color:#154a8a; }
.b-ni { background:#f9d6d8; color:#8e1b24; } .b-pc { background:#e6dcf7; color:#51309a; } .b-nc { background:#e4e2ea; color:#4c4960; }
.prio { display:inline-block; font: 800 8pt 'Bricolage',sans-serif; padding: .6mm 2.2mm; border-radius: 1mm; color:#fff; }
.p1 { background:#b4232c; } .p2 { background:#c46a00; } .p3 { background:#2f6f2f; } .p4 { background:#6b6880; }
.blk { display:inline-block; font: 700 6.9pt 'Hanken',sans-serif; padding: .7mm 2mm; border-radius: 1mm; white-space: nowrap; }
.bc { background:#121019; color:#c6f24e; } .ba { background:#c6f24e; color:#121019; } .bk { background:#b4232c; color:#fff; } .bn { background:#e4e2ea; color:#4c4960; }
`

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function html(paginas) {
  const toc = ENTRADAS.map((e, i) => {
    const p = paginas?.[e.id] ?? '·'
    return `<li class="${e.anexo ? 'anexo' : ''}"><span class="t">${esc(e.texto)}</span><span class="p">${p}</span></li>`
  }).join('')
  const cuerpo = ENTRADAS.map((e) => {
    const num = e.etiqueta ? `<span class="num">${esc(e.etiqueta.trim())}</span>` : ''
    return `<section class="sec ${e.apaisada ? 'apaisada' : ''} ${e.salto ? 'salto' : ''}" id="${e.id}"><h1>${num}${esc(e.titulo)}</h1>${e.html}</section>`
  }).join('\n')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>CIBERAN — ${META.titulo}</title><style>${CSS}</style></head><body>
<section class="portada">
  <div class="aro"></div><div class="aro2"></div>
  <div class="marca">CIBERAN<i></i></div>
  <div class="centro">
    <div class="kicker">Documento de trabajo confidencial</div>
    <h1>${META.titulo}</h1>
    <div class="sub">${META.subtitulo}. Dirigido a un abogado mercantil y digital y a un asesor fiscal o gestor.</div>
    <div class="barra"></div>
  </div>
  <div class="aviso"><strong>No es asesoramiento jurídico ni fiscal.</strong> Los nueve borradores que acompañan este expediente son documentos de trabajo <strong>NO PUBLICABLES</strong> y requieren revisión profesional. La aplicación no está desplegada y no hay cobros activos.</div>
  <div class="pie"><div><b>Versión</b>${META.version}</div><div><b>Fecha</b>${META.fecha}</div></div>
</section>
<section class="indice"><h1>Índice</h1><ol>${toc}</ol>
<p class="nota">Los números de página corresponden a la numeración del propio PDF. Los anexos están al final. Los datos personales y fiscales de los fundadores no se incluyen en este expediente.</p></section>
${cuerpo}
</body></html>`
}

async function render(paginas) {
  writeFileSync(TMP_HTML, html(paginas))
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  await page.goto('file://' + TMP_HTML)
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: SALIDA, format: 'A4', printBackground: true, preferCSSPageSize: true, outline: true, tagged: true })
  await browser.close()
}

function numPaginas() {
  const info = execFileSync('pdfinfo', [SALIDA]).toString()
  return Number(/Pages:\s+(\d+)/.exec(info)[1])
}
const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase()
function localizar() {
  const total = numPaginas()
  const mapa = {}
  for (let p = 3; p <= total; p++) {
    const txt = norm(execFileSync('pdftotext', ['-f', String(p), '-l', String(p), '-layout', SALIDA, '-']).toString())
    for (const e of ENTRADAS) {
      if (mapa[e.id]) continue
      if (txt.includes(norm(e.etiqueta + e.titulo))) mapa[e.id] = p
      else if (txt.includes(norm(e.titulo)) && !e.sinNumero) mapa[e.id] = p
    }
  }
  return { mapa, total }
}

await render(null)
let { mapa } = localizar()
await render(mapa)
const seg = localizar()
const faltan = ENTRADAS.filter((e) => !seg.mapa[e.id]).map((e) => e.id)
const difieren = ENTRADAS.filter((e) => seg.mapa[e.id] !== mapa[e.id]).map((e) => e.id)
console.log('Páginas:', seg.total, '| sin localizar:', faltan.join(',') || '—', '| difieren entre pasadas:', difieren.join(',') || '—')
console.log(JSON.stringify(seg.mapa))
