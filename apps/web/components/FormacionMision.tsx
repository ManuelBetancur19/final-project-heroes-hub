"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Heroe } from "../../../packages/dominio/tipos";
import { FormacionCatalogo } from "./FormacionCatalogo";
import { useSesion } from "../context/sesion";
import { obtenerTodosHeroes } from "../lib/servicios";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";

type Props = { misionId: number };

function mensajeError(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "mensaje" in error &&
    typeof error.mensaje === "string"
  )
    return error.mensaje;
  return error instanceof Error
    ? error.message
    : "No se pudo cargar la misión.";
}

// Comprueba la sesión antes de consultar el briefing o cargar los héroes para formar.
export function FormacionMision({ misionId }: Props) {
  const router = useRouter();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [mision, setMision] = useState<MisionGraphQL | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const destinoAcceso = `/ingresar?returnTo=${encodeURIComponent(`/formacion/${misionId}`)}`;

  const cargar = useCallback(async () => {
    if (!sesion) return;
    try {
      const [todosLosHeroes, detalle] = await Promise.all([
        obtenerTodosHeroes(),
        consultarMision(misionId),
      ]);
      setHeroes(todosLosHeroes);
      setMision(detalle);
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      if (
        typeof errorRecibido === "object" &&
        errorRecibido !== null &&
        "status" in errorRecibido &&
        errorRecibido.status === 404
      ) {
        setMision(null);
        setError("");
      } else {
        setError(mensajeError(errorRecibido));
      }
    } finally {
      setCargando(false);
    }
  }, [limpiarSiNoAutorizado, misionId, sesion]);

  function reintentarCarga() {
    setCargando(true);
    setError("");
    void Promise.resolve().then(cargar);
  }

  useEffect(() => {
    if (!sesion) {
      router.replace(destinoAcceso);
      return;
    }
    void Promise.resolve().then(cargar);
  }, [cargar, destinoAcceso, router, sesion]);

  if (!sesion) {
    return (
      <section role="status" aria-live="polite">
        <h1>Inicia sesión para formar el equipo</h1>
        <p>Tu selección se habilita después de verificar la sesión.</p>
        <Link className="boton-primario" href={destinoAcceso}>
          Ir a ingresar
        </Link>
      </section>
    );
  }

  if (cargando)
    return (
      <p role="status" aria-live="polite">
        Cargando misión y catálogo…
      </p>
    );
  if (error) {
    return (
      <section role="alert">
        <h2>No se pudo cargar la formación</h2>
        <p>{error}</p>
        <button
          className="boton-primario"
          type="button"
          onClick={reintentarCarga}
        >
          Reintentar
        </button>
      </section>
    );
  }
  if (!mision) {
    return (
      <section role="alert">
        <h2>La misión no existe</h2>
        <p>La API no encontró la misión solicitada.</p>
        <Link href="/">Volver a la campaña</Link>
      </section>
    );
  }

  return (
    <>
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {misionId}</h1>
      <section aria-labelledby="titulo-briefing">
        <h2 id="titulo-briefing">{mision.nombre}</h2>
        <p>Lugar: {mision.lugar.nombre}</p>
        <h3>Héroes de la misión</h3>
        {mision.heroes.length === 0 ? (
          <p>Esta misión no tiene héroes asociados.</p>
        ) : (
          <ul>
            {mision.heroes.map((heroe) => (
              <li key={heroe.id}>
                {heroe.nombre} · {heroe.rol}
              </li>
            ))}
          </ul>
        )}
      </section>
      <FormacionCatalogo
        heroes={heroes}
        misionId={misionId}
        presupuesto={mision.presupuesto}
      />
    </>
  );
}
