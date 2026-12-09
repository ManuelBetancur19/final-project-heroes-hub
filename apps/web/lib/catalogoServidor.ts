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

type Objeto = Record<string, unknown>;

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export type MisionCatalogo = {
  id: number;
  nombre: string;
  lugarId: number;
  riesgo?: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
  descripcion?: string;
};

export type LugarCatalogo = { id: number; nombre: string };

export type DatosCampana = {
  agentes: number;
  misiones: MisionCatalogo[];
  lugares: LugarCatalogo[];
};

function esMisionCatalogo(valor: unknown): valor is MisionCatalogo {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    valor.id > 0 &&
    typeof valor.nombre === "string" &&
    typeof valor.lugarId === "number" &&
    Number.isInteger(valor.lugarId) &&
    valor.lugarId > 0 &&
    (valor.riesgo === undefined || typeof valor.riesgo === "string") &&
    typeof valor.presupuesto === "number" &&
    Number.isFinite(valor.presupuesto) &&
    typeof valor.objetivo === "number" &&
    Number.isFinite(valor.objetivo) &&
    Array.isArray(valor.rolesRequeridos) &&
    valor.rolesRequeridos.every((rol) => typeof rol === "string") &&
    (valor.descripcion === undefined || typeof valor.descripcion === "string")
  );
}

function esLugarCatalogo(valor: unknown): valor is LugarCatalogo {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    typeof valor.nombre === "string"
  );
}

// Carga y valida las listas públicas que necesita la portada y las tarjetas.
export async function cargarDatosCampana(api: string): Promise<DatosCampana> {
  const apiNormalizada = api.replace(/\/+$/, "");
  const respuesta = await fetch(`${apiNormalizada}/catalogo`, {
    // La campaña depende de un servicio externo: se consulta en runtime para
    // que el build no necesite que la API docente esté disponible.
    cache: "no-store",
  });

  if (!respuesta.ok) {
    const error = new Error(
      `Error al cargar el catálogo de misiones: ${respuesta.status}`,
    ) as Error & { status: number };
    error.status = respuesta.status;
    throw error;
  }

  const datos: unknown = await respuesta.json();
  if (!esObjeto(datos)) {
    throw new Error("La respuesta del catálogo no es un objeto válido.");
  }

  if (
    !Array.isArray(datos.heroes) ||
    !Array.isArray(datos.misiones) ||
    !Array.isArray(datos.lugares) ||
    !datos.misiones.every(esMisionCatalogo) ||
    !datos.lugares.every(esLugarCatalogo)
  ) {
    throw new Error("La respuesta del catálogo tiene un formato inválido.");
  }

  return {
    agentes: datos.heroes.length,
    misiones: datos.misiones,
    lugares: datos.lugares,
  };
}
