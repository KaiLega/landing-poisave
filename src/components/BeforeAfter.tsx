import React, { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'

export default function BeforeAfterSection() {
  const [position, setPosition] = useState(50)
  const { copy } = useI18n()
  const beforeAfter = copy.home.beforeAfter

  return (
    <section className="section">
      <div className="mx-auto px-4 max-w-6xl">
        <div className="section-copy section-copy--center">
          <span className="section-kicker">{beforeAfter.kicker}</span>
          <h2 className="heading">{beforeAfter.title}</h2>
          <p className="section-lead">{beforeAfter.lead}</p>
        </div>

        <div className="mt-12 before-after" style={{ '--comparison-position': `${position}%` } as React.CSSProperties}>
          <div className="before-after__layer before-after__layer--before">
            <img
              src="/img/before-after/before.png"
              alt={beforeAfter.beforeAlt}
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="before-after__layer before-after__layer--after">
            <img
              src="/img/before-after/after.png"
              alt={beforeAfter.afterAlt}
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div
            className="before-after__handle"
            aria-hidden="true"
            data-split={position > 0 && position < 100 ? '' : undefined}
          >
            <span>↔</span>
          </div>

          <input
            className="before-after__range"
            type="range"
            min="0"
            max="100"
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            aria-label={beforeAfter.rangeLabel}
          />
        </div>

        <div className="before-after__actions">
          <button type="button" className="btn btn-outline" aria-pressed={position === 0} onClick={() => setPosition(0)}>
            {beforeAfter.beforeLabel}
          </button>
          <button type="button" className="btn btn-outline" aria-pressed={position === 100} onClick={() => setPosition(100)}>
            {beforeAfter.afterLabel}
          </button>
        </div>

        <p className="before-after__closing">
          {beforeAfter.closing}
        </p>
      </div>
    </section>
  )
}
