package co.prestalab.escritorio;

import java.awt.Font;
import java.util.Locale;
import javax.swing.SwingUtilities;
import javax.swing.UIManager;

public class PrestaLab {
    public static void main(String[] args) throws Exception {
        Locale.setDefault(new Locale("es", "CO"));
        UIManager.setLookAndFeel("javax.swing.plaf.nimbus.NimbusLookAndFeel");
        UIManager.getLookAndFeelDefaults().put("defaultFont", new Font("SansSerif", Font.PLAIN, 13));
        SwingUtilities.invokeLater(() -> new VentanaIngreso().setVisible(true));
    }
}
