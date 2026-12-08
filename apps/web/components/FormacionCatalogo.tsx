"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { PanelEquipo } from "./PanelEquipo";

// Permite buscar y seleccionar héroes; el panel comparte los mismos IDs.
export function FormacionCatalogo({
  heroes,
  misionId,
}: {
  heroes: Heroe[];
  misionId: number;
}) {
  const [busqueda, setBusqueda] = useState("");
  const visibles = filtrarHeroes(heroes, busqueda);

  return (
    <div className="dos-columnas">
      <section aria-label="Héroes disponibles">
        <label htmlFor="buscar-formacion">Buscar héroe</label>
        <input
          id="buscar-formacion"
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <p role="status">{visibles.length} héroes encontrados</p>
        {visibles.length === 0 ? (
          <p>Sin héroes que coincidan con la búsqueda.</p>
        ) : (
          <div className="catalogo">
            {visibles.map((heroe) => (
              <TarjetaHeroe key={heroe.id} heroe={heroe} />
            ))}
          </div>
        )}
      </section>
      <PanelEquipo misionId={misionId} heroes={heroes} />
    </div>
  );
}
