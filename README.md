# PrestaLab

Sistema para prestar equipos de laboratorio. Los estudiantes reservan desde el celular, el laboratorista entrega y recibe desde el escritorio, y la coordinación administra el inventario y los usuarios en la web.

| Carpeta | Contenido |
| --- | --- |
| `servidor/` | API REST en Node.js, reglas de préstamo y pruebas |
| `servidor/bd/` | Scripts de la base de datos (`esquema.sql` y `datos.sql`) |
| `web/` | Sitio web, lo publica el mismo servidor |
| `comun-java/` | Cliente de la API que usan el escritorio y Android |
| `escritorio/` | Aplicación Swing del mostrador |
| `movil/` | Aplicación Android |
| `instaladores/` | Archivos listos para ejecutar |
| `docs/` | Diagramas y capturas |

## Servidor y sitio web

Requiere Node.js 22.13 o superior.

```
cd servidor
npm install
npm start
```

El sitio queda en http://localhost:3000. La base se crea con datos de ejemplo la primera vez, en `servidor/datos/prestalab.db`. Para empezar de cero basta con detener el servidor y borrar esa carpeta.

Variables opcionales: `PUERTO`, `BASE_DATOS` y `SECRETO`. Si no se define `SECRETO`, las sesiones se cierran al reiniciar el servidor.

Pruebas: `npm test`.

### Usuarios de ejemplo

| Rol | Código | Clave |
| --- | --- | --- |
| Coordinador | coord01 | coordina2026 |
| Laboratorista | lab01 | mostrador2026 |
| Estudiante | 20231045 | estudiante2026 |

## Escritorio

Requiere Java 17 o superior.

```
java -jar instaladores/PrestaLab.jar
```

Para compilarlo de nuevo se necesita el JDK: `sh escritorio/compilar.sh`. En Windows se puede usar Git Bash.

## Móvil

Instalar `PrestaLab.apk` en un celular con Android 8 o superior. El celular debe estar en la misma red Wi-Fi que el servidor. En el campo Servidor va la dirección que imprime `npm start`, por ejemplo `192.168.1.10:3000`. En el emulador de Android Studio es `10.0.2.2:3000`.

Para compilarlo, abrir la carpeta `movil/` en Android Studio o ejecutar `./gradlew assembleDebug`.

## Instaladores

Cada cambio en `main` ejecuta las pruebas y compila el APK, el JAR y el ejecutable de Windows. Quedan en la sección Releases del repositorio, en la versión `entrega`. Si ya hay una versión anterior del APK en el celular, hay que desinstalarla primero.
