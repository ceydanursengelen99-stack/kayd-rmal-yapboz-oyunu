"""Görsel paketini oyuna hazırlar: python3 tools/gorsel.py <açılmış zip klasörü>
gorsel_eslestirme.json'daki her kayıt -> img/<kimlik>.jpg (1080 px) ve img/t/<kimlik>.jpg (288 px)."""
import json,os,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageFilter
S=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def one(x):
    im=Image.open(os.path.join(S,x['file'])).convert('RGB');assert im.width==im.height
    # kaynak 627 px: telefon ekranında bulanık durmasın diye bir kez, iyi süzgeçle büyütülür
    im.resize((1080,1080),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,55,2)).save(f"{R}/{x['id']}.jpg",quality=80,optimize=True,progressive=True)
    im.resize((288,288),Image.LANCZOS).save(f"{R}/t/{x['id']}.jpg",quality=80,optimize=True)
    return os.path.getsize(f"{R}/{x['id']}.jpg")
if __name__=='__main__':
    os.makedirs(R+'/t',exist_ok=True)
    with ProcessPoolExecutor(4) as p: z=list(p.map(one,json.load(open(S+'/gorsel_eslestirme.json'))))
    print(len(z),'görsel',sum(z)>>20,'MB')
