// Comprueba el catálogo público desplegado y el endpoint de salud de la API.
export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{
  lista: boolean;
  frontend: number | null;
  api: number | null;
}> {
  // Quita barras finales para no construir rutas con doble barra.
  const baseFrontend = frontend.replace(/\/+$/, "");
  const baseApi = api.replace(/\/+$/, "");

  // Devuelve el status HTTP o null si fetch falla por red.
  async function consultarEstado(url: string): Promise<number | null> {
    try {
      const respuesta = await fetch(url);
      return respuesta.status;
    } catch {
      return null;
    }
  }

  // Las comprobaciones son independientes: un fallo no cancela la otra.
  const [estadoFrontend, estadoApi] = await Promise.all([
    consultarEstado(`${baseFrontend}/catalogo`),
    consultarEstado(`${baseApi}/salud`),
  ]);

  // Solo se considera lista la publicación si ambas rutas responden 200.
  return {
    lista: estadoFrontend === 200 && estadoApi === 200,
    frontend: estadoFrontend,
    api: estadoApi,
  };
}

// Permite ejecutar el comprobador directamente desde npm con dos URLs.
const archivoEjecutado = process.argv[1]?.replace(/\\/g, "/");
if (archivoEjecutado?.endsWith("/scripts/comprobarPublicacion.ts")) {
  const [frontend, api] = process.argv.slice(2);

  if (!frontend || !api) {
    console.error(
      "Uso: npm run check:publication -- <URL-frontend> <URL-api-v2>",
    );
    process.exitCode = 1;
  } else {
    comprobarPublicacion(frontend, api)
      .then((resultado) => {
        console.log(JSON.stringify(resultado, null, 2));
        if (!resultado.lista) process.exitCode = 1;
      })
      .catch((error: unknown) => {
        console.error("No se pudo ejecutar la comprobación:", error);
        process.exitCode = 1;
      });
  }
}
