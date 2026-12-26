#!/bin/sh
# Builds and runs the engine tests with memory checks on.
set -e
cd "$(dirname "$0")/.."
mkdir -p build
${CXX:-g++} -g -O1 -std=c++17 -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=undefined \
  -Icore/include tools/test.cpp core/src/*.cpp -o build/test
build/test
