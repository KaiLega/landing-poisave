import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Download, LoaderCircle, MapPin, Navigation } from 'lucide-react'
import ContrastToggle from '../../components/ContrastToggle'
import {
  createMapUrl,
  createPinDeepLink,
  formatCategory,
  loadShortSharedPin,
  parseShortSharePath,
  SharedPinResolverError,
  type SharedPin,
} from './shortSharePin'

const APP_STORE_URL = 'https://apps.apple.com/it/app/poisave/id6758574842'
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.yugaweb.poisave'

type ShortSharePinPageProps = {
  pathname?: string
  resolverUrl?: string
  now?: () => number
  fetchImpl?: typeof fetch
  storage?: Storage
}

type ViewState =
  | { status: 'ready' }
  | { status: 'loading' }
  | { status: 'resolved'; pin: SharedPin }
  | { status: 'error' }
  | { status: 'unavailable' }

export default function ShortSharePinPage({
  pathname = window.location.pathname,
  resolverUrl = import.meta.env.VITE_SHARED_PIN_RESOLVER_URL ?? '',
  now = Date.now,
  fetchImpl = fetch,
  storage = window.localStorage,
}: ShortSharePinPageProps) {
  const parsed = parseShortSharePath(pathname)

  if (parsed.status === 'invalid') return <InvalidLink />

  return (
    <ValidLink
      id={parsed.link.id}
      resolverUrl={resolverUrl}
      now={now}
      fetchImpl={fetchImpl}
      storage={storage}
    />
  )
}

function ValidLink({
  id,
  resolverUrl,
  now,
  fetchImpl,
  storage,
}: {
  id: string
  resolverUrl: string
  now: () => number
  fetchImpl: typeof fetch
  storage: Storage
}) {
  const [view, setView] = useState<ViewState>({ status: 'ready' })
  const headingRef = useRef<HTMLHeadingElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.title = view.status === 'resolved' ? `${view.pin.title} | PoiSave`
      : view.status === 'unavailable' ? 'Link scaduto | PoiSave'
      : 'Un POI è stato condiviso con te | PoiSave'
    if (view.status === 'resolved' || view.status === 'unavailable') headingRef.current?.focus()
    if (view.status === 'error') actionRef.current?.focus()
  }, [view])

  const handleResolve = async () => {
    if (view.status === 'loading') return
    setView({ status: 'loading' })

    try {
      const result = await loadShortSharedPin({
        id,
        resolverUrl,
        storage,
        fetchImpl,
        now: now(),
      })
      setView({ status: 'resolved', pin: result.pin })
    } catch (error) {
      setView({
        status: error instanceof SharedPinResolverError && error.code === 'unavailable'
          ? 'unavailable'
          : 'error',
      })
    }
  }

  if (view.status === 'resolved') return <ResolvedPin pin={view.pin} headingRef={headingRef} />
  if (view.status === 'unavailable') return <ExpiredLink headingRef={headingRef} />
  const hasError = view.status === 'error'
  const isLoading = view.status === 'loading'

  return (
    <PageFrame labelledBy="short-share-title">
      <div className="share-pin-card__icon" aria-hidden="true">
        <MapPin />
      </div>
      <span className="share-pin-kicker">Condiviso con PoiSave</span>
      <h1 id="short-share-title">Un POI è stato condiviso con te</h1>

      <p className="share-pin-message" hidden={hasError}>Aprilo con PoiSave e salvalo sulla tua mappa.</p>
      <div role="alert">
        {hasError && (
          <p className="share-pin-status" id="share-pin-error">
            Non è stato possibile recuperare il luogo. Controlla la connessione e riprova.
          </p>
        )}
      </div>
      <button
        ref={actionRef}
        type="button"
        className="btn btn-primary share-pin-view-button"
        onClick={handleResolve}
        aria-disabled={isLoading || undefined}
        aria-describedby={hasError ? 'share-pin-error' : undefined}
      >
        {isLoading && <LoaderCircle className="share-pin-spinner" aria-hidden="true" />}
        {hasError ? 'Riprova' : isLoading ? 'Caricamento…' : 'Apri in PoiSave'}
      </button>
      <p className="sr-only" role="status">{isLoading ? 'Caricamento…' : ''}</p>
      <p className="share-pin-privacy-note" hidden={hasError}>
        Il contenuto condiviso è una copia immutabile. Il link resta attivo per 30 giorni e i dettagli vengono richiesti solo dopo la tua conferma.
      </p>
    </PageFrame>
  )
}

function ResolvedPin({ pin, headingRef }: { pin: SharedPin; headingRef: React.RefObject<HTMLHeadingElement> }) {
  return (
    <PageFrame labelledBy="resolved-pin-title">
      <div className="share-pin-card__icon" aria-hidden="true">
        <MapPin />
      </div>
      <span className="share-pin-kicker">Condiviso con PoiSave</span>
      <h1 id="resolved-pin-title" ref={headingRef} tabIndex={-1}>{pin.title}</h1>
      <p className="share-pin-category">{formatCategory(pin.categoryId)}</p>

      {pin.city && <p className="share-pin-city">{pin.city}</p>}
      {pin.address && (
        <p className="share-pin-location">
          <Navigation aria-hidden="true" />
          <span>{pin.address}</span>
        </p>
      )}
      {pin.price && <p className="share-pin-price">{pin.price}</p>}

      <div className="share-pin-actions">
        <a className="btn btn-primary" href={createPinDeepLink(pin)}>
          Apri in PoiSave
          <ArrowUpRight aria-hidden="true" />
        </a>
        <a className="btn btn-outline" href={createMapUrl(pin)} target="_blank" rel="noreferrer">
          Vedi sulla mappa
          <MapPin aria-hidden="true" />
        </a>
      </div>

      <StoreLinks />
    </PageFrame>
  )
}

function InvalidLink() {
  useEffect(() => {
    document.title = 'Link non valido | PoiSave'
  }, [])

  return (
    <PageFrame labelledBy="invalid-link-title" invalid>
      <span className="share-pin-kicker">Link non valido</span>
      <h1 id="invalid-link-title">Non riusciamo ad aprire questo link</h1>
      <p>Il collegamento è incompleto o non valido. Chiedi a chi lo ha condiviso di inviarlo nuovamente.</p>
      <HomeLink />
    </PageFrame>
  )
}

function ExpiredLink({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement> }) {
  return (
    <PageFrame labelledBy="expired-link-title" invalid>
      <span className="share-pin-kicker">Link scaduto</span>
      <h1 id="expired-link-title" ref={headingRef} tabIndex={-1}>Questo link non è più disponibile.</h1>
      <HomeLink />
    </PageFrame>
  )
}

function HomeLink() {
  return <a className="btn btn-primary" href="/">Vai a PoiSave</a>
}

function StoreLinks() {
  return (
    <div className="share-pin-download share-pin-download--stores">
      <Download aria-hidden="true" />
      <div>
        <strong>Non hai ancora PoiSave?</strong>
        <div className="share-pin-store-links">
          <a href={APP_STORE_URL} target="_blank" rel="noreferrer">App Store</a>
          <a href={GOOGLE_PLAY_URL} target="_blank" rel="noreferrer">Google Play</a>
        </div>
      </div>
    </div>
  )
}

function PageFrame({
  labelledBy,
  invalid = false,
  children,
}: {
  labelledBy: string
  invalid?: boolean
  children: ReactNode
}) {
  return (
    <div className="share-pin-page">
      <header className="share-pin-header">
        <a href="/" aria-label="Vai alla home di PoiSave">
          <img src="/img/logo.png" alt="PoiSave" />
        </a>
        <ContrastToggle language="it" />
      </header>
      <main className="share-pin-shell" aria-labelledby={labelledBy}>
        <article className={`share-pin-card${invalid ? ' share-pin-card--invalid' : ''}`}>
          {children}
        </article>
      </main>
    </div>
  )
}
