#!/bin/sh
# Prepares the translator used by tools/hindi.py. Usage: sh tools/hindi_setup.sh /some/empty/folder
# Then: export HI_PKG=<folder>/pkg HI_MODEL=<folder>/model
#   python3 tools/build_search.py && python3 tools/hindi.py translate && python3 tools/hindi.py build
# Model: AI4Bharat IndicTrans2 English to Indian languages, 1B, MIT licence (a copy converted for CTranslate2).
set -e
D=$1; mkdir -p "$D/model" "$D/pkg"
pip install -q ctranslate2 sentencepiece sacremoses regex
pip install -q --no-deps --target "$D/pkg" bhashantar==0.1.1
U=https://huggingface.co/gaganmadan/IndicTrans2-preprint-ct2_int8/resolve/main
for f in config.json model.bin source_vocabulary.txt target_vocabulary.txt; do curl -sSfL "$U/$f" -o "$D/model/$f"; done
curl -sSfL "$U/vocab/model.SRC" -o "$D/model/model.SRC"
