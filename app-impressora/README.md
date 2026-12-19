# Pedidos Batatão (app Android)

App simples que busca os pedidos do site, mostra quais já foram impressos e imprime
na impressora térmica Bluetooth de 58 mm (Goldensky MTP5, 32 colunas).

## Como usar
1. **Configurações** (abre sozinha na primeira vez)
   - Endereço do site: `https://burguer-site.vercel.app`
   - Senha: a mesma `ADMIN_PASSWORD` configurada na Vercel
   - Pareie a impressora no Bluetooth do Android e toque em **Escolher impressora pareada**
   - **Imprimir teste** para conferir
2. **Atualizar**: busca só os pedidos novos (uma chamada por toque; nada automático).
   Pedidos novos saem impressos sozinhos (dá para desligar nas configurações).
3. Cada pedido mostra **IMPRESSO** (verde) ou **NÃO IMPRESSO** (vermelho). Toque para ver o cupom e reimprimir.
4. **Menu ⋮ → Fechar o dia**: gera o relatório (total, entregas, formas de pagamento, itens vendidos).
   Imprima ou compartilhe; só então o botão **Apagar pedidos do dia** é liberado.
   Ele apaga no site e no aparelho e a numeração recomeça em #1.
   Os relatórios ficam em **Relatórios anteriores**.

## Observações
- Acentos saem sem acento na impressão (a impressora de teste não imprimiu acentos). Existe a opção
  "Acentos na impressão (experimental)" nas configurações para testar.
- Pedidos com mais de 12 horas não são impressos automaticamente no primeiro Atualizar;
  use **Imprimir pendentes** se quiser.
- A forma de pagamento só é registrada pelo site nas entregas; retirada e agendado aparecem sem pagamento no relatório.

## Gerar o APK
Pelo GitHub (sem instalar nada): ver as instruções entregues junto, usando `build-apk.yml`.
Pelo Android Studio: abra a pasta `app-impressora` e use *Build > Build APK(s)*.
