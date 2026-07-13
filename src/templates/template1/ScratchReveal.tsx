import { useCallback, useEffect, useRef, useState } from 'react'

type ScratchRevealProps = {
  revealText: string
  hint?: string
  className?: string
}

export default function ScratchReveal({
  revealText,
  hint = 'Scratch to reveal',
  className = '',
}: ScratchRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const scratching = useRef(false)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [showHint, setShowHint] = useState(true)

  const paintCover = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const rect = wrap.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.floor(rect.width))
    const height = Math.max(1, Math.floor(rect.height))

    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, '#c9a227')
    gradient.addColorStop(0.35, '#e8d48b')
    gradient.addColorStop(0.65, '#b8860b')
    gradient.addColorStop(1, '#8a6d1d')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)

    // Subtle foil texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * width
      const y = Math.random() * height
      ctx.fillRect(x, y, 1.5, 1.5)
    }

    ctx.fillStyle = 'rgba(20, 40, 28, 0.55)'
    ctx.font = `600 ${Math.max(11, width * 0.045)}px Cinzel, Georgia, serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(hint.toUpperCase(), width / 2, height / 2)
  }, [hint])

  useEffect(() => {
    paintCover()
    const onResize = () => {
      if (!revealed) paintCover()
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [paintCover, revealed])

  const getPoint = (e: PointerEvent | React.PointerEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const scratchAt = (x: number, y: number) => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(28, canvas.clientWidth * 0.14)
    ctx.shadowBlur = 8
    ctx.shadowColor = 'rgba(0,0,0,0.35)'

    const prev = lastPoint.current
    ctx.beginPath()
    if (prev) {
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(x, y)
    } else {
      ctx.moveTo(x, y)
      ctx.lineTo(x + 0.1, y)
    }
    ctx.stroke()

    // Soft circular fade at tip
    const soft = ctx.createRadialGradient(x, y, 0, x, y, ctx.lineWidth * 0.55)
    soft.addColorStop(0, 'rgba(0,0,0,1)')
    soft.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = soft
    ctx.beginPath()
    ctx.arc(x, y, ctx.lineWidth * 0.55, 0, Math.PI * 2)
    ctx.fill()

    lastPoint.current = { x, y }
    setShowHint(false)
  }

  const checkRevealProgress = () => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const { width, height } = canvas
    const sample = ctx.getImageData(0, 0, width, height).data
    let transparent = 0
    const step = 16
    let checked = 0

    for (let i = 3; i < sample.length; i += 4 * step) {
      checked++
      if (sample[i] < 40) transparent++
    }

    if (checked > 0 && transparent / checked > 0.52) {
      setRevealed(true)
      // Fade remaining cover smoothly
      const fade = () => {
        const c = canvas.getContext('2d')
        if (!c) return
        c.globalCompositeOperation = 'destination-out'
        c.fillStyle = 'rgba(0,0,0,0.18)'
        c.fillRect(0, 0, canvas.width, canvas.height)
        requestAnimationFrame(() => {
          c.clearRect(0, 0, canvas.width, canvas.height)
        })
      }
      fade()
    }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (revealed) return
    e.preventDefault()
    e.stopPropagation()
    scratching.current = true
    canvasRef.current?.setPointerCapture(e.pointerId)
    const point = getPoint(e)
    if (point) {
      lastPoint.current = null
      scratchAt(point.x, point.y)
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!scratching.current || revealed) return
    e.preventDefault()
    e.stopPropagation()
    const point = getPoint(e)
    if (point) scratchAt(point.x, point.y)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    scratching.current = false
    lastPoint.current = null
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    checkRevealProgress()
  }

  return (
    <div
      ref={wrapRef}
      className={`scratch-reveal${revealed ? ' scratch-reveal--done' : ''} ${className}`.trim()}
    >
      <div className="scratch-reveal__prize" aria-hidden={!revealed && showHint}>
        <span className="scratch-reveal__date">{revealText}</span>
      </div>
      <canvas
        ref={canvasRef}
        className="scratch-reveal__canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{ opacity: revealed ? 0 : 1, pointerEvents: revealed ? 'none' : 'auto' }}
      />
      {showHint && !revealed && (
        <p className="scratch-reveal__hint" aria-hidden="true">
          {hint}
        </p>
      )}
    </div>
  )
}
