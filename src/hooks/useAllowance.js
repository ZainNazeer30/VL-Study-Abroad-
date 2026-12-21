import { useEffect, useState } from 'react'

const KEY = 'vl-ielts-used'

function read() {
  const day = new Date().toDateString()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.day === day) return saved
  } catch {
    // Nothing saved, or private browsing.
  }
  return { day }
}

/**
 * How often one student may use the AI teacher today. The free Groq plan has a small daily limit for the
 * whole site, so this shares it out. It is only polite sharing: the server has its own limits.
 */
export function useAllowance(job, max) {
  const [used, setUsed] = useState(0)

  // Read after the first render, so the prerendered page and the browser agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsed(read()[job] || 0)
  }, [job])

  const spend = () => {
    const now = read()
    const next = { ...now, [job]: (now[job] || 0) + 1 }
    setUsed(next[job])
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Private browsing: counted for this visit only.
    }
  }

  return { left: Math.max(0, max - used), spend }
}
