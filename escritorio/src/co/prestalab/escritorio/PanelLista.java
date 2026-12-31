package co.prestalab.escritorio;

import co.prestalab.comun.ErrorApi;
import java.awt.BorderLayout;
import java.awt.FlowLayout;
import java.util.List;
import java.util.function.Consumer;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.JTextField;
import javax.swing.ListSelectionModel;

/** Tabla con buscador y botones que actúan sobre la fila elegida. */
class PanelLista<T> extends JPanel {
    interface Consulta<T> {
        List<T> buscar(String texto) throws ErrorApi;
    }

    private final ModeloTabla<T> modelo;
    private final Consulta<T> consulta;
    private final JTable tabla;
    private final JTextField buscador = new JTextField(24);
    private final JPanel botones = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 0));

    PanelLista(ModeloTabla<T> modelo, Consulta<T> consulta) {
        super(new BorderLayout(0, 10));
        this.modelo = modelo;
        this.consulta = consulta;
        setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));

        tabla = new JTable(modelo);
        tabla.setRowHeight(26);
        tabla.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        tabla.getTableHeader().setReorderingAllowed(false);
        tabla.getColumn("Equipo").setPreferredWidth(230);

        JPanel arriba = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 0));
        JButton buscar = new JButton("Buscar");
        buscar.addActionListener(e -> cargar());
        buscador.addActionListener(e -> cargar());
        arriba.add(new JLabel("Placa, equipo o código"));
        arriba.add(buscador);
        arriba.add(buscar);

        add(arriba, BorderLayout.NORTH);
        add(new JScrollPane(tabla));
        add(botones, BorderLayout.SOUTH);
    }

    PanelLista<T> boton(String texto, Consumer<T> accion) {
        JButton boton = new JButton(texto);
        boton.addActionListener(e -> {
            int fila = tabla.getSelectedRow();
            if (fila < 0) JOptionPane.showMessageDialog(this, "Selecciona una fila de la tabla");
            else accion.accept(modelo.fila(fila));
        });
        botones.add(boton);
        return this;
    }

    void cargar() {
        String texto = buscador.getText().trim();
        Tarea.lanzar(this, () -> consulta.buscar(texto), modelo::mostrar);
    }
}
