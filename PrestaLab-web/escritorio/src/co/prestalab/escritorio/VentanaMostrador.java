package co.prestalab.escritorio;

import co.prestalab.comun.ClientePrestaLab;
import co.prestalab.comun.Equipo;
import co.prestalab.comun.Prestamo;
import java.awt.BorderLayout;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import javax.swing.BorderFactory;
import javax.swing.JCheckBox;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JScrollPane;
import javax.swing.JTabbedPane;
import javax.swing.JTextArea;

class VentanaMostrador extends JFrame {
    private static final DateTimeFormatter FECHA =
            DateTimeFormatter.ofPattern("dd MMM, h:mm a").withZone(ZoneId.systemDefault());

    private final ClientePrestaLab cliente;
    private final PanelLista<Prestamo> porEntregar;
    private final PanelLista<Prestamo> enPrestamo;
    private final PanelLista<Equipo> equipos;

    VentanaMostrador(ClientePrestaLab cliente) {
        super("PrestaLab - Mostrador");
        this.cliente = cliente;

        porEntregar = new PanelLista<>(columnasPrestamo(), t -> cliente.prestamos("solicitado", t))
                .boton("Cancelar solicitud", p -> ejecutar(() -> cliente.cancelar(p.id)))
                .boton("Entregar equipo", p -> ejecutar(() -> cliente.entregar(p.id)));

        enPrestamo = new PanelLista<>(columnasPrestamo().columna("Estado", Prestamo::estadoTexto),
                t -> cliente.prestamos("entregado", t))
                .boton("Recibir equipo", this::recibir);

        equipos = new PanelLista<>(new ModeloTabla<Equipo>()
                .columna("Placa", e -> e.placa)
                .columna("Equipo", e -> e.nombre)
                .columna("Ubicación", e -> e.ubicacion)
                .columna("Estado", Equipo::estadoTexto), cliente::equipos)
                .boton("Enviar a mantenimiento", e -> cambiarEstado(e, "mantenimiento"))
                .boton("Habilitar", e -> cambiarEstado(e, "disponible"));

        JTabbedPane pestanas = new JTabbedPane();
        pestanas.addTab("Por entregar", porEntregar);
        pestanas.addTab("En préstamo", enPrestamo);
        pestanas.addTab("Equipos", equipos);
        pestanas.addChangeListener(e -> ((PanelLista<?>) pestanas.getSelectedComponent()).cargar());

        JLabel pie = new JLabel(cliente.usuario().nombre + " (" + cliente.usuario().rol + ")");
        pie.setBorder(BorderFactory.createEmptyBorder(4, 14, 8, 14));
        add(pestanas);
        add(pie, BorderLayout.SOUTH);

        setSize(940, 540);
        setLocationRelativeTo(null);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        recargar();
    }

    private static ModeloTabla<Prestamo> columnasPrestamo() {
        return new ModeloTabla<Prestamo>()
                .columna("Placa", p -> p.placa)
                .columna("Equipo", p -> p.equipo)
                .columna("Código", p -> p.codigo)
                .columna("Estudiante", p -> p.usuario)
                .columna("Retiro", p -> fecha(p.desde))
                .columna("Devolución", p -> fecha(p.hasta));
    }

    private static String fecha(Instant i) {
        return FECHA.format(i);
    }

    private void recibir(Prestamo p) {
        JTextArea observacion = new JTextArea(4, 28);
        observacion.setLineWrap(true);
        JCheckBox dano = new JCheckBox("Llegó con daño, pasar a mantenimiento");
        Object[] contenido = {p.equipo + " de " + p.usuario, "Observación", new JScrollPane(observacion), dano};
        int r = JOptionPane.showConfirmDialog(this, contenido, "Recibir " + p.placa,
                JOptionPane.OK_CANCEL_OPTION, JOptionPane.PLAIN_MESSAGE);
        if (r == JOptionPane.OK_OPTION) {
            ejecutar(() -> cliente.devolver(p.id, observacion.getText(), dano.isSelected()));
        }
    }

    private void cambiarEstado(Equipo e, String estado) {
        ejecutar(() -> {
            cliente.cambiarEstadoEquipo(e.id, estado);
            return null;
        });
    }

    private void ejecutar(Tarea.Llamada<?> accion) {
        Tarea.lanzar(this, accion, r -> recargar());
    }

    private void recargar() {
        porEntregar.cargar();
        enPrestamo.cargar();
        equipos.cargar();
    }
}
