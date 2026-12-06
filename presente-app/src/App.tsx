import { useEffect, useState } from 'react'
import { Landing } from './pages/Landing'
import { Criar } from './pages/Criar'
import { Pedido } from './pages/Pedido'
import { PaginaPresente } from './pages/PaginaPresente'

export function navega(caminho: string) {
  history.pushState(null, '', caminho)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

export function App() {
  const [rota, setRota] = useState(location.pathname)
  useEffect(() => {
    const f = () => setRota(location.pathname)
    window.addEventListener('popstate', f)
    return () => window.removeEventListener('popstate', f)
  }, [])
  const p = rota.match(/^\/p\/([\w]+)/)
  if (p) return <PaginaPresente id={p[1]} />
  const ped = rota.match(/^\/pedido\/([\w]+)/)
  if (ped) return <Pedido id={ped[1]} />
  if (rota.startsWith('/criar')) return <Criar />
  return <Landing />
}
