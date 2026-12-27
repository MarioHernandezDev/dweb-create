// Lint de accesibilidad de las plantillas Vue (solo reglas a11y; no es un linter de estilo).
// Se ejecuta con `npm run lint:a11y`. Complementa los tests E2E con axe: avisa al escribir
// el código, antes de llegar a ejecutar la app.
import vuejsAccessibility from 'eslint-plugin-vuejs-accessibility'
import vueParser from 'vue-eslint-parser'
import tseslint from 'typescript-eslint'

export default [
  { ignores: ['.nuxt/**', '.output/**', 'node_modules/**', 'app/_disabled/**', 'playwright-report/**', 'test-results/**'] },
  ...vuejsAccessibility.configs['flat/recommended'],
  {
    files: ['app/**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, ecmaVersion: 'latest', sourceType: 'module', extraFileExtensions: ['.vue'] }
    },
    rules: {
      // Basta una de las dos formas válidas (label envolvente o for/id), no las dos a la vez.
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
      // `role` es una prop de nuestros componentes (AppShell, CollabWorkspace…), no un rol ARIA: solo se revisa en etiquetas HTML.
      'vuejs-accessibility/aria-role': ['error', { ignoreNonDOM: true }]
    }
  }
]
