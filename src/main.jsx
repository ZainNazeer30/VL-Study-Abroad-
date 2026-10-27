import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Built pages arrive prerendered, so React adopts that HTML. The dev server sends an empty root.
if (container.firstElementChild) {
  hydrateRoot(container, app, {
    onRecoverableError(error) {
      console.warn('Hydration recovered:', error?.message || error)
    },
  })
} else {
  createRoot(container).render(app)
}
