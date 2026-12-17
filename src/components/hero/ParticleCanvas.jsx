import { useEffect, useRef } from 'react'

/**
 * "Ingredient in Motion" — a lightweight canvas engine (no libraries).
 *  powder   : turmeric powder falling in slow motion + golden dust
 *  grains   : grains/dal streaming into the bowl, with bounce specks
 *  crystals : country-sugar crystals tumbling down, sparkles
 *  pour     : a golden oil stream pouring into the bowl, droplets + ripples
 * The emitter aims at `target` (bowl surface, in % of the canvas).
 */
class Engine {
  constructor(canvas) {
    this.c = canvas
    this.ctx = canvas.getContext('2d')
    this.parts = []
    this.dust = []
    this.ripples = []
    this.t = 0
    this.running = false
    this.raf = 0
    this.resize()
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const r = this.c.getBoundingClientRect()
    this.w = r.width
    this.h = r.height
    this.c.width = Math.max(1, Math.round(r.width * dpr))
    this.c.height = Math.max(1, Math.round(r.height * dpr))
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  setScene({ mode, colors, target }) {
    this.mode = mode
    this.colors = colors
    this.target = target
    this.parts = []
    this.ripples = []
    this.dust = Array.from({ length: mode === 'pour' ? 26 : 38 }, () => this.newDust(true))
  }
  get tx() { return (this.target.x / 100) * this.w }
  get ty() { return (this.target.y / 100) * this.h }
  get tw() { return (this.target.w / 100) * this.w }
  pick() { return this.colors[Math.floor(Math.random() * this.colors.length)] }
  newDust(anywhere) {
    return { x: Math.random() * this.w, y: anywhere ? Math.random() * this.h : this.h + 10, r: 0.6 + Math.random() * 1.8, vy: -(0.08 + Math.random() * 0.25), vx: (Math.random() - 0.5) * 0.12, a: Math.random() * Math.PI * 2, col: this.pick() }
  }
  spawn() {
    const m = this.mode
    if (m === 'pour') return
    const spread = m === 'powder' ? this.tw * 0.32 : m === 'crystals' ? this.tw * 0.26 : 7
    const x = this.tx + (Math.random() - 0.5) * spread * 2
    const base = { x, y: -12, vx: (Math.random() - 0.5) * (m === 'powder' ? 0.25 : 0.1), vy: m === 'powder' ? 0.35 + Math.random() * 0.5 : 0.6 + Math.random() * 0.6, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.05, col: this.pick(), life: 1 }
    if (m === 'powder') this.parts.push({ ...base, r: 0.8 + Math.random() * 2.6, kind: 'dot', alpha: 0.5 + Math.random() * 0.5 })
    else if (m === 'grains') this.parts.push({ ...base, r: 3 + Math.random() * 2.5, kind: 'grain' })
    else this.parts.push({ ...base, r: 2.5 + Math.random() * 3, kind: 'crystal' })
  }
  step(dt) {
    const k = dt / 16.67
    this.t += dt
    const surface = this.ty
    // emit
    const rate = this.mode === 'powder' ? 3 : this.mode === 'grains' ? 2 : this.mode === 'crystals' ? 1 : 0
    for (let i = 0; i < rate; i++) if (this.parts.length < 170 && Math.random() < 0.75) this.spawn()
    // physics
    const g = this.mode === 'powder' ? 0.004 : this.mode === 'crystals' ? 0.012 : 0.03
    for (const p of this.parts) {
      p.vy += g * k
      p.x += (p.vx + (this.mode === 'powder' ? Math.sin((this.t / 900) + p.y / 60) * 0.18 : 0)) * k
      p.y += p.vy * k
      p.rot += p.vr * k
      if (p.y >= surface - (this.mode === 'powder' ? Math.random() * 6 : 2)) {
        p.dead = true
        if (this.mode !== 'powder' && Math.random() < 0.35) this.parts.push({ x: p.x, y: surface - 2, vx: (Math.random() - 0.5) * 1.2, vy: -0.6 - Math.random() * 0.8, r: p.r * 0.5, kind: 'speck', col: p.col, life: 1, rot: 0, vr: 0 })
        if (this.mode === 'powder' && Math.random() < 0.1) this.parts.push({ x: p.x, y: surface - 4, vx: (Math.random() - 0.5) * 0.6, vy: -0.25, r: 6 + Math.random() * 8, kind: 'puff', col: p.col, life: 1, rot: 0, vr: 0 })
      }
      if (p.kind === 'speck') { p.life -= 0.035 * k; if (p.life <= 0) p.dead = true }
      if (p.kind === 'puff') { p.life -= 0.012 * k; p.r += 0.15 * k; if (p.life <= 0) p.dead = true }
    }
    this.parts = this.parts.filter((p) => !p.dead)
    // dust
    for (const d of this.dust) {
      d.x += d.vx * k
      d.y += d.vy * k
      d.a += 0.02 * k
      if (d.y < -10) Object.assign(d, this.newDust(false))
    }
    // ripples (pour)
    if (this.mode === 'pour') {
      if (Math.random() < 0.035 * k) this.ripples.push({ r: 4, life: 1 })
      for (const r of this.ripples) { r.r += 0.45 * k; r.life -= 0.008 * k }
      this.ripples = this.ripples.filter((r) => r.life > 0)
      if (Math.random() < 0.06 * k && this.parts.length < 40) this.parts.push({ x: this.tx + (Math.random() - 0.5) * 6, y: this.h * 0.05 + Math.random() * surface * 0.6, vx: (Math.random() - 0.5) * 0.15, vy: 0.9, r: 2 + Math.random() * 2, kind: 'drop', col: this.colors[0], life: 1, rot: 0, vr: 0 })
    }
  }
  draw() {
    const { ctx } = this
    ctx.clearRect(0, 0, this.w, this.h)
    // dust motes
    for (const d of this.dust) {
      ctx.globalAlpha = 0.25 + Math.sin(d.a) * 0.2
      ctx.fillStyle = d.col
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill()
    }
    ctx.globalAlpha = 1
    if (this.mode === 'pour') this.drawStream()
    for (const p of this.parts) {
      ctx.fillStyle = p.col
      if (p.kind === 'dot' || p.kind === 'speck' || p.kind === 'drop') {
        ctx.globalAlpha = (p.alpha ?? 1) * (p.kind === 'speck' ? p.life : 1)
        ctx.beginPath()
        if (p.kind === 'drop') ctx.ellipse(p.x, p.y, p.r * 0.8, p.r * 1.3, 0, 0, Math.PI * 2)
        else ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      } else if (p.kind === 'puff') {
        ctx.globalAlpha = p.life * 0.18
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      } else if (p.kind === 'grain') {
        ctx.globalAlpha = 1
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot)
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.25, p.r, 0, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-p.r * 0.35, -p.r * 0.35, p.r * 0.4, p.r * 0.25, 0, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      } else if (p.kind === 'crystal') {
        ctx.globalAlpha = 0.95
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot)
        ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.6); ctx.lineTo(p.r * 0.8, -p.r); ctx.lineTo(p.r, p.r * 0.7); ctx.lineTo(-p.r * 0.6, p.r); ctx.closePath(); ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-p.r * 0.3, -p.r * 0.5, p.r * 0.5, p.r * 0.25)
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  }
  drawStream() {
    const { ctx } = this
    const x0 = this.tx + this.tw * 0.04, y0 = -10, x1 = this.tx, y1 = this.ty
    const grad = ctx.createLinearGradient(0, y0, 0, y1)
    grad.addColorStop(0, this.colors[2] || this.colors[0])
    grad.addColorStop(1, this.colors[1] || this.colors[0])
    const wob = Math.sin(this.t / 420) * 3
    ctx.lineCap = 'round'
    ctx.strokeStyle = grad
    ctx.lineWidth = 9
    ctx.globalAlpha = 0.92
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + wob, y1 * 0.4, x1 - wob, y1 * 0.7, x1, y1); ctx.stroke()
    // moving highlight
    ctx.strokeStyle = 'rgba(255,248,220,.75)'
    ctx.lineWidth = 2
    ctx.setLineDash([18, 26])
    ctx.lineDashOffset = -this.t / 14
    ctx.beginPath(); ctx.moveTo(x0 - 2, y0); ctx.bezierCurveTo(x0 + wob - 2, y1 * 0.4, x1 - wob - 2, y1 * 0.7, x1 - 2, y1); ctx.stroke()
    ctx.setLineDash([])
    // ripples on the oil surface
    for (const r of this.ripples) {
      ctx.globalAlpha = r.life * 0.6
      ctx.strokeStyle = 'rgba(255,245,210,.9)'
      ctx.lineWidth = 1.4
      ctx.beginPath(); ctx.ellipse(x1, y1 + 2, r.r * 1.8, r.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke()
    }
    // splash glow
    ctx.globalAlpha = 0.35
    ctx.fillStyle = this.colors[2] || '#fff'
    ctx.beginPath(); ctx.ellipse(x1, y1 + 1, 14, 4, 0, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1
  }
  loop = (now) => {
    if (!this.running) return
    const dt = Math.min(48, now - (this.last || now))
    this.last = now
    this.step(dt)
    this.draw()
    this.raf = requestAnimationFrame(this.loop)
  }
  start() { if (this.running) return; this.running = true; this.last = 0; this.raf = requestAnimationFrame(this.loop) }
  stop() { this.running = false; cancelAnimationFrame(this.raf) }
}

export default function ParticleCanvas({ mode, colors, target, active, className }) {
  const ref = useRef(null)
  const engine = useRef(null)

  useEffect(() => {
    const e = new Engine(ref.current)
    engine.current = e
    const ro = new ResizeObserver(() => e.resize())
    ro.observe(ref.current)
    return () => { e.stop(); ro.disconnect() }
  }, [])

  useEffect(() => {
    engine.current?.setScene({ mode, colors, target })
  }, [mode, colors, target])

  useEffect(() => {
    const e = engine.current
    if (!e) return
    if (active) e.start()
    else e.stop()
  }, [active])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
