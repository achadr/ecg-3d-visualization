# ECG & 3D Electrophysiology Visualization: technical notes

[← Back to the README](../README.md) · [Version française](TECHNICAL.fr.md)

A React prototype for medical visualization: a 3D cloud of electrophysiology points (Three.js, React Three Fiber), fed by a simulated real-time data stream, with point hover, selection and pinning, and a real-time 500 Hz ECG monitor (uPlot).

## Technologies

### Main stack
- React 19
- TypeScript 5.7.3
- Three.js 0.181.0
- React Three Fiber 9.4.0
- Vite 5.4.10

### Tests
- Vitest 4.0.7
- React Testing Library 16.3.0
- Happy-DOM 20.0.10
- 156 unit tests

## Architecture

```
src/
├── components/         React / Three.js components
├── hooks/              Custom hooks (useDataStream, usePointSelection, useECGStreamingSimulator,
│                       useMediaQuery, useElementWidth)
├── utils/              Data generators, camera fit
├── constants/          Configuration constants
├── types/              TypeScript definitions
└── __tests__/          Test suite
```

### Main components

**Scene3D**
Sets up the 3D scene: camera, lighting and orbit controls.

**HeartMesh**
The 3D heart model.

**DataPointCloud**
Manages the rendering of the electrophysiology points. Uses the `useDataStream` hook to generate the data. Shows 100 points at once, which move every second.

**LivePointsInstanced**
Draws every live point of the stream with a single `InstancedMesh` (see [Performance](#performance)).

**DataPoint**
A single 3D measurement point, coloured by its voltage. Used for the hovered, selected and pinned points.

**PointDataDisplay**
Reusable component that shows a point's data (type, voltage, coordinates). Removes the duplicated code between `CoordinatesDisplay` and `PinnedPointsDisplay`.

**CoordinatesDisplay / PinnedPointsDisplay**
The UI panels that show and manage the selected and pinned points.

## Features

### Visualization
- Interactive 3D heart model with camera controls
- Real-time stream of electrophysiology points
- Colour by voltage (scar / border zone / healthy tissue)

### Interactions
- Mouse hover detection, with the point frozen automatically
- Point selection, with its coordinates displayed
- Pinning, to compare several points
- A unique colour indicator per pinned point (10 distinct colours)

### Tissue classification
- **Scar**: voltage < 0.5 mV, red
- **Border** (border zone): voltage 0.5–1.5 mV, orange
- **Healthy**: voltage ≥ 1.5 mV, purple

## Installation

### Requirements
- Node.js 18+
- npm

### Steps

```bash
git clone https://github.com/achadr/ecg-3d-visualization
cd ecg-3d-visualization
npm install
npm run dev
```

The app runs on http://localhost:5173

## Scripts

```bash
npm run dev          # development mode with HMR
npm run build        # production build (into /dist)
npm test             # run the tests
```

## Architecture diagrams

### Real-time data flow

![Data flow](../src/docs/screenshots/flux_de_données.png)

### Component architecture

![Component architecture: utilities and hooks](../src/docs/screenshots/flux_composants_utils_hooks.png)
![Component architecture: 3D scene](../src/docs/screenshots/flux_composants_rest.png)

## Technical decisions

I chose a modern stack: React + Three.js through React Three Fiber. It is the standard combination for 3D web apps, because it brings real-time performance and reliability together.

### React 19
A recent stable version, with features that suit 3D rendering well.

I chose React because its ecosystem is mature. Hooks keep the business logic apart from the rendering, which makes unit testing easier. And the React Three Fiber ecosystem gives the best Three.js integration, which matters for real-time performance.

It is also the front-end framework I'm most at ease with.

### Three.js + React Three Fiber

#### Three.js
Three.js is mature, battle-tested, and has every primitive needed: mesh management and, above all, real-time performance.

#### React Three Fiber
React Three Fiber is a declarative bridge between React and Three.js, with automatic memory management and a shared render loop.

It fits naturally into the React ecosystem of TSX components: 3D scenes are built with the same logic as React UIs.

React Three Fiber turns Three.js into declarative React components. Instead of manipulating the scene imperatively, you declare what you want and R3F does the rest. The big win is automatic memory management. And R3F runs a single render loop for the whole app, which helps performance.

#### A hybrid approach: three options

**1. Plain Three.js (imperative)**
Direct manipulation of the 3D objects.
- Pros: full control
- Cons: manual memory management

**2. React Three Fiber (declarative)**
- Pros: automatic memory management, automatic sync with React when props change or the component unmounts, integration with the React ecosystem (hooks)
- Cons: awkward for complex geometry

**3. Hybrid (HeartMesh.tsx)**
Three.js for the complex geometry + React Three Fiber for the rendering.

#### Example: HeartMesh.tsx

**Part 1: Three.js (geometry)**
```typescript
const heartShape = useMemo(() => {
  const shape = new THREE.Shape()
  shape.moveTo(x + HEART_BEZIER_START[0], y + HEART_BEZIER_START[1])
  shape.bezierCurveTo(...) // x6
  return new THREE.ExtrudeGeometry(shape, extrudeSettings)
}, []) // computed once
```
Why? Too complex for JSX, and computed once with `useMemo`.

**Part 2: React Three Fiber (rendering)**
```typescript
return (
  <mesh position={HEART_MESH_POSITION} rotation={[0, 0, HEART_MESH_ROTATION_Z]}>
    <primitive object={heartShape} attach="geometry" />
    <meshStandardMaterial color={HEART_MESH_COLOR} wireframe={true} />
  </mesh>
)
```
Why? Simple, declarative, with automatic memory management.

**What the hybrid approach brings:**
- Performance: the geometry is computed once (`useMemo`)
- Readability: sequential Three.js code + declarative JSX
- Maintenance: centralized constants

### TypeScript

**Decision:** migrate from JavaScript to TypeScript before building the UI interactions.

**Goals:**
- Anticipate typing issues with Three.js events (`ThreeEvent`, `PointerEvent`)
- Make the multi-level state (hovered / selected / pinned) safe
- Autocompletion and safe refactoring

**Benefit:** type errors are caught at compile time instead of at runtime.

### Vite
A modern build tool with instant HMR: changing the code updates only the changed module, right away.

In development, instant Hot Module Replacement lets me tune positions, colours and animations with on-screen feedback within milliseconds, with no full rebuild on every change.

### Vitest + Happy-DOM
A Vite-native test framework with a light, fast DOM environment. It plugs into Vite with minimal configuration, and its API is the same as Jest's.

## Refactoring

### Phase 1: extract the constants
Moved 100+ hard-coded values into centralized constants files:
- `constants/visualization.ts`: 3D, animation and UI settings
- `constants/electrophysiologyConfig.ts`: medical and scientific parameters

### Phase 2: organize the code
- Extracted the `PointDataDisplay` component to remove duplication, since it is used by two parent components
- Created the `classifyTissueType` function to keep that logic apart
- Added 16 tests to cover the new code

### Phase 3: separate the responsibilities
- Extracted the `useDataStream` hook to keep data generation apart from rendering
- `DataPointCloud` is now only responsible for the 3D rendering
- A reusable hook with configurable parameters (`interval`, `batchSize`)
- Batch generation: N points are generated and replaced at each interval

### Results
- No more duplicated code
- A clear split between data and rendering
- Better testability and reuse

## Performance

- Component memoization (`React.memo`)
- Memoized computations (`useMemo`)
- Geometry shared between instances
- 60 fps animation through `useFrame`
- **One draw call for the live cloud:** every live point is drawn by a single `InstancedMesh` (one geometry, one material). When a new batch arrives, only the instance positions and colours are rewritten: nothing is unmounted or recreated, so there is no garbage to collect every second. The hovered or selected point is drawn separately, frozen, as a `DataPoint`.
- The ECG chart is updated in place instead of being rebuilt on every batch.

## Problems solved

### jsdom and ES modules
Moved to happy-dom, which supports ES modules natively.

### Point positioning
Iterative tuning of the generator so the points line up with the 3D heart model.

### Selecting moving points
Built the freeze-on-hover system to make selection easy.

## State structure (React state)

### Three levels of points

**Hovered**
A point frozen while the mouse is on it (`onHover` state).

1. The mouse enters the point
2. The point turns green and glows
3. The point is taken out of the live stream
4. The point is frozen (it stops moving)
5. It is easy to click
6. The mouse leaves → the point goes back into the stream

**Selected**
The selected point stays until another point is selected or it is deselected manually.

**Pinned**
Pinned points stay, with a unique visual indicator and their own UI panels.

| State | Behaviour | Look |
|------|-------------|--------|
| **Live** (default) | Moves every second | Colour from its voltage |
| **Hovered** | FROZEN while hovered | Green and glowing |
| **Selected** | FROZEN after a click | A bit larger and opaque |
| **Pinned** | FROZEN, with a 3D ring | A coloured 3D ring |

## Visual indicators

A palette of 10 distinct colours tells the pinned points apart:
- 3D rings around the points
- Matching borders on the UI panels
- Cycles automatically beyond 10 points

## Build

```bash
npm run build
```

Builds into `/dist`.

## Phone and touch

Two media queries drive it (`src/constants/layout.ts`, `src/hooks/useMediaQuery.ts`):

- **Phone layout** below 768 px (`(max-width: 767px)`):
  - The ECG monitor becomes a full-width strip at the top. Start / Pause / Reset, theme and minimize sit in its header row (34 px buttons), and a thin bar shows the buffer. The chart's width follows the strip (`useElementWidth`: a callback ref and a `ResizeObserver`, so it also measures when the strip appears after a desktop → phone switch) and its height is 120 px. In the strip the chart drops its legend and axis titles (`buildOptions(..., compact)`) so the 120 px go to the trace.
  - The selected point opens in a bottom sheet (`CoordinatesDisplay variant="sheet"`) with Pin / Deselect buttons 44 px high.
  - Pinned points become a row of chips (`PinnedPointsDisplay variant="chips"`). Tapping a chip opens its details above the row; ✕ unpins it.
- **Touch** (`(hover: none) and (pointer: coarse)`): there is no hover, and a tap fires pointer-over without a reliable pointer-out. `usePointSelection({ hoverEnabled: false })` ignores hover, so a tap selects the point, which freezes it like on desktop.
- **Tap tolerance**: a live point is about 6 px wide on a phone and moves every second. `TapToSelect` (rendered only on touch screens) listens to taps on the canvas: a press that moves less than 10 px and lasts less than 500 ms is a tap (a longer move still rotates the heart), and it selects the live point whose screen position is nearest to the finger, within 22 px (half a 44 px touch target). The logic is in `utils/tapSelection.ts` (`isTap`, `findNearestToTap`, `ndcToScreen`).
- **Camera fit**: the field of view is vertical, so a portrait screen shows less width. `getCameraDistance(aspect)` moves the camera back just enough to keep 2.4 scene units of half-width visible (about 11.2 instead of 8 on a 375 × 812 screen). On landscape screens it stays at 8. `CameraFit` applies it again whenever the aspect ratio changes (resize, rotation, DevTools device mode), keeping the rotation.

The desktop layout is unchanged.

## Legend and first-visit hint

- **Tissue legend** (`TissueLegend`): the 3 tissue types with their colour and voltage range. `getTissueLegend()` builds it from the same constants as `getColorFromVoltage` (`COLOR_*`, `VOLTAGE_THRESHOLD_*`), so the legend cannot disagree with the points. Desktop: a panel at the bottom left (the pinned panels stack from the top left). Phone: one line right under the ECG strip, passed to `ECGDisplay` as `below` so it follows the strip when it is minimized.
- **First-visit hint** (`FirstVisitHint`, `useFirstVisitHint`): "Hover a point to freeze it · click to select · pin to compare" with a mouse, "Tap a point to select it · pin to compare" on touch. Desktop: bottom centre. Phone: at the bottom, above the chips and the sheet. It is dismissed by its ✕ or by the first point selection, and the choice is saved in `localStorage` (`ecg3d.hintDismissed`), so it stays hidden after a reload. If storage is blocked, it hides for the current visit only.

## Tests

156 tests covering:
- Point selection, including touch (32 tests)
- Data generation (24 tests)
- Streaming hook (11 tests)
- `DataPoint` component (10 tests, non-regression)
- `PointDataDisplay` component (9 tests)
- `PinnedPointsDisplay`: desktop panels and phone chips (6 tests)
- `ECGDisplay`: desktop and phone layouts, controls, chart sized after a desktop → phone switch (6 tests)
- `useMediaQuery`: breakpoint and touch queries (5 tests)
- `CoordinatesDisplay`: panel and bottom sheet (4 tests)
- Camera fit (4 tests)
- `useElementWidth`, including an element that appears later (4 tests)
- ECG chart, including the compact phone options (6 tests)
- `App`: phone vs desktop layout, tap, pin and deselect through the whole app, tap-to-select on touch only, legend and hint on both layouts, hint dismissed by ✕ or a first selection and still hidden after a reload (10 tests)
- `useFirstVisitHint`: first visit, dismiss, reload, no storage, storage that throws (7 tests)
- Tissue legend and hint components: tissues with thresholds and colours from the same constants as the points, mouse vs touch text, ✕ (7 tests)
- Tap selection: tap vs drag, nearest point within the radius, screen projection (11 tests)

### Coverage report

Measured on the first version (53 tests): 85.58 % of statements overall.

| Module | Statements | Branches | Functions | Lines |
|--------|-----------|----------|-----------|-------|
| utils/dataGenerator.ts | 100% | 100% | 100% | 100% |
| hooks/useDataStream.ts | 100% | 87.5% | 100% | 100% |
| components/PointDataDisplay.tsx | 100% | 100% | 100% | 100% |
| constants/ | 100% | 100% | 100% | 100% |
| components/DataPoint.tsx | 0% | 0% | 0% | 0% |

`DataPoint.tsx` was not covered because it is a WebGL 3D rendering component. The business logic it uses (`getColorFromVoltage`, `classifyTissueType`) is covered at 100 % in `dataGenerator.ts`.

All the business logic is tested:
- Electrophysiology point generation
- Tissue type classification
- Voltage-to-colour mapping
- Stream controls

## TypeScript configuration

- Strict null / undefined checks
- Typed props for every component
- Interfaces for the data structures

## Real-time ECG visualization

![ECG signal display](../src/docs/screenshots/ECG_signal_screen.png)

### Context

Showing ECG signals in real time raises a precise question: how to handle large time series efficiently, knowing that classic libraries like Recharts and D3.js are not built for this use case.

This implementation answers it with uPlot, a library specialized in high-performance time-series monitoring.

### Stack

- uPlot: high-performance charts
- React

### Component structure

```
src/
├── components/ECGVisualization/
│   ├── ECGDisplay.tsx              main container and layout
│   ├── ECGStreamControls.tsx       controls and status indicators
│   ├── ECGStreamingChart.tsx       uPlot wrapper, with optimizations
│   └── ECGStreamingChart.css       legend styles
├── hooks/
│   └── useECGStreamingSimulator.ts streaming hook
├── utils/
│   └── ecgGenerator.ts             synthetic signal generator
├── constants/
│   └── ecgStreamingConfig.ts       centralized configuration
└── types/
    └── ecg.ts                      TypeScript definitions
```

### Why uPlot

uPlot is optimized for rendering large time series. Unlike Recharts or D3.js:

- Very fast canvas rendering
- Built for real-time streaming data
- Minimal memory footprint
- Efficient incremental updates
- Handles thousands of points natively

### Performance

- Smooth rendering
- 500 Hz (500 points per second), configurable
- A 1,000-point buffer in memory, sized from the maximum buffer duration and the sampling rate
- An update every 100 ms

### Data flow

![ECG data flow](../src/docs/screenshots/ECG_data_flow.png)

#### Data generation

The ECG generator is based on a script I found online. It produces realistic synthetic signals:

- Physiological P-QRS-T waves
- Configurable heart rate (60 BPM by default)
- Configurable sampling rate (500 Hz by default)

```typescript
const ecgDataset = generateECGData(
  300,  // 5 minutes of data
  500,  // 500 Hz
  60    // 60 BPM
);
```

#### Data storage

**Generated once, at start-up**

The data is generated a single time and kept in memory with `useMemo`:

- 150,000 points, for a 5-minute session at 500 Hz
- About 2.4 MB in memory
- Kept for the whole session
- Regenerated only when the page is reloaded

**Lifecycle**

```
Start-up
      ↓
useMemo generates the dataset
      ↓
Kept in memory
      ↓
The streaming simulation reads from memory
      ↓
A ring buffer keeps a 2 s window
      ↓
Real-time display
```

#### Streaming simulation

The `useECGStreamingSimulator` hook simulates data arriving in real time:

**Ring buffer**

- Fixed size (configurable): 1,000 points (2 seconds at 500 Hz)
- The oldest points are dropped automatically
- No uncontrolled memory growth

**Batch delivery**

- Interval: 100 ms
- Size: 50 points per batch
- Result: 500 points per second (500 Hz)
- Progress: 0–100 % of the dataset (the 5-minute session generated by `ecgGenerator.ts`)

```typescript
const {
  buffer,           // last 1,000 points
  isStreaming,      // current state
  progress,         // 0-100%
  startStreaming,   // start
  stopStreaming,    // pause
  resetStream       // start over
} = useECGStreamingSimulator(ecgDataset, config);
```

### Current configuration

```typescript
const SAMPLING_RATE = 500;              // Hz
const BATCH_INTERVAL = 100;             // ms
const BUFFER_MAX_DURATION = 2;          // seconds

// Computed
BATCH_SIZE: 50 points                   // (500 * 100) / 1000
BUFFER_MAX_SIZE: 1000 points            // 2 s * 500 Hz
```

### Checking the ECG

Once the app is running:
1. The ECG monitor appears at the top centre of the screen
2. Click **Start** to start the stream
3. Use the controls to pause or reset
4. Switch between dark and light themes with the sun / moon button
