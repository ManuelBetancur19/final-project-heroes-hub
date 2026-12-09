"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { LugarCatalogo, MisionCatalogo } from "../lib/catalogoServidor";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import {
  crearEquipo,
  listarAsignaciones,
  listarEquipos,
} from "../lib/operaciones";
import { equipoSchema } from "../lib/formulario";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { asignarEquipo, type AsignacionGraphQL } from "../lib/consultas";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./PanelEquipo.module.css";

type Props = {
  misionId: number;
  heroes: Heroe[];
  mision: MisionCatalogo;
  lugar?: LugarCatalogo;
  onVerMision: () => void;
};
type DatosEquipo = z.infer<typeof equipoSchema>;
type CargaEquiposGuardados = {
  token: string;
  equipos: Equipo[];
  error: string;
};
type ErrorSeleccionEquipo = { token: string; mensaje: string };
type ErrorSolicitud =
  | { tipo: "formato"; mensaje: string }
  | { tipo: "http"; status: number; mensaje: string }
  | { tipo: "graphql"; mensaje: string }
  | { tipo: "red"; mensaje: string }
  | { tipo: "inesperado"; mensaje: string };

// Separa un rechazo HTTP de un problema de red o una respuesta mal formada.
function clasificarError(error: unknown): ErrorSolicitud {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    const mensaje =
      "mensaje" in error && typeof error.mensaje === "string"
        ? error.mensaje
        : error instanceof Error
          ? error.message
          : "La API rechazó la solicitud.";
    return { tipo: "http", status: error.status, mensaje };
  }
  if (error instanceof Error && "tipo" in error && error.tipo === "graphql") {
    return { tipo: "graphql", mensaje: error.message };
  }
  if (error instanceof SyntaxError) {
    return {
      tipo: "formato",
      mensaje: "La respuesta de la API no contiene JSON válido.",
    };
  }
  if (error instanceof TypeError) {
    return {
      tipo: "red",
      mensaje: "No se pudo conectar con la API. Revisa la conexión.",
    };
  }
  return {
    tipo: "inesperado",
    mensaje:
      error instanceof Error ? error.message : "Ocurrió un error inesperado.",
  };
}

function tituloError(error: ErrorSolicitud): string {
  if (error.tipo === "formato") return "Respuesta de formato inválido";
  if (error.tipo === "http") return "La API respondió con HTTP " + error.status;
  if (error.tipo === "graphql") return "Error de GraphQL";
  if (error.tipo === "red") return "Fallo de conexión";
  return "No se pudo completar la operación";
}

function BarraProgreso({
  valor,
  maximo,
  etiqueta,
}: {
  valor: number;
  maximo: number;
  etiqueta: string;
}) {
  const porcentaje = maximo > 0 ? Math.min(100, (valor / maximo) * 100) : 0;
  return (
    <div
      className={styles.progreso}
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={maximo}
      aria-valuenow={Math.min(valor, maximo)}
    >
      <span style={{ width: porcentaje + "%" }} />
    </div>
  );
}

// Permite seleccionar integrantes, validar el formulario y guardar el equipo.
export function PanelEquipo({
  misionId,
  heroes,
  mision,
  lugar,
  onVerMision,
}: Props) {
  const { ids, despachar, ocupado } = useEquipo();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const token = sesion?.token;
  const [errorServidor, setErrorServidor] = useState<ErrorSolicitud | null>(
    null,
  );
  const [errorLista, setErrorLista] = useState<ErrorSolicitud | null>(null);
  const [resultado, setResultado] = useState<Equipo | null>(null);
  const [equiposActualizados, setEquiposActualizados] = useState<
    unknown[] | null
  >(null);
  const [asignacion, setAsignacion] = useState<AsignacionGraphQL | null>(null);
  const [asignacionesActualizadas, setAsignacionesActualizadas] = useState<
    unknown[] | null
  >(null);
  const [errorAsignacion, setErrorAsignacion] = useState<ErrorSolicitud | null>(
    null,
  );
  const [errorListaAsignaciones, setErrorListaAsignaciones] =
    useState<ErrorSolicitud | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [cargaEquiposGuardados, setCargaEquiposGuardados] =
    useState<CargaEquiposGuardados | null>(null);
  const [errorSeleccionEquipo, setErrorSeleccionEquipo] =
    useState<ErrorSeleccionEquipo | null>(null);
  const cargaActual =
    token && cargaEquiposGuardados?.token === token
      ? cargaEquiposGuardados
      : null;
  const equiposGuardados = cargaActual?.equipos ?? [];
  const cargandoEquipos = Boolean(token && !cargaActual);
  const errorEquiposGuardados =
    cargaActual?.error ||
    (token && errorSeleccionEquipo?.token === token
      ? errorSeleccionEquipo.mensaje
      : "");
  const [equipoGuardadoId, setEquipoGuardadoId] = useState("");
  const { presupuesto, objetivo, rolesRequeridos } = {
    presupuesto: mision.presupuesto,
    objetivo: mision.objetivo,
    rolesRequeridos: mision.rolesRequeridos,
  };
  const integrantes = heroes.filter((heroe) => ids.includes(heroe.id));
  const coste = integrantes.reduce((total, heroe) => total + heroe.coste, 0);
  const potencia = Math.round(
    integrantes.reduce(
      (total, heroe) =>
        total + (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3,
      0,
    ),
  );
  const rolesFaltantes = rolesRequeridos.filter(
    (rol) => !integrantes.some((heroe) => heroe.rol === rol),
  );
  const formacionValida =
    ids.length >= 2 &&
    ids.length <= MAX_HEROES_EQUIPO &&
    coste <= presupuesto &&
    potencia >= objetivo &&
    rolesFaltantes.length === 0;
  const seleccionCoincide =
    resultado !== null &&
    resultado.integrantes.length === ids.length &&
    resultado.integrantes.every((id) => ids.includes(id));
  const formatoNumero = new Intl.NumberFormat("es-CO");

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: { nombre: "", integrantes: ids },
  });

  // Mantiene los integrantes del formulario sincronizados con las tarjetas reclutadas.
  useEffect(() => {
    setValue("integrantes", ids);
  }, [ids, setValue]);

  // Permite recuperar equipos guardados por la cuenta autenticada para esta misión.
  useEffect(() => {
    if (!token) return;
    let cancelado = false;
    listarEquipos(token)
      .then((respuesta) => {
        if (cancelado) return;
        const interpretados = respuesta.map(interpretarEquipo);
        setCargaEquiposGuardados({
          token,
          equipos: interpretados.flatMap((item) =>
            item.ok ? [item.equipo] : [],
          ),
          error: interpretados.some((item) => !item.ok)
            ? "Algunos equipos guardados tienen un formato inválido."
            : "",
        });
      })
      .catch((errorRecibido: unknown) => {
        if (cancelado) return;
        limpiarSiNoAutorizado(errorRecibido);
        setCargaEquiposGuardados({
          token,
          equipos: [],
          error:
            errorRecibido instanceof Error
              ? errorRecibido.message
              : "No se pudieron cargar los equipos guardados.",
        });
      });
    return () => {
      cancelado = true;
    };
  }, [limpiarSiNoAutorizado, token]);

  function seleccionarEquipoGuardado(valor: string) {
    setEquipoGuardadoId(valor);
    setErrorSeleccionEquipo(
      token ? { token, mensaje: "" } : null,
    );
    if (!valor) {
      setResultado(null);
      despachar({ tipo: "vaciar" });
      return;
    }
    const equipo = equiposGuardados.find((item) => item.id === Number(valor));
    if (!equipo) {
      if (token) {
        setErrorSeleccionEquipo({
          token,
          mensaje: "No se encontró ese equipo guardado.",
        });
      }
      return;
    }
    const idsDisponibles = new Set(heroes.map((heroe) => heroe.id));
    const integrantesDesconocidos = equipo.integrantes.filter(
      (id) => !idsDisponibles.has(id),
    );
    if (integrantesDesconocidos.length > 0) {
      if (token) {
        setErrorSeleccionEquipo({
          token,
          mensaje:
            "No se puede cargar este equipo: algunos héroes ya no están en el catálogo.",
        });
      }
      return;
    }
    despachar({ tipo: "cargar", ids: equipo.integrantes });
    setResultado(equipo);
  }

  async function enviar(datos: DatosEquipo) {
    if (!sesion) return;
    setErrorServidor(null);
    setErrorLista(null);
    setResultado(null);
    setEquiposActualizados(null);

    const validacion = equipoSchema.safeParse(datos);
    if (!validacion.success) {
      for (const problema of validacion.error.issues) {
        if (problema.path[0] === "nombre") {
          setError("nombre", { type: "validate", message: problema.message });
        } else {
          setError("integrantes", {
            type: "validate",
            message: problema.message,
          });
        }
      }
      return;
    }

    try {
      const equipoInterpretado = interpretarEquipo(
        await crearEquipo(sesion.token, validacion.data),
      );
      if (!equipoInterpretado.ok) {
        setErrorServidor({
          tipo: "formato",
          mensaje: equipoInterpretado.error,
        });
        return;
      }
      setResultado(equipoInterpretado.equipo);
      try {
        setEquiposActualizados(await listarEquipos(sesion.token));
      } catch (errorConsulta) {
        limpiarSiNoAutorizado(errorConsulta);
        setErrorLista(clasificarError(errorConsulta));
      }
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setErrorServidor(clasificarError(errorRecibido));
    }
  }

  function reenviar() {
    void handleSubmit(enviar)();
  }

  async function actualizarListaAsignaciones() {
    if (!sesion) return;
    setErrorListaAsignaciones(null);
    try {
      setAsignacionesActualizadas(await listarAsignaciones(sesion.token));
    } catch (errorConsulta) {
      limpiarSiNoAutorizado(errorConsulta);
      setErrorListaAsignaciones(clasificarError(errorConsulta));
    }
  }

  async function asignar() {
    if (!sesion || !resultado || !seleccionCoincide || !formacionValida) return;
    setAsignando(true);
    setErrorAsignacion(null);
    setErrorListaAsignaciones(null);
    setAsignacion(null);
    try {
      const respuesta = await asignarEquipo(sesion.token, {
        equipoId: resultado.id,
        misionId,
      });
      setAsignacion(respuesta);
      await actualizarListaAsignaciones();
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setErrorAsignacion(clasificarError(errorRecibido));
    } finally {
      setAsignando(false);
    }
  }

  return (
    <aside className={styles.panel} aria-label="Planificador de misión">
      <header className={styles.encabezado}>
        <div>
          <p className="kicker">Planificador de misión</p>
          <h2>{mision.nombre}</h2>
        </div>
        <span className={styles.estadoPanel}>
          {formacionValida ? "Equipo apto" : "En preparación"}
        </span>
      </header>

      <section className={styles.resumenMision} aria-label="Resumen de la misión">
        <p>{mision.descripcion || "Prepara un equipo para esta operación."}</p>
        <button type="button" onClick={onVerMision}>
          Ver requisitos de esta misión <span aria-hidden="true">↗</span>
        </button>
        <p className={styles.limitesMision}>
          {Math.max(2, new Set(rolesRequeridos).size)}–{MAX_HEROES_EQUIPO} héroes
          <span aria-hidden="true"> · </span>Máx. {new Intl.NumberFormat("es-CO").format(presupuesto)} cr.
          <span aria-hidden="true"> · </span>Mín. {new Intl.NumberFormat("es-CO").format(objetivo)} pts
        </p>
        <div className={styles.rolesMision} aria-label="Roles requeridos">
          <span>Roles:</span>
          {rolesRequeridos.length ? rolesRequeridos.map((rol) => <strong key={rol}>{rol}</strong>) : <span>Sin roles requeridos</span>}
        </div>
        <dl className={styles.contextoMision}>
          <div><dt>Riesgo</dt><dd>{mision.riesgo || "No informado"}</dd></div>
          <div><dt>Objetivo</dt><dd>{new Intl.NumberFormat("es-CO").format(objetivo)} pts</dd></div>
          <div><dt>Lugar</dt><dd>{lugar?.nombre ?? "No informado"}</dd></div>
        </dl>
      </section>

      <details className={styles.cargarGuardado}>
        <summary>Cargar un equipo guardado</summary>
        <label htmlFor="equipo-guardado-formacion">
          <select
            id="equipo-guardado-formacion"
            value={equipoGuardadoId}
            onChange={(evento) =>
              seleccionarEquipoGuardado(evento.target.value)
            }
            disabled={ocupado || cargandoEquipos || equiposGuardados.length === 0}
          >
            <option value="">
              {cargandoEquipos
                ? "Cargando tus equipos…"
                : equiposGuardados.length === 0
                  ? "No tienes equipos guardados"
                  : "Elige un equipo"}
            </option>
            {equiposGuardados.map((equipo) => (
              <option value={equipo.id} key={equipo.id}>
                {equipo.nombre} · {equipo.integrantes.length} héroes
              </option>
            ))}
          </select>
        </label>
        {errorEquiposGuardados && (
          <p className={styles.error} role="alert">
            {errorEquiposGuardados}
          </p>
        )}
      </details>

      <details className={styles.escuadron} open>
      <summary>Tu escuadrón · {integrantes.length}/{MAX_HEROES_EQUIPO}</summary>
      <fieldset className={styles.plazasEquipo}>
        <legend>Unidades seleccionadas</legend>
        <ol>
          {Array.from({ length: MAX_HEROES_EQUIPO }, (_, indice) => {
            const heroe = integrantes[indice];
            return (
              <li key={heroe?.id ?? "integrante-" + indice}>
                {heroe ? (
                  <>
                    <div className={styles.miniRetrato}>
                      <RetratoHeroe
                        arte={heroe.arte}
                        nombre={heroe.nombre}
                        cuerpoCompleto
                        sizes="48px"
                      />
                    </div>
                    <span className={styles.nombreIntegrante}>
                      <strong>{heroe.nombre}</strong>
                      <small>{heroe.rol}</small>
                    </span>
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() =>
                        despachar({ tipo: "retirar", id: heroe.id })
                      }
                      aria-label={"Retirar a " + heroe.nombre}
                    >
                      Quitar
                    </button>
                  </>
                ) : (
                  <>
                    <span className={styles.iconoVacio} aria-hidden="true">
                      +
                    </span>
                    <span className={styles.nombreIntegrante}>
                      <strong>Recluta un agente</strong>
                      <small>Plaza {indice + 1}</small>
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </fieldset>
      </details>

      <section className={styles.metricas} aria-label="Resumen del equipo">
        <div>
          <p>
            <strong>Presupuesto</strong>
            <span>
              {formatoNumero.format(coste)} /{" "}
              {formatoNumero.format(presupuesto)} cr.
            </span>
          </p>
          <BarraProgreso
            valor={coste}
            maximo={presupuesto}
            etiqueta="Presupuesto utilizado"
          />
        </div>
        <div>
          <p>
            <strong>Potencia del equipo</strong>
            <span>
              {formatoNumero.format(potencia)} /{" "}
              {formatoNumero.format(objetivo)}
            </span>
          </p>
          <BarraProgreso
            valor={potencia}
            maximo={objetivo}
            etiqueta="Potencia del equipo respecto al mínimo"
          />
        </div>
      </section>

      <section
        id="condiciones-mision"
        className={styles.condiciones}
        aria-labelledby="titulo-condiciones-equipo"
      >
        <h3 id="titulo-condiciones-equipo">Condiciones de la misión</h3>
        <ul>
          <li data-cumple={ids.length >= 2}>
            {ids.length >= 2 ? "✓" : "○"} {ids.length} de {MAX_HEROES_EQUIPO}{" "}
            plazas · mínimo 2
          </li>
          <li data-cumple={coste <= presupuesto}>
            {coste <= presupuesto ? "✓" : "○"}{" "}
            {coste <= presupuesto
              ? formatoNumero.format(presupuesto - coste) +
                " créditos disponibles"
              : "Excede el presupuesto por " +
                formatoNumero.format(coste - presupuesto) +
                " créditos"}
          </li>
          <li data-cumple={potencia >= objetivo}>
            {potencia >= objetivo ? "✓" : "○"}{" "}
            {potencia >= objetivo
              ? "Potencia mínima alcanzada"
              : "Faltan " +
                formatoNumero.format(objetivo - potencia) +
                " puntos de potencia"}
          </li>
          {rolesRequeridos.map((rol) => {
            const cumple = !rolesFaltantes.includes(rol);
            return (
              <li key={rol} data-cumple={cumple}>
                {cumple ? "✓" : "○"} {rol}
              </li>
            );
          })}
        </ul>
      </section>

      <details className={styles.formularioEquipo}>
        <summary>Guardar este escuadrón</summary>
        <form onSubmit={handleSubmit(enviar)} noValidate>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            autoComplete="off"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
            {...register("nombre")}
          />
          {errors.nombre?.message && (
            <p id="error-nombre-equipo" role="alert">
              {errors.nombre.message}
            </p>
          )}
          {errors.integrantes?.message && (
            <p role="alert">{errors.integrantes.message}</p>
          )}
          {!sesion && (
            <p role="status">
              Inicia sesión para guardar el equipo.{" "}
              <Link href="/ingresar">Ir a ingresar</Link>
            </p>
          )}
          {errorServidor && (
            <div className={styles.error} role="alert">
              <strong>{tituloError(errorServidor)}</strong>
              <p>{errorServidor.mensaje}</p>
              {errorServidor.tipo !== "formato" && sesion && (
                <button type="button" onClick={reenviar} disabled={isSubmitting || ocupado}>
                  Reintentar
                </button>
              )}
            </div>
          )}
          {errorLista && (
            <div className={styles.error} role="alert">
              <strong>{tituloError(errorLista)}</strong>
              <p>
                El equipo se guardó, pero la lista no se actualizó.{" "}
                {errorLista.mensaje}
              </p>
              <button type="button" onClick={reenviar} disabled={isSubmitting || ocupado}>
                Reintentar consulta
              </button>
            </div>
          )}
          {resultado && (
            <p className={styles.confirmacion} role="status">
              Equipo «{resultado.nombre}» guardado correctamente.
            </p>
          )}
          {equiposActualizados !== null && (
            <p role="status">
              Lista sincronizada: {equiposActualizados.length}{" "}
              {equiposActualizados.length === 1 ? "equipo" : "equipos"} en tu
              cuenta.
            </p>
          )}
          <button
            className="boton-primario"
            type="submit"
            disabled={!sesion || isSubmitting || ocupado || ids.length < 2}
          >
            {isSubmitting ? "Guardando equipo…" : "Guardar equipo"}
          </button>
        </form>
      </details>

      <footer className={styles.piePanel}>
        <p>
          {formacionValida
            ? "Se cumplen los requisitos para asignar el equipo."
            : "Completa los requisitos para desplegar tu escuadrón."}
        </p>
        {resultado && sesion ? (
          <button
            className="boton-primario"
            type="button"
            onClick={() => void asignar()}
            disabled={asignando || ocupado || !seleccionCoincide || !formacionValida}
          >
            {asignando
              ? "Asignando equipo…"
              : seleccionCoincide
                ? "Asignar a la misión"
                : "Guarda la selección actual"}
          </button>
        ) : (
          <button className="boton-primario" type="button" disabled>
            {sesion
              ? "Guarda el equipo para continuar"
              : "Inicia sesión para continuar"}
          </button>
        )}
        {errorAsignacion && (
          <div className={styles.error} role="alert">
            <strong>{tituloError(errorAsignacion)}</strong>
            <p>{errorAsignacion.mensaje}</p>
            {sesion && (
              <button
                type="button"
                onClick={() => void asignar()}
                disabled={asignando || ocupado || !seleccionCoincide || !formacionValida}
              >
                Reintentar asignación
              </button>
            )}
          </div>
        )}
        {errorListaAsignaciones && (
          <div className={styles.error} role="alert">
            <strong>{tituloError(errorListaAsignaciones)}</strong>
            <p>
              La asignación se guardó, pero la lista no se pudo actualizar.{" "}
              {errorListaAsignaciones.mensaje}
            </p>
            <button
              type="button"
              onClick={() => void actualizarListaAsignaciones()}
              disabled={asignando || ocupado}
            >
              Reintentar consulta
            </button>
          </div>
        )}
        {asignacion && (
          <p className={styles.confirmacion} role="status">
            Equipo asignado a la misión {asignacion.misionId}.
          </p>
        )}
        {asignacionesActualizadas !== null && (
          <p role="status">
            Asignaciones sincronizadas: {asignacionesActualizadas.length}.
          </p>
        )}
      </footer>
    </aside>
  );
}
