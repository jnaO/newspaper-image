// Renders app/_icon/apple-icon.src.svg to app/apple-icon.png (180x180, opaque).
// usage: node render-apple-icon.cjs
// Needs the playwright package (NODE_PATH or a local install) and its chromium.
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const app = path.join(__dirname, '..', 'app')
const SIZE = 180
const PAPER = '#efeadf'

;(async () => {
  const svg = fs
    .readFileSync(
      path.join(app, '_icon', 'apple-icon.src.svg'),
      'utf8'
    )
    .replace(
      '<svg ',
      `<svg width="${SIZE}" height="${SIZE}" `
    )
  const browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width: SIZE, height: SIZE },
    deviceScaleFactor: 1
  })
  await page.setContent(
    `<!doctype html><body style="margin:0;background:${PAPER}">${svg}</body>`
  )
  await page.screenshot({
    path: path.join(app, 'apple-icon.png'),
    omitBackground: false
  })
  await browser.close()
})()
