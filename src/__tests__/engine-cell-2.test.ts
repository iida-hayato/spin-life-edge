import { describe, it, expect } from 'vitest';
import { Engine } from '../engine';

// 2セル系のテスト

describe('Engine/CellLayer 2セル系', () => {
  it('初期値がすべて0状態なら0であること', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = 0;
    engine.cellLayer.s[0][1] = 0;
    const out = engine.cellLayer.emit();
    expect(engine.cellLayer.s[0][0]).toBe(0);
    expect(engine.cellLayer.s[0][1]).toBe(0);
    // ex, eyの全要素が0
    for (let y = 0; y < engine.cellLayer.H; y++) {
      for (let x = 0; x < engine.cellLayer.W + 1; x++) {
        expect(out.ex[y][x]).toBe(0);
      }
    }
    for (let y = 0; y < engine.cellLayer.H + 1; y++) {
      for (let x = 0; x < engine.cellLayer.W; x++) {
        expect(out.ey[y][x]).toBe(0);
      }
    }
  });

  it('1,0であれば、1セルの周りが回転し、隣へ伝播する（2セルは-1になる）', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 0 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 0;
    // 1回目emit
    let out = engine.cellLayer.emit();
    engine.edgeLayer.setOut(out);
    // エッジ集約
    engine.edgeLayer.aggregateAndInteract(engine.cellLayer.s);
    // セル更新
    engine.cellLayer.updateFromEdges(
      engine.edgeLayer.in_ex,
      engine.edgeLayer.in_ey
    );
    // 2回目emit
    out = engine.cellLayer.emit();
    // 1セル目は1を維持、2セル目が-1になる（時計回りが右へ伝播）
    expect(engine.cellLayer.s[0][0]).toBe(1);
    expect(engine.cellLayer.s[0][1]).toBe(-1);
    // exの両端が逆符号で非ゼロ
    expect(out.ex[0][1]).not.toBe(0);
    expect(out.ex[0][1]).toBe(2);
  });
});
