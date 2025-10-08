import { describe, it, expect } from 'vitest';
import { CellLayer } from '../cellLayer';
import {EdgeState} from "../types";

describe('CellLayer updateFromEdges（エッジ→セル）', () => {
  it('ex/eyが特定パターンならセル状態が正しく反映される', () => {
    const layer = new CellLayer(3, 1, 0);
    // ex, eyを手動でセット
    // ex: [0, 1, 0, 0] → 1セル目のinE=1, 他0
    // ey: 全0
    const ex = [ [0, 1, 0, 0] ] as EdgeState[][];
    const ey = [ [0], [0], [0], [0] ] as EdgeState[][];
    layer.updateFromEdges(ex, ey);
    // m = inW+inN-inE-inS
    // 0番: inW=0, inN=0, inE=1, inS=0 → m=-1 → -1
    // 1番: inW=1, inN=0, inE=0, inS=0 → m=1 → 1
    // 2番: inW=0, inN=0, inE=0, inS=0 → m=0 → 0
    expect(layer.s[0][0]).toBe(1);
    expect(layer.s[0][1]).toBe(-1);
    expect(layer.s[0][2]).toBe(0);
  });
  it('eyでN/S方向の伝播も反映される', () => {
    const layer = new CellLayer(1, 3, 0);
    // ex: 全0（[H][W+1]サイズで与える必要あり）
    const ex = [ [0,0], [0,0], [0,0] ] as EdgeState[][];
    // ey: [0], [1], [0], [0] → 1行目のinN=1
    const ey = [ [0], [1], [0], [0] ] as EdgeState[][];
    layer.updateFromEdges(ex, ey);
    // m = inW+inN-inE-inS
    // 0番: inW=0, inN=0, inE=0, inS=1 → m=-1 → -1
    // 1番: inW=0, inN=1, inE=0, inS=0 → m=1 → 1
    // 2番: inW=0, inN=0, inE=0, inS=0 → m=0 → 0
    expect(layer.s[0][0]).toBe(-1);
    expect(layer.s[1][0]).toBe(1);
    expect(layer.s[2][0]).toBe(0);
  });
  it('1,-1,1パターンは固定点として維持される（ex/ey手動指定）', () => {
    const layer = new CellLayer(3, 1, 0);
    // ex, eyを手動でセット
    // s[0] = [1, -1, 1] のとき emit() で得られる ex/ey
    const ex = [[-1, 0, 0, 1]] as EdgeState[][];
    const ey = [[1, -1, 1], [-1, 1, -1]] as EdgeState[][];
    layer.updateFromEdges(ex, ey);
    expect(layer.s[0][0]).toBe(1);
    expect(layer.s[0][1]).toBe(-1);
    expect(layer.s[0][2]).toBe(1);
  });
  it('-1,1,-1パターンも固定点として維持される（ex/ey手動指定）', () => {
    const layer = new CellLayer(3, 1, 0);
    // s[0] = [-1, 1, -1] のとき emit() で得られる ex/ey
    const ex = [[1, 0, 0, -1]] as EdgeState[][];
    const ey = [[-1, 1, -1], [1, -1, 1]] as EdgeState[][];
    layer.updateFromEdges(ex, ey);
    expect(layer.s[0][0]).toBe(-1);
    expect(layer.s[0][1]).toBe(1);
    expect(layer.s[0][2]).toBe(-1);
  });
});
