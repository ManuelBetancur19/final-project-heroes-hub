// Describe las acciones disponibles para modificar el equipo.
export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "cargar"; ids: number[] }
  | { tipo: "vaciar" };

// Límite compartido por el reducer y las pantallas que explican el equipo.
export const MAX_HEROES_EQUIPO = 4;

// Actualiza la lista de IDs sin modificar el arreglo recibido.
export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      // Evita agregar IDs repetidos o superar el límite del equipo.
      if (estado.includes(accion.id) || estado.length >= MAX_HEROES_EQUIPO) {
        return estado;
      }

      // Devuelve un arreglo nuevo con el héroe agregado.
      return [...estado, accion.id];

    case "retirar":
      // Devuelve un arreglo nuevo sin el ID indicado.
      return estado.filter((id) => id !== accion.id);

    case "cargar":
      // Reemplaza la selección actual con IDs válidos, únicos y dentro del límite.
      return [
        ...new Set(accion.ids.filter((id) => Number.isInteger(id) && id > 0)),
      ].slice(0, MAX_HEROES_EQUIPO);

    case "vaciar":
      // Deja el equipo sin integrantes.
      return [];

    default:
      return estado;
  }
}
