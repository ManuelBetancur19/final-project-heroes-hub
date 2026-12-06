// Describe las acciones disponibles para modificar el equipo.
export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

// Actualiza la lista de IDs sin modificar el arreglo recibido.
export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      // Evita agregar IDs repetidos o superar el límite de cuatro integrantes.
      if (estado.includes(accion.id) || estado.length >= 4) {
        return estado;
      }

      // Devuelve un arreglo nuevo con el héroe agregado.
      return [...estado, accion.id];

    case "retirar":
      // Devuelve un arreglo nuevo sin el ID indicado.
      return estado.filter((id) => id !== accion.id);

    case "vaciar":
      // Deja el equipo sin integrantes.
      return [];

    default:
      return estado;
  }
}
