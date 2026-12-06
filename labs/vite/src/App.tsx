import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./components/tarjetaHero/TarjetaHero"; 

// Guarda la dirección base común de la API.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function App() {
  // Guarda la lista de héroes recibida desde la API.
  const [heroes, setHeroes] = useState<Heroe[]>([]);

  // Guarda un mensaje si falla la carga.
  const [error, setError] = useState("");

  // Indica si la app está buscando los héroes.
  const [cargando, setCargando] = useState(true);

  // Cambia al pulsar Reintentar para volver a consultar la API.
  const [intento, setIntento] = useState(0);

  // Guarda el héroe cuyo botón Reclutar se pulsó.
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null
  );

  // Consulta el catálogo al iniciar y cada vez que cambia intento.
  useEffect(() => {
    const controller = new AbortController();

    setCargando(true);
    setError("");

    // Agrega la ruta del catálogo a la dirección base común.
    fetch(`${API_BASE_URL}/catalogo`, { signal: controller.signal })
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No pudimos cargar los héroes");
        }

        return respuesta.json();
      })
      .then((datos) => {
        // Confirma que la respuesta tenga una lista de héroes.
        if (!Array.isArray(datos.heroes)) {
          throw new Error("Catálogo inválido");
        }

        setHeroes(datos.heroes);
      })
      .catch((error) => {
        // Evita mostrar errores de una búsqueda que fue cancelada.
        if (!controller.signal.aborted) {
          setError(String(error));
        }
      })
      .finally(() => {
        // Oculta el mensaje de carga cuando termina la consulta.
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    // Cancela la búsqueda si el componente deja de usarse.
    return () => controller.abort();
  }, [intento]);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      {cargando ? (
        <p role="status">Buscando héroes…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>

          {/* Aumenta el intento para volver a ejecutar el efecto de carga. */}
          <button onClick={() => setIntento((numero) => numero + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <h2>{heroes.length} héroes disponibles</h2>

          {/* Muestra el héroe cuando se pulsa su botón Reclutar. */}
          {heroeSeleccionado && (
            <p role="status">
              Seleccionaste a {heroeSeleccionado.nombre}
            </p>
          )}

          <div className="catalogo">
            {/* Cada tarjeta recibe los datos y la acción de reclutar. */}
            {heroes.map((heroe) => (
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