import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { esObjeto } from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { TarjetaHeroe } from "./components/tarjetaHero/TarjetaHero";

// Guarda la dirección base común de la API.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Usa la misión de ejemplo del taller; su presupuesto 0 se conserva.
const MISION_ACTUAL = {
  nombre: "Apagón en el puerto",
  presupuesto: 0,
};

export function App() {
  // Representa la carga, el error o los héroes recibidos.
  const [estadoCarga, setEstadoCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  // Guarda lo que se escribe en el buscador.
  const [textoBusqueda, setTextoBusqueda] = useState("");

  // Cambia al pulsar Reintentar para volver a consultar la API.
  const [intento, setIntento] = useState(0);

  // Guarda el héroe cuyo botón Reclutar se pulsó.
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null
  );

  // Controla si se muestra el detalle de la misión.
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  // Calcula la etiqueta de la misión antes del return.
  const etiqueta = etiquetaMision(MISION_ACTUAL);

  // Carga el catálogo y valida su forma al iniciar o reintentar.
  useEffect(() => {
    const controller = new AbortController();
    const url = `${API_BASE_URL}/catalogo`;
    let heroesValidados: Heroe[] | null = null;

    setEstadoCarga({ estado: "cargando" });

    // Pide el catálogo y carga el esquema de validación en paralelo.
    Promise.all([
      cargarJSON<unknown>(url, controller.signal),
      import("../../../packages/dominio/esquemas"),
    ])
      .then(([datos, esquemas]) => {
        if (!esObjeto(datos)) {
          throw new Error("El catálogo recibido no es un objeto válido");
        }

        const resultado = esquemas.catalogoSchema.safeParse(datos);

        if (!resultado.success) {
          const detalles = resultado.error.issues
            .map((problema) => {
              const campo = problema.path.join(".");
              return `${campo}: ${problema.message}`;
            })
            .join("; ");

          throw new Error(`El catálogo no es válido. ${detalles}`);
        }

        return resultado.data.heroes;
      })
      .then((heroes) => {
        // Guarda el resultado para mostrarlo al finalizar la cadena.
        heroesValidados = heroes;
      })
      .catch((error: unknown) => {
        // Ignora errores de una petición que ya fue cancelada.
        if (controller.signal.aborted) {
          return;
        }

        const mensaje =
          error instanceof Error
            ? error.message
            : "Ocurrió un error al cargar los héroes";

        setEstadoCarga({ estado: "error", mensaje });
      })
      .finally(() => {
        // Marca la carga como lista si la petición terminó correctamente.
        if (!controller.signal.aborted && heroesValidados !== null) {
          setEstadoCarga({ estado: "listo", datos: heroesValidados });
        }
      });

    // Cancela la petición si el componente deja de usarse.
    return () => controller.abort();
  }, [intento]);

  // Filtra los héroes cuando cambia la lista o el texto de búsqueda.
  const heroesFiltrados =
    estadoCarga.estado === "listo"
      ? filtrarHeroes(estadoCarga.datos, textoBusqueda)
      : [];

  // Resume los tres primeros héroes cuando el catálogo está listo.
  const resumen =
    estadoCarga.estado === "listo"
      ? resumirEquipo(estadoCarga.datos.slice(0, 3))
      : null;

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        {/* Muestra el nombre y presupuesto de la misión. */}
        <section aria-labelledby="titulo-mision">
          <h2 id="titulo-mision">{etiqueta.nombre}</h2>
          <p>Presupuesto: {etiqueta.presupuesto} créditos</p>

          {/* Abre o cierra el detalle directamente en esta página. */}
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

      {estadoCarga.estado === "cargando" ? (
        <p role="status">Buscando héroes…</p>
      ) : estadoCarga.estado === "error" ? (
        <div role="alert">
          <p>{estadoCarga.mensaje}</p>

          {/* Cambia el intento para volver a consultar el catálogo. */}
          <button onClick={() => setIntento((numero) => numero + 1)}>
            Reintentar
          </button>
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

          {/* Muestra el héroe cuyo botón Reclutar se pulsó. */}
          {heroeSeleccionado && (
            <p role="status">
              Seleccionaste a {heroeSeleccionado.nombre}
            </p>
          )}

          <div className="catalogo">
            {/* Cada tarjeta recibe los datos y la acción de reclutar. */}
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