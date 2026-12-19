package com.batataos.pedidos;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Guarda os pedidos e os relatórios no aparelho (arquivos JSON). */
final class Store {
    private static final int MAX_RELATORIOS = 120;
    private static Store instancia;

    static final class Saved {
        long ts;
        String titulo = "";
        Doc doc = new Doc();
    }

    static synchronized Store get(Context c) {
        if (instancia == null) instancia = new Store(c.getApplicationContext().getFilesDir());
        return instancia;
    }

    private final File fPedidos;
    private final File fRelatorios;
    private int seq = 0;
    private final List<Order> pedidos = new ArrayList<>();
    private final List<Saved> relatorios = new ArrayList<>();

    private Store(File dir) {
        fPedidos = new File(dir, "pedidos.json");
        fRelatorios = new File(dir, "relatorios.json");
        carregar();
    }

    // ---------- leitura ----------
    /** Cópia da lista, do mais novo para o mais antigo. */
    synchronized List<Order> list() {
        List<Order> copia = new ArrayList<>(pedidos);
        Collections.reverse(copia);
        return copia;
    }

    synchronized int count() { return pedidos.size(); }

    /** Data de corte para pedir só os pedidos novos ao servidor (com folga de 2 minutos). */
    synchronized String cursor() {
        long max = 0;
        for (Order p : pedidos) {
            Date d = p.data();
            if (d != null && d.getTime() > max) max = d.getTime();
        }
        if (max == 0) return "1970-01-01T00:00:00.000Z";
        return Fmt.iso(new Date(max - 2 * 60 * 1000L));
    }

    // ---------- pedidos ----------
    /** Guarda os pedidos que ainda não existem aqui e devolve só esses (do mais antigo ao mais novo). */
    synchronized List<Order> addNew(List<Order> recebidos) {
        Set<String> conhecidos = new HashSet<>();
        for (Order p : pedidos) conhecidos.add(p.id);
        List<Order> novos = new ArrayList<>();
        for (Order p : recebidos) {
            if (p.id.isEmpty() || conhecidos.contains(p.id)) continue;
            conhecidos.add(p.id);
            novos.add(p);
        }
        Collections.sort(novos, new Comparator<Order>() {
            @Override public int compare(Order a, Order b) { return a.criadoEm.compareTo(b.criadoEm); }
        });
        for (Order p : novos) {
            p.num = ++seq;
            pedidos.add(p);
        }
        if (!novos.isEmpty()) salvarPedidos();
        return novos;
    }

    synchronized void marcarImpresso(String id) {
        for (Order p : pedidos) {
            if (p.id.equals(id)) {
                p.impresso = true;
                salvarPedidos();
                return;
            }
        }
    }

    /** Apaga todos os pedidos daqui e recomeça a numeração. */
    synchronized void limparPedidos() {
        pedidos.clear();
        seq = 0;
        salvarPedidos();
    }

    // ---------- relatórios ----------
    synchronized void addRelatorio(String titulo, Doc doc) {
        Saved s = new Saved();
        s.ts = System.currentTimeMillis();
        s.titulo = titulo;
        s.doc = doc;
        relatorios.add(s);
        while (relatorios.size() > MAX_RELATORIOS) relatorios.remove(0);
        salvarRelatorios();
    }

    synchronized List<Saved> relatorios() {
        List<Saved> copia = new ArrayList<>(relatorios);
        Collections.reverse(copia);
        return copia;
    }

    // ---------- arquivos ----------
    private void carregar() {
        try {
            String txt = ler(fPedidos);
            if (txt != null) {
                JSONObject o = new JSONObject(txt);
                seq = o.optInt("seq", 0);
                JSONArray arr = o.optJSONArray("pedidos");
                if (arr != null) {
                    for (int i = 0; i < arr.length(); i++) {
                        JSONObject item = arr.optJSONObject(i);
                        Order p = item == null ? null : Order.fromLocal(item);
                        if (p != null) pedidos.add(p);
                    }
                }
            }
        } catch (JSONException | IOException e) {
            // arquivo ilegível: começa vazio
        }
        try {
            String txt = ler(fRelatorios);
            if (txt != null) {
                JSONArray arr = new JSONArray(txt);
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject o = arr.optJSONObject(i);
                    if (o == null) continue;
                    Saved s = new Saved();
                    s.ts = o.optLong("ts", 0);
                    s.titulo = o.optString("titulo", "");
                    s.doc = Doc.fromJson(o.optJSONArray("doc"));
                    relatorios.add(s);
                }
            }
        } catch (JSONException | IOException e) {
            // começa vazio
        }
    }

    private void salvarPedidos() {
        try {
            JSONArray arr = new JSONArray();
            for (Order p : pedidos) arr.put(p.toLocal());
            JSONObject o = new JSONObject();
            o.put("seq", seq);
            o.put("pedidos", arr);
            gravar(fPedidos, o.toString());
        } catch (JSONException | IOException e) {
            // sem espaço ou erro de disco: os dados continuam na memória
        }
    }

    private void salvarRelatorios() {
        try {
            JSONArray arr = new JSONArray();
            for (Saved s : relatorios) {
                JSONObject o = new JSONObject();
                o.put("ts", s.ts);
                o.put("titulo", s.titulo);
                o.put("doc", s.doc.toJson());
                arr.put(o);
            }
            gravar(fRelatorios, arr.toString());
        } catch (JSONException | IOException e) {
            // idem
        }
    }

    private static String ler(File f) throws IOException {
        if (!f.exists()) return null;
        java.io.FileInputStream in = new java.io.FileInputStream(f);
        try {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } finally {
            in.close();
        }
    }

    /** Grava em arquivo temporário e troca no final, para nunca ficar um arquivo pela metade. */
    private static void gravar(File destino, String texto) throws IOException {
        File tmp = new File(destino.getPath() + ".tmp");
        FileOutputStream out = new FileOutputStream(tmp);
        try {
            out.write(texto.getBytes(StandardCharsets.UTF_8));
            out.getFD().sync();
        } finally {
            out.close();
        }
        if (!tmp.renameTo(destino)) {
            if (destino.exists() && !destino.delete()) throw new IOException("nao foi possivel gravar");
            if (!tmp.renameTo(destino)) throw new IOException("nao foi possivel gravar");
        }
    }
}
