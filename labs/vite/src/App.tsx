import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { esObjeto } from "../../../packages/dominio/estado";
import { catalogoSchema } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { reclutar } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./components/tarjetaHero/TarjetaHero";

// Guarda la dirección base común de la API.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  // Representa la carga, el error o los héroes recibidos.
  const [estadoCarga, setEstadoCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });

  // Guarda los héroes que se agregaron al equipo.
  const [equipo, setEquipo] = useState<Heroe[]>([]);

  // Guarda lo que se escribe en el buscador.
  const [textoBusqueda, setTextoBusqueda] = useState("");

  // Cambia al pulsar Reintentar para volver a consultar la API.
  const [intento, setIntento] = useState(0);

  // Actualiza el equipo usando la función de reclutamiento.
  const onReclutar = (heroe: Heroe) => {
    setEquipo((actual) => reclutar(actual, heroe));
  };

  // Consulta y valida el catálogo al iniciar o reintentar.
  useEffect(() => {
    const controller = new AbortController();

    setEstadoCarga({ estado: "cargando" });

    fetch(`${API_BASE_URL}/catalogo`, { signal: controller.signal })
      .then(async (respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No pudimos cargar los héroes");
        }

        // Trata la respuesta externa como desconocida hasta validarla.
        const datos: unknown = await respuesta.json();

        if (!esObjeto(datos)) {
          throw new Error("El catálogo recibido no es un objeto válido");
        }

        // Zod valida la lista y los campos de cada héroe.
        const resultado = catalogoSchema.safeParse(datos);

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
        // Guarda los héroes solo después de que Zod los valide.
        setEstadoCarga({ estado: "listo", datos: heroes });
      })
      .catch((error: unknown) => {
        // Ignora errores de una consulta que ya fue cancelada.
        if (controller.signal.aborted) {
          return;
        }

        const mensaje =
          error instanceof Error
            ? error.message
            : "Ocurrió un error al cargar los héroes";

        setEstadoCarga({ estado: "error", mensaje });
      });

    // Cancela la consulta si el componente deja de usarse.
    return () => controller.abort();
  }, [intento]);

  // Filtra los héroes cuando cambia la lista o el texto de búsqueda.
  const heroesFiltrados =
    estadoCarga.estado === "listo"
      ? filtrarHeroes(estadoCarga.datos, textoBusqueda)
      : [];

  // Resume el coste, la potencia y los roles del equipo actual.
  const resumen = resumirEquipo(equipo);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        {/* Muestra cuántos héroes hay en el equipo, de un máximo de cuatro. */}
        <p>Héroes en tu equipo: {equipo.length}/4</p>
      </header>

      {/* Muestra el resumen del equipo reclutado. */}
      <p>
        {resumen.coste} créditos · {resumen.potencia} de potencia
      </p>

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

          <div className="catalogo">
            {/* Cada tarjeta recibe los datos y la acción de reclutar. */}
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