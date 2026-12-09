# Despliegue en producción

## Publicación

- Proveedor: Vercel.
- Root Directory: `apps/web`.
- URL HTTPS: https://final-project-heroes-hub.vercel.app/
- Commit publicado: `e59302bd8303b1124a794a9f04c59dee080f4107`.
- Variable de entorno: `NEXT_PUBLIC_NEXO_API` (API v2; no contiene credenciales).

## Prueba de humo automatizada

Desde la raíz del repositorio:

```bash
npm run check:publication -- https://final-project-heroes-hub.vercel.app/ https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/
```

Resultado observado: `lista: true`, frontend `200`, API `200`. El script consulta `/catalogo` y `/salud` sin depender del CORS del navegador.

## Rutas, sesión y operaciones

- Solicitudes directas sin cookies de sesión a `/catalogo`, `/heroes/1`, `/ingresar`, `/equipos`, `/coordinacion` y `/formacion/1`: todas respondieron `200`.
- La ruta de equipos de esta app es `/equipos`; `/mis-equipos` no existe y responde `404`.
- Inicio de sesión con una cuenta temporal: correcto; la sesión se mostró en la interfaz y permitió llegar a `/equipos`.
- Crear equipo: correcto; la API devolvió el recurso y la lista se actualizó.
- Consultar equipo por ID: correcto; se recibió el equipo creado.
- Actualizar equipo con PATCH: correcto; la respuesta y la lista mostraron el nombre actualizado.
- El DELETE no se ejecutó; el equipo temporal se conserva por decisión de dejar el estado actual.
- Cerrar sesión: correcto; la app volvió a la portada y quitó el usuario de la cabecera.
- Acceso a `/equipos` después de salir: la vista pidió iniciar sesión y no mostró las operaciones.
- La cuenta temporal usada para la prueba queda registrada; la app no incluye una función de baja de cuentas.
- No se guardan alias ni claves en este documento.

La navegación directa a `/formacion/1` reinició el estado de sesión en memoria. La prueba continuó entrando a la formación desde la campaña dentro de la app, donde la sesión permaneció activa.

El build local de Next.js (`cd apps/web && npm run build`) terminó correctamente.

## Rollback

Procedimiento previsto: en Vercel, abrir **Deployments**, identificar el despliegue anterior estable y usar su acción **Promote to Production** (o **Rollback**, si ese es el nombre que muestra el panel). Abrir la URL pública para comprobar el resultado. Después, volver a promover el despliegue actual.

Vercel muestra una sola versión Production (`e59302b`), que es la actual, y un Preview listo del branch `feature/ci-cd`. La sección **Recently Deleted Deployments** está vacía. No hay una versión Production anterior que se pueda usar para el ensayo. No se promovió el Preview ni se cambió la producción.

Estado al cerrar: no quedan acciones solicitadas. El ensayo de rollback no se ejecutó porque Vercel no muestra una versión Production anterior adecuada para probar el cambio y la restauración. La producción actual no se modificó.
