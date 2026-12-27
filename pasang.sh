#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '001606afb31641a32029b655c91c8b5df57ebc29bb42e9d07fbea2e566a3ade5  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Tautan ke latihan interview dan perkenalan diri'
git push
