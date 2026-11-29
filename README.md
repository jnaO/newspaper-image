<div align="center">
<h1>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/masthead-dark.svg">
  <img alt="newspaper-image" src=".github/assets/masthead-light.svg" width="278">
</picture>
</h1>

<p>A photo that prints in like a newspaper picture, from halftone dots.</p>
</div>

`<NewspaperImage>` shows a photo through a halftone screen and prints it in: a sweep of dots in one ink or four (CMYK), on paper with grain and wear, ending on the clean photo. You can also print from one photo to another. The print is drawn with WebGL2 on a canvas over a normal `<img>`, so the alt text, server render and every image attribute stay yours.

Try the settings and copy them from the tool: https://newspaper-image.jnao.se

## Features

- **A normal `<img>` underneath:** `alt`, `srcSet`, `loading`, `ref` and the rest work as they do on any image.
- **Settings from a tool:** tune the look in the browser, then paste the result into your code.
- **Print from one photo to another:** `fromSrc` and `reveal` run the print between two photos.
- **Print in on load:** start as blank paper that prints in.
- **One WebGL context:** every image on the page shares it.
- **Falls back to the plain photo:** without WebGL2 or JavaScript, readers see the photo.
- **A framework-free core:** `newspaper-image/core` prints onto any canvas, with no React.

## Install

```sh
npm install newspaper-image
```

The component needs React 19 or later. `newspaper-image/core` needs no React.

## Usage

The smallest use shows the default print, standing still:

```tsx
import { NewspaperImage } from 'newspaper-image'

export function Photo() {
  return (
    <NewspaperImage
      src="/photo.jpg"
      alt="A view from the top"
      width={1500}
      height={845}
    />
  )
}
```

### Settings from the tool

Open https://newspaper-image.jnao.se, adjust the print, and copy the export as JSON or TypeScript. Save it as `settings.json` or `settings.ts` next to your component, then pass it in:

```tsx
import { NewspaperImage } from 'newspaper-image'
import settings from './settings.json'

export function Example() {
  return (
    <NewspaperImage
      src="/photo.jpg"
      alt=""
      settings={settings}
    />
  )
}
```

The JSON import needs no cast. The TypeScript export is typed as `PrintSettings`:

```tsx
import { settings } from './settings'
```

Any single setting is also a prop and overrides `settings`:

```tsx
export function Example() {
  return (
    <NewspaperImage
      src="/photo.jpg"
      alt=""
      settings={settings}
      cell={4}
      ink="#222"
    />
  )
}
```

### Print from one photo to another

`fromSrc` is the photo the print starts from. `reveal` runs from 0 (`fromSrc`) to 1 (`src`) and defaults to 1.

```tsx
export function Example() {
  return (
    <NewspaperImage
      src="/after.jpg"
      fromSrc="/before.jpg"
      alt=""
      reveal={progress}
    />
  )
}
```

### Fade to the clean photo

`fade` runs from 0 (printed) to 1 (the clean photo) and defaults to 0. Drive it from the page, for example from the scroll position:

```tsx
export function Example() {
  return (
    <NewspaperImage
      src="/photo.jpg"
      alt=""
      fade={fadeFromScroll}
    />
  )
}
```

### Print in on load

With `printIn`, the image starts as blank paper and prints in over `printInMs` (default 600). Pass `respectReducedMotion` to skip the print-in for readers whose device asks for reduced motion. Without it, the print-in plays for everyone.

```tsx
export function Example() {
  return (
    <NewspaperImage
      src="/photo.jpg"
      alt=""
      printIn
      respectReducedMotion
    />
  )
}
```

### Layout

`className` and `style` go on the root `<span>`, which is `position: relative` and `display: inline-block`. Every other image attribute, and `ref`, goes on the `<img>`. The `<img>` fills the span, so give the span a size with CSS or set `width` and `height` on the component.

### Server components

The `newspaper-image` entry is a client module and exports the component and types only. Import values such as `DEFAULT_SETTINGS` from `newspaper-image/core`, because a server component that imports a value from a client module gets a client reference instead of the value.

## Props

Takes every `<img>` attribute except `children`, plus every setting below as its own prop, and:

| Prop                   | Default      | Description                                                                               |
| ---------------------- | ------------ | ----------------------------------------------------------------------------------------- |
| `src`                  | required     | The photo the print ends on.                                                              |
| `alt`                  | required     | A description of the photo.                                                               |
| `fromSrc`              |              | The photo the print starts from. Defaults to `src`.                                       |
| `settings`             | defaults     | A settings object from the tool. Single-setting props override it.                        |
| `reveal`               | `1`          | 0 shows `fromSrc`, 1 shows `src`, and the values between print from one to the other.     |
| `fade`                 | `0`          | 0 is fully printed. 1 is the clean photo.                                                 |
| `fit`                  | `'cover'`    | `'cover'` crops the photo to fill the box. `'fill'` stretches it. Applies to both photos. |
| `position`             | `[0.5, 0.5]` | `[x, y]`, each 0 to 1. Picks which part of a cropped photo stays in view.                 |
| `printIn`              | `false`      | Starts as blank paper that prints in when the page loads.                                 |
| `printInMs`            | `600`        | How long the print-in takes, in milliseconds.                                             |
| `respectReducedMotion` | `false`      | With `printIn`, skips the print-in when the reader's device asks for reduced motion.      |
| `className`, `style`   |              | Go on the root `<span>`. Every other attribute goes on the `<img>`.                       |

## Settings

Every setting is a prop and a key of the `settings` object. The tool names and ranges each one.

| Key            | Default | What it does                                                                                                             |
| -------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `mode`         | 1       | 0 prints in one ink on paper, 1 in CMYK (four plates), 2 as light dots.                                                  |
| `ink`          | #161616 | Ink colour, as `#rrggbb`.                                                                                                |
| `paper`        | #efeadf | Paper colour, as `#rrggbb`.                                                                                              |
| `paperOpacity` | 1       | How solid the paper is, 0 to 1.                                                                                          |
| `cell`         | 3.1     | Size of one halftone dot cell, in CSS pixels.                                                                            |
| `angle`        | 45      | Screen angle, in degrees.                                                                                                |
| `lo`           | 0.02    | Black point: tones below it print solid.                                                                                 |
| `hi`           | 0.72    | White point: tones above it print blank.                                                                                 |
| `gamma`        | 1.12    | Gamma of the tone curve.                                                                                                 |
| `gain`         | 0.08    | Dot gain: how far ink spreads.                                                                                           |
| `soft`         | 1.2     | Tone blur, in mip levels.                                                                                                |
| `rough`        | 0.35    | Roughness of the dot edges.                                                                                              |
| `roughScale`   | 1.4     | Size of the edge roughness.                                                                                              |
| `grain`        | 0.1     | Paper grain.                                                                                                             |
| `mottle`       | 0.04    | Ink mottle: uneven ink.                                                                                                  |
| `specks`       | 0       | Dust specks.                                                                                                             |
| `misreg`       | 0.2     | Misregistration of the colour plates, in pixels.                                                                         |
| `settle`       | 0       | 1 merges the print into the clean photo at the end of the reveal.                                                        |
| `sweepMs`      | 370     | Length of the sweep, in milliseconds.                                                                                    |
| `printMs`      | 460     | Length of the print after the sweep, in milliseconds.                                                                    |
| `mergeMs`      | 440     | Length of the merge to the photo with `settle`, in milliseconds.                                                         |
| `fadeStyle`    | 0       | How `fade` goes to the photo: 0 dissolves through the screen, 1 crossfades, 2 refines (the screen gets finer), 3 is off. |

## Core API

`newspaper-image/core` prints onto a canvas you own. It imports no React.

```ts
import {
  createSharedPrinter,
  loadImage,
  resolveSettings,
  totalMs
} from 'newspaper-image/core'

const canvas = document.querySelector('canvas')!
const settings = resolveSettings({ cell: 4 })
const printer = createSharedPrinter(canvas, { settings })

if (printer) {
  const photo = await loadImage('/photo.jpg')
  printer.setTo(photo)
  printer.setFrom(photo)
  canvas.width = canvas.clientWidth * devicePixelRatio
  canvas.height = canvas.clientHeight * devicePixelRatio
  printer.draw(
    {
      W: canvas.clientWidth,
      H: canvas.clientHeight,
      origin: [0, 0],
      dpr: devicePixelRatio
    },
    { time: totalMs(settings), fade: 0 }
  )
}
```

| Export                                  | What it does                                                                                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createSharedPrinter(target, options?)` | Prints onto the 2D canvas `target` through one WebGL context shared by every image on the page. Returns `null` without WebGL2. You size the canvas backing store. |
| `createPrinter(canvas, options?)`       | Prints with a WebGL2 context of its own on `canvas`. Returns `null` without WebGL2.                                                                               |
| `resolveSettings(...parts)`             | The defaults overlaid with each settings object, in order. Skips `undefined`.                                                                                     |
| `DEFAULT_SETTINGS`                      | The default settings.                                                                                                                                             |
| `totalMs(settings)`                     | How long the reveal clock runs, in milliseconds.                                                                                                                  |
| `loadImage(src, crossOrigin?)`          | A promise of an image element once `src` has loaded. `crossOrigin` is set before `src`.                                                                           |
| `clamp01`, `revealTime`, `mirror`       | Helpers for the reveal clock.                                                                                                                                     |
| `lodBias`, `placeRect`, `sourceSize`    | Helpers for placing and sizing a source.                                                                                                                          |
| `hexToRgb`                              | A `#rrggbb` colour as three numbers from 0 to 1.                                                                                                                  |

Both printers return a `Printer`, with these methods:

| Method                        | What it does                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setFrom(source, placement?)` | The image the reveal starts from. `placement` is `{ fit?: 'cover' \| 'fill', position?: [x, y] }`. Throws when the source can't be uploaded, for example a cross-origin image without CORS. |
| `setTo(source, placement?)`   | The image the reveal ends on, placed the same way.                                                                                                                                          |
| `setSettings(settings)`       | A full settings object, as `resolveSettings` returns it.                                                                                                                                    |
| `draw(view, state)`           | Prints one frame. Returns `false` when the context is lost or a source is missing.                                                                                                          |
| `dispose()`                   | Releases the printer.                                                                                                                                                                       |

`view` is a `PrintView`: `W` and `H` in CSS pixels, `origin` (the canvas's top-left in the view) and `dpr`. `state` is a `PrintState`: `time` from 0 (the "from" image) to `totalMs(settings)` (the "to" image), `fade` from 0 to 1, and `press` from 0 (blank paper) to 1 (printed), which defaults to 1. Options for both printers are `settings`, `onLost` and `onRestore`; `createPrinter` also takes `preserveDrawingBuffer`.

## Good to know

- **Without WebGL2 or JavaScript, readers see the plain photo.** The `<img>` underneath always loads.
- **A photo from another origin needs CORS.** Set `crossOrigin="anonymous"` on the component, and have the photo's server send a CORS header. `crossOrigin` has no default. Without both, the plain photo shows and one warning is logged to the console.
- **A `fromSrc` that fails to load or print falls back to `src`,** with one console warning.
- **With `printIn`, the server render shows paper.** If the script never runs, the photo shows after 4 seconds.
- **`respectReducedMotion` only affects `printIn`.** Nothing else in the component reads the reader's motion setting.
- **Pass `srcSet` and `sizes` for large photos.** The print uses the image at the size the browser picked, so a smaller file uses less GPU memory.
- **Images on the page share one WebGL context.** If the browser loses it, each image keeps its last print and prints again when the context returns.
- **There is no `contain` fit.** Use `'cover'` or `'fill'`.

## Developing

```sh
pnpm install
pnpm lint
pnpm test
pnpm build
pnpm dev
```

[ARCHITECTURE.md](https://github.com/jnaO/newspaper-image/blob/main/ARCHITECTURE.md) maps the repo. To publish a release, see "Releasing" in it.

## License

The code is MIT. The sample photos in `apps/site/public/samples/` are © Jan, all rights reserved, and not covered by the MIT licence. They are not in the npm package.
