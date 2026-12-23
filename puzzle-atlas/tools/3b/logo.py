# python logo.py <figtree.ttf> <çıktı.png> — GLOBI beyaz, X turkuaz; lacivert gövdeli 3B yazı
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ortak import *
F=sys.argv[1]; s=reset(1200,330,64); r=root(0,0,14,0,0); dy=8
def word(t,x,c1,c2,sp=1.0):
    top=mat(c1,.2,0,.8); side=mat(c2,.35,0,.5)
    text(t,F,100,side,r,(x,dy-3,-9),20,2.2,.2,3.2,sp); text(t,F,100,top,r,(x,dy,4),9,3,.2,.2,sp)
word('GLOBI',-30,'#ffffff','#0b3f86'); word('X',134,'#12d6c8','#06707f')
world('#ffffff','#7fb2ee',.85); sun((-.4,.75,.8),1.75,20); sun((.6,.2,.7),.8,40,(.8,.9,1)); ortho(384); render(sys.argv[2])
