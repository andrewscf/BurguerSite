package com.batataos.pedidos;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Um pedido recebido do site, mais o que o app guarda localmente (número e se já foi impresso). */
final class Order {
    static final class Item {
        String nome = "";
        String obs = "";
        int qtd = 1;
        double preco;            // total da linha (já multiplicado pela quantidade)
        final List<String> extras = new ArrayList<>();
        final List<String> removidos = new ArrayList<>();
    }

    final JSONObject raw;
    String id = "", criadoEm = "", tipo = "retirar";
    String nome = "", obs = "", endereco = "", numero = "", bairro = "", metodo = "", troco = "", hora = "";
    double subtotal, taxa, total;
    final List<Item> itens = new ArrayList<>();

    int num;               // número sequencial do dia
    boolean impresso;

    Order(JSONObject raw) {
        this.raw = raw;
        id = raw.optString("id", "");
        criadoEm = raw.optString("criadoEm", "");
        tipo = raw.optString("tipo", "retirar");

        JSONObject m = raw.optJSONObject("modo");
        if (m != null) {
            nome = m.optString("nome", "");
            obs = m.optString("observa\u00e7ao", "");
            endereco = m.optString("endere\u00e7o", "");
            numero = m.optString("numero", "");
            bairro = m.optString("bairro", "");
            metodo = m.optString("metodo", "");
            troco = m.optString("troco", "");
            hora = m.optString("hora", "");
        }

        double soma = 0;
        JSONArray lista = raw.optJSONArray("pedido");
        if (lista != null) {
            for (int i = 0; i < lista.length(); i++) {
                JSONObject o = lista.optJSONObject(i);
                if (o == null) continue;
                Item it = new Item();
                it.nome = o.optString("nome", "");
                it.obs = o.optString("observa\u00e7ao", "");
                it.qtd = Math.max(1, o.optInt("multiplicador", 1));
                it.preco = o.optDouble("pre\u00e7o", 0);
                JSONArray ex = o.optJSONArray("extras");
                if (ex != null) for (int j = 0; j < ex.length(); j++) it.extras.add(ex.optString(j, ""));
                JSONArray re = o.optJSONArray("removidos");
                if (re != null) for (int j = 0; j < re.length(); j++) it.removidos.add(re.optString(j, ""));
                itens.add(it);
                soma += it.preco;
            }
        }
        subtotal = raw.has("subtotal") ? raw.optDouble("subtotal", soma) : soma;
        taxa = raw.optDouble("taxaEntrega", 0);
        total = raw.has("total") ? raw.optDouble("total", subtotal + taxa) : subtotal + taxa;
    }

    Date data() {
        return Fmt.parseIso(criadoEm);
    }

    /** "Rua X, 12 - Bairro". */
    String enderecoCompleto() {
        StringBuilder sb = new StringBuilder(endereco);
        if (!numero.isEmpty()) sb.append(", ").append(numero);
        if (!bairro.isEmpty()) sb.append(" - ").append(bairro);
        return sb.toString();
    }

    String tipoRotulo() {
        switch (tipo) {
            case "entregar": return "ENTREGA";
            case "agendar": return "AGENDADO";
            default: return "RETIRADA";
        }
    }

    // ---------- guardar / ler no aparelho ----------
    JSONObject toLocal() {
        JSONObject o = new JSONObject();
        try {
            o.put("raw", raw);
            o.put("num", num);
            o.put("impresso", impresso);
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
        return o;
    }

    static Order fromLocal(JSONObject o) {
        JSONObject raw = o.optJSONObject("raw");
        if (raw == null) return null;
        Order p = new Order(raw);
        p.num = o.optInt("num", 0);
        p.impresso = o.optBoolean("impresso", false);
        return p;
    }
}
