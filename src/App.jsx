import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'

const Country = lazy(() => import('./pages/Country'))
const Universities = lazy(() => import('./pages/Universities'))
const UniversityDetail = lazy(() => import('./pages/UniversityDetail'))
const Level = lazy(() => import('./pages/Level'))
const Scholarships = lazy(() => import('./pages/Scholarships'))
const About = lazy(() => import('./pages/About'))
const TeamMember = lazy(() => import('./pages/TeamMember'))
const Contact = lazy(() => import('./pages/Contact'))
const Apply = lazy(() => import('./pages/Apply'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const Ielts = lazy(() => import('./pages/Ielts'))
const Legal = lazy(() => import('./pages/Legal'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Pages other than Home load on demand. The fallback keeps the footer from jumping up while
// the code arrives; on first load the prerendered HTML stays on screen instead.
const page = (Page, props) => (
  <Suspense
    fallback={
      <div className="min-h-[70vh] px-5 pt-14">
        <p className="mx-auto m-0 max-w-6xl text-lg text-slate" role="status">
          Loading the page…
        </p>
      </div>
    }
  >
    <Page {...props} />
  </Suspense>
)

// The pages people go to next from the home page, fetched while the browser is idle so that moving to
// them does not show the loading line.
if (typeof window !== 'undefined') {
  const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500))
  later(() => {
    import('./pages/Contact')
    import('./pages/Apply')
    import('./pages/Universities')
    import('./pages/UniversityDetail')
  })
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

// Shared by the browser (BrowserRouter above) and the prerender step (StaticRouter).
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/italy" element={page(Country, { which: 'italy' })} />
        <Route path="/france" element={page(Country, { which: 'france' })} />
        <Route path="/universities" element={page(Universities)} />
        <Route path="/universities/bachelors" element={page(Level, { which: 'bachelor' })} />
        <Route path="/universities/masters" element={page(Level, { which: 'master' })} />
        <Route path="/universities/:slug" element={page(UniversityDetail)} />
        <Route path="/scholarships" element={page(Scholarships)} />
        <Route path="/ielts-practice" element={page(Ielts)} />
        <Route path="/blog" element={page(Blog)} />
        <Route path="/blog/:slug" element={page(BlogPost)} />
        <Route path="/about" element={page(About)} />
        <Route path="/team/:slug" element={page(TeamMember)} />
        <Route path="/contact" element={page(Contact)} />
        <Route path="/apply" element={page(Apply)} />
        <Route path="/privacy" element={page(Legal, { which: 'privacy' })} />
        <Route path="/terms" element={page(Legal, { which: 'terms' })} />
        <Route path="*" element={page(NotFound)} />
      </Route>
    </Routes>
  )
}
