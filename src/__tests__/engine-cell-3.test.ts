import { describe, it, expect } from 'vitest';
import { Engine } from '../engine';

describe('Engine/CellLayer 3セル系', () => {
  it('1,0,0→1,-1,0→1,-1,1と回転が伝播する', () => {
    const engine = new Engine({ W: 3, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 0;
    engine.cellLayer.s[0][2] = 0;
    // 1ステップ目
    let out = engine.cellLayer.emit();
    engine.edgeLayer.setOut(out);
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);

    // デバッグ: in_ex, in_ey の値を確認（紙上計算通りに修正）
    expect(engine.edgeLayer.in_ex[0][0]).toBe(-1);
    expect(engine.edgeLayer.in_ex[0][1]).toBe(1);
    expect(engine.edgeLayer.in_ex[0][2]).toBe(0);
    expect(engine.edgeLayer.in_ex[0][3]).toBe(0);
    expect(engine.edgeLayer.in_ey[0][0]).toBe(1);
    expect(engine.edgeLayer.in_ey[1][0]).toBe(-1);
    
    engine.cellLayer.updateFromEdges(engine.edgeLayer.in_ex, engine.edgeLayer.in_ey);
    out = engine.cellLayer.emit();
    expect(engine.cellLayer.s[0][0]).toBe(1);
    expect(engine.cellLayer.s[0][1]).toBe(-1);
    expect(engine.cellLayer.s[0][2]).toBe(0);
    // exの符号性
    expect(out.ex[0][1]).not.toBe(0);
    expect(out.ex[0][1]).toBe(2);
    // 2ステップ目
    engine.edgeLayer.setOut(out);
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);
    engine.cellLayer.updateFromEdges(engine.edgeLayer.in_ex, engine.edgeLayer.in_ey);
    out = engine.cellLayer.emit();
    expect(engine.cellLayer.s[0][0]).toBe(1);
    expect(engine.cellLayer.s[0][1]).toBe(-1);
    expect(engine.cellLayer.s[0][2]).toBe(1);
    // exの符号性
    expect(out.ex[0][2]).not.toBe(0);
    expect(out.ex[0][2]).toBe(-2);
  });
});
