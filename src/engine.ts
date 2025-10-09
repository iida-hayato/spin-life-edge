import { CellState, EdgeState, Matrix, Params } from './types';
import { EdgeLayer } from './edgeLayer';
import { CellLayer } from './cellLayer';

export class Engine {
  readonly W: number;
  readonly H: number;
  private _tau: number;
  private _adjust: number;
  readonly lambda: number;
  readonly alpha: number;

  cellLayer: CellLayer;
  edgeLayer: EdgeLayer;

  constructor(params: Params) {
    this.W = params.W;
    this.H = params.H;
    this._tau = params.tau;
    this._adjust = params.adjust ?? 2;
    this.lambda = params.lambda ?? 1;
    this.alpha = params.alpha ?? 0;

    this.cellLayer = new CellLayer(this.W, this.H, this._tau, this._adjust);
    this.edgeLayer = new EdgeLayer(this.W, this.H, this.lambda, this.alpha);
  }

  randomize(pC = 0.1, pR = 0.1): void {
    this.cellLayer.randomize(pC, pR);
    const out = this.cellLayer.emit();
    this.edgeLayer.setOut(out);
  }

  step(): void {
    this.edgeLayer.aggregateAndInteract(this.cellLayer.s);
    this.cellLayer.updateFromEdges(
      this.edgeLayer.in_ex,
      this.edgeLayer.in_ey,
    );
    const out = this.cellLayer.emit();
    this.edgeLayer.setOut(out);
  }

  setTau(value: number): void {
    this._tau = value;
    this.cellLayer.tau = value;
  }

  setAdjust(value: number): void {
    this._adjust = value;
    this.cellLayer.adjust = value;
  }

  get tau(): number {
    return this._tau;
  }

  get adjust(): number {
    return this._adjust;
  }

  get s(): Matrix<CellState> {
    return this.cellLayer.s;
  }
}
