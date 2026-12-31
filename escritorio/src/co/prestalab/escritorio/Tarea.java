package co.prestalab.escritorio;

import co.prestalab.comun.ErrorApi;
import java.awt.Component;
import java.util.concurrent.ExecutionException;
import java.util.function.Consumer;
import javax.swing.JOptionPane;
import javax.swing.SwingWorker;

/** Ejecuta una llamada al servidor sin congelar la ventana. */
final class Tarea<T> extends SwingWorker<T, Void> {
    interface Llamada<T> {
        T hacer() throws ErrorApi;
    }

    private final Component ventana;
    private final Llamada<T> llamada;
    private final Consumer<T> alTerminar;

    private Tarea(Component ventana, Llamada<T> llamada, Consumer<T> alTerminar) {
        this.ventana = ventana;
        this.llamada = llamada;
        this.alTerminar = alTerminar;
    }

    static <T> void lanzar(Component ventana, Llamada<T> llamada, Consumer<T> alTerminar) {
        new Tarea<>(ventana, llamada, alTerminar).execute();
    }

    @Override
    protected T doInBackground() throws Exception {
        return llamada.hacer();
    }

    @Override
    protected void done() {
        try {
            alTerminar.accept(get());
        } catch (ExecutionException e) {
            JOptionPane.showMessageDialog(ventana, e.getCause().getMessage(), "PrestaLab", JOptionPane.WARNING_MESSAGE);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
