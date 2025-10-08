// TypeScript
import {EdgeState, Matrix, CellState, EDGE_PATTERN} from './types';


const zeroEdge = (w: number, h: number): Matrix<EdgeState> =>
    Array.from({length: h}, () => Array<EdgeState>(w).fill(0 as EdgeState));

const toEdge = (n: number): EdgeState => {
    if (n > 0) return 1;
    if (n < 0) return -1;
    return 0 as EdgeState;
};

export class EdgeLayer {
    readonly W: number;
    readonly H: number;
    readonly lambda: number;
    readonly alpha: number;

    // ex[y][x]: x=0..W,   y=0..H-1
    // ey[y][x]: x=0..W-1, y=0..H
    ex: Matrix<EdgeState>;
    ey: Matrix<EdgeState>;
    in_ex: Matrix<EdgeState>;
    in_ey: Matrix<EdgeState>;

    constructor(W: number, H: number, lambda: number, alpha: number) {
        this.W = W;
        this.H = H;
        this.lambda = lambda ?? 1;
        this.alpha = alpha ?? 0;

        this.ex = zeroEdge(W + 1, H);
        this.ey = zeroEdge(W, H + 1);
        this.in_ex = zeroEdge(W + 1, H);
        this.in_ey = zeroEdge(W, H + 1);
    }

    setOut(out: { ex: Matrix<EdgeState>; ey: Matrix<EdgeState> }): void {
        this.ex = out.ex;
        this.ey = out.ey;
    }

    // ex と ey は互いに影響しない。alpha=1 で1マス拡張、alpha=0 で保持。
    aggregateAndInteract(s: Matrix<CellState>, alpha: number = this.alpha): void {
        const {H, W} = this;
        // 1. in_ex, in_eyをゼロ初期化
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W + 1; x++) {
                this.in_ex[y][x] = 0;
            }
        }
        for (let y = 0; y < H + 1; y++) {
            for (let x = 0; x < W; x++) {
                this.in_ey[y][x] = 0;
            }
        }
        // 2. 各セルごとにemit相当の加算
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const state = s[y][x] ?? 0;
                if (state === 0) continue;
                const p = EDGE_PATTERN[state];
                this.in_ex[y][x] += p.W;
                this.in_ex[y][(x + 1) % (W + 1)] += p.E;
                this.in_ey[y][x] += p.N;
                this.in_ey[(y + 1) % (H + 1)][x] += p.S;
                if (alpha === 1) {
                    if (x === 1 && y === 1) {
                        console.log(p);
                    }
                    // exの上下1マスに影響
                    this.in_ex[(y - 1 + H) % H][x] += p.W;
                    this.in_ex[(y + 1) % H][x] += p.W;
                    this.in_ex[(y - 1 + H) % H][(x + 1) % (W + 1)] += p.E;
                    this.in_ex[(y + 1) % H][(x + 1) % (W + 1)] += p.E;
                    // eyの左右1マスに影響（xはWでwrap）
                    this.in_ey[y][(x - 1 + W) % W] += p.N;
                    this.in_ey[y][(x + 1) % W] += p.N;
                    this.in_ey[(y + 1) % (H + 1)][(x - 1 + W) % W] += p.S;
                    this.in_ey[(y + 1) % (H + 1)][(x + 1) % W] += p.S;
                }
            }
        }
        // 3. toEdgeでクリップ
        // for (let y = 0; y < H; y++) {
        //   for (let x = 0; x < W + 1; x++) {
        //     this.in_ex[y][x] = toEdge(this.in_ex[y][x]);
        //   }
        // }
        // for (let y = 0; y < H + 1; y++) {
        //   for (let x = 0; x < W; x++) {
        //     this.in_ey[y][x] = toEdge(this.in_ey[y][x]);
        //   }
        // }
    }
}