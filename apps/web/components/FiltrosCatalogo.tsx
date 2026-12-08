"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { EnlaceHeroe } from "./EnlaceHeroe";

// Recibe los datos cargados en el servidor y filtra los héroes en el navegador.
export function FiltrosCatalogo({ heroes }: { heroes: Heroe[] }) {
  // Guarda el texto que la persona escribe en el buscador.
  const [busqueda, setBusqueda] = useState("");

  // Actualiza los resultados sin volver a solicitar el catálogo al servidor.
  const heroesFiltrados = filtrarHeroes(heroes, busqueda);

  return (
    <section aria-labelledby="titulo-filtros-catalogo">
      <h2 id="titulo-filtros-catalogo">Buscar héroes</h2>

      <label htmlFor="buscar-heroe">Buscar por nombre</label>
      <input
        id="buscar-heroe"
        type="search"
        value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)}
      />

      {/* Anuncia cuántos resultados coinciden con la búsqueda. */}
      <p role="status" aria-live="polite">
        {heroesFiltrados.length} héroes encontrados
      </p>

      {heroesFiltrados.length === 0 ? (
        <p>Sin héroes que coincidan con la búsqueda.</p>
      ) : (
        <ul>
          {heroesFiltrados.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
