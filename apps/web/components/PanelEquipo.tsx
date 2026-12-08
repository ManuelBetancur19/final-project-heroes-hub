"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import type { Heroe } from "../../../packages/dominio/tipos";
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

type Props = { misionId: number; heroes: Heroe[] };
type DatosEquipo = z.infer<typeof equipoSchema>;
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
  if (error.tipo === "http") return `La API respondió con HTTP ${error.status}`;
  if (error.tipo === "graphql") return "Error de GraphQL";
  if (error.tipo === "red") return "Fallo de conexión";
  return "No se pudo completar la operación";
}

// Permite seleccionar integrantes, validar el formulario y guardar el equipo.
export function PanelEquipo({ misionId, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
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
  const integrantes = heroes.filter((heroe) => ids.includes(heroe.id));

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

  async function enviar(datos: DatosEquipo) {
    if (!sesion) return;

    setErrorServidor(null);
    setErrorLista(null);
    setResultado(null);
    setEquiposActualizados(null);

    // Solo se envían los datos después de confirmar otra vez el resultado de Zod.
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
      const respuesta = await crearEquipo(sesion.token, validacion.data);

      // Valida el JSON recibido antes de permitir que la interfaz lo muestre como equipo.
      const equipoInterpretado = interpretarEquipo(respuesta);
      if (equipoInterpretado.ok) {
        setResultado(equipoInterpretado.equipo);
      } else {
        setErrorServidor({
          tipo: "formato",
          mensaje: equipoInterpretado.error,
        });
      }

      // Actualiza la lista con lo que confirma la API después de crear.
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

  // Actualiza la lista después de una asignación o al reintentar su consulta.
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

  // Asigna el equipo guardado a la misión y después vuelve a consultar la lista.
  async function asignar() {
    if (!sesion || !resultado) return;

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
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <h2>Tu equipo</h2>

      {integrantes.length === 0 ? (
        <p>Recluta entre dos y cuatro héroes para formar el equipo.</p>
      ) : (
        <fieldset>
          <legend>Integrantes seleccionados</legend>
          <ul>
            {integrantes.map((heroe, indice) => (
              <li key={heroe.id}>
                <span>
                  {heroe.nombre} · ID {heroe.id}
                </span>
                <input
                  type="hidden"
                  name={`integrantes.${indice}`}
                  value={heroe.id}
                />
                <button
                  type="button"
                  onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                  aria-label={`Retirar a ${heroe.nombre}`}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {errors.integrantes?.message && (
        <p role="alert">{errors.integrantes.message}</p>
      )}

      {ids.length > 0 && (
        <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>
          Vaciar equipo
        </button>
      )}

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

        {!sesion && (
          <p role="status">
            Inicia sesión para guardar el equipo.{" "}
            <Link href="/ingresar">Ir a ingresar</Link>
          </p>
        )}

        {errorServidor && (
          <div role="alert">
            <strong>{tituloError(errorServidor)}</strong>
            <p>{errorServidor.mensaje}</p>
          </div>
        )}
        {errorLista && (
          <div role="alert">
            <strong>{tituloError(errorLista)}</strong>
            <p>
              El equipo pudo guardarse, pero no se actualizó la lista.{" "}
              {errorLista.mensaje}
            </p>
          </div>
        )}
        {resultado !== null && (
          <div role="status">
            <p>El equipo se guardó. Respuesta de la API:</p>
            <pre>{JSON.stringify(resultado, null, 2)}</pre>
          </div>
        )}
        {equiposActualizados !== null && (
          <div>
            <p>Lista de equipos actualizada desde la API:</p>
            <pre>{JSON.stringify(equiposActualizados, null, 2)}</pre>
          </div>
        )}

        {resultado && sesion && (
          <button
            type="button"
            onClick={() => void asignar()}
            disabled={asignando}
          >
            {asignando ? "Asignando equipo…" : "Asignar a esta misión"}
          </button>
        )}
        {errorAsignacion && (
          <div role="alert">
            <strong>{tituloError(errorAsignacion)}</strong>
            <p>{errorAsignacion.mensaje}</p>
            {sesion && (
              <button
                type="button"
                onClick={() => void asignar()}
                disabled={asignando}
              >
                Reintentar asignación
              </button>
            )}
          </div>
        )}
        {errorListaAsignaciones && (
          <div role="alert">
            <strong>{tituloError(errorListaAsignaciones)}</strong>
            <p>
              La asignación se guardó, pero no se pudo actualizar la lista.{" "}
              {errorListaAsignaciones.mensaje}
            </p>
            <button
              type="button"
              onClick={() => void actualizarListaAsignaciones()}
              disabled={asignando}
            >
              Reintentar consulta
            </button>
          </div>
        )}
        {asignacion && (
          <div role="status">
            <p>Equipo asignado correctamente:</p>
            <pre>{JSON.stringify(asignacion, null, 2)}</pre>
          </div>
        )}
        {asignacionesActualizadas !== null && (
          <div>
            <p>Lista de asignaciones actualizada desde la API:</p>
            <pre>{JSON.stringify(asignacionesActualizadas, null, 2)}</pre>
          </div>
        )}

        <button type="submit" disabled={!sesion || isSubmitting}>
          {isSubmitting ? "Guardando equipo…" : "Guardar equipo"}
        </button>
        {errorServidor && errorServidor.tipo !== "formato" && sesion && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => reenviar()}
          >
            Reintentar
          </button>
        )}
      </form>
    </aside>
  );
}
