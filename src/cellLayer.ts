// TypeScript
import { CellState, EdgeState, Matrix } from './types';

const EDGE_PATTERN: Record<CellState, { E: EdgeState; W: EdgeState; N: EdgeState; S: EdgeState }> = {
  0: { E: 0, W: 0, N: 0, S: 0 },
  1: { E: 1, W: -1, N: 1, S: -1 }, // 時計回り
  2: { E: -1, W: 1, N: -1, S: 1 }, // 反時計回り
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

  updateFromEdges(ex: Matrix<EdgeState>, ey: Matrix<EdgeState>): void {
    const nextS = Array.from({ length: this.H }, () => Array<CellState>(this.W).fill(0));
    for (let y = 0; y < this.H; y++) {
      for (let x = 0; x < this.W; x++) {
        // ex, eyはエッジごと。セル(y,x)の周囲のエッジを合計
        const m = ex[y][x] + ex[y][x + 1] + ey[y][x] + ey[y + 1][x];
        nextS[y][x] = m > this.tau ? 1 : m < -this.tau ? 2 : 0;
      }
    }
    this.s = nextS;
  }

  emit(): { ex: Matrix<EdgeState>; ey: Matrix<EdgeState> } {
    const ex = zero(this.W + 1, this.H);
    const ey = zero(this.W, this.H + 1);
    for (let y = 0; y < this.H; y++) {
      for (let x = 0; x < this.W; x++) {
        const p = EDGE_PATTERN[this.s[y][x]];
        // ex: セルの右端（E）に加算、左端（W）に加算
        ex[y][x] += p.W;
        ex[y][x + 1] += p.E;
        // ey: 上端（N）に加算、下端（S）に加算
        ey[y][x] += p.N;
        ey[y + 1][x] += p.S;
      }
    }
    return { ex, ey };
  }
}