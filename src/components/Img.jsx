import { useState } from 'react'
import { unsplashSrcSet } from '../lib/unsplash'

export default function Img({ image, className = '', loading = 'lazy', fetchPriority }) {
  const instant = loading === 'eager'
  const [stage, setStage] = useState(0) // 0 = main photo, 1 = fallback photo, 2 = gave up
  const [loaded, setLoaded] = useState(false)

  if (!image) return null
  const usingFallback = stage === 1
  const src = usingFallback ? image.fallback : image.src
  // Our own photos come with a hand made srcSet. Unsplash photos get one generated, so a phone
  // no longer downloads the 1600 pixel version.
  const srcSet = usingFallback ? undefined : image.srcSet || unsplashSrcSet(src)
  const sizes = srcSet ? image.sizes || '100vw' : undefined
  if (stage >= 2 || !src) {
    return <div className={`${positioning(className)} overflow-hidden bg-surface ${className}`} />
  }

  const img = (
    <img
      key={stage}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={image.alt || ''}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        setLoaded(false)
        setStage((s) => (s === 0 && image.fallback ? 1 : 2))
      }}
      style={image.position ? { objectPosition: image.position } : undefined}
      className={`w-full h-full object-cover ${
        instant ? '' : `transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`
      }`}
    />
  )

  return (
    <div className={`${positioning(className)} overflow-hidden bg-surface ${className}`}>
      {image.webpSet && !usingFallback ? (
        <picture>
          <source type="image/webp" srcSet={image.webpSet} sizes={image.sizes} />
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
