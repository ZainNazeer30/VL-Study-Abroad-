import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.svg'
import { BRAND, NAV_ITEMS } from '../data/site'
import { withChoice } from '../lib/choice'
import { useCtaChoice } from '../hooks/useCtaChoice'

const linkClass = (active) =>
  `block whitespace-nowrap rounded-full px-3.5 pb-1.5 pt-2 text-[1.0625rem] font-semibold leading-tight transition-colors ${
    active ? 'bg-surface text-navy' : 'text-navy hover:bg-surface'
  }`

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function Dropdown({ item, active }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const id = `menu-${item.to.slice(1)}`

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('mousedown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('mousedown', close)
    }
  }, [open])

  return (
    <div
      ref={ref}
      className="relative flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <NavLink to={item.to} end className={linkClass(active)}>
        {item.label}
      </NavLink>
      <button
        type="button"
        aria-label={`More in ${item.label}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="-ml-2.5 cursor-pointer rounded-full p-2 text-navy hover:bg-surface"
      >
        <Chevron open={open} />
      </button>

      {open && (
        <ul
          id={id}
          className="absolute left-0 top-full z-50 m-0 min-w-56 list-none rounded-2xl bg-white p-2 shadow-[0_12px_40px_rgb(15_27_61/0.16)]"
        >
          {item.children.map((c) => (
            <li key={c.to}>
              <NavLink
                to={c.to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-3.5 pb-2 pt-2.5 font-medium leading-tight hover:bg-surface ${isActive ? 'text-navy font-semibold' : 'text-ink'}`
                }
              >
                {c.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  // The booking button carries the page's context (Italy on /italy, Sciences Po on its page).
  const cta = useCtaChoice()
  const toggle = useRef(null)
  // Escape closes the phone menu and puts the focus back on the menu button.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  const { pathname } = useLocation()
  const isUnder = (to) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4 xl:px-0">
        <Link to="/" className="flex flex-1 items-center gap-3 min-[1120px]:flex-none" onClick={close}>
          <img src={logo} alt="" width="51" height="38" className="h-[38px] w-auto" />
          <span className="leading-tight">
            <span className="block text-xl font-bold leading-none tracking-tight text-navy">
              {BRAND.name}
            </span>
            <span className="block text-sm leading-tight text-slate">{BRAND.suffix}</span>
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden flex-1 items-center justify-center gap-0.5 min-[1120px]:flex"
        >
          {NAV_ITEMS.map((item) =>
            item.children ? (
              <Dropdown key={item.to} item={item} active={isUnder(item.to)} />
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => linkClass(isActive)}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <Link
          to={withChoice('/contact', cta)}
          className="btn-primary btn-sm hidden sm:inline-flex"
          onClick={close}
        >
          Book a free call
        </Link>

        <button
          ref={toggle}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-12 w-12 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-full border-0 bg-surface min-[1120px]:hidden"
        >
          <span
            className={`h-0.5 w-5 bg-navy transition-transform ${open ? 'translate-y-1 rotate-45' : ''}`}
          />
          <span
            className={`h-0.5 w-5 bg-navy transition-transform ${open ? '-translate-y-1 -rotate-45' : ''}`}
          />
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain bg-white px-5 pb-10 pt-2 min-[1120px]:hidden"
          onClick={(e) => e.target.closest('a') && close()}
        >
          <ul className="m-0 list-none p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `block py-2.5 text-3xl font-bold tracking-tight ${isActive ? 'text-blue' : 'text-navy'}`
                  }
                >
                  {item.label}
                </NavLink>
                {item.children && (
                  <ul className="m-0 list-none pb-2 pl-4">
                    {item.children
                      .filter((c) => c.to !== item.to)
                      .map((c) => (
                        <li key={c.to}>
                          <NavLink
                            to={c.to}
                            end
                            className={({ isActive }) =>
                              `block py-1.5 text-xl ${isActive ? 'font-semibold text-blue' : 'text-slate'}`
                            }
                          >
                            {c.label}
                          </NavLink>
                        </li>
                      ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Link to={withChoice('/contact', cta)} className="btn-primary mt-4 w-full sm:hidden">
            Book a free 30-minute call
          </Link>
        </nav>
      )}
    </header>
  )
}
