"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = { heroe: Heroe };

// Presenta un héroe y permite agregar o retirar su ID del equipo compartido.
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const seleccionado = ids.includes(heroe.id);

  return (
    <article className="tarjeta-heroe">
      <h3>
        <EnlaceHeroe heroe={heroe} />
      </h3>
      <p>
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
        onClick={() =>
          despachar({ tipo: seleccionado ? "retirar" : "añadir", id: heroe.id })
        }
        aria-pressed={seleccionado}
      >
        {seleccionado ? "Retirar del equipo" : "Reclutar"}
      </button>
    </article>
  );
}
