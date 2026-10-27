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
