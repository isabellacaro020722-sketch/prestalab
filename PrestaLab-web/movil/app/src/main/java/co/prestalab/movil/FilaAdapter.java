package co.prestalab.movil;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.TextView;
import co.prestalab.comun.Equipo;
import co.prestalab.comun.Prestamo;
import java.util.List;

class FilaAdapter extends ArrayAdapter<Object> {
    FilaAdapter(Context contexto, List<?> filas) {
        super(contexto, R.layout.fila);
        addAll(filas);
    }

    @Override
    public View getView(int posicion, View vista, ViewGroup padre) {
        if (vista == null) vista = LayoutInflater.from(getContext()).inflate(R.layout.fila, padre, false);
        Object fila = getItem(posicion);
        if (fila instanceof Equipo) {
            Equipo e = (Equipo) fila;
            int color = !e.sePuedeReservar() ? R.color.alerta : e.prestado ? R.color.espera : R.color.bien;
            llenar(vista, e.nombre, e.placa + ", " + e.ubicacion, e.estadoTexto(), color);
        } else {
            Prestamo p = (Prestamo) fila;
            int color = p.vencido ? R.color.alerta : p.porEntregar() ? R.color.espera : p.entregado() ? R.color.bien : R.color.suave;
            String detalle = p.placa + "\n" + Fechas.corta(p.desde) + " a " + Fechas.corta(p.hasta);
            llenar(vista, p.equipo, detalle, p.estadoTexto(), color);
        }
        return vista;
    }

    private void llenar(View vista, String titulo, String detalle, String estado, int color) {
        ((TextView) vista.findViewById(R.id.titulo)).setText(titulo);
        ((TextView) vista.findViewById(R.id.detalle)).setText(detalle);
        TextView texto = vista.findViewById(R.id.estado);
        texto.setText(estado);
        texto.setTextColor(getContext().getColor(color));
    }
}
