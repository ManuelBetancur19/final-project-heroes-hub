"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Heroe } from "../../../packages/dominio/tipos";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { FormacionCatalogo } from "./FormacionCatalogo";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { obtenerTodosHeroes } from "../lib/servicios";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import { API_NEXO } from "../lib/config";
import {
  cargarDatosCampana,
  type LugarCatalogo,
  type MisionCatalogo,
} from "../lib/catalogoServidor";
import { ExpedienteMision } from "./ExpedienteMision";
import { SimulacionOperacion } from "./SimulacionOperacion";
import { RetratoHeroe } from "./RetratoHeroe";
import Image from "next/image";
import styles from "./FormacionMision.module.css";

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
  const { sesion, cargandoSesion, limpiarSiNoAutorizado } = useSesion();
  const { ids, despachar, ocupado } = useEquipo();
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [mision, setMision] = useState<MisionGraphQL | null>(null);
  const [misionCatalogo, setMisionCatalogo] = useState<MisionCatalogo | null>(null);
  const [lugar, setLugar] = useState<LugarCatalogo | null>(null);
  const [expedienteAbierto, setExpedienteAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const destinoAcceso = `/ingresar?returnTo=${encodeURIComponent(`/formacion/${misionId}`)}`;

  const cargar = useCallback(async () => {
    if (!sesion) return;
    try {
      const [todosLosHeroes, detalle, catalogo] = await Promise.all([
        obtenerTodosHeroes(),
        consultarMision(misionId),
        cargarDatosCampana(API_NEXO),
      ]);
      setHeroes(todosLosHeroes);
      setMision(detalle);
      const datosMision = catalogo.misiones.find((item) => item.id === misionId);
      if (!datosMision) {
        setMisionCatalogo(null);
        setLugar(null);
      } else {
        setMisionCatalogo(datosMision);
        setLugar(catalogo.lugares.find((item) => item.id === datosMision.lugarId) ?? null);
      }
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
    if (cargandoSesion) return;
    if (!sesion) {
      router.replace(destinoAcceso);
      return;
    }
    void Promise.resolve().then(cargar);
  }, [cargandoSesion, cargar, destinoAcceso, router, sesion]);

  if (cargandoSesion) {
    return <p role="status" aria-live="polite">Restaurando tu sesión…</p>;
  }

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
  if (!mision || !misionCatalogo) {
    return (
      <section role="alert">
        <h2>La misión no existe</h2>
        <p>La API no encontró la misión solicitada.</p>
        <Link href="/">Volver a la campaña</Link>
      </section>
    );
  }

  const integrantes = ids
    .map((id) => heroes.find((heroe) => heroe.id === id))
    .filter((heroe): heroe is Heroe => Boolean(heroe));

  return (
    <div className={styles.paginaFormacion}>
      <Link className={styles.volver} href="/">
        ← Volver a la campaña
      </Link>

      <header className={styles.encabezado}>
        <div>
          <p className={`kicker ${styles.kicker}`}>Preparación del escuadrón</p>
          <h1>{mision.nombre}</h1>
          <p>
            Recluta tus unidades. Equilibra los roles. Prepara la operación.
          </p>
          <p className={styles.contextoMision}>
            {misionCatalogo.riesgo || "Riesgo no informado"} · {lugar?.nombre ?? mision.lugar.nombre}
          </p>
        </div>
        <button className={styles.enlaceObjetivo} type="button" onClick={() => setExpedienteAbierto(true)}>
          Objetivo y condiciones <span aria-hidden="true">↗</span>
        </button>
      </header>

      <section className={styles.cuartel} aria-label="Cuartel de operaciones">
        <Image
          className={styles.fondoCuartel}
          src={IMAGEN_MISION_NEXO}
          alt=""
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1440px"
        />
        <div className={styles.sombraCuartel} aria-hidden="true" />
        <div className={styles.datosCuartel}>
          <span>Cuartel de operaciones</span>
          <span>
            {integrantes.length}/{MAX_HEROES_EQUIPO} unidades · {misionCatalogo.riesgo || "Riesgo no informado"}
          </span>
          <span className={styles.lugarCuartel}>{lugar?.nombre ?? mision.lugar.nombre}</span>
        </div>

        <ol className={styles.plazas} aria-label="Plazas del escuadrón">
          {Array.from({ length: MAX_HEROES_EQUIPO }, (_, indice) => {
            const heroe = integrantes[indice];
            return (
              <li className={styles.plaza} key={heroe?.id ?? `plaza-${indice}`}>
                {heroe ? (
                  <>
                    <div className={styles.retratoPlaza}>
                      <RetratoHeroe
                        arte={heroe.arte}
                        nombre={heroe.nombre}
                        cuerpoCompleto
                        sinMarco
                        celdaCuadrada
                        sizes="(max-width: 640px) 42vw, 180px"
                      />
                    </div>
                    <p className={styles.nombrePlaza}>{heroe.nombre}</p>
                    <button
                      className={styles.quitarPlaza}
                      type="button"
                      disabled={ocupado}
                      onClick={() =>
                        despachar({ tipo: "retirar", id: heroe.id })
                      }
                      aria-label={`Retirar a ${heroe.nombre} del escuadrón`}
                    >
                      Retirar
                    </button>
                    <span className={styles.numeroPlaza}>
                      Plaza {indice + 1}
                    </span>
                  </>
                ) : (
                  <a className={styles.plazaVacia} href="#arsenal">
                    <span className={styles.mas} aria-hidden="true">
                      +
                    </span>
                    <strong>Reclutar unidad</strong>
                    <span>Plaza {indice + 1}</span>
                  </a>
                )}
              </li>
            );
          })}
        </ol>
        <p className={styles.instruccionCuartel}>
          {integrantes.length === 0
            ? "Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior."
            : `${integrantes.length} ${integrantes.length === 1 ? "unidad lista" : "unidades listas"} para la operación.`}
        </p>
      </section>

      <FormacionCatalogo
        heroes={heroes}
        misionId={misionId}
        mision={misionCatalogo}
        lugar={lugar ?? undefined}
        onVerMision={() => setExpedienteAbierto(true)}
      />
      <SimulacionOperacion mision={misionCatalogo} heroes={heroes} />
      <ExpedienteMision
        mision={misionCatalogo}
        lugar={lugar ?? undefined}
        abierto={expedienteAbierto}
        onCerrar={() => setExpedienteAbierto(false)}
      />
    </div>
  );
}
