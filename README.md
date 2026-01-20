# Wirework Widgets (PoC)

This repo is a from-scratch UI framework proof-of-concept inspired by **Flutter’s widget tree**:

- You write `build()` methods that return a **Widget tree**
- The runtime mounts an **Element tree** (persistent, holds state)
- On `setState()`, the subtree **rebuilds** and the runtime **reconciles** widgets → elements → DOM

No JSX, no template compiler, and minimal dependencies (just bundlers + SCSS tooling).

## Run

```bash
npm install

# Parcel dev server (default port 1234)
npm run dev

# Production build (outputs to dist/)
npm run build
```

In dev, Parcel hot-reloads changes. `src/index.js` accepts HMR updates and remounts the app (state resets on remount).

## The framework: from scratch

The framework lives in `src/framework/tree/`.

### Mental model (Flutter-ish)

- **Widgets are ephemeral descriptions**: cheap objects returned from `build()`
- **Elements are persistent instances**: they’re mounted into the DOM and can hold state
- **Rebuild means “create new Widgets”**, then reuse/update existing Elements when possible

### Files

- Scheduler (batched rebuilds): `src/framework/tree/scheduler.js`
- Core widget + element runtime: `src/framework/tree/core.js`
- Root mounting helper: `src/framework/tree/app.js`
- Basic layouts: `src/framework/tree/layout.js`
- Pre-styled UI widgets: `src/framework/tree/ui.js`

### What to implement first (checklist)

1. **Widget base class** + `createElement()`
2. **StatelessWidget** + `build(ctx)`
3. **StatefulWidget / State** + `setState()` (schedule rebuild)
4. **Element lifecycle**: `mount/update/unmount`
5. **Reconciliation** for multi-child nodes (keys + move DOM ranges)
6. **Dom/Text widgets** to bridge widgets → real DOM

### Predefined UI + styles

The UI widgets in `src/framework/tree/ui.js` render classnames like `ww-card`, `ww-btn`, `ww-input`, etc.

The actual “design system” is SCSS in `src/styles.scss` and is intentionally small:

- Buttons: `ww-btn`, `ww-btn--primary`, `ww-btn--ghost`
- Cards/layout: `ww-card`, `ww-grid`, `ww-row`, `ww-col`
- Inputs/lists: `ww-input`, `ww-list`, `ww-tile`

All built-in widgets accept `opts.class` and `opts.style` (and `opts.props` to forward extra DOM props) so you can extend/override styling without changing the framework.

## Bundling and performance

Parcel entry: `src/index.html`

Parcel:

- Compiles SCSS (`sass`)
- Supports code splitting (dynamic `import()`)
- Produces optimized production bundles via `npm run build`

## Sample app

The demo app is a normal widget-tree app in `src/app.js` and includes:

- Counter with `StatefulWidget` + `setState()`
- Keyed list (each tile uses `key`)
