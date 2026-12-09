import Image from "next/image";
import type { Heroe } from "../../../packages/dominio/tipos";
import styles from "./RetratoHeroe.module.css";

type Props = {
  arte?: Heroe["arte"];
  nombre: string;
  sizes?: string;
  prioridad?: boolean;
  cuerpoCompleto?: boolean;
  sinMarco?: boolean;
  celdaCuadrada?: boolean;
};

// Recorta del atlas el retrato que describe la respuesta de la API.
export function RetratoHeroe({
  arte,
  nombre,
  sizes = "(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 320px",
  prioridad = false,
  cuerpoCompleto = false,
  sinMarco = false,
  celdaCuadrada = false,
}: Props) {
  const src = cuerpoCompleto
    ? (arte?.cuerpoCompleto ?? arte?.retrato)
    : arte?.retrato;

  if (!arte || !src) {
    return (
      <div className={`${styles.marco} ${styles.sinImagen}`} aria-hidden="true">
        Retrato no disponible
      </div>
    );
  }

  return (
    <div
      className={`${styles.marco} ${cuerpoCompleto ? styles.marcoCompleto : ""} ${sinMarco ? styles.marcoTransparente : ""} ${celdaCuadrada ? styles.marcoAtlasCuadrado : ""}`}
    >
      <Image
        src={src}
        alt={
          cuerpoCompleto ? `${nombre}, cuerpo completo` : `Retrato de ${nombre}`
        }
        width={arte.columnas * 160}
        height={arte.filas * 160}
        unoptimized={process.env.NODE_ENV === "development"}
        sizes={sizes}
        loading={prioridad ? undefined : "lazy"}
        priority={prioridad}
        className={styles.imagen}
        style={{
          width: `${arte.columnas * 100}%`,
          height: `${arte.filas * 100}%`,
          left: `-${arte.columna * 100}%`,
          top: `-${arte.fila * 100}%`,
        }}
      />
    </div>
  );
}
