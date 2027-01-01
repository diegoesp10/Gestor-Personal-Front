// Pinta los iconos de la app instalable y las imágenes de arranque del iPhone a partir de src/favicon.svg.
// Se lanza a mano cuando cambia el logotipo o hay un iPhone con otra pantalla: pnpm icons
// Usa Chrome sin ventana. Si no lo encuentra, indica su ruta en CHROME_PATH.
import {execFileSync} from 'node:child_process'
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {screens, startupImage} from '../build/startupImages.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const logo = readFileSync(join(root, 'src/favicon.svg'), 'utf8')
const NIGHT = '#1d1b3a'
// El mismo fondo que las pantallas de acceso (.access en style.css).
const ACCESS = `radial-gradient(120% 90% at 90% -10%, #5a49cf, transparent 62%), radial-gradient(90% 70% at 0 112%, #2f6f78, transparent 58%), ${NIGHT}`

// logo: lado del logotipo en píxeles. Los iconos no llevan transparencia: iOS la pinta de negro, y redondea él las esquinas.
const icon = (file, size, scale) => ({file: `icons/${file}.png`, width: size, height: size, logo: Math.round(size * scale), background: ACCESS})
const images = [
  icon('apple-touch-icon', 180, .66),
  icon('icon-192', 192, .66),
  icon('icon-512', 512, .66),
  // Android recorta el icono con la forma que quiere: solo es seguro el círculo central, del 80 %.
  icon('icon-maskable-512', 512, .56),
  ...screens.map(screen => ({...startupImage(screen), logo: 96 * screen.ratio, background: NIGHT})),
]

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(path => path && existsSync(path))
if (!chrome) throw new Error('No encuentro Chrome: indica su ruta en CHROME_PATH.')

const work = mkdtempSync(join(tmpdir(), 'gestor-iconos-'))
try {
  const page = join(work, 'icono.html')
  for (const {file, width, height, logo: side, background} of images) {
    // Con medidas fijas: la ventana de Chrome no baja de cierto ancho y centraría mal los iconos pequeños.
    writeFileSync(page, `<!doctype html><style>html{overflow:hidden}body{margin:0;width:${width}px;height:${height}px;display:grid;place-items:center;background:${background}}svg{width:${side}px;height:${side}px}</style>${logo}`)
    const output = join(root, 'public', file)
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(work, 'perfil')}`,
      `--window-size=${width},${height}`, `--screenshot=${output}`, pathToFileURL(page).href], {stdio: 'ignore'})
    const png = readFileSync(output)
    if (png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) throw new Error(`${file} no mide ${width}×${height}.`)
    console.log(`public/${file}`)
  }
} finally {
  rmSync(work, {recursive: true, force: true})
}
