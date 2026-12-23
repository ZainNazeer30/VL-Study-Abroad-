// "WhatsApp call" stays as it is in a sentence; "Voice call" becomes "voice call".
export function methodText(method = '') {
  return method.replace(/^(Voice|Video|Phone|Email)\b/, (w) => w.toLowerCase())
}
