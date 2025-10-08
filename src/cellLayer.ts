// TypeScript
import {CellState, EdgeState, Matrix, EDGE_PATTERN} from './types';

const zero = (w: number, h: number): Matrix<EdgeState> =>
    Array.from({length: h}, () => Array<EdgeState>(w).fill(0));

export class CellLayer {
    readonly W: number;
    readonly H: number;
    readonly tau: number;
    s: Matrix<CellState>;

    constructor(W: number, H: number, tau: number) {
        this.W = W;
        this.H = H;
        this.tau = tau;
        this.s = Array.from({length: H}, () => Array<CellState>(W).fill(0));
    }

    randomize(pC = 0.48, pR = 0.48): void {
        for (let y = 0; y < this.H; y++) {
            for (let x = 0; x < this.W; x++) {
                const r = Math.random();
                this.s[y][x] = r < pC ? 1 : r < pC + pR ? -1 : 0;
            }
        }
    }

    private wrapX(x: number): number {
        return (x + this.W) % this.W;
    }

    private wrapY(y: number): number {
        return (y + this.H) % this.H;
    }

    // ex/eyの周期境界用wrap（emit, updateFromEdges両方で使う）
    private wrapX_edge(x: number): number {
        return (x + this.W + 1) % (this.W + 1);
    }

    private wrapY_edge(y: number): number {
        return (y + this.H + 1) % (this.H + 1);
    }

    emit(): { ex: Matrix<EdgeState>; ey: Matrix<EdgeState> } {
        // ex: [H][W+1], ey: [H+1][W]
        const ex = Array.from({length: this.H}, () => Array<EdgeState>(this.W + 1).fill(0));
        const ey = Array.from({length: this.H + 1}, () => Array<EdgeState>(this.W).fill(0));
        for (let y = 0; y < this.H; y++) {
            for (let x = 0; x < this.W; x++) {
                const p = EDGE_PATTERN[this.s[y][x]];
                ex[y][x] += p.W; // W端
                ex[y][x + 1] += p.E; // E端
                ey[y][x] += p.N; // N端
                ey[y + 1][x] += p.S; // S端
            }
        }
        return {ex, ey};
    }

    updateFromEdges(ex: Matrix<EdgeState>, ey: Matrix<EdgeState>): void {
        const nextS = Array.from({length: this.H}, () => Array<CellState>(this.W).fill(0));
        for (let y = 0; y < this.H; y++) {
            for (let x = 0; x < this.W; x++) {
                // 周期境界（エッジ配列基準でwrap）
                const inW = ex[y][this.wrapX_edge(x)] ?? 0;
                const inE = ex[y][this.wrapX_edge(x + 1)] ?? 0;
                const inN = ey[this.wrapY_edge(y)][x] ?? 0;
                const inS = ey[this.wrapY_edge(y + 1)][x] ?? 0;
                // 力の向きに応じて符号を反転
                const m = -inW + inN + inE - inS;
                // セル自身のステータスで補正
                const adjust = 4
                if (this.s[y][x] === 1) {
                    nextS[y][x] = m >= adjust + this.tau ? 1 : m <= -this.tau ? -1 : 0;
                } else if (this.s[y][x] === -1) {
                    nextS[y][x] = m <= -adjust - this.tau ? -1 : m >= this.tau ? 1 : 0;
                } else {
                    nextS[y][x] = m >= this.tau ? 1 : m <= -this.tau ? -1 : 0;
                }
            }
        }
        this.s = nextS;
    }
}