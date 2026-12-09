export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  poder?: string;
  descripcion?: string;
  arte?: {
    retrato: string;
    cuerpoCompleto?: string;
    columna: number;
    fila: number;
    columnas: number;
    filas: number;
  };
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};
