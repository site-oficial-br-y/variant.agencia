# Curso dentro da honkponk.com.br (ainda NÃO está no ar)

Só publicar quando o dono mandar. Ordem:

1. Rodar `curso.sql` no Supabase da Honk. Só cria coisa nova, não altera nada existente.
2. Partindo de `origin/main`: `git apply curso/site-honk/pagamento.patch`
3. `python3 curso/fonte/build.py site <pasta>/honkponk-app` (gera `conteudo/curso` e `public/curso`)
4. `npx tsc --noEmit && npx next build`, commit e push na `main`.
5. Compra real de R$ 9,90 para conferir.

O SQL vem antes do código: sem a tabela, quem pagar não recebe o acesso até o Mercado Pago tentar de novo.

- `/curso`: página de venda para quem não comprou, aulas para quem comprou.
- `/checkout/curso`: escolha entre curso (R$ 9,90) e curso + 1 mês de Freelancer (R$ 24,90).
- Quem libera é o webhook, depois de consultar o pagamento e conferir o valor.
- Dar acesso de cortesia: `select libera_curso('<id do usuário>','curso','cortesia-<nome>',0);`
- `testes/`: compra completa com Mercado Pago e Supabase simulados sobre um Postgres local (37 verificações).
