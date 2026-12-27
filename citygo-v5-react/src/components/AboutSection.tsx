import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { animate, stagger } from 'animejs'
import {
  Plane, ShieldCheck, Clock3, Luggage, Baby, MapPin,
  ArrowRight, Star
} from 'lucide-react'
import MagneticCarousel from './originkit/ui/magneticcarousel'

gsap.registerPlugin(ScrollTrigger)

const services = [
  { icon: Plane, title: 'Airport pickup', desc: 'On-time pickup to the terminal.', color: '#FF6B3F' },
  { icon: MapPin, title: 'Airport drop-off', desc: 'Door-to-terminal across NYC.', color: '#3A8FA3' },
  { icon: Clock3, title: '24/7 availability', desc: 'Ready around the clock.', color: '#5C7FA3' },
  { icon: Luggage, title: 'Luggage help', desc: 'Extra luggage +$10 per piece.', color: '#4D8F82' },
  { icon: Baby, title: 'Baby seat option', desc: 'Add a baby seat for +$25.', color: '#6A8FA8' },
  { icon: ShieldCheck, title: 'Safe & reliable', desc: 'Professional drivers, clean vehicles.', color: '#FF6B3F' },
]

const airports = ['JFK', 'LaGuardia (LGA)', 'Newark (EWR)', 'Westchester (HPN)', 'MacArthur (ISP)', 'Stewart (SWF)']

type CarItem = {
  name: string
  seats: string
  luggage: string
  price: string
  desc: string
  image: string
}

const cars: CarItem[] = [
  { name: 'Toyota Camry', seats: '1-3 passengers', luggage: '2 bags', price: 'From $55', desc: 'Clean black sedan for NYC airport transfers.', image: '/cars/camry.jpg' },
  { name: 'Toyota Highlander', seats: '1-5 passengers', luggage: '4 bags', price: 'From $75', desc: 'Spacious SUV for families and luggage.', image: '/cars/highlander.jpg' },
  { name: 'Lincoln Sedan', seats: '1-3 passengers', luggage: '2 bags', price: 'From $90', desc: 'Premium black-car service for business travel.', image: '/cars/lincoln.jpg' },
]

/* ---------- Manifesto word reveal ---------- */
function ManifestoWord({ word, progress, range }: { word: string; progress: any; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.68, 1])
  const y = useTransform(progress, range, [8, 0])
  return (
    <motion.span style={{ opacity, y }} className="inline-block mr-[0.28em] will-change-transform">
      {word}
    </motion.span>
  )
}

function ScrollManifesto({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.35'] })
  const words = useMemo(() => text.split(/\s+/), [text])
  return (
    <div ref={ref} className="manifesto-wrap" aria-label={text}>
      <p className="manifesto-text">
        {words.map((word, i) => {
          const start = i / words.length
          const end = start + 1 / words.length
          return reduce ? (
            <span key={i} className="inline-block mr-[0.28em] text-[#1A2633]">{word}</span>
          ) : (
            <ManifestoWord key={i} word={word} progress={scrollYProgress} range={[start, end]} />
          )
        })}
      </p>
    </div>
  )
}

/* ---------- Count up (smooth, rAF) ---------- */
function CountUp({ value, suffix = '', prefix = '' }: { value: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(() => (reduce ? value : 0))
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      const raf = window.requestAnimationFrame(() => setDisplay(value))
      return () => window.cancelAnimationFrame(raf)
    }
    let raf = 0
    const start = performance.now()
    const dur = 1600
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.floor(eased * value))
      if (t < 1) raf = requestAnimationFrame(tick)
      else setDisplay(value)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, reduce])
  return <span ref={ref}>{prefix}{display.toLocaleString()}{suffix}</span>
}

export default function AboutSection() {
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState<'all' | 'comfort' | 'group' | 'premium'>('all')
  const [listRef] = useAutoAnimate<HTMLDivElement>()
  const sectionRef = useRef<HTMLElement | null>(null)
  const titleRef = useRef<HTMLHeadingElement | null>(null)
  const storyImageWrapRef = useRef<HTMLDivElement | null>(null)
  const storyImageRef = useRef<HTMLImageElement | null>(null)
  const { scrollYProgress: sectionProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const orbAY = useTransform(sectionProgress, [0, 1], [40, -40])
  const orbBY = useTransform(sectionProgress, [0, 1], [-30, 50])

  const filteredServices = useMemo(() => {
    if (filter === 'all') return services
    if (filter === 'comfort') return services.filter((s) => ['Airport pickup', 'Airport drop-off', '24/7 availability'].includes(s.title))
    if (filter === 'group') return services.filter((s) => ['Luggage help', 'Baby seat option', 'Airport pickup'].includes(s.title))
    return services.filter((s) => ['Safe & reliable', '24/7 availability', 'Airport drop-off'].includes(s.title))
  }, [filter])

  /* AOS init */
  useEffect(() => {
    if (reduce) return
    AOS.init({ duration: 750, easing: 'ease-out-cubic', once: true, offset: 60 })
    const t = window.setTimeout(() => AOS.refresh(), 300)
    return () => window.clearTimeout(t)
  }, [reduce])

  /* Anime.js title letter reveal */
  useEffect(() => {
    if (reduce || !titleRef.current) return
    const chars = titleRef.current.querySelectorAll('.about-char')
    if (!chars.length) return
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return
      animate(chars as unknown as Element[], { opacity: [0, 1], translateY: [24, 0], delay: stagger(14), duration: 700, easing: 'easeOutExpo' })
      io.disconnect()
    }, { threshold: 0.3 })
    io.observe(titleRef.current)
    return () => io.disconnect()
  }, [reduce])

  /* GSAP parallax + reveals */
  useEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.from('.about-orb', { y: 40, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 85%' } })

      // story image parallax
      if (storyImageRef.current && storyImageWrapRef.current) {
        gsap.to(storyImageRef.current, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: storyImageWrapRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }

      // story points stagger
      gsap.from('.story-point', {
        y: 24, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.story-left', start: 'top 78%' },
        clearProps: 'opacity,transform',
      })

      // Service cards
      gsap.from('.service-card', { opacity: 0, y: 30, scale: 0.98, stagger: 0.08, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: '.services-grid', start: 'top 82%' } })

      // subtle parallax on the story badge/caption
      gsap.from('.story-image-badge, .story-image-caption', {
        y: 20, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.story-image-wrap', start: 'top 75%' },
        clearProps: 'opacity,transform',
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [reduce])

  const manifesto = "We believe getting to the airport should feel calm, not chaotic. City Go Taxi moves New Yorkers with clean cars, punctual drivers, and a smoother ride from doorstep to terminal."

  return (
    <section className="about-section" id="about" ref={sectionRef}>
      <div className="about-bg" aria-hidden="true">
        <motion.span className="about-orb about-orb-a" style={reduce ? undefined : { y: orbAY }} />
        <motion.span className="about-orb about-orb-b" style={reduce ? undefined : { y: orbBY }} />
      </div>

      <div className="container about-inner">
        <div className="manifesto-block" data-aos="fade-up">
          <ScrollManifesto text={manifesto} />
          <div className="manifesto-meta">
            <span className="manifesto-line" aria-hidden="true" />
            <p className="manifesto-sub">New York airport taxi service - pickups &amp; drop-offs, done right.</p>
          </div>
        </div>

        <div className="story-split">
          <div className="story-left">
            <div className="story-sticky">
              <h2 className="story-title" ref={titleRef} aria-label="Our Story">
                {'Our Story'.split('').map((ch, i) => (
                  <span key={i} className="about-char" style={{ opacity: reduce ? 1 : 0 }}>{ch === ' ' ? '\u00A0' : ch}</span>
                ))}
              </h2>
              <p className="story-copy">City Go Taxi delivers dependable, stress-free airport rides in NYC.</p>
              <p className="story-copy">We serve all NYC airports with clean cars and clear plans.</p>
              <div className="story-points">
                {[
                  { icon: ShieldCheck, text: 'Private airport pickup & drop-off across NYC' },
                  { icon: Clock3, text: '24/7 availability for every flight schedule' },
                  { icon: Luggage, text: 'Luggage & baby seat options when you book' },
                ].map((p) => {
                  const Icon = p.icon
                  return (
                    <div className="story-point" key={p.text}>
                      <span className="story-point-icon"><Icon size={16} /></span>
                      <span>{p.text}</span>
                    </div>
                  )
                })}
              </div>
              <a className="btn btn-primary story-cta" href="#home">Book a ride <ArrowRight size={16} /></a>
            </div>
          </div>

          <div className="story-right" data-aos="fade-up">
            <div className="story-image-wrap" ref={storyImageWrapRef}>
              <img ref={storyImageRef} src="/cars/story.jpg" alt="City Go Taxi airport ride in New York" className="story-image" loading="lazy" decoding="async" fetchPriority="low" />
              <div className="story-image-overlay" />
              <div className="story-image-badge">
                <Star size={14} /> Your ride, ready when you are.
              </div>
              <div className="story-image-caption">
                <span className="caption-big">NYC Airport Transfers</span>
                <span className="caption-small">JFK  LGA  EWR  HPN  ISP  SWF</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bento-block" data-aos="fade-up">
          <div className="bento-head">
            <h3 className="block-title">Built for the ride that matters.</h3>
          </div>
          <div className="bento-grid">
            <motion.article className="bento-card bento-card-feature" whileHover={reduce ? undefined : { y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
              <div className="bento-icon"><Clock3 size={22} /></div>
              <p className="bento-num"><CountUp value={5} suffix="+" /></p>
              <p className="bento-label">Years on NYC roads</p>
              <p className="bento-desc">Built on local experience - we know the routes, the terminals, and the timing that makes an airport ride smooth.</p>
              <div className="bento-glow" aria-hidden="true" />
            </motion.article>
            <motion.article className="bento-card" whileHover={reduce ? undefined : { y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
              <div className="bento-icon"><Plane size={22} /></div>
              <p className="bento-num"><CountUp value={6} /></p>
              <p className="bento-label">Airports served</p>
              <p className="bento-desc">JFK, LaGuardia, Newark, Westchester, MacArthur &amp; Stewart - covered end to end.</p>
            </motion.article>
            <motion.article className="bento-card" whileHover={reduce ? undefined : { y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
              <div className="bento-icon"><Star size={22} /></div>
              <p className="bento-num"><CountUp value={100} suffix="%" /></p>
              <p className="bento-label">Private rides</p>
              <p className="bento-desc">Every booking is your ride only - no shared shuttles, no detours, just a direct airport transfer.</p>
            </motion.article>
          </div>
        </div>

        <div className="about-block">
          <div className="block-head" data-aos="fade-up">
            <div>
              <h3 className="block-title">Our Fleet</h3>
            </div>
          </div>
          <div className="magnetic-carousel-block">
            <MagneticCarousel
              images={cars}
              style={{ width: '100%', height: '340px' }}
              renderExpanded={(car: CarItem) => (
                <div style={{ marginBottom: "16px" }}>
                  <span style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    opacity: 0.8
                  }}>
                    {car.name}
                  </span>
                  <h3 style={{
                    margin: "8px 0 4px",
                    fontSize: "28px",
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}>
                    {car.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: "14px", opacity: 0.85 }}>
                    {car.desc}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "20px", fontSize: "13px", opacity: 0.9 }}>
                    <span><span style={{marginRight: "6px"}}>??</span> {car.seats}</span>
                    <span><span style={{marginRight: "6px"}}>??</span> {car.luggage}</span>
                    <span><span style={{marginRight: "6px"}}>??</span> {car.price}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      window.location.href = '#home'
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "14px 28px",
                      background: "#FF6B3F",
                      color: "#2C3E50",
                      border: "none",
                      borderRadius: "999px",
                      fontSize: "15px",
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "scale(1.03)"
                      e.currentTarget.style.boxShadow = "0 8px 24px rgba(247,224,28,0.4)"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "scale(1)"
                      e.currentTarget.style.boxShadow = "none"
                    }}
                  >
                    Book this ride
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            />
          </div>
        </div>

        <div className="about-block">
          <div className="block-head services-head" data-aos="fade-up">
            <div>
              <h3 className="block-title">Everything you need for airport transportation</h3>
            </div>
            <div className="filter-row">
              {(['all', 'comfort', 'group', 'premium'] as const).map((f) => (
                <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} aria-pressed={filter === f}>
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="services-grid" ref={listRef}>
            {filteredServices.map((s) => {
              const Icon = s.icon
              return (
                <article className="service-card" key={s.title}>
                  <div className="service-icon" style={{ color: s.color, background: `${s.color}14` }}>
                    <Icon size={22} />
                  </div>
                  <p className="service-title">{s.title}</p>
                  <p className="service-desc">{s.desc}</p>
                </article>
              )
            })}
          </div>
        </div>

        <div className="about-block" data-aos="fade-up">
          <div className="block-head">
            <div>
              <p className="section-label"><MapPin size={14} /> Service area</p>
              <h3 className="block-title">Serving New York &amp; the airports that move it</h3>
            </div>
          </div>
          <div className="airports-row">
            {airports.map((a) => (
              <span className="airport-chip" key={a}><Plane size={14} /> {a}</span>
            ))}
          </div>
          <p className="area-note">We also cover Manhattan, Brooklyn, Queens, the Bronx, Staten Island, Long Island, Westchester, and nearby New Jersey pickup/drop-off requests.</p>
        </div>
      </div>
    </section>
  )
}