import { useState } from 'react'

interface Item { id: string; chave?: string; para?: string; em?: string }

export function Meus() {
  const [lista, setLista] = useState<Item[]>(() => { try { return JSON.parse(localStorage.getItem('foryou-meus') || '[]') } catch { return [] } })
  const [email, setEmail] = useState('')
  const [para, setPara] = useState('')
  const [msg, setMsg] = useState('')

  async function recuperar() {
    setMsg('Procurando…')
    try {
      const r = await fetch('/api/recuperar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, para }) })
      const d = await r.json()
      if (!d.itens?.length) { setMsg('Não achamos presente pago com esse e-mail e esse nome.'); return }
      const novos: Item[] = d.itens.map((x: any) => ({ id: x.id, chave: x.chave, para: x.para, em: x.criado_em }))
      const junto = [...novos, ...lista.filter(l => !novos.some(n => n.id === l.id))]
      setLista(junto)
      try { localStorage.setItem('foryou-meus', JSON.stringify(junto)) } catch { /* */ }
      setMsg(`Achamos ${novos.length} presente${novos.length > 1 ? 's' : ''}.`)
    } catch { setMsg('Sem conexão. Tente de novo.') }
  }

  return (
    <div className="pd">
      <div className="pd-caixa">
        <a href="/" className="logo" style={{ display: 'inline-block', marginBottom: 18 }}><img src="/logo.png" alt="For You" /></a>
        <h1 className="serif">Meus presentes</h1>
        {lista.length ? (
          <ul className="meus-lista">
            {lista.map(m => (
              <li key={m.id}>
                <div><b>{m.para ? `Pra ${m.para}` : 'Presente'}</b><span>{m.em ? new Date(m.em).toLocaleDateString('pt-BR') : ''}</span></div>
                <a href={`/p/${m.id}`}>Abrir</a>
                {m.chave && <a href={`/editar/${m.id}#${m.chave}`}>Corrigir</a>}
              </li>
            ))}
          </ul>
        ) : <p className="pd-txt">Nenhum presente salvo neste aparelho.</p>}
        <div className="meus-rec">
          <b>Perdeu o link?</b>
          <span>Coloque o e-mail da compra e o nome de quem recebeu.</span>
          <input type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} />
          <input placeholder="Pra quem era (ex: Marina)" value={para} onChange={e => setPara(e.target.value)} />
          <button onClick={recuperar} disabled={!email || !para}>Recuperar</button>
          {msg && <p>{msg}</p>}
        </div>
      </div>
    </div>
  )
}
