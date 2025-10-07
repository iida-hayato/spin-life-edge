import { CellState, EdgeState, Matrix, Params } from './types';
import { EdgeLayer } from './edgeLayer';
import { CellLayer } from './cellLayer';

export class Engine {
  readonly W: number;
  readonly H: number;
  readonly tau: number;
  readonly lambda: number;
  readonly alpha: number;

  cellLayer: CellLayer;
  edgeLayer: EdgeLayer;

  constructor(params: Params) {
    this.W = params.W;
    this.H = params.H;
    this.tau = params.tau;
    this.lambda = params.lambda ?? 1;
    this.alpha = params.alpha ?? 0;

    this.cellLayer = new CellLayer(this.W, this.H, this.tau);
    this.edgeLayer = new EdgeLayer(this.W, this.H, this.lambda, this.alpha);
  }

  randomize(pC = 0.48, pR = 0.48): void {
    this.cellLayer.randomize(pC, pR);
    const out = this.cellLayer.emit();
    this.edgeLayer.setOut(out);
  }

  step(): void {
    this.edgeLayer.aggregateAndInteract();
    this.cellLayer.updateFromEdges(
      this.edgeLayer.inE,
      this.edgeLayer.inW,
      this.edgeLayer.inN,
      this.edgeLayer.inS,
    );
    const out = this.cellLayer.emit();
    this.edgeLayer.setOut(out);
  }

  get s(): Matrix<CellState> {
    return this.cellLayer.s;
  }
}
