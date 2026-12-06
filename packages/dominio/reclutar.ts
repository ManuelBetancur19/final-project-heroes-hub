import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
    // Comprueba si ya existe un héroe con el mismo ID.
    const yaExiste = equipo.some(integrante => integrante.id === heroe.id);

    // Si está repetido o el equipo está completo, conserva el equipo actual.
    if (yaExiste || equipo.length >= 4) {
        return equipo;
    }

    // Crea un arreglo nuevo con los integrantes y el héroe reclutado.
    return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
    // Suma todos los costes, empezando desde 0.
    return costes.reduce((total, coste) => total + coste, 0);
}