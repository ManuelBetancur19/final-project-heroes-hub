// Consulta el catálogo desde un componente de servidor de Next.js.
export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  // Quita las barras finales para construir una sola ruta /catalogo.
  const apiNormalizada = api.replace(/\/+$/, "");

  // Evita usar una respuesta guardada en caché para esta petición.
  const respuesta = await fetch(`${apiNormalizada}/catalogo`, {
    method: "GET",
    cache: "no-store",
  });

  // Si la API responde con error, incluye su código HTTP en el error.
  if (!respuesta.ok) {
    const error = new Error(
      `Error al cargar el catálogo: ${respuesta.status}`,
    ) as Error & { status: number };

    error.status = respuesta.status;
    throw error;
  }

  // Devuelve el JSON recibido; los errores de red se propagan sin ocultarlos.
  const datos: unknown = await respuesta.json();
  return datos;
}
