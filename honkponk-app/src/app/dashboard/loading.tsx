export default function Loading() {
  const bloco = (h: number, w: string = '100%') => (
    <div style={{ height: h, width: w, borderRadius: 16, background: 'linear-gradient(90deg,rgba(255,255,255,.03),rgba(248,182,200,.08),rgba(255,255,255,.03))', backgroundSize: '200% 100%', animation: 'carregando 1.2s ease-in-out infinite' }} />
  )
  return (
    <div style={{ minHeight: '100vh', background: '#0f0f1a', padding: '90px 20px 40px' }}>
      <style>{`@keyframes carregando{0%{background-position:100% 0}100%{background-position:-100% 0}}`}</style>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {bloco(34, '40%')}
        {bloco(96)}
        {bloco(220)}
        {bloco(140)}
      </div>
    </div>
  )
}
