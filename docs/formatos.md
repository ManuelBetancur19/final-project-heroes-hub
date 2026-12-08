# Formatos de intercambio

Esta nota describe cómo se validan los datos del catálogo y los filtros en el laboratorio Vite.

## JSON del catálogo

- `labs/vite/src/hooks/useCatalogo.ts` recibe el JSON como `unknown` mediante `cargarJSON<unknown>`.
- `packages/dominio/esquemas.ts` valida el objeto con `catalogoSchema.safeParse` antes de guardar los héroes en estado.
- El esquema comprueba los tipos de los campos del héroe y que `heroes` sea una lista. Si la respuesta no cumple, se muestra el error de catálogo inválido.
- El esquema no define límites propios para el tamaño de la respuesta ni para la longitud de los textos. Solo valida la forma y los tipos descritos.

## Filtros en la URL

- `packages/dominio/filtros.ts` crea la consulta con `URLSearchParams`, con las claves `nombre` y `rol`.
- `labs/vite/src/App.tsx` lee esos parámetros al iniciar y al volver con los controles atrás o adelante del navegador.
- Los valores vacíos se permiten; los caracteres especiales se codifican al crear el enlace para compartir.
- La aplicación no establece un límite de longitud para la URL. Los límites prácticos dependen del navegador y del servidor.

## FormData del formulario

- El formulario de filtros en `labs/vite/src/App.tsx` asigna `name="nombre"` y `name="rol"` a sus controles.
- Al enviarlo, `aplicarFiltros` lee los valores con `new FormData(formulario)` y `get`. Comprueba que ambos sean `string` antes de aplicarlos; así no acepta archivos ni campos ausentes como texto.
- Se aceptan cadenas vacías para poder quitar los filtros. El formulario no carga archivos y no define un máximo propio de caracteres.

El formulario solo aplica filtros en el cliente; no envía esos datos a un servidor.
