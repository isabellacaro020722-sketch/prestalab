package co.prestalab.comun;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

public class ClientePrestaLab {
    private final String base;
    private String token;
    private Usuario usuario;

    public ClientePrestaLab(String servidor) {
        String url = servidor.trim();
        if (!url.startsWith("http")) url = "http://" + url;
        this.base = url.replaceAll("/+$", "") + "/api";
    }

    public Usuario entrar(String codigo, String clave) throws ErrorApi {
        Map<String, Object> cuerpo = new HashMap<>();
        cuerpo.put("codigo", codigo);
        cuerpo.put("clave", clave);
        Map<String, Object> r = objeto(pedir("POST", "/sesion", cuerpo));
        token = (String) r.get("token");
        usuario = new Usuario(objeto(r.get("usuario")));
        return usuario;
    }

    public Usuario usuario() {
        return usuario;
    }

    public List<Equipo> equipos(String texto) throws ErrorApi {
        return lista(pedir("GET", "/equipos?texto=" + codificar(texto), null), Equipo::new);
    }

    public List<Prestamo> prestamos(String estado, String texto) throws ErrorApi {
        String ruta = "/prestamos?estado=" + codificar(estado) + "&texto=" + codificar(texto);
        return lista(pedir("GET", ruta, null), Prestamo::new);
    }

    public Prestamo solicitar(long equipoId, Instant desde, Instant hasta) throws ErrorApi {
        Map<String, Object> cuerpo = new HashMap<>();
        cuerpo.put("equipoId", equipoId);
        cuerpo.put("desde", desde);
        cuerpo.put("hasta", hasta);
        return new Prestamo(objeto(pedir("POST", "/prestamos", cuerpo)));
    }

    public Prestamo entregar(long id) throws ErrorApi {
        return new Prestamo(objeto(pedir("POST", "/prestamos/" + id + "/entrega", null)));
    }

    public Prestamo devolver(long id, String observacion, boolean conDano) throws ErrorApi {
        Map<String, Object> cuerpo = new HashMap<>();
        cuerpo.put("observacion", observacion);
        cuerpo.put("conDano", conDano);
        return new Prestamo(objeto(pedir("POST", "/prestamos/" + id + "/devolucion", cuerpo)));
    }

    public Prestamo cancelar(long id) throws ErrorApi {
        return new Prestamo(objeto(pedir("POST", "/prestamos/" + id + "/cancelacion", null)));
    }

    public void cambiarEstadoEquipo(long id, String estado) throws ErrorApi {
        Map<String, Object> cuerpo = new HashMap<>();
        cuerpo.put("estado", estado);
        pedir("PUT", "/equipos/" + id + "/estado", cuerpo);
    }

    private Object pedir(String metodo, String ruta, Map<String, ?> cuerpo) throws ErrorApi {
        try {
            HttpURLConnection con = (HttpURLConnection) new URL(base + ruta).openConnection();
            con.setRequestMethod(metodo);
            con.setConnectTimeout(5000);
            con.setReadTimeout(10000);
            con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            if (token != null) con.setRequestProperty("Authorization", "Bearer " + token);
            if (!"GET".equals(metodo)) {
                con.setDoOutput(true);
                try (OutputStream salida = con.getOutputStream()) {
                    salida.write((cuerpo == null ? "{}" : Json.escribir(cuerpo)).getBytes(StandardCharsets.UTF_8));
                }
            }
            int codigo = con.getResponseCode();
            Object datos = Json.leer(texto(codigo < 400 ? con.getInputStream() : con.getErrorStream()));
            if (codigo >= 400) throw new ErrorApi(codigo, String.valueOf(objeto(datos).get("error")));
            return datos;
        } catch (IOException e) {
            throw new ErrorApi(0, "No hay conexión con el servidor");
        } catch (IllegalArgumentException | ClassCastException e) {
            throw new ErrorApi(0, "La dirección no corresponde a un servidor PrestaLab");
        }
    }

    private static String texto(InputStream entrada) throws IOException {
        if (entrada == null) return "";
        try (InputStream in = entrada) {
            ByteArrayOutputStream salida = new ByteArrayOutputStream();
            byte[] bloque = new byte[4096];
            for (int n; (n = in.read(bloque)) > 0; ) salida.write(bloque, 0, n);
            return new String(salida.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static String codificar(String s) {
        try {
            return s == null ? "" : URLEncoder.encode(s, "UTF-8");
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> objeto(Object o) {
        return (Map<String, Object>) o;
    }

    private static <T> List<T> lista(Object datos, Function<Map<String, Object>, T> crear) {
        List<T> lista = new ArrayList<>();
        for (Object o : (List<?>) datos) lista.add(crear.apply(objeto(o)));
        return lista;
    }
}
