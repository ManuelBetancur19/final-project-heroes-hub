import { useSignals } from "@preact/signals-react/runtime";
import { useMemo } from "react";
import { crearPresupuesto } from "./presupuesto";
import "./App.css";

const COSTES_DE_EJEMPLO = [25, 30, 40];

function App() {
  // Mantiene la misma instancia de señales durante la vida del componente.
  const presupuesto = useMemo(() => crearPresupuesto(100), []);

  // Suscribe el componente a las señales que lee en este render.
  useSignals();

  const costes = presupuesto.costes.value;
  const disponible = presupuesto.disponible.value;

  return (
    <main className="laboratorio">
      <header className="encabezado">
        <p className="sobrelinea">NEXO · LABORATORIO REACTIVO</p>
        <h1>Presupuesto del equipo</h1>
        <p>
          Recluta integrantes de ejemplo y observa cómo Signals calcula el saldo
          disponible.
        </p>
      </header>

      <section className="tarjeta-presupuesto" aria-labelledby="titulo-saldo">
        <div>
          <p className="etiqueta">Límite del presupuesto</p>
          <p className="limite">100 créditos</p>
        </div>
        <div>
          <p className="etiqueta">Disponible</p>
          <p className="saldo" id="titulo-saldo" aria-live="polite">
            {disponible} créditos
          </p>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-reclutar">
        <h2 id="titulo-reclutar">Reclutar héroes de ejemplo</h2>
        <p>Agrega un coste al presupuesto con uno de estos controles.</p>
        <div className="acciones-reclutar">
          {COSTES_DE_EJEMPLO.map((coste, indice) => (
            <button
              className="boton boton--primario"
              key={`${coste}-${indice}`}
              onClick={() => presupuesto.añadir(coste)}
              type="button"
            >
              Reclutar héroe · {coste} créditos
            </button>
          ))}
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-equipo">
        <h2 id="titulo-equipo">Costes del equipo</h2>
        {costes.length === 0 ? (
          <p className="vacio">Todavía no has reclutado héroes.</p>
        ) : (
          <ul className="lista-costes">
            {costes.map((coste, indice) => (
              <li className="fila-coste" key={`${indice}-${coste}`}>
                <span>Héroe {indice + 1}</span>
                <span>{coste} créditos</span>
                <button
                  className="boton boton--secundario"
                  onClick={() => presupuesto.retirar(indice)}
                  type="button"
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="comparacion" aria-labelledby="titulo-comparacion">
        <h2 id="titulo-comparacion">Signals y Context en este proyecto</h2>
        <div className="comparacion__columnas">
          <article>
            <h3>Signals</h3>
            <p>
              El saldo es un valor derivado de los costes. <code>computed</code>
              lo recalcula cuando cambia la señal, sin copiarlo a otro estado
              con un efecto.
            </p>
          </article>
          <article>
            <h3>Context + reducer</h3>
            <p>
              En la aplicación principal, Context comparte los IDs del equipo
              entre vistas y el reducer aplica las acciones de reclutar o
              retirar. Signals resulta cómodo para valores derivados locales;
              Context organiza estado compartido entre componentes.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}

export default App;
