#!/bin/sh
# Prints deck.html to deck.pdf with headless Edge (Windows, Git Bash).
cd "$(dirname "$0")" && D=$(pwd -W)
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --no-pdf-header-footer --print-to-pdf="$D/deck.pdf" "file:///$(echo "$D" | sed 's/ /%20/g')/deck.html"
