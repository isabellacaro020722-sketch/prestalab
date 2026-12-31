#!/bin/sh
set -e
cd "$(dirname "$0")"
rm -rf build
mkdir -p build/clases
javac --release 17 -encoding UTF-8 -Xlint:-options -d build/clases \
  $(find ../comun-java/src src -name '*.java')
jar --create --file build/PrestaLab.jar --main-class co.prestalab.escritorio.PrestaLab -C build/clases .
echo "Listo: escritorio/build/PrestaLab.jar"
