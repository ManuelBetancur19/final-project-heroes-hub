"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = { heroe: Heroe };

// Presenta un héroe y permite agregar o retirar su ID del equipo compartido.
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const seleccionada = ids.includes(heroe.id);

  return (
    <article
      className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
    >
      <div className={styles.cuerpo}>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <dl>
          <div>
            <dt>Fuerza</dt>
            <dd>{heroe.fuerza}</dd>
          </div>
          <div>
            <dt>Inteligencia</dt>
            <dd>{heroe.inteligencia}</dd>
          </div>
          <div>
            <dt>Velocidad</dt>
            <dd>{heroe.velocidad}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="boton-primario"
          onClick={() =>
            despachar({
              tipo: seleccionada ? "retirar" : "añadir",
              id: heroe.id,
            })
          }
          aria-pressed={seleccionada}
        >
          {seleccionada ? "Retirar del equipo" : "Reclutar"}
        </button>
      </div>
    </article>
  );
}
