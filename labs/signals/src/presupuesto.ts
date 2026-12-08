import { computed, signal } from "@preact/signals-core";

// Crea señales nuevas para que cada presupuesto mantenga sus propios costes.
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);

  // Deriva el saldo restando del límite la suma actual de costes.
  const disponible = computed(
    () => limite - costes.value.reduce((total, coste) => total + coste, 0),
  );

  // Añade un coste creando un array nuevo, sin mutar el anterior.
  function añadir(coste: number) {
    costes.value = [...costes.value, coste];
  }

  // Elimina el coste que ocupa el índice recibido, sin mutar el array.
  function retirar(indice: number) {
    costes.value = costes.value.filter((_, posicion) => posicion !== indice);
  }

  return { costes, disponible, añadir, retirar };
}
