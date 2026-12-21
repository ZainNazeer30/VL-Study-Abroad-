import { useCallback, useEffect, useRef, useState } from 'react'

const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

const WHY = {
  NotAllowedError:
    'Your browser blocked the microphone. Press the icon next to the web address, allow the microphone and try again.',
  NotFoundError: 'We could not find a microphone on this device.',
  NotReadableError: 'Another app is using your microphone. Close it and try again.',
}

/** Records the microphone for at most `limit` seconds. The sound stays in the browser until it is sent. */
export function useRecorder(limit) {
  const [state, setState] = useState('ready') // ready, asking, recording, done
  const [seconds, setSeconds] = useState(0)
  const [clip, setClip] = useState(null) // { blob, url }
  const [error, setError] = useState('')
  const recorder = useRef(null)
  const alive = useRef(true)

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }, [])

  const clear = useCallback(() => {
    setClip((old) => {
      if (old) URL.revokeObjectURL(old.url)
      return null
    })
    setSeconds(0)
    setError('')
    setState('ready')
  }, [])

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (recorder.current?.state === 'recording') recorder.current.stop()
    }
  }, [])

  useEffect(() => {
    if (state !== 'recording') return
    const started = Date.now()
    const id = setInterval(() => {
      const now = Math.floor((Date.now() - started) / 1000)
      setSeconds(now)
      if (now >= limit) stop()
    }, 200)
    return () => clearInterval(id)
  }, [state, limit, stop])

  const start = async () => {
    clear()
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('This browser cannot record. Open this page in Chrome or Safari.')
      return
    }
    setState('asking')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
      const rec = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32_000 })
      const parts = []
      rec.ondataavailable = (e) => e.data.size && parts.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (!alive.current) return
        const blob = new Blob(parts, { type: rec.mimeType || mimeType })
        setClip({ blob, url: URL.createObjectURL(blob) })
        setState('done')
      }
      recorder.current = rec
      rec.start()
      setState('recording')
    } catch (err) {
      setError(WHY[err.name] || 'The microphone did not start. Please try again.')
      setState('ready')
    }
  }

  return { state, seconds, clip, error, start, stop, clear }
}

export const toBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
