package com.batataos.pedidos;

import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;

/** Histórico dos relatórios de fechamento já emitidos. */
public class ReportsActivity extends BaseActivity {
    private Prefs prefs;
    private List<Store.Saved> itens = new ArrayList<>();

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setTitle("Relat\u00f3rios anteriores");
        prefs = new Prefs(this);
        itens = Store.get(this).relatorios();

        if (itens.isEmpty()) {
            TextView vazio = new TextView(this);
            vazio.setText("Nenhum relat\u00f3rio ainda. Eles aparecem aqui depois de imprimir ou compartilhar o fechamento do dia.");
            vazio.setPadding(dp(24), dp(24), dp(24), dp(24));
            vazio.setTextSize(16);
            setContentView(vazio);
            return;
        }

        List<String> titulos = new ArrayList<>();
        for (Store.Saved s : itens) titulos.add(s.titulo);
        ListView lv = new ListView(this);
        lv.setAdapter(new ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, titulos));
        lv.setOnItemClickListener(new AdapterView.OnItemClickListener() {
            @Override public void onItemClick(AdapterView<?> pai, View v, int pos, long id) {
                abrir(itens.get(pos));
            }
        });
        setContentView(lv);
    }

    private void abrir(final Store.Saved s) {
        TextView tv = new TextView(this);
        tv.setTypeface(Typeface.MONOSPACE);
        tv.setTextSize(13);
        tv.setPadding(dp(16), dp(12), dp(16), dp(12));
        tv.setText(s.doc.preview(prefs.acentos()));
        ScrollView sv = new ScrollView(this);
        sv.addView(tv);
        new AlertDialog.Builder(this)
                .setTitle(s.titulo)
                .setView(sv)
                .setPositiveButton("Imprimir", new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface d, int w) { imprimir(s); }
                })
                .setNeutralButton("Compartilhar", new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface d, int w) {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("text/plain");
                        i.putExtra(Intent.EXTRA_TEXT, s.doc.preview(true));
                        startActivity(Intent.createChooser(i, "Enviar relat\u00f3rio"));
                    }
                })
                .setNegativeButton("Fechar", null)
                .show();
    }

    private void imprimir(final Store.Saved s) {
        if (prefs.impressoraMac().isEmpty()) {
            aviso("Escolha a impressora nas configura\u00e7\u00f5es.");
            return;
        }
        comBluetooth(new Runnable() {
            @Override public void run() {
                List<byte[]> um = new ArrayList<>();
                um.add(s.doc.toEscPos(prefs.acentos()));
                Printer.imprimir(ReportsActivity.this, prefs.impressoraMac(), um, new Printer.Callback() {
                    @Override public void fim(int impressos, String erro) {
                        if (erro != null) aviso(erro);
                    }
                });
            }
        });
    }
}
