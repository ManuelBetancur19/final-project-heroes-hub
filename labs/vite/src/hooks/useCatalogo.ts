import { useEffect, useState } from "react";
import { cargarJSON } from "../../../../packages/dominio/cargar";
import { catalogoSchema } from "../../../../packages/dominio/esquemas";
import type { Heroe } from "../../../../packages/dominio/tipos";

export function useCatalogo(url: string) {
  // Guarda los héroes recibidos después de validarlos.
  const [heroes, setHeroes] = useState<Heroe[]>([]);

  // Guarda el mensaje que se muestra si ocurre un error.
  const [error, setError] = useState("");

  // Indica si la petición sigue en curso.
  const [cargando, setCargando] = useState(true);

  // Cambiar este valor vuelve a ejecutar el efecto.
  const [intento, setIntento] = useState(0);

  // Solicita de nuevo el catálogo.
  const reintentar = () => setIntento((actual) => actual + 1);

  useEffect(() => {
    const controller = new AbortController();

    // Limpia los datos y el error al iniciar una petición.
    setError("");
    setHeroes([]);
    setCargando(true);

    // Recibe datos desconocidos y los valida antes de guardarlos.
    cargarJSON<unknown>(url, controller.signal)
      .then((datos) => {
        const resultado = catalogoSchema.safeParse(datos);

        if (!resultado.success) {
          throw new Error("Catálogo inválido");
        }

        setHeroes(resultado.data.heroes);
      })
      .catch((error: unknown) => {
        // Ignora errores provocados por una petición cancelada.
        if (controller.signal.aborted) {
          return;
        }

        const mensaje =
          error instanceof Error
            ? error.message
            : "Error al cargar el catálogo";

        setError(mensaje);
      })
      .finally(() => {
        // Termina la carga si el efecto sigue activo.
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    // Cancela la petición si cambia la URL o se desmonta el componente.
    return () => controller.abort();
  }, [url, intento]);

  return { heroes, error, cargando, reintentar };
}
