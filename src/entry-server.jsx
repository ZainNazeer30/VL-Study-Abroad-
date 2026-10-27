import { StrictMode } from 'react'
import { renderToPipeableStream } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { PassThrough } from 'node:stream'
import { AppRoutes } from './App.jsx'
import { ssrHead } from './hooks/useSeo.js'

// Build-time render used by scripts/prerender.mjs to write one HTML file per route.
//
// Each route is rendered twice. The first pass only resolves the page's lazy import; the second
// renders with the component in hand, so React writes it inline with its Suspense markers, which
// is the shape src/main.jsx can hydrate in place.

function renderOnce(url) {
  return new Promise((resolve, reject) => {
    let out = ''
    const sink = new PassThrough()
    sink.on('data', (c) => (out += c))
    sink.on('end', () => resolve(out))
    sink.on('error', reject)

    const { pipe, abort } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </StrictMode>,
      {
        // Keep finished boundaries inline rather than streamed into a hidden div.
        progressiveChunkSize: Number.MAX_SAFE_INTEGER,
        // onAllReady, not onShellReady: we want the finished page, not the first paint.
        onAllReady() {
          pipe(sink)
        },
        onError(err) {
          reject(err)
        },
      },
    )

    // A page that never settles should fail the build loudly rather than write a half-page.
    setTimeout(() => {
      abort()
      reject(new Error(`Render timed out for ${url}`))
    }, 20000).unref?.()
  })
}

export async function render(url) {
  await renderOnce(url)

  ssrHead.current = null
  const html = await renderOnce(url)

  if (html.includes('<div hidden') || html.includes('<!--$?-->') || html.includes('<!--$!-->')) {
    throw new Error(`${url} rendered as a Suspense shell, not inline HTML`)
  }

  return { html, head: ssrHead.current }
}
