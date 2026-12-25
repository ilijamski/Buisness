#!/usr/bin/env bash
# Richtet die Werkzeuge ein. Kann beliebig oft laufen, laedt nur, was fehlt.
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
fc-list | grep -q "Inter ExtraBold" || { apt-get update -qq && apt-get install -y -qq fonts-inter; }
pip install --break-system-packages -q --root-user-action=ignore -r requirements.txt
python3 -c "import faster_whisper, curl_cffi, yt_dlp; print('clip-agent bereit')"
