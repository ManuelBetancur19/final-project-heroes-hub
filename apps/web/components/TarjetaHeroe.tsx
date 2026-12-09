"use client";

import { useCallback, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { useEquipo } from "../context/equipo";
import { RetratoHeroe } from "./RetratoHeroe";
import { ExpedienteHeroe } from "./ExpedienteHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = { heroe: Heroe; compacta?: boolean };

// Presenta un héroe y permite agregar o retirar su ID del equipo compartido.
export function TarjetaHeroe({ heroe, compacta = false }: Props) {
  const { ids, despachar, ocupado, idEnCambio } = useEquipo();
  const [expedienteAbierto, setExpedienteAbierto] = useState(false);
  const seleccionada = ids.includes(heroe.id);
  const equipoCompleto = !seleccionada && ids.length >= MAX_HEROES_EQUIPO;
  const cerrarExpediente = useCallback(() => setExpedienteAbierto(false), []);

  function alternarSeleccion() {
    if (ocupado) return;
    despachar({
      tipo: seleccionada ? "retirar" : "añadir",
      id: heroe.id,
    });
    cerrarExpediente();
  }

  return (
    <>
      <article
        className={`${styles.tarjeta} ${compacta ? styles.compacta : ""} ${seleccionada ? styles.seleccionada : ""}`}
      >
        <button
          className={styles.abrirExpediente}
          type="button"
          disabled={ocupado}
          onClick={() => setExpedienteAbierto(true)}
          aria-label={`Ver expediente de ${heroe.nombre}`}
        >
          <RetratoHeroe
            arte={heroe.arte}
            nombre={heroe.nombre}
            cuerpoCompleto
            celdaCuadrada
            sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 320px"
          />
          <span className={styles.rol}>{heroe.rol}</span>
          <span className={styles.verExpediente}>Ver expediente ↗</span>
        </button>

        <div className={styles.cuerpo}>
          <div className={styles.identidad}>
            <div>
              <p className={styles.poder}>{heroe.poder ?? heroe.rol}</p>
              <h2 className={styles.nombre}>{heroe.nombre}</h2>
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
                    style={{ width: `${Math.min(100, Math.max(0, valor))}%` }}
                  />
                </dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className={`boton-primario ${styles.botonReclutar}`}
            onClick={alternarSeleccion}
            aria-pressed={seleccionada}
            disabled={equipoCompleto || ocupado}
          >
            {ocupado && idEnCambio === heroe.id
              ? "Actualizando…"
              : seleccionada
              ? "Retirar del equipo"
              : equipoCompleto
                ? "Equipo completo"
                : "Reclutar"}
          </button>
        </div>
      </article>
      {expedienteAbierto && (
        <ExpedienteHeroe
          heroe={heroe}
          onClose={cerrarExpediente}
          onRecruit={alternarSeleccion}
          onRecruitLabel={seleccionada ? "Retirar del equipo" : "Reclutar"}
          onRecruitDisabled={equipoCompleto || ocupado}
        />
      )}
    </>
  );
}
