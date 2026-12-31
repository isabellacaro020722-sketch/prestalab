package co.prestalab.movil;

import android.app.Activity;
import android.content.Intent;
import android.widget.Toast;
import co.prestalab.comun.ClientePrestaLab;
import co.prestalab.comun.ErrorApi;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;

final class Red {
    interface Llamada<T> {
        T hacer() throws ErrorApi;
    }

    static ClientePrestaLab cliente;
    private static final ExecutorService HILO = Executors.newSingleThreadExecutor();

    private Red() {
    }

    static <T> void pedir(Activity pantalla, Llamada<T> llamada, Consumer<T> alTerminar) {
        HILO.execute(() -> {
            try {
                T dato = llamada.hacer();
                enPantalla(pantalla, () -> alTerminar.accept(dato));
            } catch (ErrorApi e) {
                enPantalla(pantalla, () -> {
                    Toast.makeText(pantalla, e.getMessage(), Toast.LENGTH_LONG).show();
                    if (e.sesionVencida() && !(pantalla instanceof IngresoActivity)) volverAlIngreso(pantalla);
                });
            }
        });
    }

    /** Android puede matar el proceso en segundo plano y con él se pierde la sesión. */
    static boolean sinSesion(Activity pantalla) {
        if (cliente != null) return false;
        volverAlIngreso(pantalla);
        return true;
    }

    static void volverAlIngreso(Activity pantalla) {
        cliente = null;
        Intent ingreso = new Intent(pantalla, IngresoActivity.class);
        ingreso.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        pantalla.startActivity(ingreso);
    }

    private static void enPantalla(Activity pantalla, Runnable accion) {
        pantalla.runOnUiThread(() -> {
            if (!pantalla.isFinishing() && !pantalla.isDestroyed()) accion.run();
        });
    }
}
