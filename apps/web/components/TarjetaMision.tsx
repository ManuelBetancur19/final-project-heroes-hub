"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import styles from "./TarjetaMision.module.css";

type Props = {
  mision: MisionCatalogo;
  lugar?: LugarCatalogo;
};

const formatosNumero = new Intl.NumberFormat("es-CO");

function claseRiesgo(riesgo?: string): string {
  switch (riesgo?.trim().toLocaleLowerCase("es-CO")) {
    case "moderado":
      return styles.riesgoModerado;
    case "alto":
      return styles.riesgoAlto;
    case "crítico":
    case "critico":
      return styles.riesgoCritico;
    default:
      return styles.riesgoDesconocido;
  }
}

// Presenta los requisitos que envía la API y enlaza al briefing de la misión.
export function TarjetaMision({ mision, lugar }: Props) {
  const numeroOperacion = String(mision.id).padStart(2, "0");
  const minimoIntegrantes = Math.max(2, new Set(mision.rolesRequeridos).size);
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const [expedienteAbierto, setExpedienteAbierto] = useState(false);
  const presupuesto = formatosNumero.format(mision.presupuesto);
  const potencia = formatosNumero.format(mision.objetivo);

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;

    if (expedienteAbierto && !dialogo.open) dialogo.showModal();
    if (!expedienteAbierto && dialogo.open) dialogo.close();
  }, [expedienteAbierto]);

  function cerrarExpediente() {
    setExpedienteAbierto(false);
  }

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
          <p className={styles.operacion}>Operación {numeroOperacion}</p>
          <h3 className={styles.nombre}>{mision.nombre}</h3>
          <p className={styles.descripcion}>
            {mision.descripcion || "Descripción no disponible en la API."}
          </p>

          <dl className={styles.metricas}>
            <div className={styles.metrica}>
              <dt>Héroes</dt>
              <dd>{`${minimoIntegrantes}–${MAX_HEROES_EQUIPO}`}</dd>
            </div>
            <div className={styles.metrica}>
              <dt>Créditos máx.</dt>
              <dd>{presupuesto}</dd>
            </div>
            <div className={styles.metrica}>
              <dt>Potencia mín.</dt>
              <dd>{potencia}</dd>
            </div>
          </dl>

          <div className={styles.requisitos}>
            <span>Necesitas</span>
            <ul aria-label="Roles requeridos">
              {mision.rolesRequeridos.map((rol) => (
                <li key={rol}>{rol}</li>
              ))}
            </ul>
          </div>

          <span className={styles.accion}>
            Ver briefing y requisitos <span aria-hidden="true">↗</span>
          </span>
        </div>
      </article>

      <dialog
        ref={dialogoRef}
        className={styles.dialogo}
        aria-labelledby={`titulo-mision-${mision.id}`}
        onClose={() => setExpedienteAbierto(false)}
        onClick={(evento) => {
          if (evento.target === dialogoRef.current) cerrarExpediente();
        }}
      >
        <div className={styles.contenedorDialogo}>
          <div className={styles.contenidoDesplazable}>
            <header className={styles.portadaDialogo}>
              <Image
                src={IMAGEN_MISION_NEXO}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 72rem"
                className={styles.fotoDialogo}
              />
              <button
                type="button"
                className={styles.cerrar}
                onClick={cerrarExpediente}
                aria-label={`Cerrar expediente de ${mision.nombre}`}
                autoFocus
              >
                Cerrar <span aria-hidden="true">×</span>
              </button>
              <div className={styles.encabezadoDialogo}>
                <p className={styles.operacionDialogo}>
                  Expediente de misión / {numeroOperacion}
                </p>
                <h2 id={`titulo-mision-${mision.id}`}>{mision.nombre}</h2>
                <p className={styles.riesgoDialogo}>
                  {mision.riesgo || "Riesgo no informado"} ·{" "}
                  {lugar?.nombre || "Lugar no disponible"}
                </p>
              </div>
            </header>

            <div className={styles.detalleDialogo}>
              <section
                className={styles.objetivo}
                aria-labelledby={`objetivo-${mision.id}`}
              >
                <p
                  id={`objetivo-${mision.id}`}
                  className={styles.etiquetaObjetivo}
                >
                  Tu objetivo
                </p>
                <div>
                  <h3>
                    {mision.descripcion || "Objetivo no disponible en la API."}
                  </h3>
                  <p>
                    Prepara un equipo que pueda atender esta operación. La
                    misión queda lista cuando cumple las condiciones indicadas.
                  </p>
                </div>
              </section>

              <section aria-labelledby={`condiciones-${mision.id}`}>
                <h3
                  id={`condiciones-${mision.id}`}
                  className={styles.tituloCondiciones}
                >
                  Condiciones para completar la misión
                </h3>
                <dl className={styles.condiciones}>
                  <div className={styles.condicion}>
                    <dt>Integrantes</dt>
                    <dd>
                      <span>
                        <strong>
                          {minimoIntegrantes}–{MAX_HEROES_EQUIPO}
                        </strong>{" "}
                        héroes
                      </span>
                      <p>Sin repetir personajes</p>
                    </dd>
                  </div>
                  <div className={styles.condicion}>
                    <dt>Presupuesto máximo</dt>
                    <dd>
                      <span>
                        <strong>{presupuesto}</strong> créditos
                      </span>
                      <p>Suma del coste del equipo</p>
                    </dd>
                  </div>
                  <div className={styles.condicion}>
                    <dt>Potencia mínima</dt>
                    <dd>
                      <span>
                        <strong>{potencia}</strong> puntos
                      </span>
                      <p>Potencia combinada</p>
                    </dd>
                  </div>
                </dl>

                <div className={styles.rolesObligatorios}>
                  <div>
                    <p>Roles obligatorios</p>
                    <span>Incluye al menos un héroe de cada rol.</span>
                  </div>
                  {mision.rolesRequeridos.length > 0 ? (
                    <ul aria-label="Roles obligatorios">
                      {mision.rolesRequeridos.map((rol) => (
                        <li key={rol}>{rol}</li>
                      ))}
                    </ul>
                  ) : (
                    <span>La API no indicó roles para esta misión.</span>
                  )}
                </div>

                <details className={styles.calculoPotencia}>
                  <summary>¿Cómo se calcula la potencia?</summary>
                  <p>
                    Se suman fuerza, inteligencia y velocidad de cada
                    integrante; el total se divide entre tres y se redondea al
                    final.
                  </p>
                </details>
              </section>

              <ol
                className={styles.pasos}
                aria-label="Pasos para formar el equipo"
              >
                <li>
                  <span>1</span>Elige de {minimoIntegrantes} a{" "}
                  {MAX_HEROES_EQUIPO} héroes
                </li>
                <li>
                  <span>2</span>Ajusta coste y roles
                </li>
                <li>
                  <span>3</span>Valida tu formación
                </li>
              </ol>
            </div>
          </div>

          <footer className={styles.pieDialogo}>
            <p>Puedes cambiar los integrantes mientras preparas la misión.</p>
            <Link
              className="boton-primario"
              href={`/formacion/${mision.id}`}
              onClick={cerrarExpediente}
            >
              Formar equipo para esta misión <span aria-hidden="true">↗</span>
            </Link>
          </footer>
        </div>
      </dialog>
    </li>
  );
}
