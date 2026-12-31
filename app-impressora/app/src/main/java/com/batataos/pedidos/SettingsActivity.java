package com.batataos.pedidos;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.bluetooth.BluetoothDevice;
import android.content.DialogInterface;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.RadioGroup;
import android.widget.EditText;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

public class SettingsActivity extends BaseActivity {
    private Prefs prefs;
    private EditText etUrl, etSenha, etLoja;
    private CheckBox cbAuto, cbAcentos;
    private RadioGroup rgFonte;
    private TextView tvImpressora;
    private Button btnTestarSite;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.activity_settings);
        prefs = new Prefs(this);

        etUrl = (EditText) findViewById(R.id.etUrl);
        etSenha = (EditText) findViewById(R.id.etSenha);
        etLoja = (EditText) findViewById(R.id.etLoja);
        cbAuto = (CheckBox) findViewById(R.id.cbAuto);
        cbAcentos = (CheckBox) findViewById(R.id.cbAcentos);
        rgFonte = (RadioGroup) findViewById(R.id.rgFonte);
        tvImpressora = (TextView) findViewById(R.id.tvImpressora);
        btnTestarSite = (Button) findViewById(R.id.btnTestarSite);

        etUrl.setText(prefs.url());
        etSenha.setText(prefs.senha());
        etLoja.setText(prefs.loja());
        cbAuto.setChecked(prefs.autoImprimir());
        cbAcentos.setChecked(prefs.acentos());
        rgFonte.check(prefs.tamanhoFonte() == Receipt.NORMAL ? R.id.rbFonteNormal
                : prefs.tamanhoFonte() == Receipt.EXTRA ? R.id.rbFonteExtra : R.id.rbFonteGrande);
        mostrarImpressora();

        btnTestarSite.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { testarSite(); }
        });
        findViewById(R.id.btnEscolher).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                comBluetooth(new Runnable() {
                    @Override public void run() { escolherImpressora(); }
                });
            }
        });
        findViewById(R.id.btnBluetooth).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)); }
        });
        findViewById(R.id.btnTestarImpressao).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                salvar();
                comBluetooth(new Runnable() {
                    @Override public void run() { imprimirTeste(); }
                });
            }
        });
        findViewById(R.id.btnSalvar).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { finish(); }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        salvar();
    }

    private void salvar() {
        String loja = etLoja.getText().toString().trim();
        prefs.salvar(etUrl.getText().toString().trim(), etSenha.getText().toString(),
                loja.isEmpty() ? "Batat\u00e3o's" : loja, cbAcentos.isChecked(), cbAuto.isChecked());
        prefs.salvarTamanhoFonte(tamanhoEscolhido());
    }

    private int tamanhoEscolhido() {
        int id = rgFonte.getCheckedRadioButtonId();
        return id == R.id.rbFonteNormal ? Receipt.NORMAL : id == R.id.rbFonteExtra ? Receipt.EXTRA : Receipt.GRANDE;
    }

    private void mostrarImpressora() {
        String mac = prefs.impressoraMac();
        tvImpressora.setText(mac.isEmpty()
                ? "Nenhuma impressora escolhida."
                : prefs.impressoraNome() + "\n" + mac);
    }

    @SuppressLint("MissingPermission")
    private void escolherImpressora() {
        if (!Printer.bluetoothLigado(this)) {
            aviso("Ligue o Bluetooth do aparelho.");
            return;
        }
        final List<BluetoothDevice> aparelhos = Printer.pareados(this);
        if (aparelhos.isEmpty()) {
            new AlertDialog.Builder(this)
                    .setMessage("Nenhum aparelho pareado. Ligue a impressora, toque em \"Abrir Bluetooth do Android\" e pareie com ela (senha costuma ser 0000 ou 1234).")
                    .setPositiveButton("OK", null)
                    .show();
            return;
        }
        final List<String> nomes = new ArrayList<>();
        for (BluetoothDevice d : aparelhos) {
            String n = d.getName();
            nomes.add((n == null ? "(sem nome)" : n) + "\n" + d.getAddress());
        }
        new AlertDialog.Builder(this)
                .setTitle("Escolha a impressora")
                .setItems(nomes.toArray(new String[0]), new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface dlg, int i) {
                        BluetoothDevice d = aparelhos.get(i);
                        String n = d.getName();
                        prefs.salvarImpressora(d.getAddress(), n == null ? d.getAddress() : n);
                        mostrarImpressora();
                    }
                })
                .show();
    }

    private void testarSite() {
        salvar();
        btnTestarSite.setEnabled(false);
        aviso("Testando...");
        final String url = prefs.url();
        final String senha = prefs.senha();
        new Thread(new Runnable() {
            @Override public void run() {
                String resultado;
                try {
                    // pede só pedidos de um futuro distante: confirma site e senha sem baixar nada
                    Api.buscar(url, senha, Fmt.iso(new Date(System.currentTimeMillis() + 24L * 3600 * 1000)));
                    resultado = "Conectou! Site e senha est\u00e3o corretos.";
                } catch (Exception e) {
                    resultado = e instanceof Api.ApiException ? e.getMessage() : "Sem conex\u00e3o com o site.";
                }
                final String r = resultado;
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        btnTestarSite.setEnabled(true);
                        new AlertDialog.Builder(SettingsActivity.this).setMessage(r).setPositiveButton("OK", null).show();
                    }
                });
            }
        }).start();
    }

    private void imprimirTeste() {
        if (prefs.impressoraMac().isEmpty()) {
            aviso("Escolha a impressora primeiro.");
            return;
        }
        Doc d = new Doc();
        d.add(prefs.loja(), Doc.CENTRO, true, prefs.loja().length() <= Doc.W_DOBRO, false);
        d.center("TESTE DE IMPRESS\u00c3O");
        d.text("12345678901234567890123456789012");
        d.text("--------------------------------");
        d.text(Fmt.lr("Esquerda", "R$ 12,50", Doc.W));
        d.bold("Negrito: A\u00e7a\u00ed, p\u00e3o, cora\u00e7\u00e3o");
        d.text("Normal:  A\u00e7a\u00ed, p\u00e3o, cora\u00e7\u00e3o");
        d.text("--------------------------------");
        d.center("Se a primeira linha de n\u00fameros");
        d.center("ocupa a largura toda: OK.");
        d.text("--------------------------------");
        d.center("Amostra da comanda:");
        int tam = prefs.tamanhoFonte();
        boolean dw = tam >= Receipt.EXTRA, dh = tam >= Receipt.GRANDE;
        int w = dw ? Doc.W_DOBRO : Doc.W;
        for (String s : Fmt.lrWrap("2x Xis Salada", "R$ 55,00", w, "   ")) d.add(s, Doc.ESQ, false, dw, dh);
        d.add("   + Bacon extra", Doc.ESQ, false, dw, dh);
        d.add("   - SEM cebola", Doc.ESQ, true, dw, dh);
        final byte[] bytes = d.toEscPos(prefs.acentos());
        List<byte[]> um = new ArrayList<>();
        um.add(bytes);
        aviso("Enviando teste...");
        Printer.imprimir(this, prefs.impressoraMac(), um, new Printer.Callback() {
            @Override public void fim(int impressos, String erro) {
                if (erro != null) {
                    new AlertDialog.Builder(SettingsActivity.this)
                            .setTitle("N\u00e3o foi poss\u00edvel imprimir")
                            .setMessage(erro)
                            .setPositiveButton("OK", null)
                            .show();
                }
            }
        });
    }
}
