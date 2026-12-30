const f=globalThis.fetch;globalThis.fetch=(u,o)=>f(typeof u==='string'?u.replace('https://api.mercadopago.com','http://localhost:3998'):u,o)
