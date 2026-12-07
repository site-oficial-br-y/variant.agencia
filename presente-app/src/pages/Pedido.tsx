import { useEffect, useMemo, useState } from 'react'
import qrcode from 'qrcode-generator'

interface Dados { id: string; teste?: boolean; checkout?: string; pix?: { copiaECola: string; qrBase64: string } }

export function Pedido({ id }: { id: string }) {
  const [dados] = useState<Dados | null>(() => { try { return JSON.parse(sessionStorage.getItem('pedido-' + id) || 'null') } catch { return null } })
  const [status, setStatus] = useState('aguardando')
  const [copiado, setCopiado] = useState('')
  const link = `${location.origin}/p/${id}`
  const qr = useMemo(() => { const q = qrcode(0, 'M'); q.addData(link); q.make(); return q.createDataURL(8, 2) }, [link])

  useEffect(() => {
    if (status === 'pago') return
    let vivo = true
    const checa = async () => {
      try {
        const r = await fetch(`/api/pedido/${id}`)
        const d = await r.json()
        if (vivo && d.status) setStatus(d.status)
      } catch { /* tenta de novo */ }
    }
    checa()
    const t = setInterval(checa, 4000)
    return () => { vivo = false; clearInterval(t) }
  }, [id, status])

  useEffect(() => {
    if (status !== 'pago') return
    try {
      localStorage.removeItem('retrospectiva-rascunho')
      const l: string[] = JSON.parse(localStorage.getItem('retrospectiva-meus') || '[]')
      if (!l.includes(id)) localStorage.setItem('retrospectiva-meus', JSON.stringify([id, ...l].slice(0, 20)))
    } catch { /* */ }
  }, [status, id])

  async function copia(txt: string, qual: string) {
    try { await navigator.clipboard.writeText(txt); setCopiado(qual); setTimeout(() => setCopiado(''), 2000) } catch { /* */ }
  }

  async function simula() {
    const r = await fetch(`/api/pedido/${id}/teste-pagar`, { method: 'POST' })
    if (r.ok) setStatus('pago')
  }

  if (status === 'pago') return (
    <div className="pd">
      <div className="pd-caixa">
        <p className="pd-sobre">Pagamento confirmado</p>
        <h1 className="serif">Seu presente tá pronto.</h1>
        <p className="pd-txt">Manda esse link pra pessoa. Ela abre no celular, sem baixar nada.</p>
        <div className="pd-link"><span>{link}</span><button onClick={() => copia(link, 'link')}>{copiado === 'link' ? 'Copiado ✓' : 'Copiar'}</button></div>
        <div className="pd-acoes">
          <a className="pd-zap" href={`https://wa.me/?text=${encodeURIComponent('Fiz uma coisa pra você 💌 ' + link)}`} target="_blank" rel="noreferrer">Enviar no WhatsApp</a>
          <a className="pd-sec" href={`/p/${id}`} target="_blank" rel="noreferrer">Abrir presente</a>
        </div>
        <div className="pd-qrbox">
          <img src={qr} alt="QR code do presente" />
          <div>
            <b>QR code do presente</b>
            <span>Imprime e cola num cartão, numa caixa de bombom ou no espelho. A pessoa aponta a câmera e abre.</span>
            <a href={qr} download="presente-qrcode.gif">Baixar QR code</a>
          </div>
        </div>
        <p className="pd-dica">Guarda esse link. Ele fica no ar pra sempre.</p>
      </div>
    </div>
  )

  return (
    <div className="pd">
      <div className="pd-caixa">
        <p className="pd-sobre">Último passo</p>
        <h1 className="serif">Paga e o presente libera na hora.</h1>
        {dados?.checkout ? (
          <>
            <a className="pd-zap" href={dados.checkout}>Pagar R$ 9,90 · Pix ou cartão</a>
            <p className="pd-dica">Você vai pra página segura do Mercado Pago e volta aqui depois de pagar.</p>
          </>
        ) : dados?.pix ? (
          <>
            <img className="pd-qr" src={`data:image/png;base64,${dados.pix.qrBase64}`} alt="QR code do Pix" />
            <div className="pd-link"><span>{dados.pix.copiaECola}</span><button onClick={() => copia(dados.pix!.copiaECola, 'pix')}>{copiado === 'pix' ? 'Copiado ✓' : 'Copiar código'}</button></div>
            <p className="pd-dica">Abra o app do seu banco, escolha Pix copia e cola e cole o código.</p>
          </>
        ) : dados?.teste ? (
          <button className="pd-zap" onClick={simula}>Simular pagamento (modo teste)</button>
        ) : (
          <p className="pd-txt">Se você já pagou, essa tela atualiza sozinha.</p>
        )}
        <div className="pd-espera"><span className="giro" />Esperando o pagamento…</div>
      </div>
    </div>
  )
}
