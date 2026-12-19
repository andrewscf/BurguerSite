package com.batataos.pedidos;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Relatório de fechamento do dia (32 colunas). */
final class Report {
    private Report() {}

    private static final class Soma {
        String nome;
        int qtd;
        double valor;
        Soma(String nome) { this.nome = nome; }
    }

    private static void soma(Map<String, Soma> mapa, String chave, int qtd, double valor) {
        Soma s = mapa.get(chave);
        if (s == null) {
            s = new Soma(chave);
            mapa.put(chave, s);
        }
        s.qtd += qtd;
        s.valor += valor;
    }

    static Doc build(List<Order> pedidos, String loja, Date emitido) {
        Doc d = new Doc();
        String nomeLoja = loja == null || loja.trim().isEmpty() ? "Relatorio" : loja.trim();
        boolean cabe = nomeLoja.length() <= Doc.W_DOBRO;
        d.add(nomeLoja, Doc.CENTRO, true, cabe, cabe);
        d.add("FECHAMENTO DO DIA", Doc.CENTRO, true, false, false);
        d.sep();
        d.text("Emitido: " + Fmt.dataHoraCompleta(emitido));

        Date ini = null, fim = null;
        double itens = 0, taxas = 0, total = 0;
        int naoImpressos = 0;
        Map<String, Soma> porTipo = new LinkedHashMap<>();
        Map<String, Soma> porPagamento = new LinkedHashMap<>();
        Map<String, Soma> vendidos = new LinkedHashMap<>();
        for (Order p : pedidos) {
            Date dt = p.data();
            if (dt != null) {
                if (ini == null || dt.before(ini)) ini = dt;
                if (fim == null || dt.after(fim)) fim = dt;
            }
            itens += p.subtotal;
            taxas += p.taxa;
            total += p.total;
            if (!p.impresso) naoImpressos++;
            soma(porTipo, p.tipoRotulo(), 1, p.total);
            if ("entregar".equals(p.tipo)) {
                soma(porPagamento, p.metodo.isEmpty() ? "Nao informado" : p.metodo, 1, p.total);
            }
            for (Order.Item it : p.itens) soma(vendidos, it.nome, it.qtd, it.preco);
        }
        if (ini != null) {
            d.text("De: " + Fmt.dataHoraCompleta(ini));
            d.text("Ate: " + Fmt.dataHoraCompleta(fim));
        }
        d.sep();

        d.text(Fmt.lr("Pedidos", String.valueOf(pedidos.size()), Doc.W));
        if (naoImpressos > 0) d.bold("Nao impressos: " + naoImpressos);
        d.text(Fmt.lr("Itens", Fmt.money(itens), Doc.W));
        d.text(Fmt.lr("Taxas de entrega", Fmt.money(taxas), Doc.W));
        d.add(Fmt.lr("TOTAL", Fmt.money(total), Doc.W), Doc.ESQ, true, false, true);
        if (!pedidos.isEmpty()) {
            d.text(Fmt.lr("Ticket medio", Fmt.money(total / pedidos.size()), Doc.W));
        }
        d.sep();

        d.centerBold("POR TIPO");
        for (Soma s : porTipo.values()) {
            d.text(Fmt.lr(s.nome + " (" + s.qtd + ")", Fmt.money(s.valor), Doc.W));
        }
        d.sep();

        d.centerBold("PAGAMENTO (ENTREGAS)");
        if (porPagamento.isEmpty()) {
            d.text("Nenhuma entrega.");
        } else {
            for (Soma s : porPagamento.values()) {
                d.text(Fmt.lr(s.nome + " (" + s.qtd + ")", Fmt.money(s.valor), Doc.W));
            }
        }
        for (String s : Fmt.wrap("Retirada e agendado nao informam a forma de pagamento.", Doc.W, "", "")) d.text(s);
        d.sep();

        d.centerBold("ITENS VENDIDOS");
        List<Soma> lista = new ArrayList<>(vendidos.values());
        Collections.sort(lista, new Comparator<Soma>() {
            @Override public int compare(Soma a, Soma b) {
                return b.qtd != a.qtd ? b.qtd - a.qtd : a.nome.compareToIgnoreCase(b.nome);
            }
        });
        for (Soma s : lista) {
            for (String linha : Fmt.lrWrap(s.qtd + "x " + s.nome, Fmt.money(s.valor), Doc.W, "   ")) d.text(linha);
        }
        d.sep();
        return d;
    }
}
