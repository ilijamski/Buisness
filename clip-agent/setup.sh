#!/usr/bin/env bash
# Richtet die Werkzeuge ein. Kann beliebig oft laufen, laedt nur, was fehlt.
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
fc-list | grep -q "Inter ExtraBold" || { apt-get update -qq && apt-get install -y -qq fonts-inter; }
pip install --break-system-packages -q --root-user-action=ignore -r requirements.txt
cache="${CLIP_AGENT_CACHE:-$HOME/.cache/clip-agent}"
mkdir -p "$cache"
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s "$cache/kokoro.onnx" ] || curl -sSL --fail -o "$cache/kokoro.onnx" "$base/kokoro-v1.0.int8.onnx"
[ -s "$cache/voices.bin" ] || curl -sSL --fail -o "$cache/voices.bin" "$base/voices-v1.0.bin"
python3 -c "import faster_whisper, kokoro_onnx, soundfile, curl_cffi, yt_dlp; print('clip-agent bereit')"
