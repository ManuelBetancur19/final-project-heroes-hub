import { ProteccionSesion } from "../../components/ProteccionSesion";
import { PublicarMision } from "../../components/PublicarMision";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default function Coordinacion() {
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <ProteccionSesion returnTo="/coordinacion" rol="coordinador">
        <PublicarMision />
      </ProteccionSesion>
    </main>
  );
}
