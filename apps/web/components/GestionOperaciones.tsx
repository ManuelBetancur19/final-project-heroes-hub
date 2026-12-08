"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
} from "../lib/operaciones";

type TipoRecurso = "equipo" | "asignacion";

// Consulta las listas en paralelo para reutilizar la operación en carga y recarga.
function cargarListas(token: string): Promise<[unknown[], unknown[]]> {
  return Promise.all([listarEquipos(token), listarAsignaciones(token)]);
}

// Lee un JSON escrito en el formulario y muestra un error entendible si no es válido.
function leerObjetoJSON(texto: string): Record<string, unknown> {
  const valor: unknown = JSON.parse(texto);
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    throw new Error("Escribe un objeto JSON válido.");
  }
  return valor as Record<string, unknown>;
}

// Agrupa consulta, edición y eliminación de equipos y asignaciones.
export function GestionOperaciones() {
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const [equipos, setEquipos] = useState<unknown[]>([]);
  const [asignaciones, setAsignaciones] = useState<unknown[]>([]);
  const [idEquipo, setIdEquipo] = useState("");
  const [idAsignacion, setIdAsignacion] = useState("");
  const [datosEquipo, setDatosEquipo] = useState(
    '{"nombre":"","integrantes":[]}',
  );
  const [datosAsignacion, setDatosAsignacion] = useState("{}");
  const [detalle, setDetalle] = useState<unknown>(null);
  // La consulta inicial empieza en carga; las recargas manuales la activan al pulsar.
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Vuelve a consultar ambas listas después de cada escritura.
  const recargarListas = useCallback(async () => {
    if (!sesion) return;

    try {
      const [listaEquipos, listaAsignaciones] = await cargarListas(
        sesion.token,
      );
      setError("");
      setEquipos(listaEquipos);
      setAsignaciones(listaAsignaciones);
    } catch (errorRecibido) {
      // Un 401 invalida la sesión que estaba guardada en el Context.
      limpiarSiNoAutorizado(errorRecibido);
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudieron cargar las listas.",
      );
    } finally {
      setCargando(false);
    }
  }, [sesion, limpiarSiNoAutorizado]);

  useEffect(() => {
    if (!sesion) return;

    let cancelada = false;

    // La respuesta asíncrona actualiza las listas solo mientras esta vista siga activa.
    cargarListas(sesion.token)
      .then(([listaEquipos, listaAsignaciones]) => {
        if (cancelada) return;
        setError("");
        setEquipos(listaEquipos);
        setAsignaciones(listaAsignaciones);
      })
      .catch((errorRecibido: unknown) => {
        if (cancelada) return;
        limpiarSiNoAutorizado(errorRecibido);
        setError(
          errorRecibido instanceof Error
            ? errorRecibido.message
            : "No se pudieron cargar las listas.",
        );
      })
      .finally(() => {
        if (!cancelada) setCargando(false);
      });

    return () => {
      cancelada = true;
    };
  }, [sesion, limpiarSiNoAutorizado]);

  // Las acciones de usuario muestran el estado de carga antes de volver a consultar.
  function iniciarRecarga() {
    setCargando(true);
    setError("");
    void recargarListas();
  }

  async function ejecutar(accion: () => Promise<unknown>, textoExito: string) {
    setError("");
    setMensaje("");
    setDetalle(null);
    try {
      const respuesta = await accion();
      setDetalle(respuesta);
      setMensaje(textoExito);
      setCargando(true);
      await recargarListas();
    } catch (errorRecibido) {
      // Un token rechazado debe sacar a la persona de las vistas privadas.
      limpiarSiNoAutorizado(errorRecibido);
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "La operación no se completó.",
      );
    }
  }

  function procesarFormulario(
    evento: FormEvent<HTMLFormElement>,
    recurso: TipoRecurso,
    operacion: "put" | "patch",
  ) {
    evento.preventDefault();
    if (!sesion) return;

    try {
      const id = Number(recurso === "equipo" ? idEquipo : idAsignacion);
      if (!Number.isInteger(id) || id < 1)
        throw new Error("Escribe un ID entero positivo.");

      const datos = leerObjetoJSON(
        recurso === "equipo" ? datosEquipo : datosAsignacion,
      );
      const guardar =
        recurso === "equipo"
          ? () =>
              operacion === "put"
                ? reemplazarEquipo(sesion.token, id, datos)
                : actualizarEquipo(sesion.token, id, datos)
          : () =>
              operacion === "put"
                ? reemplazarAsignacion(sesion.token, id, datos)
                : actualizarAsignacion(sesion.token, id, datos);

      void ejecutar(
        guardar,
        `${recurso === "equipo" ? "Equipo" : "Asignación"} guardado correctamente.`,
      );
    } catch (errorRecibido) {
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "Revisa los datos ingresados.",
      );
    }
  }

  if (!sesion) {
    return (
      <p role="status">
        Inicia sesión para consultar y administrar tus equipos y asignaciones.
      </p>
    );
  }

  return (
    <section aria-label="Administración de equipos y asignaciones">
      <button type="button" onClick={iniciarRecarga} disabled={cargando}>
        {cargando ? "Actualizando listas…" : "Volver a consultar listas"}
      </button>

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={iniciarRecarga}>
            Reintentar consulta
          </button>
        </div>
      )}
      {mensaje && <p role="status">{mensaje}</p>}
      {detalle !== null && (
        <pre aria-label="Respuesta de la API">
          {JSON.stringify(detalle, null, 2)}
        </pre>
      )}

      <div className="dos-columnas">
        <section>
          <h2>Equipos</h2>
          <h3>Lista actual</h3>
          {equipos.length === 0 ? (
            <p>No hay equipos guardados.</p>
          ) : (
            <pre>{JSON.stringify(equipos, null, 2)}</pre>
          )}

          <label htmlFor="id-equipo">ID del equipo</label>
          <input
            id="id-equipo"
            inputMode="numeric"
            value={idEquipo}
            onChange={(evento) => setIdEquipo(evento.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              const id = Number(idEquipo);
              if (!Number.isInteger(id) || id < 1)
                return setError("Escribe un ID entero positivo.");
              void ejecutar(
                () => obtenerEquipo(sesion.token, id),
                "Equipo consultado.",
              );
            }}
          >
            Consultar equipo
          </button>

          <label htmlFor="datos-equipo">
            Datos JSON para reemplazar o actualizar
          </label>
          <textarea
            id="datos-equipo"
            rows={5}
            value={datosEquipo}
            onChange={(evento) => setDatosEquipo(evento.target.value)}
          />
          <form
            onSubmit={(evento) => procesarFormulario(evento, "equipo", "put")}
          >
            <button type="submit">Reemplazar equipo (PUT)</button>
          </form>
          <form
            onSubmit={(evento) => procesarFormulario(evento, "equipo", "patch")}
          >
            <button type="submit">Actualizar equipo (PATCH)</button>
          </form>
          <button
            type="button"
            onClick={() => {
              const id = Number(idEquipo);
              if (!Number.isInteger(id) || id < 1)
                return setError("Escribe un ID entero positivo.");
              void ejecutar(
                () => eliminarEquipo(sesion.token, id),
                "Equipo eliminado.",
              );
            }}
          >
            Eliminar equipo
          </button>
        </section>

        <section>
          <h2>Asignaciones</h2>
          <h3>Lista actual</h3>
          {asignaciones.length === 0 ? (
            <p>No hay asignaciones guardadas.</p>
          ) : (
            <pre>{JSON.stringify(asignaciones, null, 2)}</pre>
          )}

          <label htmlFor="id-asignacion">ID de la asignación</label>
          <input
            id="id-asignacion"
            inputMode="numeric"
            value={idAsignacion}
            onChange={(evento) => setIdAsignacion(evento.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              const id = Number(idAsignacion);
              if (!Number.isInteger(id) || id < 1)
                return setError("Escribe un ID entero positivo.");
              void ejecutar(
                () => obtenerAsignacion(sesion.token, id),
                "Asignación consultada.",
              );
            }}
          >
            Consultar asignación
          </button>

          <label htmlFor="datos-asignacion">
            Datos JSON de asignación según el contrato de la API
          </label>
          <textarea
            id="datos-asignacion"
            rows={5}
            value={datosAsignacion}
            onChange={(evento) => setDatosAsignacion(evento.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              try {
                void ejecutar(
                  () =>
                    crearAsignacion(
                      sesion.token,
                      leerObjetoJSON(datosAsignacion),
                    ),
                  "Asignación creada.",
                );
              } catch (errorRecibido) {
                setError(
                  errorRecibido instanceof Error
                    ? errorRecibido.message
                    : "Revisa el JSON de la asignación.",
                );
              }
            }}
          >
            Crear asignación
          </button>
          <form
            onSubmit={(evento) =>
              procesarFormulario(evento, "asignacion", "put")
            }
          >
            <button type="submit">Reemplazar asignación (PUT)</button>
          </form>
          <form
            onSubmit={(evento) =>
              procesarFormulario(evento, "asignacion", "patch")
            }
          >
            <button type="submit">Actualizar asignación (PATCH)</button>
          </form>
          <button
            type="button"
            onClick={() => {
              const id = Number(idAsignacion);
              if (!Number.isInteger(id) || id < 1)
                return setError("Escribe un ID entero positivo.");
              void ejecutar(
                () => eliminarAsignacion(sesion.token, id),
                "Asignación eliminada.",
              );
            }}
          >
            Eliminar asignación
          </button>
        </section>
      </div>
    </section>
  );
}
