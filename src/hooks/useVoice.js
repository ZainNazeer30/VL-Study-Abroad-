// The microphone and the voice of the AI speaking coach.
//
// useMic: opens the microphone only when the student presses a button, records one turn at a time, and
// closes it (the browser's red dot goes away) when the session pauses or ends, the page is hidden, or the
// student leaves. While it records it measures the sound level: for the moving bars, to notice a
// recording with no voice in it (nothing is sent then), and, in hands-free mode, to stop after a pause.
// useSpeaker: reads the coach's words aloud with the browser's own voice (free, nothing to download).
// Only one thing plays at a time, and the microphone never records while the coach is speaking.
import { useCallback, useEffect, useRef, useState } from 'react'

const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

// A natural pause in a sentence is up to about a second and a half; hands-free waits a little longer.
const SILENCE_MS = 1800
const MIN_VOICE_MS = 250 // this much voice before a turn counts as speech
const NOISE_MS = 350 // the first moments measure the room, to set the voice level
// The voice level is never set above this, so a student who starts talking at once is still heard.
const LOUDEST_THRESHOLD = 0.04
const QUIETEST_THRESHOLD = 0.015

export const MIC_ERRORS = {
  NotAllowedError:
    'The microphone is blocked. Allow it with the icon next to the web address, or type your answers instead.',
  SecurityError:
    'The microphone is blocked. Allow it with the icon next to the web address, or type instead.',
  NotFoundError: 'We could not find a microphone on this device. You can type your answers instead.',
  NotReadableError: 'Another app is using the microphone. Close it and try again, or type instead.',
  unsupported:
    'This browser cannot record your voice. Type your answers, or open the page in Chrome or Safari.',
}

/** What this browser can do. Checked one by one: phones differ. */
export function voiceSupport() {
  if (typeof window === 'undefined') return { mic: false, speech: false, level: false }
  return {
    mic: Boolean(navigator.mediaDevices?.getUserMedia) && typeof window.MediaRecorder !== 'undefined',
    speech: 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined',
    level: Boolean(window.AudioContext || window.webkitAudioContext),
  }
}

export function useMic({ maxSeconds = 60, handsFree = false, onTurn }) {
  const [open, setOpen] = useState(false)
  const [recording, setRecording] = useState(false)
  const [level, setLevel] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const s = useRef({}) // stream, audio, analyser, recorder, chunks, timers
  const turnRef = useRef(onTurn)
  const settings = useRef({ maxSeconds, handsFree })
  useEffect(() => {
    turnRef.current = onTurn
    settings.current = { maxSeconds, handsFree }
  })

  const stopLoop = () => {
    cancelAnimationFrame(s.current.raf)
    clearInterval(s.current.clock)
    s.current.raf = 0
    s.current.clock = 0
  }

  /** Ends the current turn. `keep: false` throws the recording away (leaving, pausing, interrupting). */
  const finish = useCallback((keep = true) => {
    const rec = s.current.recorder
    if (!rec) return
    // Kept on the recorder itself: closing the microphone clears everything else before it stops.
    rec.keepTurn = keep
    stopLoop()
    setRecording(false)
    setLevel(0)
    if (rec.state !== 'inactive') rec.stop()
  }, [])

  const close = useCallback(() => {
    finish(false)
    stopLoop()
    s.current.stream?.getTracks().forEach((t) => t.stop())
    s.current.audio?.close?.().catch(() => {})
    s.current = {}
    setOpen(false)
    setRecording(false)
    setLevel(0)
  }, [finish])

  /** Asks for the microphone. Resolves to '' when it is open, or the reason it is not. */
  const openMic = useCallback(async () => {
    if (s.current.stream) return ''
    if (!voiceSupport().mic) return 'unsupported'
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      s.current.stream = stream
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (Ctx) {
        const audio = new Ctx()
        const analyser = audio.createAnalyser()
        analyser.fftSize = 1024
        audio.createMediaStreamSource(stream).connect(analyser)
        s.current.audio = audio
        s.current.analyser = analyser
      }
      // If the student unplugs the microphone or the system takes it away.
      stream.getTracks().forEach((t) => (t.onended = () => close()))
      setOpen(true)
      return ''
    } catch (err) {
      return err?.name || 'NotAllowedError'
    }
  }, [close])

  /** Starts recording one turn. The microphone must be open. */
  const start = useCallback(() => {
    const { stream, analyser, audio } = s.current
    if (!stream || s.current.recorder?.state === 'recording') return false
    audio?.resume?.().catch(() => {})
    const mimeType = TYPES.find((t) => window.MediaRecorder.isTypeSupported?.(t))
    const rec = new window.MediaRecorder(stream, {
      ...(mimeType && { mimeType }),
      audioBitsPerSecond: 32_000,
    })
    const chunks = []
    const began = performance.now()
    const track = { voiceMs: 0, lastVoice: 0, floor: [], threshold: 0.02, last: began }
    rec.ondataavailable = (e) => e.data?.size && chunks.push(e.data)
    rec.onstop = () => {
      if (s.current.recorder === rec) s.current.recorder = null
      if (rec.keepTurn === false) return
      const blob = new Blob(chunks, { type: rec.mimeType || mimeType || 'audio/webm' })
      const length = (performance.now() - began) / 1000
      // No level meter (an old browser): trust the length. Otherwise, did anyone speak?
      const spoke = analyser ? track.voiceMs >= MIN_VOICE_MS : length >= 1
      turnRef.current?.(spoke && blob.size > 0 ? { blob, seconds: length } : { empty: true, seconds: length })
    }
    s.current.recorder = rec
    rec.start(250)
    setRecording(true)
    setSeconds(0)

    const data = analyser ? new Float32Array(analyser.fftSize) : null
    let shown = 0
    const loop = () => {
      const now = performance.now()
      if (analyser) {
        analyser.getFloatTimeDomainData(data)
        let sum = 0
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i]
        const rms = Math.sqrt(sum / data.length)
        const step = now - track.last
        track.last = now
        if (now - began < NOISE_MS) {
          track.floor.push(rms)
          if (rms > LOUDEST_THRESHOLD) {
            track.voiceMs += step
            track.lastVoice = now
          }
        } else {
          if (track.floor.length) {
            // The quieter moments are the room; louder ones may already be the student.
            const sorted = [...track.floor].sort((x, y) => x - y)
            const quiet = sorted[Math.floor(sorted.length * 0.2)]
            track.threshold = Math.min(LOUDEST_THRESHOLD, Math.max(QUIETEST_THRESHOLD, quiet * 2.5))
            track.floor = []
          }
          if (rms > track.threshold) {
            track.voiceMs += step
            track.lastVoice = now
          }
        }
        if (now - shown > 80) {
          shown = now
          setLevel(Math.min(1, rms / 0.2))
        }
        // Hands-free: stop after a pause, once the student has said something.
        if (
          settings.current.handsFree &&
          track.voiceMs >= MIN_VOICE_MS &&
          track.lastVoice &&
          now - track.lastVoice > SILENCE_MS
        ) {
          finish(true)
          return
        }
      }
      s.current.raf = requestAnimationFrame(loop)
    }
    s.current.raf = requestAnimationFrame(loop)
    s.current.clock = setInterval(() => {
      const t = Math.floor((performance.now() - began) / 1000)
      setSeconds(t)
      if (t >= settings.current.maxSeconds) finish(true)
    }, 250)
    return true
  }, [finish])

  // Never keep the microphone when the student leaves the page or switches app.
  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === 'hidden' && s.current.stream) {
        close()
        turnRef.current?.({ left: true })
      }
    }
    const leave = () => close()
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', leave)
      close()
    }
  }, [close])

  /** Read at the moment of asking (the `open` state can be one render late). */
  const isOpen = useCallback(() => Boolean(s.current.stream), [])

  return { open, isOpen, recording, level, seconds, openMic, start, finish, close }
}

/* ---- The voice ---------------------------------------------------------------------------------- */

// A voice on the device is preferred: then the words are not sent to the browser maker to be read.
function chooseVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang))
  const rank = (v) =>
    (v.localService ? 0 : 10) + (/en[-_]GB/i.test(v.lang) ? 0 : /en[-_]US/i.test(v.lang) ? 1 : 2)
  return voices.sort((a, b) => rank(a) - rank(b))[0] || null
}

// Long text is read sentence by sentence: some browsers stop a long utterance halfway.
const sentences = (t) =>
  t
    .match(/[^.!?]+[.!?]*\s*/g)
    ?.map((x) => x.trim())
    .filter(Boolean) || [t]

export function useSpeaker({ rate = 1, muted = false } = {}) {
  const [speaking, setSpeaking] = useState(false)
  const run = useRef(0)
  const done = useRef(null)
  const supported = typeof window !== 'undefined' && voiceSupport().speech

  const cancel = useCallback(() => {
    run.current++
    if (supported) window.speechSynthesis.cancel()
    setSpeaking(false)
    done.current?.()
    done.current = null
  }, [supported])

  /**
   * Reads the text aloud. Resolves to 'done' when it has finished, 'cancelled' when it was stopped
   * (the student interrupted, paused or muted), or 'skipped' at once when muted or not supported.
   */
  const speak = useCallback(
    (t) => {
      cancel()
      if (!supported || muted || !t) return Promise.resolve('skipped')
      const id = ++run.current
      const voice = chooseVoice()
      const parts = sentences(t)
      setSpeaking(true)
      return new Promise((resolve) => {
        let i = 0
        let guard = 0
        const end = (how) => {
          clearTimeout(guard)
          if (run.current === id) setSpeaking(false)
          done.current = null
          resolve(how)
        }
        done.current = () => end('cancelled')
        const next = () => {
          if (run.current !== id) return
          if (i >= parts.length) return end('done')
          const u = new window.SpeechSynthesisUtterance(parts[i++])
          u.lang = voice?.lang || 'en-GB'
          if (voice) u.voice = voice
          u.rate = rate
          // A browser that never says "finished" must not leave the coach stuck.
          clearTimeout(guard)
          guard = setTimeout(next, 2500 + u.text.split(/\s+/).length * 600)
          u.onend = next
          u.onerror = next
          window.speechSynthesis.speak(u)
        }
        next()
      })
    },
    [cancel, muted, rate, supported],
  )

  useEffect(() => {
    if (!supported) return undefined
    // Some browsers load their voices late.
    window.speechSynthesis.getVoices()
    const leave = () => window.speechSynthesis.cancel()
    const counter = run
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      counter.current++
      window.speechSynthesis.cancel()
    }
  }, [supported])

  // Muting stops the voice at once (an outside change: the browser's speech queue).
  useEffect(() => {
    if (!muted || !supported) return
    done.current?.()
    done.current = null
    run.current++
    window.speechSynthesis.cancel()
  }, [muted, supported])

  return { speaking, speak, cancel, supported }
}
