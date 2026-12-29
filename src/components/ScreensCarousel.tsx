import React, { useEffect, useId, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'

type Slide = {
  src: string
  alt: string
  eyebrow: string
  title: string
  description: string
}

function wrapIndex(index: number, length: number) {
  return (index + length) % length
}

export default function ScreensCarousel({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0)
  const [rotationPaused, setRotationPaused] = useState<boolean | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocusWithin, setHasFocusWithin] = useState(false)
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
  const headingId = useId()
  const { copy } = useI18n()
  const carousel = copy.home.carousel
  const activeSlide = slides[active]
  const prefersReducedMotion = usePrefersReducedMotion()
  const userPaused = rotationPaused ?? prefersReducedMotion
  const isPaused = userPaused || isHovered || hasFocusWithin

  const goToPrevious = () => setActive((current) => wrapIndex(current - 1, slides.length))
  const goToNext = () => setActive((current) => wrapIndex(current + 1, slides.length))

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStart === null) return

    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - touchStart.x
    const deltaY = touch.clientY - touchStart.y

    if (Math.abs(deltaX) >= 44 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        goToPrevious()
      } else {
        goToNext()
      }
    }

    setTouchStart(null)
  }

  useEffect(() => {
    if (isPaused) return undefined

    const timer = window.setInterval(() => {
      setActive((current) => wrapIndex(current + 1, slides.length))
    }, 4300)

    return () => window.clearInterval(timer)
  }, [isPaused, slides.length])

  return (
    <section
      className="screenshots-shell"
      aria-labelledby={headingId}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHasFocusWithin(false)
        }
      }}
      onTouchStart={(event) => setTouchStart({ x: event.touches[0].clientX, y: event.touches[0].clientY })}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => setTouchStart(null)}
    >
      <div className="carousel-copy--top carousel-copy">
        <h2 id={headingId} className="heading">{carousel.heading}</h2>
        <br />
        <span className="carousel-copy__eyebrow">{activeSlide.eyebrow}</span>
        <h3 className="carousel-copy__title">{activeSlide.title}</h3>
      </div>

      <div className="screenshots-stage">
        {[-2, -1, 0, 1, 2].map((offset) => {
          const slide = slides[wrapIndex(active + offset, slides.length)]
          return (
            <button
              type="button"
              key={slide.src}
              className="carousel-slide"
              data-offset={offset}
              onClick={() => setActive(wrapIndex(active + offset, slides.length))}
              aria-label={`${carousel.showLabel} ${slide.title}. ${slide.alt}`}
              aria-current={offset === 0 ? 'true' : undefined}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                width="1149"
                height="2086"
                loading="lazy"
                decoding="async"
              />
            </button>
          )
        })}
      </div>

      <div className="carousel-copy--bottom carousel-copy">
        <p className="carousel-copy__description">{activeSlide.description}</p>
      </div>
      <p className="sr-only" aria-live={isPaused ? 'polite' : 'off'} aria-atomic="true">
        {`${active + 1} / ${slides.length}. ${activeSlide.title}`}
      </p>

      <div className="carousel-controls">
        <button
          type="button"
          className="carousel-button--left carousel-button"
          onClick={goToPrevious}
          aria-label={carousel.previousLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="carousel-dots" role="group" aria-label={carousel.navigationLabel}>
          {slides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              className={`carousel-dot${index === active ? ' is-active' : ''}`}
              onClick={() => setActive(index)}
              aria-label={`${carousel.goToLabel} ${index + 1}`}
              aria-current={index === active ? 'true' : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          className="carousel-button--right carousel-button"
          onClick={goToNext}
          aria-label={carousel.nextLabel}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="carousel-rotation"
          aria-label={userPaused ? carousel.playLabel : carousel.pauseLabel}
          onClick={() => setRotationPaused(!userPaused)}
        >
          {userPaused ? <Play aria-hidden="true" size={18} /> : <Pause aria-hidden="true" size={18} />}
        </button>
      </div>
    </section>
  )
}
