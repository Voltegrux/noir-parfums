import { useLayoutEffect, useRef } from 'react'
import { animateDialog } from './motion'
import { perfumes } from './data'
import { Photo, Logo, Links } from './shared'

export default function Overlay({ item, close }: { item: number | 'menu'; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const p = item === 'menu' ? null : perfumes[item]
  useLayoutEffect(() => {
    const el = dialog.current!
    const trigger = document.activeElement
    el.showModal()
    const clean = animateDialog(el)
    return () => {
      clean()
      el.close()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className={p ? 'modal' : 'menu'}
      aria-label={p ? p.name + ' fragrance' : 'Main menu'}
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current && p) close()
      }}
    >
      <div className="panel">
        <button className="close" type="button" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
            <path d="M4 4 28 28M28 4 4 28" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        {p ? (
          <>
            <div className="modal-photo">
              <Photo file={p.photo} alt={p.scene} />
            </div>
            <div className="modal-text">
              <span className="label">NOIR / Eau de parfum</span>
              <h2>{p.name}</h2>
              <p>{p.text}</p>
              <p>{p.notes.join(', ')}</p>
              <div>
                50 ml <span className="price">€{p.price}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <Logo />
            <nav aria-label="Full menu">
              <Links />
            </nav>
            <div className="menu-art">
              <Photo file="skin" alt="" />
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
