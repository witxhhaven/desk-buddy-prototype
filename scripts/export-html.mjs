// Builds the prototype as ONE self-contained HTML file (scripts, styles and fonts inlined)
// that opens straight from disk. Output: export/Desk-Buddy-prototype.html (git-ignored).
import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const tmp = 'export/.build'
rmSync('export', { recursive: true, force: true })
execSync(`npx vite build --outDir ${tmp} --emptyOutDir`, {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: './', VITE_ROUTER: 'hash' },
})

const assets = join(tmp, 'assets')
const files = readdirSync(assets)
const read = (f) => readFileSync(join(assets, f))
const js = files.find((f) => f.endsWith('.js'))
const cssFile = files.find((f) => f.endsWith('.css'))

// Fonts referenced from the CSS become data URIs.
let css = read(cssFile).toString()
for (const f of files.filter((f) => f.endsWith('.woff2'))) {
  css = css.split(`./${f}`).join(`data:font/woff2;base64,${read(f).toString('base64')}`)
  css = css.split(`/assets/${f}`).join(`data:font/woff2;base64,${read(f).toString('base64')}`)
}

const favicon = readFileSync(join(tmp, 'favicon.svg')).toString('base64')
let html = readFileSync(join(tmp, 'index.html'), 'utf8')
html = html
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${favicon}" />`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module" crossorigin src="[^"]*"><\/script>/, '')
  // Run after the #root element exists, since an inline module still runs in place.
  .replace('</body>', () => `<script type="module">${read(js).toString().replace(/<\/script/g, '<\\/script')}</script>\n</body>`)

mkdirSync('export', { recursive: true })
writeFileSync('export/Desk-Buddy-prototype.html', html)
rmSync(tmp, { recursive: true, force: true })
console.log(`Exported: export/Desk-Buddy-prototype.html (${Math.round(html.length / 1024)} KB)`)
