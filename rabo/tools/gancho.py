"""Ícone e sons da Língua-Gancho, gerados por conta (nenhum arquivo de terceiros). uso: python3 gancho.py"""
import numpy as np,wave,subprocess,os
from PIL import Image,ImageDraw
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets")
# ---------- ícone: língua enrolada em gancho, com a ventosa na ponta ----------
N=1024
def curva(p0,p1,p2,p3,n=160):
    t=np.linspace(0,1,n)[:,None];return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3
pts=np.vstack([curva(*map(np.array,([150,890],[520,960],[220,520],[480,470]))),curva(*map(np.array,([480,470],[760,410],[900,560],[800,220])))])
im=Image.new("RGBA",(N,N),(0,0,0,0));d=ImageDraw.Draw(im)
def traco(cor,extra,dx=0,dy=0,esc=1.0):
    for i,(x,y) in enumerate(pts):
        r=(96-44*i/len(pts))*esc+extra;d.ellipse([x+dx-r,y+dy-r,x+dx+r,y+dy+r],fill=cor)
def bola(x,y,r,cor):d.ellipse([x-r,y-r,x+r,y+r],fill=cor)
X,Y=pts[-1]
traco((41,16,34,255),30);bola(X,Y,150,(41,16,34,255))
traco((214,58,112,255),0);bola(X,Y,120,(214,58,112,255))
traco((255,111,156,255),0,-10,-12,.74);bola(X-10,Y-12,96,(255,111,156,255))
traco((255,190,212,255),0,-30,-34,.2);bola(X-42,Y-46,30,(255,230,240,255))
for x,y,r in((600,250,30),(945,360,24),(690,80,22)):
    bola(x,y,r+16,(41,16,34,255));bola(x,y,r,(175,232,255,255))
im.resize((128,128),Image.LANCZOS).save(os.path.join(A,"weapons","31.webp"),quality=92)
# ---------- sons ----------
R=32000;rng=np.random.default_rng(31)
def seg(d):return np.arange(int(R*d))/R
def passa(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
def grava(nome,x):
    x=x/np.abs(x).max()*.85;tmp=os.path.join("/tmp","_g.wav")
    with wave.open(tmp,"wb") as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",tmp,"-codec:a","libmp3lame","-b:a","48k",os.path.join(A,"audio",nome)],check=True)
# "fiu" elástico subindo e o "plec" molhado da ventosa
t=seg(.34);f=260+900*(t/.34)**2;x=np.sin(2*np.pi*np.cumsum(f)/R)*np.minimum(t/.01,1)*(t<.16)*(1-t/.2).clip(0)
q=np.maximum(t-.13,0);x+=(t>=.13)*(passa(rng.standard_normal(len(t)),500,3500)*np.exp(-q/.025)*.9+np.sin(2*np.pi*np.cumsum(420*np.exp(-q*14)+90)/R)*np.exp(-q/.06))
grava("gancho.mp3",x)
# soltar: estalo de elástico e vento
t=seg(.42);x=np.sin(2*np.pi*np.cumsum(210+160*np.sin(2*np.pi*22*t)*np.exp(-t*9))/R)*np.exp(-t/.09)
x+=passa(rng.standard_normal(len(t)),700,4200)*np.sin(np.pi*t/.42)**2*.55
grava("solta.mp3",x)
