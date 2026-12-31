package co.prestalab.movil;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ListView;
import co.prestalab.comun.Equipo;
import co.prestalab.comun.Prestamo;
import java.util.List;

public class PrincipalActivity extends Activity {
    private ListView lista;
    private EditText buscador;
    private View tabEquipos;
    private View tabPrestamos;
    private boolean viendoEquipos = true;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        if (Red.sinSesion(this)) return;
        setContentView(R.layout.principal);
        lista = findViewById(R.id.lista);
        buscador = findViewById(R.id.buscador);
        tabEquipos = findViewById(R.id.tab_equipos);
        tabPrestamos = findViewById(R.id.tab_prestamos);

        lista.setEmptyView(findViewById(R.id.vacio));
        lista.setOnItemClickListener((padre, vista, posicion, id) -> elegir(padre.getItemAtPosition(posicion)));
        tabEquipos.setOnClickListener(v -> cambiar(true));
        tabPrestamos.setOnClickListener(v -> cambiar(false));
        buscador.setOnEditorActionListener((v, accion, tecla) -> {
            cargar();
            return false;
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (lista != null && !Red.sinSesion(this)) cambiar(viendoEquipos);
    }

    private void cambiar(boolean equipos) {
        viendoEquipos = equipos;
        tabEquipos.setAlpha(equipos ? 1f : 0.5f);
        tabPrestamos.setAlpha(equipos ? 0.5f : 1f);
        buscador.setVisibility(equipos ? View.VISIBLE : View.GONE);
        cargar();
    }

    private void cargar() {
        if (viendoEquipos) {
            String texto = buscador.getText().toString().trim();
            Red.pedir(this, () -> Red.cliente.equipos(texto), filas -> mostrar(filas, true));
        } else {
            Red.pedir(this, () -> Red.cliente.prestamos("", ""), filas -> mostrar(filas, false));
        }
    }

    private void mostrar(List<?> filas, boolean equipos) {
        if (equipos == viendoEquipos) lista.setAdapter(new FilaAdapter(this, filas));
    }

    private void elegir(Object fila) {
        if (fila instanceof Equipo) {
            Equipo e = (Equipo) fila;
            if (!e.sePuedeReservar()) return;
            Intent reserva = new Intent(this, ReservaActivity.class);
            reserva.putExtra("id", e.id);
            reserva.putExtra("nombre", e.nombre + "\n" + e.placa);
            startActivity(reserva);
        } else if (((Prestamo) fila).porEntregar()) {
            Prestamo p = (Prestamo) fila;
            new AlertDialog.Builder(this)
                    .setTitle(R.string.cancelar_titulo)
                    .setMessage(p.equipo)
                    .setPositiveButton(R.string.cancelar_si, (d, b) -> Red.pedir(this, () -> Red.cliente.cancelar(p.id), r -> cargar()))
                    .setNegativeButton(R.string.volver, null)
                    .show();
        }
    }
}
