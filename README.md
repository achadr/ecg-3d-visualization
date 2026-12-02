# ECG & 3D Electrophysiology Visualization

A live 3D map of the heart's electrical activity, next to a real-time 500 Hz ECG monitor, in the browser.

**[Live demo](https://ecg-3d-visualization.vercel.app/)** · React 19 · TypeScript · Three.js · React Three Fiber · uPlot · Vitest

![The 3D heart with its live points, under the ECG monitor](src/docs/screenshots/hero.png)

## The problem

In cardiac electrophysiology, doctors measure the voltage of the heart wall point by point: low voltage means scar tissue, often where arrhythmias start. A useful view has to show those points live, let you pick one out of a moving cloud, and keep the heart's signal in sight.

It started as a front-end technical test for a med-tech company. The brief: a simple 3D mesh (a sphere or a stylized heart), points that move every second, and a click on a point to show its coordinates. I went further: a heart drawn from Bézier curves, points coloured by tissue type, freeze-on-hover so a moving point is easy to catch, pinning to compare several points, and a real-time 500 Hz ECG monitor. Then I kept developing it as my own project.

## Key decisions

| Decision | Instead of | Why |
|---|---|---|
| **React Three Fiber for the scene, plain Three.js for the heart's shape** (Bézier curves, extruded once) | All plain Three.js, or all declarative R3F | R3F handles memory and shares one render loop; the complex geometry reads better as sequential Three.js, computed a single time with `useMemo`. |
| **Freeze on hover**: the point under the mouse leaves the stream and stops | A pause button that stops the whole stream | You can click a moving point without losing the live view. Points can then be selected and pinned to compare them. |
| **uPlot for the ECG** | Recharts, D3.js | 500 new samples per second: uPlot draws on a canvas and updates in place, where SVG charts re-render everything. |

## The hard part: one draw call for the whole cloud

Each live point started as its own mesh: 100 meshes, 100 draw calls, all recreated every second when a new batch arrived. The live cloud now uses a single `InstancedMesh`: one geometry, one material, **one draw call**. When a batch arrives, only the instance positions and colours are rewritten, so nothing is unmounted and there is no garbage to collect every second. The hovered or selected point is drawn on its own, frozen, on top.

The ECG chart got the same treatment: it is updated in place instead of being rebuilt on every batch.

## Result

- **60 fps** for the 3D view and the ECG together
- **500 Hz** ECG: batches of 50 samples every 100 ms, kept in a 2-second ring buffer (no memory growth)
- **Works on a phone**: below 768 px the ECG becomes a full-width strip, point details open in a bottom sheet, and pinned points become chips. On touch screens a tap selects (and freezes) the nearest point within 22 px of the finger, since there is no hover and a point is only about 6 px wide.
- **156 unit tests** (Vitest) on the business logic: point generation, tissue classification, voltage-to-colour, streaming, point selection, phone layout and touch
- **3 tissue types** by voltage: scar (< 0.5 mV), border zone (0.5–1.5 mV), healthy (≥ 1.5 mV), explained by an on-screen legend
- **First-visit hint** on how to use the points (hover, click, pin; "tap" on touch), dismissed with ✕ or by a first selection and remembered in `localStorage`

## What I'd do next

- Load a real mapping export instead of simulated data.
- Click a point to see its own local signal, not only the global ECG.

## Run it

```bash
git clone https://github.com/achadr/ecg-3d-visualization
cd ecg-3d-visualization
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest
```

In the app: click **Start** on the ECG monitor, then hover, click and pin points on the heart. On a phone: tap a point, then **Pin** or **Deselect** it from the bottom sheet.

## More details

Architecture, technical choices, point states, ECG streaming, refactoring and tests:

**[Full technical notes in English](docs/TECHNICAL.md)** · **[Notes techniques complètes en français](docs/TECHNICAL.fr.md)**
