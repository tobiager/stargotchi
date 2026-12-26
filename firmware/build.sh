#!/bin/sh
# ./build.sh camera|amoled [flash]
# Extra CMake options can go in SG_CMAKE_ARGS.
set -e
cd "$(dirname "$0")"
case "$1" in camera|amoled) ;; *) echo "usage: ./build.sh camera|amoled [flash]"; exit 1;; esac
b=$1; shift
idf.py -B "build/$b" -DSDKCONFIG="build/$b/sdkconfig" -DSDKCONFIG_DEFAULTS="sdkconfig.defaults;sdkconfig.board.$b" -DIDF_TARGET=esp32s3 $SG_CMAKE_ARGS build "$@"
