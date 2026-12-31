package co.prestalab.escritorio;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import javax.swing.table.AbstractTableModel;

class ModeloTabla<T> extends AbstractTableModel {
    private final List<String> titulos = new ArrayList<>();
    private final List<Function<T, String>> valores = new ArrayList<>();
    private List<T> filas = new ArrayList<>();

    ModeloTabla<T> columna(String titulo, Function<T, String> valor) {
        titulos.add(titulo);
        valores.add(valor);
        return this;
    }

    void mostrar(List<T> nuevas) {
        filas = nuevas;
        fireTableDataChanged();
    }

    T fila(int i) {
        return filas.get(i);
    }

    @Override
    public int getRowCount() {
        return filas.size();
    }

    @Override
    public int getColumnCount() {
        return titulos.size();
    }

    @Override
    public String getColumnName(int c) {
        return titulos.get(c);
    }

    @Override
    public Object getValueAt(int f, int c) {
        return valores.get(c).apply(filas.get(f));
    }
}
