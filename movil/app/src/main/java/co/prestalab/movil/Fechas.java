package co.prestalab.movil;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

final class Fechas {
    private static final DateTimeFormatter CORTA = DateTimeFormatter.ofPattern("d MMM, h:mm a", new Locale("es", "CO"));

    private Fechas() {
    }

    static String corta(Instant i) {
        return CORTA.format(i.atZone(ZoneId.systemDefault()));
    }
}
