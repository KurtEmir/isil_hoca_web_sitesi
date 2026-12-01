'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import ArrowIcon from '@/components/ArrowIcon'

function PlayMark() {
  return (
    <span className="mtile__play" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
    </span>
  )
}

function EntryVisual({ entry, sizes, placeholder }) {
  if (entry.image) {
    return (
      <Image
        src={entry.image.src}
        alt=""
        fill
        unoptimized={entry.image.remote}
        className="mtile__img"
        sizes={sizes}
      />
    )
  }
  return (
    <span className="mtile__type" aria-hidden="true">
      <span className="mtile__mark">{entry.mark}</span>
      {placeholder && <span className="mtile__placeholder">{placeholder}</span>}
    </span>
  )
}

function Tile({ entry, featured, labels, onOpen }) {
  const showPlaceholder = featured && !entry.videoId ? labels.placeholder : ''
  return (
    <article className={`mtile${featured ? ' mtile--featured grid-12' : ''}`}>
      <div className={`mtile__media${entry.image ? '' : ' mtile__media--type'}`}>
        <EntryVisual
          entry={entry}
          placeholder={showPlaceholder}
          sizes={featured ? '(max-width: 1024px) 100vw, 60vw' : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'}
        />
        {entry.videoId && <PlayMark />}
        {featured && labels.badge && <p className="media__badge">{labels.badge}</p>}
      </div>
      <div className="mtile__body">
        <h3 className="mtile__title">
          <button type="button" className="mtile__open" aria-haspopup="dialog" onClick={onOpen}>
            {entry.title}
          </button>
        </h3>
        {entry.meta && <p className="mtile__meta">{entry.meta}</p>}
        {featured && entry.description && <p className="mtile__desc">{entry.description}</p>}
      </div>
    </article>
  )
}

export default function MediaGallery({ featured, press, labels }) {
  const dialogRef = useRef(null)
  const [active, setActive] = useState(null)

  const entries = [featured, ...press].filter(Boolean)
  const entry   = active === null ? null : entries[active]

  useEffect(() => {
    const dialog = dialogRef.current
    if (entry && dialog && !dialog.open) dialog.showModal()
  }, [entry])

  const close = () => dialogRef.current?.close()
  const pressOffset = featured ? 1 : 0

  return (
    <>
      {featured && (
        <Tile entry={featured} featured labels={labels} onOpen={() => setActive(0)} />
      )}

      {press.length > 0 && (
        <div className="media__press">
          {labels.listTitle && <h3 className="t-subhead">{labels.listTitle}</h3>}
          <ul className="mtiles" role="list">
            {press.map((p, i) => (
              <li key={i}>
                <Tile entry={p} labels={labels} onOpen={() => setActive(i + pressOffset)} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="mmodal"
        aria-labelledby="mmodal-title"
        onClose={() => setActive(null)}
        onClick={e => { if (e.target === dialogRef.current) close() }}
      >
        {entry && (
          <div className="mmodal__panel">
            <div className="mmodal__bar">
              <p className="mmodal__meta">{entry.meta}</p>
              <button type="button" className="mmodal__close" onClick={close} aria-label={labels.close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true" focusable="false">
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </div>

            <div className={`mmodal__media${entry.videoId || entry.image ? '' : ' mmodal__media--type'}`}>
              {entry.videoId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(entry.videoId)}?autoplay=1`}
                  title={entry.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <EntryVisual
                  entry={entry}
                  sizes="(max-width: 1024px) 100vw, 960px"
                  placeholder={entry === featured ? labels.placeholder : ''}
                />
              )}
            </div>

            <div className="mmodal__body">
              <h3 className="mmodal__title" id="mmodal-title">{entry.title}</h3>
              {entry.description && <p className="mmodal__desc">{entry.description}</p>}
              {entry.url && labels.open && (
                <a className="btn mmodal__link" href={entry.url} target="_blank" rel="noopener noreferrer">
                  {labels.open}<ArrowIcon />
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
