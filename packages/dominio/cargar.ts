export async function cargarJSON<T>(
    url: string,
    signal?: AbortSignal
): Promise<T> {
    // Envía la petición y pasa la señal opcional de cancelación.
    const response = await fetch(url, { signal });

    // Convierte respuestas como 404 en un error.
    if (!response.ok) {
        throw new Error(`Error al cargar: ${response.status}`);
    }

    // Devuelve el JSON; el tipo genérico no valida su contenido en ejecución.
    return response.json();
}