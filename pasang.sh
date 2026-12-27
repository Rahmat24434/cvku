#!/bin/bash
set -euo pipefail
rm pasang.sh
echo 'cbefe92ca8f563077cb9112277effb87dc4ee4e8c7ba5409a27a3fc4fcdae334  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
rm -f '_src/__pycache__/build.cpython-313.pyc'
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Cek CV ATS: baca PDF dan Word, cocokkan dengan iklan lowongan'
git push
