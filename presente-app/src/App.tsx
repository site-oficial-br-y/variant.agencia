import { useEffect, useState } from 'react'
import { Landing } from './pages/Landing'
import { Criar } from './pages/Criar'
import { Pedido } from './pages/Pedido'
import { PaginaPresente } from './pages/PaginaPresente'
import { Editar } from './pages/Editar'
import { Meus } from './pages/Meus'
import { Legal } from './pages/Legal'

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
  const ed = rota.match(/^\/editar\/([\w]+)/)
  if (ed) return <Editar id={ed[1]} />
  if (rota.startsWith('/meus')) return <Meus />
  if (rota.startsWith('/termos')) return <Legal tipo="termos" />
  if (rota.startsWith('/privacidade')) return <Legal tipo="privacidade" />
  if (rota.startsWith('/criar')) return <Criar />
  return <Landing />
}
