# Review do aluno iniciante, plano gratuito (conferência final)

Nota geral: **9,95** (rodada 1: 7,8; rodada 2: 8,7; rodada 3: 9,5)

Aulas 1 a 9: **10**. Aula 10: **9,5**.

Como conferi: comparei as dez aulas, linha por linha, com a versão que eu tinha lido, reli inteiras as aulas 6, 7, 8 e 10 e abri os arquivos novos. Não refiz os sites.

## Os 10 pontos da rodada 3 (numeração da lista antiga abaixo)

| # | Ponto | Situação |
|---|---|---|
| 1 | hero.png acima de 300 KB | resolvido: 206 KB, bordas limpas e cor natural sobre amarelo |
| 2 | Aula 4: DDD do link | resolvido |
| 3 | Aula 5: desenho com brasa27-campinas | resolvido |
| 4 | Aula 6: linha de exemplo da aba Clientes | resolvido |
| 5 | Aula 7: item sobre atraso e numeração | resolvido |
| 6 | Aula 7: hospedagem sem mensalidade | resolvido |
| 7 | Aula 7: "texto curto" | resolvido |
| 8 | Aula 7: data da primeira mensalidade | resolvido no modelo, no Word e no exemplo |
| 9 | Aula 8: barba.jpg e salao.jpg | resolvido |
| 10 | Aula 10: nomes .env.local e .gitignore | resolvido |

Com o ponto 7, o ponto 12 da rodada 2, que estava parcial, também fica resolvido: 22 de 22.

## O que resta: dois ajustes na aula 10, criados pela correção do e-mail

**A. A confirmação de e-mail é desligada e nunca religada.**
Trecho: "desative Confirm email durante os testes". A lista "Do teste ao lançamento" só diz "Conecte o serviço de envio de e-mails e teste a recuperação de senha." Quem segue a lista lança com a confirmação desligada.
Correção: "Conecte o serviço de envio de e-mails, ative novamente Confirm email no Supabase e teste a criação de conta e a recuperação de senha."

**B. A recuperação de senha é testada, mas nenhuma etapa manda criá-la.**
O plano de exemplo tem só "Entrar e criar conta", e a etapa 2 fica pronta quando "Você cria uma conta, sai e consegue entrar de novo".
Correção: no plano.md, "1. Entrar, criar conta e recuperar a senha"; na tabela, etapa 7, "A recuperação de senha funciona, e uma compra real, de valor baixo, libera o acesso".

## O que não descontei

Não criei contas nem publiquei. Os nomes dos botões de Cloudflare, GitHub, Supabase, Vercel e Mercado Pago não foram conferidos nas telas reais.

---

# Histórico: rodada 3 (nota 9,5)

## Os 22 pontos da rodada 2

| # | Ponto | Situação |
|---|---|---|
| 1 | Aula 10: pagamento antes da publicação | resolvido |
| 2 | Aula 10: regra do banco ignorava a validade | resolvido (testado em Postgres local) |
| 3 | Aula 8: faltava prompt em branco para outro segmento | resolvido (sobra o problema 9) |
| 4 | Aula 3: hero.png parecia plástico | resolvido (criou o problema 1) |
| 5 | Aulas 4, 5 e 9: número fictício contra o teste | resolvido (criou o problema 2) |
| 6 | Aula 5: todos usariam "brasa27" | resolvido no texto (desenho: problema 3) |
| 7 | Aula 7: devolução em caso de desistência | resolvido |
| 8 | Aulas 7 e 8: onde acompanhar os clientes | resolvido (criou o problema 4) |
| 9 | Aula 2: "Responsivo" | resolvido |
| 10 | Aula 6: coluna "Detalhe visto" | resolvido |
| 11 | Aula 6: "Retornar depois" e linhas de exemplo | resolvido em Contatos |
| 12 | Aula 7: sem mensalidade, PDF e "texto curto" | parcial (problemas 5 e 7) |
| 13 | Aula 3: criar a pasta referencias | resolvido |
| 14 | Aula 3: ingredientes contra fotos | resolvido |
| 15 | Aula 5: acesso ao domínio do cliente | resolvido |
| 16 | Aula 1: idade | resolvido na aula (não vi a página de venda) |
| 17 | Aula 1: pergunta do registro.br | resolvido |
| 18 | Aula 8: lista impossível sem cliente | resolvido |
| 19 | Aula 9: aviso do protótipo | resolvido |
| 20 | Aula 9: "Não estou vendendo nada" | resolvido |
| 21 | Volta Já recusava +55 | resolvido (testado) |
| 22 | Aula 10: voltar a uma versão | resolvido (lido; não executado) |

Total: 21 resolvidos, 1 parcial, 0 não resolvidos.

## Problemas que restam, do mais importante ao menor

**10. Aula 10, plano gratuito: arquivos que começam com ponto perdem o ponto no download.**
Trecho: "Antes do primeiro envio, use este pedido e salve o arquivo na pasta principal do projeto". No meu teste no Chromium, ".gitignore" foi baixado como "gitignore.txt" e ".env.local" como "env.local". Com o nome errado, a proteção das chaves não funciona e o sistema não lê as chaves. A conferência final do pedido pode revelar o erro, mas não ensina a corrigir.
Correção: "Confira os nomes: eles precisam ser exatamente .gitignore e .env.local. O navegador pode retirar o ponto ou acrescentar .txt. Se isso acontecer, abra o arquivo no Bloco de Notas, use Salvar como, escolha Todos os arquivos em Tipo e digite o nome entre aspas: ".gitignore"."

**5. Aula 7: o contrato sem mensalidade perde a regra de atraso.**
Trecho: "Troque o item 3 por este e retire os itens 8 e 9". O item 9 vale para "atraso no pagamento", inclusive o da criação. A numeração também salta de 7 para 10.
Correção: "Troque o item 3 por este, retire o item 8 e renumere os seguintes. O item 9 continua, pois também vale para o pagamento da criação."

**6. Aula 7: a hospedagem sem mensalidade não é explicada.**
Trecho: "o contratante será responsável [...] pela hospedagem. O contratado entregará os arquivos e as orientações de acesso." O site está na conta Cloudflare do aluno, e nenhuma aula mostra como passá-lo ao cliente.
Correção: "Nesse caso, publique o site em uma conta Cloudflare criada pelo cliente: ele entra e você orienta, repetindo a aula 5."

**4. Aula 6: o cliente de exemplo entra na soma das mensalidades.**
Trecho: "Apague as duas linhas de exemplo, para que elas não entrem no resumo." Só fala de Contatos. Com um cliente de R$ 60, o Resumo mostrou R$ 130, porque a Doce Horta (R$ 70) continuou na aba Clientes.
Correção: "Apague as duas linhas de exemplo da aba Contatos e a linha Doce Horta da aba Clientes, para que não entrem no resumo."

**9. Aula 8: duas fotos do exemplo não têm lugar.**
Trecho: "capa.jpg, corte.jpg, barba.jpg e salao.jpg". As seções só citam capa e corte.jpg.
Correção: na seção 2, "Serviços, com a foto barba.jpg, nome, descrição curta e preço"; na 4, "Endereço, com a foto salao.jpg, horário, link do Instagram e botão para abrir a rota."

**1. Aulas 3 e 4: hero.png descumpre o limite do curso.**
Trechos: "com os nomes e os tamanhos corretos" e "As fotos do pacote já estão no tamanho certo [...] no máximo 300 KB". O arquivo tem 802 KB.
Correção: trocar o arquivo no zip por um PNG de 256 cores. No meu teste ficou com 199 KB, no mesmo nome e tamanho; conferir o visual antes de publicar.

**2. Aula 4: a explicação não combina com o link.**
Trecho: "55 é o código do Brasil e 11 é o DDD", mas o link é wa.me/5500000000000.
Correção: "55 é o código do Brasil e os dois números seguintes são o DDD (no exemplo, 00)."

**8. Aula 7: a primeira mensalidade tem duas datas.**
A proposta diz "A primeira vence 30 dias após a publicação"; o contrato, "no primeiro dia [DIA] após completar 30 dias da publicação".
Correção, na proposta e no exemplo preenchido: "A primeira vence no primeiro dia [DIA] após completar 30 dias da publicação."

**7. Aula 7: falta "texto curto" na explicação.**
Trecho: "trocar um preço, um horário, um telefone ou uma foto".
Correção: "trocar um preço, um horário, um telefone, um texto curto ou uma foto".

**3. Aula 5: o desenho não segue o exemplo.**
O texto pede "brasa27-campinas"; o desenho mostra "brasa27" e "brasa27.pages.dev".
Correção: "brasa27-campinas" e "brasa27-campinas.pages.dev" no desenho.

## O que não descontei

- Aceitação de clientes, tempo de prospecção e limites do plano gratuito.
- Telas de Cloudflare, GitHub, Supabase, Vercel e Mercado Pago: li as instruções, mas não criei contas nem publiquei. Não posso garantir que os nomes dos botões estejam atuais.
- Os sites foram feitos por mim no papel do Claude; outra conversa pode dar resultado diferente.
