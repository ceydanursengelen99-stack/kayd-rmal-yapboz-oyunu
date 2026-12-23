# Ham 3B çıktıları oyun sayfalarına çevirir: python topla.py mini <minyatur.png> img/ui/mini.webp
import sys
from PIL import Image
a=Image.open(sys.argv[2]).convert('RGBA'); o=Image.new('RGBA',(1440,960))
for i in range(24):
    x,y=i%6*240,i//6*240; t=13 if i<6 else 18; c=a.crop((x-1,y+t,x+241,y+t+(243 if i<18 else 240))).resize((238,238),Image.LANCZOS); o.paste(c,(x+1,y+1))
o.save(sys.argv[3],quality=86,method=6)
