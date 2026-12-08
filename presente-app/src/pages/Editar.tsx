import { useEffect, useState } from 'react'
import { Story } from '../components/Story'
import type { Presente } from '../lib/tipos'
import { TEMAS } from '../lib/tipos'
import { ListaEditavel } from './Criar'

export function Editar({ id }: { id: string }) {
  const chave = location.hash.slice(1)
  const [p, setP] = useState<Presente | null>(null)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    fetch(`/api/editar?id=${id}&chave=${encodeURIComponent(chave)}`).then(async r => {
      const d = await r.json()
      if (!r.ok) { setErro(d.erro || 'Não deu pra abrir.'); return }
      setP(d)
    }).catch(() => setErro('Sem conexão.'))
  }, [id, chave])

  if (erro) return <div className="pd"><div className="pd-caixa"><h1 className="serif">Ops.</h1><p className="pd-txt">{erro}</p><a className="pd-sec" href="/meus">Meus presentes</a></div></div>
  if (!p) return <div className="pd"><span className="giro" /></div>

  const tema = TEMAS[p.ocasiao]
  const muda = (x: Partial<Presente>) => { setOk(false); setP({ ...p, ...x }) }
  const comUrl: Presente = { ...p, fotos: p.fotos.map(f => ({ ...f, url: `/api/foto/${f.key}` })) }

  async function salvar() {
    setSalvando(true); setErro('')
    try {
      const r = await fetch(`/api/presente/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chave, presente: p }) })
      const d = await r.json()
      if (!r.ok) throw new Error(d.erro)
      setOk(true)
    } catch (e: any) { setErro(e.message || 'Não deu pra salvar.') }
    setSalvando(false)
  }

  return (
    <div className="cr">
      <header className="cr-topo"><a href="/" className="logo"><img src="/logo.png" alt="For You" /></a><span>Corrigindo o presente · o link continua o mesmo</span></header>
      <div className="cr-grade">
        <main className="cr-form">
          <section className="cr-sec">
            <h2><em>1</em>Nomes</h2>
            <div className="cr-duplo">
              <label className="cr-campo"><span>Pra quem é</span><input value={p.para} maxLength={40} onChange={e => muda({ para: e.target.value })} /></label>
              <label className="cr-campo"><span>De quem</span><input value={p.de} maxLength={40} onChange={e => muda({ de: e.target.value })} /></label>
            </div>
          </section>
          <section className="cr-sec">
            <h2><em>2</em>Fotos</h2>
            <div className="cr-fotos">
              {p.fotos.map((f, i) => (
                <div key={f.key} className="cr-foto">
                  <div className="cr-foto-img" style={{ backgroundImage: `url(/api/foto/${f.key})` }}>
                    {p.fotos.length > 1 && <div className="cr-foto-acoes"><button onClick={() => muda({ fotos: p.fotos.filter((_, j) => j !== i), capa: 0 })} aria-label="Remover">✕</button></div>}
                  </div>
                  <input value={f.legenda} maxLength={90} placeholder="Legenda" onChange={e => muda({ fotos: p.fotos.map((x, j) => j === i ? { ...x, legenda: e.target.value } : x) })} />
                  <input type="month" className="cr-foto-data" value={f.data || ''} onChange={e => muda({ fotos: p.fotos.map((x, j) => j === i ? { ...x, data: e.target.value } : x) })} />
                </div>
              ))}
            </div>
          </section>
          <section className="cr-sec">
            <h2><em>3</em>Mensagem</h2>
            <label className="cr-campo"><textarea rows={5} maxLength={900} value={p.mensagem} onChange={e => muda({ mensagem: e.target.value })} /></label>
          </section>
          <section className="cr-sec">
            <h2><em>4</em>Extras</h2>
            <ListaEditavel titulo={`Motivos ${tema.motivos}`} dica="" itens={p.motivos || []} setItens={l => muda({ motivos: l })} max={5} exemplo={[]} />
            <div style={{ height: 14 }} />
            <ListaEditavel titulo="Vales-presente" dica="" itens={p.vales || []} setItens={l => muda({ vales: l })} max={4} exemplo={[]} />
            <div style={{ height: 14 }} />
            <ListaEditavel titulo="Roleta" dica="" itens={p.roleta || []} setItens={l => muda({ roleta: l })} max={8} exemplo={[]} />
          </section>
          <div className="cr-pagar">
            <button className="cr-btn" disabled={salvando} onClick={salvar}>{salvando ? 'Salvando…' : ok ? 'Salvo ✓' : 'Salvar alterações'}</button>
            {erro && <p className="cr-erro">{erro}</p>}
            {ok && <a className="cr-ver" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }} href={`/p/${id}`}>Abrir presente</a>}
          </div>
        </main>
        <aside className="cr-previa">
          <div className="cr-celular"><Story key={JSON.stringify(comUrl).length} presente={comUrl} previa /></div>
        </aside>
      </div>
    </div>
  )
}
