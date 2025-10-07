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
    const next_in_ex = zero(W + 1, H);
    const next_in_ey = zero(W, H + 1);
    // ex: 横方向エッジ（セル(y,x)とセル(y,x+1)の間）
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W + 1; x++) {
        // ex[y][x]はセル(y,x-1)のE出力とセル(y,x)のW出力の合成
        // ここでは単純にex[y][x]の符号をin_exに伝播
        next_in_ex[y][x] = Math.sign(lambda * this.ex[y][x] + alpha * this.ex[y][x]) as EdgeState;
      }
    }
    // ey: 縦方向エッジ（セル(y,x)とセル(y+1,x)の間）
    for (let y = 0; y < H + 1; y++) {
      for (let x = 0; x < W; x++) {
        next_in_ey[y][x] = Math.sign(lambda * this.ey[y][x] + alpha * this.ey[y][x]) as EdgeState;
      }
    }
    this.in_ex = next_in_ex;
    this.in_ey = next_in_ey;
  }
}