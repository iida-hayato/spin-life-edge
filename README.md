# Spin Life Edge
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


### ReverceClockCell(cell state=-1)
<img width="139" height="127" alt="スクリーンショット 2025-10-08 22 48 53" src="https://github.com/user-attachments/assets/0e786511-3fb4-413f-9688-f14ca896d43c" />





### Key Parameters

- `tau`: Threshold for state transitions (analogous to temperature or field)
- `lambda`: Interaction strength (not always used)
- `alpha`: Range of edge influence (0: local, 1: includes neighbors)

### Update Cycle

1. Each cell emits edge contributions according to its spin state.
2. EdgeLayer aggregates these, possibly spreading influence to neighbors (controlled by `alpha`).
3. CellLayer updates cell states based on the net edge flows and threshold `tau`.

## Example Applications

- Modeling spin transport and domain formation
- Studying pattern formation in active matter
- Exploring nonequilibrium phase transitions

## References

- [Ising Model - Wikipedia](https://en.wikipedia.org/wiki/Ising_model)
- [Cellular Automata - Wolfram MathWorld](https://mathworld.wolfram.com/CellularAutomaton.html)

