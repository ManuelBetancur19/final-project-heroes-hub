export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

type Objeto = Record<string, unknown>;

// Comprueba que el valor sea un objeto simple y no null ni un arreglo.
function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

// Valida un ID o integrante entero y positivo.
function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

// Valida importes y puntuaciones numéricas no negativas y finitas.
function esNumeroNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

// Comprueba en ejecución todos los campos requeridos del equipo.
export function esEquipo(valor: unknown): valor is Equipo {
  if (!esObjeto(valor)) return false;

  return (
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroNoNegativo(valor.coste) &&
    esNumeroNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every((rol) => typeof rol === "string")
  );
}

// Devuelve el equipo tipado o un mensaje claro si la respuesta no cumple el contrato.
export function interpretarEquipo(
  valor: unknown,
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }

  return { ok: false, error: "Respuesta inválida" };
}
