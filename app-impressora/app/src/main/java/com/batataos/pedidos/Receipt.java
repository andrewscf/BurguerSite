package com.batataos.pedidos;

import java.util.Date;
import java.util.List;

/** Monta o cupom do pedido (32 colunas). */
final class Receipt {
    private Receipt() {}

    static Doc build(Order p, String loja) {
        Doc d = new Doc();
        String nomeLoja = loja == null || loja.trim().isEmpty() ? "Pedido" : loja.trim();
        boolean cabe = nomeLoja.length() <= Doc.W_DOBRO;
        d.add(nomeLoja, Doc.CENTRO, true, cabe, cabe);
        d.sep();
        d.add("PEDIDO #" + p.num, Doc.CENTRO, true, true, true);
        Date data = p.data();
        d.center(data == null ? "" : Fmt.dataHoraCompleta(data));
        d.sep();

        d.add("** " + p.tipoRotulo() + " **", Doc.CENTRO, true, true, false);
        if ("agendar".equals(p.tipo) && !p.hora.isEmpty()) {
            d.add("Para as " + p.hora, Doc.CENTRO, true, true, false);
        }
        d.sep();

        for (String s : Fmt.wrap("Cliente: " + p.nome, Doc.W, "", "  ")) d.text(s);
        if ("entregar".equals(p.tipo)) {
            for (String s : Fmt.wrap("End.: " + p.enderecoCompleto(), Doc.W, "", "  ")) d.bold(s);
            if (!p.metodo.isEmpty()) {
                d.text("Pagamento: " + p.metodo);
                if (!p.troco.isEmpty()) {
                    double trocoPara = Fmt.parseNum(p.troco);
                    d.text("Troco para: " + Fmt.money(trocoPara));
                    if (trocoPara > p.total) {
                        d.bold("LEVAR DE TROCO: " + Fmt.money(trocoPara - p.total));
                    }
                }
            }
        }
        if (!p.obs.isEmpty()) {
            for (String s : Fmt.wrap("OBS: " + p.obs, Doc.W, "", "  ")) d.bold(s);
        }
        d.sep();

        for (Order.Item it : p.itens) {
            String esq = it.qtd + "x " + it.nome;
            List<String> linhas = Fmt.lrWrap(esq, Fmt.money(it.preco), Doc.W, "   ");
            for (String s : linhas) d.text(s);
            for (String e : it.extras) {
                if (!e.isEmpty()) for (String s : Fmt.wrap("+ " + e, Doc.W, "   ", "     ")) d.text(s);
            }
            for (String r : it.removidos) {
                if (!r.isEmpty()) for (String s : Fmt.wrap("- SEM " + r, Doc.W, "   ", "     ")) d.bold(s);
            }
            if (!it.obs.isEmpty()) {
                for (String s : Fmt.wrap("Obs: " + it.obs, Doc.W, "   ", "     ")) d.bold(s);
            }
        }
        d.sep();

        if (p.taxa > 0) {
            d.text(Fmt.lr("Subtotal", Fmt.money(p.subtotal), Doc.W));
            d.text(Fmt.lr("Taxa de entrega", Fmt.money(p.taxa), Doc.W));
        }
        d.add(Fmt.lr("TOTAL", Fmt.money(p.total), Doc.W), Doc.ESQ, true, false, true);
        d.sep();
        return d;
    }
}
