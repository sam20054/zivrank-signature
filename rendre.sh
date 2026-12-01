#!/bin/zsh
# Rend les images de la signature en x2 (retina), fond transparent, dans img/
C="$HOME/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
cd "${0:A:h}"; mkdir -p img
shot(){ # fichier#ancre  largeur  hauteur  sortie
  "$C" --headless=new --use-mock-keychain --password-store=basic --disable-gpu --hide-scrollbars \
    --default-background-color=00000000 --force-device-scale-factor=${5:-2} --window-size=$2,$3 \
    --virtual-time-budget=1500 --screenshot="$PWD/img/$4" "file://$PWD/src/$1" 2>/dev/null
}
shot "banniere.html"     520 96 banniere-fr.png
shot "banniere.html#en"  520 96 banniere-en.png
# Photos de l'équipe : chaque fichier de src/equipe/ (png ou jpg, carré) devient img/equipe/<nom>.png
for f in src/equipe/*.(png|jpg|jpeg)(N); do n=${f:t:r}; shot "photo.html#${f:t}" 96 96 equipe/$n.png 2; done
for i in tel mail site cal linkedin; do shot "icone.html#$i" 22 22 $i.png 3; done
ls -la img
# Compression de la bannière (le grain pèse lourd) : 256 couleurs, ~80 Ko
python3 - <<'PY'
from PIL import Image
for n in ['img/banniere-fr.png','img/banniere-en.png']:
    Image.open(n).convert('RGBA').quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.FLOYDSTEINBERG).save(n,optimize=True)
PY
ls -la img
