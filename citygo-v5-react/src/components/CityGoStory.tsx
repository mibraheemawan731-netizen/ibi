import FlowArt, { FlowSection } from './ui/story-scroll';
import MagneticCarousel from './originkit/ui/magneticcarousel';

type CarItem = {
  name: string;
  seats: string;
  luggage: string;
  price: string;
  desc: string;
  image: string;
};

const cars: CarItem[] = [
  { name: 'Toyota Camry', seats: '1-3 passengers', luggage: '2 bags', price: 'From $55', desc: 'Clean black sedan for NYC airport transfers.', image: '/cars/camry.jpg' },
  { name: 'Toyota Highlander', seats: '1-5 passengers', luggage: '4 bags', price: 'From $75', desc: 'Spacious SUV for families and luggage.', image: '/cars/highlander.jpg' },
  { name: 'Lincoln Sedan', seats: '1-3 passengers', luggage: '2 bags', price: 'From $90', desc: 'Premium black-car service for business travel.', image: '/cars/lincoln.jpg' },
];

const IMG = {
  skyline:
    '/bg-1600.jpeg',
  bridgeTaxi:
    'https://images.unsplash.com/photo-1522083165195-3424ed129620?auto=format&fit=crop&w=1600&q=80',
  airport:
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80',
  night:
    'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1600&q=80',
};

function SectionBg({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/55" />
    </div>
  );
}

export default function CityGoStory() {
  return (
    <FlowArt aria-label="City Go Taxi story">
      <FlowSection
        id="about" aria-label="About City Go Taxi"
        className="text-white"
        style={{ backgroundColor: '#2C3E50', color: '#fff' }}
      >
        <SectionBg src={IMG.skyline} alt="City Go background" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B3F]">01 — About</p>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <div>
          <h2 className="text-[clamp(3.5rem,12vw,14rem)] font-bold leading-[0.85] uppercase tracking-tight">
            NYC
            <br />
            Airport
            <br />
            Rides
          </h2>
        </div>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <p className="mt-auto max-w-[50ch] text-[clamp(1rem,2.5vw,2rem)] font-normal leading-relaxed text-white/90">
          City Go Taxi is built for New York airport travel. From scheduled pickups to on-time
          drop-offs, we make every ride to and from JFK, LGA, and EWR simple, clear, and
          comfortable.
        </p>
      </FlowSection>

      <FlowSection
        aria-label="Why ride with us"
        style={{ backgroundColor: '#F8E0D5', color: '#2C3E50' }}
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B3F]">02 — Why City Go</p>
        <hr className="my-[2vw] border-none border-t border-black/30" />
        <div>
          <h2 className="text-[clamp(3.5rem,12vw,14rem)] font-bold leading-[0.85] uppercase tracking-tight">
            On
            <br />
            Time.
            <br />
            Every
            <br />
            Time.
          </h2>
        </div>
        <hr className="my-[2vw] border-none border-t border-black/30" />
        <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,2rem)] font-normal leading-relaxed">
          No guesswork, no last-minute stress. Just a clean car, a clear price, and a driver ready
          when you are.
        </p>
        <hr className="my-[2vw] border-none border-t border-black/30" />
        <div className="flex flex-wrap gap-[3vw]">
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">Punctual</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              Scheduled pickups planned around your flight and your time. We show up ready.
            </p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">Clear pricing</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              Know your estimate before you confirm. No surprises at the curb.
            </p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">Comfort</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              Clean, spacious vehicles for solo riders, families, and groups with luggage.
            </p>
          </div>
        </div>
      </FlowSection>

      <FlowSection
        aria-label="Airport coverage"
        className="text-white"
        style={{ backgroundColor: '#2C3E50', color: '#fff' }}
      >
        <SectionBg src={IMG.airport} alt="Airplane at airport" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B3F]">03 — Coverage</p>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <div>
          <h2 className="text-[clamp(3.5rem,12vw,14rem)] font-bold leading-[0.85] uppercase tracking-tight">
            JFK.
            <br />
            LGA.
            <br />
            EWR.
          </h2>
        </div>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,2rem)] font-normal leading-relaxed text-white/90">
          Pickups and drop-offs across New York&apos;s major airports. Tell us your terminal and
          flight — we handle the rest.
        </p>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <div className="flex flex-wrap gap-[3vw]">
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">JFK</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              John F. Kennedy International — all terminals, day or night.
            </p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">LGA</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              LaGuardia — quick curbside pickups and smooth drop-offs.
            </p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-sm font-bold uppercase tracking-wider">EWR</p>
            <p className="text-[clamp(0.85rem,1.3vw,1.05rem)] leading-relaxed opacity-75">
              Newark Liberty — reliable transfers across the river and back.
            </p>
          </div>
        </div>
      </FlowSection>

      <FlowSection
        aria-label="Our fleet"
        style={{ backgroundColor: '#FF6B3F', color: '#2C3E50' }}
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em]">04 — Our fleet</p>
        <hr className="my-[2vw] border-none border-t border-black/30" />
        <div>
          <h2 className="text-[clamp(1.75rem,4.5vw,3.5rem)] font-bold leading-[0.9] uppercase tracking-tight">
            Choose Your Ride.
          </h2>
        </div>
        <p className="mt-4 max-w-[50ch] text-[clamp(1rem,2.2vw,1.6rem)] font-normal leading-relaxed">
          Clean, comfortable vehicles for every trip — from solo airport runs to group transfers.
        </p>
        <div className="mt-8 w-full">
          <MagneticCarousel
            images={cars}
            style={{ width: '100%', height: '340px' }}
            renderExpanded={(car: CarItem) => (
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8 }}>
                  {car.name}
                </span>
                <h3 style={{ margin: '8px 0 4px', fontSize: '28px', fontWeight: 700, lineHeight: 1.1 }}>
                  {car.name}
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: '14px', opacity: 0.85 }}>
                  {car.desc}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '20px', fontSize: '13px', opacity: 0.9 }}>
                  <span>👥 {car.seats}</span>
                  <span>🧳 {car.luggage}</span>
                  <span>💵 {car.price}</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); window.location.href = '#home'; }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '14px 28px',
                    background: '#FF6B3F',
                    color: '#2C3E50',
                    border: 'none',
                    borderRadius: '999px',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Book this ride <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-[0.04em] opacity-70">
          Tap a car to see details and book.
        </p>
      </FlowSection>

      <FlowSection
        id="contact" aria-label="Book and contact"
        className="text-white"
        style={{ backgroundColor: '#000', color: '#fff' }}
      >
        <SectionBg src={IMG.night} alt="New York City at night" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B3F]">05 — Ready to ride?</p>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <div>
          <h2 className="text-[clamp(3.5rem,12vw,14rem)] font-bold leading-[0.85] uppercase tracking-tight">
            Let&apos;s
            <br />
            Get
            <br />
            You
            <br />
            There.
          </h2>
        </div>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <p className="max-w-[50ch] text-[clamp(1rem,2.5vw,2rem)] font-normal leading-relaxed text-white/90">
          Your airport ride, ready when you are. Book in minutes and travel with confidence.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href="#home"
            className="inline-flex min-h-[52px] items-center justify-center rounded-[14px] bg-[#FF6B3F] px-7 text-[15px] font-extrabold text-[#2C3E50] shadow-[0_10px_24px_rgba(255,107,63,0.30)] transition hover:-translate-y-0.5 hover:bg-[#FF9F68]"
          >
            Book a ride
          </a>
          <a
            href="mailto:hello@citygotaxi.com"
            className="inline-flex min-h-[52px] items-center justify-center rounded-[14px] border border-white/35 px-7 text-[15px] font-bold text-white transition hover:bg-white/10"
          >
            Let&apos;s chat
          </a>
        </div>
        <hr className="my-[2vw] border-none border-t border-white/40" />
        <div className="flex flex-wrap gap-[3vw] text-sm text-white/80">
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white">Contact</p>
            <p><a className="hover:text-[#FF6B3F]" href="tel:+15551234567">+1 (555) 123-4567</a></p>
            <p><a className="hover:text-[#FF6B3F]" href="mailto:hello@citygotaxi.com">hello@citygotaxi.com</a></p>
            <p>New York, NY</p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white">Service</p>
            <p>JFK · LGA · EWR</p>
            <p>Pickups &amp; drop-offs</p>
            <p>24/7 scheduled rides</p>
          </div>
          <div className="min-w-[180px] flex-1">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white">City Go Taxi</p>
            <p>New York airport transfers, done right.</p>
          </div>
        </div>
        <p className="mt-auto pt-8 text-xs tracking-[0.08em] text-white/55">
          © 2026 City Go Taxi. Built for NYC airport transfers.
        </p>
      </FlowSection>
    </FlowArt>
  );
}

