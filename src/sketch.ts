import p5 from 'p5';
import { Engine } from './engine';
import { CellState, EdgeState } from './types';

const CELL_SIZE = 6;
const COLORS: Record<number, [number, number, number]> = {
  0: [24, 26, 27],
  1: [239, 125, 50],
  "-1": [70, 170, 255],
};

const ROTATION_SPEED = 0.08; // 回転セルのアニメ速度
const FLOW_DASH_PATTERN = [CELL_SIZE / 2, CELL_SIZE / 2.5];
const FLOW_SPEED = 0.9;

const FLOW_COLORS: Record<'positive' | 'negative', [number, number, number]> = {
  positive: [255, 190, 140],
  negative: [140, 210, 255],
};

type EdgeOrientation = 'E' | 'S';
function drawRotationEffect(p: p5, x: number, y: number, state: CellState, frameCount: number): void {
  const direction = state === 1 ? 1 : -1;
  const cx = x * CELL_SIZE + CELL_SIZE / 2;
  const cy = y * CELL_SIZE + CELL_SIZE / 2;
  const angle = frameCount * ROTATION_SPEED * direction;
  const strokeColor = state === 1 ? FLOW_COLORS.positive : FLOW_COLORS.negative;

  p.push();
  p.translate(cx, cy);
  p.rotate(angle);
  p.noFill();
  p.stroke(strokeColor[0], strokeColor[1], strokeColor[2], 190);
  p.strokeWeight(1.2);

  const segments = 3;
  for (let i = 0; i < segments; i++) {
    const radius = CELL_SIZE * (0.8 - i * 0.15);
    p.arc(0, 0, radius, radius, 0, p.TWO_PI / 3);
    p.rotate(p.TWO_PI / segments);
  }

  p.pop();
}

function drawEdgeFlow(
  p: p5,
  x: number,
  y: number,
  orientation: EdgeOrientation,
  direction: EdgeState,
  frameCount: number,
): void {
  if (direction === 0) {
    return;
  }
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  const color = direction > 0 ? FLOW_COLORS.positive : FLOW_COLORS.negative;
  const dashOffset = -direction * frameCount * FLOW_SPEED;
  const startX = x * CELL_SIZE;
  const startY = y * CELL_SIZE;

  ctx.save();
  p.push();
  ctx.setLineDash(FLOW_DASH_PATTERN);
  ctx.lineDashOffset = dashOffset;
  p.noFill();
  p.stroke(color[0], color[1], color[2], 200);
  p.strokeWeight(1.4);
  p.strokeCap(p.SQUARE);

  if (orientation === 'E') {
    const edgeX = startX + CELL_SIZE;
    p.line(edgeX, startY + 1, edgeX, startY + CELL_SIZE - 1);
  } else {
    const edgeY = startY + CELL_SIZE;
    p.line(startX + 1, edgeY, startX + CELL_SIZE - 1, edgeY);
  }

  p.pop();
  ctx.restore();
}

export function runSketch(container?: HTMLElement): p5 {
  const engine = new Engine({ W: 96, H: 64, tau: 3, alpha: 1 });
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
      const { edgeLayer } = engine;

      for (let y = 0; y < engine.H; y += 1) {
        for (let x = 0; x < engine.W; x += 1) {
          const state = engine.s[y][x];
          const [r, g, b] = COLORS[state];
          p.fill(r, g, b);
          p.rect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

          if (state !== 0) {
            drawRotationEffect(p, x, y, state, p.frameCount);
          }

          const eastFlow = edgeLayer.in_ex[y][x + 1];
          if (eastFlow !== 0) {
            drawEdgeFlow(p, x, y, 'E', eastFlow, p.frameCount);
          }

          const southFlow = edgeLayer.in_ey[y + 1][x];
          if (southFlow !== 0) {
            drawEdgeFlow(p, x, y, 'S', southFlow, p.frameCount);
          }
        }
      }
    };

    p.keyPressed = () => {
      if (p.key === 'r' || p.key === 'R') {
        engine.randomize();
      }
    };
  }, container);
}
