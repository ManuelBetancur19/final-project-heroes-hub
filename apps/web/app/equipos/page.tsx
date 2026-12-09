import { GestionOperaciones } from "../../components/GestionOperaciones";
import { ProteccionSesion } from "../../components/ProteccionSesion";

// La vista de administración consulta los recursos privados desde un componente cliente.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <ProteccionSesion returnTo="/equipos">
        <GestionOperaciones />
      </ProteccionSesion>
    </main>
  );
}
