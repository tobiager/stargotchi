#!/bin/sh
# Compiles the engine to web/stargotchi.wasm. Needs only: pip install ziglang
set -e
cd "$(dirname "$0")/.."
python3 -m ziglang c++ -target wasm32-wasi -mexec-model=reactor -O2 -std=c++17 -fno-exceptions -fno-rtti -fvisibility=hidden \
  -Icore/include core/src/*.cpp -o web/stargotchi.wasm -s -Wl,--strip-all -Wl,--export-dynamic
ls -l web/stargotchi.wasm
