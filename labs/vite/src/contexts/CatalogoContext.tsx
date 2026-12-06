import {
  createContext,
  useEffect,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import { equipoReducer, type Accion } from "../../../../packages/dominio/equipoReducer";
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
  // Guarda los IDs del equipo, sin duplicar los objetos remotos del catálogo.
  idsEquipo: number[];
  // Permite enviar acciones al reducer del equipo.
  dispatchEquipo: Dispatch<Accion>;
};

// Empieza en null para detectar si se usa fuera del Provider.
const CatalogoContext = createContext<CatalogoContextValue | null>(null);

const EQUIPO_STORAGE_KEY = "nexo-equipo-ids";

// Recupera del navegador solo los IDs locales del equipo.
function leerIdsEquipo(): number[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const guardados = window.localStorage.getItem(EQUIPO_STORAGE_KEY);
    const datos: unknown = guardados ? JSON.parse(guardados) : [];

    if (!Array.isArray(datos)) {
      return [];
    }

    // Descarta valores inválidos, IDs repetidos y miembros por encima del límite.
    const idsValidos = datos.filter(
      (id): id is number =>
        typeof id === "number" && Number.isInteger(id) && id > 0
    );

    return [...new Set(idsValidos)].slice(0, 4);
  } catch {
    return [];
  }
}

// El Provider necesita la URL del catálogo y los componentes que va a envolver.
type CatalogoProviderProps = {
  url: string;
  children: ReactNode;
};

export function CatalogoProvider({ url, children }: CatalogoProviderProps) {
  // Usa el hook para cargar el catálogo y controlar sus estados.
  const catalogo = useCatalogo(url);

  // Guarda el estado local del equipo y sus actualizaciones.
  const [idsEquipo, dispatchEquipo] = useReducer(
    equipoReducer,
    [] as number[],
    (idsIniciales) => {
      const idsGuardados = leerIdsEquipo();
      return idsGuardados.length > 0 ? idsGuardados : idsIniciales;
    }
  );

  // Guarda los cambios para restaurar el equipo al volver a cargar la página.
  useEffect(() => {
    try {
      window.localStorage.setItem(EQUIPO_STORAGE_KEY, JSON.stringify(idsEquipo));
    } catch {
      // El equipo sigue funcionando durante esta sesión si el almacenamiento falla.
    }
  }, [idsEquipo]);

  // Comparte el catálogo remoto y los IDs locales del equipo.
  const valorCompartido = { ...catalogo, idsEquipo, dispatchEquipo };

  return (
    // Comparte los datos del catálogo con los componentes descendientes.
    <CatalogoContext.Provider value={valorCompartido}>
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
