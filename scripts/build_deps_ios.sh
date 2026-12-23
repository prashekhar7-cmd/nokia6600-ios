#!/usr/bin/env bash
set -euo pipefail

# Phase 2 helper: cross-compiles EKA2L1 (S60v2 / EKA1 Symbian core) as an
# iOS arm64 static library using JIT-less dyncom interpreter by default.
# Run on macOS with Xcode Command Line Tools + CMake + Ninja installed.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE_DIR="$ROOT_DIR/cores/eka2l1"
OUT_DIR="$ROOT_DIR/build/eka2l1-ios"

if [[ ! -d "$CORE_DIR/.git" && ! -f "$CORE_DIR/CMakeLists.txt" ]]; then
  echo "cores/eka2l1 is not initialized yet."
  echo "To add it for Phase 2:"
  echo "  git submodule add https://github.com/EKA2L1/EKA2L1.git cores/eka2l1"
  echo "  git submodule update --init --recursive"
  exit 1
fi

cmake -S "$CORE_DIR" -B "$OUT_DIR" -G Ninja \
  -DCMAKE_SYSTEM_NAME=iOS \
  -DCMAKE_OSX_SYSROOT=iphoneos \
  -DCMAKE_OSX_ARCHITECTURES=arm64 \
  -DCMAKE_OSX_DEPLOYMENT_TARGET=16.0 \
  -DCMAKE_BUILD_TYPE=RelWithDebInfo \
  -DEKA2L1_BUILD_TOOLS=OFF \
  -DEKA2L1_BUILD_TESTS=OFF

cmake --build "$OUT_DIR" -j"$(sysctl -n hw.logicalcpu 2>/dev/null || echo 4)"
echo "==> EKA2L1 iOS static build ready under $OUT_DIR"
