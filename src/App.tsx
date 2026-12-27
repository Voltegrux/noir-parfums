import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from 'react'
import { layers, perfumes } from './data'
import { animateScent, mountMotion, navigate } from './motion'

import { Logo, Links, Photo } from './shared'
const Overlay = lazy(() => import('./Overlay'))

function Arrow({ direction = 'right' }: { direction?: string }) {
  return (
    <svg
      className={'arrow ' + direction}
      width="30"
      height="18"
      viewBox="0 0 30 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path d="M1 9h27m-8-7 8 7-8 7" />
    </svg>
  )
}
function useSlider() {
  const [active, set] = useState(0)
  const change = (step: number) => set((i) => (i + step + perfumes.length) % perfumes.length)
  const start = useRef<[number, number]>([0, 0])
  return {
    active,
    set,
    change,
    events: {
      onKeyDown(e: KeyboardEvent) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          change(e.key === 'ArrowRight' ? 1 : -1)
        }
      },
      onTouchStart(e: TouchEvent) {
        start.current = [e.touches[0].clientX, e.touches[0].clientY]
      },
      onTouchEnd(e: TouchEvent) {
        const dx = e.changedTouches[0].clientX - start.current[0],
          dy = e.changedTouches[0].clientY - start.current[1]
        if (Math.abs(dx) > Math.max(46, Math.abs(dy) * 1.5)) change(dx > 0 ? -1 : 1)
      },
    },
  }
}
function Arrows({ move, label }: { move: (n: number) => void; label: string }) {
  return (
    <div className="arrows">
      <button className="round" type="button" aria-label={'Previous ' + label} onClick={() => move(-1)}>
        <Arrow direction="left" />
      </button>
      <button className="round" type="button" aria-label={'Next ' + label} onClick={() => move(1)}>
        <Arrow />
      </button>
    </div>
  )
}
function Hero() {
  const { active, change, events } = useSlider()
  return (
    <section id="home" tabIndex={-1} aria-label="NOIR Parfums" {...events}>
      <div className="hero-art">
        <div className="camera">
          {perfumes.map((p, i) => (
            <div
              key={p.name}
              className={'slide ' + (active === i ? 'current' : '')}
              aria-hidden={active !== i}
            >
              <Photo file={p.photo} alt={p.name + ' — ' + p.scene} priority={i === 0} />
            </div>
          ))}
        </div>
      </div>
      <div className="hero-text">
        <h1>
          <span className="line">
            <span>Beyond scent.</span>
          </span>{' '}
          <span className="line">
            <span>
              Beyond <em>ordinary</em>.
            </span>
          </span>
        </h1>
        <p>Discover the art of being unforgettable.</p>
        <a className="cta" href="#collection">
          Explore the collection <Arrow />
        </a>
      </div>
      <div className="hero-bottom">
        <a href="#philosophy" className="scroll">
          <Arrow direction="down" />
          Scroll to discover
        </a>
        <div className="slide-controls">
          <div aria-live="polite" className="counter">
            <span>{perfumes[active].name}</span>
            <span className="meter">
              <i style={{ transform: 'translateX(' + active * 100 + '%)' }} />
            </span>
          </div>
          <Arrows label="campaign image" move={change} />
        </div>
      </div>
    </section>
  )
}
function Philosophy() {
  return (
    <section id="philosophy" tabIndex={-1} className="grid">
      <div className="portrait">
        <Photo file="skin" alt="Golden light falling across the nape of a neck" />
      </div>
      <div className="statement">
        <p className="label">Our philosophy</p>
        <h2>
          <span className="line">
            <span>Some things</span>
          </span>{' '}
          <span className="line">
            <span>
              cannot be <em>seen</em>.
            </span>
          </span>
        </h2>
        <p className="copy">
          Fragrance is more than a scent. It is a memory, an emotion, an invisible expression of who we
          are.
        </p>
      </div>
    </section>
  )
}
function Collection({ open }: { open: (i: number) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const go = (i: number, immediate = false) => {
    const row = track.current!
    const section = document.getElementById('collection')!
    if (section.classList.contains('pinned')) {
      const distance = section.offsetHeight - window.innerHeight
      navigate(section.offsetTop + (distance * i) / 2, immediate)
    } else
      row.scrollTo({
        left: row.clientWidth * i,
        behavior:
          immediate || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
  }
  useEffect(() => {
    const row = track.current!
    const section = document.getElementById('collection')!
    const update = () => {
      const ratio = section.classList.contains('pinned')
        ? -section.getBoundingClientRect().top / (section.offsetHeight - window.innerHeight)
        : row.scrollLeft / (row.clientWidth * 2)
      setIndex(Math.max(0, Math.min(2, Math.round(ratio * 2))))
    }
    window.addEventListener('scroll', update, { passive: true })
    row.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      row.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <section id="collection" tabIndex={-1} aria-label="The collection">
      <div className="gallery">
        <div className="gallery-top">
          <h2 className="label">The collection</h2>
          <div className="steps">
            {perfumes.map((p, i) => (
              <button
                type="button"
                key={p.name}
                aria-label={'Show ' + p.name}
                aria-pressed={i === index}
                onClick={() => go(i)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="track" ref={track} data-lenis-prevent-horizontal="">
          <div className="rail">
            {perfumes.map((p, i) => (
              <article key={p.name} className="product">
                <div className="pack">
                  <img
                    width="579"
                    height="887"
                    loading="lazy"
                    src={'/trio' + i + '.webp'}
                    alt={p.name + ' eau de parfum'}
                  />
                </div>
                <div className="details">
                  <h3>{p.name}</h3>
                  <p>{p.notes.join(', ')}</p>
                  <p>
                    50 ml <span className="price">€{p.price}</span>
                  </p>
                  <button
                    type="button"
                    className="cta"
                    aria-label={'Discover ' + p.name}
                    aria-haspopup="dialog"
                    onFocus={(e) => {
                      if (e.currentTarget.matches(':focus-visible')) go(i, true)
                    }}
                    onClick={() => open(i)}
                  >
                    Discover <Arrow />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="progress">
          <i style={{ ['--ratio' as string]: (index + 1) / 3 }} />
        </div>
      </div>
    </section>
  )
}
function Experience() {
  const { active, set, change, events } = useSlider()
  const root = useRef<HTMLElement>(null)
  const previous = useRef(0)
  const product = perfumes[active]
  useLayoutEffect(() => {
    const last = previous.current
    previous.current = active
    if (last !== active) return animateScent(root.current!, last, active)
  }, [active])
  return (
    <section
      id="experience"
      ref={root}
      className={'mood mood-' + active}
      aria-label="Fragrance portraits"
      {...events}
    >
      <div className="mood-top">
        <h2>An invisible signature.</h2>
      </div>
      <div aria-hidden="true" className="giant" key={active} data-word={product.name} />
      <div className="mood-photo">
        {perfumes.map((p, i) => (
          <div
            className={'exposure ' + (active === i ? 'selected' : '')}
            key={p.name}
            aria-hidden={active !== i}
          >
            <Photo file={p.photo} alt={p.scene} />
          </div>
        ))}
      </div>
      <div className="profile" aria-live="polite" aria-atomic="true">
        <h3>{product.name}</h3>
        <p>{product.text}</p>
        <ul>
          {product.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
      <div className="mood-controls">
        <div className="choices">
          {perfumes.map((p, i) => (
            <button type="button" key={p.name} aria-pressed={active === i} onClick={() => set(i)}>
              {p.name}
            </button>
          ))}
        </div>
        <Arrows label="fragrance" move={change} />
      </div>
    </section>
  )
}
function Anatomy() {
  return (
    <section id="anatomy" aria-label="How a fragrance unfolds">
      <div className="study">
        <div className="study-heading">
          <h2 className="label">The anatomy</h2>
          <p>How a fragrance unfolds</p>
        </div>
        {layers.map((l, i) => (
          <article className={'layer layer-' + i} key={l.note}>
            <div className="ingredient">
              <img
                width="500"
                height="1024"
                loading="lazy"
                src={'/notes' + i + '.webp'}
                alt={['Fresh bergamot fruit', 'Golden resin', 'Cedar shavings'][i]}
              />
            </div>
            <div className="layer-info">
              <p className="label">{l.title}</p>
              <h3>{l.note}</h3>
              <p className="copy">{l.copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
function Craft() {
  return (
    <section id="craftsmanship" tabIndex={-1}>
      <p className="label">Craftsmanship</p>
      <div className="craft-title">
        <h2>
          Crafted with <em>intention</em>.
        </h2>
        <p className="copy">
          Every composition begins with a question. Every ingredient has a purpose. Nothing is
          accidental.
        </p>
      </div>
      <div className="workshop">
        <Photo file="craft" alt="A drop of perfume oil poised over a glass bottle" />
      </div>
    </section>
  )
}
function Footer() {
  return (
    <footer id="contact" tabIndex={-1}>
      <div className="end-top">
        <h2>
          Leave a trace.
          <br />
          <em>Not a shadow</em>.
        </h2>
        <nav aria-label="Footer">
          <Links />
        </nav>
        <div className="contact">
          <h3>Contact</h3>
          <p>
            NOIR is a fictional perfume house. This portfolio concept does not accept enquiries or
            orders.
          </p>
        </div>
      </div>
      <div className="mast" aria-hidden="true">
        NOIR
      </div>
      <div className="legal">
        <span>© NOIR Parfums / Portfolio concept</span>
        <a href="#home">
          Back to top <Arrow direction="up" />
        </a>
      </div>
    </footer>
  )
}
export default function App() {
  const [overlay, open] = useState<number | 'menu' | null>(null)
  useLayoutEffect(() => mountMotion(), [])
  // Escape can arrive before the first lazy dialog has mounted.
  useLayoutEffect(() => {
    if (overlay === null) return
    const cancelPending = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) open(null)
    }
    window.addEventListener('keydown', cancelPending)
    return () => window.removeEventListener('keydown', cancelPending)
  }, [overlay])
  return (
    <div
      onClick={(e) => {
        const link = (e.target as Element).closest('a')
        if (!link || !link.hash || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const target = document.getElementById(link.hash.slice(1))
        if (!target) return
        e.preventDefault()
        open(null)
        requestAnimationFrame(() => {
          if (location.hash !== link.hash) history.pushState(null, '', link.hash)
          navigate(target)
          target.focus({ preventScroll: true })
        })
      }}
    >
      <header>
        <Logo />
        <nav aria-label="Primary">
          <Links />
        </nav>
        <button
          className="toggle"
          type="button"
          onClick={() => open('menu')}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={overlay === 'menu'}
        >
          <span />
          <span />
        </button>
      </header>
      <main>
        <Hero />
        <Philosophy />
        <Collection open={open} />
        <Experience />
        <Anatomy />
        <Craft />
      </main>
      <Footer />
      {overlay !== null && (
        <Suspense fallback={null}>
          <Overlay item={overlay} close={() => open(null)} />
        </Suspense>
      )}
    </div>
  )
}
