"use client";

import { useEffect, useRef } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./ExpedienteHeroe.module.css";

type Props = {
  heroe: Heroe;
  onClose: () => void;
  onRecruit?: () => void;
  onRecruitLabel?: string;
  onRecruitDisabled?: boolean;
};

const estadisticas = [
  ["Fuerza", "fuerza"],
  ["Inteligencia", "inteligencia"],
  ["Velocidad", "velocidad"],
] as const;

// Muestra el expediente en un diálogo accesible sin salir de la misión actual.
export function ExpedienteHeroe({
  heroe,
  onClose,
  onRecruit,
  onRecruitLabel = "Reclutar",
  onRecruitDisabled = false,
}: Props) {
  const dialogo = useRef<HTMLElement>(null);

  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null;
    const desbordamientoAnterior = document.body.style.overflow;
    dialogo.current?.focus();
    document.body.style.overflow = "hidden";

    function manejarTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        onClose();
        return;
      }

      if (evento.key !== "Tab" || !dialogo.current) return;
      const controles = dialogo.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex="0"]',
      );
      const primero = controles.item(0);
      const ultimo = controles.item(controles.length - 1);

      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo?.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero?.focus();
      }
    }

    document.addEventListener("keydown", manejarTeclado);
    return () => {
      document.removeEventListener("keydown", manejarTeclado);
      document.body.style.overflow = desbordamientoAnterior;
      focoAnterior?.focus();
    };
  }, [onClose]);

  return (
    <div
      className={styles.fondo}
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogo}
        className={styles.dialogo}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expediente-heroe-titulo"
        tabIndex={-1}
      >
        <header className={styles.encabezado}>
          <p className="kicker">Expediente / {heroe.rol}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar expediente"
          >
            Cerrar <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className={styles.contenido}>
          <div className={styles.retrato}>
            <RetratoHeroe
              arte={heroe.arte}
              nombre={heroe.nombre}
              cuerpoCompleto
              sizes="(max-width: 720px) 70vw, 32vw"
            />
            <p className={styles.codigo}>
              NEXO / {String(heroe.id).padStart(2, "0")}
            </p>
          </div>

          <div className={styles.detalles}>
            <div className={styles.identidad}>
              <div>
                <h2 id="expediente-heroe-titulo">{heroe.nombre}</h2>
                <p>
                  {heroe.descripcion ?? `${heroe.nombre} · unidad ${heroe.rol}`}
                </p>
              </div>
              <p className={styles.coste}>{heroe.coste} créditos</p>
            </div>

            <p className={styles.poder}>
              Poder <strong>{heroe.poder ?? heroe.rol}</strong>
            </p>

            <div className={styles.estadisticas}>
              {estadisticas.map(([nombre, campo]) => {
                const valor = heroe[campo];
                return (
                  <label className={styles.estadistica} key={campo}>
                    <span>{nombre}</span>
                    <span className={styles.valor}>
                      {valor} <small>/ 100</small>
                    </span>
                    <progress
                      max={100}
                      value={valor}
                      aria-label={`${nombre}: ${valor} de 100`}
                    />
                  </label>
                );
              })}
            </div>

            {onRecruit && (
              <button
                className={`boton-primario ${styles.reclutar}`}
                type="button"
                onClick={onRecruit}
                disabled={onRecruitDisabled}
              >
                {onRecruitDisabled ? "Equipo completo" : onRecruitLabel}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
