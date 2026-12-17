# Hamburgueria online

Cardápio e pedidos por celular, feito com Next.js 13, Tailwind e Redux. O cardápio vem do Vercel Postgres e os pedidos ficam no Vercel KV. Ao finalizar, o cliente envia o resumo pelo WhatsApp.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha os valores
npm run dev
```

Abra http://localhost:3000.

## O que editar para a sua loja

Tudo fica em `lib/config.js`:

- `NEGOCIO`: nome, subtítulo, frase de destaque da home, WhatsApp (formato `55` + DDD + número) e redes sociais.
- `DESTAQUES`: os produtos da seção "Mais pedidos" da home (categoria + id do produto no banco).
- `PROMOCOES` e `VEGETARIANOS`: enquanto vazias, os atalhos correspondentes ficam escondidos na home.
- `HORARIOS`: horário de cada dia. A home mostra "Aberto agora" ou "Fechado" automaticamente.
- `BAIRROS`: taxa de entrega por bairro. A tela de taxas e o formulário da sacola usam esta lista.
- `FORMAS_PAGAMENTO`: opções de pagamento na entrega.

## Painel de pedidos

Acesse `/pedidos` e entre com a senha definida em `ADMIN_PASSWORD`. Sem essa variável o painel fica desativado, porque ele mostra nome e endereço dos clientes.

## Variáveis de ambiente

Veja `.env.example`. Na Vercel, conecte os bancos na aba Storage (as variáveis de Postgres e KV são criadas sozinhas) e cadastre `ADMIN_PASSWORD` em Settings > Environment Variables.

## Estrutura

- `app/`: página inicial e layout.
- `components/`: menu, lista de produtos, telas de personalização e sacola.
- `pages/api/`: `dados` (cardápio), `post` (registrar pedido), `user` (listar pedidos, com senha).
- `store/`: estado do app (Redux). A sacola é guardada no aparelho por 12 horas.
- `lib/`: configuração da loja, horário de funcionamento e mensagem do WhatsApp.
