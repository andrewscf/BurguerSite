package com.batataos.pedidos;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** Conversa com o site (Vercel). Só faz chamadas quando o usuário pede. */
final class Api {
    private Api() {}

    static final class ApiException extends IOException {
        ApiException(String msg) { super(msg); }
    }

    private static String base(String url) throws ApiException {
        String u = url == null ? "" : url.trim();
        if (u.isEmpty()) throw new ApiException("Informe o endere\u00e7o do site nas configura\u00e7\u00f5es.");
        if (!u.startsWith("http://") && !u.startsWith("https://")) u = "https://" + u;
        while (u.endsWith("/")) u = u.substring(0, u.length() - 1);
        return u;
    }

    private static String chamar(String metodo, String url, String senha, String query) throws IOException {
        if (senha == null || senha.isEmpty()) throw new ApiException("Informe a senha nas configura\u00e7\u00f5es.");
        HttpURLConnection c = (HttpURLConnection) new URL(base(url) + "/api/user" + query).openConnection();
        try {
            c.setRequestMethod(metodo);
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setRequestProperty("x-admin-key", senha);
            c.setRequestProperty("Accept", "application/json");
            int codigo = c.getResponseCode();
            InputStream in = codigo >= 400 ? c.getErrorStream() : c.getInputStream();
            String corpo = in == null ? "" : lerTudo(in);
            if (codigo == 401) throw new ApiException("Senha incorreta.");
            if (codigo == 503) throw new ApiException("O site ainda n\u00e3o tem ADMIN_PASSWORD configurada na Vercel.");
            if (codigo == 404) throw new ApiException("Endere\u00e7o do site incorreto (404).");
            if (codigo >= 400) throw new ApiException("O site respondeu com erro " + codigo + ".");
            return corpo;
        } finally {
            c.disconnect();
        }
    }

    private static String lerTudo(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } finally {
            in.close();
        }
    }

    /** Busca os pedidos criados depois da data "desde" (formato ISO). */
    static List<Order> buscar(String url, String senha, String desde) throws IOException {
        String corpo = chamar("GET", url, senha, "?desde=" + URLEncoder.encode(desde, "UTF-8"));
        List<Order> lista = new ArrayList<>();
        try {
            JSONArray arr = new JSONObject(corpo).optJSONArray("pedido");
            if (arr == null) return lista;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) {
                    String txt = arr.optString(i, "");
                    if (txt.startsWith("{")) o = new JSONObject(txt);
                }
                if (o != null) lista.add(new Order(o));
            }
        } catch (JSONException e) {
            throw new ApiException("Resposta inesperada do site. Confira o endere\u00e7o.");
        }
        return lista;
    }

    /** Apaga no servidor os pedidos criados até a data "ate". Devolve quantos foram removidos. */
    static int apagar(String url, String senha, String ate) throws IOException {
        String corpo = chamar("DELETE", url, senha, "?ate=" + URLEncoder.encode(ate, "UTF-8"));
        try {
            return new JSONObject(corpo).optInt("removidos", 0);
        } catch (JSONException e) {
            throw new ApiException("Resposta inesperada do site ao apagar.");
        }
    }
}
