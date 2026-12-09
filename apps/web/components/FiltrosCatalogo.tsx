"use client";

import { useMemo, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { RetratoHeroe } from "./RetratoHeroe";
import { ExpedienteHeroe } from "./ExpedienteHeroe";
import styles from "./FiltrosCatalogo.module.css";

type Orden = "nombre" | "coste" | "potencia";

// Ordena y filtra la página actual con los valores recibidos de la API.
export function FiltrosCatalogo({ heroes }: { heroes: Heroe[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [rolActivo, setRolActivo] = useState("Todos");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [heroeAbierto, setHeroeAbierto] = useState<Heroe | null>(null);

  const roles = useMemo(
    () => [...new Set(heroes.map((heroe) => heroe.rol))],
    [heroes],
  );

  const heroesFiltrados = useMemo(() => {
    const consulta = busqueda.trim().toLocaleLowerCase();
    const resultado = heroes.filter((heroe) => {
      const coincideTexto =
        !consulta ||
        [heroe.nombre, heroe.rol, heroe.poder ?? ""]
          .join(" ")
          .toLocaleLowerCase()
          .includes(consulta);
      return (
        coincideTexto && (rolActivo === "Todos" || heroe.rol === rolActivo)
      );
    });

    return resultado.sort((a, b) => {
      if (orden === "coste")
        return a.coste - b.coste || a.nombre.localeCompare(b.nombre, "es");
      if (orden === "potencia") {
        const potenciaA = a.fuerza + a.inteligencia + a.velocidad;
        const potenciaB = b.fuerza + b.inteligencia + b.velocidad;
        return potenciaB - potenciaA || a.nombre.localeCompare(b.nombre, "es");
      }
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [busqueda, heroes, orden, rolActivo]);

  return (
    <section
      className={styles.seccion}
      aria-labelledby="titulo-filtros-catalogo"
    >
      <header className={styles.tituloSeccion}>
        <h2 id="titulo-filtros-catalogo">Arsenal de héroes</h2>
        <p className={styles.total}>
          {heroesFiltrados.length} / {heroes.length} agentes
        </p>
      </header>

      <div className={styles.controles}>
        <div className={styles.buscar}>
          <label htmlFor="buscar-heroe">Buscar agente</label>
          <input
            id="buscar-heroe"
            type="search"
            placeholder="Buscar por nombre o poder…"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </div>
        <div className={styles.ordenar}>
          <label htmlFor="ordenar-catalogo">Ordenar por</label>
          <select
            id="ordenar-catalogo"
            value={orden}
            onChange={(evento) => setOrden(evento.target.value as Orden)}
          >
            <option value="nombre">Nombre A–Z</option>
            <option value="coste">Menor coste</option>
            <option value="potencia">Mayor potencia</option>
          </select>
        </div>
      </div>

      <div className={styles.filtros}>
        <div className={styles.roles} role="group" aria-label="Filtrar por rol">
          {["Todos", ...roles].map((rol) => (
            <button
              className={rolActivo === rol ? styles.rolActivo : ""}
              key={rol}
              type="button"
              aria-pressed={rolActivo === rol}
              onClick={() => setRolActivo(rol)}
            >
              {rol}
            </button>
          ))}
        </div>
        <p className={styles.ayudaPresupuesto}>
          El presupuesto aparece al preparar una misión.
        </p>
      </div>

      <p className={styles.resultados} role="status" aria-live="polite">
        {heroesFiltrados.length}{" "}
        {heroesFiltrados.length === 1
          ? "héroe encontrado"
          : "héroes encontrados"}
      </p>

      {heroesFiltrados.length === 0 ? (
        <p className={styles.vacio} role="status">
          Sin héroes que coincidan con estos filtros.
        </p>
      ) : (
        <ul className={styles.tarjetas}>
          {heroesFiltrados.map((heroe) => (
            <li className={styles.tarjeta} key={heroe.id}>
              <button
                className={styles.abrirExpediente}
                type="button"
                onClick={() => setHeroeAbierto(heroe)}
                aria-label={`Ver expediente de ${heroe.nombre}`}
              >
                <RetratoHeroe
                  arte={heroe.arte}
                  nombre={heroe.nombre}
                  cuerpoCompleto
                  sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 320px"
                />
                <span className={styles.rolEtiqueta}>{heroe.rol}</span>
                <span className={styles.verExpediente}>Ver expediente ↗</span>
              </button>
              <div className={styles.datos}>
                <div className={styles.identidad}>
                  <div>
                    <p>{heroe.poder ?? heroe.rol}</p>
                    <h3>
                      <EnlaceHeroe heroe={heroe} />
                    </h3>
                  </div>
                  <p className={styles.coste}>
                    {heroe.coste}
                    <small>créditos</small>
                  </p>
                </div>
                <dl className={styles.estadisticas}>
                  {(
                    [
                      ["Fuerza", heroe.fuerza],
                      ["Intelecto", heroe.inteligencia],
                      ["Velocidad", heroe.velocidad],
                    ] as const
                  ).map(([nombre, valor]) => (
                    <div key={nombre}>
                      <dt>
                        {nombre}
                        <strong>{valor}</strong>
                      </dt>
                      <dd>
                        <span
                          style={{
                            width: `${Math.min(100, Math.max(0, valor))}%`,
                          }}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ul>
      )}

      {heroeAbierto && (
        <ExpedienteHeroe
          heroe={heroeAbierto}
          onClose={() => setHeroeAbierto(null)}
        />
      )}
    </section>
  );
}
