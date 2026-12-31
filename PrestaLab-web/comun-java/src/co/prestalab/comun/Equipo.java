package co.prestalab.comun;

import java.util.Map;

public final class Equipo {
    public final long id;
    public final String placa;
    public final String nombre;
    public final String categoria;
    public final String ubicacion;
    public final String estado;
    public final boolean prestado;

    Equipo(Map<String, Object> d) {
        id = (Long) d.get("id");
        placa = (String) d.get("placa");
        nombre = (String) d.get("nombre");
        categoria = (String) d.get("categoria");
        ubicacion = (String) d.get("ubicacion");
        estado = (String) d.get("estado");
        prestado = Boolean.TRUE.equals(d.get("prestado"));
    }

    public boolean sePuedeReservar() {
        return "disponible".equals(estado);
    }

    public String estadoTexto() {
        if ("mantenimiento".equals(estado)) return "En mantenimiento";
        if ("baja".equals(estado)) return "De baja";
        return prestado ? "Prestado" : "Disponible";
    }
}
