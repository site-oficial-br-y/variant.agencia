import { useEffect, useState } from 'react'
import { Story } from '../components/Story'
import type { Presente } from '../lib/tipos'

export function PaginaPresente({ id }: { id: string }) {
  const [p, setP] = useState<Presente | null>(null)
  const [erro, setErro] = useState('')
  useEffect(() => {
    fetch(`/api/presente/${id}`).then(async r => {
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setErro(d.erro || 'Não deu pra abrir esse presente.'); return }
      d.fotos = d.fotos.map((f: any) => ({ ...f, url: `/api/foto/${f.key}` }))
      setP(d)
    }).catch(() => setErro('Sem conexão. Tente de novo.'))
  }, [id])
  useEffect(() => {
    p?.fotos.forEach(f => { const i = new Image(); i.src = f.url! })
  }, [p])
  return (
    <div className="pg-presente">
      <div className="moldura">
        {p ? <Story presente={p} /> : (
          <div className="pg-espera">{erro || <span className="giro" />}</div>
        )}
      </div>
    </div>
  )
}
