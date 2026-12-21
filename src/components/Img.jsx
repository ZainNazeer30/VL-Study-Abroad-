import { useEffect, useRef, useState } from 'react'
import { unsplashSrcSet } from '../lib/unsplash'

export default function Img({ image, className = '', loading = 'lazy', fetchPriority, sizes: shownAt }) {
  const [stage, setStage] = useState(0) // 0 = main photo, 1 = fallback photo, 2 = gave up
  const ref = useRef(null)
  const next = () => setStage((s) => (s === 0 && image.fallback ? 1 : 2))

  // On a prerendered page the photo can fail before React attaches onError, so look once more.
  useEffect(() => {
    const el = ref.current
    if (el?.complete && el.currentSrc && el.naturalWidth === 0) next()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!image) return null
  const usingFallback = stage === 1
  const src = usingFallback ? image.fallback : image.src
  // Our own photos come with a hand made srcSet. Unsplash photos get one generated, so a phone
  // no longer downloads the 1600 pixel version.
  const srcSet = usingFallback ? undefined : image.srcSet || unsplashSrcSet(src)
  const sizes = srcSet ? shownAt || image.sizes || '100vw' : undefined
  if (stage >= 2 || !src) {
    return <div className={`${positioning(className)} overflow-hidden bg-surface ${className}`} />
  }

  const img = (
    <img
      key={stage}
      ref={ref}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={image.alt || ''}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onError={next}
      style={image.position ? { objectPosition: image.position } : undefined}
      className="h-full w-full object-cover"
    />
  )

  return (
    <div className={`${positioning(className)} overflow-hidden bg-surface ${className}`}>
      {image.webpSet && !usingFallback ? (
        <picture>
          <source type="image/webp" srcSet={image.webpSet} sizes={shownAt || image.sizes} />
          {img}
        </picture>
      ) : (
        img
      )}
    </div>
  )
}

function positioning(className) {
  return /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className) ? '' : 'relative'
}
