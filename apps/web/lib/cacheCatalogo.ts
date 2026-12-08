// Crea una caché en memoria para compartir cargas del catálogo público.
export function crearCacheCatalogo<T>(
  cargar: () => Promise<T>,
): { obtener: () => Promise<T>; invalidar: () => void } {
  // Guarda el resultado exitoso y distingue un resultado undefined de una caché vacía.
  let valorCacheado: T | undefined;
  let tieneValorCacheado = false;

  // Comparte la misma promesa mientras la carga sigue pendiente.
  let peticionPendiente: Promise<T> | undefined;

  // Cambia al invalidar para que una petición antigua no sobrescriba la nueva caché.
  let version = 0;

  function obtener(): Promise<T> {
    // Si ya hay un resultado exitoso, lo devuelve sin repetir la petición.
    if (tieneValorCacheado) {
      return Promise.resolve(valorCacheado as T);
    }

    // Si ya hay una petición en curso, comparte esa misma promesa.
    if (peticionPendiente) {
      return peticionPendiente;
    }

    // Recuerda la versión para detectar si se invalida durante esta petición.
    const versionPeticion = version;
    const peticion = Promise.resolve().then(cargar);
    peticionPendiente = peticion;

    // Solo la petición vigente puede guardar el resultado en caché.
    peticion.then(
      (resultado) => {
        if (version === versionPeticion && peticionPendiente === peticion) {
          valorCacheado = resultado;
          tieneValorCacheado = true;
          peticionPendiente = undefined;
        }
      },
      () => {
        // Al fallar, limpia la petición para permitir que obtener() reintente.
        if (version === versionPeticion && peticionPendiente === peticion) {
          peticionPendiente = undefined;
        }
      },
    );

    return peticion;
  }

  function invalidar(): void {
    // Cambia la versión y descarta el resultado y la petición actuales.
    version += 1;
    valorCacheado = undefined;
    tieneValorCacheado = false;
    peticionPendiente = undefined;
  }

  return { obtener, invalidar };
}
