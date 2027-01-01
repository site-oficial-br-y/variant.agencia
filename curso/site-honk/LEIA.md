# Curso dentro da honkponk.com.br (no ar desde 01/01/2027, sem divulgação)

Os passos 1 a 4 já foram feitos. Para atualizar só o conteúdo, repetir 3 e 4.

1. Rodar `curso.sql` no Supabase da Honk. Só cria coisa nova, não altera nada existente.
2. Partindo de `origin/main`: `git apply curso/site-honk/pagamento.patch`
3. `python3 curso/fonte/build.py site <pasta>/honkponk-app` (gera `conteudo/curso` e `public/curso`)
4. `npx tsc --noEmit && npx next build`, commit e push na `main`.
5. Compra real de R$ 9,90 para conferir.

O SQL vem antes do código: sem as tabelas, `/curso` mostra o aviso de falha momentânea.

- Sem login: página de venda. Com conta: aulas 1 a 3. A partir da 4, as duas opções. Quem comprou: tudo.
- Curso: R$ 9,90. Curso + 1 mês de Freelancer: R$ 19,90. Só essas duas compras abrem o curso.
  Comprar Freelancer, Agência ou Empresa pela página de planos NÃO abre.
- Quem libera é o servidor, depois de consultar o pagamento e conferir o valor (`lib/curso-pagamento.ts`).
- Aviso perdido: ao abrir `/curso`, o site procura a compra no Mercado Pago (`course_pedidos`, 30 dias).
- Estorno total fecha o curso e tira o mês do combo.
- Progresso do aluno na conta (`course_progress`), com cópia no navegador.
- Cortesia: `select libera_curso('<id do usuário>','curso','cortesia-<nome>',0,'{}');`
- `testes/`: `c1.js` e `c2.js`, 81 verificações com Mercado Pago e Supabase simulados sobre um Postgres local.
