"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  iniciarSesion,
  obtenerUsuarioActual,
  registrarUsuario,
  type Credenciales,
} from "../lib/autenticacion";
import { useSesion } from "../context/sesion";
import styles from "./FormularioAcceso.module.css";

// Permite crear una cuenta operadora o iniciar sesión con una cuenta existente.
export function FormularioAcceso({
  returnTo = "/equipos",
}: {
  returnTo?: string;
}) {
  const router = useRouter();
  const { sesion, cargandoSesion, guardarSesion, limpiarSesion, limpiarSiNoAutorizado } =
    useSesion();
  const [modo, setModo] = useState<"ingresar" | "registrar">("ingresar");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setCargando(true);
    setError("");

    const credenciales: Credenciales = { usuario: usuario.trim(), clave };

    try {
      // El servidor crea una sesión tanto al registrar como al ingresar.
      const sesionRecibida =
        modo === "registrar"
          ? await registrarUsuario(credenciales)
          : await iniciarSesion(credenciales);

      // Confirma el token consultando el usuario actual antes de guardarlo.
      const usuarioActual = await obtenerUsuarioActual(sesionRecibida.token);
      guardarSesion({ ...sesionRecibida, usuario: usuarioActual });
      router.push(returnTo);
      router.refresh();
    } catch (errorRecibido) {
      // Si el servidor rechazó un token, se elimina la sesión del Context.
      if (limpiarSiNoAutorizado(errorRecibido)) limpiarSesion();
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudo completar el acceso.",
      );
    } finally {
      setCargando(false);
    }
  }

  if (cargandoSesion) {
    return <p role="status" aria-live="polite">Restaurando tu sesión…</p>;
  }

  if (sesion) {
    return (
      <section className={styles.contenedor}>
        <p className={styles.estado} role="status">
          Sesión iniciada como {sesion.usuario.usuario}.
        </p>
        <Link className={`boton-primario ${styles.continuar}`} href={returnTo}>
          Continuar
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.contenedor} aria-labelledby="titulo-acceso">
      <h1 id="titulo-acceso">
        {modo === "registrar" ? "Crear cuenta" : "Ingresar"}
      </h1>
      <p className={styles.descripcion}>
        {modo === "registrar"
          ? "El registro crea una cuenta de operador."
          : "Ingresa con tu cuenta de NEXO."}
      </p>

      <form className={`${styles.formulario} superficie`} onSubmit={enviar}>
        <div className={styles.campo}>
          <label htmlFor="usuario">Alias</label>
          <input
            id="usuario"
            name="usuario"
            autoComplete="username"
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
            required
          />
        </div>
        <div className={styles.campo}>
          <label htmlFor="clave">Clave</label>
          <input
            id="clave"
            name="clave"
            type="password"
            autoComplete={
              modo === "registrar" ? "new-password" : "current-password"
            }
            value={clave}
            onChange={(evento) => setClave(evento.target.value)}
            required
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {cargando && (
          <p className={styles.estado} role="status">
            {modo === "registrar" ? "Creando cuenta…" : "Ingresando…"}
          </p>
        )}

        <button className="boton-primario" type="submit" disabled={cargando}>
          {cargando
            ? "Espera…"
            : modo === "registrar"
              ? "Crear cuenta"
              : "Ingresar"}
        </button>
      </form>

      <p className={styles.estado}>
        {modo === "registrar" ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <button
          type="button"
          className={styles.alternar}
          onClick={() => {
            setModo(modo === "registrar" ? "ingresar" : "registrar");
            setError("");
          }}
        >
          {modo === "registrar" ? "Ingresar" : "Crear cuenta"}
        </button>
      </p>
    </section>
  );
}
