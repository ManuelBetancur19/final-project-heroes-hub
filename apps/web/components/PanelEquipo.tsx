"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, listarEquipos } from "../lib/operaciones";
import { equipoSchema } from "../lib/formulario";

type Props = { misionId: number; heroes: Heroe[] };
type DatosEquipo = z.infer<typeof equipoSchema>;

// Permite seleccionar integrantes, validar el formulario y guardar el equipo.
export function PanelEquipo({ misionId, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const [errorServidor, setErrorServidor] = useState("");
  const [resultado, setResultado] = useState<unknown>(null);
  const [equiposActualizados, setEquiposActualizados] = useState<unknown[] | null>(null);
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

    setErrorServidor("");
    setResultado(null);
    setEquiposActualizados(null);

    // Solo se envían los datos después de confirmar otra vez el resultado de Zod.
    const validacion = equipoSchema.safeParse(datos);
    if (!validacion.success) {
      for (const problema of validacion.error.issues) {
        if (problema.path[0] === "nombre") {
          setError("nombre", { type: "validate", message: problema.message });
        } else {
          setError("integrantes", { type: "validate", message: problema.message });
        }
      }
      return;
    }

    try {
      const respuesta = await crearEquipo(sesion.token, validacion.data);
      setResultado(respuesta);

      // Actualiza la lista con lo que confirma la API después de crear.
      try {
        setEquiposActualizados(await listarEquipos(sesion.token));
      } catch (errorConsulta) {
        limpiarSiNoAutorizado(errorConsulta);
        setErrorServidor(
          `El equipo se creó, pero no se pudo actualizar la lista: ${errorConsulta instanceof Error ? errorConsulta.message : "error de consulta"}`,
        );
      }
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setErrorServidor(errorRecibido instanceof Error ? errorRecibido.message : "No se pudo guardar el equipo.");
    }
  }

  function reenviar() {
    void handleSubmit(enviar)();
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <h2>Tu equipo</h2>

      {integrantes.length === 0 ? (
        <p>Recluta entre dos y cuatro héroes para formar el equipo.</p>
      ) : (
        <fieldset>
          <legend>Integrantes seleccionados</legend>
          <ul>
            {integrantes.map((heroe, indice) => (
              <li key={heroe.id}>
                <span>{heroe.nombre} · ID {heroe.id}</span>
                <input type="hidden" name={`integrantes.${indice}`} value={heroe.id} />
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
      {errors.integrantes?.message && <p role="alert">{errors.integrantes.message}</p>}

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
        {errors.nombre?.message && <p id="error-nombre-equipo" role="alert">{errors.nombre.message}</p>}

        {!sesion && (
          <p role="status">
            Inicia sesión para guardar el equipo. <Link href="/ingresar">Ir a ingresar</Link>
          </p>
        )}

        {errorServidor && <p role="alert">{errorServidor}</p>}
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

        <button type="submit" disabled={!sesion || isSubmitting}>
          {isSubmitting ? "Guardando equipo…" : "Guardar equipo"}
        </button>
        {errorServidor && sesion && (
          <button type="button" disabled={isSubmitting} onClick={() => reenviar()}>
            Reintentar
          </button>
        )}
      </form>
    </aside>
  );
}
