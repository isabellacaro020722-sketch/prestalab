package co.prestalab.comun;

import java.time.Instant;
import java.util.Map;

public final class Prestamo {
    public final long id;
    public final String placa;
    public final String equipo;
    public final String ubicacion;
    public final String codigo;
    public final String usuario;
    public final Instant desde;
    public final Instant hasta;
    public final String estado;
    public final boolean vencido;

    Prestamo(Map<String, Object> d) {
        id = (Long) d.get("id");
        placa = (String) d.get("placa");
        equipo = (String) d.get("equipo");
        ubicacion = (String) d.get("ubicacion");
        codigo = (String) d.get("codigo");
        usuario = (String) d.get("usuario");
        desde = Instant.parse((String) d.get("desde"));
        hasta = Instant.parse((String) d.get("hasta"));
        estado = (String) d.get("estado");
        vencido = Boolean.TRUE.equals(d.get("vencido"));
    }

    public boolean porEntregar() {
        return "solicitado".equals(estado);
    }

    public boolean entregado() {
        return "entregado".equals(estado);
    }

    public String estadoTexto() {
        if (vencido) return "Vencido";
        if (porEntregar()) return "Por entregar";
        if (entregado()) return "En préstamo";
        if ("caducado".equals(estado)) return "No se recogió";
        return "devuelto".equals(estado) ? "Devuelto" : "Cancelado";
    }
}
