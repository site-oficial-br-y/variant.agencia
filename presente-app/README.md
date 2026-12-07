# Retrospectiva

Retrospectiva de presente: fotos, música do YouTube, contador e mensagem, em formato de stories. R$ 9,90 no Pix.

- Front: Vite + React (`src/`)
- Back: Cloudflare Pages Functions (`functions/api/`)
- Banco: Cloudflare D1 (`schema.sql`)
- Fotos: guardadas no próprio D1 (tabela `fotos`)

## Rodar local
```
npm install
npx wrangler d1 execute retrospectiva --local --file schema.sql
echo "MODO_TESTE=1" > .dev.vars
npm run build && npx wrangler dev --port 8788
```

## Variáveis no painel da Cloudflare (nunca no código)
- `MP_ACCESS_TOKEN`: token de produção do Mercado Pago
- `YOUTUBE_API_KEY`: chave com YouTube Data API v3 ativada (sem ela, só funciona colar link)
- `MODO_TESTE`: não definir em produção

Deploy: Cloudflare Workers Builds, branch claude/quirky-knuth-z7Ger, root presente-app.
