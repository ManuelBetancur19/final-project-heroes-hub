import type { Heroe } from "../../../packages/dominio/tipos";
import { API_NEXO } from "./config";

export type PaginaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
};

export type LugarAPI = { id: number; nombre: string };
export type PaginaLugares = {
  count: number;
  next: string | null;
  previous: string | null;
  results: LugarAPI[];
};

const API_BASE = API_NEXO.replace(/\/+$/, "");

type ErrorAPI = Error & { status: number; mensaje: string };
type Objeto = Record<string, unknown>;

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null;
}

// Conserva el mensaje que envía la API y añade el código HTTP al error.
async function leerError(respuesta: Response): Promise<ErrorAPI> {
  let cuerpo: unknown;

  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = null;
  }

  let mensaje = `Error HTTP ${respuesta.status}`;

  if (esObjeto(cuerpo)) {
    if (typeof cuerpo.mensaje === "string") {
      mensaje = cuerpo.mensaje;
    } else if (
      esObjeto(cuerpo.error) &&
      typeof cuerpo.error.mensaje === "string"
    ) {
      mensaje = cuerpo.error.mensaje;
    }
  }

  const error = new Error(mensaje) as ErrorAPI;
  error.status = respuesta.status;
  error.mensaje = mensaje;
  return error;
}

// Envía una petición y deja que los errores de red se propaguen sin ocultarlos.
async function solicitarJSON<T>(
  url: string,
  opciones?: RequestInit,
): Promise<T> {
  const respuesta = await fetch(url, { cache: "no-store", ...opciones });

  if (!respuesta.ok) {
    throw await leerError(respuesta);
  }

  return (await respuesta.json()) as T;
}

// Obtiene una página del catálogo público de héroes.
export function obtenerHeroes(pagina: number): Promise<PaginaHeroes> {
  if (!Number.isInteger(pagina) || pagina < 1) {
    throw new Error("El número de página debe ser un entero positivo");
  }

  const consulta = new URLSearchParams({ pagina: String(pagina) });
  return solicitarJSON<PaginaHeroes>(
    `${API_BASE}/heroes?${consulta.toString()}`,
  );
}

// Sigue los enlaces next de la API para formar con el catálogo completo sin asumir su tamaño.
export async function obtenerTodosHeroes(): Promise<Heroe[]> {
  const heroes: Heroe[] = [];
  const paginasVisitadas = new Set<number>();
  let pagina = 1;

  while (!paginasVisitadas.has(pagina)) {
    paginasVisitadas.add(pagina);
    const resultado = await obtenerHeroes(pagina);
    heroes.push(...resultado.results);
    if (!resultado.next) return heroes;

    const siguiente = new URL(resultado.next, `${API_BASE}/heroes`);
    const numeroSiguiente = Number(siguiente.searchParams.get("pagina"));
    if (!Number.isInteger(numeroSiguiente) || numeroSiguiente < 1) {
      throw new Error("La API devolvió un enlace de página inválido.");
    }
    pagina = numeroSiguiente;
  }

  throw new Error("La API devolvió un ciclo de páginas de héroes.");
}

// Obtiene los datos de un héroe para la ruta de detalle.
export function obtenerHeroe(id: number): Promise<Heroe> {
  if (!Number.isInteger(id) || id < 1) {
    throw new Error("El ID del héroe debe ser un entero positivo");
  }

  return solicitarJSON<Heroe>(`${API_BASE}/heroes/${id}`);
}

// Consulta los lugares reales para los formularios que crean misiones.
export function obtenerLugares(pagina = 1): Promise<PaginaLugares> {
  if (!Number.isInteger(pagina) || pagina < 1) {
    throw new Error("El número de página debe ser un entero positivo");
  }

  const consulta = new URLSearchParams({ pagina: String(pagina) });
  return solicitarJSON<PaginaLugares>(
    `${API_BASE}/lugares?${consulta.toString()}`,
  );
}
