package co.prestalab.movil;

import android.app.Activity;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.function.Consumer;

public class ReservaActivity extends Activity {
    private LocalDateTime desde = LocalDateTime.now().plusMinutes(10).truncatedTo(ChronoUnit.MINUTES);
    private LocalDateTime hasta = desde.plusDays(1);
    private Button botonDesde;
    private Button botonHasta;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        if (Red.sinSesion(this)) return;
        setContentView(R.layout.reserva);
        TextView equipo = findViewById(R.id.equipo);
        equipo.setText(getIntent().getStringExtra("nombre"));
        botonDesde = findViewById(R.id.desde);
        botonHasta = findViewById(R.id.hasta);
        botonDesde.setOnClickListener(v -> pedirFecha(desde, f -> desde = f));
        botonHasta.setOnClickListener(v -> pedirFecha(hasta, f -> hasta = f));
        findViewById(R.id.reservar).setOnClickListener(v -> reservar());
        pintar();
    }

    private void pintar() {
        botonDesde.setText(Fechas.corta(desde.atZone(ZoneId.systemDefault()).toInstant()));
        botonHasta.setText(Fechas.corta(hasta.atZone(ZoneId.systemDefault()).toInstant()));
    }

    private void pedirFecha(LocalDateTime actual, Consumer<LocalDateTime> alElegir) {
        new DatePickerDialog(this, (d, anio, mes, dia) ->
                new TimePickerDialog(this, (t, hora, minuto) -> {
                    alElegir.accept(LocalDateTime.of(anio, mes + 1, dia, hora, minuto));
                    pintar();
                }, actual.getHour(), actual.getMinute(), false).show(),
                actual.getYear(), actual.getMonthValue() - 1, actual.getDayOfMonth()).show();
    }

    private void reservar() {
        long id = getIntent().getLongExtra("id", 0);
        ZoneId zona = ZoneId.systemDefault();
        Red.pedir(this, () -> Red.cliente.solicitar(id, desde.atZone(zona).toInstant(), hasta.atZone(zona).toInstant()), p -> {
            Toast.makeText(this, R.string.reserva_lista, Toast.LENGTH_LONG).show();
            finish();
        });
    }
}
