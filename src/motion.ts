import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let scroll: Lenis | undefined
export function navigate(target: HTMLElement | number, immediate = false) {
  if (scroll) scroll.scrollTo(target, { immediate, duration: 0.92 })
  else
    window.scrollTo({
      top: typeof target === 'number' ? target : target.offsetTop,
      behavior: immediate || still() ? 'instant' : 'smooth',
    })
}
export function animateDialog(el: HTMLDialogElement) {
  scroll?.stop()
  const ctx = gsap.context(() => {
    if (still()) return
    const menu = el.classList.contains('menu')
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from(el, { clipPath: 'inset(0 0 100% 0)', duration: menu ? 0.55 : 0.38 })
    if (menu)
      tl.from('nav a', { y: 36, opacity: 0, stagger: 0.065, duration: 0.42 }, 0.14).from(
        '.menu-art img',
        { scale: 1.14, opacity: 0, duration: 0.68 },
        0.16,
      )
    else tl.from('.modal-text', { opacity: 0, y: 18, duration: 0.36 }, 0.1)
  }, el)
  return () => {
    ctx.revert()
    scroll?.start()
  }
}
export function animateScent(el: HTMLElement, from: number, to: number) {
  if (still()) return
  const frames = el.querySelectorAll('.exposure')
  const forward = (to - from + 3) % 3 === 1
  const ctx = gsap.context(() => {
    const css = getComputedStyle(el)
    const next = css.backgroundColor,
      ink = css.color
    el.classList.replace('mood-' + to, 'mood-' + from)
    const old = css.backgroundColor,
      oldInk = css.color
    el.classList.replace('mood-' + from, 'mood-' + to)
    gsap
      .timeline({ defaults: { ease: 'power3.out', duration: 0.72 } })
      .fromTo(
        el,
        { backgroundColor: old, color: oldInk },
        { backgroundColor: next, color: ink, clearProps: 'backgroundColor,color' },
        0,
      )
      .fromTo(frames[from], { opacity: 1 }, { opacity: 0, duration: 0.66 }, 0)
      .fromTo(
        frames[to],
        {
          zIndex: 1,
          clipPath: forward ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',
          scale: 1.09,
          opacity: 0.35,
        },
        {
          clipPath: 'inset(0 0% 0 0%)',
          opacity: 1,
          scale: 1,
          clearProps: 'zIndex,clipPath,transform,opacity',
        },
        0,
      )
      .from('.giant', { xPercent: forward ? 7 : -7, opacity: 0 }, 0)
      .from('.profile > *', { y: 18, opacity: 0, stagger: 0.045, clipPath: 'inset(0 0 100% 0)' }, 0.04)
  }, el)
  return () => ctx.revert()
}
function mountGallery() {
  const collection = document.querySelector<HTMLElement>('#collection')!
  const row = collection.querySelector<HTMLElement>('.track')!
  const rail = row.firstElementChild
  row.scrollLeft = 0
  collection.classList.add('pinned')
  const trigger = {
    trigger: collection,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
  }
  // Give each bottle time to settle while preserving native input and reverse scrolling.
  const ramp = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * gsap.utils.clamp(0, 1, t))
  const dwell = (t: number) => (ramp((t - 0.07) / 0.32) + ramp((t - 0.61) / 0.32)) / 2
  gsap.fromTo(rail, { x: 0, xPercent: 0 }, { xPercent: -200, ease: dwell, scrollTrigger: trigger })
  gsap.fromTo('.progress i', { scaleX: 1 / 3 }, { scaleX: 1, ease: 'none', scrollTrigger: trigger })
  return () => {
    collection.classList.remove('pinned')
    ;(rail as HTMLElement).style.removeProperty('transform')
  }
}
function mountNotes() {
  const anatomy = document.querySelector<HTMLElement>('#anatomy')!
  anatomy.classList.add('pinned')
  const study = anatomy.querySelector<HTMLElement>('.study')!
  const styles = getComputedStyle(study)
  const tl = gsap.timeline({
    scrollTrigger: { trigger: anatomy, start: 'top top', end: 'bottom bottom', scrub: true },
    defaults: { ease: 'none' },
  })
  tl.set(study, { backgroundColor: styles.getPropertyValue('--leaf') })
  for (const i of [1, 2]) {
    const next = '.layer-' + i
    const at = i - 0.68
    tl.to(
      study,
      { backgroundColor: styles.getPropertyValue(i === 1 ? '--resin' : '--bark'), duration: 0.52 },
      at,
    )
      .to('.layer-' + (i - 1) + ' .layer-info', { opacity: 0, y: -20, duration: 0.2 }, at)
      .from(next + ' .ingredient', { clipPath: 'inset(100% 0 0 0)', duration: 0.52 }, at)
      .from(next + ' img', { scale: 1.12, duration: 0.68 }, at)
      .from(next + ' .layer-info', { opacity: 0, y: 24, duration: 0.3 }, at + 0.21)
  }
  return () => {
    anatomy.classList.remove('pinned')
    study.style.removeProperty('background-color')
    study
      .querySelectorAll<HTMLElement>('.layer-info, .ingredient, .ingredient img')
      .forEach((el) => el.removeAttribute('style'))
  }
}
export function mountMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const mm = gsap.matchMedia()
  const header = document.querySelector('header')!
  const home = document.getElementById('home')!
  const sections = [
    'philosophy',
    'collection',
    'experience',
    'anatomy',
    'craftsmanship',
    'contact',
  ].map((id) => document.getElementById(id)!)
  const updateHeader = () => {
    const y = window.scrollY
    const ix = sections.findLastIndex((section) => section.offsetTop <= y + 36)
    header.classList.toggle('solid', y > home.offsetHeight * 0.6)
    header.classList.toggle('light', [0, 1, 3, 4].includes(ix))
  }
  window.addEventListener('scroll', updateHeader, { passive: true })
  window.addEventListener('resize', updateHeader)
  updateHeader()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from('.hero-art', { clipPath: 'inset(0 0 7% 0)', duration: 0.85 })
      .from('h1 .line>span', { yPercent: 103, stagger: 0.11, duration: 0.78 }, 0.02)
      .from('.hero-text p,.hero-text .cta', { opacity: 0, y: 14, duration: 0.5, stagger: 0.08 }, 0.26)
    gsap
      .timeline({
        scrollTrigger: { trigger: '#philosophy', start: 'top 78%', once: true },
        defaults: { duration: 0.84, ease: 'power3.out' },
      })
      .from('.portrait', { clipPath: 'inset(0 100% 0 0)' })
      .from('.statement .label', { opacity: 0 }, 0.08)
      .from('.statement .line>span', { yPercent: 105, stagger: 0.09 }, 0.12)
      .from('.statement .copy', { opacity: 0, y: 22 }, 0.24)
    gsap.from('.craft-title h2', {
      yPercent: 18,
      opacity: 0,
      duration: 0.65,
      scrollTrigger: { trigger: '.craft-title', start: 'top 88%', once: true },
    })
    gsap
      .timeline({
        scrollTrigger: { trigger: '.workshop', start: 'top 95%', end: 'top 10%', scrub: true },
        defaults: { ease: 'none' },
      })
      .from('.workshop', { clipPath: 'inset(0 16% 0 16%)' }, 0)
      .from('.workshop img', { scale: 1.22, yPercent: 5 }, 0)
    gsap.from('.mast', {
      yPercent: 23,
      clipPath: 'inset(0 0 65% 0)',
      scrollTrigger: { trigger: 'footer', start: 'top 90%', end: 'bottom bottom', scrub: true },
    })
  })
  mm.add(
    '(min-width:1001px) and (min-height:640px) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    () => {
      const lenis = new Lenis({
        lerp: 0.115,
        smoothWheel: true,
        prevent: (node) => node.tagName === 'DIALOG',
      })
      scroll = lenis
      lenis.on('scroll', ScrollTrigger.update)
      if (document.querySelector('dialog[open]')) lenis.stop()
      const tick = (t: number) => lenis.raf(t * 1000)
      gsap.ticker.add(tick)
      const resetGallery = mountGallery()
      const resetNotes = mountNotes()
      const x = gsap.quickTo('.camera', 'x', { duration: 1, ease: 'power2.out' })
      const y = gsap.quickTo('.camera', 'y', { duration: 1, ease: 'power2.out' })
      const move = (e: PointerEvent) => {
        x((e.clientX / window.innerWidth - 0.5) * 16)
        y((e.clientY / window.innerHeight - 0.5) * 12)
      }
      const center = () => {
        x(0)
        y(0)
      }
      home.addEventListener('pointermove', move)
      home.addEventListener('pointerleave', center)
      gsap.set('.camera', { scale: 1.02 })
      gsap
        .timeline({
          scrollTrigger: { trigger: home, start: 'top top', end: 'bottom top', scrub: true },
          defaults: { ease: 'none' },
        })
        .to('.hero-art', { yPercent: 14, scale: 1.07 }, 0)
        .to('.hero-text', { yPercent: -12, opacity: 0 }, 0)
      gsap.fromTo(
        '.portrait img',
        { scale: 1.15, yPercent: -6 },
        { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.portrait', scrub: true } },
      )
      return () => {
        home.removeEventListener('pointermove', move)
        home.removeEventListener('pointerleave', center)
        resetNotes()
        resetGallery()
        gsap.ticker.remove(tick)
        lenis.destroy()
        scroll = undefined
      }
    },
  )
  let mounted = true
  document.fonts.ready.then(() => {
    if (mounted) {
      ScrollTrigger.refresh()
      updateHeader()
    }
  })
  return () => {
    mounted = false
    mm.revert()
    window.removeEventListener('scroll', updateHeader)
    window.removeEventListener('resize', updateHeader)
  }
}
