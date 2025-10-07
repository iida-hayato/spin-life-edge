// TypeScript
import { EdgeState, Matrix } from './types';

const zero = (w: number, h: number): Matrix<EdgeState> =>
  Array.from({ length: h }, () => Array<EdgeState>(w).fill(0));

export class EdgeLayer {
  readonly W: number;
  readonly H: number;
  readonly lambda: number;
  readonly alpha: number;

  outE: Matrix<EdgeState>;
  outW: Matrix<EdgeState>;
  outN: Matrix<EdgeState>;
  outS: Matrix<EdgeState>;
  inE: Matrix<EdgeState>;
  inW: Matrix<EdgeState>;
  inN: Matrix<EdgeState>;
  inS: Matrix<EdgeState>;

  constructor(W: number, H: number, lambda: number, alpha: number) {
    this.W = W;
    this.H = H;
    this.lambda = lambda ?? 1;
    this.alpha = alpha ?? 0;

    this.outE = zero(W, H);
    this.outW = zero(W, H);
    this.outN = zero(W, H);
    this.outS = zero(W, H);
    this.inE = zero(W, H);
    this.inW = zero(W, H);
    this.inN = zero(W, H);
    this.inS = zero(W, H);
  }

  setOut(out: { outE: Matrix<EdgeState>; outW: Matrix<EdgeState>; outN: Matrix<EdgeState>; outS: Matrix<EdgeState> }): void {
    this.outE = out.outE;
    this.outW = out.outW;
    this.outN = out.outN;
    this.outS = out.outS;
  }

  private wrapX(x: number): number {
    const { W } = this;
    return ((x % W) + W) % W;
  }
  private wrapY(y: number): number {
    const { H } = this;
    return ((y % H) + H) % H;
  }

  aggregateAndInteract(): void {
    const { H, W, lambda, alpha } = this;
    const nextInE = zero(W, H);
    const nextInW = zero(W, H);
    const nextInN = zero(W, H);
    const nextInS = zero(W, H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const xr = this.wrapX(x + 1);
        const yu = this.wrapY(y - 1);

        const eastDrive = lambda * this.outE[y][x] + alpha * this.outE[y][x];
        const westDrive = lambda * this.outW[y][xr] + alpha * this.outW[y][xr];
        const horizontal = Math.sign(eastDrive + westDrive) as EdgeState;
        if (horizontal > 0) nextInW[y][xr] = horizontal;
        else if (horizontal < 0) nextInE[y][x] = horizontal;

        const northDrive = lambda * this.outN[y][x] + alpha * this.outN[y][x];
        const southDrive = lambda * this.outS[yu][x] + alpha * this.outS[yu][x];
        const vertical = Math.sign(northDrive + southDrive) as EdgeState;
        if (vertical > 0) nextInS[yu][x] = vertical;
        else if (vertical < 0) nextInN[y][x] = vertical;
      }
    }

    this.inE = nextInE;
    this.inW = nextInW;
    this.inN = nextInN;
    this.inS = nextInS;
  }
}