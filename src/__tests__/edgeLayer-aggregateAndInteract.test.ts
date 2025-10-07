import { describe, it, expect } from 'vitest';
import { EdgeLayer } from '../edgeLayer';
import { EdgeState } from '../types';

describe('EdgeLayer aggregateAndInteract', () => {
  it('1,-1,1パターンのex/ey→in_ex/in_ey', () => {
    const edge = new EdgeLayer(3, 1, 1, 0);
    edge.ex = [[-1, 2, -2, 1]] as EdgeState[][];
    edge.ey = [[1, -1, 1], [-1, 1, -1]] as EdgeState[][];
    edge.aggregateAndInteract();
    expect(edge.in_ex[0][0]).toBe(0);
    expect(edge.in_ex[0][1]).toBe(0);
    expect(edge.in_ex[0][2]).toBe(0);
    expect(edge.in_ex[0][3]).toBe(0);
    expect(edge.in_ey[0][0]).toBe(-1);
    expect(edge.in_ey[0][1]).toBe(0);
    expect(edge.in_ey[0][2]).toBe(1);
    expect(edge.in_ey[1][0]).toBe(-1);
    expect(edge.in_ey[1][1]).toBe(0);
    expect(edge.in_ey[1][2]).toBe(1);
  });
  it('-1,1,-1パターンのex/ey→in_ex/in_ey', () => {
    const edge = new EdgeLayer(3, 1, 1, 0);
    edge.ex = [[1, -2, 2, -1]] as EdgeState[][];
    edge.ey = [[-1, 1, -1], [1, -1, 1]] as EdgeState[][];
    edge.aggregateAndInteract();
    expect(edge.in_ex[0][0]).toBe(0);
    expect(edge.in_ex[0][1]).toBe(0);
    expect(edge.in_ex[0][2]).toBe(0);
    expect(edge.in_ex[0][3]).toBe(0);
    expect(edge.in_ey[0][0]).toBe(1);
    expect(edge.in_ey[0][1]).toBe(0);
    expect(edge.in_ey[0][2]).toBe(-1);
    expect(edge.in_ey[1][0]).toBe(1);
    expect(edge.in_ey[1][1]).toBe(0);
    expect(edge.in_ey[1][2]).toBe(-1);
  });
});
