package co.prestalab.escritorio;

import co.prestalab.comun.ClientePrestaLab;
import java.awt.BorderLayout;
import java.awt.GridLayout;
import java.util.prefs.Preferences;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JPasswordField;
import javax.swing.JTextField;

class VentanaIngreso extends JFrame {
    private final Preferences preferencias = Preferences.userNodeForPackage(PrestaLab.class);
    private final JTextField servidor = new JTextField(preferencias.get("servidor", "http://localhost:3000"), 22);
    private final JTextField codigo = new JTextField();
    private final JPasswordField clave = new JPasswordField();

    VentanaIngreso() {
        super("PrestaLab - Mostrador");
        servidor.setName("servidor");
        codigo.setName("codigo");
        clave.setName("clave");

        JPanel campos = new JPanel(new GridLayout(0, 1, 0, 4));
        campos.add(new JLabel("Servidor"));
        campos.add(servidor);
        campos.add(new JLabel("Código"));
        campos.add(codigo);
        campos.add(new JLabel("Clave"));
        campos.add(clave);

        JButton entrar = new JButton("Ingresar");
        entrar.addActionListener(e -> ingresar());
        getRootPane().setDefaultButton(entrar);

        JPanel fondo = new JPanel(new BorderLayout(0, 14));
        fondo.setBorder(BorderFactory.createEmptyBorder(18, 22, 18, 22));
        fondo.add(campos);
        fondo.add(entrar, BorderLayout.SOUTH);
        setContentPane(fondo);
        pack();
        setLocationRelativeTo(null);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }

    private void ingresar() {
        ClientePrestaLab cliente = new ClientePrestaLab(servidor.getText());
        String usuario = codigo.getText().trim();
        String secreta = new String(clave.getPassword());
        Tarea.lanzar(this, () -> cliente.entrar(usuario, secreta), u -> {
            if (!u.esPersonal()) {
                JOptionPane.showMessageDialog(this, "Esta aplicación es para el personal del laboratorio");
                return;
            }
            preferencias.put("servidor", servidor.getText().trim());
            dispose();
            new VentanaMostrador(cliente).setVisible(true);
        });
    }
}
