'use client'
import { useEffect, useRef } from 'react'

const NODE_DEFS = [
  { label: 'RADIO',         orbit: 0.28, speed: 0.15,  size: 14, accent: true },
  { label: 'TV',            orbit: 0.30, speed: -0.12, size: 15, accent: true },
  { label: 'STREAMING',     orbit: 0.33, speed: 0.10,  size: 12, accent: false },
  { label: 'MONITOREO',     orbit: 0.26, speed: -0.09, size: 13, accent: true },
  { label: 'DETECCIÓN',     orbit: 0.36, speed: 0.08,  size: 12, accent: false },
  { label: 'FINGERPRINT',   orbit: 0.40, speed: -0.07, size: 11, accent: false },
  { label: 'EMISIÓN',       orbit: 0.44, speed: 0.11,  size: 11, accent: false },
  { label: 'VERIFICACIÓN',  orbit: 0.42, speed: -0.06, size: 12, accent: true },
  { label: 'EVIDENCIA',     orbit: 0.38, speed: 0.09,  size: 11, accent: false },
  { label: 'CAMPAÑA',       orbit: 0.46, speed: -0.08, size: 12, accent: false },
  { label: 'ANUNCIO',       orbit: 0.35, speed: 0.13,  size: 11, accent: false },
  { label: 'PAUTA',         orbit: 0.24, speed: -0.14, size: 14, accent: true },
  { label: '24/7',          orbit: 0.20, speed: 0.18,  size: 15, accent: true },
  { label: 'COBERTURA',     orbit: 0.48, speed: -0.05, size: 11, accent: false },
  { label: 'SCORE',         orbit: 0.32, speed: 0.07,  size: 10, accent: false },
]

const LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
  [0, 12], [1, 12], [3, 11], [4, 11],
  [6, 0], [7, 1], [8, 2], [9, 3], [10, 4], [11, 5],
  [12, 11], [6, 7], [8, 9], [10, 13],
  [14, 1], [13, 5], [7, 14],
]

interface Star {
  angle: number
  radius: number
  speed: number
  size: number
  alpha: number
  hue: number
  yStretch: number
}

interface GNode {
  x: number; y: number; vx: number; vy: number
  angle: number; orbit: number; speed: number
  label: string; size: number; accent: boolean
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function WordGalaxy() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouse = useRef({ x: -9999, y: -9999 })
  const rafId = useRef(0)
  const stars = useRef<Star[]>([])
  const nodes = useRef<GNode[]>([])
  const dim = useRef({ w: 0, h: 0 })
  const slow = useRef(false)
  const logoRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const cvs = canvasRef.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    slow.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Load logo image
    const logo = new Image()
    logo.src = '/publiaudit-logo.png'
    logo.onload = () => { logoRef.current = logo }

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const r = cvs!.getBoundingClientRect()
      dim.current = { w: r.width, h: r.height }
      cvs!.width = r.width * dpr
      cvs!.height = r.height * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedStars()
      seedNodes()
    }

    function seedStars() {
      const { w, h } = dim.current
      const scale = Math.min(w, h)
      const count = Math.min(3500, Math.floor(w * h / 160))
      stars.current = Array.from({ length: count }, () => {
        const distNorm = Math.pow(Math.random(), 0.45)
        return {
          angle: Math.random() * Math.PI * 2,
          radius: distNorm * scale * 0.52,
          speed: (0.0004 + Math.random() * 0.0012) * (Math.random() > 0.5 ? 1 : -1),
          size: 0.3 + Math.random() * 1.8,
          alpha: 0.2 + Math.random() * 0.6,
          hue: 190 + Math.random() * 30,
          yStretch: 0.55 + Math.random() * 0.15,
        }
      })
    }

    function seedNodes() {
      const { w, h } = dim.current
      const cx = w / 2, cy = h / 2
      const scale = Math.min(w, h)
      nodes.current = NODE_DEFS.map((d, i) => {
        const startAngle = (i / NODE_DEFS.length) * Math.PI * 2
        const x = cx + Math.cos(startAngle) * d.orbit * scale
        const y = cy + Math.sin(startAngle) * d.orbit * scale * 0.6
        return {
          x, y, vx: 0, vy: 0,
          angle: startAngle,
          orbit: d.orbit * scale,
          speed: d.speed,
          label: d.label, size: d.size, accent: d.accent,
        }
      })
    }

    resize()

    function onMove(e: MouseEvent) {
      const r = cvs!.getBoundingClientRect()
      mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    function onLeave() { mouse.current = { x: -9999, y: -9999 } }
    function onTouch(e: TouchEvent) {
      const r = cvs!.getBoundingClientRect()
      const t = e.touches[0]
      if (t) mouse.current = { x: t.clientX - r.left, y: t.clientY - r.top }
    }

    cvs.addEventListener('mousemove', onMove)
    cvs.addEventListener('mouseleave', onLeave)
    cvs.addEventListener('touchmove', onTouch, { passive: true })
    cvs.addEventListener('touchend', onLeave)
    window.addEventListener('resize', resize)

    let t = 0

    function frame() {
      t++
      const { w, h } = dim.current
      const cx = w / 2, cy = h / 2
      const mx = mouse.current.x, my = mouse.current.y
      const sp = slow.current ? 0.15 : 1

      ctx!.clearRect(0, 0, w, h)

      /* ── Center glow ── */
      const pulse = 0.7 + 0.3 * Math.sin(t * 0.008 * sp)
      const g1 = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.4)
      g1.addColorStop(0, `rgba(28,192,249,${0.08 * pulse})`)
      g1.addColorStop(0.3, `rgba(28,192,249,${0.03 * pulse})`)
      g1.addColorStop(1, 'transparent')
      ctx!.fillStyle = g1
      ctx!.fillRect(0, 0, w, h)

      // warm core glow
      const g2 = ctx!.createRadialGradient(cx, cy, 0, cx, cy, 70 * pulse)
      g2.addColorStop(0, `rgba(255,200,60,${0.06 * pulse})`)
      g2.addColorStop(1, 'transparent')
      ctx!.fillStyle = g2
      ctx!.fillRect(cx - 80, cy - 80, 160, 160)

      /* ── Mouse glow ── */
      if (mx > 0 && my > 0) {
        const mg = ctx!.createRadialGradient(mx, my, 0, mx, my, 140)
        mg.addColorStop(0, 'rgba(28,192,249,0.05)')
        mg.addColorStop(1, 'transparent')
        ctx!.fillStyle = mg
        ctx!.fillRect(mx - 140, my - 140, 280, 280)
      }

      /* ── Orbiting particles (galaxy) ── */
      for (const s of stars.current) {
        s.angle += s.speed * sp

        const x = cx + Math.cos(s.angle) * s.radius
        const y = cy + Math.sin(s.angle) * s.radius * s.yStretch

        const dx = x - mx, dy = y - my
        const dm = Math.sqrt(dx * dx + dy * dy)

        let a = s.alpha * (0.6 + 0.4 * Math.sin(t * 0.012 * sp + s.angle * 3))
        if (dm < 160) a = Math.min(1, a + (160 - dm) / 160 * 0.5)

        // brighter near center
        const distFromCenter = s.radius / (Math.min(w, h) * 0.52)
        const centerBoost = 1 - distFromCenter * 0.4
        a *= centerBoost

        ctx!.beginPath()
        ctx!.arc(x, y, s.size, 0, Math.PI * 2)
        ctx!.fillStyle = `hsla(${s.hue},80%,65%,${a})`
        ctx!.fill()
      }

      /* ── Logo in center ── */
      if (logoRef.current) {
        const logoW = 180
        const logoH = (logoRef.current.naturalHeight / logoRef.current.naturalWidth) * logoW
        ctx!.globalAlpha = 0.35 * pulse
        ctx!.filter = 'brightness(0) invert(1)'
        ctx!.drawImage(logoRef.current, cx - logoW / 2, cy - logoH / 2, logoW, logoH)
        ctx!.filter = 'none'
        ctx!.globalAlpha = 1
      }

      /* ── Nodes: orbital motion + mouse attraction ── */
      for (const n of nodes.current) {
        n.angle += n.speed * 0.0025 * sp

        const orbitX = cx + Math.cos(n.angle) * n.orbit
        const orbitY = cy + Math.sin(n.angle) * n.orbit * 0.6

        let pullX = 0, pullY = 0
        const dnx = mx - orbitX, dny = my - orbitY
        const dnm = Math.sqrt(dnx * dnx + dny * dny)
        if (dnm < 250 && dnm > 1) {
          const strength = (250 - dnm) / 250 * 40
          pullX = (dnx / dnm) * strength
          pullY = (dny / dnm) * strength
        }

        const gx = orbitX + pullX, gy = orbitY + pullY
        n.vx += (gx - n.x) * 0.035
        n.vy += (gy - n.y) * 0.035
        n.vx *= 0.86
        n.vy *= 0.86
        n.x += n.vx * sp
        n.y += n.vy * sp
      }

      /* ── Connection lines ── */
      for (const [i, j] of LINKS) {
        const a = nodes.current[i], b = nodes.current[j]
        if (!a || !b) continue

        const midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2
        const dm = Math.sqrt((mx - midX) ** 2 + (my - midY) ** 2)
        const pulseLn = 0.5 + 0.5 * Math.sin(t * 0.015 * sp + i * 0.9)
        let la = 0.04 + pulseLn * 0.03
        if (dm < 200) la += (200 - dm) / 200 * 0.18

        ctx!.beginPath()
        ctx!.moveTo(a.x, a.y)
        ctx!.lineTo(b.x, b.y)
        ctx!.strokeStyle = `rgba(28,192,249,${la})`
        ctx!.lineWidth = la > 0.12 ? 1 : 0.5
        ctx!.stroke()
      }

      /* ── Node labels ── */
      for (const n of nodes.current) {
        const dx = mx - n.x, dy = my - n.y
        const dm = Math.sqrt(dx * dx + dy * dy)
        const hover = dm < 120
        const na = hover ? 0.5 + (120 - dm) / 120 * 0.5 : 0.32

        if (hover) {
          const hg = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, 24)
          hg.addColorStop(0, `rgba(28,192,249,${(120 - dm) / 120 * 0.2})`)
          hg.addColorStop(1, 'transparent')
          ctx!.fillStyle = hg
          ctx!.fillRect(n.x - 24, n.y - 24, 48, 48)
        }

        const dr = hover ? 5 : 3.5
        ctx!.beginPath()
        ctx!.arc(n.x, n.y, dr, 0, Math.PI * 2)
        ctx!.fillStyle = n.accent
          ? `rgba(28,192,249,${na})`
          : `rgba(160,185,210,${na * 0.7})`
        ctx!.fill()

        if (hover && dm < 80) {
          ctx!.beginPath()
          ctx!.arc(n.x, n.y, 10, 0, Math.PI * 2)
          ctx!.strokeStyle = `rgba(28,192,249,${(80 - dm) / 80 * 0.3})`
          ctx!.lineWidth = 1.5
          ctx!.stroke()
        }

        ctx!.font = `${n.accent ? 700 : 600} ${n.size}px "Hanken Grotesk",system-ui,sans-serif`
        const tw = ctx!.measureText(n.label).width
        const px = 14, py = 7
        const pw = tw + px * 2, ph = n.size + py * 2
        const pillX = n.x + 14, pillY = n.y - ph / 2

        rrect(ctx!, pillX, pillY, pw, ph, 5)
        ctx!.fillStyle = `rgba(11,15,22,${hover ? 0.65 : 0.25})`
        ctx!.fill()
        ctx!.strokeStyle = `rgba(28,192,249,${hover ? 0.35 : 0.06})`
        ctx!.lineWidth = 0.8
        ctx!.stroke()

        ctx!.fillStyle = n.accent
          ? `rgba(28,192,249,${na})`
          : `rgba(180,200,220,${na * 0.8})`
        ctx!.textAlign = 'left'
        ctx!.textBaseline = 'middle'
        ctx!.fillText(n.label, pillX + px, n.y + 1)
      }

      rafId.current = requestAnimationFrame(frame)
    }

    frame()

    return () => {
      cancelAnimationFrame(rafId.current)
      cvs.removeEventListener('mousemove', onMove)
      cvs.removeEventListener('mouseleave', onLeave)
      cvs.removeEventListener('touchmove', onTouch)
      cvs.removeEventListener('touchend', onLeave)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  )
}
