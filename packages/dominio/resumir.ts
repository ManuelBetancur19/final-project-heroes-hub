import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  // Suma el coste de todos los héroes del equipo.
  const coste = equipo.reduce(
    (total, heroe) => total + heroe.coste,
    0
  );

  // Suma las tres estadísticas de cada héroe.
  const sumaEstadisticas = equipo.reduce(
    (total, heroe) =>
      total + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
    0
  );

  // Divide la suma entre tres y redondea al final.
  const potencia = Math.round(sumaEstadisticas / 3);

  // Obtiene los roles y elimina los repetidos con Set.
  const roles = [...new Set(equipo.map((heroe) => heroe.rol))];

  return { coste, potencia, roles };
}