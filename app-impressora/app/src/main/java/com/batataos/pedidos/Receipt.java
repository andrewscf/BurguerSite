package com.batataos.pedidos;

import java.util.Date;
import java.util.List;

/** Monta o cupom do pedido. Por padrão 32 colunas; no tamanho extra grande, 16 colunas em letra larga. */
final class Receipt {
    private Receipt() {}

    /** Tamanhos da letra: 0 = normal, 1 = grande (mais alta), 2 = extra grande (mais alta e mais larga). */
    static final int NORMAL = 0, GRANDE = 1, EXTRA = 2;

    static Doc build(Order p, String loja) {
        return build(p, loja, NORMAL);
    }

    static Doc build(Order p, String loja, int tamanho) {
        final boolean dw = tamanho >= EXTRA;
        final boolean dh = tamanho >= GRANDE;
        final int w = dw ? Doc.W_DOBRO : Doc.W;

        Doc d = new Doc();
        String nomeLoja = loja == null || loja.trim().isEmpty() ? "Pedido" : loja.trim();
        boolean cabe = nomeLoja.length() <= Doc.W_DOBRO;
        d.add(nomeLoja, Doc.CENTRO, true, cabe, cabe);
        sep(d, w, dw);
        d.add("PEDIDO #" + p.num, Doc.CENTRO, true, true, true);
        Date data = p.data();
        d.center(data == null ? "" : Fmt.dataHoraCompleta(data));
        sep(d, w, dw);

        for (String s : Fmt.wrap("** " + p.tipoRotulo() + " **", Doc.W_DOBRO, "", "")) d.add(s, Doc.CENTRO, true, true, false);
        if ("agendar".equals(p.tipo) && !p.hora.isEmpty()) {
            d.add("Para as " + p.hora, Doc.CENTRO, true, true, false);
        }
        sep(d, w, dw);

        for (String s : Fmt.wrap("Cliente: " + p.nome, w, "", "  ")) texto(d, s, false, dw, dh);
        if ("entregar".equals(p.tipo)) {
            for (String s : Fmt.wrap("End.: " + p.enderecoCompleto(), w, "", "  ")) texto(d, s, true, dw, dh);
        }
        if (!p.metodo.isEmpty()) {
            for (String s : Fmt.wrap("Pagamento: " + p.metodo, w, "", "  ")) texto(d, s, true, dw, dh);
            if (!p.troco.isEmpty()) {
                double trocoPara = Fmt.parseNum(p.troco);
                for (String s : Fmt.wrap("Troco para: " + Fmt.money(trocoPara), w, "", "  ")) texto(d, s, false, dw, dh);
                if (trocoPara > p.total) {
                    for (String s : Fmt.wrap("LEVAR DE TROCO: " + Fmt.money(trocoPara - p.total), w, "", "  ")) texto(d, s, true, dw, dh);
                }
            }
        }
        if (!p.obs.isEmpty()) {
            for (String s : Fmt.wrap("OBS: " + p.obs, w, "", "  ")) texto(d, s, true, dw, dh);
        }
        sep(d, w, dw);

        for (Order.Item it : p.itens) {
            String esq = it.qtd + "x " + it.nome;
            List<String> linhas = Fmt.lrWrap(esq, Fmt.money(it.preco), w, "   ");
            for (String s : linhas) texto(d, s, false, dw, dh);
            for (String e : it.extras) {
                if (!e.isEmpty()) for (String s : Fmt.wrap("+ " + e, w, "   ", "     ")) texto(d, s, false, dw, dh);
            }
            for (String r : it.removidos) {
                if (!r.isEmpty()) for (String s : Fmt.wrap("- SEM " + r, w, "   ", "     ")) texto(d, s, true, dw, dh);
            }
            if (!it.obs.isEmpty()) {
                for (String s : Fmt.wrap("Obs: " + it.obs, w, "   ", "     ")) texto(d, s, true, dw, dh);
            }
        }
        sep(d, w, dw);

        if (p.taxa > 0) {
            for (String s : Fmt.lrWrap("Subtotal", Fmt.money(p.subtotal), w, "  ")) texto(d, s, false, dw, dh);
            for (String s : Fmt.lrWrap("Taxa de entrega", Fmt.money(p.taxa), w, "  ")) texto(d, s, false, dw, dh);
        }
        d.add(Fmt.lr("TOTAL", Fmt.money(p.total), w), Doc.ESQ, true, dw, true);
        sep(d, w, dw);
        return d;
    }

    private static void texto(Doc d, String s, boolean negrito, boolean dw, boolean dh) {
        d.add(s, Doc.ESQ, negrito, dw, dh);
    }

    private static void sep(Doc d, int w, boolean dw) {
        d.add(Fmt.repeat('-', w), Doc.ESQ, false, dw, false);
    }
}
