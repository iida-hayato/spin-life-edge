export type CellState = 0 | 1 | -1;
export type EdgeState = -1 | 0 | 1;

export interface Params {
  W: number;
  H: number;
  tau: number;
  adjust?: number;
  lambda?: number;
  alpha?: number;
}

export type Matrix<T = number> = T[][];

export const EDGE_PATTERN: Record<CellState, { E: EdgeState; W: EdgeState; N: EdgeState; S: EdgeState }> = {
  0: { E: 0, W: 0, N: 0, S: 0 },
  1: { E: 1, W: -1, N: 1, S: -1 },
  "-1": { E: -1, W: 1, N: -1, S: 1 },
};
