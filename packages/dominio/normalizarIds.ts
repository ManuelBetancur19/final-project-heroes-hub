// Acepta solo IDs numéricos enteros mayores que cero, sin repetirlos.
export function normalizarIds(valor: unknown): number[] {
  // Si el dato importado no es un arreglo, no hay IDs que conservar.
  if (!Array.isArray(valor)) {
    return [];
  }

  const idsValidos: number[] = [];
  const idsVistos = new Set<number>();

  // Crea una lista nueva; no modifica el dato original.
  for (const id of valor) {
    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      id <= 0 ||
      idsVistos.has(id)
    ) {
      continue;
    }

    idsVistos.add(id);
    idsValidos.push(id);
  }

  return idsValidos;
}
