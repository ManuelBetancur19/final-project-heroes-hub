import { crearCacheCatalogo } from "./cacheCatalogo";
import { obtenerHeroes, type PaginaHeroes } from "./servicios";

type CachePagina = {
  obtener: () => Promise<PaginaHeroes>;
  invalidar: () => void;
};

// Cada página pública tiene su propia caché para no mezclar sus resultados.
const cachesPorPagina = new Map<number, CachePagina>();
let numeroSolicitud = 0;

function cacheDePagina(pagina: number): CachePagina {
  const existente = cachesPorPagina.get(pagina);
  if (existente) return existente;

  const cache = crearCacheCatalogo(async () => {
    const solicitud = ++numeroSolicitud;
    const inicio = performance.now();
    console.info(
      `[catálogo] solicitud ${solicitud}, página ${pagina}: iniciada`,
    );

    try {
      const datos = await obtenerHeroes(pagina);
      const duracion = performance.now() - inicio;
      console.info(
        `[catálogo] solicitud ${solicitud}, página ${pagina}: ${duracion.toFixed(2)} ms`,
      );
      return datos;
    } catch (error) {
      const duracion = performance.now() - inicio;
      console.error(
        `[catálogo] solicitud ${solicitud}, página ${pagina}: falló tras ${duracion.toFixed(2)} ms`,
        error,
      );
      throw error;
    }
  });

  cachesPorPagina.set(pagina, cache);
  return cache;
}

// Reutiliza la respuesta pública o la petición pendiente de esa página.
export function obtenerCatalogoPublico(pagina: number): Promise<PaginaHeroes> {
  return cacheDePagina(pagina).obtener();
}

// Invalida solo la página indicada; la próxima lectura volverá a consultar la API.
export function invalidarCatalogoPublico(pagina: number): void {
  cachesPorPagina.get(pagina)?.invalidar();
}
