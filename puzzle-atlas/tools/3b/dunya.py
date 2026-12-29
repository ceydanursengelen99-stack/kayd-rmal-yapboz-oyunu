# Kabartmalı dünya haritası: python dunya.py <ağaç ve tepe sayfası: minyatur.py x.png 40 agac1,agac2,agac3,agac4,tepe1,tepe2,tepe3,tepe4,tepe5> <dünya.webp> <avrupa.webp>
# js/world.js'deki aynı kıyıları ve izdüşümü kullanır; konumlar oyunla birebir tutar.
import sys,re,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
from scipy import ndimage as nd
src=open('js/world.js').read(); W=json.loads(re.search(r'const WORLD=(\{.*?\});',src,re.S)[1]); WW,HH=W['w'],W['h']
y0=-WW/(2*math.pi)*math.log(math.tan(math.pi/4+math.radians(78)/2)); PR=lambda lo,la:(WW/2+WW/360*lo,-WW/(2*math.pi)*math.log(math.tan(math.pi/4+math.radians(la)/2))-y0)
RG=[(2.2,1,[(6,44),(7,46),(10,46.7),(14,47)]),(1.4,.8,[(-1.6,43),(2.5,42.4)]),(1.9,.62,[(18,49.2),(22,49),(25,47.5),(26,45.6),(23,45.3)]),(1.7,.6,[(14.5,45),(17,43.6),(20,42),(21,40),(22,38)]),(1.2,.6,[(8.5,44.4),(13,42.4),(16,40),(16.3,38.6)]),(3,.75,[(6.5,59.5),(8.5,61.8),(13.5,65),(18.5,68.3),(23,69.6)]),
(1.5,.7,[(31.5,40.9),(36,40.8),(41,40.6)]),(1.6,.8,[(29.6,37),(33.5,36.9),(36,37.4),(39,38.2),(43,38)]),(2.2,.7,[(39.5,39.6),(44,39.6)]),(1.7,1,[(38,44.1),(43,42.8),(48,41.3)]),(2.6,.8,[(45,36),(50,32),(54,29)]),(1.6,.8,[(49,36.8),(55,36.5),(60,36)]),(1.7,.75,[(-8.5,31),(-3,32.6),(4,35),(9,36)]),
(1.8,.5,[(59,51),(58.5,58),(60,63),(65,67)]),(3.6,1.1,[(66,35),(72,36.2),(77,32.8),(84,28.8),(94,28.6),(98,28)]),(4,.8,[(77,36),(88,36),(100,35),(103,32)]),(2.6,.9,[(71,41),(80,42),(88,43.5)]),(2.6,.7,[(85,49.5),(92,47.5),(100,48.5),(108,51)]),(3.4,.6,[(118,56),(130,59),(140,62),(150,63)]),(3,.6,[(127,66),(138,67.5),(150,66)]),(1.4,.4,[(120,28),(116,25)]),
(1.1,.7,[(132.5,34.8),(137,35.6),(138.5,37),(140.7,39.8),(142.6,43)]),(2,.75,[(38,7),(38.5,11),(39,14)]),(2,.7,[(30,1),(36,0),(36.5,-4),(34.5,-10)]),(1.6,.6,[(29,-29),(27,-31.6)]),(1.3,.5,[(10,5),(13,8)]),(2,1.05,[(-72.6,9.5),(-76,4),(-78.4,-2),(-76,-10),(-70,-16),(-67.6,-22)]),(1.7,1.05,[(-67.6,-22),(-69.8,-32),(-71.6,-41),(-73,-50)]),
(4,.85,[(-152,62.5),(-138,60.4),(-128,56),(-120,51.5),(-113.5,46.5),(-107.5,40.5),(-105.8,35.6)]),(1.6,.8,[(-121.8,48.6),(-121.8,42),(-118.6,36.4)]),(2,.7,[(-108,29),(-104,23),(-98,18.6),(-92,15),(-86,13)]),(2,.42,[(-84,35),(-79,39),(-73,43.6)]),(1.8,.42,[(145.4,-17),(150,-25),(149.4,-34),(147,-37)]),(1.1,.85,[(168,-45),(172,-42.8)]),(1.4,.8,[(137,-3.8),(145,-6.3)]),(1.4,.6,[(97.5,4),(101,-1),(104,-5)]),(1.3,.5,[(115,3),(117,6)]),(1.1,.4,[(-5,57.6),(-3.4,56)]),(1.3,.5,[(-20,64.8),(-15.5,64.8)]),(1.2,.5,[(-5,40.6),(-2.6,41.6)]),(1.1,.6,[(-3.8,37),(-1.6,37.8)]),(1.5,.6,[(43,17),(44.6,14)]),(1.4,.5,[(47,-16),(46.6,-22)])]
DS=[(-9,24,10,6),(4,25,12,6),(18,23.6,12,6.4),(27,25,6,6),(31,22,3,5),(46,23.5,8.5,7),(41,30,5,3.4),(56,31.5,5,4),(60,41,7,3.6),(103,42.6,10,3.4),(83,39,6,1.9),(71,27,3,3),(129,-25,11,6),(20,-24.6,5,5),(14.6,-21,1.6,6),(47,7,4,4),(-112.6,34,5,4),(-103,27.4,3,3.4),(-69.4,-22,1.8,5),(-68.4,-44,2.4,5)]
SA=[(33,38.6,3.4,1.2,.55),(-3.4,39.4,4,1.8,.45),(5,16,30,3,.6),(67,47,12,3,.5),(25,-19,9,7,.4),(-101,40,5,7,.35),(143,-24,7,9,.45),(-42,-9,5,5,.35),(35,34,2.6,3,.4),(65,33,5,3,.7),(15,38,2.6,2,.2),(22.6,38.4,1.6,1.6,.25),(-64,-34,4,6,.35)]
rs=np.random.RandomState(7); LT=rs.rand(8,512,512).astype('f')
def noise(X,Y,f,o=4):
    s=0;a=1;t=0
    for i in range(o):
        x,y=X*f+i*17.3,Y*f+i*9.1; xi,yi=np.floor(x).astype(int),np.floor(y).astype(int); u,v=x-xi,y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); L=LT[i%8]; g=lambda p,q:L[q%512,p%512]
        s=s+a*((g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-v)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*v); t+=a; a*=.5; f*=2.03
    return (s/t).astype('f')
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],'f')
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def draw(bx,by,bw,bh,S,TS,TQ):
    w,h=round(bw*S),round(bh*S); q=2; im=Image.new('L',(w*q,h*q),0); d=ImageDraw.Draw(im)
    for c in W['countries']:
        for ring in c['d'].split('M')[1:]:
            P=[tuple(map(float,p.split(','))) for p in re.split('L',ring.replace('Z','')) if ',' in p]
            if len(P)>2: d.polygon([((x-bx)*S*q,(y-by)*S*q) for x,y in P],fill=255)
    land=np.asarray(im.resize((w,h),Image.LANCZOS),'f')/255; X,Y=np.meshgrid(bx+(np.arange(w)+.5)/S,by+(np.arange(h)+.5)/S); X=X.astype('f');Y=Y.astype('f'); LO=(X-WW/2)*360/WW; LA=np.degrees(2*np.arctan(np.exp(-(Y+y0)*2*math.pi/WW))-math.pi/2)
    ins=nd.distance_transform_edt(land>.5).astype('f')/S; out=nd.distance_transform_edt(land<=.5).astype('f')/S
    n1,n2,n3=noise(X,Y,.09,4),noise(X+300,Y,.55,4),noise(X,Y+300,2.4,3)
    rid=1-np.abs(noise(X+90,Y+40,.42,5)*2-1)*2.2
    M=np.zeros_like(X); MM=np.zeros_like(X); PK=[]; R9=np.random.RandomState(3)
    for wd,hh,pts in RG:
        P=[PR(*p) for p in pts]; D=np.full_like(X,1e9); wd*=1.05
        lo=min(p[0] for p in P)-wd*3;hi=max(p[0] for p in P)+wd*3;l2=min(p[1] for p in P)-wd*3;h2=max(p[1] for p in P)+wd*3
        x1,x2,y1,y2=[int(v) for v in(np.clip((lo-bx)*S,0,w),np.clip((hi-bx)*S,0,w),np.clip((l2-by)*S,0,h),np.clip((h2-by)*S,0,h))]
        if x2<=x1 or y2<=y1: continue
        xs,ys=X[y1:y2,x1:x2],Y[y1:y2,x1:x2]; D=np.full_like(xs,1e9)
        for (ax,ay),(cx,cy) in zip(P,P[1:]):
            vx,vy=cx-ax,cy-ay; t=np.clip(((xs-ax)*vx+(ys-ay)*vy)/(vx*vx+vy*vy),0,1); D=np.minimum(D,np.hypot(xs-ax-t*vx,ys-ay-t*vy))
        for (ax,ay),(cx,cy) in zip(P,P[1:]):
            q=math.hypot(cx-ax,cy-ay); k=max(2,int(q/(TS*.62)))
            for t in range(k):
                u=(t+R9.rand()*.7)/k; o=R9.normal(0,.42)*wd; PK.append((ay+(cy-ay)*u+(cx-ax)/q*o,ax+(cx-ax)*u-(cy-ay)/q*o,hh*(1-.45*min(1,abs(o)/wd)),R9.rand()))
        M[y1:y2,x1:x2]=np.maximum(M[y1:y2,x1:x2],hh*np.exp(-(D/wd)**2*1.1))
    MM=nd.gaussian_filter(M,S*.5)
    des=np.zeros_like(X)
    for lo,la,a,b in DS: des=np.maximum(des,np.exp(-(((LO-lo)/a)**2+((LA-la)/b)**2)*.62))
    dry=np.zeros_like(X)
    for lo,la,a,b,k in SA: dry=np.maximum(dry,k*np.exp(-(((LO-lo)/a)**2+((LA-la)/b)**2)*.6))
    des=ss(.22,.78,des+.85*(n1-.5)+.3*(n2-.5)); dry=np.clip(dry+.3*(n1-.5)*(dry>.08),0,1)*(1-des)
    dune=des*(.5+.5*np.sin((Y*1.5+X*.5)*2.1+n1*22))*.045
    H=land*(.42*ss(0,.5,ins)+.16*(n1-.4)+.13*(n2-.5)+dune)+land*ss(0,1.6,ins)*(MM*(.55+.75*np.clip(rid,-.2,1))+MM*.25*(n3-.5))
    H=nd.gaussian_filter(H,S*.05); gy,gx=np.gradient(H*S*.55); L=np.array([-.55,-.62,.56]); L/=np.linalg.norm(L); nz=1/np.sqrt(1+gx*gx+gy*gy); lam=(-gx*L[0]-gy*L[1]+L[2])*nz
    sh=np.zeros_like(H); Hs=H*S*.8
    for i in range(1,26):
        k=i*S*.16; e=nd.shift(Hs,(k*.75,k*.66),order=1,mode='nearest'); sh=np.maximum(sh,ss(0,S*.12,e-Hs-k*.62))
    sh=nd.gaussian_filter(sh,S*.06)
    # renkler
    al=np.abs(LA); green=mix(np.broadcast_to(hx('#93b45c'),X.shape+(3,)),hx('#64984f'),ss(.42,.64,n1)); green=mix(green,hx('#4b8b4d'),ss(18,8,al)*.8); green=mix(green,hx('#aec66f'),ss(.6,.75,n2)*.5); green=mix(green,hx('#86a678'),ss(52,64,al)*.8)
    c=mix(green,hx('#d2c07c'),dry*1.15); sand=mix(np.broadcast_to(hx('#e7cf9a'),X.shape+(3,)),hx("#d8b679"),ss(.25,.75,n1*.65+n2*.35)); c=mix(c,sand,des); rock=mix(np.broadcast_to(hx('#b89a80'),X.shape+(3,)),hx('#8590a8'),ss(20,48,al)); c=mix(c,rock,ss(.62,1.5,H)*.6); 
    ice=ss(63,73,LA+7*(n1-.5)+3*(n2-.5)); grl=((LO>-58)&(LO<-16)&(LA>62)).astype('f')*ss(.6,2.4,ins); ice=np.maximum(np.maximum(ice,grl),ss(-50,-54,LA)*.6); c=mix(c,hx('#f4faff'),ice); c=mix(c,np.array([255,255,255],'f'),ss(2.6,3.2,H+.35*(n3-.5)+.012*np.clip(al-35,0,30)))
    c=mix(c,hx('#efe0b8'),ss(.42,.1,ins)*(1-ice)*.95)
    lt=.62+.62*np.clip(lam,0,1.2); c=c*lt[...,None]*(1-.42*sh)[...,None]+np.array([0,8,26],'f')*(sh*.5)[...,None]
    sea=mix(np.broadcast_to(hx('#9fe0dc'),X.shape+(3,)),hx('#46b2cf'),ss(.2,2.2,out+1.2*(n1-.5))); sea=mix(sea,hx('#2783bd'),ss(1.2,7,out+4*(n1-.5))); sea=mix(sea,hx('#1a5d9f'),ss(6,34,out+16*(n1-.5))); sea=sea*(.90+.20*n1+.14*(n2-.5))[...,None]; rg=1-np.abs(noise(X*.55+31,Y*1.5+7,.5,4)*2-1); sea=sea+(ss(.90,1,rg)*ss(.42,.62,n1)*34)[...,None]; sea=mix(sea,hx('#eef8f5'),ss(.34,.1,out)*.85); sea=sea+((ss(.12,.0,np.abs(out-.62-.12*(n2-.5)))*46))[...,None]
    nav=nd.shift(land,(S*.42,S*.34),order=1); sea=sea*(1-.34*nd.gaussian_filter(nav,S*.12))[...,None]
    A=mix(sea,c,land); img=Image.fromarray(np.clip(A,0,255).astype('uint8')).convert('RGBA')
    # ağaçlar: yalnızca yeşil alanlarda, eğik bakışla
    sh0=Image.open(sys.argv[1]).convert('RGBA'); sh0=ImageEnhance.Color(sh0).enhance(.72); cell=[sh0.crop((i%6*240,i//6*240,i%6*240+240,i//6*240+240)) for i in range(9)]; bb=[c.getbbox() for c in cell]; cell=[c.crop(b) for c,b in zip(cell,bb)]
    R=np.random.RandomState(5); N=int(WW*HH*TQ); px,py=R.uniform(0,WW,N),R.uniform(0,HH,N); kk=R.rand(N); T=[]
    for x,y,u in zip(px,py,kk):
        i,j=int((x-bx)*S),int((y-by)*S)
        if not(0<=i<w and 0<=j<h): continue
        if land[j,i]<.9 or ins[j,i]<.7 or des[j,i]>.12 or dry[j,i]>.42 or H[j,i]>.95 or n1[j,i]<.40+.12*u: continue
        a=LA[j,i]; k=3 if ice[j,i]>.35 else 0 if a>50 or H[j,i]>.7 or (abs(a)>32 and u<.4) else 2 if abs(a)<16 and u<.45 else 1
        if ice[j,i]>.8: continue
        T.append((y,x,k,TS*(.75+.5*((u*97)%1))))
    for y,x,q,u in PK:
        i,j=int((x-bx)*S),int((y-by)*S)
        if not(0<=i<w and 0<=j<h) or land[j,i]<.9 or ins[j,i]<TS*.22: continue
        dr=des[j,i]>.3 or (dry[j,i]>.3 and q<.7) or q<.5 or (abs(LA[j,i])<14 and q<.85); T.append((y+TS*.12,x,(7 if u<.5 else 8) if dr else 4+int(u*2.99),TS*(.85+.95*q)*(.8+.4*((u*37)%1))))
    T.sort(); sd=Image.new('L',img.size,0); dd=ImageDraw.Draw(sd)
    for y,x,k,z in T: a,b=(x-bx)*S,(y-by)*S; dd.ellipse((a-z*S*.16,b-z*S*.13,a+z*S*.6,b+z*S*.17),fill=95)
    img.paste(Image.new('RGBA',img.size,(8,50,60,255)),(0,0),sd.filter(ImageFilter.GaussianBlur(S*.07)))
    ca={}
    for y,x,k,z in T:
        hh=max(4,round(z*S)); 
        if (k,hh) not in ca: ca[k,hh]=cell[k].resize((max(2,round(cell[k].width*hh/cell[k].height)),hh),Image.LANCZOS)
        t=ca[k,hh]; img.alpha_composite(t,(max(0,min(w-t.width,round((x-bx)*S-t.width/2))),max(0,min(h-t.height,round((y-by)*S-t.height*.94)))))
    print(w,h,len(T)); return img
img=draw(0,0,WW,HH,4,2.5,.05) if '1' in sys.argv[4:] or len(sys.argv)<5 else None
if img:      # dört kenar yumuşakça açık denize karışır: arkasında okyanus dokusu (deniz.webp) sürer
    w,h=img.size; u=np.minimum(np.arange(w),np.arange(w)[::-1]).astype('f'); v=np.minimum(np.arange(h),np.arange(h)[::-1]).astype('f'); img.putalpha(Image.fromarray((ss(0,230,u)[None,:]*ss(0,190,v)[:,None]*255).astype('uint8'))); img.save(sys.argv[2],quality=78,alpha_quality=70,method=5)
if '2' in sys.argv[4:] or len(sys.argv)<5:
    bx,by,bw,bh=462,128,178,144; e=draw(bx,by,bw,bh,15,1.9,.32); w,h=e.size; f=15*7; u=np.minimum(np.arange(w),np.arange(w)[::-1]);v=np.minimum(np.arange(h),np.arange(h)[::-1]); a=(ss(0,f,u.astype('f'))[None,:]*ss(0,f,v.astype('f'))[:,None]*255).astype('uint8'); e.putalpha(Image.fromarray(a)); e.save(sys.argv[3],quality=74,method=5)
