/**
 * Namma Ooru Maligai — original artwork generator.
 *
 * Draws every product pack, bowl, category, combo, recipe, journal, hero and
 * storytelling image as SVG, then converts to WebP + AVIF (two widths each)
 * with sharp. All artwork is original and generated locally — no stock or
 * third-party images. Re-run with:  npm run assets
 *
 * Text is rendered with system fonts (macOS: Didot / Georgia / Tamil Sangam MN).
 * Generated files are committed under public/images so the app never depends
 * on this script at runtime.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { products } from '../src/data/products.js'
import { categories } from '../src/data/categories.js'
import { combos } from '../src/data/combos.js'
import { recipes } from '../src/data/recipes.js'
import { articles } from '../src/data/articles.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = join(ROOT, 'public')
const ONLY = process.argv[2] // optional filter: products|categories|combos|recipes|journal|story|hero|brand|ingredients

const C = {
  forest: '#34513B', deep: '#243D2B', cream: '#F8F4E8', ivory: '#FFFCF5', gold: '#D8A638',
  earth: '#80563D', sage: '#B9C5A5', terra: '#B66A50', ink: '#28352B', kraft: '#CDB083',
}
const SERIF = "Didot, 'Bodoni 72', Georgia, serif"
const SANS = "'Avenir Next', 'Helvetica Neue', Arial, sans-serif"
const TAMIL = "'Tamil Sangam MN', 'Noto Sans Tamil', sans-serif"

// ── utilities ──────────────────────────────────────────────────────────────
function rng(seed) {
  let a = 0
  for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const f = (x) => Math.max(0, Math.min(255, Math.round(x + amt * 255)))
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255)
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}
let uid = 0
const id = (p) => `${p}${++uid}`

async function out(svg, relBase, widths, { avif = true, alpha = false, jpg = false } = {}) {
  const base = join(PUB, relBase)
  await mkdir(dirname(base), { recursive: true })
  const buf = Buffer.from(svg)
  for (const w of widths) {
    const img = sharp(buf, { density: 144 }).resize({ width: w })
    await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(`${base}-${w}.webp`)
    if (avif) await img.clone().avif({ quality: 55, effort: 4 }).toFile(`${base}-${w}.avif`)
    if (jpg && !alpha) await img.clone().flatten({ background: C.cream }).jpeg({ quality: 84, mozjpeg: true }).toFile(`${base}-${w}.jpg`)
  }
}

// ── shared defs: paper grain + kolam ───────────────────────────────────────
const paperFilter = (fid) => `<filter id="${fid}" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.07 0"/>
  <feComposite in2="SourceGraphic" operator="in"/>
</filter>`

function kolam(x, y, size, color, opacity = 0.18) {
  // a small pulli kolam: 3x3 dots with looping strokes
  const s = size / 4
  let dots = ''
  for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) dots += `<circle cx="${x + i * s}" cy="${y + j * s}" r="${size / 60}" fill="${color}"/>`
  const c = x + 2 * s, m = y + 2 * s, r = s * 1.15
  return `<g opacity="${opacity}" fill="none" stroke="${color}" stroke-width="${size / 90}" stroke-linecap="round">
    ${dots}
    <path d="M${c} ${m - r * 1.7} C${c + r} ${m - r} ${c + r} ${m - r} ${c + r * 1.7} ${m} C${c + r} ${m + r} ${c + r} ${m + r} ${c} ${m + r * 1.7} C${c - r} ${m + r} ${c - r} ${m + r} ${c - r * 1.7} ${m} C${c - r} ${m - r} ${c - r} ${m - r} ${c} ${m - r * 1.7} Z"/>
    <circle cx="${c}" cy="${m}" r="${r * 0.55}"/>
    <path d="M${x + s * 0.4} ${y + s * 0.4} Q${c} ${m} ${x + size - s * 0.4} ${y + s * 0.4} M${x + s * 0.4} ${y + size - s * 0.4} Q${c} ${m} ${x + size - s * 0.4} ${y + size - s * 0.4}"/>
  </g>`
}

// ── brand mark ─────────────────────────────────────────────────────────────
function logoMark(x, y, s, { mono } = {}) {
  const k = s / 64
  const sun = mono ? C.gold : C.gold, roof = mono ? C.gold : C.terra, house = mono ? C.ivory : C.forest, leaf = mono ? C.sage : '#6E8B3D'
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <g stroke="${sun}" stroke-width="2.2" stroke-linecap="round">
      <line x1="32" y1="4" x2="32" y2="8"/><line x1="17" y1="10" x2="19.6" y2="13"/><line x1="47" y1="10" x2="44.4" y2="13"/>
      <line x1="9" y1="22" x2="13" y2="23"/><line x1="55" y1="22" x2="51" y2="23"/>
    </g>
    <circle cx="32" cy="25" r="11" fill="${sun}"/>
    <path d="M9 35 L32 18.5 L55 35 L51 35 L32 22 L13 35 Z" fill="${roof}"/>
    <path d="M14 35 L32 22.5 L50 35 Z" fill="${shade(roof, -0.08)}"/>
    <rect x="18" y="35" width="28" height="15" fill="${house}"/>
    <rect x="21" y="38" width="3" height="12" fill="${mono ? C.deep : C.cream}" opacity=".55"/>
    <rect x="40" y="38" width="3" height="12" fill="${mono ? C.deep : C.cream}" opacity=".55"/>
    <path d="M28.5 50 V44 a3.5 3.5 0 0 1 7 0 V50 Z" fill="${sun}"/>
    <path d="M19 57 C9 57 4 51 3 42 C12 42 18 48 19 57 Z" fill="${leaf}"/>
    <path d="M45 57 C55 57 60 51 61 42 C52 42 46 48 45 57 Z" fill="${leaf}"/>
    <rect x="12" y="50" width="40" height="3" rx="1.5" fill="${mono ? C.sage : C.earth}"/>
  </g>`
}

// ── grains ─────────────────────────────────────────────────────────────────
function grain(type, x, y, r, rand, c1, c2, extra = {}) {
  const rot = Math.round(rand() * 360)
  const col = rand() > 0.5 ? c1 : shade(c1, (rand() - 0.5) * 0.08)
  switch (type) {
    case 'split': {
      const w = 11 * r, h = 9 * r
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${w}" ry="${h}" fill="${col}"/><ellipse rx="${w * 0.92}" ry="${h * 0.86}" fill="${shade(col, 0.05)}"/><path d="M${-w * 0.6} ${h * 0.15} Q0 ${h * 0.45} ${w * 0.6} ${h * 0.15}" stroke="${c2}" stroke-width="${1.2 * r}" fill="none" opacity=".55"/><ellipse cx="${-w * 0.3}" cy="${-h * 0.35}" rx="${w * 0.3}" ry="${h * 0.18}" fill="#fff" opacity=".28"/>${extra.clay ? `<ellipse rx="${w * 0.9}" ry="${h * 0.8}" fill="${C.terra}" opacity="${0.25 + rand() * 0.35}"/>` : ''}</g>`
    }
    case 'lentil': {
      const w = 9 * r, h = 8 * r
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${w}" ry="${h}" fill="${col}"/><ellipse cx="${-w * 0.25}" cy="${-h * 0.3}" rx="${w * 0.35}" ry="${h * 0.2}" fill="#fff" opacity=".3"/></g>`
    }
    case 'whole': {
      const w = 10 * r, h = 6.5 * r
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${w}" ry="${h}" fill="${col}"/><ellipse rx="${w}" ry="${h}" fill="url(#gloss)"/><ellipse cx="${-w * 0.3}" cy="${-h * 0.35}" rx="${w * 0.35}" ry="${h * 0.2}" fill="#fff" opacity=".35"/>${extra.dark ? `<rect x="${-w * 0.35}" y="${h * 0.1}" width="${w * 0.5}" height="${1.6 * r}" rx="${0.8 * r}" fill="#EDE6D6" opacity=".8"/>` : ''}</g>`
    }
    case 'rice': {
      // long, slim unpolished grain with a faint bran groove
      const w = 11 * r, h = 3.6 * r
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${w}" ry="${h}" fill="${col}"/><ellipse rx="${w}" ry="${h}" fill="url(#gloss)"/><path d="M${-w * 0.75} 0 Q0 ${h * 0.35} ${w * 0.75} 0" stroke="${shade(c2, -0.1)}" stroke-width="${0.7 * r}" fill="none" opacity=".45"/><ellipse cx="${-w * 0.25}" cy="${-h * 0.4}" rx="${w * 0.45}" ry="${h * 0.22}" fill="#fff" opacity="${extra.dark ? 0.18 : 0.3}"/></g>`
    }
    case 'millet': {
      const rr = 3.6 * r
      return `<g transform="translate(${x} ${y})"><circle r="${rr}" fill="${col}"/><circle cx="${-rr * 0.3}" cy="${-rr * 0.35}" r="${rr * 0.35}" fill="#fff" opacity=".35"/><circle r="${rr}" fill="none" stroke="${c2}" stroke-width="${0.5 * r}" opacity=".5"/></g>`
    }
    case 'crystal': {
      const s = (3.5 + rand() * 3.5) * r
      const pts = Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + rand() * 0.6
        const d = s * (0.7 + rand() * 0.5)
        return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`
      }).join(' ')
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><polygon points="${pts}" fill="${col}"/><polygon points="${pts}" fill="#fff" opacity=".12" transform="scale(.5) translate(-2 -2)"/></g>`
    }
    case 'block': {
      const s = 26 * r
      return `<g transform="translate(${x} ${y})"><path d="M${-s} 0 L${-s * 0.75} ${s * 0.9} Q0 ${s * 1.15} ${s * 0.75} ${s * 0.9} L${s} 0 Z" fill="${shade(c1, -0.05)}"/><ellipse rx="${s}" ry="${s * 0.32}" fill="${c2}"/><ellipse rx="${s * 0.8}" ry="${s * 0.22}" fill="${c1}" opacity=".6"/><ellipse cx="${-s * 0.4}" cy="${s * 0.4}" rx="${s * 0.12}" ry="${s * 0.3}" fill="#fff" opacity=".08"/></g>`
    }
    case 'powder':
    default: {
      return `<circle cx="${x}" cy="${y}" r="${(1 + rand() * 1.8) * r}" fill="${rand() > 0.5 ? c1 : c2}" opacity="${0.6 + rand() * 0.4}"/>`
    }
  }
}

function grainField(type, cx, cy, rx, ry, count, rand, c1, c2, scale = 1, extra = {}) {
  const items = []
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const d = Math.sqrt(rand())
    items.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d])
  }
  items.sort((a, b) => a[1] - b[1])
  return items.map(([x, y]) => grain(type, x, y, scale, rand, c1, c2, extra)).join('')
}

const sharedDefs = () => `<radialGradient id="gloss" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>`

// ── packs ──────────────────────────────────────────────────────────────────
function splitName(p) {
  let main = p.name.replace('Cold-Pressed ', '').replace(' Powder', '')
  let pre = p.name.startsWith('Cold-Pressed') ? 'COLD-PRESSED' : ''
  if (main.startsWith('Erode ')) { pre = 'ERODE'; main = main.replace('Erode ', '') }
  if (p.slug === 'erode-special-turmeric') { pre = 'ERODE SPECIAL'; main = 'Turmeric' }
  return { pre, main }
}
const fit = (text, width, max, k = 0.56) => Math.min(max, width / (text.length * k))

function pouch(p, rand) {
  const v = p.visual, W = 320, H = 450
  const kraft = v.c1 === '#2E2925' ? '#D6BD92' : C.kraft
  const g = id('pg'), cl = id('cl')
  const { pre, main } = splitName(p)
  const nameSize = fit(main, 200, 40)
  const taSize = fit(p.nameTa, 190, 19, 0.62)
  const windowGrains = v.grain === 'crystal'
    ? grainField('crystal', 160, 300, 100, 50, 90, rand, v.c1, v.c2, 1.1)
    : v.grain === 'block'
      ? `${grain('block', 118, 290, 1, rand, v.c1, v.c2)}${grain('block', 200, 300, 0.9, rand, v.c1, v.c2)}${grain('block', 160, 318, 1, rand, v.c1, v.c2)}`
      : grainField(v.grain, 160, 300, 100, 48, v.grain === 'millet' ? 260 : v.grain === 'rice' ? 130 : 70, rand, v.c1, v.c2, v.grain === 'millet' ? 1.2 : 1.05, { clay: v.clay, dark: v.dark || v.c1 === '#2E2925' })
  const body = `M28 60 C22 180 20 300 28 404 C32 432 64 446 160 446 C256 446 288 432 292 404 C300 300 298 180 292 60 Z`
  let zig = 'M24 28'
  for (let i = 0; i <= 34; i++) zig += ` L${24 + i * 8} ${i % 2 ? 22 : 28}`
  return {
    W, H,
    svg: `<defs>
      <linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".18" stop-color="#fff" stop-opacity=".10"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset=".82" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
      <clipPath id="${cl}"><rect x="76" y="262" width="168" height="78" rx="39"/></clipPath>
    </defs>
    <path d="${body}" fill="${kraft}"/>
    <path d="${body}" fill="url(#${g})"/>
    <path d="${zig} L296 28 L296 64 L24 64 Z" fill="${shade(kraft, -0.04)}"/>
    <path d="M24 64 H296" stroke="${shade(kraft, -0.18)}" stroke-width="2"/>
    <g stroke="${shade(kraft, -0.12)}" stroke-width="1" opacity=".7"><path d="M24 40 H296 M24 48 H296 M24 56 H296"/></g>
    <circle cx="40" cy="82" r="4" fill="${shade(kraft, -0.25)}" opacity=".5"/>
    <path d="M40 420 Q160 438 280 420" stroke="${shade(kraft, -0.15)}" stroke-width="1.5" fill="none" opacity=".6"/>
    <rect x="46" y="104" width="228" height="262" rx="18" fill="${v.label}"/>
    <rect x="52" y="110" width="216" height="250" rx="14" fill="none" stroke="${C.gold}" stroke-width="1" opacity=".55"/>
    ${logoMark(140, 116, 40, { mono: true })}
    <text x="160" y="172" text-anchor="middle" font-family="${SANS}" font-size="10" letter-spacing="3" fill="${C.gold}" font-weight="600">NAMMA OORU MALIGAI</text>
    ${pre ? `<text x="160" y="194" text-anchor="middle" font-family="${SANS}" font-size="10" letter-spacing="2.5" fill="${C.sage}">${esc(pre)}</text>` : ''}
    <text x="160" y="${pre ? 226 : 214}" text-anchor="middle" font-family="${SERIF}" font-size="${nameSize}" fill="${C.ivory}">${esc(main)}</text>
    <text x="160" y="${pre ? 250 : 242}" text-anchor="middle" font-family="${TAMIL}" font-size="${taSize}" fill="${C.cream}" opacity=".9">${esc(p.nameTa)}</text>
    <g clip-path="url(#${cl})"><rect x="76" y="262" width="168" height="78" fill="${shade(v.c2, -0.1)}"/>${windowGrains}<rect x="76" y="262" width="168" height="78" fill="url(#${g})" opacity=".5"/></g>
    <rect x="76" y="262" width="168" height="78" rx="39" fill="none" stroke="${C.ivory}" stroke-width="2.5" opacity=".85"/>
    <text x="160" y="392" text-anchor="middle" font-family="${SANS}" font-size="9.5" letter-spacing="2.4" fill="${C.deep}" opacity=".7">FROM OUR SOIL TO YOUR KITCHEN</text>
    ${kolam(138, 400, 44, C.deep, 0.22)}`,
  }
}

function bottle(p) {
  const v = p.visual, W = 320, H = 470
  const lg = id('lq'), gl = id('gl')
  const { main } = splitName(p)
  const body = `M136 66 L184 66 L184 116 C184 142 252 150 252 194 L252 428 Q252 456 224 456 L96 456 Q68 456 68 428 L68 194 C68 150 136 142 136 116 Z`
  return {
    W, H,
    svg: `<defs>
      <linearGradient id="${lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(v.c1, 0.08)}"/><stop offset="1" stop-color="${v.c2}"/></linearGradient>
      <linearGradient id="${gl}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".15" stop-color="#fff" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".05"/><stop offset=".85" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    </defs>
    <path d="${body}" fill="#EEF0E6" opacity=".55"/>
    <path d="M70 176 C90 160 230 160 250 176 L252 428 Q252 456 224 456 L96 456 Q68 456 68 428 Z" fill="url(#${lg})" opacity=".95"/>
    <path d="${body}" fill="url(#${gl})"/>
    <rect x="88" y="190" width="10" height="230" rx="5" fill="#fff" opacity=".35"/>
    <rect x="80" y="232" width="160" height="176" rx="10" fill="#F3E7CC"/>
    <rect x="80" y="232" width="160" height="40" rx="10" fill="${v.label}"/>
    <rect x="80" y="258" width="160" height="14" fill="${v.label}"/>
    ${logoMark(146, 236, 28, { mono: true })}
    <text x="160" y="284" text-anchor="middle" font-family="${SANS}" font-size="8.5" letter-spacing="2.4" fill="${C.earth}" font-weight="600">COLD-PRESSED</text>
    <text x="160" y="${main.length > 12 ? 318 : 322}" text-anchor="middle" font-family="${SERIF}" font-size="${fit(main, 140, 30)}" fill="${C.deep}">${esc(main)}</text>
    <text x="160" y="348" text-anchor="middle" font-family="${TAMIL}" font-size="${fit(p.nameTa, 140, 17, 0.62)}" fill="${C.earth}">${esc(p.nameTa)}</text>
    <path d="M100 364 H220" stroke="${C.gold}" stroke-width="1"/>
    <text x="160" y="384" text-anchor="middle" font-family="${SANS}" font-size="8" letter-spacing="2" fill="${C.ink}" opacity=".7">MARACHEKKU STYLE</text>
    <text x="160" y="398" text-anchor="middle" font-family="${SANS}" font-size="7.5" letter-spacing="1.6" fill="${C.ink}" opacity=".55">NAMMA OORU MALIGAI</text>
    <rect x="128" y="20" width="64" height="50" rx="7" fill="${C.forest}"/>
    <rect x="128" y="56" width="64" height="8" fill="${C.gold}"/>
    <g stroke="${C.deep}" stroke-width="1.2" opacity=".6"><path d="M136 24 V52 M144 24 V52 M152 24 V52 M160 24 V52 M168 24 V52 M176 24 V52 M184 24 V52"/></g>`,
  }
}

function jar(p, rand) {
  const v = p.visual, W = 320, H = 420
  const lid = id('ld'), gl = id('jg')
  const { pre, main } = splitName(p)
  const ext = p.useType === 'external'
  let dots = ''
  for (let i = 0; i < 260; i++) dots += grain('powder', 44 + rand() * 232, 150 + rand() * 250, 1, rand, shade(v.c1, 0.06), v.c2)
  return {
    W, H,
    svg: `<defs>
      <linearGradient id="${lid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C25A"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="#9C7114"/></linearGradient>
      <linearGradient id="${gl}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".14" stop-color="#fff" stop-opacity=".3"/><stop offset=".26" stop-color="#fff" stop-opacity=".04"/><stop offset=".86" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
    </defs>
    <rect x="34" y="96" width="252" height="312" rx="40" fill="#F4F1E6" opacity=".6"/>
    <path d="M36 150 Q160 132 284 150 L284 370 Q284 406 248 406 L72 406 Q36 406 36 370 Z" fill="${v.c1}"/>
    ${dots}
    <rect x="34" y="96" width="252" height="312" rx="40" fill="url(#${gl})"/>
    <rect x="52" y="118" width="12" height="260" rx="6" fill="#fff" opacity=".35"/>
    <rect x="42" y="38" width="236" height="66" rx="14" fill="url(#${lid})"/>
    <g stroke="#9C7114" stroke-width="1.4" opacity=".55">${Array.from({ length: 22 }, (_, i) => `<line x1="${54 + i * 10}" y1="44" x2="${54 + i * 10}" y2="98"/>`).join('')}</g>
    <rect x="42" y="38" width="236" height="12" rx="6" fill="#fff" opacity=".25"/>
    <rect x="54" y="168" width="212" height="196" rx="16" fill="${v.label}"/>
    <rect x="60" y="174" width="200" height="184" rx="12" fill="none" stroke="${C.gold}" opacity=".6"/>
    ${logoMark(144, 180, 32, { mono: true })}
    <text x="160" y="226" text-anchor="middle" font-family="${SANS}" font-size="9.5" letter-spacing="2.6" fill="${C.gold}" font-weight="600">${esc(pre || 'ERODE GOLDEN')}</text>
    <text x="160" y="262" text-anchor="middle" font-family="${SERIF}" font-size="${fit(main, 180, 34)}" fill="${C.ivory}">${esc(main)}</text>
    <text x="160" y="288" text-anchor="middle" font-family="${TAMIL}" font-size="${fit(p.nameTa, 186, 16, 0.6)}" fill="${C.cream}">${esc(p.nameTa)}</text>
    <rect x="${ext ? 82 : 112}" y="306" width="${ext ? 156 : 96}" height="24" rx="12" fill="${ext ? C.cream : C.gold}"/>
    <text x="160" y="322" text-anchor="middle" font-family="${SANS}" font-size="9.5" letter-spacing="1.6" font-weight="700" fill="${ext ? C.terra : C.deep}">${ext ? 'EXTERNAL USE ONLY' : 'FOR COOKING'}</text>
    <text x="160" y="348" text-anchor="middle" font-family="${SANS}" font-size="7.5" letter-spacing="2" fill="${C.cream}" opacity=".75">NAMMA OORU MALIGAI</text>`,
  }
}

function packOf(p, seed = p.slug) {
  const rand = rng(seed)
  return p.visual.pack === 'bottle' ? bottle(p) : p.visual.pack === 'jar' ? jar(p, rand) : pouch(p, rand)
}
/** place a pack so its bottom-centre sits at (cx, by) with height h */
function placePack(p, cx, by, h, { shadow = true, rotate = 0 } = {}) {
  const pk = packOf(p)
  const k = h / pk.H
  const w = pk.W * k
  return `${shadow ? `<ellipse cx="${cx}" cy="${by - 4}" rx="${w * 0.42}" ry="${h * 0.035}" fill="#2B2116" opacity=".22" filter="url(#blur)"/>` : ''}
  <g transform="translate(${cx - w / 2} ${by - h}) rotate(${rotate} ${w / 2} ${h}) scale(${k})">${pk.svg}</g>`
}

// ── bowls ──────────────────────────────────────────────────────────────────
function bowl(cx, cy, r, p, rand, material = 'wood') {
  const v = p.visual
  const mat = { wood: ['#8A5A36', '#5E3B22'], clay: ['#B66A50', '#874632'], brass: ['#D9AE4E', '#9C7114'], steel: ['#D9DCD6', '#9EA39B'] }[material]
  const bg = id('bw')
  let content = ''
  const iry = r * 0.27, irx = r * 0.9
  if (v.grain === 'liquid') {
    content = `<ellipse cx="${cx}" cy="${cy}" rx="${irx}" ry="${iry}" fill="${v.c2}"/><ellipse cx="${cx}" cy="${cy + 2}" rx="${irx * 0.94}" ry="${iry * 0.86}" fill="${v.c1}"/><ellipse cx="${cx - irx * 0.3}" cy="${cy - iry * 0.3}" rx="${irx * 0.35}" ry="${iry * 0.18}" fill="#fff" opacity=".4"/><ellipse cx="${cx + irx * 0.2}" cy="${cy + iry * 0.2}" rx="${irx * 0.2}" ry="${iry * 0.08}" fill="#fff" opacity=".25"/>`
  } else if (v.grain === 'powder') {
    let dots = ''
    for (let i = 0; i < 220; i++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()); dots += grain('powder', cx + Math.cos(a) * irx * 0.85 * d, cy - r * 0.18 + Math.sin(a) * r * 0.32 * d, 1.2, rand, shade(v.c1, 0.08), v.c2) }
    content = `<ellipse cx="${cx}" cy="${cy}" rx="${irx}" ry="${iry}" fill="${v.c2}"/><path d="M${cx - irx} ${cy} C${cx - irx * 0.6} ${cy - r * 0.55} ${cx + irx * 0.6} ${cy - r * 0.55} ${cx + irx} ${cy} Z" fill="${v.c1}"/>${dots}<path d="M${cx - irx * 0.5} ${cy - r * 0.32} C${cx - irx * 0.2} ${cy - r * 0.42} ${cx + irx * 0.1} ${cy - r * 0.42} ${cx + irx * 0.3} ${cy - r * 0.36}" stroke="#fff" stroke-opacity=".25" stroke-width="${r * 0.05}" fill="none" stroke-linecap="round"/>`
  } else if (v.grain === 'block') {
    content = `<ellipse cx="${cx}" cy="${cy}" rx="${irx}" ry="${iry}" fill="${shade(v.c1, -0.05)}"/>${grain('block', cx - r * 0.35, cy - r * 0.12, r / 55, rand, v.c1, v.c2)}${grain('block', cx + r * 0.35, cy - r * 0.1, r / 60, rand, v.c1, v.c2)}${grain('block', cx, cy - r * 0.32, r / 52, rand, v.c1, v.c2)}`
  } else {
    const sc = v.grain === 'millet' ? r / 140 : r / 120
    const n = v.grain === 'millet' ? 700 : v.grain === 'crystal' ? 380 : v.grain === 'rice' ? 320 : 190
    content = `<ellipse cx="${cx}" cy="${cy}" rx="${irx}" ry="${iry}" fill="${shade(v.c2, -0.12)}"/><path d="M${cx - irx} ${cy} C${cx - irx * 0.6} ${cy - r * 0.5} ${cx + irx * 0.6} ${cy - r * 0.5} ${cx + irx} ${cy} Z" fill="${v.c2}"/>` +
      grainField(v.grain, cx, cy - r * 0.12, irx * 0.92, r * 0.3, n, rand, v.c1, v.c2, sc, { clay: v.clay, dark: v.dark || v.c1 === '#2E2925' })
  }
  return `<defs><linearGradient id="${bg}" x1="0" x2="1"><stop offset="0" stop-color="${mat[1]}"/><stop offset=".35" stop-color="${mat[0]}"/><stop offset=".6" stop-color="${shade(mat[0], 0.06)}"/><stop offset="1" stop-color="${mat[1]}"/></linearGradient></defs>
  <ellipse cx="${cx}" cy="${cy + r * 0.78}" rx="${r * 0.95}" ry="${r * 0.16}" fill="#2B2116" opacity=".22" filter="url(#blur)"/>
  <path d="M${cx - r} ${cy} C${cx - r} ${cy + r * 0.62} ${cx - r * 0.55} ${cy + r * 0.8} ${cx} ${cy + r * 0.8} C${cx + r * 0.55} ${cy + r * 0.8} ${cx + r} ${cy + r * 0.62} ${cx + r} ${cy} Z" fill="url(#${bg})"/>
  ${material === 'wood' ? `<g stroke="${mat[1]}" stroke-width="1.2" opacity=".35" fill="none"><path d="M${cx - r * 0.8} ${cy + r * 0.2} Q${cx} ${cy + r * 0.45} ${cx + r * 0.8} ${cy + r * 0.2}"/><path d="M${cx - r * 0.6} ${cy + r * 0.45} Q${cx} ${cy + r * 0.65} ${cx + r * 0.6} ${cy + r * 0.45}"/></g>` : ''}
  <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.32}" fill="${shade(mat[0], 0.05)}"/>
  ${content}
  <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.32}" fill="none" stroke="${shade(mat[0], 0.12)}" stroke-width="${r * 0.025}"/>`
}

function scatter(p, rand, x0, y0, x1, y1, n, s = 1) {
  const v = p.visual
  if (v.grain === 'liquid') return seeds(v.nut, rand, x0, y0, x1, y1, Math.ceil(n / 3), s)
  if (v.grain === 'powder') return `${turmericRoot(x0 + (x1 - x0) * 0.15, y1 - 10, 0.9 * s, -18)}${turmericRoot(x1 - (x1 - x0) * 0.2, y1 - 6, 0.75 * s, 22)}` + Array.from({ length: n * 3 }, () => grain('powder', x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0), 1.3 * s, rand, v.c1, v.c2)).join('')
  if (v.grain === 'block') return `${grain('block', x0 + 40, y1 - 30, 0.9 * s, rand, v.c1, v.c2)}${grain('block', x1 - 50, y1 - 20, 0.7 * s, rand, v.c1, v.c2)}`
  const items = Array.from({ length: n }, () => [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0)]).sort((a, b) => a[1] - b[1])
  const sc = (v.grain === 'millet' ? 1.6 : 1.3) * s
  return items.map(([x, y]) => grain(v.grain, x, y, sc, rand, v.c1, v.c2, { clay: v.clay, dark: v.dark || v.c1 === '#2E2925' })).join('')
}

function seeds(kind, rand, x0, y0, x1, y1, n, s = 1) {
  let o = ''
  for (let i = 0; i < n; i++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0), r = Math.round(rand() * 360)
    if (kind === 'groundnut') o += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="13" ry="9" fill="#E9C9A0"/><ellipse rx="13" ry="9" fill="url(#gloss)"/><path d="M-1 -8 Q2 0 -1 8" stroke="#C9A578" fill="none"/></g>`
    else if (kind === 'coconut') o += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-22 0 A22 22 0 0 1 22 0 L16 0 A16 16 0 0 0 -16 0 Z" fill="#6B4430"/><path d="M-16 0 A16 16 0 0 1 16 0 Z" fill="#FBF6EA"/></g>`
    else o += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="5" ry="3" fill="#F2E6C8"/><ellipse rx="5" ry="3" fill="url(#gloss)"/></g>`
  }
  return o
}

function turmericRoot(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-46 4 C-40 -12 -10 -14 10 -8 C26 -4 40 -10 50 -2 C58 6 46 16 34 12 C22 8 12 14 0 14 C-16 14 -40 22 -46 4 Z" fill="#B87A2E"/>
    <path d="M-10 -9 C-14 -24 -4 -34 6 -30 C14 -26 10 -14 6 -8 Z" fill="#A86C26"/>
    <path d="M24 -6 C28 -20 40 -22 44 -14 C46 -8 40 -4 36 -4 Z" fill="#A86C26"/>
    <g stroke="#7E5019" stroke-width="1.2" opacity=".55" fill="none"><path d="M-30 0 Q-28 8 -30 12 M-12 -6 Q-10 4 -12 12 M10 -6 Q12 4 10 12 M30 -4 Q32 4 30 10"/></g>
    <ellipse cx="48" cy="3" rx="6" ry="7" fill="#E39A1A"/><ellipse cx="48" cy="3" rx="3.5" ry="4.5" fill="#F2B02E"/>
  </g>`
}

const leaf = (x, y, s, rot, col = '#6E8B3D') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C18 -22 58 -22 80 0 C58 22 18 22 0 0 Z" fill="${col}"/><path d="M0 0 L80 0" stroke="${shade(col, -0.15)}" stroke-width="1.5"/></g>`

// ── frame ──────────────────────────────────────────────────────────────────
const frame = (w, h, inner, bg = C.cream) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>${sharedDefs()}<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>${paperFilter('paper')}
<radialGradient id="vign" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".12"/></radialGradient></defs>
${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/><rect width="${w}" height="${h}" fill="url(#vign)"/>` : ''}
${inner}
${bg ? `<rect width="${w}" height="${h}" filter="url(#paper)" fill="#fff"/>` : ''}
</svg>`

const tableTop = (w, h, y, col = '#E8DCC2') => `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="${col}"/><rect x="0" y="${y}" width="${w}" height="3" fill="#fff" opacity=".5"/>`

// ── product images ─────────────────────────────────────────────────────────
async function genProducts() {
  for (const p of products) {
    const cat = categories.find((c) => c.slug === p.category)
    const rand = rng(p.slug + 'scene')
    const dir = `images/products/${p.slug}`
    // main: pack on cream
    await out(frame(800, 800, `${kolam(560, 70, 180, C.earth, 0.08)}${placePack(p, 400, 690, p.visual.pack === 'jar' ? 500 : 560)}${scatter(p, rand, 120, 650, 680, 760, 16, 1)}`), `${dir}/main`, [400, 800])
    // bowl: ingredient close-up
    const mat = p.visual.clay ? 'clay' : p.visual.grain === 'liquid' ? 'brass' : p.category === 'erode-turmeric' ? 'brass' : 'wood'
    await out(frame(800, 800, `${tableTop(800, 800, 520, '#E6D6B8')}${kolam(40, 40, 160, C.earth, 0.1)}${bowl(400, 460, 260, p, rand, mat)}${scatter(p, rand, 80, 690, 720, 780, 14, 1.1)}${leaf(60, 640, 1.2, -30)}${leaf(690, 610, 1, 200, '#7F9A4C')}`, '#EFE6D2'), `${dir}/bowl`, [400, 800])
    // scene: pack + bowl on category colour
    await out(frame(800, 800, `${kolam(520, 40, 240, cat.theme.ink, 0.07)}${tableTop(800, 800, 600, shade(cat.theme.bg, -0.06))}${bowl(565, 590, 150, p, rand, mat)}${placePack(p, 300, 700, p.visual.pack === 'jar' ? 430 : 500)}${scatter(p, rand, 420, 700, 760, 780, 10, 1)}${leaf(40, 720, 1.1, -20)}`, cat.theme.bg), `${dir}/scene`, [400, 800])
    // pack: transparent cut-out for hero / box builder / combos
    const pk = packOf(p)
    await out(`<svg xmlns="http://www.w3.org/2000/svg" width="${pk.W}" height="${pk.H}" viewBox="0 0 ${pk.W} ${pk.H}"><defs>${sharedDefs()}</defs>${pk.svg}</svg>`, `${dir}/pack`, [240, 480], { alpha: true })
    process.stdout.write('.')
  }
  console.log(' products')
}

async function genCategories() {
  for (const c of categories) {
    const list = products.filter((p) => p.category === c.slug)
    const rand = rng(c.slug)
    const picks = list.length >= 3 ? [list[1], list[0], list[2]] : list
    const xs = picks.length === 1 ? [470] : picks.length === 2 ? [380, 560] : [330, 470, 610]
    const hs = picks.length === 3 ? [380, 440, 380] : [430, 430]
    const mat = c.slug === 'traditional-paruppu' ? 'clay' : c.slug === 'cold-pressed-oils' || c.slug === 'erode-turmeric' ? 'brass' : 'wood'
    const packs = picks.map((p, i) => placePack(p, xs[i], 540, (p.visual.pack === 'jar' ? 0.85 : 1) * hs[i])).join('')
    const svg = frame(800, 600, `${kolam(560, 20, 220, c.theme.ink, 0.08)}${tableTop(800, 600, 470, shade(c.theme.bg, -0.07))}${bowl(150, 450, 110, list[0], rand, mat)}${packs}${scatter(list[0], rand, 60, 540, 760, 590, 10, 0.9)}`, c.theme.bg)
    await out(svg, `images/categories/${c.slug}`, [400, 800])
  }
  console.log('categories')
}

async function genCombos() {
  for (const cb of combos) {
    const list = cb.items.map((i) => products.find((p) => p.slug === i.slug))
    const n = list.length
    const span = Math.min(560, 140 * n)
    const packs = list.map((p, i) => placePack(p, 400 - span / 2 + (span / Math.max(1, n - 1 || 1)) * i + (n === 1 ? span / 2 : 0), 470, (p.visual.pack === 'jar' ? 230 : 280) + (i % 2) * 20, { shadow: false })).join('')
    // kraft crate in front
    const crate = `<path d="M120 400 L680 400 L650 560 L150 560 Z" fill="#B98E5A"/><path d="M120 400 L680 400 L672 430 L128 430 Z" fill="#A27A49"/><g stroke="#8F6A3D" stroke-width="2" opacity=".5"><path d="M140 470 H660 M146 515 H654"/></g>${logoMark(372, 448, 56, { mono: false })}<text x="400" y="545" text-anchor="middle" font-family="${SANS}" font-size="13" letter-spacing="4" fill="${C.ivory}" font-weight="600">NAMMA OORU MALIGAI</text>`
    const svg = frame(800, 600, `${kolam(30, 30, 180, C.earth, 0.08)}${kolam(600, 20, 160, C.earth, 0.08)}${tableTop(800, 600, 520, '#E6D6B8')}<ellipse cx="400" cy="560" rx="300" ry="22" fill="#2B2116" opacity=".2" filter="url(#blur)"/>${packs}${crate}`, '#F1E7D2')
    await out(svg, `images/combos/${cb.slug}`, [400, 800])
  }
  console.log('combos')
}

async function genRecipes() {
  for (const r of recipes) {
    const rand = rng(r.slug)
    let garnish = ''
    for (let i = 0; i < 14; i++) garnish += leaf(330 + rand() * 140, 230 + rand() * 80, 0.25, rand() * 360, '#4E7A2E')
    const isDrink = r.course === 'Beverage'
    const dish = isDrink
      ? `<ellipse cx="400" cy="330" rx="150" ry="150" fill="#C9CCC4"/><ellipse cx="400" cy="330" rx="130" ry="130" fill="#E6E8E1"/><ellipse cx="400" cy="330" rx="92" ry="92" fill="#B4B8AE"/><ellipse cx="400" cy="330" rx="80" ry="80" fill="#C68B5A"/><ellipse cx="400" cy="330" rx="62" ry="62" fill="#D8A878"/><path d="M360 320 q20 -18 40 0 t40 0" stroke="#F3E2C6" stroke-width="4" fill="none" opacity=".8"/>`
      : `<ellipse cx="400" cy="340" rx="230" ry="200" fill="#5E8A3A" transform="rotate(-14 400 340)"/><path d="M190 400 L610 280" stroke="#3E6A25" stroke-width="4"/><ellipse cx="400" cy="330" rx="150" ry="150" fill="#B8BDB4"/><ellipse cx="400" cy="330" rx="136" ry="136" fill="#DCDFD8"/><ellipse cx="400" cy="330" rx="118" ry="118" fill="${r.color}"/><ellipse cx="400" cy="330" rx="118" ry="118" fill="url(#gloss)"/>${grainField('millet', 400, 330, 100, 100, 120, rand, shade(r.color, 0.12), shade(r.color, -0.1), 1.4)}${garnish}`
    const svg = frame(800, 600, `<rect width="800" height="600" fill="#8A5A36"/><g stroke="#6E4628" stroke-width="2" opacity=".5">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 70 + 20} Q400 ${i * 70 + 40} 800 ${i * 70 + 15}"/>`).join('')}</g>${dish}${turmericRoot(130, 520, 0.9, -20)}${leaf(620, 120, 1.1, 30)}${leaf(660, 160, 0.9, 70, '#7F9A4C')}${seeds('groundnut', rand, 560, 470, 720, 560, 6, 1)}`, null)
    await out(svg, `images/recipes/${r.slug}`, [400, 800])
  }
  console.log('recipes')
}

async function genJournal() {
  for (const a of articles) {
    const rand = rng(a.slug)
    const list = a.products.map((s) => products.find((p) => p.slug === s)).slice(0, 3)
    const packs = list.map((p, i) => placePack(p, 640 + i * 170, 640, (p.visual.pack === 'jar' ? 290 : 340) - i * 20)).join('')
    const svg = frame(1200, 750, `${kolam(60, 60, 260, C.ivory, 0.25)}${kolam(380, 380, 200, C.ivory, 0.15)}${tableTop(1200, 750, 580, shade(a.color, -0.12))}${bowl(330, 560, 160, list[0], rand, 'wood')}${packs}${scatter(list[0], rand, 120, 650, 1100, 730, 16, 1.1)}${leaf(80, 640, 1.4, -20)}`, shade(a.color, 0.22))
    await out(svg, `images/journal/${a.slug}`, [600, 1200])
  }
  console.log('journal')
}

// ── storytelling ───────────────────────────────────────────────────────────
async function genStory() {
  const W = 1600, H = 1000
  const sky = (a, b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#F6D78A" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.gold}"/>`
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${C.deep}"><path d="M-4 0 Q-2 -120 6 -220 L12 -220 Q6 -120 4 0 Z"/>${[-70, -35, 0, 35, 70, 110, -110].map((r) => `<path d="M8 -220 Q${60 * Math.cos((r * Math.PI) / 180)} ${-260 + 30 * Math.sin((r * Math.PI) / 180)} ${110 * Math.cos(((r - 90) * Math.PI) / 180) + 8} ${-220 + 70 * Math.sin(((r - 90) * Math.PI) / 180) + 40} Q40 -215 8 -214 Z" opacity=".9"/>`).join('')}</g>`

  const rand = rng('story')
  // 1 soil
  let rows = ''
  for (let i = 0; i < 16; i++) rows += `<path d="M${-200 + i * 40} ${H} Q${700 + i * 10} ${640 + i * 4} ${W + 100} ${600 + i * 6}" stroke="#6E4A2E" stroke-width="${2 + i * 0.5}" fill="none" opacity=".35"/>`
  const soil = `${sky('#F7E6BC', '#F3D9A4')}${sun(1180, 330, 110)}
    <path d="M0 520 Q300 420 640 480 T1600 440 V1000 H0 Z" fill="#B9C5A5"/>
    <path d="M0 600 Q400 520 900 580 T1600 560 V1000 H0 Z" fill="#8FA673"/>
    ${palm(220, 560, 1.1)}${palm(330, 590, 0.8)}${palm(1420, 540, 1)}
    <path d="M0 680 Q500 600 1000 660 T1600 650 V1000 H0 Z" fill="#8A5A36"/>
    <path d="M0 760 Q600 690 1600 740 V1000 H0 Z" fill="#6E4628"/>
    ${rows}
    ${Array.from({ length: 40 }, () => leaf(rand() * W, 700 + rand() * 260, 0.35 + rand() * 0.25, -70 - rand() * 40, rand() > 0.5 ? '#6E8B3D' : '#88A453')).join('')}`
  // 2 harvest — winnowing basket (muram) with grains + turmeric roots + sacks
  const pTur = products.find((p) => p.slug === 'erode-cooking-turmeric'), pToor = products.find((p) => p.slug === 'toor-dal'), pRagi = products.find((p) => p.slug === 'finger-millet'), pFox = products.find((p) => p.slug === 'foxtail-millet')
  const sack = (x, y, s, col, p) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120 0 C-130 -160 -100 -260 -80 -280 L80 -280 C100 -260 130 -160 120 0 Z" fill="${col}"/><path d="M-80 -280 C-60 -300 60 -300 80 -280 C60 -262 -60 -262 -80 -280 Z" fill="${shade(col, -0.15)}"/>${grainField(p.visual.grain, 0, -284, 70, 14, 120, rand, p.visual.c1, p.visual.c2, 1.4)}<g stroke="${shade(col, -0.12)}" stroke-width="2" opacity=".5">${Array.from({ length: 8 }, (_, i) => `<path d="M-110 ${-i * 34} H110"/>`).join('')}</g></g>`
  const harvest = `${sky('#EFE2C6', '#E4D2AE')}${kolam(80, 60, 300, C.earth, 0.12)}${kolam(1250, 80, 260, C.earth, 0.1)}
    <rect y="700" width="${W}" height="300" fill="#C9A877"/><rect y="700" width="${W}" height="4" fill="#fff" opacity=".4"/>
    ${sack(260, 820, 1.1, '#D9C49A', pToor)}${sack(1340, 830, 1.15, '#CDB083', pRagi)}
    <g transform="translate(800 690)"><ellipse rx="420" ry="150" fill="#2B2116" opacity=".18" filter="url(#blur)" cy="60"/><path d="M-400 -10 Q-380 120 0 150 Q380 120 400 -10 Q0 -120 -400 -10 Z" fill="#C49A5C"/><g stroke="#9C7140" stroke-width="3" opacity=".6">${Array.from({ length: 16 }, (_, i) => `<path d="M${-380 + i * 50} -30 Q${-380 + i * 50} 60 ${-370 + i * 48} 130"/>`).join('')}</g><path d="M-400 -10 Q0 -120 400 -10" stroke="#8A6236" stroke-width="10" fill="none"/>
    ${grainField('millet', -60, 20, 260, 60, 900, rand, pFox.visual.c1, pFox.visual.c2, 1.8)}</g>
    ${turmericRoot(560, 900, 1.6, -12)}${turmericRoot(1020, 920, 1.4, 16)}${turmericRoot(800, 950, 1.2, 4)}
    ${grainField('powder', 800, 930, 260, 30, 200, rand, pTur.visual.c1, pTur.visual.c2, 2)}`
  // 3 tradition — marachekku illustration
  const pOil = products.find((p) => p.slug === 'cold-pressed-gingelly-oil')
  const tradition = `${sky('#E9E4CF', '#DCD6B8')}${sun(1350, 220, 70)}
    <rect y="760" width="${W}" height="240" fill="#B98E5A"/><rect y="760" width="${W}" height="6" fill="#fff" opacity=".3"/>
    <path d="M0 760 Q200 700 420 730 T900 720 T1600 700 V760 H0 Z" fill="#9AAE80"/>
    <g transform="translate(700 760)">
      <ellipse cx="0" cy="10" rx="260" ry="40" fill="#2B2116" opacity=".25" filter="url(#blur)"/>
      <path d="M-170 0 L-140 -300 L140 -300 L170 0 Z" fill="#7A4E2C"/>
      <g stroke="#5E3B22" stroke-width="4" opacity=".5"><path d="M-150 -80 H150 M-155 -160 H155 M-145 -240 H145"/></g>
      <ellipse cx="0" cy="-300" rx="140" ry="34" fill="#8A5A36"/><ellipse cx="0" cy="-300" rx="110" ry="24" fill="${pOil.visual.c2}"/>
      ${seeds('sesame', rand, -100, -318, 100, -290, 40, 1.4)}
      <rect x="-22" y="-560" width="44" height="290" rx="20" fill="#9C6A3E" transform="rotate(8)"/>
      <rect x="-20" y="-500" width="640" height="34" rx="17" fill="#8A5A36" transform="rotate(-6)"/>
      <path d="M150 -60 Q220 -60 230 -10" stroke="${pOil.visual.c1}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M230 -10 Q232 60 232 120" stroke="${pOil.visual.c1}" stroke-width="8" stroke-linecap="round" opacity=".9"/>
      <g transform="translate(232 150)"><path d="M-70 -20 Q-80 60 0 70 Q80 60 70 -20 Z" fill="#D9AE4E"/><ellipse cy="-20" rx="70" ry="18" fill="#E9C25A"/><ellipse cy="-20" rx="58" ry="13" fill="${pOil.visual.c1}"/></g>
    </g>
    ${seeds('groundnut', rand, 120, 820, 520, 960, 22, 1.6)}${seeds('coconut', rand, 1100, 840, 1480, 960, 7, 2)}`
  // 4 packaging — shelf of packs
  const show = ['toor-dal', 'cold-pressed-groundnut-oil', 'erode-cooking-turmeric', 'little-millet', 'karupatti', 'cold-pressed-gingelly-oil', 'mannukattina-paruppu'].map((s) => products.find((p) => p.slug === s))
  const packaging = `<rect width="${W}" height="${H}" fill="#F1E7D2"/>${kolam(100, 80, 300, C.earth, 0.1)}${kolam(1220, 60, 300, C.earth, 0.1)}
    <rect y="760" width="${W}" height="240" fill="#E2D2B2"/><rect x="60" y="750" width="${W - 120}" height="26" rx="6" fill="#8A5A36"/>
    ${show.map((p, i) => placePack(p, 190 + i * 205, 752, p.visual.pack === 'jar' ? 330 : p.visual.pack === 'bottle' ? 420 : 400)).join('')}
    ${logoMark(760, 830, 80)}<text x="800" y="950" text-anchor="middle" font-family="${SERIF}" font-size="42" fill="${C.deep}">Namma Ooru Maligai</text>`
  // 5 kitchen
  const kitchen = `<rect width="${W}" height="${H}" fill="#F6EFDF"/>
    <rect x="980" y="110" width="460" height="380" rx="16" fill="#CFE0E8"/><rect x="980" y="110" width="460" height="380" rx="16" fill="none" stroke="#FFFCF5" stroke-width="18"/><path d="M1210 110 V490 M980 300 H1440" stroke="#FFFCF5" stroke-width="12"/>
    <path d="M1000 470 Q1100 360 1180 470 Z" fill="#88A453"/><path d="M1240 470 Q1320 320 1420 470 Z" fill="#6E8B3D"/>
    <rect x="80" y="330" width="760" height="18" rx="6" fill="#8A5A36"/>
    ${['erode-cooking-turmeric', 'nattu-sakkarai', 'foxtail-millet', 'cold-pressed-coconut-oil'].map((s, i) => { const p = products.find((x) => x.slug === s); return placePack(p, 170 + i * 190, 330, p.visual.pack === 'bottle' ? 250 : 220, { shadow: false }) }).join('')}
    <rect y="700" width="${W}" height="300" fill="#2F4A35"/><rect y="680" width="${W}" height="40" fill="#E9DFC8"/><rect y="716" width="${W}" height="8" fill="#000" opacity=".1"/>
    <g transform="translate(560 690)"><ellipse rx="190" ry="26" cy="6" fill="#000" opacity=".2" filter="url(#blur)"/><path d="M-160 -150 L-150 0 Q0 20 150 0 L160 -150 Z" fill="#9EA39B"/><rect x="-175" y="-170" width="350" height="26" rx="13" fill="#C4C8C0"/><path d="M-200 -110 h40 M160 -110 h40" stroke="#7F847C" stroke-width="12" stroke-linecap="round"/>
    ${[0, 1, 2].map((i) => `<path d="M${-60 + i * 60} -190 q-20 -40 0 -80 t0 -80" stroke="#fff" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/>`).join('')}</g>
    ${bowl(1080, 640, 110, products.find((p) => p.slug === 'toor-dal'), rand, 'steel')}
    ${placePack(products.find((p) => p.slug === 'cold-pressed-gingelly-oil'), 1330, 690, 300)}
    ${leaf(300, 640, 1.2, -40)}${leaf(340, 650, 0.9, -80, '#88A453')}`

  const scenes = { soil, harvest, tradition, packaging, kitchen }
  for (const [k, inner] of Object.entries(scenes)) await out(frame(W, H, inner, null), `images/storytelling/${k}`, [800, 1600])
  console.log('storytelling')
}

// ── hero posters (static fallbacks / OG) ────────────────────────────────────
async function genHero() {
  const scenes = [
    ['turmeric', '#F2DB98', ['erode-cooking-turmeric', 'erode-special-turmeric', 'kasturi-turmeric']],
    ['oils', '#D9DFBF', ['cold-pressed-gingelly-oil', 'cold-pressed-groundnut-oil', 'cold-pressed-coconut-oil']],
    ['millets', '#EADCC0', ['foxtail-millet', 'little-millet', 'finger-millet']],
    ['dal', '#CDD7BC', ['moong-dal', 'toor-dal', 'urad-dal']],
    ['sweeteners', '#E6CDB0', ['karupatti', 'nattu-sakkarai']],
    ['paruppu', '#DDB59E', ['mannukattina-paruppu']],
  ]
  for (const [k, bg, slugs] of scenes) {
    const list = slugs.map((s) => products.find((p) => p.slug === s))
    const rand = rng(k)
    const n = list.length
    const xs = n === 1 ? [600] : n === 2 ? [520, 700] : [430, 600, 770]
    const packs = list.map((p, i) => placePack(p, xs[i], 800, (p.visual.pack === 'jar' ? 0.82 : 1) * (i === Math.floor(n / 2) ? 560 : 470))).join('')
    const mat = k === 'paruppu' ? 'clay' : k === 'oils' || k === 'turmeric' ? 'brass' : 'wood'
    const svg = frame(1200, 900, `${kolam(820, 40, 320, C.deep, 0.07)}${tableTop(1200, 900, 760, shade(bg, -0.07))}${bowl(200, 760, 150, list[0], rand, mat)}${packs}${scatter(list[0], rand, 80, 820, 1140, 890, 18, 1.2)}${leaf(1080, 800, 1.3, 200)}`, bg)
    await out(svg, `images/hero/${k}-poster`, [600, 1200])
  }
  console.log('hero')
}

// ── brand: logo, favicon, icons, OG ─────────────────────────────────────────
async function genBrand() {
  await mkdir(join(PUB, 'logo'), { recursive: true })
  const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${logoMark(0, 0, 64)}</svg>`
  await writeFile(join(PUB, 'logo/mark.svg'), mark)
  await writeFile(join(PUB, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="14" fill="${C.cream}"/>${logoMark(4, 4, 56)}</svg>`)
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 96" width="420" height="96">${logoMark(0, 8, 80)}<text x="96" y="50" font-family="${SERIF}" font-size="34" fill="${C.deep}">Namma Ooru Maligai</text><text x="98" y="80" font-family="${TAMIL}" font-size="18" fill="${C.earth}">நம்ம ஊரு மளிகை</text></svg>`
  await writeFile(join(PUB, 'logo/logo-full.svg'), full)
  const icon = (s, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><rect width="${s}" height="${s}" fill="${C.cream}"/>${logoMark(pad, pad, s - pad * 2)}</svg>`
  await mkdir(join(PUB, 'icons'), { recursive: true })
  for (const [s, pad, name] of [[180, 22, 'apple-touch-icon'], [192, 24, 'icon-192'], [512, 64, 'icon-512'], [512, 104, 'icon-maskable-512']]) await sharp(Buffer.from(icon(s, pad))).png().toFile(join(PUB, `icons/${name}.png`))
  // Open Graph default (1200x630 JPG for broad compatibility)
  const og = frame(1200, 630, `${kolam(40, 40, 220, C.earth, 0.1)}${tableTop(1200, 630, 520, '#E6D6B8')}
    ${['erode-cooking-turmeric', 'cold-pressed-gingelly-oil', 'toor-dal'].map((s, i) => { const p = products.find((x) => x.slug === s); return placePack(p, [720, 900, 1075][i], 560, p.visual.pack === 'jar' ? 270 : 340) }).join('')}
    ${logoMark(80, 120, 96)}
    <text x="80" y="300" font-family="${SERIF}" font-size="64" fill="${C.deep}">Namma Ooru</text><text x="80" y="370" font-family="${SERIF}" font-size="64" fill="${C.deep}">Maligai</text>
    <text x="82" y="420" font-family="${TAMIL}" font-size="26" fill="${C.earth}">நம்ம ஊரு மளிகை</text>
    <text x="82" y="470" font-family="${SANS}" font-size="22" letter-spacing="3" fill="${C.forest}">FROM OUR SOIL TO YOUR KITCHEN</text>`)
  await out(og, 'images/og/og-default', [1200], { avif: false, jpg: true })
  console.log('brand')
}

// ── hero ingredient sprites (inline-able SVG files) ─────────────────────────
async function genIngredients() {
  const dir = join(PUB, 'images/ingredients')
  await mkdir(dir, { recursive: true })
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${sharedDefs()}</defs>${body}</svg>`
  const rand = rng('ing')
  const files = {
    'turmeric-root': svg(120, 70, turmericRoot(60, 38, 1, 0)),
    groundnut: svg(60, 40, `<g transform="translate(30 20)"><path d="M-24 0 C-24 -14 -8 -16 -2 -8 C4 -16 24 -14 24 0 C24 14 4 16 -2 8 C-8 16 -24 14 -24 0 Z" fill="#D6B07A"/><g stroke="#B48A55" stroke-width="1" opacity=".7"><path d="M-18 -6 L-10 6 M-12 -9 L-4 4 M6 -8 L14 6 M12 -10 L20 2"/></g><path d="M-24 0 C-24 -14 -8 -16 -2 -8 C4 -16 24 -14 24 0 C24 14 4 16 -2 8 C-8 16 -24 14 -24 0 Z" fill="url(#gloss)"/></g>`),
    peanut: svg(40, 30, `<g transform="translate(20 15)"><ellipse rx="14" ry="10" fill="#E9C9A0"/><ellipse rx="14" ry="10" fill="url(#gloss)"/><path d="M-1 -9 Q2 0 -1 9" stroke="#C9A578" fill="none"/></g>`),
    coconut: svg(80, 50, `<g transform="translate(40 40)"><path d="M-36 0 A36 36 0 0 1 36 0 L28 0 A28 28 0 0 0 -28 0 Z" fill="#6B4430"/><path d="M-28 0 A28 28 0 0 1 28 0 Z" fill="#FBF6EA"/><path d="M-28 0 A28 28 0 0 1 28 0" stroke="#E8E0CC" stroke-width="3" fill="none"/></g>`),
    sesame: svg(16, 12, `<ellipse cx="8" cy="6" rx="7" ry="4.2" fill="#F2E6C8"/><ellipse cx="8" cy="6" rx="7" ry="4.2" fill="url(#gloss)"/>`),
    'black-sesame': svg(16, 12, `<ellipse cx="8" cy="6" rx="7" ry="4.2" fill="#3A3330"/><ellipse cx="8" cy="6" rx="7" ry="4.2" fill="url(#gloss)"/>`),
    'millet-grain': svg(14, 14, grain('millet', 7, 7, 1.6, rand, '#E3C77A', '#C7A957')),
    'ragi-grain': svg(14, 14, grain('millet', 7, 7, 1.6, rand, '#8B4A3A', '#6E3829')),
    'millet-stalk': svg(80, 160, `<path d="M40 160 Q44 90 38 20" stroke="#A88A4E" stroke-width="3" fill="none"/>${Array.from({ length: 60 }, (_, i) => grain('millet', 40 + Math.sin(i) * (8 + (i % 5)) , 20 + i * 1.6, 1.2, rand, '#E3C77A', '#C7A957')).join('')}`),
    'toor-dal': svg(30, 26, grain('split', 15, 13, 1.2, rand, '#E7B43E', '#C98F22')),
    'moong-dal': svg(30, 26, grain('split', 15, 13, 1.2, rand, '#EFD674', '#D6B84E')),
    'green-gram': svg(30, 22, grain('whole', 15, 11, 1.2, rand, '#6E8B3D', '#557030')),
    'black-gram': svg(30, 22, grain('whole', 15, 11, 1.2, rand, '#2E2925', '#4A423B', { dark: true })),
    'sugar-crystal': svg(20, 20, grain('crystal', 10, 10, 1.3, rand, '#C08A52', '#8A5A2B')),
    karupatti: svg(70, 60, grain('block', 35, 22, 1.2, rand, '#4A2E1F', '#6B4430')),
    'clay-dal': svg(30, 26, grain('split', 15, 13, 1.2, rand, '#C99A52', '#A0603F', { clay: true })),
    'curry-leaf': svg(90, 40, leaf(5, 20, 1, 0, '#4E7A2E')),
    leaf: svg(90, 40, leaf(5, 20, 1, 0, '#6E8B3D')),
  }
  for (const [k, v] of Object.entries(files)) await writeFile(join(dir, `${k}.svg`), v)
  // pattern tile
  await mkdir(join(PUB, 'images/patterns'), { recursive: true })
  await writeFile(join(PUB, 'images/patterns/kolam.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">${kolam(10, 10, 140, '#80563D', 1)}</svg>`)
  console.log('ingredients')
}

const jobs = { brand: genBrand, ingredients: genIngredients, products: genProducts, categories: genCategories, combos: genCombos, recipes: genRecipes, journal: genJournal, story: genStory, hero: genHero }
for (const [k, fn] of Object.entries(jobs)) if (!ONLY || ONLY === k) await fn()
console.log('done')
