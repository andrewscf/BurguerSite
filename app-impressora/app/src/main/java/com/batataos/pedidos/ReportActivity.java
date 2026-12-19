package com.batataos.pedidos;

import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Fechamento do dia: gera o relatório e só libera "apagar" depois de imprimi-lo ou compartilhá-lo. */
public class ReportActivity extends BaseActivity {
    private Store store;
    private Prefs prefs;
    private List<Order> snapshot = new ArrayList<>();
    private Doc doc = new Doc();
    private String titulo = "";
    private boolean salvo = false;
    private boolean ocupado = false;

    private TextView tvAviso, tvRelatorio;
    private Button btnImprimir, btnCompartilhar, btnApagar;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.activity_report);
        setTitle("Fechar o dia");
        store = Store.get(this);
        prefs = new Prefs(this);
        tvAviso = (TextView) findViewById(R.id.tvAviso);
        tvRelatorio = (TextView) findViewById(R.id.tvRelatorio);
        btnImprimir = (Button) findViewById(R.id.btnImprimir);
        btnCompartilhar = (Button) findViewById(R.id.btnCompartilhar);
        btnApagar = (Button) findViewById(R.id.btnApagar);

        btnImprimir.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { imprimir(); }
        });
        btnCompartilhar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { compartilhar(); }
        });
        btnApagar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { confirmarApagar(); }
        });
        montar();
    }

    private void montar() {
        snapshot = store.list();
        double total = 0;
        int naoImpressos = 0;
        for (Order p : snapshot) {
            total += p.total;
            if (!p.impresso) naoImpressos++;
        }
        Date agora = new Date();
        doc = Report.build(snapshot, prefs.loja(), agora);
        titulo = Fmt.dataHoraCompleta(agora) + " \u00b7 " + snapshot.size() + " pedido(s) \u00b7 " + Fmt.money(total);
        salvo = false;
        tvRelatorio.setText(doc.preview(prefs.acentos()));
        if (snapshot.isEmpty()) {
            tvAviso.setText("N\u00e3o h\u00e1 pedidos para fechar. Toque em Atualizar na tela principal.");
        } else {
            tvAviso.setText("Imprima ou compartilhe o relat\u00f3rio para liberar o bot\u00e3o de apagar."
                    + (naoImpressos > 0 ? "\nAten\u00e7\u00e3o: " + naoImpressos + " pedido(s) ainda n\u00e3o foram impressos." : ""));
        }
        atualizarBotoes();
    }

    private void atualizarBotoes() {
        boolean tem = !snapshot.isEmpty();
        btnImprimir.setEnabled(tem && !ocupado);
        btnCompartilhar.setEnabled(tem && !ocupado);
        btnApagar.setEnabled(tem && salvo && !ocupado);
    }

    /** Guarda o relatório no histórico (uma vez) e libera o botão de apagar. */
    private void registrar() {
        if (salvo) return;
        store.addRelatorio(titulo, doc);
        salvo = true;
        tvAviso.setText("Relat\u00f3rio guardado no hist\u00f3rico. Agora voc\u00ea pode apagar os pedidos.");
        atualizarBotoes();
    }

    private void imprimir() {
        if (prefs.impressoraMac().isEmpty()) {
            aviso("Escolha a impressora nas configura\u00e7\u00f5es.");
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }
        comBluetooth(new Runnable() {
            @Override public void run() {
                ocupado = true;
                atualizarBotoes();
                List<byte[]> um = new ArrayList<>();
                um.add(doc.toEscPos(prefs.acentos()));
                Printer.imprimir(ReportActivity.this, prefs.impressoraMac(), um, new Printer.Callback() {
                    @Override public void fim(int impressos, String erro) {
                        ocupado = false;
                        if (erro == null) {
                            registrar();
                        } else {
                            new AlertDialog.Builder(ReportActivity.this)
                                    .setTitle("N\u00e3o foi poss\u00edvel imprimir")
                                    .setMessage(erro)
                                    .setPositiveButton("OK", null)
                                    .show();
                        }
                        atualizarBotoes();
                    }
                });
            }
        });
    }

    private void compartilhar() {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_SUBJECT, "Fechamento do dia");
        i.putExtra(Intent.EXTRA_TEXT, doc.preview(true));
        startActivity(Intent.createChooser(i, "Enviar relat\u00f3rio"));
        registrar();
    }

    private void confirmarApagar() {
        int naoImpressos = 0;
        for (Order p : snapshot) if (!p.impresso) naoImpressos++;
        String msg = "Apagar " + snapshot.size() + " pedido(s) do aparelho e do site? Isso n\u00e3o pode ser desfeito.";
        if (naoImpressos > 0) msg += "\n\n" + naoImpressos + " deles N\u00c3O foram impressos.";
        new AlertDialog.Builder(this)
                .setTitle("Apagar pedidos do dia")
                .setMessage(msg)
                .setPositiveButton("Apagar", new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface d, int w) { apagar(); }
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    /**
     * 1) confere no site se chegou algum pedido que não está no relatório (se chegou, refaz o relatório);
     * 2) apaga no site os pedidos até o último do relatório;
     * 3) só então limpa o aparelho.
     */
    private void apagar() {
        ocupado = true;
        tvAviso.setText("Apagando...");
        atualizarBotoes();
        final List<Order> fotografia = new ArrayList<>(snapshot);
        final String url = prefs.url();
        final String senha = prefs.senha();
        new Thread(new Runnable() {
            @Override public void run() {
                String erro = null;
                boolean chegouNovo = false;
                try {
                    Set<String> ids = new HashSet<>();
                    long min = Long.MAX_VALUE, max = 0;
                    for (Order p : fotografia) {
                        ids.add(p.id);
                        Date d = p.data();
                        if (d == null) continue;
                        if (d.getTime() < min) min = d.getTime();
                        if (d.getTime() > max) max = d.getTime();
                    }
                    if (max == 0) throw new Api.ApiException("Pedidos sem data. N\u00e3o d\u00e1 para apagar com seguran\u00e7a.");

                    List<Order> noServidor = Api.buscar(url, senha, Fmt.iso(new Date(min - 1000)));
                    List<Order> extras = new ArrayList<>();
                    for (Order p : noServidor) if (!ids.contains(p.id)) extras.add(p);
                    if (!extras.isEmpty()) {
                        store.addNew(extras);
                        chegouNovo = true;
                    } else {
                        Api.apagar(url, senha, Fmt.iso(new Date(max)));
                        store.limparPedidos();
                    }
                } catch (Exception e) {
                    erro = e instanceof Api.ApiException ? e.getMessage() : "Sem conex\u00e3o com o site. Nada foi apagado.";
                }
                final String er = erro;
                final boolean novo = chegouNovo;
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        ocupado = false;
                        if (er != null) {
                            tvAviso.setText(er);
                            atualizarBotoes();
                        } else if (novo) {
                            montar();
                            aviso("Chegaram pedidos novos. O relat\u00f3rio foi refeito; confira e imprima de novo.");
                        } else {
                            aviso("Pedidos apagados.");
                            finish();
                        }
                    }
                });
            }
        }).start();
    }
}
