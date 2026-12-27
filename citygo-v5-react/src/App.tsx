import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { LiquidGlass } from './components/ui/liquid-glass'
import { ScrollVelocityContainer, ScrollVelocityRow } from './components/ui/scroll-based-velocity'
import { useLiteMode } from './lib/use-lite-mode'
import CityGoStory from './components/CityGoStory'

type FormState = {
  pickup: string
  dropoff: string
  airport: string
  flightTerminal: string
  date: string
  time: string
  carCategory: string
  rideType: string
  luggageCount: string
  babysit: string
}

const airportLabels: Record<string, string> = {
  JFK: 'JFK - John F. Kennedy International Airport',
  LGA: 'LGA - LaGuardia Airport',
  EWR: 'EWR - Newark Liberty International Airport',
  HPN: 'HPN - Westchester County Airport',
  ISP: 'ISP - Long Island MacArthur Airport',
  SWF: 'SWF - New York Stewart International Airport',
}

const carLabels: Record<string, string> = {
  sedan: 'Sedan (1-3 passengers)',
  suv: 'SUV (1-5 passengers)',
  black: 'Black Car (Premium)',
  van: 'Ford Transit (Up to 10 passengers)',
}

const rideLabels: Record<string, string> = {
  'airport-pickup': 'Airport pickup',
  'airport-dropoff': 'Airport drop-off',
}

function pad(n: number) { return String(n).padStart(2, '0') }

function defaultDateTime() {
  const d = new Date(Date.now() + 30 * 60000)
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0)
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}
function formatTime(timeStr: string) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const dt = new Date()
  dt.setHours(h, m, 0, 0)
  return dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

type FareEstimate = { low: number; high: number; luggage: number; babySeat: number }

// Static pricing data rarely changes: cache computed estimates by key.
const CAR_BASE_ADJ: Record<string, number> = { sedan: 0, suv: 20, black: 35, van: 30 }
const TRIP_BASE: Record<string, number> = { 'airport-dropoff': 55, 'airport-pickup': 55 }
const fareCache = new Map<string, FareEstimate>()

function estimateFare(rideType: string, carCategory: string, luggageCount: string, babysit: string): FareEstimate {
  const tripBase = TRIP_BASE[rideType] ?? 55
  const carAdj = CAR_BASE_ADJ[carCategory] ?? 0
  const luggage = Math.max(0, Number(luggageCount) || 0) * 10
  const babySeat = babysit === 'yes' ? 25 : 0
  const low = tripBase + carAdj + luggage + babySeat
  const high = low + Math.round(low * 0.35) + 10
  return { low, high, luggage, babySeat }
}

function getCachedFare(rideType: string, carCategory: string, luggageCount: string, babysit: string): FareEstimate {
  const key = `${rideType}|${carCategory}|${luggageCount}|${babysit}`
  const cached = fareCache.get(key)
  if (cached) return cached
  const value = estimateFare(rideType, carCategory, luggageCount, babysit)
  fareCache.set(key, value)
  return value
}

export default function App() {
  const bgRef = useRef<HTMLImageElement>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [modalClosing, setModalClosing] = useState(false)
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [introLeaving, setIntroLeaving] = useState(false)
  const introDoneRef = useRef(introDone)
  const reduceMotion = useReducedMotion()
  const lite = useLiteMode()
  const reduce = reduceMotion || lite
  const { scrollYProgress } = useScroll()
  const progressScale = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.2 })
  const heroY = useTransform(scrollYProgress, [0, 0.35], [0, reduce ? 0 : 90])
  const heroScale = useTransform(scrollYProgress, [0, 0.35], [1, reduce ? 1 : 0.985])

  const finishIntro = () => {
    if (introDoneRef.current) return
    introDoneRef.current = true
    setIntroLeaving(true)
    window.setTimeout(() => setIntroDone(true), 700)
  }

  useEffect(() => {
    if (introDoneRef.current) return
    // Lite/reduced: keep the intro snappy so the page is usable fast.
    const ms = reduceMotion ? 0 : lite ? 1800 : 3900
    const t = window.setTimeout(finishIntro, ms)
    return () => window.clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lite, reduceMotion])

  // No scroll-based nav blur/refraction effect.

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  const [form, setForm] = useState<FormState>(() => {
    const dt = defaultDateTime()
    return {
      pickup: '',
      dropoff: '',
      airport: '',
      flightTerminal: '',
      date: dt.date,
      time: dt.time,
      carCategory: 'sedan',
      rideType: 'airport-pickup',
      luggageCount: '0',
      babysit: 'no',
    }
  })
  const [note, setNote] = useState<{ type: 'error' | 'success' | ''; text: string }>({ type: '', text: 'Serving NYC & New York airports' })
  const [modalOpen, setModalOpen] = useState(false)
  const [estimate, setEstimate] = useState<ReturnType<typeof estimateFare> | null>(null)

  const closeModal = () => {
    setModalClosing(true)
    window.setTimeout(() => {
      setModalOpen(false)
      setModalClosing(false)
    }, 220)
  }

  const openModal = () => {
    setModalClosing(false)
    setModalOpen(true)
  }

  useEffect(() => {
    if (!modalOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [modalOpen])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true))
    return () => window.cancelAnimationFrame(id)
  }, [])

  const onChange = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((p) => ({ ...p, [key]: e.target.value }))
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.pickup.trim() || !form.dropoff.trim() || !form.airport || !form.date || !form.time) {
      setNote({ type: 'error', text: 'Please fill in all required fields to get your estimate.' })
      return
    }
    if (form.pickup.trim().toLowerCase() === form.dropoff.trim().toLowerCase()) {
      setNote({ type: 'error', text: 'Pickup and drop-off locations should be different.' })
      return
    }
    // Optimistic UI: render estimate immediately; persist draft in background.
    const fare = getCachedFare(form.rideType, form.carCategory, form.luggageCount, form.babysit)
    setEstimate(fare)
    setNote({ type: 'success', text: 'Estimate ready — saving your request...' })
    openModal()
    void Promise.resolve().then(() => {
      try {
        localStorage.setItem('citygo:lastBookingDraft', JSON.stringify({ ...form, estimate: fare, savedAt: Date.now() }))
        setNote({ type: 'success', text: 'Your estimate is ready. Request saved locally.' })
      } catch {
        setNote({ type: 'success', text: 'Your estimate is ready. (Could not save draft locally.)' })
      }
    })
  }

  useEffect(() => {
    if (reduce) return
    let ctx: { revert: () => void } | null = null
    let cancelled = false
    ;(async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        gsap.from('.booking-glass', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: 0.05,
          clearProps: 'opacity,transform',
        })
        gsap.utils.toArray<HTMLElement>('.booking-form .field-row, .booking-form .btn-block, .form-note').forEach((el, i) => {
          gsap.from(el, {
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            delay: 0.15 + i * 0.05,
            clearProps: 'opacity,transform',
          })
        })
        gsap.utils.toArray<HTMLElement>('.footer-cta, .footer-main, .footer-bottom').forEach((el, i) => {
          gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            y: 14,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            delay: i * 0.04,
            clearProps: 'opacity,transform',
          })
        })
      })
    })()
    return () => { cancelled = true; ctx?.revert() }
  }, [reduce])

  return (
    <div className="app">
      {!introDone && (
        <div className={`intro-overlay ${introLeaving ? 'is-leaving' : ''}`} aria-hidden="true">
          <div className="intro-frame">
            {reduceMotion ? null : (
            <video
              className="intro-video"
              src="/webintro.mp4"
              autoPlay
              muted
              playsInline
              preload={lite ? "metadata" : "auto"}
              onEnded={finishIntro}
              onError={finishIntro}
            />
            )}
          </div>
        </div>
      )}
      <motion.div className="scroll-progress" aria-hidden="true" style={{ scaleX: progressScale }} />
      <motion.img
        ref={bgRef}
        className="bg-photo"
        src="https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1600&q=80"
        alt="New York City skyline"
        decoding="async"
        fetchPriority="high"
        style={reduce ? undefined : { y: heroY, scale: heroScale }}
      />

      <div className={`site-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`} onClick={() => setDrawerOpen(false)} aria-hidden={!drawerOpen}>
        <aside
          id="site-drawer"
          className={`site-drawer ${drawerOpen ? 'is-open' : ''}`}
          aria-label="Site menu"
          aria-hidden={!drawerOpen}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="site-drawer-head">
            <img src="/logo.png" alt="City Go Taxi" className="site-drawer-logo" loading="lazy" decoding="async" />
            <button type="button" className="site-drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>×</button>
          </div>
          <nav className="site-drawer-nav" aria-label="Drawer navigation">
            <a href="#home" onClick={() => setDrawerOpen(false)}>Home</a>
            <a href="#about" onClick={() => setDrawerOpen(false)}>About</a>
            <a href="#contact" onClick={() => setDrawerOpen(false)}>Contact</a>
          </nav>
          <div className="site-drawer-contact">
            <p className="site-drawer-label">Contact</p>
            <a href="tel:+15551234567" className="site-drawer-link">+1 (555) 123-4567</a>
            <a href="mailto:hello@citygotaxi.com" className="site-drawer-link">hello@citygotaxi.com</a>
          </div>
          <a className="btn btn-primary btn-block site-drawer-cta" href="#home" onClick={() => setDrawerOpen(false)}>Book a ride</a>
        </aside>
      </div>

      <motion.header className="site-header" initial={reduce ? false : { y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <div className="nav-shell-wrap">
          <div className="nav-shell-inner nav-bar-surface">
            <a className="brand" href="#home" aria-label="City Go Taxi home">
              <img src="/logo.png" alt="City Go Taxi" className="brand-logo" loading="eager" decoding="async" fetchPriority="high" />
            </a>

            <div className="nav-title" aria-label="citygo"><h1>CityGo<span> Taxi</span></h1></div> 

            <button
              type="button"
              className={`drawer-toggle ${drawerOpen ? 'is-open' : ''}`}
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={drawerOpen}
              aria-controls="site-drawer"
              onClick={() => setDrawerOpen(v => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </motion.header>

      <main id="home" className="hero">
        <div className={`hero-inner hero-reveal ${mounted ? 'is-ready' : ''}`}>
          <LiquidGlass
            className={`booking-glass${lite ? ' booking-glass-lite' : ''}`}
            width="100%"
            borderRadius="28px"
            bevel={0.08}
            refraction={0}
            frost={0}
            shadowIntensity="none"
            glowIntensity="none"
          >
            <div className="booking-card-content">
              <div className="booking-top">
                <motion.p className="kicker" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>NYC airport transfers</motion.p>
                <motion.h1 className="title" initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>Book your airport ride</motion.h1>
                <motion.p className="sub" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.32 }}>Scheduled pickups and drop-offs across New York airports, with clear pricing before you confirm.</motion.p>
              </div>

              <form className="booking-form" onSubmit={onSubmit} noValidate>
                <div className="field-row">
                  <label className="field" htmlFor="pickup">
                    <span className="label">Pickup location</span>
                    <input id="pickup" name="pickup" autoComplete="street-address" className="input" value={form.pickup} onChange={onChange('pickup')} placeholder="Home, hotel, or address" required />
                  </label>
                  <label className="field" htmlFor="dropoff">
                    <span className="label">Drop-off location</span>
                    <input id="dropoff" name="dropoff" autoComplete="off" className="input" value={form.dropoff} onChange={onChange('dropoff')} placeholder="Airport terminal or address" required />
                  </label>
                </div>

                <div className="field-row">
                  <label className="field">
                    <span className="label">Airport (New York)</span>
                    <select className="input" value={form.airport} onChange={onChange('airport')} required>
                      <option value="">Select airport</option>
                      <option value="JFK">JFK - John F. Kennedy International Airport</option>
                      <option value="LGA">LGA - LaGuardia Airport</option>
                      <option value="EWR">EWR - Newark Liberty International Airport</option>
                      <option value="HPN">HPN - Westchester County Airport</option>
                      <option value="ISP">ISP - Long Island MacArthur Airport</option>
                      <option value="SWF">SWF - New York Stewart International Airport</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="label">Flight / Terminal (optional)</span>
                    <input className="input" value={form.flightTerminal} onChange={onChange('flightTerminal')} placeholder="e.g. AA123 / Terminal 4" />
                  </label>
                </div>

                <div className="field-row">
                  <label className="field">
                    <span className="label">Date</span>
                    <input className="input" type="date" value={form.date} onChange={onChange('date')} required />
                  </label>
                  <label className="field">
                    <span className="label">Time</span>
                    <input className="input" type="time" value={form.time} onChange={onChange('time')} required />
                  </label>
                </div>

                <div className="field-row">
                  <label className="field">
                    <span className="label">Car category</span>
                    <select className="input" value={form.carCategory} onChange={onChange('carCategory')}>
                      <option value="sedan">Sedan (1-3 passengers)</option>
                      <option value="suv">SUV (1-5 passengers)</option>
                      <option value="black">Black Car (Premium)</option>
                      <option value="van">Ford Transit (Up to 10 passengers)</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="label">Trip type</span>
                    <select className="input" value={form.rideType} onChange={onChange('rideType')}>
                      <option value="airport-pickup">Airport pickup</option>
                      <option value="airport-dropoff">Airport drop-off</option>
                    </select>
                  </label>
                </div>

                <div className="field-row">
                  <label className="field">
                    <span className="label">Luggage (per piece +$10)</span>
                    <select className="input" value={form.luggageCount} onChange={onChange('luggageCount')}>
                      <option value="0">No luggage</option>
                      <option value="1">1 piece (+$10)</option>
                      <option value="2">2 pieces (+$20)</option>
                      <option value="3">3 pieces (+$30)</option>
                      <option value="4">4 pieces (+$40)</option>
                      <option value="5">5 pieces (+$50)</option>
                      <option value="6">6 pieces (+$60)</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="label">Baby seat (+$25)</span>
                    <select className="input" value={form.babysit} onChange={onChange('babysit')}>
                      <option value="no">No baby seat</option>
                      <option value="yes">Add baby seat (+$25)</option>
                    </select>
                  </label>
                </div>

                <button type="submit" className="btn btn-primary btn-block">Get estimate</button>
                <p className={`form-note ${note.type}`.trim()} role="status" aria-live="polite">{note.text}</p>
              </form>
            </div>
          </LiquidGlass>
        </div>
      </main>

      {!reduce && (
        <div className="velocity-band" aria-hidden="true">
          <ScrollVelocityContainer className="velocity-band-inner">
            <ScrollVelocityRow baseVelocity={4} direction={1} className="velocity-row">
              <span className="velocity-text">NYC AIRPORT TRANSFERS <span className="velocity-dot">&#x2022;</span> JFK <span className="velocity-dot">&#x2022;</span> LGA <span className="velocity-dot">&#x2022;</span> EWR <span className="velocity-dot">&#x2022;</span> CITY GO TAXI <span className="velocity-dot">&#x2022;</span>&nbsp;</span>
            </ScrollVelocityRow>
            <ScrollVelocityRow baseVelocity={4} direction={-1} className="velocity-row velocity-row-alt">
              <span className="velocity-text velocity-text-outline">BOOK YOUR RIDE <span className="velocity-dot">&#x2022;</span> 24/7 SERVICE <span className="velocity-dot">&#x2022;</span> CLEAN CARS <span className="velocity-dot">&#x2022;</span> ON TIME <span className="velocity-dot">&#x2022;</span>&nbsp;</span>
            </ScrollVelocityRow>
          </ScrollVelocityContainer>
        </div>
      )}

      <CityGoStory />

      {modalOpen && estimate && (
        <div className={`modal-backdrop ${modalClosing ? 'is-closing' : 'is-open'}`} role="dialog" aria-modal="true" aria-label="Booking estimate" onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}>
          <div className={`modal ${modalClosing ? 'is-closing' : 'is-open'}`}>
            <p className="modal-kicker">Trip estimate</p>
            <h2 className="modal-title">Your fare estimate is ready</h2>
            <p className="modal-text">Review the details for your {rideLabels[form.rideType].toLowerCase()}. Final fare may vary with traffic, tolls, and route.</p>
            <div className="modal-details">
              <Row label="Pickup" value={form.pickup} />
              <Row label="Drop-off" value={form.dropoff} />
              <Row label="Airport" value={airportLabels[form.airport] || form.airport} />
              <Row label="Flight / Terminal" value={form.flightTerminal || 'Not provided'} />
              <Row label="When" value={`${formatDate(form.date)} at ${formatTime(form.time)}`} />
              <Row label="Car category" value={carLabels[form.carCategory]} />
              <Row label="Trip type" value={rideLabels[form.rideType]} />
              <Row label="Luggage" value={Number(form.luggageCount) > 0 ? `${form.luggageCount} piece(s) (+$${estimate.luggage})` : 'None'} />
              <Row label="Baby seat" value={form.babysit === 'yes' ? 'Yes (+$25)' : 'No'} />
              <Row label="Estimated fare" value={`$${estimate.low} - $${estimate.high}`} total />
            </div>
            <button className="btn btn-primary btn-block" onClick={closeModal}>Done</button>
            <p className="modal-disclaimer">Estimate shown for planning. Final fare is confirmed before pickup.</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, total }: { label: string; value: string; total?: boolean }) {
  return (
    <div className={`modal-row ${total ? 'total' : ''}`}>
      <span className="modal-label">{label}</span>
      <span className="modal-value">{value}</span>
    </div>
  )
}
