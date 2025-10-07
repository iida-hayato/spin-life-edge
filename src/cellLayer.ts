// TypeScript
import { CellState, EdgeState, Matrix } from './types';

const EDGE_PATTERN: Record<CellState, { E: EdgeState; W: EdgeState; N: EdgeState; S: EdgeState }> = {
  0: { E: 0, W: 0, N: 0, S: 0 },
  1: { E: 1, W: 1, N: 1, S: 1 },
  2: { E: -1, W: -1, N: -1, S: -1 },
};

const zero = (w: number, h: number): Matrix<EdgeState> =>
  Array.from({ length: h }, () => Array<EdgeState>(w).fill(0));

export class CellLayer {
  readonly W: number;
  readonly H: number;
  readonly tau: number;
  s: Matrix<CellState>;

  constructor(W: number, H: number, tau: number) {
    this.W = W;
    this.H = H;
    this.tau = tau;
    this.s = Array.from({ length: H }, () => Array<CellState>(W).fill(0));
  }

  randomize(pC = 0.48, pR = 0.48): void {
    for (let y = 0; y < this.H; y++) {
      for (let x = 0; x < this.W; x++) {
        const r = Math.random();
        this.s[y][x] = r < pC ? 1 : r < pC + pR ? 2 : 0;
      }
    }
  }

  updateFromEdges(inE: Matrix<EdgeState>, inW: Matrix<EdgeState>, inN: Matrix<EdgeState>, inS: Matrix<EdgeState>): void {
    const nextS = Array.from({ length: this.H }, () => Array<CellState>(this.W).fill(0));
    for (let y = 0; y < this.H; y++) {
      for (let x = 0; x < this.W; x++) {
        const m = inE[y][x] + inW[y][x] + inN[y][x] + inS[y][x];
        nextS[y][x] = m > this.tau ? 1 : m < -this.tau ? 2 : 0;
      }
    }
    this.s = nextS;
  }

  emit(): { outE: Matrix<EdgeState>; outW: Matrix<EdgeState>; outN: Matrix<EdgeState>; outS: Matrix<EdgeState> } {
    const outE = zero(this.W, this.H);
    const outW = zero(this.W, this.H);
    const outN = zero(this.W, this.H);
    const outS = zero(this.W, this.H);
    for (let y = 0; y < this.H; y++) {
      for (let x = 0; x < this.W; x++) {
        const p = EDGE_PATTERN[this.s[y][x]];
        outE[y][x] = p.E;
        outW[y][x] = p.W;
        outN[y][x] = p.N;
        outS[y][x] = p.S;
      }
    }
    return { outE, outW, outN, outS };
  }
}