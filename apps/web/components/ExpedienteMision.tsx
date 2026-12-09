"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import styles from "./ExpedienteMision.module.css";

export function ExpedienteMision({
  mision,
  lugar,
  abierto,
  onCerrar,
}: {
  mision: MisionCatalogo;
  lugar?: LugarCatalogo;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const minimo = Math.max(2, new Set(mision.rolesRequeridos).size);
  const numero = new Intl.NumberFormat("es-CO");

  useEffect(() => {
    const dialogo = dialogRef.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  function irAlArsenal() {
    onCerrar();
    const arsenal = document.getElementById("arsenal");
    if (arsenal) {
      window.setTimeout(() => arsenal.scrollIntoView({ behavior: "smooth" }), 0);
      return;
    }
    router.push(`/formacion/${mision.id}`);
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialogo}
      aria-labelledby={`expediente-mision-${mision.id}`}
      onClose={onCerrar}
      onClick={(evento) => { if (evento.target === dialogRef.current) onCerrar(); }}
    >
      <div className={styles.contenedor}>
        <div className={styles.desplazable}>
          <header className={styles.portada}>
            <Image src={IMAGEN_MISION_NEXO} alt="" fill loading="lazy" sizes="(max-width: 700px) 100vw, 72rem" />
            <button type="button" className={styles.cerrar} onClick={onCerrar} autoFocus>Cerrar ×</button>
            <div>
              <p>Expediente de misión / {String(mision.id).padStart(2, "0")}</p>
              <h2 id={`expediente-mision-${mision.id}`}>{mision.nombre}</h2>
              <span>{mision.riesgo || "Riesgo no informado"} · {lugar?.nombre || "Lugar no informado"}</span>
            </div>
          </header>
          <div className={styles.detalle}>
            <section className={styles.objetivo}>
              <p>Tu objetivo</p>
              <div>
                <h3>{mision.descripcion || "Prepara un equipo para esta operación."}</h3>
                <span>La misión queda lista cuando cumples sus condiciones.</span>
              </div>
            </section>
            <section>
              <h3>Condiciones para completar la misión</h3>
              <dl className={styles.metricas}>
                <div><dt>Integrantes</dt><dd><strong>{minimo}–{MAX_HEROES_EQUIPO}</strong> héroes<small>Sin repetir personajes</small></dd></div>
                <div><dt>Presupuesto máximo</dt><dd><strong>{numero.format(mision.presupuesto)}</strong> créditos<small>Suma del coste del equipo</small></dd></div>
                <div><dt>Potencia mínima</dt><dd><strong>{numero.format(mision.objetivo)}</strong> puntos<small>Potencia combinada</small></dd></div>
              </dl>
              <div className={styles.roles}>
                <div><strong>Roles obligatorios</strong><span>Incluye al menos un héroe de cada rol.</span></div>
                {mision.rolesRequeridos.map((rol) => <span key={rol}>{rol}</span>)}
              </div>
            </section>
          </div>
        </div>
        <footer className={styles.pie}>
          <p>Puedes cambiar los integrantes mientras preparas la misión.</p>
          <button className="boton-primario" type="button" onClick={irAlArsenal}>Formar equipo para esta misión <span aria-hidden="true">↗</span></button>
        </footer>
      </div>
    </dialog>
  );
}
