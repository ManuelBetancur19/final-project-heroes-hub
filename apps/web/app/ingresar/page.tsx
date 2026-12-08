import { FormularioAcceso } from "../../components/FormularioAcceso";

// La interacción de acceso ocurre en cliente y guarda la sesión en el Context.
export default function Ingresar() {
  return (
    <main className="pagina">
      <FormularioAcceso />
    </main>
  );
}
