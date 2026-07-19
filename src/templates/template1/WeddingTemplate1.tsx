import { useCallback, useEffect, useRef, useState } from 'react'
import './WeddingTemplate1.css'
import ScratchReveal from './ScratchReveal'

import coverPage from '../../assets/1. Cover Page Assests/1. Cover Page.png'
import section2Bg from "../../assets/2. Couple's Name Crad Assests/couples-background.png"
import dateBg from '../../assets/3. Date card Assests/3. Date reveal.png'
import venueBg from '../../assets/5. Venue Card Assests/5. Venue card.png'
import thankyouBg from '../../assets/7. Thankyou Card/7. Thankyou Card.png'

const GROOM_NAME = 'SWAROOP'
const BRIDE_NAME = 'RAKSHITA'

const VENUE_NAME = 'Shree Venkataramana Temple'
const VENUE_ADDRESS = 'Balegadde, Hosakuli, Karnataka'
const VENUE_MAP_URL = 'https://maps.app.goo.gl/xgWmiafHRD6JDCk9A'

const INVITE_LINES = [
  'Invite you to celebrate',
  'the joy of their engagement',
] as const

const DATE_LINES = [
  'Save the date',
  `${BRIDE_NAME} & ${GROOM_NAME}`,
  'Are getting engaged',
] as const

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function animateScrollTo(
  container: HTMLElement,
  targetTop: number,
  duration = 1100,
) {
  const startTop = container.scrollTop
  const distance = targetTop - startTop
  if (Math.abs(distance) < 1) return Promise.resolve()

  const startTime = performance.now()

  return new Promise<void>((resolve) => {
    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      container.scrollTop = startTop + distance * easeInOutCubic(progress)
      if (progress < 1) {
        requestAnimationFrame(step)
      } else {
        container.scrollTop = targetTop
        resolve()
      }
    }
    requestAnimationFrame(step)
  })
}

export default function WeddingTemplate1() {
  const containerRef = useRef<HTMLDivElement>(null)
  const couplesRef = useRef<HTMLElement>(null)
  const hasLeftCover = useRef(false)
  const isScrolling = useRef(false)
  const touchStartY = useRef<number | null>(null)
  const [couplesRevealed, setCouplesRevealed] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [coverState, setCoverState] = useState<'idle' | 'opening' | 'opened'>('idle')
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set())
  const [typedLines, setTypedLines] = useState(['', ''])
  const [typingLine, setTypingLine] = useState(-1)
  const [dateTypedLines, setDateTypedLines] = useState(['', '', ''])
  const [dateTypingLine, setDateTypingLine] = useState(-1)
  const [dateTypingDone, setDateTypingDone] = useState(false)
  const dateTypedOnce = useRef(false)

  const scrollToSectionIndex = useCallback(async (index: number) => {
    const container = containerRef.current
    if (!container || isScrolling.current) return

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>('[data-section]'),
    )
    const clamped = Math.max(0, Math.min(index, sections.length - 1))
    const target = sections[clamped]
    if (!target) return

    isScrolling.current = true
    await animateScrollTo(container, target.offsetTop, 1150)
    isScrolling.current = false

    const id = target.getAttribute('data-section')
    if (id) {
      setVisibleSections((prev) => {
        if (prev.has(id)) return prev
        const next = new Set(prev)
        next.add(id)
        return next
      })
    }
  }, [])

  const getCurrentSectionIndex = useCallback(() => {
    const container = containerRef.current
    if (!container) return 0
    const sections = Array.from(
      container.querySelectorAll<HTMLElement>('[data-section]'),
    )
    const mid = container.scrollTop + container.clientHeight * 0.35
    let current = 0
    sections.forEach((section, index) => {
      if (section.offsetTop <= mid) current = index
    })
    return current
  }, [])

  const handleOpen = useCallback(() => {
    if (coverState !== 'idle') return
    setCoverState('opening')
    hasLeftCover.current = false

    setTimeout(() => {
      setCoverState('opened')
      setIsUnlocked(true)
      setCouplesRevealed(true)

      requestAnimationFrame(() => {
        void scrollToSectionIndex(1)
      })
    }, 1300)
  }, [coverState, scrollToSectionIndex])

  useEffect(() => {
    if (!couplesRevealed) {
      setTypedLines(['', ''])
      setTypingLine(-1)
      return
    }

    let cancelled = false

    const run = async () => {
      await wait(950)
      if (cancelled) return

      const nextLines = ['', '']
      for (let lineIdx = 0; lineIdx < INVITE_LINES.length; lineIdx++) {
        if (cancelled) return
        setTypingLine(lineIdx)
        const full = INVITE_LINES[lineIdx]
        for (let i = 1; i <= full.length; i++) {
          if (cancelled) return
          nextLines[lineIdx] = full.slice(0, i)
          setTypedLines([...nextLines])
          await wait(42)
        }
        await wait(320)
      }
      if (!cancelled) setTypingLine(-1)
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [couplesRevealed])

  const dateSectionVisible = visibleSections.has('date')

  useEffect(() => {
    if (!dateSectionVisible || dateTypedOnce.current) return

    dateTypedOnce.current = true
    let cancelled = false

    const run = async () => {
      setDateTypingDone(false)
      setDateTypedLines(['', '', ''])
      await wait(400)
      if (cancelled) return

      const nextLines = ['', '', '']
      for (let lineIdx = 0; lineIdx < DATE_LINES.length; lineIdx++) {
        if (cancelled) return
        setDateTypingLine(lineIdx)
        const full = DATE_LINES[lineIdx]
        for (let i = 1; i <= full.length; i++) {
          if (cancelled) return
          nextLines[lineIdx] = full.slice(0, i)
          setDateTypedLines([...nextLines])
          await wait(lineIdx === 1 ? 50 : 38)
        }
        await wait(260)
      }
      if (!cancelled) {
        setDateTypingLine(-1)
        setDateTypingDone(true)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [dateSectionVisible])

  useEffect(() => {
    if (coverState === 'idle') {
      dateTypedOnce.current = false
      setDateTypedLines(['', '', ''])
      setDateTypingLine(-1)
      setDateTypingDone(false)
      setVisibleSections((prev) => {
        if (!prev.has('date')) return prev
        const next = new Set(prev)
        next.delete('date')
        return next
      })
    }
  }, [coverState])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !isUnlocked) return

    const onScroll = () => {
      const threshold = container.clientHeight * 0.45
      if (container.scrollTop > threshold) {
        hasLeftCover.current = true
        return
      }

      if (hasLeftCover.current && container.scrollTop < container.clientHeight * 0.2) {
        hasLeftCover.current = false
        setCoverState('idle')
        setCouplesRevealed(false)
        setIsUnlocked(false)
        container.scrollTo({ top: 0, behavior: 'auto' })
      }
    }

    const goNext = () => {
      void scrollToSectionIndex(getCurrentSectionIndex() + 1)
    }

    const goPrev = () => {
      void scrollToSectionIndex(getCurrentSectionIndex() - 1)
    }

    const onWheel = (e: WheelEvent) => {
      if (isScrolling.current) {
        e.preventDefault()
        return
      }
      if (Math.abs(e.deltaY) < 8) return
      e.preventDefault()
      if (e.deltaY > 0) goNext()
      else goPrev()
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current == null || isScrolling.current) return
      const target = e.target as HTMLElement | null
      if (target?.closest('.scratch-reveal')) {
        touchStartY.current = null
        return
      }
      const endY = e.changedTouches[0]?.clientY
      if (endY == null) return
      const delta = touchStartY.current - endY
      touchStartY.current = null
      if (Math.abs(delta) < 48) return
      if (delta > 0) goNext()
      else goPrev()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isScrolling.current) return
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        goNext()
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        goPrev()
      }
    }

    container.addEventListener('scroll', onScroll, { passive: true })
    container.addEventListener('wheel', onWheel, { passive: false })
    container.addEventListener('touchstart', onTouchStart, { passive: true })
    container.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      container.removeEventListener('scroll', onScroll)
      container.removeEventListener('wheel', onWheel)
      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isUnlocked, getCurrentSectionIndex, scrollToSectionIndex])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const sections = container.querySelectorAll<HTMLElement>('[data-section]')
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleSections((prev) => {
          const next = new Set(prev)
          let changed = false
          entries.forEach((entry) => {
            const id = entry.target.getAttribute('data-section')
            if (!id) return
            if (entry.isIntersecting) {
              if (!next.has(id)) {
                next.add(id)
                changed = true
              }
            }
          })
          return changed ? next : prev
        })
      },
      { root: container, threshold: 0.35 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isUnlocked])

  const coverClass = [
    'wedding-section cover-section',
    coverState === 'opening' ? 'cover-section--opening' : '',
    coverState === 'opened' ? 'cover-section--opened' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const templateClass = [
    'wedding-template',
    isUnlocked ? 'wedding-template--unlocked' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const isVisible = (id: string) => visibleSections.has(id)

  return (
    <div ref={containerRef} className={templateClass}>
      {/* Section 1 — Cover with door animation */}
      <section className={coverClass} data-section="cover">
        <div className="cover-doors">
          <div className="cover-door cover-door--left">
            <img src={coverPage} alt="" draggable={false} />
          </div>
          <div className="cover-door cover-door--right">
            <img src={coverPage} alt="" draggable={false} />
          </div>
        </div>

        <button
          className="cover-open-btn"
          onClick={handleOpen}
          disabled={coverState !== 'idle'}
          aria-label="Open invitation"
        />
      </section>

      {/* Section 2 — Couple invitation (single image + zoom) */}
      <section
        ref={couplesRef}
        className={`wedding-section couples-section${couplesRevealed ? ' couples-section--revealed' : ''}`}
        data-section="couples"
        aria-label="Couple invitation"
      >
        <img
          className="couples-bg"
          src={section2Bg}
          alt=""
          draggable={false}
        />
        <div className="couples-content">
          <p className="couples-intro gold-text">
            <span>Together</span>
            <span>with their families</span>
          </p>
          <h1 className="couple-name-large gold-emboss">{BRIDE_NAME}</h1>
          <div className="gold-divider">
            <span className="ampersand">&amp;</span>
          </div>
          <h1 className="couple-name-large gold-emboss">{GROOM_NAME}</h1>
          <p className="couples-invite gold-text" aria-label={INVITE_LINES.join(' ')}>
            {INVITE_LINES.map((line, index) => (
              <span
                key={line}
                className={`couples-invite__line${typingLine === index ? ' is-typing' : ''}`}
              >
                {typedLines[index]}
                {typingLine === index && <span className="type-caret" aria-hidden="true" />}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Section 3 — Save the date / engagement */}
      <section
        className={`wedding-section date-section${isVisible('date') ? ' is-visible' : ''}`}
        data-section="date"
        style={{ backgroundImage: `url(${dateBg})` }}
      >
        <div className="section-content date-content">
          <p
            className={`small-caps gold-text date-type-line${dateTypingLine === 0 ? ' is-typing' : ''}`}
            aria-label="Save the date"
          >
            {dateTypedLines[0]}
            {dateTypingLine === 0 && <span className="type-caret" aria-hidden="true" />}
          </p>
          <h1
            className={`couple-name gold-text date-type-line${dateTypingLine === 1 ? ' is-typing' : ''}`}
            aria-label={`${BRIDE_NAME} & ${GROOM_NAME}`}
          >
            {dateTypedLines[1]}
            {dateTypingLine === 1 && <span className="type-caret" aria-hidden="true" />}
          </h1>
          <div
            className={`gold-divider gold-divider--small date-divider${dateTypedLines[1] ? ' is-shown' : ''}`}
          />
          <p
            className={`small-caps gold-text date-type-line${dateTypingLine === 2 ? ' is-typing' : ''}`}
            aria-label="Are getting engaged"
          >
            {dateTypedLines[2]}
            {dateTypingLine === 2 && <span className="type-caret" aria-hidden="true" />}
          </p>
          <div className={`date-scratch-wrap${dateTypingDone ? ' is-shown' : ''}`}>
            <ScratchReveal revealText="09-08-2026" hint="Scratch to reveal" />
          </div>
        </div>
      </section>

      {/* Section 4 — Venue */}
      <section
        className={`wedding-section venue-section${isVisible('venue') ? ' is-visible' : ''}`}
        data-section="venue"
        style={{ backgroundImage: `url(${venueBg})` }}
      >
        <div className="venue-address-box">
          <p className="venue-location">
            {VENUE_NAME}
            <br />
            {VENUE_ADDRESS}
          </p>
        </div>
        <div className="venue-map-wrap">
          <a
            className="venue-map-box"
            href={VENUE_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open map for ${VENUE_NAME}, ${VENUE_ADDRESS}`}
          >
            MAP
          </a>
        </div>
      </section>

      {/* Section 5 — Thank you */}
      <section
        className="wedding-section thankyou-section"
        data-section="thankyou"
        style={{ backgroundImage: `url(${thankyouBg})` }}
        aria-label="Thank you"
      />
    </div>
  )
}
