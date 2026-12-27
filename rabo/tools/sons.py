"""Sintetiza as músicas por mapa (normal e tensa), os ambientes e as variações de impacto do Rabo Solto.
Tudo é gerado aqui, por conta: nenhum arquivo de terceiros entra. uso: python3 sons.py   (precisa de numpy e ffmpeg)"""
import numpy as np,wave,subprocess,os
R=32000
AQUI=os.path.dirname(os.path.abspath(__file__));A=os.path.join(AQUI,"..","assets")
rng=np.random.default_rng(7)
def seg(d):return np.arange(int(R*d))/R
def env(t,a,d):return np.minimum(t/a,1)*np.exp(-t/d)
def ruido(n):return rng.standard_normal(n)
def passa(x,lo=None,hi=None):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);m=np.ones_like(f)
    if lo:m*=1/(1+(lo/np.maximum(f,1))**4)
    if hi:m*=1/(1+(f/hi)**4)
    return np.fft.irfft(F*m,len(x))
def hz(m):return 440*2**((m-69)/12)
def grava(nome,x,q="48k",pico=.85,rate=32000):
    x=x/max(1e-9,np.abs(x).max())*pico
    if "/amb_" in nome:x=np.clip(x*(.0158/max(1e-9,np.sqrt((x**2).mean()))),-.9,.9)   # fundo discreto: -36 dB de média
    with wave.open("/tmp/_s.wav","wb") as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype("<i2").tobytes())
    os.makedirs(os.path.dirname(os.path.join(A,nome)),exist_ok=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/_s.wav","-ac","1","-ar",str(rate),"-codec:a","libmp3lame","-b:a",q,os.path.join(A,nome)],check=True)

# ---------- instrumentos ----------
def surdo(d=.35):t=seg(d);f=55+55*np.exp(-t*28);return np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.002,.13)
def caixa(d=.14):t=seg(d);return passa(ruido(len(t)),900,7000)*env(t,.001,.035)+.4*np.sin(2*np.pi*190*t)*env(t,.001,.04)
def chocalho(d=.07):t=seg(d);return passa(ruido(len(t)),5000)*env(t,.006,.018)
def bloco(f=880,d=.09):t=seg(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.7*t))*env(t,.001,.02)
def triangulo(aberto):t=seg(.25 if aberto else .06);return sum(np.sin(2*np.pi*f*t)*a for f,a in((4100,.5),(5530,.35),(7280,.25)))*env(t,.001,.09 if aberto else .018)
def corda(m,d,brilho=.996):
    n=int(R*d);p=max(2,int(R/hz(m)));buf=list(rng.uniform(-1,1,p));out=np.empty(n)
    for i in range(n):
        v=buf[i%p];out[i]=v;buf[i%p]=brilho*.5*(v+buf[(i+1)%p])
    return out*np.minimum((d-seg(d)[:n])/.03,1)
def sopro(m,d,vib=.006):
    t=seg(d);f=hz(m)*(1+vib*np.sin(2*np.pi*5.2*t)*np.minimum(t/.2,1));ph=2*np.pi*np.cumsum(f)/R
    return (np.sin(ph)+.28*np.sin(2*ph)+.14*np.sin(3*ph)+.04*passa(ruido(len(t)),1500,5000))*np.minimum(t/.04,1)*np.minimum((d-t)/.06,1)
def sanfona(m,d):
    t=seg(d);x=0
    for det in(.997,1.004):
        for h in range(1,8):x=x+np.sin(2*np.pi*hz(m)*det*h*t)/h**1.25
    return x*.3*np.minimum(t/.03,1)*np.minimum((d-t)/.05,1)
def sino(m,d=1.4):t=seg(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t/dc) for k,a,dc in((1,1,.6),(2.01,.45,.35),(3.02,.2,.18),(4.2,.12,.1)))*np.minimum(t/.003,1)
def colchao(m,d):
    t=seg(d);x=sum(np.sin(2*np.pi*hz(m)*k*t+k) for k in(1,1.003,2.001))
    return x*np.minimum(t/(d*.3),1)*np.minimum((d-t)/(d*.3),1)*.33
def baixo(m,d):t=seg(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*env(t,.006,d*.7)*np.minimum((d-t)/.03,1)

# ---------- músicas: (bpm, acordes, melodia, levada) ----------
def acorde(raiz,tipo):return [raiz+i for i in {"M":(0,4,7),"m":(0,3,7),"7":(0,4,10),"sus":(0,5,7),"m7":(0,3,10)}[tipo]]
TEMAS={
 # nome: bpm, tempos por compasso, acordes (um por compasso), escala, instrumento, semente
 "urbano":   (100,4,[(45,"m7"),(50,"m7"),(43,"7"),(48,"M")]*2,[0,3,5,7,10],"sopro",11),
 "noite":    (84,4,[(40,"m"),(48,"M"),(50,"M"),(47,"m")]*2,[0,2,3,7,8],"sopro",23),
 "choro":    (112,4,[(48,"M"),(45,"7"),(50,"m"),(43,"7")]*2,[0,2,4,7,9,11],"corda",31),
 "bossa":    (92,4,[(48,"M"),(50,"m7"),(45,"m7"),(43,"7")]*2,[0,2,4,7,9],"sopro",43),
 "quadrilha":(126,4,[(43,"M"),(43,"M"),(50,"7"),(43,"M")]*2,[0,2,4,7,9],"sanfona",59),
 "caverna":  (72,4,[(38,"m"),(39,"M"),(38,"m"),(36,"sus")],[0,1,3,7,8],"sino",61),
 "serra":    (96,3,[(50,"M"),(47,"m"),(43,"M"),(45,"sus")]*2,[0,2,4,7,9],"sino",71),
 "viola":    (88,4,[(45,"M"),(43,"M"),(45,"M"),(40,"7")]*2,[0,2,4,7,10],"corda",83),
 "lua":      (76,4,[(48,"M"),(46,"M"),(41,"M"),(43,"sus")],[0,2,4,6,9],"sino",97),
}
def musica(nome,tensa):
    bpm,tpc,acs,escala,inst,sem=TEMAS[nome];g=np.random.default_rng(sem)
    if tensa:bpm=round(bpm*1.14)
    b=60/bpm;N=int(round(R*b*tpc*len(acs)));mix=np.zeros(N)
    def poe(t,x,v):
        i=int(t*R)%N;n=len(x)
        while n>0:
            k=min(n,N-i);mix[i:i+k]+=x[len(x)-n:len(x)-n+k]*v;n-=k;i=0   # a cauda dá a volta: o laço fica sem emenda
    calmo=nome in("caverna","lua")
    frase=[[(float(k),int(g.integers(0,len(escala)*2))) for k in np.arange(0,tpc,.5) if g.random()<(.22 if calmo else .5)] for _ in range(2)]
    for c,(raiz,tipo) in enumerate(acs):
        t0=c*tpc*b;notas=acorde(raiz,tipo)
        poe(t0,baixo(raiz-(0 if raiz>44 else -12)-12,b*1.4),.5)
        if tpc==4:poe(t0+2*b,baixo(raiz-5,b*1.1),.38)
        # melodia: duas frases que se respondem, variando no último compasso
        for k,grau in frase[c%2]:
            if c%4==3 and k>=tpc-1:grau=0
            m=raiz+24+escala[grau%len(escala)]+12*(grau//len(escala))-(12 if inst=="sanfona" else 0)
            d=b*(1.6 if calmo else .55);f={"sopro":sopro,"corda":corda,"sanfona":sanfona,"sino":sino}[inst]
            poe(t0+k*b,f(m,d) if inst!="sino" else sino(m,b*2),.2 if inst!="corda" else .3)
        if calmo:
            for m in notas:poe(t0,colchao(m+12,tpc*b*1.2),.16)
            poe(t0+1.5*b,bloco(1300 if nome=="caverna" else 2100,.2),.07)
            continue
        for k in range(tpc):
            t=t0+k*b
            if nome in("urbano","quadrilha","choro"):
                poe(t,surdo(),.5 if k%2==0 else .34)
                poe(t+b*.5,caixa(),.2 if nome!="choro" else .1)
                for s in range(4):poe(t+s*b/4,chocalho(),.07 if s!=2 else .12)
                if nome=="quadrilha":poe(t,triangulo(False),.1);poe(t+b*.75,triangulo(True),.09)
            elif nome=="bossa":
                if k%2==0:poe(t,surdo(),.3)
                for s in(0,1):poe(t+s*b/2,chocalho(),.06)
                poe(t+(.0 if k%2==0 else .5)*b,bloco(760),.13)
            elif nome=="noite":
                poe(t,surdo(.5),.55 if k==0 else .2)
                if k==3:
                    for s in range(3):poe(t+s*b/3,caixa(),.1+s*.05)
            elif nome=="serra":
                poe(t,sino(notas[k%3]+24,1.0),.07);poe(t,chocalho(.05),.04)
            elif nome=="viola":
                for s,m in enumerate(notas):poe(t+s*b/3,corda(m+12,b*.9),.22)
                if k%2==0:poe(t,surdo(),.26)
        for k in range(1,tpc*2,2):
            for m in notas:poe(t0+k*b/2,corda(m+12,b*.35,.99) if nome!="quadrilha" else sanfona(m+12,b*.3),.07 if nome not in("viola","serra") else 0)
    if tensa:  # fim de partida: surdo dobrado, caixa correndo e um zumbido grave
        for i in range(int(len(acs)*tpc*2)):
            t=i*b/2;poe(t,surdo(.22),.42 if i%2==0 else .2);poe(t+b/4,caixa(),.09+.05*(i%8)/8)
        for c,(raiz,tipo) in enumerate(acs):poe(c*tpc*b,colchao(raiz+1 if c%4==3 else raiz,tpc*b*1.3),.22)
    grava("music/%s%s.mp3"%(nome,"_tensa" if tensa else ""),np.tanh(mix*.9),"48k",.8)

def baiao_tenso():
    b=60/120;N=int(R*b*2*16);mix=np.zeros(N)
    def poe(t,x,v):
        i=int(t*R)%N;k=min(len(x),N-i);mix[i:i+k]+=x[:k]*v;mix[:len(x)-k]+=x[k:]*v
    mel=[67,71,74,77,76,74,72,71,67,71,74,79,77,74,71,72]
    for c in range(16):
        t=c*2*b
        for k,v in((0,.7),(.75,.45),(1,.6),(1.5,.4),(1.75,.45)):poe(t+k*b,surdo(.25),v)
        for k in range(8):poe(t+k*b/4,triangulo(k%4==2),.12);poe(t+k*b/4+b/8,caixa(),.07)
        poe(t,sanfona(mel[c]-12,b*.9),.28);poe(t+b,sanfona(mel[(c+1)%16]-12,b*.45),.24);poe(t+1.5*b,sanfona(mel[(c+3)%16]-12,b*.4),.22)
        poe(t,baixo(43 if c%4<2 else 41,b*.8),.5);poe(t+b,baixo(50 if c%4<2 else 48,b*.6),.4)
    grava("music/baiao_tensa.mp3",np.tanh(mix*.9),"48k",.8)

# ---------- ambientes: laços de 14 s, com a emenda cruzada ----------
def laco(x,f=1.0):
    n=int(R*f);r=np.linspace(0,1,n);y=x[:-n].copy();y[:n]=x[:n]*r+x[-n:]*(1-r);return y
def base(d=15):return np.zeros(int(R*d))
def salpica(x,som,vezes,v0,v1):
    for _ in range(vezes):
        s=som();i=int(rng.uniform(0,len(x)-len(s)));x[i:i+len(s)]+=s*rng.uniform(v0,v1)
def lento(n,periodos,fase=0):return .5+.5*np.sin(2*np.pi*periodos*np.arange(n)/n+fase)
def gota():
    t=seg(.18);f=rng.uniform(700,1500)*(1+t*5);return np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.002,.035)
def eco(x):
    for d,g in((.19,.4),(.37,.22),(.61,.12)):
        k=int(R*d);x[k:]+=x[:-k]*g
    return x
def grilo():
    t=seg(.5);f=rng.uniform(3900,4700);return np.sin(2*np.pi*f*t)*(np.sin(2*np.pi*31*t)>0)*(np.sin(2*np.pi*4*t)>0)*np.minimum((.5-t)/.05,1)*np.minimum(t/.02,1)
def buzina():
    t=seg(.35);f=rng.choice([350,420,480]);return passa((np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.26*t))*np.minimum(t/.03,1)*np.minimum((.35-t)/.05,1),None,1200)
def bip():
    t=seg(.12);return np.sin(2*np.pi*rng.choice([880,1175,1568])*t)*env(t,.005,.05)
def cigarra():
    t=seg(1.6);return passa(ruido(len(t)),4200,6500)*(.6+.4*np.sin(2*np.pi*46*t))*np.minimum(t/.5,1)*np.minimum((1.6-t)/.5,1)
def ambientes():
    x=base();n=len(x);x+=passa(ruido(n),120,1400)*(.15+.85*lento(n,2)**3);x+=passa(ruido(n),2500,7000)*.12*lento(n,2,-.8)**4;grava("audio/amb_praia.mp3",laco(x),"40k",.6)
    x=base();x+=passa(ruido(len(x)),None,500)*.05;salpica(x,grilo,60,.04,.14);grava("audio/amb_noite.mp3",laco(x),"40k",.55)
    x=base();x+=passa(ruido(len(x)),30,160)*.5;salpica(x,gota,26,.1,.5);grava("audio/amb_caverna.mp3",laco(eco(x)),"40k",.6)
    x=base();n=len(x);x+=passa(ruido(n),200,900)*(.3+.7*lento(n,3)**2);x+=passa(ruido(n),900,2000)*.3*lento(n,5,1)**5;grava("audio/amb_vento.mp3",laco(x),"40k",.55)
    x=base();n=len(x);x+=passa(ruido(n),200,800)*.18*(.4+.6*lento(n,2));salpica(x,cigarra,9,.05,.16);grava("audio/amb_sertao.mp3",laco(x),"40k",.5)
    x=base();n=len(x);x+=passa(ruido(n),40,450)*(.5+.3*lento(n,4));salpica(x,buzina,4,.05,.14);grava("audio/amb_cidade.mp3",laco(x),"40k",.55)
    x=base();t=seg(15);x+=.05*np.sin(2*np.pi*100*t)+passa(ruido(len(x)),None,250)*.06;salpica(x,gota,9,.1,.3);salpica(x,lambda:bloco(rng.uniform(1800,2600),.25),6,.04,.1);grava("audio/amb_cozinha.mp3",laco(x),"40k",.5)
    x=base();t=seg(15);x+=.2*np.sin(2*np.pi*55*t)+.1*np.sin(2*np.pi*82.5*t)*lento(len(x),2)+passa(ruido(len(x)),None,200)*.1;salpica(x,bip,8,.03,.08);grava("audio/amb_lua.mp3",laco(eco(x)),"40k",.45)

# ---------- variações de impacto ----------
def impactos():
    def golpe(f0,dec,corpo,estalo,d=.3):
        t=seg(d);f=f0*(.45+.55*np.exp(-t*40))
        return corpo*np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.001,dec)+estalo*passa(ruido(len(t)),1200,6000)*env(t,.001,.018)
    for i,(f0,dec,c,e) in enumerate(((240,.06,1,.7),(160,.09,1,.45),(330,.04,.8,1.0)),2):
        grava("audio/impacto%d.mp3"%i,golpe(f0,dec,c,e),"64k",.85,44100)
    for i,(grave,dur) in enumerate(((70,1.1),(95,.8)),2):
        t=seg(dur);f=grave*(.5+.5*np.exp(-t*9))
        x=np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.002,dur*.28)+passa(ruido(len(t)),80,2200)*env(t,.001,dur*.2)*.9+passa(ruido(len(t)),2500)*env(t,.001,.04)*.5
        for _ in range(18):
            k=int(rng.uniform(.08,.6)*dur*R);s=passa(ruido(int(R*.03)),800,5000)*env(seg(.03),.001,.008);x[k:k+len(s)]+=s[:len(x)-k]*rng.uniform(.15,.5)
        grava("audio/explosao%d.mp3"%i,np.tanh(x*1.6),"64k",.9,44100)
    x=base(.55);salpica(x,lambda:golpe(rng.uniform(150,420),.03,.7,.9,.12),9,.3,1);grava("audio/tijolo2.mp3",x,"64k",.8,44100)
    t=seg(.7);x=passa(ruido(len(t)),300,3500)*env(t,.012,.16);salpica(x,gota,10,.05,.3);grava("audio/agua2.mp3",x,"64k",.8,44100)
    t=seg(.2);f=520*(1-t*1.6);grava("audio/quica2.mp3",np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.001,.05),"64k",.7,44100)

if __name__=="__main__":
    for n in TEMAS:
        for tensa in(False,True):musica(n,tensa)
    baiao_tenso();ambientes();impactos()
