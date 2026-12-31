package co.prestalab.comun;

import java.util.Map;

public final class Usuario {
    public final String codigo;
    public final String nombre;
    public final String rol;

    Usuario(Map<String, Object> d) {
        codigo = (String) d.get("codigo");
        nombre = (String) d.get("nombre");
        rol = (String) d.get("rol");
    }

    public boolean esPersonal() {
        return !"estudiante".equals(rol);
    }
}
