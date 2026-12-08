const CONTATO = 'WHATSAPP_PENDENTE'

export function Legal({ tipo }: { tipo: 'termos' | 'privacidade' }) {
  return (
    <div className="lg">
      <a href="/" className="logo"><img src="/logo.png" alt="For You" /></a>
      {tipo === 'termos' ? (
        <>
          <h1 className="serif">Termos de uso</h1>
          <p>O For You é um serviço para montar presentes digitais com fotos, música e mensagens. Ao criar um presente, você confirma que tem direito de usar as fotos e os textos enviados e que as pessoas que aparecem nas fotos concordam com isso.</p>
          <h2>Pagamento</h2>
          <p>O presente custa R$ 9,90, pago uma única vez pelo Mercado Pago. Depois da confirmação, o link do presente fica disponível sem prazo de expiração enquanto o serviço estiver no ar.</p>
          <h2>Correções</h2>
          <p>Depois de pago, você pode corrigir nomes, legendas, datas, mensagem e extras pelo link de edição. Como o presente é entregue na hora, não fazemos reembolso depois que o link foi liberado, exceto em caso de falha técnica nossa.</p>
          <h2>Música</h2>
          <p>A música toca por meio de serviços de terceiros (YouTube e Deezer). Não hospedamos arquivos de música. Se um vídeo sair do ar, a música pode parar de tocar.</p>
          <h2>Uso proibido</h2>
          <p>Não é permitido enviar conteúdo ilegal, ofensivo, de nudez ou que exponha alguém sem autorização. Presentes assim são removidos.</p>
        </>
      ) : (
        <>
          <h1 className="serif">Política de privacidade</h1>
          <p>Guardamos só o necessário para o presente funcionar: as fotos, os textos que você escreveu, o e-mail da compra e o status do pagamento.</p>
          <h2>Quem vê o presente</h2>
          <p>Só quem tem o link. Os links são longos e aleatórios e não aparecem em buscadores.</p>
          <h2>Para que usamos o e-mail</h2>
          <p>Para você recuperar seus presentes. Não vendemos nem compartilhamos seus dados. O pagamento é processado pelo Mercado Pago, que tem a própria política de privacidade.</p>
          <h2>Apagar seus dados</h2>
          <p>Quer apagar um presente e as fotos? Fale com a gente pelo contato abaixo com o link do presente e o e-mail da compra, que apagamos em até 7 dias (LGPD).</p>
        </>
      )}
      <h2>Contato</h2>
      <p>{CONTATO.startsWith('WHATSAPP') ? 'Fale com a gente pelo Instagram do For You.' : <a href={`https://wa.me/${CONTATO}`}>WhatsApp: {CONTATO}</a>}</p>
      <p><a href="/">← Voltar</a></p>
    </div>
  )
}
