import { createContext, useContext, type ReactNode } from "react";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { useCatalogo } from "../hooks/useCatalogo";

// Define los datos y acciones que estarán disponibles en el Context.
type CatalogoContextValue = {
  // Catálogo de héroes ya validado.
  heroes: Heroe[];
  // Mensaje para mostrar si falla la carga.
  error: string;
  // Indica si el catálogo todavía se está cargando.
  cargando: boolean;
  // Permite solicitar el catálogo otra vez.
  reintentar: () => void;
};

// Empieza en null para detectar si se usa fuera del Provider.
const CatalogoContext = createContext<CatalogoContextValue | null>(null);

// El Provider necesita la URL del catálogo y los componentes que va a envolver.
type CatalogoProviderProps = {
  url: string;
  children: ReactNode;
};

export function CatalogoProvider({ url, children }: CatalogoProviderProps) {
  // Usa el hook para cargar el catálogo y controlar sus estados.
  const catalogo = useCatalogo(url);

  return (
    // Comparte los datos del catálogo con los componentes descendientes.
    <CatalogoContext.Provider value={catalogo}>
      {children}
    </CatalogoContext.Provider>
  );
}

// Permite que cualquier componente descendiente lea el valor compartido.
export function useCatalogoContext() {
  const catalogo = useContext(CatalogoContext);

  // Muestra un error claro si falta CatalogoProvider en el árbol de React.
  if (catalogo === null) {
    throw new Error(
      "useCatalogoContext debe usarse dentro de CatalogoProvider"
    );
  }

  return catalogo;
}
