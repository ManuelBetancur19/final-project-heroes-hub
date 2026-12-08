# Decisión de arquitectura: Next.js para la aplicación NEXO

## Contexto

NEXO tiene varias vistas y una ruta de detalle de héroe que debe abrirse y recargarse directamente, por ejemplo `/heroes/73`. La base del proyecto también necesita mostrar estados de carga, error y página no encontrada.

## Opciones consideradas

- **Next.js App Router:** organiza las vistas como archivos dentro de `app/`. La carpeta dinámica `app/heroes/[id]` corresponde a rutas como `/heroes/73`.
- **Vite + React:** ya se usa en el laboratorio del proyecto. Vite sirve y construye la aplicación, pero no crea rutas basadas en archivos por sí solo; habría que elegir y configurar un enrutador para mapear las direcciones a las vistas.

## Decisión

Elegí Next.js App Router para la aplicación final. La organización por archivos me ayuda a ubicar y entender cada parte del código: `app/catalogo/page.tsx` corresponde al catálogo y `app/heroes/[id]/page.tsx` al detalle de un héroe.

## Consecuencias

- Las rutas principales se organizan en `apps/web/app/`.
- Los estados compartidos de carga, error y no encontrado se pueden ubicar en archivos de la estructura de rutas.
- Vite + React se conserva para los laboratorios guiados; su función en este reto es diferente de la de la aplicación final.
