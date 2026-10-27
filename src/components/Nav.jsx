import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.png'
import { BRAND, NAV_ITEMS } from '../data/site'

const linkClass = (active) =>
  `block whitespace-nowrap border-b-2 py-1 text-[0.9375rem] transition-colors ${
    active ? 'border-gold text-navy' : 'border-transparent text-ink hover:text-navy'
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
      className="relative flex items-center gap-1"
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
        className="cursor-pointer p-1 text-ink hover:text-navy"
      >
        <Chevron open={open} />
      </button>

      {open && (
        <ul
          id={id}
          className="absolute left-0 top-full z-50 m-0 min-w-52 list-none rounded-md border border-line bg-white p-1.5"
        >
          {item.children.map((c) => (
            <li key={c.to}>
              <NavLink
                to={c.to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded px-3 py-2 text-[0.9375rem] hover:bg-surface ${isActive ? 'text-navy font-semibold' : 'text-ink'}`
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
  const { pathname } = useLocation()
  const isUnder = (to) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3 xl:px-0">
        <Link to="/" className="flex flex-1 items-center gap-2.5 lg:flex-none" onClick={close}>
          <img src={logo} alt="" width="40" height="40" className="h-10 w-10 object-contain" />
          <span className="leading-tight">
            <span className="block font-serif text-lg font-semibold text-navy">{BRAND.name}</span>
            <span className="block text-xs text-mist">{BRAND.suffix}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-6 lg:flex">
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

        <Link to="/contact" className="btn-primary btn-sm hidden sm:inline-flex" onClick={close}>
          Free consultation
        </Link>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-line bg-white lg:hidden"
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
          className="border-t border-line-soft bg-white px-4 pb-5 pt-2 lg:hidden"
          onClick={(e) => e.target.closest('a') && close()}
        >
          <ul className="m-0 list-none p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `block border-b border-line-soft py-3 text-lg ${isActive ? 'font-semibold text-navy' : 'text-ink'}`
                  }
                >
                  {item.label}
                </NavLink>
                {item.children && (
                  <ul className="m-0 list-none border-b border-line-soft py-1 pl-4">
                    {item.children
                      .filter((c) => c.to !== item.to)
                      .map((c) => (
                        <li key={c.to}>
                          <NavLink
                            to={c.to}
                            end
                            className={({ isActive }) =>
                              `block py-2 ${isActive ? 'font-semibold text-navy' : 'text-slate'}`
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
          <Link to="/contact" className="btn-primary mt-4 w-full sm:hidden">
            Free consultation
          </Link>
        </nav>
      )}
    </header>
  )
}
