import { API_NEXO } from "./config";

type ErrorAPI = Error & { status: number; mensaje: string };
type Objeto = Record<string, unknown>;

export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

export type MisionAPI = EntradaMision & { id: number };
export type PaginaMisiones = {
  count: number;
  next: string | null;
  previous: string | null;
  results: MisionAPI[];
};

const API_BASE = API_NEXO.replace(/\/+$/, "");

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null;
}

// Conserva el mensaje enviado por la API junto con el código HTTP.
async function crearErrorAPI(respuesta: Response): Promise<ErrorAPI> {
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

// Envía JSON con el token y propaga los errores de red sin ocultarlos.
async function solicitarJSON<T>(
  ruta: string,
  token: string,
  opciones: RequestInit = {},
): Promise<T> {
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    cache: "no-store",
    ...opciones,
    headers: {
      ...opciones.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!respuesta.ok) {
    throw await crearErrorAPI(respuesta);
  }

  // Una respuesta 204 termina correctamente, aunque no tenga cuerpo JSON.
  if (respuesta.status === 204) {
    return undefined as T;
  }

  return (await respuesta.json()) as T;
}

// Envía DELETE y devuelve undefined sin intentar leer un cuerpo.
async function eliminarRecurso(
  ruta: string,
  token: string,
): Promise<undefined> {
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    method: "DELETE",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!respuesta.ok) {
    throw await crearErrorAPI(respuesta);
  }

  return undefined;
}

// Lista los equipos de la cuenta autenticada.
export function listarEquipos(token: string): Promise<unknown[]> {
  return solicitarJSON<unknown[]>("/equipos", token);
}

// Consulta un equipo por su ID.
export function obtenerEquipo(token: string, id: number): Promise<unknown> {
  return solicitarJSON<unknown>(`/equipos/${id}`, token);
}

// Crea un equipo con los datos recibidos.
export function crearEquipo(
  token: string,
  datos: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>("/equipos", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

// Reemplaza todos los campos de un equipo.
export function reemplazarEquipo(
  token: string,
  id: number,
  datos: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>(`/equipos/${id}`, token, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

// Actualiza solo los campos incluidos en el objeto.
export function actualizarEquipo(
  token: string,
  id: number,
  cambios: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>(`/equipos/${id}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cambios),
  });
}

// Elimina un equipo sin leer la respuesta.
export function eliminarEquipo(token: string, id: number): Promise<undefined> {
  return eliminarRecurso(`/equipos/${id}`, token);
}

// Lista las asignaciones de la cuenta autenticada.
export function listarAsignaciones(token: string): Promise<unknown[]> {
  return solicitarJSON<unknown[]>("/asignaciones", token);
}

// Consulta una asignación por su ID.
export function obtenerAsignacion(token: string, id: number): Promise<unknown> {
  return solicitarJSON<unknown>(`/asignaciones/${id}`, token);
}

// Crea una asignación con los datos recibidos.
export function crearAsignacion(
  token: string,
  datos: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>("/asignaciones", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

// Reemplaza todos los campos de una asignación.
export function reemplazarAsignacion(
  token: string,
  id: number,
  datos: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>(`/asignaciones/${id}`, token, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

// Actualiza solo los campos incluidos en el objeto.
export function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Record<string, unknown>,
): Promise<unknown> {
  return solicitarJSON<unknown>(`/asignaciones/${id}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cambios),
  });
}

// Elimina una asignación sin leer la respuesta.
export function eliminarAsignacion(
  token: string,
  id: number,
): Promise<undefined> {
  return eliminarRecurso(`/asignaciones/${id}`, token);
}

// Lista misiones comunes y las publicadas por la cuenta coordinadora autenticada.
export function listarMisiones(
  token: string,
  pagina = 1,
): Promise<PaginaMisiones> {
  if (!Number.isInteger(pagina) || pagina < 1) {
    throw new Error("El número de página debe ser un entero positivo");
  }
  const consulta = new URLSearchParams({ pagina: String(pagina) });
  return solicitarJSON<PaginaMisiones>(
    `/misiones?${consulta.toString()}`,
    token,
  );
}

// Recorre todas las páginas; la API puede mezclar misiones comunes y propias.
export async function listarTodasMisiones(token: string): Promise<MisionAPI[]> {
  const misiones: MisionAPI[] = [];
  const visitadas = new Set<number>();
  let pagina = 1;

  while (!visitadas.has(pagina)) {
    visitadas.add(pagina);
    const respuesta = await listarMisiones(token, pagina);
    misiones.push(...respuesta.results);

    if (!respuesta.next) return misiones;

    const siguiente = new URL(respuesta.next, `${API_BASE}/misiones`);
    const numero = Number(siguiente.searchParams.get("pagina"));
    if (!Number.isInteger(numero) || numero < 1) {
      throw new Error("La API devolvió una página de misiones inválida.");
    }
    pagina = numero;
  }

  throw new Error("La API devolvió un ciclo de páginas de misiones.");
}

// La API confirma el rol de coordinador y valida la sesión en cada publicación.
export function crearMision(
  token: string,
  datos: EntradaMision,
): Promise<unknown> {
  return solicitarJSON<unknown>("/misiones", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}
