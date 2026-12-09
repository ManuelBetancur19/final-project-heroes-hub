"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSesion } from "../context/sesion";
import {
  crearMision,
  listarMisiones,
  type MisionAPI,
} from "../lib/operaciones";
import { obtenerLugares, type LugarAPI } from "../lib/servicios";
import styles from "./PublicarMision.module.css";
import { invalidarCampana } from "../app/actions/campana";

// Estas son las opciones aceptadas por el contrato OpenAPI de la API docente.
const rolesDisponibles = ["Vanguardia", "Control", "Soporte"] as const;
const esquemaMision = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Usa al menos 3 caracteres.")
    .max(60, "Máximo 60 caracteres."),
  lugarId: z.number().int().positive("Selecciona un lugar."),
  presupuesto: z.number().int().min(1).max(1000, "El máximo es 1000 créditos."),
  objetivo: z.number().int().min(1).max(400, "El máximo es 400 puntos."),
  rolesRequeridos: z
    .array(z.enum(rolesDisponibles))
    .min(1, "Selecciona al menos un rol.")
    .max(3)
    .refine(
      (roles) => new Set(roles).size === roles.length,
      "No repitas roles.",
    ),
});

type DatosMision = z.infer<typeof esquemaMision>;

function esMisionAPI(valor: unknown): valor is MisionAPI {
  if (typeof valor !== "object" || valor === null) return false;
  const mision = valor as Record<string, unknown>;
  return (
    Number.isInteger(mision.id) &&
    typeof mision.nombre === "string" &&
    Number.isInteger(mision.lugarId) &&
    Number.isFinite(mision.presupuesto) &&
    Number.isFinite(mision.objetivo) &&
    Array.isArray(mision.rolesRequeridos) &&
    mision.rolesRequeridos.every((rol) => typeof rol === "string")
  );
}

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
    : "No se pudo completar la operación.";
}

// Formulario de publicación y listado confirmado por la API para la cuenta coordinadora.
export function PublicarMision() {
  const router = useRouter();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const [lugares, setLugares] = useState<LugarAPI[]>([]);
  const [misiones, setMisiones] = useState<MisionAPI[]>([]);
  const [pagina, setPagina] = useState(1);
  const [haySiguiente, setHaySiguiente] = useState(false);
  const [hayAnterior, setHayAnterior] = useState(false);
  const [cargandoLugares, setCargandoLugares] = useState(true);
  const [cargandoMisiones, setCargandoMisiones] = useState(true);
  const [errorLugares, setErrorLugares] = useState("");
  const [errorMisiones, setErrorMisiones] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [intentoLugares, setIntentoLugares] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DatosMision>({
    resolver: zodResolver(esquemaMision),
    // Ceros indican que los valores aún no se han definido; Zod los rechaza hasta que se ingresen.
    defaultValues: {
      nombre: "",
      lugarId: 0,
      presupuesto: 0,
      objetivo: 0,
      rolesRequeridos: [],
    },
  });

  const actualizarMisiones = useCallback(async () => {
    if (!sesion) return;
    try {
      const respuesta = await listarMisiones(sesion.token, pagina);
      setMisiones(respuesta.results.filter(esMisionAPI));
      setHaySiguiente(Boolean(respuesta.next));
      setHayAnterior(Boolean(respuesta.previous));
    } catch (error) {
      limpiarSiNoAutorizado(error);
      setErrorMisiones(mensajeError(error));
    } finally {
      setCargandoMisiones(false);
    }
  }, [limpiarSiNoAutorizado, pagina, sesion]);

  useEffect(() => {
    let cancelado = false;
    obtenerLugares()
      .then((respuesta) => {
        if (!cancelado) setLugares(respuesta.results);
      })
      .catch((error: unknown) => {
        if (!cancelado) setErrorLugares(mensajeError(error));
      })
      .finally(() => {
        if (!cancelado) setCargandoLugares(false);
      });
    return () => {
      cancelado = true;
    };
  }, [intentoLugares]);

  useEffect(() => {
    void Promise.resolve().then(actualizarMisiones);
  }, [actualizarMisiones]);

  async function publicar(datos: DatosMision) {
    if (!sesion) return;
    setErrorEnvio("");
    setConfirmacion("");
    const validacion = esquemaMision.safeParse(datos);
    if (!validacion.success) {
      setErrorEnvio(
        validacion.error.issues.map((issue) => issue.message).join(" "),
      );
      return;
    }

    try {
      const respuesta = await crearMision(sesion.token, validacion.data);
      const id = esMisionAPI(respuesta) ? respuesta.id : null;
      // La portada se genera en servidor y se cachea; invalida su dato tras crear.
      await invalidarCampana();
      router.refresh();
      setConfirmacion(
        id ? `Misión publicada con ID ${id}.` : "Misión publicada por la API.",
      );
      reset({
        nombre: "",
        lugarId: 0,
        presupuesto: 0,
        objetivo: 0,
        rolesRequeridos: [],
      });
      setCargandoMisiones(true);
      setErrorMisiones("");
      await actualizarMisiones();
    } catch (error) {
      limpiarSiNoAutorizado(error);
      setErrorEnvio(mensajeError(error));
    }
  }

  function recargarMisiones() {
    setCargandoMisiones(true);
    setErrorMisiones("");
    void actualizarMisiones();
  }

  function cambiarPagina(nuevaPagina: number) {
    setCargandoMisiones(true);
    setPagina(nuevaPagina);
  }

  function reintentarLugares() {
    setCargandoLugares(true);
    setErrorLugares("");
    setIntentoLugares((intento) => intento + 1);
  }

  return (
    <div className={styles.contenido}>
      <p className="kicker">Herramientas de coordinación</p>
      <h2>Publicar una misión</h2>
      <p>La API asigna el rol y valida la autorización al guardar.</p>

      <form
        className={`${styles.formulario} superficie`}
        onSubmit={handleSubmit(publicar)}
        noValidate
      >
        <div className={styles.campo}>
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input
            id="mision-nombre"
            maxLength={60}
            aria-invalid={Boolean(errors.nombre)}
            {...register("nombre")}
          />
          {errors.nombre?.message && (
            <p role="alert">{errors.nombre.message}</p>
          )}
        </div>
        <div className={styles.campo}>
          <label htmlFor="mision-lugar">Lugar</label>
          <select
            id="mision-lugar"
            aria-invalid={Boolean(errors.lugarId)}
            disabled={cargandoLugares || lugares.length === 0}
            {...register("lugarId", { valueAsNumber: true })}
          >
            <option value={0}>
              {cargandoLugares ? "Cargando lugares…" : "Selecciona un lugar"}
            </option>
            {lugares.map((lugar) => (
              <option key={lugar.id} value={lugar.id}>
                {lugar.nombre}
              </option>
            ))}
          </select>
          {errors.lugarId?.message && (
            <p role="alert">{errors.lugarId.message}</p>
          )}
          {errorLugares && (
            <div role="alert">
              <p>{errorLugares}</p>
              <button type="button" onClick={reintentarLugares}>
                Reintentar lugares
              </button>
            </div>
          )}
        </div>
        <div className={styles.numeros}>
          <div className={styles.campo}>
            <label htmlFor="mision-presupuesto">Presupuesto (1–1000)</label>
            <input
              id="mision-presupuesto"
              type="number"
              min={1}
              max={1000}
              step={1}
              aria-invalid={Boolean(errors.presupuesto)}
              {...register("presupuesto", { valueAsNumber: true })}
            />
            {errors.presupuesto?.message && (
              <p role="alert">{errors.presupuesto.message}</p>
            )}
          </div>
          <div className={styles.campo}>
            <label htmlFor="mision-objetivo">Potencia mínima (1–400)</label>
            <input
              id="mision-objetivo"
              type="number"
              min={1}
              max={400}
              step={1}
              aria-invalid={Boolean(errors.objetivo)}
              {...register("objetivo", { valueAsNumber: true })}
            />
            {errors.objetivo?.message && (
              <p role="alert">{errors.objetivo.message}</p>
            )}
          </div>
        </div>
        <fieldset className={styles.roles}>
          <legend>Roles requeridos</legend>
          {rolesDisponibles.map((rol) => (
            <label key={rol}>
              <input
                type="checkbox"
                value={rol}
                {...register("rolesRequeridos")}
              />
              {rol}
            </label>
          ))}
          {errors.rolesRequeridos?.message && (
            <p role="alert">{errors.rolesRequeridos.message}</p>
          )}
        </fieldset>
        {errorEnvio && <p role="alert">No se pudo publicar: {errorEnvio}</p>}
        {confirmacion && <p role="status">{confirmacion}</p>}
        <button
          className="boton-primario"
          type="submit"
          disabled={isSubmitting || cargandoLugares || lugares.length === 0}
        >
          {isSubmitting ? "Publicando…" : "Publicar misión"}
        </button>
      </form>

      <section className={styles.lista} aria-labelledby="misiones-publicadas">
        <div className={styles.cabeceraLista}>
          <div>
            <h2 id="misiones-publicadas">
              Misiones disponibles para la cuenta
            </h2>
            <p>Lista confirmada por la API docente.</p>
          </div>
          <button
            type="button"
            onClick={recargarMisiones}
            disabled={cargandoMisiones}
          >
            Actualizar
          </button>
        </div>
        {cargandoMisiones ? (
          <p role="status">Cargando misiones…</p>
        ) : errorMisiones ? (
          <p role="alert">{errorMisiones}</p>
        ) : misiones.length === 0 ? (
          <p role="status">No hay misiones en esta página.</p>
        ) : (
          <ul>
            {misiones.map((mision) => (
              <li key={mision.id}>
                <strong>{mision.nombre}</strong>
                <span>
                  {" "}
                  · ID {mision.id} ·{" "}
                  {lugares.find((lugar) => lugar.id === mision.lugarId)
                    ?.nombre ?? "Lugar no disponible"}
                </span>
              </li>
            ))}
          </ul>
        )}
        {(hayAnterior || haySiguiente) && (
          <nav
            className={styles.paginacion}
            aria-label="Paginación de misiones"
          >
            <button
              type="button"
              disabled={!hayAnterior || cargandoMisiones}
              onClick={() => cambiarPagina(Math.max(1, pagina - 1))}
            >
              Anterior
            </button>
            <span>Página {pagina}</span>
            <button
              type="button"
              disabled={!haySiguiente || cargandoMisiones}
              onClick={() => cambiarPagina(pagina + 1)}
            >
              Siguiente
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
