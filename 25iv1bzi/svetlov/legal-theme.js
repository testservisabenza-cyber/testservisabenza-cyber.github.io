// Use the same theme as the knowledge base before the first paint.
try {
  const root = document.documentElement
  if (localStorage.getItem('benzamat-kb-theme-v2') === 'dark') root.dataset.theme = 'dark'
} catch { /* Storage may be disabled. Keep the default appearance. */ }

// Preserve the originating article across the list, individual documents and reloads.
document.addEventListener('DOMContentLoaded', () => {
  let source
  try {
    source = JSON.parse(sessionStorage.getItem('kb-document-return'))
  } catch { return }
  if (!source || typeof source.href !== 'string' || !Number.isFinite(source.top)) return
  const target = new URL(source.href, location.href)
  if (target.origin !== location.origin || !/^(?:index|connection-help|pro-[a-z0-9-]+)\.html$/.test(target.pathname.split('/').pop()) && !target.pathname.endsWith('/svetlov/')) return

  function reopen() {
    try {
      sessionStorage.setItem('kb-document-scroll', JSON.stringify(source))
      sessionStorage.removeItem('kb-document-return')
    } catch { /* Navigate even without scroll restoration. */ }
    location.assign(target.href)
  }

  for (const link of document.querySelectorAll('header a[href="index.html"]')) {
    link.href = target.href
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (!source.channel || !('BroadcastChannel' in window)) return reopen()
      // Only close this tab when the original article is still at the saved position.
      const channel = new BroadcastChannel(source.channel)
      const id = crypto.randomUUID()
      const timer = setTimeout(() => { channel.close(); reopen() }, 350)
      channel.onmessage = ({ data }) => {
        if (data?.type !== 'ready' || data.id !== id) return
        clearTimeout(timer)
        channel.close()
        window.close()
        setTimeout(() => { if (!window.closed) reopen() }, 100)
      }
      channel.postMessage({ type: 'return', href: source.href, top: source.top, id })
    })
  }
})
