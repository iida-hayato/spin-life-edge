import { describe, it, expect } from 'vitest';
import { Engine } from '../engine';

describe('Engine/CellLayer 固定点テスト', () => {
  it('1,-1,1は固定点', () => {
    const engine = new Engine({ W: 3, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = -1;
    engine.cellLayer.s[0][2] = 1;
    let out = engine.cellLayer.emit();
    engine.edgeLayer.setOut(out);
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);
    engine.cellLayer.updateFromEdges(engine.edgeLayer.in_ex, engine.edgeLayer.in_ey);
    expect(engine.cellLayer.s[0][0]).toBe(1);
    expect(engine.cellLayer.s[0][1]).toBe(-1);
    expect(engine.cellLayer.s[0][2]).toBe(1);
  });
  it('-1,1,-1は固定点', () => {
    const engine = new Engine({ W: 3, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = -1;
    engine.cellLayer.s[0][1] = 1;
    engine.cellLayer.s[0][2] = -1;
    let out = engine.cellLayer.emit();
    engine.edgeLayer.setOut(out);
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);
    engine.cellLayer.updateFromEdges(engine.edgeLayer.in_ex, engine.edgeLayer.in_ey);
    expect(engine.cellLayer.s[0][0]).toBe(-1);
    expect(engine.cellLayer.s[0][1]).toBe(1);
    expect(engine.cellLayer.s[0][2]).toBe(-1);
  });
  it('全0（全Stop）は固定点', () => {
    const engine = new Engine({ W: 3, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = 0;
    engine.cellLayer.s[0][1] = 0;
    engine.cellLayer.s[0][2] = 0;
    let out = engine.cellLayer.emit();
    engine.edgeLayer.setOut(out);
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);
    engine.cellLayer.updateFromEdges(engine.edgeLayer.in_ex, engine.edgeLayer.in_ey);
    expect(engine.cellLayer.s[0][0]).toBe(0);
    expect(engine.cellLayer.s[0][1]).toBe(0);
    expect(engine.cellLayer.s[0][2]).toBe(0);
  });
});

