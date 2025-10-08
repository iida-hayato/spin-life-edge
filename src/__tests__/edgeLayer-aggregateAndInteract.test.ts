import { describe, it, expect } from 'vitest';
import { EdgeLayer } from '../edgeLayer';
import { EdgeState, CellState } from '../types';


describe('EdgeLayer aggregateAndInteract', () => {
  const W = 4;
  const H = 4;

  it('Clockセル1つ(alpha=0)で周囲エッジに正しく加算', () => {
    const edgeLayer = new EdgeLayer(W, H, 1, 0);
    // s[2][1]のみClock
    const s: CellState[][] = Array.from({ length: H }, (_, y) =>
      Array.from({ length: W }, (_, x) => (y === 2 && x === 1 ? 1 : 0 as CellState))
    );
    edgeLayer.aggregateAndInteract(s, 0);
    // ex[2][1] (W端) -1, ex[2][2] (E端) +1
    expect(edgeLayer.in_ex[2][1]).toBe(-1);
    expect(edgeLayer.in_ex[2][2]).toBe(1);
    // ey[2][1] (N端) +1, ey[3][1] (S端) -1
    expect(edgeLayer.in_ey[2][1]).toBe(1);
    expect(edgeLayer.in_ey[3][1]).toBe(-1);
  });

  it('ReverseClockセル1つ(alpha=0)で周囲エッジに正しく加算', () => {
    const edgeLayer = new EdgeLayer(W, H, 1, 0);
    // s[0][0]のみReverseClock
    const s: CellState[][] = Array.from({ length: H }, (_, y) =>
      Array.from({ length: W }, (_, x) => (y === 0 && x === 0 ? -1 : 0 as CellState))
    );
    edgeLayer.aggregateAndInteract(s, 0);
    // ex[0][0] (W端) 1, ex[0][1] (E端) -1
    expect(edgeLayer.in_ex[0][0]).toBe(1);
    expect(edgeLayer.in_ex[0][1]).toBe(-1);
    // ey[0][0] (N端) -1, ey[1][0] (S端) +1
    expect(edgeLayer.in_ey[0][0]).toBe(-1);
    expect(edgeLayer.in_ey[1][0]).toBe(1);
  });

  it('Clockセル1つ(alpha=1)で周囲1マスのエッジ全てに影響', () => {
    const edgeLayer = new EdgeLayer(W, H, 1, 1);
    // s[1][1]のみClock
    const s: CellState[][] = Array.from({ length: H }, (_, y) =>
      Array.from({ length: W }, (_, x) => (y === 1 && x === 1 ? 1 : 0 as CellState))
    );
    edgeLayer.aggregateAndInteract(s, 1);
    // ex, eyの周囲1マス範囲に値が入っていることを確認
    // ex[0][1], ex[0][2], ex[1][1], ex[1][2], ex[2][1], ex[2][2] など
    // W影響:-1
    expect(edgeLayer.in_ex[0][1]).toBe(-1);
    expect(edgeLayer.in_ex[1][1]).toBe(-1);
    expect(edgeLayer.in_ex[2][1]).toBe(-1);
    // E影響:+1
    expect(edgeLayer.in_ex[0][2]).toBe(1);
    expect(edgeLayer.in_ex[1][2]).toBe(1);
    expect(edgeLayer.in_ex[2][2]).toBe(1);
    // ey[0][1], ey[1][1], ey[2][1] など
    // N影響:+1
    expect(edgeLayer.in_ey[1][0]).toBe(1);
    expect(edgeLayer.in_ey[1][1]).toBe(1);
    expect(edgeLayer.in_ey[1][2]).toBe(1);
    // S影響:-1
    expect(edgeLayer.in_ey[2][0]).toBe(-1);
    expect(edgeLayer.in_ey[2][1]).toBe(-1);
    expect(edgeLayer.in_ey[2][2]).toBe(-1);
    // ex, eyの範囲外には影響がないことを確認
    expect(edgeLayer.in_ex[0][0]).toBe(0);
    expect(edgeLayer.in_ey[0][1]).toBe(0);
    expect(edgeLayer.in_ex[3][3]).toBe(0);
    expect(edgeLayer.in_ey[4][3]).toBe(0);
  });

  it('複数セルでエッジ合算が正しい', () => {
    const edgeLayer = new EdgeLayer(W, H, 1, 0);
    // s[1][1]=1, s[1][2]=-1
    const s: CellState[][] = Array.from({ length: H }, (_, y) =>
      Array.from({ length: W }, (_, x) => (y === 1 && x === 1 ? 1 : (y === 1 && x === 2 ? -1 : 0 as CellState)))
    );
    edgeLayer.aggregateAndInteract(s, 1);
    // ey[1][1]はClockで+1, ReverseClockで-1 合計0
    expect(edgeLayer.in_ey[1][1]).toBe(0);
    // ex[1][2]はClockで-1, ReverseClockで+1 合計0
    expect(edgeLayer.in_ex[1][2]).toBe(1);
  });
});