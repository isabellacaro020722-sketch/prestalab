package co.prestalab.comun;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Lector y escritor JSON mínimo, para que el escritorio y Android no dependan de librerías distintas. */
final class Json {
    private final String texto;
    private int pos;

    private Json(String texto) {
        this.texto = texto;
    }

    static Object leer(String texto) {
        Json json = new Json(texto);
        Object valor = json.valor();
        json.espacios();
        if (json.pos != texto.length()) throw json.error();
        return valor;
    }

    static String escribir(Map<String, ?> datos) {
        StringBuilder sb = new StringBuilder("{");
        for (Map.Entry<String, ?> par : datos.entrySet()) {
            if (sb.length() > 1) sb.append(',');
            citar(sb, par.getKey());
            sb.append(':');
            Object v = par.getValue();
            if (v == null || v instanceof Number || v instanceof Boolean) sb.append(v);
            else citar(sb, v.toString());
        }
        return sb.append('}').toString();
    }

    private static void citar(StringBuilder sb, String s) {
        sb.append('"');
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') sb.append('\\').append(c);
            else if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
            else sb.append(c);
        }
        sb.append('"');
    }

    private Object valor() {
        espacios();
        if (pos >= texto.length()) throw error();
        char c = texto.charAt(pos);
        if (c == '{') return objeto();
        if (c == '[') return lista();
        if (c == '"') return cadena();
        if (consumir("true")) return true;
        if (consumir("false")) return false;
        if (consumir("null")) return null;
        return numero();
    }

    private Map<String, Object> objeto() {
        Map<String, Object> mapa = new LinkedHashMap<>();
        pos++;
        if (sigue('}')) return mapa;
        do {
            espacios();
            String clave = cadena();
            if (!sigue(':')) throw error();
            mapa.put(clave, valor());
        } while (sigue(','));
        if (!sigue('}')) throw error();
        return mapa;
    }

    private List<Object> lista() {
        List<Object> lista = new ArrayList<>();
        pos++;
        if (sigue(']')) return lista;
        do {
            lista.add(valor());
        } while (sigue(','));
        if (!sigue(']')) throw error();
        return lista;
    }

    private String cadena() {
        if (pos >= texto.length() || texto.charAt(pos) != '"') throw error();
        StringBuilder sb = new StringBuilder();
        for (pos++; pos < texto.length(); pos++) {
            char c = texto.charAt(pos);
            if (c == '"') {
                pos++;
                return sb.toString();
            }
            if (c != '\\') {
                sb.append(c);
                continue;
            }
            if (++pos >= texto.length()) break;
            char e = texto.charAt(pos);
            if (e == 'n') sb.append('\n');
            else if (e == 't') sb.append('\t');
            else if (e == 'r') sb.append('\r');
            else if (e == 'b') sb.append('\b');
            else if (e == 'f') sb.append('\f');
            else if (e == 'u') {
                if (pos + 5 > texto.length()) break;
                sb.append((char) Integer.parseInt(texto.substring(pos + 1, pos + 5), 16));
                pos += 4;
            } else sb.append(e);
        }
        throw error();
    }

    private Number numero() {
        int inicio = pos;
        while (pos < texto.length() && "+-.eE0123456789".indexOf(texto.charAt(pos)) >= 0) pos++;
        String n = texto.substring(inicio, pos);
        try {
            if (n.matches("-?\\d+")) return Long.parseLong(n);
            return Double.parseDouble(n);
        } catch (NumberFormatException e) {
            throw error();
        }
    }

    private void espacios() {
        while (pos < texto.length() && Character.isWhitespace(texto.charAt(pos))) pos++;
    }

    private boolean sigue(char c) {
        espacios();
        if (pos < texto.length() && texto.charAt(pos) == c) {
            pos++;
            return true;
        }
        return false;
    }

    private boolean consumir(String palabra) {
        if (!texto.startsWith(palabra, pos)) return false;
        pos += palabra.length();
        return true;
    }

    private IllegalArgumentException error() {
        return new IllegalArgumentException("JSON inválido en la posición " + pos);
    }
}
