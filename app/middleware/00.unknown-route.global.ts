/**
 * Una dirección que no existe es un 404 también sin sesión: antes, la redirección de acceso se adelantaba y mandaba al
 * visitante a iniciar sesión para nada. Solo mira si hay página; no abre ninguna ruta que exija cuenta.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (!to.matched.length) return abortNavigation(createError({ statusCode: 404, statusMessage: 'Página no encontrada' }))
})
