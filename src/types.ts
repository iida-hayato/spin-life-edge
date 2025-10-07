export type CellState = 0 | 1 | -1;
export type EdgeState = -1 | 0 | 1;

export interface Params {
  W: number;
  H: number;
  tau: number;
  lambda?: number;
  alpha?: number;
}

export type Matrix<T = number> = T[][];
