package com.batataos.pedidos;

import java.io.ByteArrayOutputStream;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.Normalizer;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

/** Funções de formatação de texto, dinheiro e datas. Sem dependência do Android. */
final class Fmt {
    private Fmt() {}

    static final TimeZone TZ_BR = TimeZone.getTimeZone("America/Sao_Paulo");

    // ---------- dinheiro ----------
    static String money(double v) {
        DecimalFormatSymbols s = new DecimalFormatSymbols(Locale.US);
        s.setDecimalSeparator(',');
        s.setGroupingSeparator('.');
        DecimalFormat f = new DecimalFormat("#,##0.00", s);
        return "R$ " + f.format(Math.round(v * 100) / 100.0);
    }

    /** Lê "50", "50,00", "R$ 50,00", "1.250,50" ou "50.5". Devolve 0 se não entender. */
    static double parseNum(String texto) {
        if (texto == null) return 0;
        String t = texto.replaceAll("[^0-9,.]", "");
        if (t.isEmpty()) return 0;
        int virgula = t.lastIndexOf(',');
        int ponto = t.lastIndexOf('.');
        if (virgula >= 0 && ponto >= 0) {
            if (virgula > ponto) t = t.replace(".", "").replace(',', '.');
            else t = t.replace(",", "");
        } else if (virgula >= 0) {
            t = t.replace(',', '.');
        }
        try {
            return Double.parseDouble(t);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    // ---------- datas ----------
    private static SimpleDateFormat isoFmt() {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return f;
    }

    static String iso(Date d) {
        return isoFmt().format(d);
    }

    /** Lê datas ISO do servidor (com ou sem milissegundos). Devolve null se inválida. */
    static Date parseIso(String s) {
        if (s == null) return null;
        String[] padroes = {"yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", "yyyy-MM-dd'T'HH:mm:ss'Z'"};
        for (String p : padroes) {
            try {
                SimpleDateFormat f = new SimpleDateFormat(p, Locale.US);
                f.setTimeZone(TimeZone.getTimeZone("UTC"));
                f.setLenient(false);
                return f.parse(s);
            } catch (Exception ignorado) {
                // tenta o próximo padrão
            }
        }
        return null;
    }

    static String br(Date d, String padrao) {
        SimpleDateFormat f = new SimpleDateFormat(padrao, Locale.US);
        f.setTimeZone(TZ_BR);
        return f.format(d);
    }

    static String dataHora(String iso) {
        Date d = parseIso(iso);
        return d == null ? "--/-- --:--" : br(d, "dd/MM HH:mm");
    }

    static String dataHoraCompleta(Date d) {
        return br(d, "dd/MM/yyyy HH:mm");
    }

    // ---------- texto ----------
    /** Troca acentos por letras simples e descarta emojis e símbolos que a impressora não imprime. */
    static String ascii(String s) {
        if (s == null) return "";
        String n = Normalizer.normalize(s, Normalizer.Form.NFD);
        StringBuilder sb = new StringBuilder(n.length());
        for (int i = 0; i < n.length(); i++) {
            char c = n.charAt(i);
            if (c >= 32 && c < 127) {
                sb.append(c);
            } else if (c == '\t') {
                sb.append(' ');
            } else if (Character.getType(c) == Character.NON_SPACING_MARK) {
                // acento solto: some
            } else if (Character.isSurrogate(c)
                    || (c >= 0x200B && c <= 0x200F)
                    || (c >= 0xFE00 && c <= 0xFE0F)
                    || (c >= 0x2190 && c <= 0x2BFF)) {
                // emoji e símbolos: some
            } else if (c == 0x2013 || c == 0x2014) {
                sb.append('-');
            } else if (c == 0x2018 || c == 0x2019) {
                sb.append('\'');
            } else if (c == 0x201C || c == 0x201D) {
                sb.append('"');
            } else if (c == 0x2022) {
                sb.append('*');
            } else if (c == 0xBA) {
                sb.append('o');
            } else if (c == 0xAA) {
                sb.append('a');
            } else if (c == 0xD7) {
                sb.append('x');
            } else if (c == 0xA0) {
                sb.append(' ');
            } else if (c < 32) {
                // controle: some
            } else {
                sb.append('?');
            }
        }
        return sb.toString();
    }

    static String repeat(char c, int n) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(c);
        return sb.toString();
    }

    static String center(String s, int w) {
        if (s.length() >= w) return s;
        return repeat(' ', (w - s.length()) / 2) + s;
    }

    /** Esquerda e direita na mesma linha; se não couber, corta a esquerda. */
    static String lr(String esq, String dir, int w) {
        int livre = w - dir.length() - 1;
        if (livre < 1) livre = 1;
        if (esq.length() > livre) esq = esq.substring(0, livre);
        int espacos = w - esq.length() - dir.length();
        if (espacos < 1) espacos = 1;
        return esq + repeat(' ', espacos) + dir;
    }

    /** Quebra o texto em linhas de no máximo w colunas. A 1ª linha usa o prefixo first, as demais next. */
    static List<String> wrap(String texto, int w, String first, String next) {
        List<String> out = new ArrayList<>();
        String[] palavras = (texto == null ? "" : texto).trim().split("\\s+");
        String prefixo = first;
        StringBuilder atual = new StringBuilder();
        for (String p : palavras) {
            if (p.isEmpty()) continue;
            while (true) {
                int limite = w - prefixo.length();
                if (limite < 1) limite = 1;
                int usado = atual.length() == 0 ? 0 : atual.length() + 1;
                if (usado + p.length() <= limite) {
                    if (atual.length() > 0) atual.append(' ');
                    atual.append(p);
                    break;
                }
                if (atual.length() > 0) {
                    out.add(prefixo + atual);
                    prefixo = next;
                    atual.setLength(0);
                    continue;
                }
                // palavra maior que a linha: corta
                out.add(prefixo + p.substring(0, limite));
                prefixo = next;
                p = p.substring(limite);
                if (p.isEmpty()) break;
            }
        }
        if (atual.length() > 0 || out.isEmpty()) out.add(prefixo + atual);
        return out;
    }

    /** Item à esquerda (quebrando se for longo) e valor na última linha, à direita. */
    static List<String> lrWrap(String esq, String dir, int w, String next) {
        List<String> linhas = wrap(esq, w, "", next);
        int ultima = linhas.size() - 1;
        String u = linhas.get(ultima);
        if (u.length() + 1 + dir.length() <= w) {
            linhas.set(ultima, lr(u, dir, w));
        } else {
            linhas.add(lr("", dir, w));
        }
        return linhas;
    }

    // ---------- acentos na impressora (opcional, CP858) ----------
    private static final String ACENTOS =
            "\u00e7\u00fc\u00e9\u00e2\u00e4\u00e0\u00e5\u00ea\u00eb\u00e8\u00ef\u00ee\u00ec\u00c4\u00c5\u00c9"
            + "\u00f4\u00f6\u00f2\u00fb\u00f9\u00d6\u00dc\u00e1\u00ed\u00f3\u00fa\u00f1\u00d1\u00c7\u00e3\u00f5"
            + "\u00c3\u00d5\u00c1\u00c2\u00c0\u00ca\u00cd\u00d3\u00d4\u00da";
    private static final int[] CODIGOS = {
        0x87, 0x81, 0x82, 0x83, 0x84, 0x85, 0x86, 0x88, 0x89, 0x8A, 0x8B, 0x8C, 0x8D, 0x8E, 0x8F, 0x90,
        0x93, 0x94, 0x95, 0x96, 0x97, 0x99, 0x9A, 0xA0, 0xA1, 0xA2, 0xA3, 0xA4, 0xA5, 0x80, 0xC6, 0xE4,
        0xC7, 0xE5, 0xB5, 0xB6, 0xB7, 0xD2, 0xD6, 0xE0, 0xE2, 0xE9
    };

    /** Converte para os bytes que a impressora entende. */
    static byte[] encode(String s, boolean acentos) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (!acentos) {
            for (char c : ascii(s).toCharArray()) out.write(c);
            return out.toByteArray();
        }
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            int idx = c < 128 ? -1 : ACENTOS.indexOf(c);
            if (idx >= 0) {
                out.write(CODIGOS[idx]);
            } else if (c < 128) {
                if (c >= 32) out.write(c);
            } else {
                for (char d : ascii(String.valueOf(c)).toCharArray()) out.write(d);
            }
        }
        return out.toByteArray();
    }
}
