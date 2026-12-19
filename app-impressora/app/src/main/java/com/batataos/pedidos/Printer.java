package com.batataos.pedidos;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Envia bytes ESC/POS para a impressora térmica por Bluetooth clássico (SPP). */
final class Printer {
    private Printer() {}

    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private static final ExecutorService FILA = Executors.newSingleThreadExecutor();
    private static final Handler UI = new Handler(Looper.getMainLooper());

    interface Callback {
        /** impressos = quantos trabalhos saíram inteiros; erro = null se deu tudo certo. */
        void fim(int impressos, String erro);
    }

    static boolean temPermissao(Context c) {
        return Build.VERSION.SDK_INT < 31
                || c.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
    }

    private static BluetoothAdapter adaptador(Context c) {
        BluetoothManager m = (BluetoothManager) c.getSystemService(Context.BLUETOOTH_SERVICE);
        return m == null ? null : m.getAdapter();
    }

    /** Impressoras já pareadas no Android. */
    @SuppressLint("MissingPermission")
    static List<BluetoothDevice> pareados(Context c) {
        List<BluetoothDevice> lista = new ArrayList<>();
        if (!temPermissao(c)) return lista;
        BluetoothAdapter a = adaptador(c);
        if (a == null || !a.isEnabled()) return lista;
        try {
            lista.addAll(a.getBondedDevices());
        } catch (SecurityException e) {
            // sem permissão
        }
        return lista;
    }

    static boolean bluetoothLigado(Context c) {
        BluetoothAdapter a = adaptador(c);
        return a != null && a.isEnabled();
    }

    /** Imprime cada item da lista como um trabalho, na ordem, numa única conexão. */
    static void imprimir(Context ctx, final String mac, final List<byte[]> trabalhos, final Callback cb) {
        final Context app = ctx.getApplicationContext();
        FILA.execute(new Runnable() {
            @Override public void run() {
                final int[] ok = {0};
                String erro = null;
                try {
                    enviar(app, mac, trabalhos, ok);
                } catch (Exception e) {
                    erro = mensagem(e);
                }
                final String erroFinal = erro;
                UI.post(new Runnable() {
                    @Override public void run() { cb.fim(ok[0], erroFinal); }
                });
            }
        });
    }

    private static String mensagem(Exception e) {
        if (e instanceof SecurityException) {
            return "O Android recusou o acesso ao Bluetooth. Em Configura\u00e7\u00f5es do Android > Apps > Pedidos Batat\u00e3o > Permiss\u00f5es, permita \"Dispositivos pr\u00f3ximos\". Detalhe: " + e.getMessage();
        }
        String m = e.getMessage();
        return m == null || m.isEmpty() ? "Falha ao imprimir." : m;
    }

    @SuppressLint("MissingPermission")
    private static void enviar(Context c, String mac, List<byte[]> trabalhos, int[] ok) throws Exception {
        if (mac == null || mac.isEmpty()) throw new IOException("Escolha a impressora nas configura\u00e7\u00f5es.");
        if (!temPermissao(c)) throw new SecurityException("sem permissao");
        BluetoothAdapter a = adaptador(c);
        if (a == null) throw new IOException("Este aparelho n\u00e3o tem Bluetooth.");
        if (!a.isEnabled()) throw new IOException("O Bluetooth est\u00e1 desligado.");
        BluetoothDevice dev;
        try {
            dev = a.getRemoteDevice(mac);
        } catch (IllegalArgumentException e) {
            throw new IOException("Impressora inv\u00e1lida. Escolha de novo nas configura\u00e7\u00f5es.");
        }
        try {
            // cancelDiscovery exige a permissão BLUETOOTH_SCAN no Android 12+; não é essencial, então ignora a falha
            a.cancelDiscovery();
        } catch (SecurityException ignorado) {
            // segue sem cancelar
        }

        BluetoothSocket socket = conectar(dev);
        try {
            OutputStream out = socket.getOutputStream();
            for (byte[] bytes : trabalhos) {
                escrever(out, bytes);
                ok[0]++;
            }
            dormir(700); // deixa a impressora terminar antes de fechar a conexão
        } finally {
            try {
                socket.close();
            } catch (IOException ignorado) {
                // nada a fazer
            }
        }
    }

    @SuppressLint("MissingPermission")
    private static BluetoothSocket conectar(BluetoothDevice dev) throws IOException {
        IOException primeiro;
        BluetoothSocket s = null;
        try {
            s = dev.createRfcommSocketToServiceRecord(SPP);
            s.connect();
            return s;
        } catch (IOException e) {
            primeiro = e;
            fechar(s);
        }
        try {
            // alternativa usada por impressoras que não anunciam o serviço SPP
            s = (BluetoothSocket) dev.getClass().getMethod("createRfcommSocket", int.class).invoke(dev, 1);
            s.connect();
            return s;
        } catch (Exception e) {
            fechar(s);
        }
        throw new IOException("N\u00e3o consegui conectar na impressora. Ligue-a, deixe-a perto e confira se est\u00e1 pareada no Bluetooth do Android."
                + (primeiro.getMessage() == null ? "" : " (" + primeiro.getMessage() + ")"));
    }

    private static void fechar(BluetoothSocket s) {
        if (s == null) return;
        try {
            s.close();
        } catch (IOException ignorado) {
            // nada a fazer
        }
    }

    /** Envia em blocos pequenos, para a memória da impressora não estourar, e espera o papel sair. */
    private static void escrever(OutputStream out, byte[] bytes) throws IOException {
        final int bloco = 480;
        int quebras = 0;
        for (int i = 0; i < bytes.length; i += bloco) {
            int n = Math.min(bloco, bytes.length - i);
            out.write(bytes, i, n);
            out.flush();
            dormir(40);
        }
        for (byte b : bytes) if (b == 0x0A) quebras++;
        dormir(300 + 60L * quebras);
    }

    private static void dormir(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}