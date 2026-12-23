import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Nav from './Nav'
import Footer from './Footer'
import BottomBar from './BottomBar'
import ErrorBoundary from './ErrorBoundary'
import Breadcrumbs from './Breadcrumbs'
import CookieNotice from './CookieNotice'
import { usePageviews } from '../hooks/usePageviews'
import ChoiceProvider from './ChoiceProvider'

export default function Layout() {
  const { pathname } = useLocation()

  usePageviews()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <ChoiceProvider>
      <div className="w-full bg-white min-h-screen relative font-sans text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-2 focus:left-2 focus:bg-white focus:text-navy focus:font-display focus:font-semibold focus:text-sm focus:px-4 focus:py-2.5 focus:rounded-lg focus:outline-2 focus:outline-navy"
        >
          Skip to content
        </a>
        {/* Early in the page, so a keyboard reaches the question before the menu. */}
        <CookieNotice />

        <Nav />
        <main id="main">
          <Breadcrumbs />
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
        <Footer />
        <BottomBar />
      </div>
    </ChoiceProvider>
  )
}
