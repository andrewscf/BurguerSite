package com.batataos.pedidos;

import java.io.ByteArrayOutputStream;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Documento de impressão: lista de linhas já quebradas para 32 colunas.
 * É a fonte única da pré-visualização na tela e dos bytes enviados à impressora.
 */
final class Doc {
    static final int W = 32;        // colunas da impressora de 58 mm
    static final int W_DOBRO = 16;  // colunas quando a linha é impressa em largura dupla

    static final int ESQ = 0, CENTRO = 1;

    static final class Line {
        String t;
        int align;
        boolean bold, dw, dh;
    }

    final List<Line> lines = new ArrayList<>();

    Doc add(String t, int align, boolean bold, boolean dw, boolean dh) {
        Line l = new Line();
        String limpo = t == null ? "" : t.replace("\r", " ").replace("\n", " ");
        l.t = Normalizer.normalize(limpo, Normalizer.Form.NFC);
        l.align = align;
        l.bold = bold;
        l.dw = dw;
        l.dh = dh;
        lines.add(l);
        return this;
    }

    Doc text(String t) { return add(t, ESQ, false, false, false); }
    Doc bold(String t) { return add(t, ESQ, true, false, false); }
    Doc center(String t) { return add(t, CENTRO, false, false, false); }
    Doc centerBold(String t) { return add(t, CENTRO, true, false, false); }
    Doc blank() { return text(""); }
    Doc sep() { return text(Fmt.repeat('-', W)); }

    Doc addAll(Doc outro) {
        lines.addAll(outro.lines);
        return this;
    }

    /** Texto da linha já com o recuo do alinhamento (sem cortar nada). */
    private String posicionada(Line l) {
        int largura = l.dw ? W_DOBRO : W;
        if (l.align == CENTRO) return Fmt.center(l.t, largura);
        return l.t;
    }

    /** Versão para mostrar na tela (monoespaçada). */
    String preview(boolean acentos) {
        StringBuilder sb = new StringBuilder();
        for (Line l : lines) {
            String t = posicionada(l);
            sb.append(acentos ? t : Fmt.ascii(t)).append('\n');
        }
        return sb.toString();
    }

    /** Bytes ESC/POS prontos para enviar à impressora. */
    byte[] toEscPos(boolean acentos) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(0x1B); out.write(0x40);                                   // ESC @ : reinicia
        if (acentos) { out.write(0x1B); out.write(0x74); out.write(19); }   // ESC t 19 : CP858
        for (Line l : lines) {
            int tam = (l.dw ? 0x10 : 0) | (l.dh ? 0x01 : 0);
            out.write(0x1D); out.write(0x21); out.write(tam);              // GS ! n : tamanho
            out.write(0x1B); out.write(0x45); out.write(l.bold ? 1 : 0);   // ESC E n : negrito
            byte[] b = Fmt.encode(posicionada(l), acentos);
            out.write(b, 0, b.length);
            out.write(0x0A);
        }
        out.write(0x1D); out.write(0x21); out.write(0);
        out.write(0x1B); out.write(0x45); out.write(0);
        for (int i = 0; i < 4; i++) out.write(0x0A);                        // avanço do papel
        return out.toByteArray();
    }

    // ---------- guardar / ler (histórico de relatórios) ----------
    JSONArray toJson() {
        JSONArray arr = new JSONArray();
        try {
            for (Line l : lines) {
                JSONObject o = new JSONObject();
                o.put("t", l.t);
                o.put("a", l.align);
                o.put("b", l.bold);
                o.put("w", l.dw);
                o.put("h", l.dh);
                arr.put(o);
            }
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
        return arr;
    }

    static Doc fromJson(JSONArray arr) {
        Doc d = new Doc();
        if (arr == null) return d;
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            d.add(o.optString("t", ""), o.optInt("a", 0), o.optBoolean("b", false),
                    o.optBoolean("w", false), o.optBoolean("h", false));
        }
        return d;
    }
}
