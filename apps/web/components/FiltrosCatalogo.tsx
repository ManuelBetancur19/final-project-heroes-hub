"use client";

import { useState } from "react";
import Image from "next/image";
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
        <ul className="tarjetas-catalogo">
          {heroesFiltrados.map((heroe) => (
            <li className="tarjeta-catalogo" key={heroe.id}>
              {heroe.arte ? (
                <div className="marco-retrato" aria-hidden="true">
                  <Image
                    src={heroe.arte.retrato}
                    alt=""
                    width={heroe.arte.columnas * 160}
                    height={heroe.arte.filas * 160}
                    sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 320px"
                    loading="lazy"
                    style={{
                      position: "absolute",
                      width: `${heroe.arte.columnas * 100}%`,
                      height: `${heroe.arte.filas * 100}%`,
                      maxWidth: "none",
                      left: `-${heroe.arte.columna * 100}%`,
                      top: `-${heroe.arte.fila * 100}%`,
                      objectFit: "fill",
                    }}
                  />
                </div>
              ) : (
                <div className="marco-retrato sin-retrato" aria-hidden="true">
                  Retrato no disponible
                </div>
              )}
              <div className="datos-heroe">
                <EnlaceHeroe heroe={heroe} />
                <p>{heroe.rol}</p>
                <p>{heroe.coste} créditos</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
