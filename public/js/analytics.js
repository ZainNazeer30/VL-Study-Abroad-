// Google Analytics with Consent Mode v2. Everything starts denied; src/lib/consent.js grants
// analytics_storage only after the visitor accepts in the cookie notice. Loaded as a regular
// script before gtag.js so the defaults are in place before the tag reads them.
window.dataLayer = window.dataLayer || []
function gtag() {
  window.dataLayer.push(arguments)
}
window.gtag = gtag

gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500,
})
gtag('js', new Date())
gtag('config', 'G-T871688R35', { send_page_view: false, anonymize_ip: true })
