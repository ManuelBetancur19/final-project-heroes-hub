import type { Heroe } from "../../../packages/dominio/tipos";
import { API_NEXO } from "./config";

export type EntradaEquipo = { nombre: string; integrantes: number[] };

export type PaginaHeroes = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Heroe[];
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
    } else if (esObjeto(cuerpo.error) && typeof cuerpo.error.mensaje === "string") {
      mensaje = cuerpo.error.mensaje;
    }
  }

  const error = new Error(mensaje) as ErrorAPI;
  error.status = respuesta.status;
  error.mensaje = mensaje;
  return error;
}

// Envía una petición y deja que los errores de red se propaguen sin ocultarlos.
async function solicitarJSON<T>(url: string, opciones?: RequestInit): Promise<T> {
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
  return solicitarJSON<PaginaHeroes>(`${API_BASE}/heroes?${consulta.toString()}`);
}

// Obtiene los datos de un héroe para la ruta de detalle.
export function obtenerHeroe(id: number): Promise<Heroe> {
  if (!Number.isInteger(id) || id < 1) {
    throw new Error("El ID del héroe debe ser un entero positivo");
  }

  return solicitarJSON<Heroe>(`${API_BASE}/heroes/${id}`);
}

// Guarda un equipo y envía la sesión en el encabezado de autorización.
export function crearEquipo(token: string, datos: EntradaEquipo): Promise<unknown> {
  return solicitarJSON<unknown>(`${API_BASE}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
}
