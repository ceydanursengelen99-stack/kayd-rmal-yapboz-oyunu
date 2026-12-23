# Kürenin fotoğraf dokusu: python kure.py img/ui/kure.webp   (6×6 karo, her biri 288 piksel; sıra js/kure.js ile aynı)
import sys
from PIL import Image, ImageEnhance
T="daily-6 x-matter-7 daily-28 x-lofot-1 tr-15 gr-14 x-halong-8 daily-19 daily-3 daily-8 tr-1 tr-2 daily-12 daily-2 gr-11 x-taj-10 x-phiphi-3 daily-1 tr-6 x-sphinx-4 gr-4 daily-30 x-burano-9 daily-27 daily-9 tr-31 daily-22 gr-1 daily-21 x-plitv-4 tr-4 tr-36 daily-18 x-kinka-2 x-canyon-5 x-sydney-5".split()
S=288; o=Image.new('RGB',(6*S,6*S))
for i,k in enumerate(T):
    im=Image.open(f'img/{k}.jpg').convert('RGB').resize((S,S),Image.LANCZOS); im=ImageEnhance.Color(im).enhance(1.12); im=ImageEnhance.Brightness(im).enhance(1.05); o.paste(im,(i%6*S,i//6*S))
o.save(sys.argv[1],quality=68,method=6)
