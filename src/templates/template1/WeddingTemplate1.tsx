import { useCallback, useEffect, useRef, useState } from 'react'
import './WeddingTemplate1.css'
import ScratchReveal from './ScratchReveal'

import coverPage from '../../assets/1. Cover Page Assests/1. Cover Page.png'
import section2Bg from "../../assets/2. Couple's Name Crad Assests/couples-background.png"
import dateBg from '../../assets/3. Date card Assests/3. Date reveal.png'
import eventsBg from '../../assets/4. Events Card Assests/4. Events card without icons.png'
import haldiIcon from '../../assets/4. Events Card Assests/Haldi icon.png'
import mehendiIcon from '../../assets/4. Events Card Assests/Mehendi Icon.png'
import sangeetIcon from '../../assets/4. Events Card Assests/Sngeet icon.png'
import weddingIcon from '../../assets/4. Events Card Assests/Wedding icon.png'
import receptionIcon from '../../assets/4. Events Card Assests/Reception icon.png'
import venueBg from '../../assets/5. Venue Card Assests/5. Venue card.png'
import galleryBg from '../../assets/6. Gallery Card Assests/6. Gallery Card without frames.png'
import galleryFrame from '../../assets/6. Gallery Card Assests/Frame without text.png'
import thankyouBg from '../../assets/7. Thankyou Card/7. Thankyou Card.png'

const GROOM_NAME = 'SWAROOP'
const BRIDE_NAME = 'RAKSHITA'

const EVENTS = [
  { name: 'HALDI', date: '14 FEB 2027', icon: haldiIcon, side: 'left' as const, delay: '0.1s' },
  { name: 'MEHENDI', date: '14 FEB 2027', icon: mehendiIcon, side: 'right' as const, delay: '0.2s' },
  { name: 'SANGEET', date: '14 FEB 2027', icon: sangeetIcon, side: 'left' as const, delay: '0.3s' },
  { name: 'WEDDING', date: '15 FEB 2027', icon: weddingIcon, side: 'right' as const, delay: '0.4s' },
  { name: 'RECEPTION', date: '16 FEB 2027', icon: receptionIcon, side: 'left' as const, delay: '0.5s' },
]

const VENUE_NAME = 'Shree Venkataramana Temple'
const VENUE_ADDRESS = 'Balegadde, Hosakuli, Karnataka'
const VENUE_MAP_URL = 'https://maps.app.goo.gl/xgWmiafHRD6JDCk9A'

export default function WeddingTemplate1() {
  const containerRef = useRef<HTMLDivElement>(null)
  const couplesRef = useRef<HTMLElement>(null)
  const hasLeftCover = useRef(false)
  const [couplesRevealed, setCouplesRevealed] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [coverState, setCoverState] = useState<'idle' | 'opening' | 'opened'>('idle')
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set())
  const [galleryPhotos, setGalleryPhotos] = useState<(string | null)[]>([
    null,
    null,
    null,
    null,
  ])

  const handleOpen = useCallback(() => {
    if (coverState !== 'idle') return
    setCoverState('opening')
    hasLeftCover.current = false

    setTimeout(() => {
      setCoverState('opened')
      setIsUnlocked(true)
      setCouplesRevealed(true)

      requestAnimationFrame(() => {
        couplesRef.current?.scrollIntoView({ behavior: 'smooth' })
      })
    }, 1300)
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

    container.addEventListener('scroll', onScroll, { passive: true })
    return () => container.removeEventListener('scroll', onScroll)
  }, [isUnlocked])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const sections = container.querySelectorAll<HTMLElement>('[data-section]')
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleSections((prev) => {
          const next = new Set(prev)
          entries.forEach((entry) => {
            const id = entry.target.getAttribute('data-section')
            if (!id) return
            if (entry.isIntersecting) {
              next.add(id)
            }
          })
          return next
        })
      },
      { root: container, threshold: 0.45 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isUnlocked])

  const handlePhotoUpload = (index: number, file: File) => {
    const url = URL.createObjectURL(file)
    setGalleryPhotos((prev) => {
      const next = [...prev]
      if (next[index]) URL.revokeObjectURL(next[index]!)
      next[index] = url
      return next
    })
  }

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
          <p className="couples-invite gold-text">
            <span>Invite you to celebrate</span>
            <span>the joy of their engagement</span>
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
          <p className="small-caps gold-text">Save the date</p>
          <h1 className="couple-name gold-text">
            {BRIDE_NAME} &amp; {GROOM_NAME}
          </h1>
          <div className="gold-divider gold-divider--small" />
          <p className="small-caps gold-text">Are getting engaged</p>
          <ScratchReveal revealText="09-08-2026" hint="Scratch to reveal" />
        </div>
      </section>

      {/* Section 4 — Events timeline */}
      <section
        className={`wedding-section events-section${isVisible('events') ? ' is-visible' : ''}`}
        data-section="events"
        style={{ backgroundImage: `url(${eventsBg})` }}
      >
        <h2 className="section-title gold-text">Events</h2>
        <div className="events-timeline">
          {EVENTS.map((event) => (
            <div
              key={event.name}
              className={`event-item event-item--${event.side}`}
              style={{ '--delay': event.delay } as React.CSSProperties}
            >
              <div className="event-icon-wrap">
                <img src={event.icon} alt={event.name} />
              </div>
              <div className="event-details">
                <h3>{event.name}</h3>
                <p>{event.date}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5 — Venue */}
      <section
        className={`wedding-section venue-section${isVisible('venue') ? ' is-visible' : ''}`}
        data-section="venue"
        style={{ backgroundImage: `url(${venueBg})` }}
      >
        <div className="venue-panel">
          <p className="venue-location">
            {VENUE_NAME}
            <br />
            {VENUE_ADDRESS}
          </p>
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

      {/* Section 6 — Memories gallery */}
      <section
        className={`wedding-section gallery-section${isVisible('gallery') ? ' is-visible' : ''}`}
        data-section="gallery"
        style={{ backgroundImage: `url(${galleryBg})` }}
      >
        <h2 className="section-title gold-text">Memories</h2>
        <div className="gallery-grid">
          {galleryPhotos.map((photo, index) => (
            <label key={index} className="gallery-frame">
              <img
                className="gallery-frame-border"
                src={galleryFrame}
                alt=""
                draggable={false}
              />
              {photo ? (
                <img className="gallery-photo" src={photo} alt={`Memory ${index + 1}`} />
              ) : (
                <div className="gallery-placeholder">
                  <span className="camera-icon">📷</span>
                  <span>Upload your photo</span>
                </div>
              )}
              <input
                className="gallery-input"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handlePhotoUpload(index, file)
                }}
              />
            </label>
          ))}
        </div>
      </section>

      {/* Section 7 — Thank you */}
      <section
        className="wedding-section thankyou-section"
        data-section="thankyou"
        style={{ backgroundImage: `url(${thankyouBg})` }}
        aria-label="Thank you"
      />
    </div>
  )
}
