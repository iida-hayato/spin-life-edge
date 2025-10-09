# Spin Life Edge (Minimal)
https://iida-hayato.github.io/spin-life-edge/



https://github.com/user-attachments/assets/1a758d26-ad29-4cdb-9fd0-44c666353048


## Overview

Spin Life Edge is an extended cellular automaton model inspired by physical spin systems and edge flows. It generalizes the classical cellular automaton by introducing:

- **Spin states** for each cell (0: inactive, +1: positive spin, -1: negative spin)
- **Edge flows** between cells, representing local interactions and transport phenomena
- **Flexible interaction rules** that can mimic physical effects such as diffusion, current, or spin exchange

## Physical Motivation

This model is motivated by phenomena in statistical physics, such as the Ising model, but extends it by explicitly modeling edge flows (currents) and their feedback to cell states. The system can be interpreted as a minimal model for studying:

- Spin transport and local conservation laws
- Emergent patterns from local interactions
- Nonequilibrium steady states

### ClockCell(cell state=1)
<img width="138" height="153" alt="スクリーンショット 2025-10-08 22 48 50" src="https://github.com/user-attachments/assets/580b7618-386b-4482-83d2-0d4ee8f306a4" />


### ReverseClockCell(cell state=-1)
<img width="139" height="127" alt="スクリーンショット 2025-10-08 22 48 53" src="https://github.com/user-attachments/assets/0e786511-3fb4-413f-9688-f14ca896d43c" />


### Key Parameters

- `tau`: Threshold for state transitions (analogous to temperature or field)
- `adjust`: Buffer parameter for excessive rotation. If the net force exceeds `adjust + tau` or is less than `-adjust - tau`, the cell becomes inactive (stopped state). This prevents runaway rotation and mimics damping/friction.
- `alpha`: Range of edge influence (0: local, 1: includes neighbors)



## State Transition Rule

The state of each cell is updated based on the net force from neighboring edge flows. The `adjust` parameter acts as a buffer zone:

- If the net force `m` is greater than or equal to `adjust + tau`, or less than or equal to `-adjust - tau`, the cell becomes inactive (state 0), representing a stopped state due to excessive rotation.
- For intermediate values, the cell may become +1, -1, or remain 0, depending on the thresholds.

This rule mimics a physical system where excessive rotation is suppressed, introducing a form of damping or friction.

```
if m >= adjust + tau then 0 (stop)
if adjust + tau > m >= tau then 1 (Clock)
if tau > m > -tau then 0 (stop)
if -tau >= m > -adjust-tau then -1 (ReverseClock)
if adjust + tau >= m then 0 (stop)
```

### Update Cycle

1. Each cell emits edge contributions according to its spin state.
2. EdgeLayer aggregates these, possibly spreading influence to neighbors.
  - effect image <img width="139" height="127" src="[https://github.com/user-attachments/assets/0e786511-3fb4-413f-9688-f14ca896d43c](https://github.com/user-attachments/assets/41d0f388-930b-4939-95f3-c5873f45b4e6)" />
3. CellLayer updates cell states based on the net edge flows and threshold `tau`.

## Implementation Details

- **CellLayer**: Manages the spin state of each cell and emits edge contributions based on the current configuration.
- **EdgeLayer**: Aggregates edge flows, applies local interactions (including extended neighborhood effects), and feeds back to the cell layer.
- **Engine**: Orchestrates the update cycle, randomization, and parameter management.


## Observations
- We observed a number of glider-like structures that appear to achieve self-regeneration — they preserve their core pattern while moving or reproducing.
- Through parameter scanning over tau ∈ [0, 5] and adjust ∈ [0, 5], such self-replicating behavior consistently emerged only at (tau=3, adjust=2).
- When adjust is set to a very high value (i.e., when overpopulation death is effectively disabled), the system quickly becomes chaotic.
  - This suggests that an upper limit mechanism is essential for the emergence of self-organized structures.

- Please try adjusting the parameters on the web demo
  https://iida-hayato.github.io/spin-life-edge/


## Toward Generalize
- This model was inspired by spin and flow phenomena in physics. Conceptually, it generalizes the interaction structure by introducing explicit edge adjacency and multi-level feedback:
  - Cell → Edge:
    - Each cell affects its adjacent edges.
    - In this prototype, two kinds of effects are defined depending on the cell’s spin type.
  - Edge ↔ Edge (Edge adjacency):
    - Edges also interact with their neighboring edges.
    - In this version, each edge propagates influence to its x- and y-axis edges.
  - Edge → Cell (Feedback):
    - Aggregated edge flows feed back into the cell layer, causing state transitions according to the threshold `tau`. 
  