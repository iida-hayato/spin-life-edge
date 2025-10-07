import p5 from 'p5';
import { Engine } from './engine';

const CELL_SIZE = 6;
const COLORS: Record<number, [number, number, number]> = {
  0: [24, 26, 27],
  1: [239, 125, 50],
  2: [70, 170, 255],
};

export function runSketch(container?: string | HTMLElement): p5 {
  const engine = new Engine({ W: 96, H: 64, tau: 0 });
  engine.randomize();

  return new p5((p) => {
    const width = engine.W * CELL_SIZE;
    const height = engine.H * CELL_SIZE;

    p.setup = () => {
      const canvas = p.createCanvas(width, height);
      if (container) {
        canvas.parent(container);
      }
      p.frameRate(30);
      p.noStroke();
    };

    p.draw = () => {
      engine.step();
      for (let y = 0; y < engine.H; y += 1) {
        for (let x = 0; x < engine.W; x += 1) {
          const [r, g, b] = COLORS[engine.s[y][x]];
          p.fill(r, g, b);
          p.rect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    };

    p.keyPressed = () => {
      if (p.key === 'r' || p.key === 'R') {
        engine.randomize();
      }
    };
  }, container ?? undefined);
}
