package com.batataos.pedidos;

import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.List;

public class MainActivity extends BaseActivity {
    private static final long IDADE_MAXIMA_AUTO = 12L * 60 * 60 * 1000; // não imprime sozinho pedidos com mais de 12 h

    private Store store;
    private Prefs prefs;
    private Button btnAtualizar, btnPendentes;
    private TextView tvStatus, tvResumo, tvVazio;
    private TextView[] abas;
    private ListView lista;
    private OrderAdapter adapter;
    private int filtro = 0; // 0 todos, 1 não impressos, 2 impressos
    private boolean ocupado = false;
    private boolean abriuConfig = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.activity_main);
        store = Store.get(this);
        prefs = new Prefs(this);

        btnAtualizar = (Button) findViewById(R.id.btnAtualizar);
        btnPendentes = (Button) findViewById(R.id.btnPendentes);
        tvStatus = (TextView) findViewById(R.id.tvStatus);
        tvResumo = (TextView) findViewById(R.id.tvResumo);
        tvVazio = (TextView) findViewById(R.id.tvVazio);
        lista = (ListView) findViewById(R.id.lista);
        abas = new TextView[]{
                (TextView) findViewById(R.id.tabTodos),
                (TextView) findViewById(R.id.tabNaoImpressos),
                (TextView) findViewById(R.id.tabImpressos)};

        adapter = new OrderAdapter();
        lista.setAdapter(adapter);
        lista.setOnItemClickListener(new AdapterView.OnItemClickListener() {
            @Override public void onItemClick(AdapterView<?> pai, View v, int pos, long id) {
                mostrarPedido(adapter.itens.get(pos));
            }
        });

        for (int i = 0; i < abas.length; i++) {
            final int n = i;
            abas[i].setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    filtro = n;
                    atualizarTela();
                }
            });
        }
        btnAtualizar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { atualizar(); }
        });
        btnPendentes.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { imprimirPendentes(); }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (prefs.senha().isEmpty() && !abriuConfig) {
            abriuConfig = true;
            startActivity(new Intent(this, SettingsActivity.class));
        }
        atualizarTela();
    }

    // ---------- menu ----------
    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        menu.add(0, 1, 0, "Fechar o dia").setShowAsAction(MenuItem.SHOW_AS_ACTION_NEVER);
        menu.add(0, 2, 1, "Relat\u00f3rios anteriores").setShowAsAction(MenuItem.SHOW_AS_ACTION_NEVER);
        menu.add(0, 3, 2, "Configura\u00e7\u00f5es").setShowAsAction(MenuItem.SHOW_AS_ACTION_NEVER);
        return true;
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        switch (item.getItemId()) {
            case 1: startActivity(new Intent(this, ReportActivity.class)); return true;
            case 2: startActivity(new Intent(this, ReportsActivity.class)); return true;
            case 3: startActivity(new Intent(this, SettingsActivity.class)); return true;
            default: return super.onOptionsItemSelected(item);
        }
    }

    // ---------- tela ----------
    private void atualizarTela() {
        List<Order> todos = store.list();
        List<Order> visiveis = new ArrayList<>();
        int naoImpressos = 0;
        double soma = 0;
        for (Order p : todos) {
            soma += p.total;
            if (!p.impresso) naoImpressos++;
            if (filtro == 0 || (filtro == 1 && !p.impresso) || (filtro == 2 && p.impresso)) visiveis.add(p);
        }
        adapter.itens = visiveis;
        adapter.notifyDataSetChanged();

        tvResumo.setText(todos.size() + " pedido(s) \u00b7 " + naoImpressos + " n\u00e3o impresso(s) \u00b7 " + Fmt.money(soma));
        tvVazio.setVisibility(visiveis.isEmpty() ? View.VISIBLE : View.GONE);
        tvVazio.setText(todos.isEmpty() ? "Nenhum pedido. Toque em Atualizar." : "Nenhum pedido neste filtro.");
        btnPendentes.setText(naoImpressos > 0 ? "Imprimir pendentes (" + naoImpressos + ")" : "Imprimir pendentes");
        btnPendentes.setEnabled(!ocupado && naoImpressos > 0);
        btnAtualizar.setEnabled(!ocupado);

        for (int i = 0; i < abas.length; i++) {
            boolean sel = i == filtro;
            abas[i].setBackgroundColor(sel ? 0xFF4E342E : 0xFFEEEEEE);
            abas[i].setTextColor(sel ? Color.WHITE : 0xFF424242);
            abas[i].setTypeface(null, sel ? Typeface.BOLD : Typeface.NORMAL);
        }
    }

    private void status(String s) {
        tvStatus.setText(s);
    }

    // ---------- buscar pedidos ----------
    private void atualizar() {
        if (ocupado) return;
        if (prefs.senha().isEmpty()) {
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }
        ocupado = true;
        status("Buscando pedidos...");
        atualizarTela();
        final String url = prefs.url();
        final String senha = prefs.senha();
        final String desde = store.cursor();
        new Thread(new Runnable() {
            @Override public void run() {
                List<Order> recebidos = null;
                String erro = null;
                try {
                    recebidos = Api.buscar(url, senha, desde);
                } catch (Exception e) {
                    erro = e instanceof Api.ApiException
                            ? e.getMessage()
                            : "Sem conex\u00e3o com o site. Confira a internet.";
                }
                final List<Order> r = recebidos;
                final String er = erro;
                runOnUiThread(new Runnable() {
                    @Override public void run() { aoBuscar(r, er); }
                });
            }
        }).start();
    }

    private void aoBuscar(List<Order> recebidos, String erro) {
        ocupado = false;
        if (erro != null) {
            status(erro);
            atualizarTela();
            return;
        }
        List<Order> novos = store.addNew(recebidos);
        String hora = Fmt.br(new Date(), "HH:mm");
        status(novos.isEmpty() ? "Sem pedidos novos (" + hora + ")" : novos.size() + " pedido(s) novo(s) (" + hora + ")");
        atualizarTela();

        if (novos.isEmpty() || !prefs.autoImprimir()) return;
        List<Order> auto = new ArrayList<>();
        long agora = System.currentTimeMillis();
        for (Order p : novos) {
            Date d = p.data();
            if (d != null && agora - d.getTime() <= IDADE_MAXIMA_AUTO) auto.add(p);
        }
        if (auto.size() < novos.size()) {
            status(status0() + " \u00b7 pedidos com mais de 12 h ficaram para imprimir manualmente");
        }
        if (!auto.isEmpty()) imprimir(auto);
    }

    private String status0() {
        return tvStatus.getText().toString();
    }

    // ---------- imprimir ----------
    private void imprimirPendentes() {
        final List<Order> pend = new ArrayList<>();
        for (Order p : store.list()) if (!p.impresso) pend.add(p);
        if (pend.isEmpty()) return;
        if (pend.size() <= 3) {
            imprimir(pend);
            return;
        }
        new AlertDialog.Builder(this)
                .setMessage("Imprimir " + pend.size() + " pedidos?")
                .setPositiveButton("Imprimir", new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface d, int w) { imprimir(pend); }
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    /** Imprime na ordem do mais antigo para o mais novo e marca como impresso o que saiu. */
    private void imprimir(final List<Order> pedidos) {
        if (ocupado) {
            aviso("Aguarde o fim da opera\u00e7\u00e3o atual.");
            return;
        }
        if (prefs.impressoraMac().isEmpty()) {
            aviso("Escolha a impressora nas configura\u00e7\u00f5es.");
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }
        comBluetooth(new Runnable() {
            @Override public void run() { enviarParaImpressora(pedidos); }
        });
    }

    private void enviarParaImpressora(List<Order> pedidos) {
        final List<Order> ordenados = new ArrayList<>(pedidos);
        Collections.sort(ordenados, new Comparator<Order>() {
            @Override public int compare(Order a, Order b) { return a.num - b.num; }
        });
        final boolean acentos = prefs.acentos();
        List<byte[]> trabalhos = new ArrayList<>();
        for (Order p : ordenados) trabalhos.add(Receipt.build(p, prefs.loja(), prefs.tamanhoFonte()).toEscPos(acentos));

        ocupado = true;
        status("Imprimindo " + ordenados.size() + " pedido(s)...");
        atualizarTela();
        Printer.imprimir(this, prefs.impressoraMac(), trabalhos, new Printer.Callback() {
            @Override public void fim(int impressos, String erro) {
                ocupado = false;
                for (int i = 0; i < impressos && i < ordenados.size(); i++) store.marcarImpresso(ordenados.get(i).id);
                if (erro == null) {
                    status("Impresso(s): " + impressos);
                } else {
                    status("Falha ao imprimir. " + (impressos > 0 ? impressos + " saiu(ram). " : "") + erro);
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle("N\u00e3o foi poss\u00edvel imprimir")
                            .setMessage(erro + (impressos > 0 ? "\n\nSa\u00edram " + impressos + " pedido(s). Os outros continuam como n\u00e3o impressos." : ""))
                            .setPositiveButton("OK", null)
                            .show();
                }
                atualizarTela();
            }
        });
    }

    // ---------- detalhe ----------
    private void mostrarPedido(final Order p) {
        final Doc doc = Receipt.build(p, prefs.loja(), prefs.tamanhoFonte());
        TextView tv = new TextView(this);
        tv.setTypeface(Typeface.MONOSPACE);
        tv.setTextSize(13);
        tv.setTextColor(0xFF212121);
        tv.setPadding(dp(16), dp(12), dp(16), dp(12));
        tv.setText(doc.preview(prefs.acentos()));
        ScrollView sv = new ScrollView(this);
        sv.addView(tv);
        new AlertDialog.Builder(this)
                .setView(sv)
                .setPositiveButton(p.impresso ? "Reimprimir" : "Imprimir", new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface d, int w) {
                        List<Order> um = new ArrayList<>();
                        um.add(p);
                        imprimir(um);
                    }
                })
                .setNegativeButton("Fechar", null)
                .show();
    }

    // ---------- lista ----------
    private final class OrderAdapter extends BaseAdapter {
        List<Order> itens = new ArrayList<>();

        @Override public int getCount() { return itens.size(); }
        @Override public Object getItem(int i) { return itens.get(i); }
        @Override public long getItemId(int i) { return i; }

        @Override
        public View getView(int pos, View v, ViewGroup pai) {
            if (v == null) v = LayoutInflater.from(MainActivity.this).inflate(R.layout.item_order, pai, false);
            Order p = itens.get(pos);
            ((TextView) v.findViewById(R.id.tvTitulo)).setText("#" + p.num + "  " + (p.nome.isEmpty() ? "(sem nome)" : p.nome));
            ((TextView) v.findViewById(R.id.tvDetalhe)).setText(
                    Fmt.dataHora(p.criadoEm)
                            + " \u00b7 " + capitalizar(p.tipoRotulo()) + " \u00b7 " + Fmt.money(p.total));
            TextView selo = (TextView) v.findViewById(R.id.tvSelo);
            selo.setText(p.impresso ? "IMPRESSO" : "N\u00c3O IMPRESSO");
            GradientDrawable fundo = new GradientDrawable();
            fundo.setCornerRadius(dp(6));
            fundo.setColor(p.impresso ? 0xFF2E7D32 : 0xFFC62828);
            selo.setBackground(fundo);
            return v;
        }
    }

    private static String capitalizar(String s) {
        return s.isEmpty() ? s : s.charAt(0) + s.substring(1).toLowerCase();
    }
}
