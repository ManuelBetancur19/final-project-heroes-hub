# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Requisito: instalar y administrar las dependencias del proyecto con npm.

Archivo y símbolo: package.json (dependencias y scripts); package-lock.json (versiones instaladas).

Prueba o captura: ejecuté npm install y npm run dev; la aplicación inició en el navegador.

Qué aprendí / decisión propia: aprendí que npm administra las dependencias y que los scripts de package.json permiten iniciar el proyecto. Usé el package-lock.json para conservar las versiones instaladas.

Pendiente: ninguno.

## Módulo 4 · Primer proyecto React y Vite

Requisito: crear una tarjeta reutilizable para el catálogo Vite, pasarle el héroe y la función onReclutar, y mostrar el nombre del héroe seleccionado. El tema también pide comprobar HMR y el build, y compartir tipos o componentes con la app Next.js.

Archivo y símbolo: `labs/vite/src/components/tarjetaHero/TarjetaHero.tsx` (`TarjetaHeroe`); `labs/vite/src/App.tsx` (`API_BASE_URL`, consulta del catálogo y selección del héroe); `packages/dominio/tipos.ts` (`Heroe`).

Prueba o captura: en Chrome con la app local comprobé los 18 héroes, pulsé **Reclutar** en Voltaria y el equipo cambió a 1/4; retiré a Voltaria y volvió a 0/4. Cambié temporalmente el texto del encabezado en `App.tsx`, el navegador mostró el cambio por HMR sin recargar y restauré el texto original. `npm run build` terminó correctamente.

Qué aprendí / decisión propia: aprendí que TarjetaHeroe puede recibir los datos del héroe y una función mediante props, y que una URL base común permite agregar la ruta de cada recurso.

Pendiente: ninguno.

## Módulo 3 · TypeScript profundizado

Requisito: modelar la carga con una unión discriminada genérica, usar un type guard y validar con Zod el catálogo recibido, incluidos id, nombre, rol, coste y las estadísticas.

Archivo y símbolo: packages/dominio/estado.ts (EstadoCarga<T>, esObjeto); packages/dominio/esquemas.ts (heroeSchema, catalogoSchema); labs/vite/src/App.tsx (validación de la respuesta antes de guardarla y estados de carga); tsconfig.json (opción strict).

Prueba o captura: con un catálogo válido se muestra la lista de héroes. En un fixture de prueba, cambié coste a texto; Zod rechazó el dato y la interfaz mostró el error.

Qué aprendí / decisión propia: aprendí a crear esquemas con Zod para validar los datos del catálogo antes de usarlos en la aplicación y mostrar un error si no cumplen el formato esperado.

Pendiente: ninguno.

## Módulo 3 · Funciones flecha y anónimas

Requisito: usar callbacks de filtro y eventos, e incluir una decisión sobre this o cierre léxico.

Archivo y símbolo: packages/dominio/filtrar.ts (filtrarHeroes y el callback de .filter); labs/vite/src/App.tsx (onChange y el uso de filtrarHeroes).

Prueba o captura: ejecuté las pruebas del editor y comprobé la búsqueda en la interfaz.

Qué aprendí / decisión propia: aprendí que el callback flecha de filter puede acceder a textoNormalizado desde la función que lo contiene. Ese acceso se llama cierre léxico; aquí no necesito usar this.

Pendiente: ninguno.

## Módulo 3 · Recorrer arrays y objetos

Requisito: recorrer los héroes para calcular el coste y la potencia de un equipo, obtener roles sin duplicados y mostrar el resumen en la app.

Archivo y símbolo: packages/dominio/resumir.ts (resumirEquipo, reduce, map y Set); labs/vite/src/App.tsx (integración del resumen en la interfaz).

Prueba o captura: las pruebas del editor están superadas. El equipo vacío da coste y potencia 0; con tres héroes da coste 90 y potencia 211; los roles salen sin duplicados. En la app, los tres primeros héroes muestran 75 créditos y 184 de potencia.

Qué aprendí / decisión propia: aprendí a recorrer las estadísticas y los datos de los héroes para crear un resumen del equipo.

Pendiente: ninguno.

## Módulo 3 · Spread y rest

Requisito: actualizar el equipo sin mutar el array y crear una función con rest para sumar costes.

Archivo y símbolo: packages/dominio/reclutar.ts (reclutar y sumarCreditos); labs/vite/src/App.tsx (estado equipo, callback onReclutar y contador).

Prueba o captura: las pruebas del editor están superadas: reclutar no muta el array, no admite héroes duplicados ni un quinto integrante, y sumarCreditos(20, 30, 40) devuelve 90. En la app, el contador llega hasta cuatro y el mismo héroe no se duplica.

Qué aprendí / decisión propia: aprendí a usar spread para crear un array actualizado sin modificar el original y rest para recibir varios costes en una sola función.

Pendiente: ninguno.

## Módulo 3 · JavaScript moderno

Requisito: organizar el código en módulos ES y usar destructuring, encadenamiento opcional, nullish coalescing e import dinámico.

Archivo y símbolo: packages/dominio/etiqueta.ts (etiquetaMision); labs/vite/src/App.tsx (etiqueta de la misión y carga dinámica del detalle); labs/vite/src/components/tarjetaHero/TarjetaHero.tsx (acceso opcional al retrato).

Prueba o captura: las pruebas están superadas: sin misión se muestra «Sin misión» y presupuesto 100; se conservan el presupuesto 0 y el nombre vacío. En la app se muestra la etiqueta y el detalle se carga al abrirlo.

Qué aprendí / decisión propia: aprendí a combinar módulos y operadores modernos de JavaScript para trabajar con datos opcionales y mostrar el detalle de la misión cuando se necesita.

Pendiente: ninguno.

## Módulo 3 · Funciones síncronas y asíncronas

Requisito: calcular el resumen del equipo de forma síncrona y cargar el catálogo de forma asíncrona usando Promise.all, AbortController, manejo de errores y reintento.

Archivo y símbolo: packages/dominio/resumir.ts (resumirEquipo); packages/dominio/cargar.ts (cargarJSON); labs/vite/src/App.tsx (carga en paralelo, validación, cancelación y reintento).

Prueba o captura: las pruebas de cargarJSON están superadas: devuelve el JSON en una respuesta 200, rechaza una respuesta 404 y pasa la señal de cancelación a fetch. En la app comprobé la carga del catálogo, el manejo del error, el reintento y la cancelación de la petición.

Qué aprendí / decisión propia: aprendí a separar el cálculo síncrono de la carga asíncrona y a cancelar peticiones con AbortController cuando ya no se necesitan.

Pendiente: ninguno.

## Módulo 4 · Hooks desde cero

Requisito: cargar el catálogo con un hook propio, manejar carga, errores y reintentos, cancelar la petición al desmontar el componente y compartir el estado con Context.

Archivo y símbolo: labs/vite/src/hooks/useCatalogo.ts (useCatalogo); labs/vite/src/contexts/CatalogoContext.tsx (CatalogoProvider, useCatalogoContext); labs/vite/src/main.tsx (conecta el Provider); labs/vite/src/App.tsx (consume el Context).

Prueba o captura: comprobé la carga del catálogo, el manejo del error, el reintento y la cancelación de una petición lenta en Network.

Qué aprendí / decisión propia: aprendí a separar la carga del catálogo en un hook y compartir su estado con los componentes mediante Context.

Pendiente: ninguno.

## Módulo 5 · Gestión de estado global

Archivo y símbolo: packages/dominio/equipoReducer.ts (equipoReducer); labs/vite/src/contexts/CatalogoContext.tsx (CatalogoProvider, idsEquipo, dispatchEquipo); labs/vite/src/main.tsx (Provider); labs/vite/src/App.tsx (equipo, búsqueda y parámetro q).

Prueba o captura: las pruebas del reducer pasaron. Comprobé agregar, retirar y vaciar el equipo, el límite de cuatro héroes, la ausencia de duplicados y la restauración del equipo al recargar. La búsqueda se sincroniza con la URL.

Qué aprendí / decisión propia: aprendí a compartir los IDs locales del equipo con Context y derivar los héroes desde el catálogo remoto, sin guardar una copia duplicada del catálogo.

Pendiente: ninguno.

## Módulo 5 · Formatos de intercambio

Requisito: usar JSON para el catálogo, URLSearchParams para compartir filtros y FormData en el formulario; documentar su validación y límites.

Archivo y símbolo: packages/dominio/esquemas.ts (catalogoSchema); packages/dominio/filtros.ts (serializarFiltros); labs/vite/src/App.tsx (filtros de URL y formulario con FormData); docs/formatos.md.

Prueba o captura: las pruebas de serializarFiltros quedaron superadas y comprobé que el formulario aplica correctamente los filtros.

Qué aprendí / decisión propia: aprendí a usar distintos formatos para intercambiar y validar información en la aplicación.

Pendiente: ninguno.

## Módulo 4 · Componentes UI modernos

Requisito: mostrar los estados de carga, error, catálogo vacío y lista de héroes con botones accesibles; compartir tokens y estilos base entre el laboratorio Vite y la app Next.js.

Archivo y símbolo: `labs/vite/src/components/estadoCatalogo/estadoCatalogo.tsx` (`EstadoCatalogo`); `labs/vite/src/App.tsx` (integración); `packages/estilos/primitivos.css`, `semanticos.css`, `escalas.css` y `base.css` (tokens y estilos reutilizables); `labs/vite/src/main.tsx` (importa las cuatro hojas en orden); `apps/web/app/globals.css` (importa los tokens para Next.js).

Prueba o captura: comprobé los estados del catálogo, el botón Reintentar y la selección de héroes con los botones. Los comprobadores de los pasos 31, 32 y 33 mostraron «Pruebas superadas». Vite usa las clases `kicker`, `boton-primario` y `superficie`; eliminé `style.css` después de reemplazar sus estilos globales repetidos por tokens. `npm run typecheck` y `npm run build` terminaron correctamente.

Qué aprendí / decisión propia: aprendí a separar los estados del catálogo en un componente reutilizable y a comunicar acciones mediante callbacks. Separar primitivos y semánticos permite cambiar la paleta en un punto y nombrar los colores según su función. El tema de formación redefine solo acento, hover y foco a dorado; los componentes reutilizan los mismos estilos sin duplicarlos.

Comprobación visual: abrí `http://localhost:5173` en Chrome. Con el tamaño de fuente del navegador en 20px verifiqué que aumentan el texto y los espacios definidos en `rem`. En DevTools emulé `prefers-reduced-motion: reduce` y confirmé que la interfaz lo recibe; el CSS de `base.css` desactiva animaciones y transiciones bajo esa preferencia. Al terminar restauré el tamaño de fuente de Chrome a 16px y dejé la emulación de movimiento en «No emulation».

Contraste comprobable de la paleta: `packages/estilos/contraste.ts` exporta `luminancia`, `contraste` y `cumpleAA`, y `tests/contraste.test.ts` protege los pares de texto, superficie, acento lima y tema oro con los umbrales AA de WCAG. `npx vitest run tests/contraste.test.ts` pasó seis pruebas; `npm test` pasó 19 pruebas, `npm run typecheck` y `npm run lint` terminaron correctamente, y Prettier validó los archivos modificados. El borde normal `#304243` sobre el fondo `#0c181a` tiene una razón de solo 1.71:1; por eso los campos que necesitan un límite claramente visible deben usar `--color-borde-fuerte` (`#6d897a`) en vez de `--color-borde`.

Integración de tokens en Next.js: `apps/web/app/globals.css` importa primitivos, escalas, semánticos y base en ese orden; `apps/web/app/layout.tsx` conecta DM Sans y Space Grotesk con `next/font` y sus variables CSS. El comprobador del paso 35 y `cd apps/web && npm run build` pasaron. En Chrome comprobé el fondo, la tipografía y el botón dorado en `/formacion/1`; la captura se conserva junto a la referencia en `docs/capturas/`.

Componentes que usan solo tokens: `apps/web/components/TarjetaHeroe.module.css` define superficie, borde, radio, sombra, selección, movimiento reducido, tipografía y espaciado mediante tokens. `TarjetaHeroe.tsx` aplica las clases del módulo según la selección y reutiliza `boton-primario`. El comprobador del paso 36 pasó sus tres grupos; en Chrome local recluté a Voltaria y verifiqué que la tarjeta y el botón cambian al estado seleccionado. `npm run build` pasó y la búsqueda de colores escritos a mano no encontró coincidencias en los CSS Modules de `apps/web/components`. Las capturas de la app y de la referencia están en `docs/capturas/tarjeta-heroe-next.jpg` y `docs/capturas/tarjeta-heroe-referencia.jpg`.

![TarjetaHeroe seleccionada en la app Next.js](capturas/tarjeta-heroe-next.jpg)

![Tarjetas en la referencia NEXO](capturas/tarjeta-heroe-referencia.jpg)

Pendiente: ninguno para este tema.

## Módulo 3 · Tooling y flujo de desarrollo

Requisito: configurar los comandos de desarrollo, build, verificación de tipos, lint, formato y pruebas.

Archivo y símbolo: `package.json` (scripts); `package-lock.json` (dependencias fijadas, incluido Prettier); `playwright.config.ts`; `tsconfig.json` (`types` e `include`).

Prueba o captura: desde una instalación limpia, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --run`, `npm run build` y `npm run format:check` terminaron correctamente. La configuración de Playwright y los tipos de Node también quedaron resueltos.

Qué aprendí / decisión propia: aprendí a organizar las tareas del proyecto con scripts de npm y a configurar los tipos de Node para TypeScript.

Pendiente: ninguno.

## Módulo 3 · Testing frontend

Requisito: probar las reglas de equipoReducer con Vitest y mantener separadas las pruebas E2E de Playwright.

Archivo y símbolo: tests/equipo.contrato.ts (probarReducer); tests/equipo.test.ts; vitest.config.ts; tests/e2e/recorrido.spec.ts.

Prueba o captura: el resultado de npm test mostró 4 pruebas del reducer aprobadas. Después de separar Vitest y Playwright, confirmaste que todo quedó listo.

Qué aprendí / decisión propia: aprendí a separar las pruebas unitarias de las E2E para que cada herramienta ejecute sus propios archivos.

Pendiente: ninguno.

## Módulo 4 · Meta-frameworks

Requisito: crear la aplicación base en Next.js, organizar sus rutas y registrar una decisión de arquitectura comparada con otra opción estudiada.

Archivo y símbolo: apps/web/components/EnlaceHeroe.tsx (rutaHeroe, EnlaceHeroe); apps/web/app/catalogo/page.tsx; apps/web/app/heroes/[id]/page.tsx; archivos de carga, error y no encontrado; docs/decisiones-arquitectura.md.

Prueba o captura: npm run build terminó correctamente. Confirmaste que /heroes/73 abre y permanece al recargar, y que el ID inválido muestra la página de no encontrado.

Qué aprendí / decisión propia: elegí Next.js porque organizar las rutas en archivos me ayuda a conocer y ubicar mejor el código.

Pendiente: ninguno.

## Módulo 4 · Arquitecturas de rendering

Requisito: cargar el catálogo en el servidor sin caché y pasar los héroes a un componente cliente para filtrarlos.

Archivo y símbolo: apps/web/lib/catalogoServidor.ts (cargarCatalogoServidor); apps/web/app/catalogo/page.tsx; apps/web/components/FiltrosCatalogo.tsx; apps/web/app/loading.tsx; apps/web/app/error.tsx.

Prueba o captura: npm run build terminó correctamente. Next.js identificó / como ruta estática y /catalogo como dinámica. Confirmaste que el catálogo y el filtro funcionan en el navegador.

Qué aprendí / decisión propia: aprendí a cargar datos en un componente de servidor y pasarlos a un componente cliente, que hidrata la búsqueda y actualiza los resultados.

Pendiente: ninguno.

## Módulo 5 · Servicios web

Requisito: consultar héroes por página, obtener el detalle de un héroe y guardar un equipo con la API, mostrando carga, errores, reintento y resultado.

Archivo y símbolo: apps/web/lib/servicios.ts (obtenerHeroes, obtenerHeroe, crearEquipo); apps/web/app/catalogo/page.tsx; apps/web/app/heroes/[id]/page.tsx; apps/web/components/FormacionCatalogo.tsx; apps/web/components/PanelEquipo.tsx.

Prueba o captura: ejecuté npm run build y npm run dev. Comprobé localmente el catálogo, la paginación, el detalle y el flujo del equipo.

Qué aprendí / decisión propia: aprendí a separar las solicitudes HTTP en métodos reutilizables y a mostrar sus estados en las vistas.

Pendiente: ninguno.

## Módulo 5 · REST API

Requisito: implementar y conectar las operaciones para listar, consultar, crear, reemplazar, actualizar y eliminar equipos y asignaciones. Manejar errores HTTP y respuestas 204 sin cuerpo.

Archivo y símbolo: apps/web/lib/operaciones.ts (12 métodos); apps/web/components/GestionOperaciones.tsx (gestión de equipos y asignaciones); apps/web/components/PanelEquipo.tsx (creación de equipos); apps/web/app/equipos/page.tsx.

Prueba o captura: ejecuté npm run build y comprobé en la aplicación el flujo de listar, consultar, crear, editar y eliminar. Después de escribir, confirmé que las listas se actualizan.

Qué aprendí / decisión propia: aprendí a conectar operaciones CRUD con la API y mantener la interfaz sincronizada con los datos confirmados por el servidor.

Pendiente: ninguno.

## Módulo 5 · Autenticación y autorización

Requisito: registrar e iniciar sesión con la API, consultar al usuario actual, mantener el token en memoria y cerrar sesión. Mostrar carga y errores; limpiar la sesión ante un 401 y permitir reintentar si falla la conexión al salir.

Archivo y símbolo: apps/web/lib/autenticacion.ts (registrarUsuario, iniciarSesion, obtenerUsuarioActual, cerrarSesion); apps/web/context/sesion.tsx; apps/web/components/FormularioAcceso.tsx; apps/web/components/Cabecera.tsx.

Prueba o captura: npm run build terminó correctamente. Comprobé registro, inicio y cierre de sesión; el reintento al simular un fallo de red; y que la API rechaza con 401 un token revocado y la app limpia la sesión.

Qué aprendí / decisión propia: aprendí a conectar los métodos de autenticación con Context y a mantener el token en memoria.

Pendiente: ninguno.

## Módulo 5 · Formularios complejos

Requisito: validar nombre e integrantes con Zod, conectar el esquema con React Hook Form y mostrar errores de validación y del servidor.

Archivo y símbolo: apps/web/lib/formulario.ts (equipoSchema, leerFormulario); apps/web/components/PanelEquipo.tsx (useForm, zodResolver y envío del equipo); apps/web/package.json y apps/web/package-lock.json (dependencias).

Prueba o captura: npm run build terminó correctamente. En el navegador comprobé los errores con datos inválidos y el envío con dos héroes y un nombre con espacios; se mostró la respuesta y se actualizó la lista.

Qué aprendí / decisión propia: aprendí a validar formularios y arreglos dinámicos antes de enviar los datos a la API.

Pendiente: ninguno.

## Módulo 5 · APIs type-safe

Requisito: validar en tiempo de ejecución la respuesta de la API al crear un equipo y diferenciar errores de formato, HTTP y red.

Archivo y símbolo: apps/web/lib/respuestaEquipo.ts (Equipo, esEquipo, interpretarEquipo); apps/web/components/PanelEquipo.tsx (validación antes de mostrar el resultado).

Prueba o captura: ejecuté npx tsc --noEmit correctamente. Comprobé una respuesta válida, una respuesta con formato inválido, el rechazo HTTP 401 y el fallo de conexión.

Qué aprendí / decisión propia: aprendí a validar los datos externos antes de usarlos y a distinguir los tipos de error.

Pendiente: ninguno.

## Módulo 5 · GraphQL

Requisito: consultar y mostrar los datos de una misión con GraphQL, asignar un equipo con la mutación autenticada y actualizar la lista de asignaciones. Mostrar errores y permitir reintentar.

Archivo y símbolo: apps/web/lib/consultas.ts (consultarMision, asignarEquipo); apps/web/app/formacion/[id]/page.tsx; apps/web/components/PanelEquipo.tsx.

Prueba o captura: comprobé el flujo en la aplicación y ejecuté npx tsc --noEmit; todo funcionó correctamente.

Qué aprendí / decisión propia: aprendí a separar las consultas GraphQL de la interfaz y a actualizar la lista después de asignar un equipo.

Pendiente: ninguno.

## Módulo 4 · Reactividad y signals

Requisito: usar Signals para derivar el presupuesto disponible y la potencia, permitir reclutar y retirar héroes, y comparar las actualizaciones con React.

Archivo y símbolo: labs/signals/src/presupuesto.ts (crearPresupuesto); labs/signals/src/App.tsx (PanelSignals, PanelReact).

Prueba o captura: comprobé los controles de reclutar y retirar. El saldo, la potencia y los contadores de renders se actualizan en ambos paneles.

Qué aprendí / decisión propia: aprendí a derivar valores con computed sin sincronizarlos con useEffect. Signals resulta útil para valores derivados; Context y reducer, para compartir el equipo entre vistas.

Pendiente: ninguno.

## Módulo 6 · WebAssembly

Requisito: calcular la potencia del equipo con WebAssembly y JavaScript usando la misma fórmula, redondear al final y conservar un fallback si falla la carga de WASM.

Archivo y símbolo: wasm/potencia.wat (media); labs/vite/public/potencia.wasm; labs/vite/src/calcularPotencia.ts; integración en labs/vite/src/App.tsx.

Prueba o captura: instalé wabt, compilé el WAT y ejecuté npm run build. Comprobé la paridad para estadísticas cero, decimales y el ejemplo 60, 61, 61. En el navegador probé la carga WASM y el fallback JavaScript cuando la carga falla.

Qué aprendí / decisión propia: aprendí a usar WASM para calcular la media sin redondear y a comparar su resultado y su tiempo de carga con JavaScript, sin asumir que WASM siempre es más rápido.

Pendiente: ninguno.

## Módulo 6 · Performance web

Requisito: reutilizar e invalidar la carga del catálogo público, medir el rendimiento antes y después en condiciones repetibles, optimizar imágenes y revisar el bundle.

Archivo y símbolo: apps/web/lib/cacheCatalogo.ts (crearCacheCatalogo); apps/web/lib/catalogoPublico.ts (caché por página y registro de solicitudes); apps/web/app/catalogo/actions.ts (invalidación y recarga); apps/web/components/ActualizarCatalogo.tsx (botón Actualizar); apps/web/components/FiltrosCatalogo.tsx (next/image, tamaños y lazy loading); apps/web/next.config.ts (formatos de imagen); apps/web/package.json (script analyze); docs/performance.md (mediciones y análisis).

Prueba o captura: npm run build y npm run analyze completaron. En el navegador comprobé catálogo, imágenes y actualización manual. Las pruebas del helper cubrieron reutilización de cargas concurrentes, invalidación, reintento y protección ante una respuesta antigua. Lighthouse 13.7.0, perfil móvil y throttling simulado: tres corridas antes y tres después; las medianas de LCP fueron 2188 ms y 1650 ms, TBT 113 ms y 78 ms, y transferencia 166851 y 216036 bytes. El reporte del bundle muestra 10 rutas; `/catalogo` informa un bundle cliente de 618333 bytes (243659 comprimidos). Detalles y límites en `docs/performance.md`.

Qué aprendí / decisión propia: aprendí que una caché pública puede evitar solicitudes repetidas y que hay que invalidarla cuando se pide actualizar. También aprendí a comparar varias mediciones y a distinguir métricas de laboratorio como TBT de INP de campo.

Pendiente: ninguno.

## Módulo 6 · Desarrollo asistido por IA

Requisito: revisar propuestas de IA, validar una selección importada con una función propia y documentar tres usos, las pruebas y una sugerencia rechazada.

Archivo y símbolo: packages/dominio/normalizarIds.ts (normalizarIds); labs/vite/src/contexts/CatalogoContext.tsx (lectura y validación de IDs guardados); tests/normalizarIds.test.ts; docs/ia.md (registro de usos, revisión y propuesta rechazada).

Prueba o captura: el editor del taller mostró «Pruebas superadas» en tres grupos. `npx vitest run` pasó 8 pruebas y `npm run typecheck` terminó correctamente. En Edge guardé `[2,"2",0,-3,1.5,true,2,9]` en la selección local y recargué: la app conservó dos héroes, correspondientes a los IDs válidos 2 y 9.

Qué aprendí / decisión propia: aprendí a revisar las sugerencias de IA contra el contrato y a comprobarlas con casos límite antes de integrarlas. Rechacé `map(Number).filter(Boolean)` porque convierte strings y booleanos, y no elimina negativos, decimales ni duplicados.

Pendiente: ninguno.

## Módulo 6 · CI/CD y DevOps

Requisito: configurar un workflow que ejecute las comprobaciones del proyecto y condicionar la promoción a producción a que pase el check de GitHub Actions.

Archivo y símbolo: .github/workflows/ci.yml (workflow Calidad continua, job verificar); apps/web/.gitignore y apps/web/.env.example (archivo de entorno disponible para el build de Next.js).

Prueba o captura: GitHub Actions mostró una ejecución roja cuando faltaba .env.example y una verde después de corregirlo. En la configuración del proyecto de Vercel, Deployment Checks muestra `verificar` (GitHub) para Production.

Qué aprendí / decisión propia: aprendí que un error en un paso del workflow detiene los pasos siguientes y que Vercel puede esperar un check de GitHub antes de promover un despliegue a producción.

Pendiente: comprobar en una siguiente publicación que Vercel espera `verificar` antes de promover a Production. La configuración está visible, pero todavía no hay evidencia de una promoción posterior que demuestre el bloqueo.

## Módulo 6 · Despliegue en producción

Requisito: publicar la app Next.js en Vercel, configurar la URL de la API v2, comprobar el catálogo y la salud de la API, probar rutas y operaciones, y registrar el procedimiento de rollback.

Archivo y símbolo: `scripts/comprobarPublicacion.ts` (`comprobarPublicacion`); `package.json` (`check:publication`); `apps/web/lib/operaciones.ts` (operaciones de equipos); `docs/despliegue.md` (URL, variable, pruebas y estado del rollback).

Prueba o captura: el checker del taller pasó. `npm run check:publication -- https://final-project-heroes-hub.vercel.app/ https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/` devolvió `lista: true`, frontend `200`, API `200`. El build, lint y typecheck terminaron correctamente. En una sesión privada registré/inicié sesión, creé un equipo, lo consulté por ID, lo actualicé con PATCH y comprobé la lista actualizada; al salir, `/equipos` pidió iniciar sesión. Las rutas directas `/catalogo`, `/heroes/1`, `/ingresar`, `/equipos`, `/coordinacion` y `/formacion/1` respondieron `200` sin sesión.

Qué aprendí: aprendí a comprobar la app y la API con un script Node que devuelve ambos estados HTTP, y a probar operaciones autenticadas desde una sesión nueva. La sesión se conserva al navegar desde la app; abrir `/formacion/1` directamente reinició el estado en memoria.

Pendiente: ninguno.

## Módulo 6 · Profesionalización frontend

Requisito: mantener un índice único de los 29 temas con ruta, símbolo y comprobación, revisar que no falten entradas y documentar cómo se ejecuta el proyecto.

Archivo y símbolo: `packages/dominio/revisarEntrega.ts` (`revisarEntrega`); `tests/revisarEntrega.test.ts` (casos del contrato y lectura del índice); `README.md` (inicio y comandos); `docs/evidencias.md` (índice de 29 temas); `docs/defensa-y-revision.md` (guion y guía de revisión).

Prueba o captura: el comprobador del taller mostró **Pruebas superadas** para `revisarEntrega`. La función exige exactamente una evidencia por paso, valida que ruta, símbolo y prueba no estén vacíos, ignora números fuera del rango y devuelve los faltantes en orden. Vitest pasó 13 pruebas, incluida la comprobación de las 29 rutas del índice. Instalé desde cero los tres proyectos: en la raíz pasaron lint, typecheck, pruebas, build y `format:check`; en `apps/web`, lint y build; en `labs/signals`, typecheck y build. La revisión del README detectó que aún indicaba generar de nuevo Next.js y Signals; actualicé el texto para describir el clon actual. El chequeo de formato encontró archivos existentes sin formato; los formateé y luego todo el chequeo global pasó. Esta comprobación valida estructura y rutas, no confirma por sí sola que cada prueba descrita históricamente se haya ejecutado.

Qué aprendí / decisión propia: aprendí a usar un verificador automático para encontrar huecos y duplicados en la matriz, manteniendo la revisión humana para confirmar que cada prueba realmente demuestra el comportamiento.

Pendiente: ninguno.

## Índice comprobable de evidencias (1–29)

El verificador revisa la forma del índice y que las rutas existan. Las descripciones de prueba se mantienen vinculadas a las secciones de cada tema; una cadena escrita no demuestra por sí sola que la prueba se ejecutó.

| Paso | Ruta                                                         | Símbolo                                                                     | Prueba registrada                                                                                                           |
| ---: | ------------------------------------------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
|    1 | `package.json`                                               | `scripts`, `dependencies`                                                   | `npm install` y `npm run dev`; inicio de la app reportado en la sección de gestores de paquetes.                            |
|    2 | `labs/vite/src/components/tarjetaHero/TarjetaHero.tsx`       | `TarjetaHeroe`                                                              | Chrome local mostró el catálogo; Reclutar y retirar actualizaron el contador; el encabezado cambió por HMR; build correcto. |
|    3 | `packages/dominio/esquemas.ts`                               | `heroeSchema`, `catalogoSchema`                                             | Fixture con coste de tipo texto rechazado por Zod; la interfaz mostró el error.                                             |
|    4 | `packages/dominio/filtrar.ts`                                | `filtrarHeroes`                                                             | Pruebas del editor superadas y búsqueda comprobada en la interfaz.                                                          |
|    5 | `packages/dominio/resumir.ts`                                | `resumirEquipo`                                                             | Pruebas de equipo vacío, tres héroes y roles sin duplicados superadas.                                                      |
|    6 | `packages/dominio/reclutar.ts`                               | `reclutar`, `sumarCreditos`                                                 | Pruebas de inmutabilidad, duplicado, límite de cuatro y suma de costes superadas.                                           |
|    7 | `packages/dominio/etiqueta.ts`                               | `etiquetaMision`                                                            | Pruebas de valores por defecto, nombre vacío y presupuesto cero superadas; detalle dinámico comprobado.                     |
|    8 | `packages/dominio/cargar.ts`                                 | `cargarJSON`                                                                | Pruebas de respuesta 200, error HTTP y señal AbortController superadas.                                                     |
|    9 | `labs/vite/src/hooks/useCatalogo.ts`                         | `useCatalogo`                                                               | Carga, error, reintento y cancelación en Network comprobados.                                                               |
|   10 | `packages/dominio/equipoReducer.ts`                          | `equipoReducer`                                                             | Vitest comprobó añadir, retirar, vaciar, duplicados, máximo de cuatro e inmutabilidad.                                      |
|   11 | `packages/dominio/filtros.ts`                                | `serializarFiltros`                                                         | Pruebas de codificación de caracteres, filtros vacíos y aplicación en el formulario superadas.                              |
|   12 | `labs/vite/src/components/estadoCatalogo/estadoCatalogo.tsx` | `EstadoCatalogo`                                                            | Pruebas de carga, error, vacío, lista y callbacks superadas; integración reportada en el navegador.                         |
|   13 | `package.json`                                               | `dev`, `build`, `typecheck`, `lint`, `format:check`, `test`                 | Instalación limpia, lint, typecheck, Vitest, build y formato pasan, según la sección de tooling.                            |
|   14 | `tests/equipo.test.ts`                                       | `probarReducer`                                                             | Vitest reportó cuatro pruebas del reducer aprobadas; Vitest y Playwright están separados.                                   |
|   15 | `apps/web/components/EnlaceHeroe.tsx`                        | `rutaHeroe`, `EnlaceHeroe`                                                  | Build Next.js correcto; `/heroes/73` abrió y recargó; un ID inválido mostró no encontrado.                                  |
|   16 | `apps/web/lib/catalogoServidor.ts`                           | `cargarCatalogoServidor`                                                    | Build identificó `/catalogo` dinámica; catálogo y filtro fueron comprobados en el navegador.                                |
|   17 | `apps/web/lib/servicios.ts`                                  | `obtenerHeroes`, `obtenerHeroe`, `crearEquipo`                              | Build y comprobación local reportados para catálogo, paginación, detalle y flujo de equipo.                                 |
|   18 | `apps/web/lib/operaciones.ts`                                | doce métodos REST de equipos y asignaciones                                 | Build y operaciones de listar, consultar, crear, editar y eliminar reportadas en la aplicación.                             |
|   19 | `apps/web/lib/autenticacion.ts`                              | `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual`, `cerrarSesion` | Build y comprobaciones reportadas de sesión, reintento al fallar logout y rechazo de token revocado.                        |
|   20 | `apps/web/lib/formulario.ts`                                 | `equipoSchema`, `leerFormulario`                                            | Build; el formulario rechazó entradas inválidas y aceptó el envío válido reportado.                                         |
|   21 | `apps/web/lib/respuestaEquipo.ts`                            | `esEquipo`, `interpretarEquipo`                                             | Typecheck; respuesta válida, formato inválido, HTTP 401 y error de red comprobados según la evidencia.                      |
|   22 | `apps/web/lib/consultas.ts`                                  | `consultarMision`, `asignarEquipo`                                          | Integración GraphQL y `npx tsc --noEmit` reportados como correctos.                                                         |
|   23 | `labs/signals/src/presupuesto.ts`                            | `crearPresupuesto`                                                          | Controles de añadir y retirar; saldo, potencia y contadores de renders comprobados en el laboratorio.                       |
|   24 | `wasm/potencia.wat`                                          | `media`                                                                     | WAT compilado; paridad y fallback JavaScript comprobados con cero, decimales y ejemplo entero.                              |
|   25 | `apps/web/lib/cacheCatalogo.ts`                              | `crearCacheCatalogo`                                                        | Pruebas de deduplicación, invalidación, reintento y respuesta antigua; build, análisis y mediciones registrados.            |
|   26 | `packages/dominio/normalizarIds.ts`                          | `normalizarIds`                                                             | Pruebas del editor, ocho pruebas Vitest, typecheck y selección importada con IDs válidos 2 y 9 reportados.                  |
|   27 | `.github/workflows/ci.yml`                                   | `verificar`                                                                 | GitHub Actions tuvo una ejecución roja y otra verde; el check `verificar` aparece en Vercel Deployment Checks.              |
|   28 | `scripts/comprobarPublicacion.ts`                            | `comprobarPublicacion`                                                      | Checker devolvió frontend 200 y API 200; sesión, CRUD, logout y rutas directas probados según `docs/despliegue.md`.         |
|   29 | `packages/dominio/revisarEntrega.ts`                         | `revisarEntrega`                                                            | Vitest valida ausencias, campos vacíos, duplicados, rango 1–29 y el índice de 29 rutas existentes.                          |
