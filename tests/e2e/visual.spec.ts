import { test, expect } from '@playwright/test'

// Regresión visual de las páginas públicas (sin sesión, sin datos de usuario: salen siempre iguales).
// Avisa de un cambio de aspecto no previsto; si el cambio es intencionado, `npm run test:visual:update`.
// Las capturas de referencia son de Linux/Chrome: no se comparan en otros sistemas ni van a CI.
const RUTAS = ['/', '/login', '/forgot-password', '/ayuda', '/privacidad', '/terminos'] as const
const nombre = (ruta: string) => (ruta === '/' ? 'inicio' : ruta.slice(1))

for (const [tamano, viewport] of [['escritorio', { width: 1440, height: 900 }], ['movil', { width: 390, height: 844 }]] as const) {
  test.describe(`Visual · ${tamano}`, () => {
    test.use({ viewport })
    for (const ruta of RUTAS) {
      test(`${ruta}`, async ({ page }) => {
        await page.goto(ruta)
        await page.waitForLoadState('networkidle')
        await page.evaluate(() => document.fonts.ready)
        await expect(page).toHaveScreenshot(`${nombre(ruta)}-${tamano}.png`, { fullPage: true })
      })
    }
  })
}
