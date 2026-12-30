# Review do curso (aluna simulada, caminho Claude Code, Mac)

O que eu fiz de fato: 3 sites (página pessoal, Brasa 27, barbearia), skill usada na revisão da Brasa e na barbearia, lista de 30 empresas fictícias, mensagens, treino de ligação, proposta, contrato e plano de SaaS.
O que não fiz: criar contas, instalar o aplicativo, publicar, comprar domínio, falar com empresas, 10 conversas. Nesses pontos opino só sobre a explicação.

## Notas
| Aula | Nota | Por quê |
|---|---|---|
| 1 | 7 | Clara, mas longa para criar duas pastas |
| 2 | 8,5 | Ciclo pedir, ver, ajustar funciona de primeira |
| 3 | 7 | Tabela "vaga x útil" ótima; faltam banco de fotos, onde salvar e briefing completo de exemplo |
| 4 | 8 | A melhor. Mas o prompt ignora o briefing da aula 3 e briga com a skill |
| 5 | 8 | Explica DNS bem; passos 3 a 5 pesam para quem só quer publicar |
| 6 | 7,5 | Textos prontos muito bons; planilha em dobro e modelo que não serve para site ruim |
| 7 | 8 | Documentos prontos salvam; faltam forma de pagamento e regras da mensalidade |
| 8 | 6 | Boa segurança e bons prompts; buracos sérios no GitHub, em rodar o sistema e na publicação |
| Geral | 7,5 | |

## O que aprendi, com as minhas palavras
- Domínio: o endereço que a pessoa digita. É alugado por ano; se não renovar, outro pode pegar.
- Hospedagem: o computador ligado o tempo todo que mostra o site. No curso, a Cloudflare.
- DNS: a lista telefônica. O registro.br diz "pergunte à Cloudflare" e ela diz onde o site está.
- Briefing: as respostas que eu junto antes de pedir o site. Presta quando tem detalhe que só vale para aquela empresa.
- Skill: arquivo com as minhas regras, chamado com /site-cliente, para não repetir tudo em cada projeto.
- Production e não Preview: Preview é um rascunho com outro endereço. Só Production troca o que o cliente vê.
- Mensalidade: quando eu continuo cuidando (domínio, hospedagem, 3 pequenas alterações). Se o cliente não quer, escrevo quem paga a renovação e quanto custa cada mudança.
- Servidor libera o plano: a página de obrigado abre no navegador de qualquer um. O servidor confere com o Mercado Pago se o pagamento existe, e só então libera.

## Problemas, do mais grave para o menos grave
1. Aula 8, GitHub e chaves. "Salve uma versão no GitHub quando a etapa funcionar". O único jeito ensinado (aula 2) é arrastar arquivos. Num sistema, isso pode levar o .env com as chaves. Correção: no caminho Claude Code, dar um prompt para o Claude criar o .gitignore e enviar ao GitHub, e dizer "nunca arraste a pasta do sistema".
2. Aula 4, prompt x briefing. "Os itens e preços do cardápio são fictícios. Se as suas fotos tiverem outros nomes, corrija". Preenchi o briefing na aula 3 e o prompt já vem com outros itens e preços. Correção: pôr [ITENS DO SEU BRIEFING] ou dizer "troque pelos dados do seu briefing".
3. Aula 6, ordem. Manda fazer 10 contatos antes de ensinar preço: "Começa em [VALOR]... A aula 7 ajuda você a definir esse valor". Correção: pedir para ler os passos 2 a 4 da aula 7 antes, ou pôr a faixa ali mesmo.
4. Aula 8, publicação. A aula 5 diz "A Vercel será usada na aula 8, quando você criar o seu próprio sistema", e a 8 só descreve a Vercel. Também manda "Teste o resultado no navegador" sem avisar que abrir index.html não serve mais e que é preciso instalar um programa. Correção: um bloco curto "como rodar e publicar", ou chamar a aula de "Planeje o seu próprio SaaS".
5. Aula 4, prompt x skill. Prompt: "em destaque no centro, sobrepondo o nome". Skill: "Use layout assimétrico". A aula 3 lista "elementos centralizados" como sinal de site genérico. Correção: no prompt, "em destaque, deslocado para um lado".
6. Aula 4, foto da capa. "sobrepondo o nome" só funciona com hambúrguer recortado. Com o JPG permitido na aula 3, a foto cobriu o "7" no celular. Correção: ensinar a tirar o fundo ou dar uma frase alternativa para JPG ("sem cobrir letras").
7. Aula 5, meu número na internet. A aula 4 diz "troque o número fictício pelo seu próprio WhatsApp" e a 5 publica, sem avisar que ele fica público. Correção: um aviso.
8. Aula 7, contrato. A aula diz "Explique ao cliente o que é uma pequena alteração", mas o contrato não define isso, nem quando a mensalidade começa, nem atraso. Correção: três linhas a mais no modelo.
9. Aula 7, "[FORMA DE PAGAMENTO]" sem sugestão. O texto fala em "primeira parte" e "parte final". Correção: exemplo "50% na assinatura e 50% na entrega, por Pix".
10. Aula 7, lista de material x briefing. "Preencha o briefing da aula 3 com as respostas e o material recebido", mas a lista não pede Instagram, diferencial nem perfil dos clientes. Correção: incluir os três.
11. Aula 7, preço. A tabela põe "Site com cardápio ou catálogo" em R$ 800 a R$ 1.500; a frase pronta diz "O site fica em R$ 600, com cardápio". Correção: "cardápio simples, sem filtro" entra na página única.
12. Aula 6, mensagem. Manda anotar site "fora do ar, cortado ou difícil de ler", mas o modelo só diz "mas não encontrei". Correção: segundo modelo para site com problema.
13. Aula 6, planilha. Passo 1: "nome, telefone, Instagram, o que falta e data do contato". Passo 7: "Empresa, Contato, Data, Situação, Próximo passo". Correção: uma tabela só, já no passo 1.
14. Tempo. Aula 6 "1 h", mas ela mesma diz que 30 empresas "pode levar uma tarde inteira". Aula 7 "1 h" com 10 passos e um site. Aula 8 "1 h" com "Dez pessoas com esse problema foram ouvidas". Correção: separar tempo de leitura e tempo de prática.
15. Aula 3, briefing. Mostra "uma parte do briefing da Brasa 27"; endereço, preços e WhatsApp inventei. Não diz onde salvar, e na aula 5 "Tudo o que estiver na pasta ficará público". Correção: dar o briefing completo e "salve em sites/referencias".
16. Aula 3, fotos. "use bancos de imagens gratuitos" sem um nome. Correção: citar dois.
17. Aula 4, Instagram. O briefing pede, o prompt não tem onde pôr. A Brasa saiu sem. Correção: incluir na seção 4.
18. Aula 4, botão fixo. Nos dois sites ele disputou com o botão da capa; na barbearia cobriu o botão, apesar de o texto pedir "sem cobrir textos ou outros botões". Correção: item na revisão: "olhe a primeira tela do celular com a barra fixa".
19. Aula 7 (e 3), cliente sem foto. "deixe o espaço marcado no site", mas nenhum prompt faz isso. Correção: uma linha pronta para copiar.
20. Aula 1, custo. Quem já pagou o Pro lê "Uma forma segura de começar é fazer as aulas 2, 3 e 4 no plano gratuito". Correção: esconder no caminho Claude Code.
21. Aula 6, prompt pede "No máximo 4 frases curtas"; o modelo da própria aula tem 5. Correção: 5.
22. Aula 5, "Evite hífens e números" seguido de "brasa27campinas". Correção: "a não ser que o número faça parte do nome".
23. Aula 1, "briefing" aparece ("não substitui um bom briefing") duas aulas antes de ser explicado. Correção: "bom planejamento".
24. Aula 1, "Clique com o botão direito" no Mac. Correção: "(no trackpad, com dois dedos)".

## Longo demais ou repetido
- Aula 1: tabela, "limite de uso" e "quando assinar" antes de uma tarefa de um minuto.
- Reduzir foto para 300 KB aparece no passo 3 da aula 4 e de novo nos problemas comuns, e a aula 3 já avisava.
- Aula 5: passos 3 a 5 caberiam em "quando fechar o primeiro cliente".
- Limite de uso está nas aulas 1, 2 e 4.
- Aula 8 inteira é outro curso. Para iniciante, a primeira parte (problema e conversa) basta.

## Valeu?
- R$ 9,90: sim. Só o prompt da aula 4, os textos da 6 e a proposta e o contrato da 7 já pagam.
- Assinatura do Claude Code: para as alterações, sim: foram 4 rodadas na Brasa e nenhum arquivo movido. Para quem ainda não tem cliente, não compensa: US$ 20 por mês, com IOF, passam de uma mensalidade de R$ 50 a R$ 100. O curso não faz essa conta, e deveria. Como o próprio curso diz, dá para fazer no gratuito e assinar depois.
- O método serviu para o segundo site: sim. Usei as 5 partes, a skill e a revisão. A barbearia ficou com cara própria. O que faltou: prompt para site sem foto e aviso sobre a barra fixa.
- Ressalva: aqui quem fez o papel do Claude já conhece design. Não prova que o mesmo prompt sairia igual para qualquer pessoa.
