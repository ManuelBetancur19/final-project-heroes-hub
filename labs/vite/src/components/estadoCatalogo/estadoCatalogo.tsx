import React from "react";

// Define los datos y las acciones que el componente recibe desde App.
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  // Anuncia que los datos están cargando a lectores de pantalla.
  if (props.estado === "cargando") {
    return <p role="status">Cargando catálogo…</p>;
  }

  // Expone el error y permite pedir el catálogo de nuevo.
  if (props.estado === "error") {
    return (
      <div role="alert">
        <p>{props.error}</p>
        <button
          className="boton-primario"
          type="button"
          onClick={props.onReintentar}
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Informa cuando la carga terminó pero no hay héroes para mostrar.
  if (props.heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  // Crea un botón por héroe y comunica su ID al seleccionarlo.
  return (
    <ul>
      {props.heroes.map((heroe) => (
        <li key={heroe.id}>
          <button type="button" onClick={() => props.onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
