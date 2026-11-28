// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'

import { totalMs } from './core/clock.js'
import { loadImage } from './core/loadImage.js'
import type {
  Printer,
  PrintState,
  PrintView
} from './core/printer.js'
import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from './core/settings.js'
import type { SharedPrinterOptions } from './core/sharedPrinter.js'
import { createSharedPrinter } from './core/sharedPrinter.js'
import { NewspaperImage } from './NewspaperImage.js'

vi.mock('./core/sharedPrinter.js', () => ({
  createSharedPrinter: vi.fn()
}))
vi.mock('./core/loadImage.js', () => ({
  loadImage: vi.fn()
}))

// Each loadImage call, settled by the test.
const loads: {
  src: string
  crossOrigin?: string
  resolve: (img: HTMLImageElement) => void
  reject: (error: unknown) => void
}[] = []
const load = vi.mocked(loadImage)
const settle = async (
  index: number,
  outcome: HTMLImageElement | 'fail'
) => {
  await act(async () => {
    const entry = loads[index]
    if (outcome === 'fail')
      entry?.reject(new Event('error'))
    else entry?.resolve(outcome)
  })
}
const picture = () => document.createElement('img')

;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

type Call =
  | ['setFrom' | 'setTo', TexImageSource, unknown]
  | ['setSettings', PrintSettings]
  | ['draw', PrintView, PrintState]
  | ['dispose']

// A Printer recording every call. draw is false while `lost` or
// before both sides are set.
function fakePrinter() {
  const calls: Call[] = []
  const fake = {
    calls,
    lost: false,
    options: {} as SharedPrinterOptions,
    canvas: null as HTMLCanvasElement | null,
    throwOn: {} as Partial<
      Record<'setFrom' | 'setTo', (s: unknown) => boolean>
    >,
    sides: { from: false, to: false },
    of: <T extends Call[0]>(name: T) =>
      calls.filter(
        (c): c is Extract<Call, [T, ...unknown[]]> =>
          c[0] === name
      ),
    printer: null as unknown as Printer
  }
  const side =
    (name: 'setFrom' | 'setTo') =>
    (source: TexImageSource, placement?: unknown) => {
      if (fake.throwOn[name]?.(source))
        throw new DOMException('tainted', 'SecurityError')
      calls.push([name, source, placement])
      fake.sides[name === 'setFrom' ? 'from' : 'to'] = true
    }
  fake.printer = {
    setFrom: side('setFrom'),
    setTo: side('setTo'),
    setSettings: (s) => {
      calls.push(['setSettings', s])
    },
    draw: (view, state) => {
      calls.push(['draw', view, state])
      return !fake.lost && fake.sides.from && fake.sides.to
    },
    dispose: () => {
      calls.push(['dispose'])
    }
  }
  return fake
}

let fake: ReturnType<typeof fakePrinter>
const create = vi.mocked(createSharedPrinter)

// One ResizeObserver per canvas; `resize` fires it.
const observers: {
  callback: ResizeObserverCallback
  targets: Element[]
  connected: boolean
}[] = []
class FakeResizeObserver {
  entry: (typeof observers)[number]
  constructor(callback: ResizeObserverCallback) {
    this.entry = { callback, targets: [], connected: true }
    observers.push(this.entry)
  }
  observe(target: Element) {
    this.entry.targets.push(target)
  }
  unobserve() {}
  disconnect() {
    this.entry.connected = false
  }
}
function resize(width: number, height: number) {
  act(() => {
    for (const o of observers) {
      if (!o.connected) continue
      o.callback(
        o.targets.map(
          (target) =>
            ({
              target,
              contentRect: { width, height }
            }) as unknown as ResizeObserverEntry
        ),
        o as unknown as ResizeObserver
      )
    }
  })
}

// HTMLImageElement.complete / naturalWidth for every img.
let imageState = { complete: false, naturalWidth: 0 }

let container: HTMLDivElement
let root: Root
function render(ui: ReactNode) {
  act(() => root.render(ui))
}
const img = () =>
  container.querySelector('img') as HTMLImageElement
const canvas = () => container.querySelector('canvas')
const fire = (type: 'load' | 'error') =>
  act(() => {
    img().dispatchEvent(new Event(type))
  })
const draws = () => fake.of('draw')
const lastDraw = () => draws().at(-1)

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  fake = fakePrinter()
  create.mockReset()
  create.mockImplementation((target, options = {}) => {
    fake.canvas = target
    fake.options = options
    return fake.printer
  })
  observers.length = 0
  loads.length = 0
  load.mockReset()
  load.mockImplementation(
    (src, crossOrigin) =>
      new Promise((resolve, reject) => {
        loads.push({ src, crossOrigin, resolve, reject })
      })
  )
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  vi.stubGlobal('devicePixelRatio', 1)
  imageState = { complete: false, naturalWidth: 0 }
  Object.defineProperty(
    HTMLImageElement.prototype,
    'complete',
    { configurable: true, get: () => imageState.complete }
  )
  Object.defineProperty(
    HTMLImageElement.prototype,
    'naturalWidth',
    {
      configurable: true,
      get: () => imageState.naturalWidth
    }
  )
  warn = vi
    .spyOn(console, 'warn')
    .mockImplementation(() => {})
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  warn.mockRestore()
})

describe('NewspaperImage static print', () => {
  it('prints an already-complete img on the first resize', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(create).toHaveBeenCalledOnce()
    expect(fake.canvas).toBe(canvas())
    expect(draws()).toHaveLength(0)
    resize(300, 200)
    expect(fake.of('setTo').map((c) => c[1])).toEqual([
      img()
    ])
    expect(fake.of('setFrom').map((c) => c[1])).toEqual([
      img()
    ])
    expect(lastDraw()?.[2]).toEqual({
      time: totalMs(DEFAULT_SETTINGS),
      fade: 0,
      press: 1
    })
  })

  it('sets "to" before "from", both with the placement', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fit="fill"
        position={[0, 0.5]}
      />
    )
    const sides = fake.calls.filter(
      (c) => c[0] === 'setTo' || c[0] === 'setFrom'
    )
    const placement = { fit: 'fill', position: [0, 0.5] }
    expect(sides).toEqual([
      ['setTo', img(), placement],
      ['setFrom', img(), placement]
    ])
  })

  it('creates the printer with the resolved settings', () => {
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        settings={{ cell: 5, angle: 30 }}
        angle={10}
      />
    )
    expect(fake.options.settings).toEqual({
      ...DEFAULT_SETTINGS,
      cell: 5,
      angle: 10
    })
  })

  it('prints an img that loads after mount', () => {
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    expect(fake.of('setTo')).toHaveLength(0)
    expect(draws()).toHaveLength(0)
    imageState = { complete: true, naturalWidth: 640 }
    fire('load')
    expect(fake.of('setTo')).toHaveLength(1)
    expect(fake.of('setFrom')).toHaveLength(1)
    expect(draws()).toHaveLength(1)
  })

  it('still calls the onLoad prop', () => {
    const onLoad = vi.fn()
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        onLoad={onLoad}
      />
    )
    fire('load')
    expect(onLoad).toHaveBeenCalledOnce()
  })

  it('sizes the backing store by dpr and draws a matching view', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300.4, 200)
    expect(canvas()?.width).toBe(601)
    expect(canvas()?.height).toBe(400)
    expect(lastDraw()?.[1]).toEqual({
      W: 300.4,
      H: 200,
      origin: [0, 0],
      dpr: 2
    })
  })

  it('leaves the backing store alone when its size is unchanged', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    const c = canvas() as HTMLCanvasElement
    let writes = 0
    const width = Object.getOwnPropertyDescriptor(
      HTMLCanvasElement.prototype,
      'width'
    )
    Object.defineProperty(c, 'width', {
      configurable: true,
      get: () => width?.get?.call(c),
      set: (v) => {
        writes++
        width?.set?.call(c, v)
      }
    })
    resize(300, 200)
    expect(writes).toBe(0)
    expect(draws()).toHaveLength(2)
  })

  it('draws nothing at a zero size', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(0, 200)
    expect(draws()).toHaveLength(0)
  })

  it('uploads once on a later load: setTo only', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    fire('load')
    expect(fake.of('setTo')).toHaveLength(2)
    expect(fake.of('setFrom')).toHaveLength(1)
    expect(draws()).toHaveLength(2)
  })

  it('re-places both sides when fit or position changes', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        position={[0, 1]}
      />
    )
    const placement = { fit: 'cover', position: [0, 1] }
    expect(fake.of('setTo').at(-1)?.[2]).toEqual(placement)
    expect(fake.of('setFrom').at(-1)?.[2]).toEqual(
      placement
    )
    expect(draws()).toHaveLength(2)
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        position={[0, 1]}
      />
    )
    expect(fake.of('setTo')).toHaveLength(2)
  })

  it('does not set settings again for equal values in a new object', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        settings={{ cell: 5 }}
      />
    )
    resize(300, 200)
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        settings={{ cell: 5 }}
      />
    )
    expect(fake.of('setSettings')).toHaveLength(0)
  })

  it('sets settings and redraws when an override prop changes', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        settings={{ cell: 5 }}
      />
    )
    resize(300, 200)
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        settings={{ cell: 5 }}
        sweepMs={1000}
      />
    )
    const next = {
      ...DEFAULT_SETTINGS,
      cell: 5,
      sweepMs: 1000
    }
    expect(fake.of('setSettings').map((c) => c[1])).toEqual(
      [next]
    )
    expect(lastDraw()?.[2].time).toBe(totalMs(next))
  })

  it('redraws on context restore', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    act(() => fake.options.onRestore?.())
    expect(draws()).toHaveLength(2)
    expect(lastDraw()?.[2].press).toBe(1)
  })

  it('passes its ref to the img', () => {
    const ref = { current: null as HTMLImageElement | null }
    render(
      <NewspaperImage src="/a.jpg" alt="A" ref={ref} />
    )
    expect(ref.current).toBe(img())
    const callback = vi.fn()
    render(
      <NewspaperImage src="/a.jpg" alt="A" ref={callback} />
    )
    expect(callback).toHaveBeenCalledWith(img())
  })
})

describe('NewspaperImage fallback to the plain img', () => {
  it('removes the canvas when there is no printer', () => {
    create.mockReturnValue(null)
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(canvas()).toBeNull()
    expect(img().alt).toBe('A')
    expect(warn).not.toHaveBeenCalled()
  })

  it('removes the canvas with one warning when the upload throws', () => {
    fake.throwOn.setTo = () => true
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(canvas()).toBeNull()
    expect(fake.of('dispose')).toHaveLength(1)
    fire('load')
    resize(300, 200)
    expect(warn).toHaveBeenCalledOnce()
    expect(String(warn.mock.calls[0]?.[0])).toMatch(
      /crossOrigin.*CORS/
    )
    expect(draws()).toHaveLength(0)
  })

  it('removes the canvas when an upload on a later load throws', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    fake.throwOn.setTo = () => true
    fire('load')
    expect(canvas()).toBeNull()
    expect(warn).toHaveBeenCalledOnce()
  })

  it('removes the canvas when the img errors', () => {
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    fire('error')
    expect(canvas()).toBeNull()
    expect(fake.of('dispose')).toHaveLength(1)
    expect(warn).not.toHaveBeenCalled()
  })

  it('removes the canvas when the img had already failed', () => {
    imageState = { complete: true, naturalWidth: 0 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(canvas()).toBeNull()
  })

  it('keeps the canvas gone for the rest of the mount', () => {
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    fire('error')
    render(<NewspaperImage src="/b.jpg" alt="A" />)
    imageState = { complete: true, naturalWidth: 640 }
    fire('load')
    expect(canvas()).toBeNull()
    expect(create).toHaveBeenCalledOnce()
  })
})

describe('NewspaperImage unmount', () => {
  it('disposes the printer and drops later loads', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    resize(300, 200)
    const element = img()
    act(() => root.unmount())
    expect(fake.of('dispose')).toHaveLength(1)
    expect(observers.every((o) => !o.connected)).toBe(true)
    const before = fake.calls.length
    element.dispatchEvent(new Event('load'))
    expect(fake.calls.length).toBe(before)
    root = createRoot(container)
  })
})

describe('NewspaperImage reveal and fade', () => {
  const printed = (ui: ReactNode) => {
    imageState = { complete: true, naturalWidth: 640 }
    render(ui)
    resize(300, 200)
  }

  it('draws reveal 0.5 at half of totalMs', () => {
    printed(
      <NewspaperImage src="/a.jpg" alt="A" reveal={0.5} />
    )
    expect(lastDraw()?.[2]).toEqual({
      time: totalMs(DEFAULT_SETTINGS) / 2,
      fade: 0,
      press: 1
    })
  })

  it('follows a sweepMs override', () => {
    printed(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        reveal={0.5}
        sweepMs={1000}
      />
    )
    expect(lastDraw()?.[2].time).toBe(
      totalMs({ ...DEFAULT_SETTINGS, sweepMs: 1000 }) / 2
    )
  })

  it('draws fade as given', () => {
    printed(
      <NewspaperImage src="/a.jpg" alt="A" fade={0.25} />
    )
    expect(lastDraw()?.[2].fade).toBe(0.25)
  })

  it('clamps reveal and fade to 0–1', () => {
    printed(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        reveal={2}
        fade={-1}
      />
    )
    expect(lastDraw()?.[2]).toMatchObject({
      time: totalMs(DEFAULT_SETTINGS),
      fade: 0
    })
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        reveal={-1}
        fade={3}
      />
    )
    expect(lastDraw()?.[2]).toMatchObject({
      time: 0,
      fade: 1
    })
  })

  it('redraws when reveal or fade changes', () => {
    printed(
      <NewspaperImage src="/a.jpg" alt="A" reveal={0} />
    )
    render(
      <NewspaperImage src="/a.jpg" alt="A" reveal={0.25} />
    )
    expect(lastDraw()?.[2].time).toBe(
      totalMs(DEFAULT_SETTINGS) / 4
    )
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        reveal={0.25}
        fade={0.5}
      />
    )
    expect(lastDraw()?.[2].fade).toBe(0.5)
    expect(draws()).toHaveLength(3)
  })
})

describe('NewspaperImage fromSrc', () => {
  const mount = (fromSrc: string | undefined) => {
    imageState = { complete: true, naturalWidth: 640 }
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc={fromSrc}
        crossOrigin="anonymous"
      />
    )
    resize(300, 200)
  }
  const froms = () => fake.of('setFrom').map((c) => c[1])

  it('loads fromSrc with crossOrigin and draws nothing until it settles', async () => {
    mount('/from.jpg')
    expect(
      loads.map(({ src, crossOrigin }) => [
        src,
        crossOrigin
      ])
    ).toEqual([['/from.jpg', 'anonymous']])
    expect(fake.of('setTo').map((c) => c[1])).toEqual([
      img()
    ])
    expect(froms()).toEqual([])
    expect(draws()).toHaveLength(0)
    const from = picture()
    await settle(0, from)
    expect(froms()).toEqual([from])
    expect(draws()).toHaveLength(1)
  })

  it('falls back to the img with one warning when fromSrc fails to load', async () => {
    mount('/from.jpg')
    await settle(0, 'fail')
    expect(froms()).toEqual([img()])
    expect(draws()).toHaveLength(1)
    expect(warn).toHaveBeenCalledOnce()
    expect(String(warn.mock.calls[0]?.[0])).toContain(
      '/from.jpg'
    )
    expect(canvas()).not.toBeNull()
  })

  it('falls back to the img with one warning when the fromSrc upload throws', async () => {
    mount('/from.jpg')
    const from = picture()
    fake.throwOn.setFrom = (source) => source === from
    await settle(0, from)
    expect(froms()).toEqual([img()])
    expect(draws()).toHaveLength(1)
    expect(warn).toHaveBeenCalledOnce()
    expect(canvas()).not.toBeNull()
  })

  it('prints from the img when the img loads after fromSrc', async () => {
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc="/from.jpg"
      />
    )
    resize(300, 200)
    const from = picture()
    await settle(0, from)
    expect(froms()).toEqual([])
    imageState = { complete: true, naturalWidth: 640 }
    fire('load')
    expect(fake.calls.map((c) => c[0])).toEqual([
      'setTo',
      'setFrom',
      'draw'
    ])
    expect(froms()).toEqual([from])
  })

  it('reloads on a fromSrc change and ignores a stale load', async () => {
    mount('/one.jpg')
    const one = picture()
    await settle(0, one)
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc="/two.jpg"
      />
    )
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc="/three.jpg"
      />
    )
    expect(loads.map((l) => l.src)).toEqual([
      '/one.jpg',
      '/two.jpg',
      '/three.jpg'
    ])
    const three = picture()
    await settle(2, three)
    await settle(1, picture())
    expect(froms()).toEqual([one, three])
    expect(warn).not.toHaveBeenCalled()
  })

  it('ignores a stale failure', async () => {
    mount('/one.jpg')
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc="/two.jpg"
      />
    )
    const two = picture()
    await settle(1, two)
    await settle(0, 'fail')
    expect(froms()).toEqual([two])
    expect(warn).not.toHaveBeenCalled()
  })

  it('goes back to the img when fromSrc is removed', async () => {
    mount('/one.jpg')
    await settle(0, picture())
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(froms().at(-1)).toBe(img())
    expect(draws()).toHaveLength(2)
  })

  it('ignores a load that finishes after unmount', async () => {
    mount('/one.jpg')
    expect(loads).toHaveLength(1)
    act(() => root.unmount())
    const before = fake.calls.length
    await settle(0, picture())
    expect(fake.calls.length).toBe(before)
    root = createRoot(container)
  })

  it('keeps the loaded fromSrc on a later img load and a fit change', async () => {
    mount('/one.jpg')
    const one = picture()
    await settle(0, one)
    fire('load')
    expect(froms()).toEqual([one])
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        fromSrc="/one.jpg"
        crossOrigin="anonymous"
        fit="fill"
      />
    )
    expect(froms()).toEqual([one, one])
    expect(loads).toHaveLength(1)
  })
})

describe('NewspaperImage print-in', () => {
  let frames: Map<number, FrameRequestCallback>
  let nextFrame: number
  let clock: number
  let reduce: boolean
  let finished: boolean
  const tick = (to: number) =>
    act(() => {
      clock = to
      const due = [...frames.values()]
      frames.clear()
      for (const callback of due) callback(clock)
    })
  const presses = () => draws().map((c) => c[2].press)
  const covered = () => {
    const c = canvas() as HTMLCanvasElement
    return Boolean(
      c.style.backgroundColor || c.style.animation
    )
  }
  const printIn = (
    props: {
      respectReducedMotion?: boolean
      printInMs?: number
    } = {}
  ) => {
    imageState = { complete: true, naturalWidth: 640 }
    render(
      <NewspaperImage
        src="/a.jpg"
        alt="A"
        printIn
        {...props}
      />
    )
  }

  beforeEach(() => {
    frames = new Map()
    nextFrame = 0
    clock = 1000
    reduce = false
    finished = false
    vi.stubGlobal(
      'requestAnimationFrame',
      (callback: FrameRequestCallback) => {
        frames.set(++nextFrame, callback)
        return nextFrame
      }
    )
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id)
    })
    vi.spyOn(performance, 'now').mockImplementation(
      () => clock
    )
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches:
        query === '(prefers-reduced-motion: reduce)' &&
        reduce
    }))
    Object.defineProperty(
      HTMLElement.prototype,
      'getAnimations',
      {
        configurable: true,
        value: () =>
          finished
            ? [
                {
                  animationName: 'newspaper-image-cover',
                  playState: 'finished'
                }
              ]
            : []
      }
    )
  })

  afterEach(() => {
    vi.mocked(performance.now).mockRestore()
    Reflect.deleteProperty(
      HTMLElement.prototype,
      'getAnimations'
    )
  })

  it('keeps the cover until the first print', () => {
    printIn()
    expect(covered()).toBe(true)
    resize(300, 200)
    expect(covered()).toBe(false)
  })

  it('runs the press 0 → 0.5 → 1 at 0/300/600 ms and stops', () => {
    printIn()
    resize(300, 200)
    expect(presses()).toEqual([0])
    tick(1300)
    expect(presses()).toEqual([0, 0.5])
    tick(1600)
    expect(presses()).toEqual([0, 0.5, 1])
    expect(frames.size).toBe(0)
    expect(lastDraw()?.[2].time).toBe(
      totalMs(DEFAULT_SETTINGS)
    )
  })

  it('ends at press 1 when a frame comes late', () => {
    printIn()
    resize(300, 200)
    tick(1300)
    tick(2000)
    expect(presses()).toEqual([0, 0.5, 1])
    expect(frames.size).toBe(0)
  })

  it('keeps the cover and the print-in when the first draw fails', () => {
    printIn()
    fake.lost = true
    resize(300, 200)
    expect(covered()).toBe(true)
    expect(frames.size).toBe(0)
    fake.lost = false
    resize(300, 200)
    expect(presses()).toEqual([0, 0])
    expect(covered()).toBe(false)
    expect(frames.size).toBe(1)
  })

  it('follows printInMs', () => {
    printIn({ printInMs: 1000 })
    resize(300, 200)
    tick(1250)
    expect(presses()).toEqual([0, 0.25])
  })

  it('keeps the animated press on a redraw mid-run', () => {
    printIn()
    resize(300, 200)
    tick(1300)
    resize(400, 200)
    expect(presses()).toEqual([0, 0.5, 0.5])
  })

  it('prints at press 1 with respectReducedMotion and a reduce match', () => {
    reduce = true
    printIn({ respectReducedMotion: true })
    resize(300, 200)
    expect(presses()).toEqual([1])
    expect(frames.size).toBe(0)
    expect(covered()).toBe(false)
  })

  it('still animates with a reduce match but no respectReducedMotion', () => {
    reduce = true
    printIn()
    resize(300, 200)
    expect(presses()).toEqual([0])
    expect(frames.size).toBe(1)
  })

  it('still animates with respectReducedMotion and no reduce match', () => {
    printIn({ respectReducedMotion: true })
    resize(300, 200)
    expect(presses()).toEqual([0])
    expect(frames.size).toBe(1)
  })

  it('prints at press 1 once the cover animation has finished', () => {
    finished = true
    printIn()
    resize(300, 200)
    expect(presses()).toEqual([1])
    expect(frames.size).toBe(0)
  })

  it('removes the cover on a loss before the first print, then restores at press 1', () => {
    printIn()
    act(() => fake.options.onLost?.())
    expect(covered()).toBe(false)
    fake.lost = true
    resize(300, 200)
    fake.lost = false
    act(() => fake.options.onRestore?.())
    expect(presses().at(-1)).toBe(1)
    expect(frames.size).toBe(0)
  })

  it('does not print in after the first print', () => {
    printIn()
    resize(300, 200)
    tick(1600)
    fire('load')
    expect(presses()).toEqual([0, 1, 1])
    expect(frames.size).toBe(0)
  })

  it('cancels the frame on unmount', () => {
    printIn()
    resize(300, 200)
    expect(frames.size).toBe(1)
    act(() => root.unmount())
    expect(frames.size).toBe(0)
    root = createRoot(container)
  })

  it('without printIn: no cover and press 1', () => {
    imageState = { complete: true, naturalWidth: 640 }
    render(<NewspaperImage src="/a.jpg" alt="A" />)
    expect(covered()).toBe(false)
    resize(300, 200)
    expect(presses()).toEqual([1])
    expect(frames.size).toBe(0)
  })
})
