import type { Heroe } from "../../../../../packages/dominio/tipos";

// Tarjeta reutilizable que muestra un héroe y permite reclutarlo.
export function TarjetaHeroe({
  heroe,
  onReclutar,
}: {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
}) {
  return (
    <article className="superficie">
      {/* Muestra el retrato solo si el héroe tiene datos de arte. */}
      {heroe.arte && (
        <div
          className="retrato"
          role="img"
          aria-label={heroe.nombre}
          style={{
            // Ajusta el tamaño del fondo para mostrar la hoja de sprites completa.
            backgroundImage: `url(${heroe.arte.retrato})`,
            backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,

            // Selecciona la posición del retrato dentro de esa hoja.
            backgroundPosition: `${
              (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100
            }% ${(heroe.arte.fila / (heroe.arte.filas - 1)) * 100}%`,
          }}
        />
      )}

      {/* Muestra los datos principales del héroe. */}
      <div className="ficha">
        <small>{heroe.rol}</small>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>

        {/* Al hacer clic, avisa qué héroe se quiere reclutar. */}
        <button className="boton-primario" onClick={() => onReclutar(heroe)}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
