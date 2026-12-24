#!/bin/bash
cd /workspace/intergen-commons/easy-games-mockups-xmas
for f in "$@"; do google-chrome --headless=new --no-sandbox --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 --window-size=1280,720 --virtual-time-budget=3000 --screenshot="$f.png" "file://$PWD/$f.html" >/dev/null 2>&1; done
ls -la *.png
