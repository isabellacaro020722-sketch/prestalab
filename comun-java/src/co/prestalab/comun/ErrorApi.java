package co.prestalab.comun;

public class ErrorApi extends Exception {
    private final int codigo;

    public ErrorApi(int codigo, String mensaje) {
        super(mensaje);
        this.codigo = codigo;
    }

    public boolean sesionVencida() {
        return codigo == 401;
    }
}
