import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  // Normaliza la búsqueda para ignorar espacios exteriores y mayúsculas.
  const textoNormalizado = texto.trim().toLocaleLowerCase();

  // Conserva los héroes cuyo nombre contiene el texto buscado.
  // Si el texto está vacío, conserva todos.
  return heroes.filter((heroe) =>
    heroe.nombre.trim().toLocaleLowerCase().includes(textoNormalizado),
  );
};
