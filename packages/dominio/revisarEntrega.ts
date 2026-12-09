/** Una evidencia asociada a uno de los 29 temas del reto. */
export type EvidenciaEntrega = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

/** Resultado de revisar la cobertura y los datos mínimos de cada evidencia. */
export type ResultadoRevision = {
  lista: boolean;
  faltantes: number[];
};

/**
 * Comprueba que cada paso del 1 al 29 tenga exactamente una evidencia completa.
 * Los pasos repetidos o con campos vacíos se consideran faltantes; los números
 * fuera del rango del reto se ignoran.
 */
export function revisarEntrega(
  evidencias: EvidenciaEntrega[],
): ResultadoRevision {
  const porPaso = new Map<number, EvidenciaEntrega[]>();

  for (const evidencia of evidencias) {
    if (
      !evidencia ||
      !Number.isInteger(evidencia.paso) ||
      evidencia.paso < 1 ||
      evidencia.paso > 29
    ) {
      continue;
    }

    const grupo = porPaso.get(evidencia.paso) ?? [];
    grupo.push(evidencia);
    porPaso.set(evidencia.paso, grupo);
  }

  const faltantes: number[] = [];

  for (let paso = 1; paso <= 29; paso += 1) {
    const grupo = porPaso.get(paso) ?? [];
    const [evidencia] = grupo;
    const completa =
      grupo.length === 1 &&
      evidencia !== undefined &&
      typeof evidencia.ruta === "string" &&
      evidencia.ruta.trim().length > 0 &&
      typeof evidencia.simbolo === "string" &&
      evidencia.simbolo.trim().length > 0 &&
      typeof evidencia.prueba === "string" &&
      evidencia.prueba.trim().length > 0;

    if (!completa) faltantes.push(paso);
  }

  return { lista: faltantes.length === 0, faltantes };
}
