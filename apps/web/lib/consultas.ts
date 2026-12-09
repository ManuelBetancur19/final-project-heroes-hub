import { API_NEXO } from "./config";

export type MisionGraphQL = {
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  lugar: { nombre: string };
  heroes: { id: number; nombre: string; rol: string }[];
};

export type AsignacionGraphQL = {
  id: number;
  equipoId: number;
  misionId: number;
};

type Objeto = Record<string, unknown>;
type ErrorHTTP = Error & { status: number; mensaje: string };
type ErrorGraphQL = Error & { tipo: "graphql" };

const API_GRAPHQL = `${API_NEXO.replace(/\/+$/, "")}/graphql`;

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

// Recoge los mensajes GraphQL enviados en la propiedad errors.
function mensajesGraphQL(valor: unknown): string[] {
  if (!esObjeto(valor) || !Array.isArray(valor.errors)) return [];

  return valor.errors
    .filter(esObjeto)
    .map((error) => error.message)
    .filter((mensaje): mensaje is string => typeof mensaje === "string");
}

function statusGraphQL(valor: unknown): number | null {
  if (!esObjeto(valor) || !Array.isArray(valor.errors)) return null;
  for (const error of valor.errors) {
    if (!esObjeto(error) || !esObjeto(error.extensions)) continue;
    const status = error.extensions.status;
    if (typeof status === "number" && Number.isInteger(status)) return status;
  }
  return null;
}

function crearErrorGraphQL(mensaje: string): ErrorGraphQL {
  return Object.assign(new Error(mensaje), { tipo: "graphql" as const });
}

// Valida el transporte y devuelve únicamente el objeto data.
async function enviarGraphQL(
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<unknown> {
  const respuesta = await fetch(API_GRAPHQL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  let cuerpo: unknown;

  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = null;
  }

  if (!respuesta.ok) {
    const mensaje =
      mensajesGraphQL(cuerpo)[0] ??
      (esObjeto(cuerpo) && typeof cuerpo.mensaje === "string"
        ? cuerpo.mensaje
        : `Error HTTP ${respuesta.status}`);
    const error: ErrorHTTP = Object.assign(new Error(mensaje), {
      status: respuesta.status,
      mensaje,
    });
    throw error;
  }

  const errores = mensajesGraphQL(cuerpo);
  if (errores.length > 0 && statusGraphQL(cuerpo) !== null) {
    const status = statusGraphQL(cuerpo)!;
    const mensaje = errores.join("; ");
    const error: ErrorHTTP = Object.assign(new Error(mensaje), {
      status,
      mensaje,
    });
    throw error;
  }
  if (errores.length > 0) {
    throw crearErrorGraphQL(errores.join("; "));
  }

  if (!esObjeto(cuerpo) || !("data" in cuerpo)) {
    throw new Error("La respuesta GraphQL no contiene data.");
  }

  return cuerpo.data;
}

function esMision(valor: unknown): valor is MisionGraphQL {
  if (
    !esObjeto(valor) ||
    !esObjeto(valor.lugar) ||
    !Array.isArray(valor.heroes)
  ) {
    return false;
  }

  return (
    typeof valor.nombre === "string" &&
    typeof valor.presupuesto === "number" &&
    Number.isFinite(valor.presupuesto) &&
    typeof valor.objetivo === "number" &&
    Number.isFinite(valor.objetivo) &&
    Array.isArray(valor.rolesRequeridos) &&
    valor.rolesRequeridos.every((rol) => typeof rol === "string") &&
    typeof valor.lugar.nombre === "string" &&
    valor.heroes.every(
      (heroe) =>
        esObjeto(heroe) &&
        typeof heroe.id === "number" &&
        Number.isInteger(heroe.id) &&
        typeof heroe.nombre === "string" &&
        typeof heroe.rol === "string",
    )
  );
}

// Consulta el nombre, el lugar y los héroes de una misión.
export async function consultarMision(
  id: number,
): Promise<MisionGraphQL | null> {
  const query = `
    query ConsultarMision($id: Int!) {
      mision(id: $id) {
        nombre
        presupuesto
        objetivo
        rolesRequeridos
        lugar { nombre }
        heroes { id nombre rol }
      }
    }
  `;

  const datos = await enviarGraphQL(query, { id });

  if (!esObjeto(datos) || !("mision" in datos)) {
    throw new Error("La respuesta GraphQL no contiene la misión.");
  }
  if (datos.mision === null) return null;
  if (!esMision(datos.mision)) {
    throw new Error("La respuesta de la misión tiene un formato inválido.");
  }

  return datos.mision;
}

function esAsignacion(valor: unknown): valor is AsignacionGraphQL {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    typeof valor.equipoId === "number" &&
    Number.isInteger(valor.equipoId) &&
    typeof valor.misionId === "number" &&
    Number.isInteger(valor.misionId)
  );
}

// Asigna un equipo a una misión con autorización Bearer.
export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionGraphQL> {
  const query = `
    mutation AsignarEquipo($input: AsignarInput!) {
      asignarEquipo(input: $input) {
        id
        equipoId
        misionId
      }
    }
  `;

  const datos = await enviarGraphQL(query, { input }, token);

  if (!esObjeto(datos) || !esAsignacion(datos.asignarEquipo)) {
    throw new Error("La respuesta de la asignación tiene un formato inválido.");
  }

  return datos.asignarEquipo;
}
