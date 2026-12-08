# Rendimiento web

## Cambios aplicados

- `apps/web/lib/cacheCatalogo.ts` comparte la petición pendiente y conserva solo respuestas exitosas. `invalidar()` descarta la caché; una petición de una versión anterior no puede reemplazar el resultado nuevo.
- `apps/web/lib/catalogoPublico.ts` mantiene una caché por página para el catálogo público y registra cada solicitud y su duración en la consola del servidor.
- `apps/web/app/catalogo/actions.ts` invalida la página actual, vuelve a solicitarla y registra el tiempo de actualización.
- `apps/web/components/ActualizarCatalogo.tsx` ofrece el botón **Actualizar** y comunica el resultado.
- `apps/web/components/FiltrosCatalogo.tsx` carga los retratos con `next/image`, tamaños responsivos y `loading="lazy"`. `apps/web/next.config.ts` permite los formatos AVIF y WebP para el dominio de imágenes del proyecto.

## Lighthouse local

Se midió la ruta `/catalogo` sobre el build de producción, con Lighthouse 13.7.0, perfil móvil, throttling simulado y solo la categoría Performance. Se hicieron tres corridas antes y tres después, con los mismos parámetros. Los archivos JSON originales quedaron en la carpeta temporal local `C:/Users/manue/AppData/Local/Temp/nexo-{before,after}-{1,2,3}.json`.

| Versión | Corrida | Performance | LCP (ms) |    CLS | TBT (ms) | TTFB (ms) | Transferencia (bytes) |
| ------- | ------: | ----------: | -------: | -----: | -------: | --------: | --------------------: |
| Antes   |       1 |          97 | 2265.827 | 0.0574 |       93 |       159 |                166851 |
| Antes   |       2 |          98 | 2166.298 |      0 |      113 |        16 |                166850 |
| Antes   |       3 |          98 | 2188.018 |      0 |      130 |        16 |                166852 |
| Después |       1 |          96 | 1824.900 |      0 |       78 |        22 |                216037 |
| Después |       2 |         100 | 1366.714 |      0 |     66.5 |        20 |                216036 |
| Después |       3 |          99 | 1650.382 |      0 |  135.809 |        15 |                216036 |

| Mediana | Performance | LCP (ms) | CLS | TBT (ms) | TTFB (ms) | Transferencia (bytes) |
| ------- | ----------: | -------: | --: | -------: | --------: | --------------------: |
| Antes   |          98 | 2188.018 |   0 |      113 |        16 |                166851 |
| Después |          99 | 1650.382 |   0 |       78 |        20 |                216036 |

En esta prueba local, la mediana de LCP bajó aproximadamente 24.6 % y TBT 31.0 %; la transferencia subió aproximadamente 29.5 %. El tamaño transferido incluye la página y sus recursos, por lo que no se atribuye el cambio a una sola imagen o a la caché. TTFB varió entre corridas y su mediana pasó de 16 a 20 ms. Estos resultados describen una medición de laboratorio y no garantizan el mismo resultado en otros equipos o redes.

Lighthouse de laboratorio no entrega INP de campo. TBT se registra como indicador de laboratorio relacionado con bloqueo del hilo principal, pero no equivale a INP. No se cuenta aquí con datos de usuarios reales.

## Solicitudes y tiempos de catálogo

La integración registra en la consola del servidor el número de solicitud, la página, el resultado y los milisegundos. En la comprobación local, una carga inicial consultó la API en **1005.26 ms**. Al pulsar **Actualizar**, la invalidación forzó otra petición, que tardó **270.08 ms**; la acción completa tardó **270.53 ms**. La lectura que sigue a esa actualización reutiliza el resultado almacenado hasta la siguiente invalidación.

Antes de añadir estos registros, Lighthouse conservó el tiempo de respuesta de la página (TTFB de las tres corridas arriba), pero no una duración separada de la llamada a la API. Por eso no se presenta ese TTFB como tiempo de la API ni se afirma una comparación directa API antes/después.

## Análisis del bundle

Se ejecutó `npm run analyze`, que usa el analizador Turbopack integrado en Next.js 16.5.1. El reporte se genera en `apps/web/.next/diagnostics/analyze/` (carpeta local de build, ignorada por Git). Para abrir la interfaz interactiva desde `apps/web`, ejecuta `npx next analyze`; para regenerar archivos estáticos ejecuta `npm run analyze`.

El resumen del reporte muestra 10 rutas. El bundle de cliente reportado para `/catalogo` es 618333 bytes (243659 comprimidos); para `/formacion/[id]`, 755167 bytes (286242 comprimidos). El reporte también permite seguir la cadena de imports y distinguir módulos cliente y servidor. Son tamaños reportados por ruta y pueden incluir código compartido; no deben sumarse como si fueran bundles independientes.

## Comprobación local

- `npm run build` completó y Next.js identificó `/catalogo` como ruta renderizada por solicitud.
- En navegador se comprobaron las tarjetas, la carga optimizada de retratos y el botón de actualización; apareció el mensaje con la cantidad de héroes y el tiempo.
- Las pruebas previas del helper `crearCacheCatalogo` cubrieron deduplicación de llamadas simultáneas, invalidación, reintento tras fallo y protección ante una respuesta antigua.
