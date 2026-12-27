// CIBERAN — base de datos local para desarrollar y probar sin tocar la compartida. Necesita Docker en marcha.
//
//   npm run db:local          arranca la base (la primera vez aplica todas las migraciones y crea las cuentas demo)
//   npm run db:local:stop     la para y conserva los datos
//   npm run db:local:reset    la rehace desde cero (borra SOLO los datos locales)
//
// Deja las claves en `.env.local-db` (ignorado por git); las usan `npm run dev:local`, `test:integration:local` y
// `test:e2e:local`. Nunca lee `.env`, donde están las claves de la base compartida.

import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parseEnv } from 'node:util'

const root = path.resolve(import.meta.dirname, '..')
const work = path.join(root, '.local-db')
const envFile = path.join(root, '.env.local-db')
const command = process.argv[2] ?? 'start'

function supabase(args, capture = false) {
  const run = spawnSync('npx', ['--yes', 'supabase@2', ...args, '--workdir', work], {
    cwd: root, encoding: 'utf8', shell: process.platform === 'win32', stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit'
  })
  if (run.status !== 0) {
    if (capture) console.error(run.stderr)
    console.error('\nNo se ha podido completar. Comprueba que Docker está en marcha y vuelve a intentarlo.')
    process.exit(1)
  }
  return run.stdout
}

if (!['start', 'stop', 'reset'].includes(command)) {
  console.error('Uso: node scripts/local-db.mjs [start|stop|reset]')
  process.exit(1)
}
if (command === 'stop') {
  if (existsSync(work)) supabase(['stop'])
  process.exit(0)
}

// Se trabaja sobre una copia: dos migraciones antiguas comparten número y la CLI no admite repetidos. En el repositorio
// no se renombran (ver tests/unit/migrations-rollback.spec.ts); aquí, la segunda pasa a ser la siguiente.
const source = path.join(root, 'supabase')
const copy = path.join(work, 'supabase')
mkdirSync(copy, { recursive: true })
rmSync(path.join(copy, 'migrations'), { recursive: true, force: true })
for (const part of ['config.toml', 'migrations', 'templates']) cpSync(path.join(source, part), path.join(copy, part), { recursive: true })
const migrations = path.join(copy, 'migrations')
renameSync(path.join(migrations, '20261021160000_discovery_cover_photos.sql'), path.join(migrations, '20261021160001_discovery_cover_photos.sql'))
rmSync(path.join(migrations, 'auditoria-completa.md'), { force: true })
const configFile = path.join(copy, 'config.toml')
writeFileSync(configFile, readFileSync(configFile, 'utf8').replace(/^project_id = .*/m, 'project_id = "ciberan-local"'))

// Sin los servicios que la app no usa: arranca antes y ocupa menos.
supabase(['start', '-x', 'edge-runtime,imgproxy,logflare,vector'])
// Con la base ya creada, `start` no aplica lo nuevo: esto pone al día las migraciones (o la rehace, con `reset`).
if (command === 'reset') supabase(['db', 'reset', '--local'])
else supabase(['migration', 'up', '--local'])

const status = parseEnv(supabase(['status', '-o', 'env'], true))
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(status.API_URL ?? '')) {
  console.error('La dirección obtenida no es local; no se continúa.')
  process.exit(1)
}

// Las contraseñas son aleatorias y se conservan entre arranques.
const previous = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {}
const secret = (name) => previous[name] || randomBytes(24).toString('base64url')
const demo = secret('DEMO_PASSWORD')
const env = {
  SUPABASE_URL: status.API_URL,
  SUPABASE_KEY: status.ANON_KEY,
  SUPABASE_ANON_KEY: status.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY,
  SUPABASE_SECRET_KEY: status.SERVICE_ROLE_KEY,
  APP_URL: 'http://localhost:3001',
  APP_ENV: 'development',
  DEMO_PASSWORD: demo,
  ADMIN_PASSWORD: secret('ADMIN_PASSWORD'),
  ADMIN_SESSION_SECRET: secret('ADMIN_SESSION_SECRET'),
  E2E_BASE_URL: 'http://localhost:3001',
  E2E_CREATOR_EMAIL: 'creator@feedma.test',
  E2E_CREATOR_PASSWORD: demo,
  E2E_PARTNER_EMAIL: 'partner@feedma.test',
  E2E_PARTNER_PASSWORD: demo
}
writeFileSync(envFile, '# Generado por `npm run db:local`. Solo sirve para la base local.\n' + Object.entries(env).map(([k, v]) => `${k}=${v}\n`).join(''))

// Cuentas y datos de ejemplo, solo la primera vez. La marca se escribe al terminar bien: si algo se cortó, se repite
// (las semillas reutilizan lo que ya existe). El inicio de sesión cubre que la base se haya borrado por otro lado.
const seeded = path.join(work, '.seeded')
const login = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
  method: 'POST', headers: { apikey: env.SUPABASE_ANON_KEY, 'content-type': 'application/json' },
  body: JSON.stringify({ email: env.E2E_CREATOR_EMAIL, password: demo })
})
if (!login.ok || !existsSync(seeded)) {
  for (const seed of ['seed-demo-users.mjs', 'seed-discover-demo.mjs']) {
    const run = spawnSync(process.execPath, [path.join(root, 'scripts', seed)], { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } })
    if (run.status !== 0) process.exit(1)
  }
  writeFileSync(seeded, '')
}

console.log(`
Base local lista. Siguiente paso: npm run dev:local  →  http://localhost:3001
  Creador: ${env.E2E_CREATOR_EMAIL}    Marca: ${env.E2E_PARTNER_EMAIL}
  La contraseña de las dos es DEMO_PASSWORD, en .env.local-db`)
