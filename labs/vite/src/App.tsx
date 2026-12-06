import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./components/tarjetaHero/TarjetaHero";
import { useCatalogoContext } from "./contexts/CatalogoContext";

// Usa la misión de ejemplo del taller; el presupuesto 0 se conserva.
const MISION_ACTUAL = {
  nombre: "Apagón en el puerto",
  presupuesto: 0,
};

export function App() {
  // Guarda lo que se escribe en el buscador.
  const [textoBusqueda, setTextoBusqueda] = useState("");

  // Guarda el héroe cuya tarjeta se pulsó.
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null
  );

  // Controla si se muestra el detalle de la misión.
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  // Obtiene el catálogo y sus estados compartidos por Context.
  const { heroes, error, cargando, reintentar } = useCatalogoContext();

  // Calcula la etiqueta de la misión.
  const etiqueta = etiquetaMision(MISION_ACTUAL);

  // Filtra los héroes según el texto de búsqueda.
  const heroesFiltrados = filtrarHeroes(heroes, textoBusqueda);

  // Resume los tres primeros héroes cuando el catálogo ya terminó de cargar.
  const resumen =
    !cargando && !error ? resumirEquipo(heroes.slice(0, 3)) : null;

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        {/* Muestra el nombre y el presupuesto de la misión. */}
        <section aria-labelledby="titulo-mision">
          <h2 id="titulo-mision">{etiqueta.nombre}</h2>
          <p>Presupuesto: {etiqueta.presupuesto} créditos</p>

          {/* Abre o cierra el detalle dentro de esta página. */}
          <button
            aria-expanded={detalleAbierto}
            aria-controls="detalle-mision"
            onClick={() => setDetalleAbierto((abierto) => !abierto)}
          >
            {detalleAbierto ? "Cerrar detalle" : "Ver detalle"}
          </button>

          {detalleAbierto && (
            <section id="detalle-mision" aria-label="Detalle de la misión">
              <h3>{etiqueta.nombre}</h3>
              <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
            </section>
          )}
        </section>
      </header>

      {cargando ? (
        <p role="status">Buscando héroes…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>

          {/* Vuelve a solicitar el catálogo mediante el hook. */}
          <button onClick={reintentar}>Reintentar</button>
        </div>
      ) : (
        <>
          <div className="buscador">
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>

            {/* Actualiza el texto que recibe la función de filtro. */}
            <input
              id="buscar-heroe"
              type="search"
              value={textoBusqueda}
              onChange={(evento) => setTextoBusqueda(evento.target.value)}
            />
          </div>

          <h2>{heroesFiltrados.length} héroes encontrados</h2>

          {/* Muestra el resumen de los tres primeros héroes. */}
          {resumen && (
            <p>
              {resumen.coste} créditos · {resumen.potencia} de potencia
            </p>
          )}

          {/* Muestra el héroe cuya tarjeta se pulsó. */}
          {heroeSeleccionado && (
            <p role="status">
              Seleccionaste a {heroeSeleccionado.nombre}
            </p>
          )}

          <div className="catalogo">
            {/* Crea una tarjeta por cada héroe filtrado. */}
            {heroesFiltrados.map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={setHeroeSeleccionado}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
