# NEXO · Taller guiado

Base ejecutable del laboratorio Vite. Durante el taller construyes el frontend Next.js y consumes la API docente. La docente proporciona el backend, la autenticación del servidor y la base de datos; no debes implementarlos. Consulta /guias/nexo-api-estudiante.md para usar la API v2.

## Preparar una copia nueva

Usa Node 22.12 o superior. Desde la raíz del repositorio, instala las dependencias y valida el laboratorio Vite:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
npm run dev
```

Abre la URL que indica Vite. Debes ver 18 héroes o un error con reintento. `npm ci` instala las versiones fijadas en `package-lock.json` y permite repetir la instalación en CI.
`npm run format:check` también valida el estilo y pasa en el estado actual del repositorio.

### App Next.js

En otra terminal, prepara la variable de API a partir del ejemplo y arranca la aplicación:

```sh
cd apps/web
npm ci
```

En PowerShell:

```powershell
Copy-Item .env.example .env.local
```

En macOS, Linux o Git Bash:

```sh
cp .env.example .env.local
```

Después ejecuta:

```sh
npm run lint
npm run build
npm run dev
```

La app queda disponible en la URL local que indique Next.js. `.env.example` apunta a la API docente v2 y no contiene credenciales.

### Laboratorio Signals

Desde otra terminal, instala y arranca el laboratorio:

```sh
cd labs/signals
npm ci
npm run typecheck
npm run build
npm run dev
```

## Cada paso

1. Completa el archivo en la guía.
2. Ejecuta sus pruebas cuando estén disponibles.
3. Crea o reemplaza el archivo en la ruta indicada, sin borrar tu trabajo previo.
4. Importa el módulo donde se indica y comprueba el cambio visible.
5. Ejecuta npm run typecheck y npm run build.

Las pruebas del navegador cubren casos de funciones, no sustituyen TypeScript, integración, seguridad ni revisión docente. Los pasos locales requieren pruebas en tu proyecto.

## Estructura final

```text
nexo-taller/
  labs/vite/          Laboratorio inicial, ya ejecutable
  packages/dominio/  Tipos y funciones compartidas
  plantillas/web/    Esqueleto de apps/web: se copia en el paso 15
  apps/web/          Aplicación Next.js
  labs/signals/      Laboratorio aislado de Signals
  wasm/              Crear en el paso 24
  packages/estilos/  Sistema de tokens, pasos 30 a 36
  tests/             Añadir durante el taller
  docs/              Evidencias y decisiones
```

En este repositorio, `apps/web` y `labs/signals` ya están creados y tienen su propio `package-lock.json`; al clonar, instala cada subproyecto con `npm ci` en su carpeta. La plantilla de `plantillas/web/` se conserva como material de referencia del paso 15. Los ZIP de avance no sustituyen el repositorio local ni respaldan modificaciones hechas en VS Code.

## API v1 y v2

El laboratorio Vite (pasos 1 a 14) usa el catálogo v1, de solo lectura, con VITE_API_URL en .env. La app Next.js (paso 15 en adelante) usa la v2, con sesión, equipos, asignaciones y GraphQL, configurada con NEXT_PUBLIC_NEXO_API en apps/web/.env.local. Los héroes son los mismos en las dos.

## Cuenta coordinadora

Registra dos cuentas propias. Escribe a la docente desde tu correo institucional con el asunto «NEXO · cuenta coordinadora» y solo el alias de la segunda; nunca la clave. Detalle en /guias/nexo-api-estudiante.md.

## Antes de entregar

- Publica apps/web en Vercel: /guias/nexo-publicar-estudiante.md
- Ejecuta la prueba de recorrido (playwright.config.ts y tests/e2e/recorrido.spec.ts): /guias/nexo-prueba-recorrido.md
- Revisa docs/evidencias-ejemplo.md antes de completar docs/evidencias.md.
- Practica con el simulacro de sustentación de la página del reto.

## Recursos

Catálogo y arte original: https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo
Uso educativo en el reto NEXO.
Guía: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
