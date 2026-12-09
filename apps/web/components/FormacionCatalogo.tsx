"use client";

import { useMemo, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import { useEquipo } from "../context/equipo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { PanelEquipo } from "./PanelEquipo";
import { ProteccionSesion } from "./ProteccionSesion";
import styles from "./FormacionCatalogo.module.css";

type Orden = "nombre" | "coste" | "potencia";

// Permite explorar y reclutar héroes usando los datos de la misión y de la API.
export function FormacionCatalogo({
  heroes,
  misionId,
  mision,
  lugar,
  onVerMision,
}: {
  heroes: Heroe[];
  misionId: number;
  mision: MisionCatalogo;
  lugar?: LugarCatalogo;
  onVerMision: () => void;
}) {
  const { ids, ocupado } = useEquipo();
  const [busqueda, setBusqueda] = useState("");
  const [rolActivo, setRolActivo] = useState("Todos");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [soloDentroPresupuesto, setSoloDentroPresupuesto] = useState(false);
  const returnTo = `/formacion/${misionId}`;

  const roles = useMemo(
    () => [...new Set(heroes.map((heroe) => heroe.rol))],
    [heroes],
  );
  const presupuestoDisponibleMision = mision.presupuesto;
  const costeSeleccionado = useMemo(
    () =>
      heroes
        .filter((heroe) => ids.includes(heroe.id))
        .reduce((total, heroe) => total + heroe.coste, 0),
    [heroes, ids],
  );
  const presupuestoDisponible = presupuestoDisponibleMision - costeSeleccionado;

  const visibles = useMemo(() => {
    const consulta = busqueda.trim().toLocaleLowerCase();
    const filtrados = heroes.filter((heroe) => {
      const coincideTexto =
        !consulta ||
        [heroe.nombre, heroe.rol, heroe.poder ?? ""]
          .join(" ")
          .toLocaleLowerCase()
          .includes(consulta);
      const coincideRol = rolActivo === "Todos" || heroe.rol === rolActivo;
      const cabeEnPresupuesto =
        ids.includes(heroe.id) || heroe.coste <= presupuestoDisponible;

      return (
        coincideTexto &&
        coincideRol &&
        (!soloDentroPresupuesto || cabeEnPresupuesto)
      );
    });

    return filtrados.sort((a, b) => {
      if (orden === "coste")
        return a.coste - b.coste || a.nombre.localeCompare(b.nombre, "es");
      if (orden === "potencia") {
        const potenciaA = a.fuerza + a.inteligencia + a.velocidad;
        const potenciaB = b.fuerza + b.inteligencia + b.velocidad;
        return potenciaB - potenciaA || a.nombre.localeCompare(b.nombre, "es");
      }
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [
    busqueda,
    heroes,
    ids,
    orden,
    presupuestoDisponible,
    rolActivo,
    soloDentroPresupuesto,
  ]);

  return (
    <ProteccionSesion returnTo={returnTo}>
      <div className={styles.distribucion}>
        <section
          id="arsenal"
          className={styles.seccion}
          aria-labelledby="titulo-arsenal"
        >
          <header className={styles.tituloSeccion}>
            <div>
              <p className="kicker">02 / El escuadrón</p>
              <h2 id="titulo-arsenal">Arsenal de héroes</h2>
            </div>
            <p className={styles.total}>
              {visibles.length} / {heroes.length} agentes
            </p>
          </header>

          <div className={styles.controles}>
            <div className={styles.buscar}>
              <label htmlFor="buscar-formacion">Buscar agente</label>
              <input
                id="buscar-formacion"
                type="search"
                disabled={ocupado}
                placeholder="Buscar por nombre o poder…"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
              />
            </div>
            <div className={styles.ordenar}>
              <label htmlFor="ordenar-formacion">Ordenar por</label>
              <select
                id="ordenar-formacion"
                disabled={ocupado}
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
            <div
              className={styles.roles}
              role="group"
              aria-label="Filtrar por rol"
            >
              {["Todos", ...roles].map((rol) => (
                <button
                  className={rolActivo === rol ? styles.rolActivo : ""}
                  key={rol}
                  type="button"
                  disabled={ocupado}
                  aria-pressed={rolActivo === rol}
                  onClick={() => setRolActivo(rol)}
                >
                  {rol}
                </button>
              ))}
            </div>
            <label className={styles.presupuesto}>
              <input
                type="checkbox"
                disabled={ocupado}
                checked={soloDentroPresupuesto}
                onChange={(evento) =>
                  setSoloDentroPresupuesto(evento.target.checked)
                }
              />
              Dentro del presupuesto
              <span className={styles.disponible}>
                {new Intl.NumberFormat("es-CO").format(presupuestoDisponible)}{" "}
                cr. disponibles
              </span>
            </label>
          </div>

          <p className={styles.resultados} role="status" aria-live="polite">
            {visibles.length}{" "}
            {visibles.length === 1 ? "héroe encontrado" : "héroes encontrados"}
          </p>

          {visibles.length === 0 ? (
            <p className={styles.vacio} role="status">
              No hay héroes que coincidan con estos filtros.
            </p>
          ) : (
            <div className={styles.tarjetas}>
              {visibles.map((heroe) => (
                <TarjetaHeroe key={heroe.id} heroe={heroe} compacta />
              ))}
            </div>
          )}
        </section>
        <PanelEquipo
          misionId={misionId}
          heroes={heroes}
          mision={mision}
          lugar={lugar}
          onVerMision={onVerMision}
        />
      </div>
      {ocupado && (
        <p className={styles.cambioPendiente} role="status" aria-live="polite">
          <span className={styles.indicadorCarga} aria-hidden="true" />
          Actualizando el escuadrón…
        </p>
      )}
    </ProteccionSesion>
  );
}
