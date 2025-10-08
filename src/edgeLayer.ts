// TypeScript
import { EdgeState, Matrix } from './types';

const zero = (w: number, h: number): Matrix<EdgeState> =>
  Array.from({ length: h }, () => Array<EdgeState>(w).fill(0));

export class EdgeLayer {
  readonly W: number;
  readonly H: number;
  readonly lambda: number;
  readonly alpha: number;

  ex: Matrix<EdgeState>;
  ey: Matrix<EdgeState>;
  in_ex: Matrix<EdgeState>;
  in_ey: Matrix<EdgeState>;

  constructor(W: number, H: number, lambda: number, alpha: number) {
    this.W = W;
    this.H = H;
    this.lambda = lambda ?? 1;
    this.alpha = alpha ?? 0;

    this.ex = zero(W + 1, H); // ex[y][x]: x=0..W, y=0..H-1
    this.ey = zero(W, H + 1); // ey[y][x]: x=0..W-1, y=0..H
    this.in_ex = zero(W + 1, H);
    this.in_ey = zero(W, H + 1);
  }

  setOut(out: { ex: Matrix<EdgeState>; ey: Matrix<EdgeState> }): void {
    this.ex = out.ex;
    this.ey = out.ey;
  }

  aggregateAndInteract(): void {
    const { H, W, lambda, alpha } = this;
    // tE, tW, tN, tS: [H][W+1] or [H+1][W] の形で ex/eyと同じ
    const tE = zero(W + 1, H);
    const tW = zero(W + 1, H);
    const tN = zero(W, H + 1);
    const tS = zero(W, H + 1);

    // tE, tW
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W + 1; x++) {
        // ey: [H+1][W]
        // ey[y][x-1], ey[y+1][x-1] などは x-1 の周期境界に注意
        const eyL = this.ey[y][(x - 1 + W) % W] ?? 0;
        const eyLD = this.ey[y + 1][(x - 1 + W) % W] ?? 0;
        const eyC = this.ey[y][x % W] ?? 0;
        const eyCD = this.ey[y + 1][x % W] ?? 0;
        const exVal = this.ex[y][x] ?? 0;
        tE[y][x] = Math.sign(lambda * (eyC + eyCD + this.ex[y][x]) + alpha * this.ex[y][x]);
        tW[y][x] = Math.sign(lambda * (eyL + eyLD + exVal) + alpha * exVal);
      }
    }
    // tN, tS
    for (let y = 0; y < H + 1; y++) {
      for (let x = 0; x < W; x++) {
        // ex: [H][W+1]
        // ex[y-1][x], ex[y-1][x+1] などは y-1 の周期境界に注意
        const exU = this.ex[(y - 1 + H) % H]?.[x] ?? 0;
        const exUR = this.ex[(y - 1 + H) % H]?.[x + 1] ?? 0;
        const exC = this.ex[y % H]?.[x] ?? 0;
        const exCR = this.ex[y % H]?.[x + 1] ?? 0;
        const eyVal = this.ey[y][x] ?? 0;
        tN[y][x] = Math.sign(lambda * (exC + exCR + eyVal) + alpha * eyVal);
        tS[y][x] = Math.sign(lambda * (exU + exUR + eyVal) + alpha * eyVal);
      }
    }
    // ストリーミング（周期境界）
    // in_ex: [H][W+1]
    // in_ey: [H+1][W]
    const next_in_ex = zero(W + 1, H);
    const next_in_ey = zero(W, H + 1);
    function fixZero(x: number): number {
      return Object.is(x, -0) ? 0 : x;
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W + 1; x++) {
        next_in_ex[y][x] = fixZero(-tW[y][x]);
      }
    }
    for (let y = 0; y < H + 1; y++) {
      for (let x = 0; x < W; x++) {
        next_in_ey[y][x] = fixZero(-tN[y][x]);
      }
    }
    this.in_ex = next_in_ex;
    this.in_ey = next_in_ey;
  }
}