# Site na Netlify, com a Vercel como reserva

O mesmo projeto roda nas duas hospedagens. As duas usam o MESMO banco, então os pedidos
feitos em uma aparecem na outra.

## 1. Pegar as variáveis na Vercel
Vercel > projeto > Settings > Environment Variables. Copie os valores de:
- `POSTGRES_URL` (precisa ter `-pooler` no endereço do servidor)
- `ADMIN_PASSWORD`

## 2. Criar o site na Netlify
1. app.netlify.com > Add new site > Import an existing project > GitHub > escolha `BurguerSite`.
2. Base directory: `burguer-sitev2` (se o repositório tiver o projeto numa subpasta). O resto já vem do `netlify.toml`.
3. Antes de publicar, abra Site configuration > Environment variables e cadastre:
   - `POSTGRES_URL` (mesmo valor da Vercel)
   - `ADMIN_PASSWORD` (mesma senha)
   - `NEXT_PUBLIC_SITE_URL` = endereço final do site na Netlify (ex.: `https://batataos.netlify.app`)
4. Deploy. Se o build falhar, copie o log e me envie.

## 3. Testar antes de trocar
- Abra o endereço da Netlify, veja o cardápio, abra um item e a sacola.
- Em `/pedidos`, entre com a senha: os pedidos devem ser os mesmos da Vercel.
- NÃO envie pedido de verdade para testar.

## 4. Vercel como reserva
- Mantenha o projeto ligado ao GitHub: cada push publica nas duas.
- Na Vercel, cadastre `BLOQUEAR_INDEXACAO` = `1` e `NEXT_PUBLIC_SITE_URL` = endereço da Netlify,
  para o Google não tratar a reserva como site duplicado.
- Atenção: a Vercel só pode ficar de reserva enquanto o plano permitir. Se ela cobrar ou
  suspender o plano gratuito por uso comercial, a reserva sai do ar.

## 5. Trocar o app dos pedidos
No app: Configurações > Endereço do site > novo endereço da Netlify. Não precisa gerar novo APK.
Se a Netlify cair, volte o endereço para `https://burguer-site.vercel.app`.

## 6. Domínio próprio (recomendado)
Com um domínio seu (ex.: `batataos.com.br`) apontado para a Netlify, trocar de hospedagem
no futuro não muda o endereço para o cliente nem para o app.
