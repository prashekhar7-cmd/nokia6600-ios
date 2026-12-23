#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_DIR="$ROOT_DIR/build"
DERIVED_DATA="$BUILD_DIR/DerivedData"
EKA2L1_ENABLED="${EKA2L1_ENABLED:-0}"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

echo "==> Building Nokia6600 (iphoneos / arm64, EKA2L1_ENABLED=$EKA2L1_ENABLED)"

xcodebuild \
  -project "$ROOT_DIR/Nokia6600.xcodeproj" \
  -scheme Nokia6600 \
  -configuration Release \
  -sdk iphoneos \
  -arch arm64 \
  -derivedDataPath "$DERIVED_DATA" \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  EKA2L1_ENABLED="$EKA2L1_ENABLED" \
  build

APP_PATH="$DERIVED_DATA/Build/Products/Release-iphoneos/Nokia6600.app"
if [[ ! -d "$APP_PATH" ]]; then
  echo "ERROR: Built app not found at $APP_PATH" >&2
  exit 1
fi

echo "==> Packaging unsigned IPA"
PAYLOAD_DIR="$BUILD_DIR/Payload"
mkdir -p "$PAYLOAD_DIR"
cp -R "$APP_PATH" "$PAYLOAD_DIR/Nokia6600.app"
(
  cd "$BUILD_DIR"
  zip -qry Nokia6600-unsigned.ipa Payload
)
rm -rf "$PAYLOAD_DIR"

echo "==> Done: $BUILD_DIR/Nokia6600-unsigned.ipa"
