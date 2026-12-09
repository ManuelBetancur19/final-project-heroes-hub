"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { Heroe } from "../../../packages/dominio/tipos";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { MisionCatalogo } from "../lib/catalogoServidor";
import { IMAGEN_MISION_NEXO } from "../lib/imagenes";
import { useEquipo } from "../context/equipo";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./SimulacionOperacion.module.css";

type Etapa = { nombre: string; titulo: string; enfoque: "inteligencia" | "rol" | "velocidad"; instruccion: string };
type Registro = { etapa: string; heroe: Heroe; optima: boolean; mensaje: string };

function potenciaEquipo(heroes: Heroe[]) {
  return resumirEquipo(heroes).potencia;
}

function equipoCumple(equipo: Heroe[], mision: MisionCatalogo, minimo: number) {
  return equipo.length >= minimo && equipo.length <= MAX_HEROES_EQUIPO &&
    equipo.reduce((total, heroe) => total + heroe.coste, 0) <= mision.presupuesto &&
    potenciaEquipo(equipo) >= mision.objetivo &&
    mision.rolesRequeridos.every((rol) => equipo.some((heroe) => heroe.rol === rol));
}

// Explora las combinaciones del catálogo y elige primero la de menos cambios respecto al equipo actual.
function calcularPropuesta(heroes: Heroe[], idsActuales: number[], mision: MisionCatalogo, minimo: number) {
  const actuales = new Set(idsActuales);
  const validos: { equipo: Heroe[]; cambios: number; coste: number; potencia: number }[] = [];
  function explorar(inicio: number, seleccion: Heroe[]) {
    if (seleccion.length >= minimo && equipoCumple(seleccion, mision, minimo)) {
      const coincidencias = seleccion.filter((heroe) => actuales.has(heroe.id)).length;
      validos.push({
        equipo: [...seleccion],
        cambios: idsActuales.length + seleccion.length - coincidencias * 2,
        coste: seleccion.reduce((total, heroe) => total + heroe.coste, 0),
        potencia: potenciaEquipo(seleccion),
      });
    }
    if (seleccion.length === MAX_HEROES_EQUIPO) return;
    for (let indice = inicio; indice < heroes.length; indice += 1) {
      seleccion.push(heroes[indice]);
      explorar(indice + 1, seleccion);
      seleccion.pop();
    }
  }
  explorar(0, []);
  validos.sort((a, b) => a.cambios - b.cambios || a.coste - b.coste || b.potencia - a.potencia);
  return validos[0] ?? null;
}

export function SimulacionOperacion({ mision, heroes }: { mision: MisionCatalogo; heroes: Heroe[] }) {
  const { ids, despachar, ocupado } = useEquipo();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const minimo = Math.max(2, new Set(mision.rolesRequeridos).size);
  const integrantes = useMemo(() => heroes.filter((heroe) => ids.includes(heroe.id)), [heroes, ids]);
  const seleccionValida = equipoCumple(integrantes, mision, minimo);
  const propuesta = useMemo(() => calcularPropuesta(heroes, ids, mision, minimo), [heroes, ids, mision, minimo]);
  const [simulando, setSimulando] = useState(false);
  const [etapaActual, setEtapaActual] = useState(0);
  const [ocupadoEtapa, setOcupadoEtapa] = useState(false);
  const [heroeEnAsignacion, setHeroeEnAsignacion] = useState<number | null>(null);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const rolIntervencion = mision.rolesRequeridos.find((rol) => rol.toLocaleLowerCase("es-CO").includes("vanguardia")) ?? mision.rolesRequeridos[0] ?? "Vanguardia";
  const etapas: Etapa[] = [
    { nombre: "Aproximación", titulo: "Localiza una ruta segura", enfoque: "inteligencia", instruccion: "Asigna al héroe con mayor inteligencia. Puedes reutilizar un héroe en varias etapas." },
    { nombre: "Intervención", titulo: "Controla el incidente", enfoque: "rol", instruccion: `Asigna un héroe de ${rolIntervencion}. Puedes reutilizar un héroe en varias etapas.` },
    { nombre: "Extracción", titulo: "Lleva al equipo a una zona segura", enfoque: "velocidad", instruccion: "Asigna al héroe con mayor velocidad. Puedes reutilizar un héroe en varias etapas." },
  ];
  const etapa = etapas[etapaActual];
  const completada = simulando && etapaActual >= etapas.length;
  const numero = new Intl.NumberFormat("es-CO");
  const costoActual = integrantes.reduce((total, heroe) => total + heroe.coste, 0);
  const potenciaActual = Math.round(potenciaEquipo(integrantes));
  const objetivos = integrantes.map((heroe) => etapa?.enfoque === "inteligencia" ? heroe.inteligencia : etapa?.enfoque === "velocidad" ? heroe.velocidad : Number(heroe.rol === rolIntervencion));
  const mejorValor = objetivos.length ? Math.max(...objetivos) : 0;

  useEffect(() => {
    const dialogo = dialogRef.current;
    if (simulando && dialogo && !dialogo.open) dialogo.showModal();
    if (!simulando && dialogo?.open) dialogo.close();
  }, [simulando]);

  function iniciar() { setRegistros([]); setEtapaActual(0); setSimulando(true); }
  function repetir() { setRegistros([]); setEtapaActual(0); setSimulando(true); }
  function volverAlArsenal() {
    dialogRef.current?.close();
    window.setTimeout(() => document.getElementById("arsenal")?.scrollIntoView({ behavior: "smooth" }), 0);
  }
  function asignar(heroe: Heroe) {
    if (!etapa || ocupadoEtapa) return;
    setOcupadoEtapa(true);
    setHeroeEnAsignacion(heroe.id);
    window.setTimeout(() => {
      const valor = etapa.enfoque === "inteligencia" ? heroe.inteligencia : etapa.enfoque === "velocidad" ? heroe.velocidad : Number(heroe.rol === rolIntervencion);
      const optima = valor === mejorValor && (etapa.enfoque !== "rol" || valor === 1);
      const mensaje = etapa.enfoque === "inteligencia"
        ? `${heroe.nombre} aporta ${heroe.inteligencia} de inteligencia para localizar la ruta segura.`
        : etapa.enfoque === "velocidad"
          ? `${heroe.nombre} aporta ${heroe.velocidad} de velocidad para coordinar la extracción.`
          : `${heroe.nombre} interviene como ${heroe.rol}.${optima ? " El rol requerido está cubierto." : ` Esta etapa necesita ${rolIntervencion}.`}`;
      setRegistros((anteriores) => [...anteriores, { etapa: etapa.nombre, heroe, optima, mensaje }]);
      setEtapaActual((actual) => actual + 1);
      setOcupadoEtapa(false);
      setHeroeEnAsignacion(null);
    }, 420);
  }

  return (
    <section className={styles.seccion} aria-labelledby={`simulacion-${mision.id}`}>
      {!simulando ? (
        <div className={styles.planificador}>
          <div>
            <p className="kicker">Preparando el despliegue</p>
            <h2 id={`simulacion-${mision.id}`}>Plan de ajuste</h2>
            <p>{seleccionValida ? "Tu equipo cumple las condiciones de la misión." : "Completa los requisitos o consulta una propuesta que conserve tantos héroes como sea posible."}</p>
          </div>
          {!seleccionValida && propuesta && (
            <div className={styles.propuesta}>
              <h3>Propuesta para {mision.nombre}</h3>
              <p>{propuesta.cambios === 0 ? "No se requieren cambios." : `La propuesta realiza ${propuesta.cambios} ${propuesta.cambios === 1 ? "cambio" : "cambios"} y satisface presupuesto, potencia y roles.`}</p>
              <ul>
                {propuesta.equipo.filter((heroe) => !ids.includes(heroe.id)).map((heroe) => <li key={`añadir-${heroe.id}`}><span>Añadir</span><strong>{heroe.nombre}</strong><small>+{numero.format(heroe.coste)} cr.</small></li>)}
                {integrantes.filter((heroe) => !propuesta.equipo.some((item) => item.id === heroe.id)).map((heroe) => <li key={`retirar-${heroe.id}`}><span>Retirar</span><strong>{heroe.nombre}</strong><small>−{numero.format(heroe.coste)} cr.</small></li>)}
              </ul>
              <p className={styles.totales}>{numero.format(propuesta.coste)} / {numero.format(mision.presupuesto)} créditos · {Math.round(propuesta.potencia)} puntos de potencia</p>
              <button type="button" className="boton-primario" disabled={ocupado} onClick={() => despachar({ tipo: "cargar", ids: propuesta.equipo.map((heroe) => heroe.id) })}>{ocupado ? "Aplicando propuesta…" : "Aplicar propuesta"}</button>
            </div>
          )}
          {seleccionValida && <button type="button" className="boton-primario" disabled={ocupado} onClick={iniciar}>Iniciar simulación de la misión ↗</button>}
          {!propuesta && !seleccionValida && <p role="status">El catálogo disponible no contiene una combinación que cumpla todas las condiciones de esta misión.</p>}
          <p className={styles.nota}>Entrenamiento local: esta simulación no crea asignaciones en el servidor.</p>
        </div>
      ) : (
        <dialog
          ref={dialogRef}
          className={styles.dialogo}
          aria-label={`Simulación de operación: ${mision.nombre}`}
          onClose={() => setSimulando(false)}
          onClick={(evento) => { if (evento.target === dialogRef.current) dialogRef.current?.close(); }}
        >
        <div className={styles.contenidoDialogo}>
        <div className={styles.simulador}>
          <header className={styles.cabeceraSimulacion}>
            <Image src={IMAGEN_MISION_NEXO} alt="" fill sizes="100vw" />
            <button className={styles.cerrarSimulacion} type="button" onClick={() => dialogRef.current?.close()}>Cerrar ×</button>
            <p className="kicker">Simulación de operación</p>
            <h2>{mision.nombre}</h2>
            <ol aria-label="Etapas de la operación">
              {etapas.map((item, indice) => <li key={item.nombre} data-activa={indice === etapaActual} data-completa={indice < etapaActual}><span>{indice < etapaActual ? "✓" : indice + 1}</span>{item.nombre}</li>)}
            </ol>
          </header>
          {!completada && etapa ? (
            <div className={styles.etapa}>
              <p className="kicker">Etapa {etapaActual + 1} de {etapas.length}</p>
              <h3>{etapa.titulo}</h3>
              <p>{etapa.instruccion}</p>
              <div className={styles.heroesEtapa}>
                {integrantes.map((heroe) => {
                  const valor = etapa.enfoque === "inteligencia" ? heroe.inteligencia : etapa.enfoque === "velocidad" ? heroe.velocidad : Number(heroe.rol === rolIntervencion);
                  return <article key={`${etapa.nombre}-${heroe.id}`} className={styles.tarjetaEtapa}>
                    <div className={styles.retrato}><RetratoHeroe arte={heroe.arte} nombre={heroe.nombre} cuerpoCompleto sinMarco celdaCuadrada sizes="(max-width: 640px) 70vw, 220px" /></div>
                    <h4>{heroe.nombre}</h4><p>{heroe.rol}</p>
                    <div className={styles.valorEtapa}>
                      <span>{etapa.enfoque === "inteligencia" ? "Inteligencia" : etapa.enfoque === "velocidad" ? "Velocidad" : "Rol requerido"}</span>
                      <strong>{etapa.enfoque === "inteligencia" ? heroe.inteligencia : etapa.enfoque === "velocidad" ? heroe.velocidad : heroe.rol === rolIntervencion ? "Sí" : "No"}</strong>
                      {etapa.enfoque !== "rol" && <span className={styles.barraEstadistica} aria-hidden="true"><i style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} /></span>}
                    </div>
                    <button type="button" disabled={ocupadoEtapa} onClick={() => asignar(heroe)}>{ocupadoEtapa ? "Analizando…" : "Asignar a esta etapa"}</button>
                    {ocupadoEtapa && heroeEnAsignacion === heroe.id && <span className={styles.progreso} role="status"><i />Resolviendo asignación…</span>}
                  </article>;
                })}
              </div>
              <Bitacora registros={registros} />
            </div>
          ) : (
            <div className={styles.resultado}>
              <p className="kicker">Entrenamiento completado</p>
              <h3>{registros.filter((registro) => registro.optima).length === etapas.length ? "Operación optimizada." : "Puedes mejorar tu estrategia."}</h3>
              <p>{registros.filter((registro) => registro.optima).length} de {etapas.length} asignaciones óptimas. El resultado depende de tus decisiones, no del azar.</p>
              <dl><div><dt>Héroes</dt><dd>{integrantes.length}</dd></div><div><dt>Créditos empleados</dt><dd>{numero.format(costoActual)}</dd></div><div><dt>Potencia</dt><dd>{potenciaActual}</dd></div></dl>
              <button className="boton-primario" type="button" disabled={ocupado} onClick={repetir}>Repetir simulación ↗</button>
              <button className={styles.volverArsenal} type="button" onClick={volverAlArsenal}>Volver a la formación</button>
              <Bitacora registros={registros} />
            </div>
          )}
        </div>
        </div>
        </dialog>
      )}
    </section>
  );
}

function Bitacora({ registros }: { registros: Registro[] }) {
  return <section className={styles.bitacora} aria-label="Bitácora de la operación"><h3>Bitácora de la operación</h3>{registros.length === 0 ? <p>Las asignaciones de cada etapa aparecerán aquí.</p> : registros.map((registro) => <article key={registro.etapa}><strong>{registro.etapa} · {registro.optima ? "Asignación óptima" : "Asignación mejorable"}</strong><p>{registro.mensaje}</p></article>)}</section>;
}
