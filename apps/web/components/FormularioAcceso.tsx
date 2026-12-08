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

// Permite crear una cuenta operadora o iniciar sesión con una cuenta existente.
export function FormularioAcceso() {
  const router = useRouter();
  const { sesion, guardarSesion, limpiarSesion, limpiarSiNoAutorizado } =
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
      router.push("/equipos");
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

  if (sesion) {
    return (
      <section>
        <p role="status">Sesión iniciada como {sesion.usuario.usuario}.</p>
        <Link href="/equipos">Ir a Mis equipos</Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-acceso">
      <h1 id="titulo-acceso">
        {modo === "registrar" ? "Crear cuenta" : "Ingresar"}
      </h1>
      <p>
        {modo === "registrar"
          ? "El registro crea una cuenta de operador."
          : "Ingresa con tu cuenta de NEXO."}
      </p>

      <form onSubmit={enviar}>
        <div>
          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            name="usuario"
            autoComplete="username"
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
            required
          />
        </div>
        <div>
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

        {error && <p role="alert">{error}</p>}
        {cargando && (
          <p role="status">
            {modo === "registrar" ? "Creando cuenta…" : "Ingresando…"}
          </p>
        )}

        <button type="submit" disabled={cargando}>
          {cargando
            ? "Espera…"
            : modo === "registrar"
              ? "Crear cuenta"
              : "Ingresar"}
        </button>
      </form>

      <p>
        {modo === "registrar" ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <button
          type="button"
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
