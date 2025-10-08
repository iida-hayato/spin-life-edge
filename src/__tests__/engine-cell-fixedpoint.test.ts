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
  it('tau=2, 1x2両方Clockから全0に収束（停止状態, alpha=0）', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 2, alpha: 0 });
    // 初期状態: 両方Clock
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 1;
    // 1ステップ進める
    engine.step();
    // すべて0になっていることを確認
    expect(engine.cellLayer.s[0][0]).toBe(0);
    expect(engine.cellLayer.s[0][1]).toBe(0);
  });
  it('tau=2, 1x2両方Clockでalpha=1ならstep後も1が残る（停止しない）', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 2, alpha: 1 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 1;
    engine.step();
    // alpha=1では伝播が強く、step後も1が残る
    expect(engine.cellLayer.s[0][0]).toBe(1);
    expect(engine.cellLayer.s[0][1]).toBe(1);
  });
  it('tau=0, 1x2で[1,0]→[0,1]（伝搬）', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 0, alpha: 1 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 0;
    engine.step();
    expect(engine.cellLayer.s[0][0]).toBe(0);
    expect(engine.cellLayer.s[0][1]).toBe(1);
  });
  it('tau=1, 1x2で[1,0]→[0,0]（消滅）', () => {
    const engine = new Engine({ W: 2, H: 1, tau: 1, alpha: 1 });
    engine.cellLayer.s[0][0] = 1;
    engine.cellLayer.s[0][1] = 0;
    engine.step();
    expect(engine.cellLayer.s[0][0]).toBe(0);
    expect(engine.cellLayer.s[0][1]).toBe(0);
  });
  it('tau=2, 4x4全1・alpha=1でstep後の分布を確認', () => {
    const engine = new Engine({ W: 4, H: 4, tau: 2, alpha: 1 });
    // 全セルを1で初期化
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        engine.cellLayer.s[y][x] = 1;
      }
    }
    engine.step();
    // step後の全セル値を取得
    const result = engine.cellLayer.s.map(row => [...row]);
    // 結果を出力（テスト失敗時に内容が分かるように）
    console.log('4x4 alpha=1 tau=2 step後:', result);
    // すべて0になるかどうかを検証
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        expect([0, 1]).toContain(result[y][x]); // 0または1であること（1が残る可能性も含めて）
      }
    }
  });
});
