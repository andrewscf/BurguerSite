package com.batataos.pedidos;

import android.content.Context;
import android.content.SharedPreferences;

/** Configurações do app (guardadas só neste aparelho). */
final class Prefs {
    static final String URL_PADRAO = "https://burguer-site.vercel.app";

    private final SharedPreferences sp;

    Prefs(Context c) {
        sp = c.getApplicationContext().getSharedPreferences("cfg", Context.MODE_PRIVATE);
    }

    String url() { return sp.getString("url", URL_PADRAO); }
    String senha() { return sp.getString("senha", ""); }
    String loja() { return sp.getString("loja", "Batat\u00e3o's"); }
    String impressoraMac() { return sp.getString("mac", ""); }
    String impressoraNome() { return sp.getString("macNome", ""); }
    boolean acentos() { return sp.getBoolean("acentos", false); }
    boolean autoImprimir() { return sp.getBoolean("auto", true); }

    void salvar(String url, String senha, String loja, boolean acentos, boolean auto) {
        sp.edit()
                .putString("url", url)
                .putString("senha", senha)
                .putString("loja", loja)
                .putBoolean("acentos", acentos)
                .putBoolean("auto", auto)
                .apply();
    }

    void salvarImpressora(String mac, String nome) {
        sp.edit().putString("mac", mac).putString("macNome", nome).apply();
    }
}
