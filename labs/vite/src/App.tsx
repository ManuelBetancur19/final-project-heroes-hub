import { useEffect, useState } from "react";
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

// Lee el texto de búsqueda guardado en la dirección de la página.
function leerBusquedaDeUrl() {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}

export function App() {
  // Guarda lo que se escribe en el buscador.
  const [textoBusqueda, setTextoBusqueda] = useState(leerBusquedaDeUrl);

  // Guarda el héroe cuya tarjeta se pulsó.
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null
  );

  // Controla si se muestra el detalle de la misión.
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  // Mantiene el campo de búsqueda sincronizado si cambia la URL del navegador.
  useEffect(() => {
    const sincronizarBusqueda = () => {
      setTextoBusqueda(leerBusquedaDeUrl());
    };

    window.addEventListener("popstate", sincronizarBusqueda);
    return () => window.removeEventListener("popstate", sincronizarBusqueda);
  }, []);

  // Obtiene el catálogo y sus estados compartidos por Context.
  const {
    heroes,
    error,
    cargando,
    reintentar,
    idsEquipo,
    dispatchEquipo,
  } = useCatalogoContext();

  // Calcula la etiqueta de la misión.
  const etiqueta = etiquetaMision(MISION_ACTUAL);

  // Deriva los héroes del equipo a partir del catálogo y los IDs locales.
  const equipo = heroes.filter((heroe) => idsEquipo.includes(heroe.id));

  // Calcula el resumen del equipo actual.
  const resumen = resumirEquipo(equipo);

  // Filtra los héroes según el texto de búsqueda.
  const heroesFiltrados = filtrarHeroes(heroes, textoBusqueda);

  // Actualiza el campo y el parámetro q de la URL al escribir.
  const actualizarBusqueda = (valor: string) => {
    setTextoBusqueda(valor);

    const parametros = new URLSearchParams(window.location.search);
    if (valor.trim()) {
      parametros.set("q", valor);
    } else {
      parametros.delete("q");
    }

    const query = parametros.toString();
    const nuevaUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nuevaUrl);
  };

  // Envía el ID del héroe elegido al reducer y actualiza la selección visible.
  const onReclutar = (heroe: Heroe) => {
    dispatchEquipo({ tipo: "añadir", id: heroe.id });
    setHeroeSeleccionado(heroe);
  };

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        {/* Muestra cuántos héroes hay en el equipo. */}
        <p>Equipo: {idsEquipo.length}/4 héroes</p>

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
          {/* Muestra el coste y la potencia del equipo local. */}
          <section aria-labelledby="equipo-titulo">
            <h2 id="equipo-titulo">Equipo</h2>
            <p>Coste: {resumen.coste} créditos</p>
            <p>Potencia: {resumen.potencia}</p>
            <p>Roles: {resumen.roles.join(", ") || "Ninguno"}</p>

            {/* Cada botón retira el héroe del equipo mediante el reducer. */}
            {equipo.map((heroe) => (
              <p key={heroe.id}>
                {heroe.nombre}
                <button
                  onClick={() =>
                    dispatchEquipo({ tipo: "retirar", id: heroe.id })
                  }
                >
                  Retirar
                </button>
              </p>
            ))}

            {/* Vacía el equipo si tiene integrantes. */}
            {idsEquipo.length > 0 && (
              <button onClick={() => dispatchEquipo({ tipo: "vaciar" })}>
                Vaciar equipo
              </button>
            )}
          </section>

          <div className="buscador">
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>

            {/* Actualiza el texto que recibe la función de filtro. */}
            <input
              id="buscar-heroe"
              type="search"
              value={textoBusqueda}
              onChange={(evento) => actualizarBusqueda(evento.target.value)}
            />
          </div>

          <h2>{heroesFiltrados.length} héroes encontrados</h2>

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
                onReclutar={onReclutar}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
