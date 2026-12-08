import { API_NEXO } from "./config";

export type Credenciales = { usuario: string; clave: string };
export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

type ErrorAPI = Error & { status: number; mensaje: string };
type Objeto = Record<string, unknown>;

const API_BASE = API_NEXO.replace(/\/+$/, "");

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null;
}

// Conserva el mensaje que envía la API y adjunta su estado HTTP.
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

// Envía credenciales y devuelve la sesión que crea la API.
async function enviarCredenciales(
  ruta: string,
  datos: Credenciales,
): Promise<Sesion> {
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    throw await crearErrorAPI(respuesta);
  }

  return (await respuesta.json()) as Sesion;
}

// Registra una cuenta; el rol lo asigna el backend.
export function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return enviarCredenciales("/auth/registro", datos);
}

// Inicia sesión con una cuenta existente.
export function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return enviarCredenciales("/auth/login", datos);
}

// Consulta al usuario asociado con el token de sesión.
export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const respuesta = await fetch(`${API_BASE}/auth/me`, {
    method: "GET",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!respuesta.ok) {
    throw await crearErrorAPI(respuesta);
  }

  return (await respuesta.json()) as Usuario;
}

// Cierra la sesión; la respuesta 204 no tiene cuerpo que leer.
export async function cerrarSesion(token: string): Promise<void> {
  const respuesta = await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!respuesta.ok) {
    throw await crearErrorAPI(respuesta);
  }
}
