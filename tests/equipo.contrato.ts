// Describe la forma del reducer que se va a probar.
type ReducerEquipo = (
  estado: number[],
  accion: { tipo: string; id?: number }
) => number[];

// Compara dos listas para comprobar el resultado de cada acción.
function listasIguales(actual: number[], esperado: number[]): boolean {
  return (
    actual.length === esperado.length &&
    actual.every((id, indice) => id === esperado[indice])
  );
}

export function probarReducer(reducer: ReducerEquipo): boolean {
  // Ejecuta un caso y comprueba que el estado original no haya cambiado.
  const probarCaso = (
    estado: number[],
    accion: { tipo: string; id?: number },
    esperado: number[]
  ): boolean => {
    const copiaOriginal = [...estado];
    const resultado = reducer(estado, accion);

    return (
      Array.isArray(resultado) &&
      listasIguales(resultado, esperado) &&
      listasIguales(estado, copiaOriginal)
    );
  };

  try {
    // Comprueba añadir, retirar y vaciar.
    const operacionesBasicas =
      probarCaso([1, 2], { tipo: "añadir", id: 3 }, [1, 2, 3]) &&
      probarCaso([1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]) &&
      probarCaso([1, 2, 3], { tipo: "vaciar" }, []);

    // Comprueba que no se agreguen IDs repetidos ni un quinto integrante.
    const limitesDelEquipo =
      probarCaso([1, 2], { tipo: "añadir", id: 2 }, [1, 2]) &&
      probarCaso(
        [1, 2, 3, 4],
        { tipo: "añadir", id: 5 },
        [1, 2, 3, 4]
      );

    return operacionesBasicas && limitesDelEquipo;
  } catch {
    // Si el reducer lanza un error, no cumple el contrato.
    return false;
  }
}
