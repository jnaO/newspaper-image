// Browser checks for the settings tool at / (#39), against `next start`.
// usage: node check-tool.cjs <http://localhost:PORT> <outDir>
// Needs the playwright package (NODE_PATH or a local install) and its
// chromium. Prints PASS/FAIL per check, exits 1 on any FAIL, and
// writes screenshots and canvas captures to <outDir>.
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const [base, out] = process.argv.slice(2)
if (!base || !out) {
  console.error(
    'usage: node check-tool.cjs <http://localhost:PORT> <outDir>'
  )
  process.exit(2)
}
fs.mkdirSync(out, { recursive: true })

const VIEW = {
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 1
}
const FOREST_ALT = 'A forest, printed as newsprint'
const LOCAL_ALT = 'Your photo, printed as newsprint'
const CANT_SHOW =
  "That file can't be shown as a photo. Try a JPEG, PNG or WebP."
const DROP_HINT =
  'Drop a photo here or choose one. Your photos stay on this device.'
const WEBGL_MESSAGE =
  "This browser can't show the print. Try another browser, or turn on hardware acceleration in its settings."
const STORE = 'newspaper-image-settings'
const PAPER = [239, 234, 223]
const READOUT = /^t = (\d+) \/ (\d+) ms$/

const DEFAULTS = {
  mode: '1',
  ink: '#161616',
  paper: '#efeadf',
  paperOpacity: '1',
  cell: '3.1',
  angle: '45',
  soft: '1.2',
  lo: '0.02',
  hi: '0.72',
  gamma: '1.12',
  gain: '0.08',
  rough: '0.35',
  roughScale: '1.4',
  grain: '0.1',
  mottle: '0.04',
  specks: '0',
  misreg: '0.2',
  sweepMs: '370',
  printMs: '460',
  mergeMs: '440',
  fadeStyle: '0'
}

// [id suffix, kind, new value, options]. scrub: pointer x as a
// fraction of the preview's width while comparing; pre: controls set
// first.
const CONTROLS = [
  ['mode', 'select', '0'],
  ['ink', 'range', '#ff0000'],
  ['paper', 'range', '#00ff00'],
  ['paperOpacity', 'range', '0.3'],
  ['cell', 'range', '6'],
  ['angle', 'range', '20'],
  ['soft', 'range', '3'],
  ['lo', 'range', '0.3'],
  ['hi', 'range', '0.6'],
  ['gamma', 'range', '1.8'],
  ['gain', 'range', '0.3'],
  ['rough', 'range', '0.9'],
  ['roughScale', 'range', '2.5'],
  ['grain', 'range', '0.9'],
  ['mottle', 'range', '0.9'],
  ['specks', 'range', '0.9'],
  ['misreg', 'range', '2.5'],
  ['settle', 'check', true, { scrub: 0.7 }],
  ['sweepMs', 'range', '1500', { scrub: 0.4 }],
  ['printMs', 'range', '100', { scrub: 0.6 }],
  [
    'mergeMs',
    'range',
    '1200',
    { scrub: 0.7, pre: [['settle', 'check', true]] }
  ],
  [
    'fadeStyle',
    'select',
    '1',
    { pre: [['fade', 'range', '0.5']] }
  ],
  ['fade', 'range', '0.6']
]

const results = []
const check = (name, ok, detail = {}) => {
  results.push(ok)
  console.log(
    ok ? 'PASS' : 'FAIL',
    name,
    JSON.stringify(detail)
  )
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const save = (name, dataUrl) =>
  fs.writeFileSync(
    path.join(out, name),
    Buffer.from(dataUrl.split(',')[1], 'base64')
  )

// Counts webgl2 contexts, and records the shared print-in canvas at
// its first 2D draw while the cover is on.
function instrument() {
  window.__gl = []
  const getContext = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (
    type,
    ...rest
  ) {
    const ctx = getContext.call(this, type, ...rest)
    if (
      type === 'webgl2' &&
      ctx &&
      !window.__gl.includes(ctx)
    )
      window.__gl.push(ctx)
    return ctx
  }
  window.__printIn = { shots: [] }
  const covered = new WeakMap()
  const drawImage =
    CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage = function (
    ...args
  ) {
    const result = drawImage.apply(this, args)
    const c = this.canvas
    if (!covered.has(c))
      covered.set(
        c,
        /newspaper-image-cover/.test(
          c.getAttribute('style') || ''
        )
      )
    if (
      covered.get(c) &&
      window.__printIn.shots.length === 0
    ) {
      window.__printIn.shots.push(c.toDataURL())
      for (const at of [300, 900, 2000])
        setTimeout(
          () => window.__printIn.shots.push(c.toDataURL()),
          at
        )
    }
    return result
  }
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chromium'
  })
  const helper = await browser.newPage()

  const paperFraction = (url) =>
    helper.evaluate(
      async ([url, paper]) => {
        const bm = await createImageBitmap(
          await (await fetch(url)).blob()
        )
        const c = new OffscreenCanvas(bm.width, bm.height)
        const g = c.getContext('2d')
        g.drawImage(bm, 0, 0)
        const d = g.getImageData(
          0,
          0,
          bm.width,
          bm.height
        ).data
        let n = 0
        for (let i = 0; i < d.length; i += 4)
          if (
            [0, 1, 2].every(
              (k) => Math.abs(d[k + i] - paper[k]) <= 2
            )
          )
            n++
        return n / (bm.width * bm.height)
      },
      [url, PAPER]
    )

  const pngFile = async (name, color) => {
    const url = await helper.evaluate((color) => {
      const c = document.createElement('canvas')
      c.width = 320
      c.height = 200
      const g = c.getContext('2d')
      const grad = g.createLinearGradient(0, 0, 320, 200)
      grad.addColorStop(0, color)
      grad.addColorStop(1, '#ffffff')
      g.fillStyle = grad
      g.fillRect(0, 0, 320, 200)
      return c.toDataURL('image/png')
    }, color)
    const file = path.join(out, name)
    fs.writeFileSync(
      file,
      Buffer.from(url.split(',')[1], 'base64')
    )
    return file
  }
  const bigJpeg = async (name) => {
    const url = await helper.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 6000
      c.height = 4000
      const g = c.getContext('2d')
      const grad = g.createLinearGradient(0, 0, 6000, 4000)
      grad.addColorStop(0, '#204060')
      grad.addColorStop(1, '#f0d080')
      g.fillStyle = grad
      g.fillRect(0, 0, 6000, 4000)
      return c.toDataURL('image/jpeg', 0.7)
    })
    const file = path.join(out, name)
    fs.writeFileSync(
      file,
      Buffer.from(url.split(',')[1], 'base64')
    )
    return file
  }

  // 1. JavaScript off.
  {
    const ctx = await browser.newContext({
      ...VIEW,
      javaScriptEnabled: false
    })
    const page = await ctx.newPage()
    await page.goto(base, { waitUntil: 'load' })
    const img = await page.$eval(
      'main section img',
      (i) => ({
        alt: i.alt,
        src: i.getAttribute('src'),
        w: i.naturalWidth
      })
    )
    check(
      'JS off: the forest img shows with its alt',
      img.alt === FOREST_ALT &&
        img.src === '/samples/forest.jpg' &&
        img.w > 0,
      img
    )
    await page.screenshot({
      path: path.join(out, 'nojs.png'),
      fullPage: true
    })
    await ctx.close()
  }

  // 2. JavaScript on.
  const ctx = await browser.newContext({
    ...VIEW,
    permissions: ['clipboard-read', 'clipboard-write']
  })
  await ctx.addInitScript(instrument)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  const requests = []
  page.on('request', (r) =>
    requests.push({
      url: r.url(),
      method: r.method(),
      post: r.postData()
    })
  )
  const canvas = () =>
    page.locator('main section canvas').first()
  const grab = () => canvas().evaluate((c) => c.toDataURL())
  const readout = async () => {
    const text = await page
      .getByText(/^t = \d+ \/ \d+ ms$/)
      .textContent()
    const m = READOUT.exec(text)
    return { t: Number(m[1]), total: Number(m[2]) }
  }
  const panel = page.locator('aside[data-panel]')
  const preview = page.locator('main section').first()
  // Moves the pointer to x, a fraction of the preview's width, at its
  // vertical middle.
  const pointAt = async (x) => {
    const box = await preview.boundingBox()
    await page.mouse.move(
      box.x + box.width * x,
      box.y + box.height / 2
    )
  }
  const button = (name) =>
    panel.getByRole('button', { name, exact: true })

  await page.goto(base, { waitUntil: 'load' })
  await sleep(2000)
  const live = await page.evaluate(
    () =>
      window.__gl.filter((g) => !g.isContextLost()).length
  )
  check(
    'JS on: exactly one live webgl2 context',
    live === 1,
    {
      live
    }
  )
  check(
    'JS on: a canvas is printed',
    (await canvas().count()) === 1
  )
  check(
    'JS on: no console error',
    errors.length === 0,
    errors
  )
  check(
    'JS on: no WebGL alert',
    (await page.getByText(WEBGL_MESSAGE).count()) === 0
  )
  check(
    '/ links neither /check nor /component',
    (await page
      .locator('a[href="/check"], a[href="/component"]')
      .count()) === 0
  )
  await page.screenshot({
    path: path.join(out, 'tool-top.png')
  })

  // 3. Every control changes the print.
  const setControl = async (id, kind, value) => {
    const el = page.locator(`#control-${id}`)
    if (kind === 'select')
      await el.selectOption(String(value))
    else if (kind === 'check')
      await el.evaluate((e) => e.click())
    else
      await el.evaluate((e, v) => {
        const set = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value'
        ).set
        set.call(e, String(v))
        e.dispatchEvent(
          new Event('input', { bubbles: true })
        )
      }, value)
  }
  await page.keyboard.press('s')
  for (const [id, kind, value, opts = {}] of CONTROLS) {
    await button('Reset').click()
    await sleep(1500)
    for (const [pid, pkind, pvalue] of opts.pre || [])
      await setControl(pid, pkind, pvalue)
    if (opts.scrub) {
      await pointAt(opts.scrub - 0.004)
      await pointAt(opts.scrub)
    }
    await sleep(200)
    const before = await grab()
    await setControl(id, kind, value)
    await sleep(250)
    const after = await grab()
    save(`ctl-${id}-before.png`, before)
    save(`ctl-${id}-after.png`, after)
    check(
      `control ${id} changes the print`,
      before !== after
    )
  }
  await setControl('fade', 'range', '0')

  // 4. Presets keep timing keys they leave out; Reset restores the defaults.
  await button('Reset').click()
  await sleep(1500)
  await setControl('sweepMs', 'range', '1500')
  await button('Reference (navy)').click()
  await sleep(300)
  const afterPreset = {
    sweepMs: await page
      .locator('#control-sweepMs')
      .inputValue(),
    cell: await page.locator('#control-cell').inputValue(),
    ink: await page.locator('#control-ink').inputValue()
  }
  check(
    'a preset keeps sweepMs and sets cell and ink',
    afterPreset.sweepMs === '1500' &&
      afterPreset.cell === '3.2' &&
      afterPreset.ink === '#1c2756',
    afterPreset
  )
  await button('Reset').click()
  await sleep(300)
  const current = {}
  for (const key of Object.keys(DEFAULTS))
    current[key] = await page
      .locator(`#control-${key}`)
      .inputValue()
  check(
    'Reset returns every control to DEFAULT_SETTINGS',
    JSON.stringify(current) === JSON.stringify(DEFAULTS) &&
      !(await page.locator('#control-settle').isChecked()),
    current
  )
  await sleep(1500)

  // 5. Settings survive a reload.
  await setControl('cell', 'range', '6')
  await sleep(200)
  await page.reload({ waitUntil: 'load' })
  await sleep(1500)
  check(
    'settings survive a reload',
    (await page.locator('#control-cell').inputValue()) ===
      '6' &&
      JSON.parse(
        await page.evaluate(
          (k) => localStorage.getItem(k),
          STORE
        )
      ).cell === 6
  )
  await button('Reset').click()
  await sleep(1500)

  // 6. Reveal, Leave, Scrub, Slow-mo, Space, S and H.
  await button('▶ Reveal').click()
  await sleep(150)
  const mid = await readout()
  check(
    'Reveal runs from the start',
    mid.t < mid.total && mid.t >= 0,
    mid
  )
  await sleep(1200)
  const end = await readout()
  check(
    'Reveal ends at the total',
    end.t === end.total,
    end
  )
  await button('◀ Leave').click()
  await sleep(1500)
  const left = await readout()
  check('Leave ends at 0', left.t === 0, left)

  await setControl('speed', 'range', '8')
  await button('▶ Reveal').click()
  await sleep(1500)
  const slow = await readout()
  check(
    'Slow-mo 8 is still running after 1.5 s',
    slow.t < slow.total && slow.t > 0,
    slow
  )
  await setControl('speed', 'range', '1')
  await button('▶ Reveal').click()
  await sleep(1500)

  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('s')
  check(
    'Scrub is on after the S key',
    (await button('Scrub').getAttribute('aria-pressed')) ===
      'true'
  )
  await pointAt(0.248)
  await pointAt(0.25)
  await sleep(150)
  const quarter = await readout()
  check(
    'Scrub: x at 25% sets t near a quarter of the total',
    Math.abs(quarter.t / quarter.total - 0.25) < 0.03,
    quarter
  )
  const box = await panel.boundingBox()
  await page.mouse.move(box.x + 40, box.y + 200)
  await sleep(150)
  const overPanel = await readout()
  check(
    'Scrub ignores the pointer over the panel',
    overPanel.t === quarter.t,
    { quarter, overPanel }
  )
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('s')
  check(
    'S turns Scrub off',
    (await button('Scrub').getAttribute('aria-pressed')) ===
      'false'
  )
  await pointAt(0.625)
  await sleep(150)
  check(
    'Scrub off: the pointer no longer sets t',
    (await readout()).t === quarter.t
  )
  await page.keyboard.press('Space')
  await sleep(150)
  const replay = await readout()
  check(
    'Space replays the reveal',
    replay.t !== quarter.t && replay.t < replay.total,
    replay
  )
  await sleep(1200)
  await page.keyboard.press('Shift+Space')
  await sleep(150)
  const leave = await readout()
  await sleep(150)
  const leaveLater = await readout()
  check(
    'Shift+Space plays the leave',
    leave.t > 0 &&
      leave.t < leave.total &&
      leaveLater.t < leave.t,
    { leave, leaveLater }
  )
  await sleep(1200)
  await page.keyboard.press('h')
  check('H hides the panel', !(await panel.isVisible()))
  await page.keyboard.press('h')
  check('H shows the panel', await panel.isVisible())
  await page.locator('#control-cell').focus()
  await page.keyboard.press('h')
  check(
    'H typed in a control is ignored',
    await panel.isVisible()
  )
  await page.evaluate(() => document.activeElement?.blur())

  // 7. Print in shows paper at its first frame.
  await page.evaluate(() => {
    window.__printIn.shots = []
  })
  await button('Print in').click()
  await sleep(2600)
  const shots = await page.evaluate(
    () => window.__printIn.shots
  )
  const fractions = []
  for (const s of shots)
    fractions.push(await paperFraction(s))
  for (const [i, s] of shots.entries())
    save(`print-in-${i}.png`, s)
  check(
    'Print in: the first frame is mostly paper and it clears',
    shots.length >= 2 &&
      fractions[0] > 0.5 &&
      fractions[0] > fractions[fractions.length - 1],
    fractions
  )

  // 8. Local images: drop a PNG, a text file, another PNG.
  const drop = (name, type, bytes) =>
    page.evaluate(
      async ({ name, type, bytes, hint }) => {
        const file = new File(
          [new Uint8Array(bytes)],
          name,
          {
            type
          }
        )
        const dt = new DataTransfer()
        dt.items.add(file)
        const el = document.querySelector('main section')
        const fire = (t) =>
          el.dispatchEvent(
            new DragEvent(t, {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt
            })
          )
        fire('dragenter')
        fire('dragover')
        await new Promise((r) => setTimeout(r, 50))
        window.__sawHint = !!Array.from(
          el.querySelectorAll('p')
        ).find((p) => p.textContent === hint)
        fire('drop')
      },
      { name, type, bytes: [...bytes], hint: DROP_HINT }
    )
  const previewImg = () =>
    page.locator('main section img').first()
  const before = await grab()
  requests.length = 0
  const png1 = await pngFile('drop-1.png', '#cc3300')
  await drop('one.png', 'image/png', fs.readFileSync(png1))
  check(
    'a drag over the preview shows the drop hint',
    await page.evaluate(() => window.__sawHint)
  )
  await sleep(2500)
  const src1 = await previewImg().getAttribute('src')
  check(
    'a dropped PNG prints from a blob: URL with its alt',
    src1.startsWith('blob:') &&
      (await previewImg().getAttribute('alt')) ===
        LOCAL_ALT &&
      (await grab()) !== before,
    { src1 }
  )
  const leaked = requests.filter(
    (r) =>
      r.method !== 'GET' ||
      r.post ||
      !(
        r.url.startsWith(base) ||
        r.url.startsWith('blob:') ||
        r.url.startsWith('data:')
      )
  )
  check(
    'no request carries image data after the drop',
    leaked.length === 0,
    leaked
  )
  await drop('note.txt', 'text/plain', Buffer.from('hello'))
  await sleep(500)
  check(
    'a text file shows the "can\'t be shown" message',
    (await page.getByText(CANT_SHOW).count()) === 1
  )
  const png2 = await pngFile('drop-2.png', '#0033cc')
  await drop('two.png', 'image/png', fs.readFileSync(png2))
  await sleep(2500)
  const src2 = await previewImg().getAttribute('src')
  check(
    'a photo dropped after it prints and clears the message',
    src2.startsWith('blob:') &&
      src2 !== src1 &&
      (await page.getByText(CANT_SHOW).count()) === 0,
    { src1, src2 }
  )
  await drop(
    'broken.png',
    'image/png',
    Buffer.from('not a png')
  )
  await sleep(1000)
  check(
    'a broken image file shows the "can\'t be shown" message',
    (await page.getByText(CANT_SHOW).count()) === 1
  )
  await page.screenshot({
    path: path.join(out, 'local-drop.png')
  })

  // 9. A 6000x4000 JPEG through the picker is shrunk and prints.
  const big = await bigJpeg('big.jpg')
  await page
    .locator('#control-photo')
    .selectOption('forest')
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#control-photo').selectOption('local')
  ])
  await chooser.setFiles(big)
  await sleep(6000)
  const size = await previewImg().evaluate((i) => ({
    src: i.getAttribute('src'),
    w: i.naturalWidth,
    h: i.naturalHeight
  }))
  check(
    'a 6000x4000 JPEG prints after being shrunk to 4096x2731',
    size.src.startsWith('blob:') &&
      size.w === 4096 &&
      size.h === 2731 &&
      (await page.getByText(CANT_SHOW).count()) === 0,
    size
  )

  // 10. Copy as JSON and TS puts exactly the export on the clipboard.
  await button('Reset').click()
  await sleep(1500)
  await setControl('cell', 'range', '5')
  await sleep(200)
  const stored = JSON.parse(
    await page.evaluate(
      (k) => localStorage.getItem(k),
      STORE
    )
  )
  const clip = () =>
    page.evaluate(() => navigator.clipboard.readText())
  await button('Copy settings').click()
  await sleep(300)
  check(
    'Copy settings puts the JSON export on the clipboard',
    (await clip()) ===
      `${JSON.stringify(stored, null, 2)}\n`
  )
  check(
    'the readout says "Settings copied"',
    (await page
      .getByText('Settings copied', { exact: true })
      .count()) === 1
  )
  const section = page.locator('section', {
    has: page.getByRole('heading', {
      name: 'Use these settings'
    })
  })
  const copies = section.getByRole('button', {
    name: 'Copy',
    exact: true
  })
  const pres = section.locator('pre')
  await section
    .getByRole('button', { name: 'JSON' })
    .click()
  await copies.nth(0).click()
  await sleep(300)
  check(
    'Copy under JSON puts the shown JSON on the clipboard',
    (await clip()) ===
      `${JSON.stringify(stored, null, 2)}\n` &&
      (await pres.nth(0).textContent()).trim() ===
        JSON.stringify(stored, null, 2)
  )
  await section
    .getByRole('button', { name: 'TypeScript' })
    .click()
  await copies.nth(0).click()
  await sleep(300)
  const ts = await clip()
  check(
    'Copy under TypeScript puts the shown TS on the clipboard',
    ts.startsWith(
      "import type { PrintSettings } from 'newspaper-image'\n\nexport const settings: PrintSettings = {\n"
    ) &&
      ts.includes('  cell: 5,\n') &&
      ts.trim() ===
        (await pres.nth(0).textContent()).trim(),
    { head: ts.slice(0, 120) }
  )
  await copies.nth(1).click()
  await sleep(300)
  check(
    'Copy on the usage snippet copies it',
    (await clip()).includes(
      "import { settings } from './settings'"
    )
  )
  await page.screenshot({
    path: path.join(out, 'tool-full.png'),
    fullPage: true
  })
  await ctx.close()

  // 11. noindex on /check and /component, none on /.
  {
    const c = await browser.newContext(VIEW)
    const p = await c.newPage()
    for (const [route, expected] of [
      ['/', false],
      ['/check', true],
      ['/component', true]
    ]) {
      await p.goto(base + route, { waitUntil: 'load' })
      const robots = await p
        .locator('meta[name="robots"]')
        .evaluateAll((l) => l.map((m) => m.content))
      check(
        `${route} ${expected ? 'carries' : 'does not carry'} noindex`,
        robots.some((r) => r.includes('noindex')) ===
          expected,
        robots
      )
    }
    await c.close()
  }

  // 12. Without WebGL the alert shows.
  {
    const nowebgl = await chromium.launch({
      channel: 'chromium',
      args: ['--disable-webgl']
    })
    const p = await (
      await nowebgl.newContext(VIEW)
    ).newPage()
    await p.goto(base, { waitUntil: 'load' })
    await sleep(1500)
    check(
      '--disable-webgl: the alert shows',
      (await p
        .getByRole('alert')
        .filter({ hasText: WEBGL_MESSAGE })
        .count()) === 1
    )
    await p.screenshot({
      path: path.join(out, 'no-webgl.png')
    })
    await nowebgl.close()
  }

  await browser.close()
  const failed = results.filter((r) => !r).length
  console.log(
    `${results.length - failed} passed, ${failed} failed`
  )
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
