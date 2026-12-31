package co.prestalab.movil;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.EditText;
import co.prestalab.comun.ClientePrestaLab;

public class IngresoActivity extends Activity {
    private EditText servidor;
    private EditText codigo;
    private EditText clave;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        setContentView(R.layout.ingreso);
        servidor = findViewById(R.id.servidor);
        codigo = findViewById(R.id.codigo);
        clave = findViewById(R.id.clave);

        SharedPreferences datos = getSharedPreferences("prestalab", MODE_PRIVATE);
        servidor.setText(datos.getString("servidor", "10.0.2.2:3000"));
        codigo.setText(datos.getString("codigo", ""));
        findViewById(R.id.ingresar).setOnClickListener(v -> ingresar(datos));
    }

    private void ingresar(SharedPreferences datos) {
        String url = servidor.getText().toString().trim();
        String usuario = codigo.getText().toString().trim();
        String secreta = clave.getText().toString();
        ClientePrestaLab cliente = new ClientePrestaLab(url);
        Red.pedir(this, () -> cliente.entrar(usuario, secreta), u -> {
            datos.edit().putString("servidor", url).putString("codigo", usuario).apply();
            Red.cliente = cliente;
            startActivity(new Intent(this, PrincipalActivity.class));
            finish();
        });
    }
}
