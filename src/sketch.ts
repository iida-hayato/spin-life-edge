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

interface InitialStateConfig {
  id: string;
  label: string;
  setup(engine: Engine): void;
}

function clearCells(engine: Engine): void {
  for (let y = 0; y < engine.H; y += 1) {
    engine.cellLayer.s[y].fill(0);
  }
}

const INITIAL_STATES: InitialStateConfig[] = [
  {
    id: 'random',
    label: 'Random',
    setup: (engine) => {
      engine.randomize(0.45, 0.45);
    },
  },
  {
    id: 'striped',
    label: 'Striped Flow',
    setup: (engine) => {
      clearCells(engine);
      for (let y = 0; y < engine.H; y += 1) {
        const band = Math.floor(y / 6) % 3;
        let state: CellState = 0;
        if (band === 0) {
          state = 1;
        } else if (band === 1) {
          state = -1;
        }
        for (let x = 0; x < engine.W; x += 1) {
          engine.cellLayer.s[y][x] = state;
        }
      }
    },
  },
  {
    id: 'vortices',
    label: 'Central Vortex Pair',
    setup: (engine) => {
      clearCells(engine);
      const cx = Math.floor(engine.W / 2);
      const cy = Math.floor(engine.H / 2);

      for (let dy = -8; dy <= 8; dy += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const distance = Math.hypot(dx, dy);
          const x = (cx + dx + engine.W) % engine.W;
          const y = (cy + dy + engine.H) % engine.H;
          if (distance <= 3.2) {
            engine.cellLayer.s[y][x] = 1;
          } else if (distance > 3.2 && distance <= 6.4) {
            engine.cellLayer.s[y][x] = -1;
          }
        }
      }

      const offsetX = Math.floor(engine.W * 0.22);
      const offsetY = Math.floor(engine.H * 0.18);
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const distance = Math.hypot(dx, dy);
          const x = (cx - offsetX + dx + engine.W) % engine.W;
          const y = (cy + offsetY + dy + engine.H) % engine.H;
          if (distance <= 2.5) {
            engine.cellLayer.s[y][x] = -1;
          } else if (distance > 2.5 && distance <= 4.8) {
            engine.cellLayer.s[y][x] = 1;
          }
        }
      }
    },
  },
];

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
  let engine = new Engine({ W: 96, H: 64, tau: 3, alpha: 1 });
  let stepCount = 0;
  let stepsPerFrame = 1;
  let pendingSteps = 0;
  let currentState = INITIAL_STATES[0];
  let p5Instance: p5 | null = null;

  type NumberControlElements = { wrapper: HTMLDivElement; input: HTMLInputElement };
  let widthControl: NumberControlElements;
  let heightControl: NumberControlElements;
  let stepDisplay: HTMLSpanElement | null = null;

  const stateMap = new Map(INITIAL_STATES.map((state) => [state.id, state]));

  const host = container ?? document.body;
  if (container) {
    container.innerHTML = '';
  }

  const shell = document.createElement('div');
  shell.className = 'sim-shell';
  host.appendChild(shell);

  const canvasWrapper = document.createElement('div');
  canvasWrapper.className = 'canvas-wrapper';
  shell.appendChild(canvasWrapper);

  const controlPanel = document.createElement('div');
  controlPanel.className = 'control-panel';
  shell.appendChild(controlPanel);

  const controlGroup = document.createElement('div');
  controlGroup.className = 'control-group';
  const controlLabel = document.createElement('label');
  controlLabel.textContent = 'Simulation Controls';
  controlGroup.appendChild(controlLabel);

  const buttonRow = document.createElement('div');
  buttonRow.className = 'button-row';
  controlGroup.appendChild(buttonRow);
  controlPanel.appendChild(controlGroup);

  const createButton = (label: string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    buttonRow.appendChild(button);
    return button;
  };

  const stopButton = createButton('Stop');
  const stepButton = createButton('Step');
  const runButtons = new Map<number, HTMLButtonElement>();
  runButtons.set(1, createButton('Run x1'));
  runButtons.set(3, createButton('Run x3'));
  runButtons.set(10, createButton('Run x10'));

  const parameterGroup = document.createElement('div');
  parameterGroup.className = 'control-group';
  const parameterLabel = document.createElement('label');
  parameterLabel.textContent = 'Parameters';
  parameterGroup.appendChild(parameterLabel);

  const getCanvasWidth = () => engine.W * CELL_SIZE;
  const getCanvasHeight = () => engine.H * CELL_SIZE;

  const createNumberControl = (
    name: string,
    initialValue: number,
    options: {
      min?: number;
      max?: number;
      step?: string;
      normalize?: (value: number) => number;
      onChange: (value: number) => void;
    },
  ) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'number-control';

    const caption = document.createElement('span');
    caption.className = 'number-control__label';
    caption.textContent = name;
    wrapper.appendChild(caption);

    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'number-control__input';
    let currentValue = initialValue;
    input.value = currentValue.toString();
    if (options.step) {
      input.step = options.step;
    }
    if (options.min !== undefined) {
      input.min = options.min.toString();
    }
    if (options.max !== undefined) {
      input.max = options.max.toString();
    }

    const applyValue = () => {
      const nextValue = Number(input.value);
      if (!Number.isFinite(nextValue)) {
        input.value = currentValue.toString();
        return;
      }
      let clamped = nextValue;
      if (options.min !== undefined) {
        clamped = Math.max(options.min, clamped);
      }
      if (options.max !== undefined) {
        clamped = Math.min(options.max, clamped);
      }
      const normalized = options.normalize ? options.normalize(clamped) : clamped;
      currentValue = normalized;
      options.onChange(normalized);
      input.value = currentValue.toString();
    };

    input.addEventListener('change', applyValue);

    wrapper.appendChild(input);
    return { wrapper, input };
  };

  const syncWorldSizeInputs = (): void => {
    if (widthControl) {
      widthControl.input.value = engine.W.toString();
    }
    if (heightControl) {
      heightControl.input.value = engine.H.toString();
    }
  };

  const resetStepCounters = (): void => {
    stepCount = 0;
    pendingSteps = 0;
    updateStepDisplay();
  };

  const rebuildEngine = (nextW: number, nextH: number): void => {
    const width = Math.max(1, Math.floor(nextW));
    const height = Math.max(1, Math.floor(nextH));
    if (width === engine.W && height === engine.H) {
      syncWorldSizeInputs();
      return;
    }
    const { tau } = engine;
    const adjust = engine.adjust;
    const lambda = engine.lambda;
    const alpha = engine.alpha;
    engine = new Engine({ W: width, H: height, tau, adjust, lambda, alpha });
    currentState.setup(engine);
    engine.edgeLayer.setOut(engine.cellLayer.emit());
    syncWorldSizeInputs();
    resetStepCounters();
    if (p5Instance) {
      p5Instance.resizeCanvas(getCanvasWidth(), getCanvasHeight());
    }
  };

  const tauControl = createNumberControl('Tau', engine.tau, {
    min: 0,
    step: '1',
    onChange: (value) => {
      engine.setTau(value);
    },
  });

  const adjustControl = createNumberControl('Adjust', engine.adjust, {
    min: 0,
    step: '1',
    onChange: (value) => {
      engine.setAdjust(value);
    },
  });

  parameterGroup.appendChild(tauControl.wrapper);
  parameterGroup.appendChild(adjustControl.wrapper);
  controlPanel.appendChild(parameterGroup);

  const sizeGroup = document.createElement('div');
  sizeGroup.className = 'control-group';
  const sizeLabel = document.createElement('label');
  sizeLabel.textContent = 'World Size';
  sizeGroup.appendChild(sizeLabel);

  widthControl = createNumberControl('Width', engine.W, {
    min: 8,
    step: '1',
    normalize: (value) => Math.round(value),
    onChange: (value) => {
      rebuildEngine(value, engine.H);
    },
  });

  heightControl = createNumberControl('Height', engine.H, {
    min: 8,
    step: '1',
    normalize: (value) => Math.round(value),
    onChange: (value) => {
      rebuildEngine(engine.W, value);
    },
  });

  sizeGroup.appendChild(widthControl.wrapper);
  sizeGroup.appendChild(heightControl.wrapper);
  controlPanel.appendChild(sizeGroup);

  const stateGroup = document.createElement('div');
  stateGroup.className = 'control-group';
  const stateLabel = document.createElement('label');
  stateLabel.htmlFor = 'initial-state';
  stateLabel.textContent = 'Initial State';
  stateGroup.appendChild(stateLabel);

  const stateSelect = document.createElement('select');
  stateSelect.id = 'initial-state';
  INITIAL_STATES.forEach((state) => {
    const option = document.createElement('option');
    option.value = state.id;
    option.textContent = state.label;
    stateSelect.appendChild(option);
  });
  stateGroup.appendChild(stateSelect);

  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.textContent = 'Reset';
  stateGroup.appendChild(resetButton);
  controlPanel.appendChild(stateGroup);

  const statusGroup = document.createElement('div');
  statusGroup.className = 'control-group';
  const stepLabel = document.createElement('label');
  stepLabel.textContent = 'Step Count';
  statusGroup.appendChild(stepLabel);
  stepDisplay = document.createElement('span');
  stepDisplay.className = 'step-display';
  statusGroup.appendChild(stepDisplay);
  controlPanel.appendChild(statusGroup);

  const updateStepDisplay = (): void => {
    if (stepDisplay) {
      stepDisplay.textContent = `Step Count: ${stepCount.toLocaleString('en-US')}`;
    }
  };

  const updateActiveButtons = (): void => {
    if (stepsPerFrame === 0) {
      stopButton.classList.add('active');
    } else {
      stopButton.classList.remove('active');
    }
    runButtons.forEach((button, speed) => {
      if (stepsPerFrame === speed) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });
  };

  const applyInitialState = (id: string): void => {
    const next = stateMap.get(id);
    if (!next) {
      return;
    }
    currentState = next;
    next.setup(engine);
    engine.edgeLayer.setOut(engine.cellLayer.emit());
    resetStepCounters();
    stateSelect.value = id;
  };

  stopButton.addEventListener('click', () => {
    stepsPerFrame = 0;
    updateActiveButtons();
  });

  stepButton.addEventListener('click', () => {
    pendingSteps += 1;
  });

  runButtons.forEach((button, speed) => {
    button.addEventListener('click', () => {
      stepsPerFrame = speed;
      updateActiveButtons();
    });
  });

  stateSelect.addEventListener('change', () => {
    applyInitialState(stateSelect.value);
  });

  resetButton.addEventListener('click', () => {
    applyInitialState(currentState.id);
  });

  updateActiveButtons();
  applyInitialState(currentState.id);

  const sketch = new p5((p) => {
    p.setup = () => {
      const canvas = p.createCanvas(getCanvasWidth(), getCanvasHeight());
      canvas.parent(canvasWrapper);
      p.frameRate(30);
      p.noStroke();
    };

    p.draw = () => {
      const stepsToRun = stepsPerFrame + pendingSteps;
      if (stepsToRun > 0) {
        for (let i = 0; i < stepsToRun; i += 1) {
          engine.step();
          stepCount += 1;
        }
        pendingSteps = 0;
        updateStepDisplay();
      }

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
        applyInitialState('random');
      }
    };
  }, canvasWrapper);

  p5Instance = sketch;
  return sketch;
}
