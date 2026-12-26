"""Oyun görsellerini 1440 px'e çıkarır: python3 tools/buyut.py <gen.onnx> <çıkış klasörü> [açılmış görsel paketi]
Model: Real-ESRGAN realesr-general-x4v3 (BSD-3). Ağırlığı buyut_model.py ONNX'e çevirir. Gerekenler: onnxruntime, pillow, numpy.
İşlemci ile görsel başına yaklaşık 5 sn. Yarıda kalırsa kaldığı yerden sürer. Sonra çıkışı img/ üzerine kopyala, tools/kucuk.py çalıştır.
Zaten büyütülmüş görseller üzerinde yeniden çalıştırma; 1440 px olanlar atlanır."""
import sys,os,glob,json,numpy as np,onnxruntime as rt
from PIL import Image
N=1440;R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def sr(SE,im,t=192,p=12):
    a=np.asarray(im,np.float32)/255;H,W,_=a.shape;b=np.pad(a,((p,p),(p,p),(0,0)),'reflect');o=np.zeros((H*4,W*4,3),np.float32)
    for y in range(0,H,t):
        for x in range(0,W,t):
            h=min(t,H-y);w=min(t,W-x);r=SE.run(None,{'x':b[y:y+h+2*p,x:x+w+2*p].transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
            o[y*4:(y+h)*4,x*4:(x+w)*4]=r[p*4:(p+h)*4,p*4:(p+w)*4]
    return Image.fromarray((o.clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    m,out=sys.argv[1:3];Z=sys.argv[3] if len(sys.argv)>3 else None;os.makedirs(out,exist_ok=True)
    F={x['id']:os.path.join(Z,x['file']) for x in json.load(open(os.path.join(Z,'gorsel_eslestirme.json')))} if Z else {}   # 627 px asıllar
    so=rt.SessionOptions();so.intra_op_num_threads=4;SE=rt.InferenceSession(m,so,providers=['CPUExecutionProvider'])
    for f in sorted(glob.glob(R+'/*.jpg')):
        n=os.path.basename(f)[:-4];o=f'{out}/{n}.jpg'
        if os.path.exists(o) or Image.open(f).width>=N:continue
        i=Image.open(F.get(n,f)).convert('RGB');j=sr(SE,i if n in F else i.resize((640,640),Image.LANCZOS)).resize((N,N),Image.LANCZOS)
        Image.blend(i.resize((N,N),Image.LANCZOS),j,.7).save(out+'/_.tmp','JPEG',quality=80,optimize=True,progressive=True);os.replace(out+'/_.tmp',o);print(n,flush=True)
