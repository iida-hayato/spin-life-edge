import { describe, it, expect } from 'vitest';
import { CellLayer } from '../cellLayer';

describe('CellLayer', () => {
  it('should initialize with correct dimensions', () => {
    const layer = new CellLayer(5, 4, 1);
    expect(layer.W).toBe(5);
    expect(layer.H).toBe(4);
    expect(layer.tau).toBe(1);
  });
});

