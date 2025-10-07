import { describe, it, expect } from 'vitest';
import { CellLayer } from '../cellLayer';

describe('CellLayer emit（セル→エッジ）', () => {
  it('1,0,0→ex/eyの出力', () => {
    const layer = new CellLayer(3, 1, 0);
    layer.s[0][0] = 1;
    layer.s[0][1] = 0;
    layer.s[0][2] = 0;
    const { ex, ey } = layer.emit();
    // ex: [W][E]方向
    expect(ex[0][0]).toBe(-1); // W of -1
    expect(ex[0][1]).toBe(1); // E of 0, W of 1
    expect(ex[0][2]).toBe(0); // E of 1, W of 2
    expect(ex[0][3]).toBe(0); // E of 2
    // ey: [N][S]方向
    expect(ey[0][0]).toBe(1); // N of 0
    expect(ey[1][0]).toBe(-1); // S of 0, N of 1
  });
  it('2,0,0→ex/eyの出力', () => {
    const layer = new CellLayer(3, 1, 0);
    layer.s[0][0] = -1;
    layer.s[0][1] = 0;
    layer.s[0][2] = 0;
    const { ex, ey } = layer.emit();
    expect(ex[0][0]).toBe(1); // W of 1
    expect(ex[0][1]).toBe(-1);  // E of 0, W of -1
    expect(ex[0][2]).toBe(0);  // E of 1, W of 2
    expect(ex[0][3]).toBe(0);  // E of 2
    expect(ey[0][0]).toBe(-1);  // N of -1
    expect(ey[1][0]).toBe(1); // S of 0, N of 1
  });
  it('1,-1,1→ex/eyの出力', () => {
    const layer = new CellLayer(3, 1, 0);
    layer.s[0][0] = 1;
    layer.s[0][1] = -1;
    layer.s[0][2] = 1;
    const { ex, ey } = layer.emit();
    expect(ex[0][0]).toBe(-1);
    expect(ex[0][1]).toBe(2);
    expect(ex[0][2]).toBe(-2);
    expect(ex[0][3]).toBe(1);
    expect(ey[0][0]).toBe(1);
    expect(ey[0][1]).toBe(-1);
    expect(ey[0][2]).toBe(1);
    expect(ey[1][0]).toBe(-1);
    expect(ey[1][1]).toBe(1);
    expect(ey[1][2]).toBe(-1);
  });
  it('-1,1,-1→ex/eyの出力', () => {
    const layer = new CellLayer(3, 1, 0);
    layer.s[0][0] = -1;
    layer.s[0][1] = 1;
    layer.s[0][2] = -1;
    const { ex, ey } = layer.emit();
    expect(ex[0][0]).toBe(1);
    expect(ex[0][1]).toBe(-2);
    expect(ex[0][2]).toBe(2);
    expect(ex[0][3]).toBe(-1);
    expect(ey[0][0]).toBe(-1);
    expect(ey[0][1]).toBe(1);
    expect(ey[0][2]).toBe(-1);
    expect(ey[1][0]).toBe(1);
    expect(ey[1][1]).toBe(-1);
    expect(ey[1][2]).toBe(1);
  });
});
