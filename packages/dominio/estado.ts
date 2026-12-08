// Representa los posibles estados de una carga.
// T indica el tipo de datos disponible cuando la carga termina bien.
export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; datos: T };

// Comprueba si un valor es un objeto y se lo indica a TypeScript.
export function esObjeto(
  valor: unknown
): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}