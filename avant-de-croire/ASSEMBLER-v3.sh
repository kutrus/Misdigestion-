#!/bin/sh
set -eu
cd "$(dirname "$0")"
cat AVANT-DE-CROIRE-v3.mp4.part01.bin AVANT-DE-CROIRE-v3.mp4.part02.bin AVANT-DE-CROIRE-v3.mp4.part03.bin > AVANT-DE-CROIRE-v3.mp4
printf '%s\n' '99aeb3d9de9d227ca8c1146d6fde22a058963e6465d7d0908f2b918fa8a09808  AVANT-DE-CROIRE-v3.mp4' | sha256sum -c
