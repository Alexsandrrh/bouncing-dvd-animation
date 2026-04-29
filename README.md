# Bouncing DVD Animation

Reusable React + TypeScript library for a smooth DVD screensaver-style animation.

Russian documentation: [docs/translations/README.ru-RU.md](docs/translations/README.ru-RU.md)

The component renders a logo that continuously moves inside its parent container, bounces from the edges, changes color on collisions, and can speed up smoothly when the pointer hovers over it. It uses `requestAnimationFrame` for frame-by-frame physics and does not require an animation library.

## Features

- Smooth DVD screensaver-style movement.
- Edge collision detection with velocity reflection.
- Color change after every collision for the default DVD logo.
- Optional custom image instead of the default DVD logo.
- Smooth hover acceleration that makes the logo escape from the pointer.
- Configurable base speed, hover multiplier, logo width, color palette, and container styling.
- React + TypeScript typings included.
- ESM and CommonJS builds.
- CSS exported separately as `style.css`.

## Installation

```bash
npm install @alexsandrrh/bouncing-dvd-animation
```

Peer dependencies:

```bash
npm install react react-dom
```

The package supports React 18 and React 19.

## Basic Usage

```tsx
import {
  BouncingDVDAnimation,
} from '@alexsandrrh/bouncing-dvd-animation';
import '@alexsandrrh/bouncing-dvd-animation/style.css';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <BouncingDVDAnimation />
    </div>
  );
}
```

The component fills the size of its parent container. If the parent does not have an explicit height, the animation area may collapse or become smaller than expected.

## Custom Image

```tsx
import {
  BouncingDVDAnimation,
} from '@alexsandrrh/bouncing-dvd-animation';
import '@alexsandrrh/bouncing-dvd-animation/style.css';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <BouncingDVDAnimation
        imageSrc="/logo.png"
        imageAlt="Company logo"
        logoWidth={180}
      />
    </div>
  );
}
```

When `imageSrc` is provided, the component renders your image. When `imageSrc` is omitted, it renders the default DVD logo from Wikimedia:

```text
https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/DVD_logo.svg/1280px-DVD_logo.svg.png
```

The default logo is rendered through a CSS mask, so it can still change color after collisions.

## Speed And Hover Acceleration

```tsx
<BouncingDVDAnimation
  speed={260}
  hoverSpeedMultiplier={2.2}
/>
```

- `speed` is the base speed in pixels per second.
- `hoverSpeedMultiplier` multiplies the base speed while the pointer is over the logo.
- `hoverSpeedMultiplier={1}` disables hover acceleration.

The hover acceleration is intentionally smoothed. The logo does not jump when the pointer enters or leaves it; instead, the animation interpolates toward the target speed and briefly keeps momentum while escaping from the pointer.

## Custom Colors

```tsx
<BouncingDVDAnimation
  colors={['#22d3ee', '#f97316', '#a3e635', '#f472b6']}
/>
```

The `colors` prop applies to the default DVD logo. A custom image is rendered as-is and is not recolored.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | - | Extra class name for the root container. |
| `colors` | `readonly string[]` | Built-in palette | Colors used by the default DVD logo after edge collisions. |
| `hoverSpeedMultiplier` | `number` | `1.8` | Multiplies the base speed while the pointer is over the logo. Use `1` to disable hover acceleration. |
| `imageAlt` | `string` | `Custom screensaver image` | Alt text for a custom image. |
| `imageSrc` | `string` | - | Custom image URL. When omitted, the default Wikimedia DVD logo is rendered. |
| `label` | `string` | `DVD` | Accessible label for the default DVD logo. |
| `logoWidth` | `number` | `176` | Logo width in pixels. |
| `speed` | `number` | `220` | Base movement speed in pixels per second. |
| `style` | `CSSProperties` | - | Inline styles for the root container. |

## Exports

```tsx
import {
  BouncingDVDAnimation,
  DEFAULT_DVD_LOGO_URL,
  DEFAULT_HOVER_SPEED_MULTIPLIER,
  DEFAULT_LABEL,
  DEFAULT_LOGO_COLORS,
  DEFAULT_LOGO_WIDTH,
  DEFAULT_SPEED,
} from '@alexsandrrh/bouncing-dvd-animation';
import type {
  BouncingDVDAnimationProps,
} from '@alexsandrrh/bouncing-dvd-animation';
```

CSS:

```tsx
import '@alexsandrrh/bouncing-dvd-animation/style.css';
```

## Example App

The repository contains a separate demo app in [example](example).

```bash
npm run dev
npm run build:demo
npm run preview
```

## Development

```bash
npm install
npm test
npm run build
```

Scripts:

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite demo app from `example/`. |
| `npm test` | Runs Vitest unit tests. |
| `npm run build` | Builds the library into `dist`. |
| `npm run build:demo` | Builds the `example/` demo app into `dist-demo`. |
| `npm run preview` | Serves the built demo app with Vite preview. |

## Package Output

The library build produces:

```text
dist/index.js
dist/index.cjs
dist/index.css
dist/types/index.d.ts
```

`react` and `react-dom` are peer dependencies and are not bundled into the package.
