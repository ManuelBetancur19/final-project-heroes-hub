import Image from "next/image";
import Link from "next/link";
import {
  CampanaMisiones,
  CampanaProveedor,
  ResumenCampana,
} from "../components/CampanaMisiones";
import { API_NEXO } from "../lib/config";
import { cargarDatosCampana } from "../lib/catalogoServidor";
import { IMAGEN_PORTADA_NEXO } from "../lib/imagenes";
import styles from "./page.module.css";

// La portada y las misiones se generan con datos públicos de la API.
export default async function Campana() {
  const catalogo = await cargarDatosCampana(API_NEXO);
  const primeraMision = catalogo.misiones[0];

  return (
    <CampanaProveedor misionesPublicas={catalogo.misiones}>
      <main className={styles.pagina}>
      <section className={styles.portada} aria-labelledby="titulo-portada">
        <div className={styles.escena} aria-hidden="true">
          <Image
            src={IMAGEN_PORTADA_NEXO}
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.imagenPortada}
          />
        </div>

        <div className={styles.contenidoPortada}>
          <p className={`kicker ${styles.kicker}`}>Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada" className={styles.titulo}>
            <span>El mañana</span>
            <span>necesita</span>
            <span className={styles.tituloAcento}>un equipo.</span>
          </h1>
          <p className={styles.descripcion}>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <Link
            href="#misiones"
            className={`boton-primario ${styles.botonMision}`}
          >
            {primeraMision ? "Elegir una misión" : "Ver misiones"}{" "}
            <span aria-hidden="true">↓</span>
          </Link>
        </div>

        <div className={styles.datosEscena}>
          <span>
            {primeraMision
              ? `${String(primeraMision.id).padStart(2, "0")} / ${primeraMision.nombre}`
              : "Sin misiones disponibles"}
          </span>
          <span>
            <ResumenCampana agentes={catalogo.agentes} />
          </span>
        </div>
      </section>

      <div className={styles.firmaPortada}>
        <span>Un universo original</span>
        <p>Distintos poderes. Un mismo propósito.</p>
        <span>Reto 04 / Frontend</span>
      </div>

      <section
        id="misiones"
        className={styles.misiones}
        aria-labelledby="titulo-misiones"
      >
        <div className={styles.encabezadoMisiones}>
          <div>
            <p className="kicker">01 / El objetivo</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p className={styles.introMisiones}>
            Conoce el objetivo y sus condiciones. Abre una misión antes de
            reunir a tu equipo.
          </p>
        </div>

        <CampanaMisiones
          lugares={catalogo.lugares}
          grillaClassName={styles.grillaMisiones}
          vacioClassName={styles.sinMisiones}
        />
      </section>
      </main>
    </CampanaProveedor>
  );
}
