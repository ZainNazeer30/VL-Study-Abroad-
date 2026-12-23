// Google Analytics, loaded only after the visitor presses Accept.
// This file sets up the gtag() queue and Consent Mode defaults (everything denied), but it does NOT load
// Google's script. Google's script (gtag.js) is loaded by src/lib/consent.js when the visitor accepts,
// or here on a later visit if they accepted before. Before that, and after Decline, nothing is sent to
// Google at all: no page views, no automatic form events, no cookieless pings.
window.dataLayer = window.dataLayer || []
function gtag() {
  window.dataLayer.push(arguments)
}
window.gtag = gtag
window.VL_GA_ID = 'G-T871688R35'

gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
})
gtag('js', new Date())
gtag('config', window.VL_GA_ID, { send_page_view: false, anonymize_ip: true })

// A visitor who accepted on an earlier visit: grant, then load Google's script once.
try {
  if (localStorage.getItem('vl-cookie-choice') === 'accepted') {
    gtag('consent', 'update', { analytics_storage: 'granted' })
    var s = document.createElement('script')
    s.async = true
    s.id = 'vl-gtag'
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.VL_GA_ID
    document.head.appendChild(s)
  } else {
    // Stops Google's script from sending anything, should it ever be loaded without consent.
    window['ga-disable-' + window.VL_GA_ID] = true
  }
} catch {
  window['ga-disable-' + window.VL_GA_ID] = true
}
