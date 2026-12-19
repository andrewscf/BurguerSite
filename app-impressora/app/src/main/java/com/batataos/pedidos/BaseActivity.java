package com.batataos.pedidos;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.widget.Toast;

/** Pede a permissão de Bluetooth (Android 12+) antes de usar a impressora. */
abstract class BaseActivity extends Activity {
    private static final int PEDIDO_BT = 41;
    private Runnable aposPermissao;

    void comBluetooth(Runnable acao) {
        if (Printer.temPermissao(this)) {
            acao.run();
            return;
        }
        aposPermissao = acao;
        if (Build.VERSION.SDK_INT >= 31) {
            requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT}, PEDIDO_BT);
        }
    }

    @Override
    public void onRequestPermissionsResult(int codigo, String[] permissoes, int[] resultados) {
        super.onRequestPermissionsResult(codigo, permissoes, resultados);
        if (codigo != PEDIDO_BT) return;
        Runnable r = aposPermissao;
        aposPermissao = null;
        if (resultados.length > 0 && resultados[0] == PackageManager.PERMISSION_GRANTED) {
            if (r != null) r.run();
        } else {
            Toast.makeText(this, "Sem a permiss\u00e3o de Bluetooth n\u00e3o d\u00e1 para imprimir.", Toast.LENGTH_LONG).show();
        }
    }

    void aviso(String texto) {
        Toast.makeText(this, texto, Toast.LENGTH_LONG).show();
    }

    int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
