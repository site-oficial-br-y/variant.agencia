declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

let carregando: Promise<any> | null = null

export function carregarYT(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (carregando) return carregando
  carregando = new Promise(ok => {
    const anterior = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => { anterior?.(); ok(window.YT) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(s)
  })
  return carregando
}

export function idDoLink(texto: string): string | null {
  const t = texto.trim()
  const m = t.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})/)
  if (m) return m[1]
  return /^[\w-]{11}$/.test(t) ? t : null
}
