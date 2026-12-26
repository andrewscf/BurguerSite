package com.batataos.pedidos;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.Locale;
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

    /** Padroniza o texto da forma de pagamento (Dinheiro, Pix, Cartao ou o que vier). */
    static String forma(String metodo) {
        String t = Fmt.ascii(metodo == null ? "" : metodo).trim();
        String baixo = t.toLowerCase(Locale.ROOT);
        if (baixo.isEmpty()) return SEM_FORMA;
        if (baixo.startsWith("din")) return "Dinheiro";
        if (baixo.startsWith("pix")) return "Pix";
        if (baixo.startsWith("cart") || baixo.contains("credito") || baixo.contains("debito")) return "Cartao";
        return t.substring(0, 1).toUpperCase(Locale.ROOT) + t.substring(1);
    }

    private static final String SEM_FORMA = "Sem forma";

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
            soma(porPagamento, forma(p.metodo), 1, p.total);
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

        d.centerBold("CONFERENCIA DE CAIXA");
        // Dinheiro, Pix e Cartao aparecem sempre (mesmo zerados); outras formas e "Sem forma" so se existirem.
        List<String> ordem = new ArrayList<>();
        ordem.add("Dinheiro");
        ordem.add("Pix");
        ordem.add("Cartao");
        for (String nome : porPagamento.keySet()) {
            if (!ordem.contains(nome) && !SEM_FORMA.equals(nome)) ordem.add(nome);
        }
        if (porPagamento.containsKey(SEM_FORMA)) ordem.add(SEM_FORMA);
        for (String nome : ordem) {
            Soma s = porPagamento.get(nome);
            int qtd = s == null ? 0 : s.qtd;
            double valor = s == null ? 0 : s.valor;
            d.text(Fmt.lr(nome + " (" + qtd + ")", Fmt.money(valor), Doc.W));
        }
        d.add(Fmt.lr("TOTAL (" + pedidos.size() + ")", Fmt.money(total), Doc.W), Doc.ESQ, true, false, false);
        if (porPagamento.containsKey(SEM_FORMA)) {
            for (String s : Fmt.wrap("Sem forma: pedidos feitos antes do site pedir o pagamento.", Doc.W, "", "")) d.text(s);
        }
        d.text("Valores incluem taxa de entrega.");
        d.sep();

        // Pedido a pedido de Pix e Cartao, para conferir com o extrato e a maquininha.
        for (String metodo : new String[]{"Pix", "Cartao"}) {
            List<Order> deste = new ArrayList<>();
            for (Order p : pedidos) if (metodo.equals(forma(p.metodo))) deste.add(p);
            if (deste.isEmpty()) continue;
            Collections.sort(deste, new Comparator<Order>() {
                @Override public int compare(Order a, Order b) { return a.num - b.num; }
            });
            d.centerBold(metodo.toUpperCase(Locale.ROOT) + " - PEDIDO A PEDIDO");
            for (Order p : deste) {
                String quem = p.nome.isEmpty() ? "" : " " + Fmt.ascii(p.nome);
                d.text(Fmt.lr("#" + p.num + quem, Fmt.money(p.total), Doc.W));
            }
            d.sep();
        }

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
