# Review, conferência final (aluna simulada, Mac, Claude Code)

Só li os textos e os arquivos novos, comparando com a versão anterior. Não refiz os sites.

## Notas
Aulas 1 a 9: 10. Aula 10: 9,5. **Geral: 9,95.**
O 10 quer dizer que não achei nada concreto a corrigir, não que o curso seja perfeito.

## Os 11 pontos: todos resolvidos
hero.png: 206 KB, bordas limpas e cor natural sobre o amarelo. Planilha, proposta e contrato em Word batem com as aulas.

## O que resta, tudo na aula 10 e criado pelas correções
1. "teste a recuperação de senha", no lançamento, mas ela não está no plano nem em etapa nenhuma: ninguém pediu que fosse construída. Correção no plano.md: "1. Entrar, criar conta e recuperar a senha". Na tabela, etapa 7: "A recuperação de senha chega por e-mail e uma compra real, de valor baixo, libera o acesso".
2. "desative Confirm email durante os testes". A lista do lançamento não manda religar. Correção: "Conecte o serviço de envio de e-mails, ative novamente Confirm email e teste o cadastro e a recuperação de senha."
3. O lançamento não fala de domínio próprio. Pelo que sei (não testei), o Resend exige um domínio verificado para enviar a clientes. Correção, antes do item do e-mail: "Registre um domínio, conecte-o na Vercel e atualize o endereço no Supabase e no webhook. O serviço de e-mail também pedirá esse domínio."
4. "Alguns navegadores salvam como env.local ou env.local.txt" e "ou os comandos para fazer isso no terminal" aparecem no caminho do Claude Code, onde o Claude cria o arquivo e reinicia o projeto. Correção: mostrar os dois trechos só no plano gratuito.

---

# Review, rodada 3 (aluna simulada, Mac, Claude Code)

Refiz: Brasa 27 com o hero.png novo, barbearia com o prompt da aula 8, protótipo, etapa 1 em Next.js com .env.local vazio, planilha (3 abas), proposta e contrato (com e sem mensalidade), regras de acesso da aula 10 em um Postgres local.
Não fiz e não descontei: criar contas, instalar, publicar, falar com empresas, login, Vercel, webhook, compra de teste. Não testei "Quando a foto chegar", por não ter fotos de barbearia.
Ressalva: quem fez o papel do Claude entende de design e código. Os sites foram ajustados a partir dos da rodada 2, e não gerados do zero.

## Notas
Régua: 10 = dá para fazer tudo sozinha e não há nada concreto a corrigir.

| Aula | Antes | Agora | O que falta |
|---|---|---|---|
| 1 | 9,5 | 10 | Nada concreto |
| 2 | 8,5 | 9,5 | Onde baixar o Chrome (1) |
| 3 | 9 | 9,5 | Peso do hero.png (2) |
| 4 | 8,5 | 9 | Peso (2) e DDD (3) |
| 5 | 9 | 9,5 | Desenho antigo (4) |
| 6 | 8,5 | 9,5 | Resumo soma a linha de exemplo (5) |
| 7 | 8,5 | 9 | Vencimento, texto curto, versão sem mensalidade (6, 7, 8) |
| 8 | 8,5 | 9,5 | Duas fotos sem lugar (9) |
| 9 | 9 | 10 | Nada concreto |
| 10 | 7,5 | 9 | Reiniciar e GitHub Desktop (10, 11) |
| **Geral** | **8,7** | **9,5** | média 9,45 |

## Os 22 pontos: 18 resolvidos, 4 parciais
1 pagamento antes de publicar: resolvido. 2 .env e contas: resolvido. 3 Node.js: resolvido. 4 Chrome no Mac: PARCIAL, ensina a abrir, não onde baixar. 5 devolução: resolvido. 6 número fictício: resolvido. 7 aba Clientes: resolvido. 8 coluna e situações: resolvido, resumo conferido. 9 aviso do protótipo: resolvido. 10 prompt em branco: resolvido. 11 hero.png: resolvido no visual. 12 horário: resolvido. 13 nome do projeto: PARCIAL, o desenho ficou antigo. 14 primeira mensalidade: PARCIAL, só no contrato. 15 pequena alteração: PARCIAL, falta no passo 3. 16 primeira tela do computador: resolvido. 17 teste da aula 5: resolvido. 18 ingredientes: resolvido, o tomate aparece na foto. 19 prompt de adaptar: resolvido. 20 foto que chega: resolvido no texto. 21 dica da aula 1: resolvido. 22 briefing: resolvido.

## O que resta
1. Aulas 1 e 2. "Abra a página no Chrome... selecione o Chrome". Só a aula 1 lista o Chrome, sem endereço, e a dica dela manda pular esse trecho. Correção, em "O que você precisa" da aula 2: "e o navegador Chrome, gratuito em google.com/chrome".
2. Aulas 3 e 4 (criado pela correção). "com os nomes e os tamanhos corretos" e "As fotos do pacote já estão no tamanho certo... no máximo 300 KB". O hero.png tem 802 KB; as outras vão de 132 a 249 KB. Correção: trocar o arquivo por um PNG de 256 cores; testei e caiu para 150 KB (conferir as bordas antes de trocar).
3. Aula 4, passo 4 (criado pela correção). O link é wa.me/5500000000000, mas o texto diz "55 é o código do Brasil e 11 é o DDD". Correção: "55 é o código do Brasil e os dois números seguintes, 00 no exemplo, são o DDD".
4. Aula 5, passo 2. O texto diz "brasa27-campinas" e o desenho mostra "brasa27" e "brasa27.pages.dev". Correção: "brasa27-campinas" e "brasa27-campinas.pages.dev" no desenho.
5. Aula 6, passo 1 (criado pela correção). "Apague as duas linhas de exemplo, para que elas não entrem no resumo". A linha Doce Horta, da aba Clientes, continua somando: com um cliente de R$ 60, o Resumo mostrou R$ 130. Correção: "Apague as duas linhas de exemplo da aba Contatos e a linha de exemplo da aba Clientes".
6. Aula 7, proposta (três lugares: modelo, exemplo e Word). "A primeira vence 30 dias após a publicação"; o contrato diz "no primeiro dia [DIA] após completar 30 dias". Publicando em 20/01 com vencimento dia 10: 19/02 na proposta, 10/03 no contrato. Correção na proposta: "Vencimento todo dia [DIA]. A primeira vence no primeiro dia [DIA] após completar 30 dias da publicação".
7. Aula 7, passo 3. "trocar um preço, um horário, um telefone ou uma foto". Proposta e contrato incluem "texto curto". Correção: "trocar um preço, um horário, um telefone, um texto curto ou uma foto".
8. Aula 7, sem mensalidade. "Troque o item 3 por este e retire os itens 8 e 9":
   - o contrato salta do 7 para o 10. Correção: "e renumere os seguintes";
   - some a regra de atraso, que também vale para a criação parcelada. Correção: retirar só o 8;
   - a proposta continua com a mensalidade. Correção: "Na proposta, apague a linha da mensalidade";
   - "o contratante será responsável... pela hospedagem", mas o site está na Cloudflare do aluno. Correção: "Ajude o cliente a criar a conta dele na Cloudflare e publique o site nela, seguindo a aula 5".
9. Aula 8, prompt da barbearia. Lista "capa.jpg, corte.jpg, barba.jpg e salao.jpg", mas só capa e corte têm seção. Eu escolhi o lugar das outras. Correção: "2. Serviços..., com a foto barba.jpg" e "4. Endereço, foto salao.jpg, horário...". Falta também a última linha do modelo em branco: "Não invente informações. Antes de começar, faça até 5 perguntas caso falte algo."
10. Aula 10, chaves. "Reinicie o sistema para que ele leia o arquivo" não diz como. Correção: 'Peça ao Claude: "Pare o projeto e execute de novo."'
11. Aula 10, problemas comuns. "No GitHub Desktop, abra a aba History" aparece no caminho do Claude Code, onde o programa nunca foi apresentado. Correção: começar pela frase do Claude Code e deixar o GitHub Desktop só no plano gratuito.

A conferir por quem mantém o curso (não verifiquei e não descontei): pelo que sei, o envio de e-mail padrão do Supabase é só para testes e restringe destinatários. Se for assim, a segunda conta da etapa 3 e os clientes no lançamento não recebem a confirmação. A aula não fala disso.

## O que testei e passou
- Brasa e barbearia: sem sobra lateral em 390 e 1440; nome e botão na primeira tela; botão fixo escondido no topo e visível no fim, sem cobrir o rodapé.
- Reserva Certa e Volta Já: vazio, telefone curto, letras, traços, +55 e recarregar.
- Contrato e proposta: uma página de PDF cada.
- Etapa 1: build e testes no localhost. O .gitignore tem regra que cobre o .env.local.
- Regras de acesso da aula 10: dono não altera a própria assinatura, não grava em nome de outro, e com assinatura vencida não lê nem grava.
