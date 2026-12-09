"use client";

import { useState } from "react";
import Image from "next/image";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import { ExpedienteMision } from "./ExpedienteMision";
import styles from "./TarjetaMision.module.css";

type Props = { mision: MisionCatalogo; lugar?: LugarCatalogo };
const formatosNumero = new Intl.NumberFormat("es-CO");

function claseRiesgo(riesgo?: string): string {
  switch (riesgo?.trim().toLocaleLowerCase("es-CO")) {
    case "moderado": return styles.riesgoModerado;
    case "alto": return styles.riesgoAlto;
    case "crítico":
    case "critico": return styles.riesgoCritico;
    default: return styles.riesgoDesconocido;
  }
}

// El catálogo y formación abren el mismo expediente, alimentado por la misión de la API.
export function TarjetaMision({ mision, lugar }: Props) {
  const [expedienteAbierto, setExpedienteAbierto] = useState(false);
  const minimoIntegrantes = Math.max(2, new Set(mision.rolesRequeridos).size);

  return (
    <li className={styles.item}>
      <article className={styles.tarjeta}>
        <button
          type="button"
          className={styles.disparadorTarjeta}
          aria-label={`Ver briefing y requisitos de ${mision.nombre}`}
          onClick={() => setExpedienteAbierto(true)}
        />
        <div className={styles.imagen}>
          <Image
            src={IMAGEN_MISION_NEXO}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
            loading="lazy"
            className={styles.foto}
          />
          <span className={`${styles.riesgo} ${claseRiesgo(mision.riesgo)}`}>
            {mision.riesgo || "Riesgo no informado"}
          </span>
          {lugar && <span className={styles.lugar}>{lugar.nombre}</span>}
        </div>
        <div className={styles.contenido}>
          <p className={styles.operacion}>Operación {String(mision.id).padStart(2, "0")}</p>
          <h3 className={styles.nombre}>{mision.nombre}</h3>
          <p className={styles.descripcion}>{mision.descripcion || "Descripción no disponible en la API."}</p>
          <dl className={styles.metricas}>
            <div className={styles.metrica}><dt>Héroes</dt><dd>{`${minimoIntegrantes}–${MAX_HEROES_EQUIPO}`}</dd></div>
            <div className={styles.metrica}><dt>Créditos máx.</dt><dd>{formatosNumero.format(mision.presupuesto)}</dd></div>
            <div className={styles.metrica}><dt>Potencia mín.</dt><dd>{formatosNumero.format(mision.objetivo)}</dd></div>
          </dl>
          <div className={styles.requisitos}>
            <span>Necesitas</span>
            <ul aria-label="Roles requeridos">{mision.rolesRequeridos.map((rol) => <li key={rol}>{rol}</li>)}</ul>
          </div>
          <span className={styles.accion}>Ver briefing y requisitos <span aria-hidden="true">↗</span></span>
        </div>
      </article>
      <ExpedienteMision mision={mision} lugar={lugar} abierto={expedienteAbierto} onCerrar={() => setExpedienteAbierto(false)} />
    </li>
  );
}
