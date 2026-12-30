# Guia de escrita das aulas

Público: iniciante, sem saber programar, lendo no celular. Português correto e profissional ("abra", "clique", "para"; nunca "pra", "tá", "dá pra", "bora"). Frases curtas, tom acolhedor, explicar tudo passo a passo, definir cada termo técnico na primeira vez. Sem emoji, sem travessão, sem promessa de ganho, sem frase genérica. Não citar Santos. Não citar Google como fonte da Honk Ponk. Não sugerir gravar a tela ou se filmar. Conteúdo que já existe nas aulas antigas é a base: reorganize e melhore, não perca informação útil.

## Estrutura do curso
Módulo 1 Preparação: 1 Escolha o seu caminho; 2 Crie a sua primeira página
Módulo 2 Criação do site: 3 Planeje o site (briefing, referências, fotos); 4 Crie e revise o site (prompt, revisão, WhatsApp, skill); 5 Publique com domínio próprio
Módulo 3 Vendas: 6 Encontre empresas e faça contato; 7 Feche a venda, entregue e cobre mensalidade
Módulo 4 Próximo nível: 8 Crie o seu próprio SaaS
Cada assunto aparece em uma única aula; as outras só apontam ("veja a aula 5").

## Dois caminhos
O plano gratuito é possível; o Claude Code é mais fácil e rápido. Dizer isso com clareza e sem empurrar a compra. Onde as instruções mudam, escrever os dois blocos, um logo após o outro. O leitor vê só o do caminho escolhido:
:::gratis
...
:::
:::code
...
:::
Dentro deles NÃO usar títulos `## `. `### ` e blocos @ podem. Só usar onde realmente muda; prompts iguais ficam fora.

Fatos confirmados (não inventar além disso):
- Gratuito: claude.ai no navegador; cria e edita arquivos (se não funcionar, ativar em Settings > Capabilities a opção de execução de código e criação de arquivos); aceita envio de arquivos e imagens; aceita skills; uso limitado, renovado a cada janela de 5 horas, e também há limite semanal. Os nomes exatos dos botões podem variar: descrever pela função ("baixe o arquivo"). NÃO mexe direto na pasta do computador: o aluno baixa e salva o index.html por cima do anterior. Em conversa nova, anexar o index.html atual e pedir a alteração. As fotos ficam na pasta `fotos` do computador e o HTML aponta para elas pelo nome; portanto o Claude não precisa devolver as fotos.
- Claude Code: não está no gratuito; plano Pro, US$ 20 por mês mais IOF; aplicativo do Claude, aba Code; alterna entre Manual, Accept edits e Plan. Skill pessoal em `~/.claude/skills/<nome>/SKILL.md`.
- Vercel Hobby (gratuita) proíbe uso comercial. Cloudflare Pages é a usada para clientes.
- Honk Ponk: conta gratuita só mostra demonstração; Freelancer R$ 19,90/mês com 10 buscas por dia; quem comprou Curso + Honk Ponk tem 1 mês.
- Aula 1 traz UMA frase discreta dizendo que os termos do Claude pedem 18 anos ou mais. Nenhuma outra menção.

## Formato do arquivo aulas/N.md
Cabeçalho (todas as linhas, depois uma linha vazia):
titulo: / curto: / resumo: / tempo: / capa: / fara: item; item; item (3 itens) / precisa: frase curta
Capas: 1 everywest_d, 2 estetica_d, 3 alvorada_d, 4 brasa_d, 5 doceria_d, 6 lista, 7 doceria_m, 8 honkhome
Marcação: `## Título`, `## Passo N: título` (N recomeça em 1 em cada aula), `### `, listas `1. ` e `- `, **negrito**, `código`, `> dica: `, `> cuidado: `, `> custo: `, `> travou: ` (cada nota em uma linha só).
Bloco copiável: ```Título do bloco (na mesma linha das crases), texto, ``` . [COLCHETES EM MAIÚSCULAS] marcam o que trocar.
Blocos (terminam com @end, uma linha por item, colunas com " | "): @tools (icone | nome | texto; ícones claudecode github cloudflare vercel supabase mercadopago), @table (1ª linha é cabeçalho), @faq (pergunta | resposta), @check (um por linha), @steps (imagem | título | texto; imagens honk1 honk2 honk3 lista), @placar.
Linhas únicas: @mock caminho|pasta|projeto|app|chat|github|cloudflare|dns|proposta|saas (chat = tela do plano gratuito; app = tela do Claude Code), @gallery, @phones, @zap, @duo fraco | brasa_d | legenda | legenda.
Toda aula termina com `## Problemas comuns` + @faq e depois um @check. Notas no máximo 5 por aula, sem duas seguidas.

Aulas antigas: /tmp/claude-0/s/284666684470/scratchpad/curso/antigas/1.md a 6.md
Não rode o build; o coordenador monta e testa. NÃO editar build.py, src.html, telas.py, img. NÃO usar git.
