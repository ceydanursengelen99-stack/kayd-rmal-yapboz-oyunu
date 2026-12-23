"""Listelerdeki küçük görsel tabakalarını üretir: python3 tools/kucuk.py  ->  img/t/<tabaka>.jpg (10×5 kutu).
Sıra js/content.js içindeki SHEETS'ten gelir; görsel eklenince ya da takımlar değişince yeniden çalıştır."""
import json,os,subprocess
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));N=240
J="const fs=require('fs');eval(['config','engine','levels','content'].map(f=>fs.readFileSync('js/'+f+'.js','utf8')).join('\\n')+';console.log(JSON.stringify(SHEETS.map(([s,L])=>[s,L.map(l=>l.id)])))')"
def one(a):
    s,ids=a;im=Image.new('RGB',(N*10,N*5))
    for i,k in enumerate(ids):im.paste(Image.open(f'img/{k}.jpg').convert('RGB').resize((N,N),Image.LANCZOS),(i%10*N,i//10*N))
    im.save(f'img/t/{s}.jpg',quality=74,optimize=True,progressive=True);return s,len(ids),os.path.getsize(f'img/t/{s}.jpg')>>10
if __name__=='__main__':
    with ProcessPoolExecutor(4) as p:print(list(p.map(one,json.loads(subprocess.check_output(['node','-e',J])))))
