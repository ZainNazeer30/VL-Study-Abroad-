const WIDTHS = [640, 1024, 1600]

function isUnsplash(src) {
  return typeof src === 'string' && src.startsWith('https://images.unsplash.com/') && /[?&]w=\d+/.test(src)
}

/** The same photo at width w, keeping the crop's aspect ratio when the URL fixes a height. */
function unsplashAt(src, w) {
  const ow = Number((src.match(/[?&]w=(\d+)/) || [])[1])
  const oh = Number((src.match(/[?&]h=(\d+)/) || [])[1])
  let out = src.replace(/([?&])w=\d+/, `$1w=${w}`)
  if (ow && oh) out = out.replace(/([?&])h=\d+/, `$1h=${Math.round((w * oh) / ow)}`)
  return out
}

export function unsplashSrcSet(src) {
  if (!isUnsplash(src)) return undefined
  return WIDTHS.map((w) => `${unsplashAt(src, w)} ${w}w`).join(', ')
}

/** The same photo with another crop: w by h, centred on x (0 is the left edge, 1 the right). */
export function unsplashCrop(src, w, h, x = 0.5) {
  const base = src.split('?')[0]
  return `${base}?auto=format&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=0.5&w=${w}&h=${h}&q=75`
}
