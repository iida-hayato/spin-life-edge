import { CellState, EdgeState, Matrix, Params } from './types';

const EDGE_PATTERN: Record<CellState, {
  E: EdgeState;
  W: EdgeState;
  N: EdgeState;
  S: EdgeState;
}> = {
  0: { E: 0, W: 0, N: 0, S: 0 },
  1: { E: -1, W: 1, N: 1, S: -1 },
  2: { E: 1, W: -1, N: -1, S: 1 },
};

const zeroMatrix = (width: number, height: number): Matrix =>
  Array.from({ length: height }, () => Array(width).fill(0));

export class Engine {
  readonly W: number;
  readonly H: number;
  readonly tau: number;
  readonly lambda: number;
  readonly alpha: number;

  s: Matrix<CellState>;
  outE: Matrix<EdgeState>;
  outW: Matrix<EdgeState>;
  outN: Matrix<EdgeState>;
  outS: Matrix<EdgeState>;
  inE: Matrix<EdgeState>;
  inW: Matrix<EdgeState>;
  inN: Matrix<EdgeState>;
  inS: Matrix<EdgeState>;

  constructor(params: Params) {
    this.W = params.W;
    this.H = params.H;
    this.tau = params.tau;
    this.lambda = params.lambda ?? 1;
    this.alpha = params.alpha ?? 0;

    this.s = Array.from({ length: this.H }, () =>
      Array(this.W).fill(0 as CellState),
    );
    this.outE = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outW = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outN = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outS = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.inE = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.inW = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.inN = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.inS = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
  }

  randomize(pC = 0.48, pR = 0.48): void {
    for (let y = 0; y < this.H; y += 1) {
      for (let x = 0; x < this.W; x += 1) {
        const r = Math.random();
        this.s[y][x] = r < pC ? 1 : r < pC + pR ? 2 : 0;
      }
    }
    this.emitFromCells();
  }

  step(): void {
    this.edgeAggregateAndInteract();
    this.edgeToCellAndEmit();
  }

  private wrapX(x: number): number {
    const { W } = this;
    return ((x % W) + W) % W;
  }

  private wrapY(y: number): number {
    const { H } = this;
    return ((y % H) + H) % H;
  }

  private edgeAggregateAndInteract(): void {
    const { H, W, lambda, alpha } = this;
    const tE = zeroMatrix(W, H);
    const tW = zeroMatrix(W, H);
    const tN = zeroMatrix(W, H);
    const tS = zeroMatrix(W, H);

    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const xl = this.wrapX(x - 1);
        const xr = this.wrapX(x + 1);
        const yu = this.wrapY(y - 1);
        const yd = this.wrapY(y + 1);

        tE[y][x] = Math.sign(
          lambda * (this.outE[y][x] + this.outW[y][xr]) + alpha * this.outE[y][x],
        );
        tW[y][x] = Math.sign(
          lambda * (this.outW[y][x] + this.outE[y][xl]) + alpha * this.outW[y][x],
        );
        tN[y][x] = Math.sign(
          lambda * (this.outN[y][x] + this.outS[yu][x]) + alpha * this.outN[y][x],
        );
        tS[y][x] = Math.sign(
          lambda * (this.outS[y][x] + this.outN[yd][x]) + alpha * this.outS[y][x],
        );
      }
    }

    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const xl = this.wrapX(x - 1);
        const xr = this.wrapX(x + 1);
        const yu = this.wrapY(y - 1);
        const yd = this.wrapY(y + 1);
        this.inW[y][x] = tE[y][xl] as EdgeState;
        this.inE[y][x] = tW[y][xr] as EdgeState;
        this.inN[y][x] = tS[yu][x] as EdgeState;
        this.inS[y][x] = tN[yd][x] as EdgeState;
      }
    }
  }

  private edgeToCellAndEmit(): void {
    const nextS = Array.from({ length: this.H }, () =>
      Array(this.W).fill(0 as CellState),
    );
    const nextOutE = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    const nextOutW = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    const nextOutN = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    const nextOutS = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;

    for (let y = 0; y < this.H; y += 1) {
      for (let x = 0; x < this.W; x += 1) {
        const m =
          this.inE[y][x] +
          this.inW[y][x] +
          this.inN[y][x] +
          this.inS[y][x];
        const nextState: CellState = m > this.tau ? 1 : m < -this.tau ? 2 : 0;
        nextS[y][x] = nextState;

        const pattern = EDGE_PATTERN[nextState];
        nextOutE[y][x] = pattern.E;
        nextOutW[y][x] = pattern.W;
        nextOutN[y][x] = pattern.N;
        nextOutS[y][x] = pattern.S;
      }
    }

    this.s = nextS;
    this.outE = nextOutE;
    this.outW = nextOutW;
    this.outN = nextOutN;
    this.outS = nextOutS;
  }

  private emitFromCells(): void {
    this.outE = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outW = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outN = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;
    this.outS = zeroMatrix(this.W, this.H) as Matrix<EdgeState>;

    for (let y = 0; y < this.H; y += 1) {
      for (let x = 0; x < this.W; x += 1) {
        const state = this.s[y][x];
        const pattern = EDGE_PATTERN[state];
        this.outE[y][x] = pattern.E;
        this.outW[y][x] = pattern.W;
        this.outN[y][x] = pattern.N;
        this.outS[y][x] = pattern.S;
      }
    }
  }
}
