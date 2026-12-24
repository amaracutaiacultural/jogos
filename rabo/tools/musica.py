"""Baião original sintetizado (zabumba, triângulo e sanfona). uso: python3 musica.py"""
import numpy as np,wave,subprocess,os
R=32000;bpm=104;b=60/bpm;bars=16;N=int(R*b*2*bars);mix=np.zeros(N+R);rng=np.random.default_rng(3)
def put(t,x,v=1):
    i=int(t*R);x=x[:max(0,len(mix)-i)];mix[i:i+len(x)]+=x*v
def env(n,a,d):
    t=np.arange(n)/R;return np.minimum(t/a,1)*np.exp(-t/d)
def zab(open_=True):
    n=int(R*.35);t=np.arange(n)/R;f=62+60*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(f)/R)*env(n,.002,.13 if open_ else .05)
def bacalhau():
    n=int(R*.07);x=rng.standard_normal(n);x=np.diff(x,prepend=0);return x*env(n,.001,.015)
def tri(open_):
    n=int(R*(.25 if open_ else .06));t=np.arange(n)/R
    return sum(np.sin(2*np.pi*f*t)*a for f,a in ((4100,.5),(5530,.35),(7280,.25),(9100,.15)))*env(n,.001,.09 if open_ else .018)
def san(m,dur):
    n=int(R*dur);t=np.arange(n)/R;f=440*2**((m-69)/12);x=0
    for det in (.997,1.004):
        for h in range(1,9):x=x+np.sin(2*np.pi*f*det*h*t)/h**1.25
    e=np.minimum(t/.03,1)*np.minimum((dur-t)/.05,1);return x*e*(1+.08*np.sin(2*np.pi*5.5*t))*.3
# mixolídio em sol: A A B A
chords={"G":[55,59,62],"C":[55,60,64],"D":[54,57,62],"F":[53,57,60]}
prog="G G C G G G D G C C G G D F G G".split()
A=[[74,74,76,77,76,74],[71,74,71,69,67],[72,72,74,76,72,69],[71,69,67,None,67]]
B=[[76,79,76,72],[77,76,74,71,74],[74,78,81,78],[77,76,74,72,71,69,67]]
rit={4:[.5,.5,.5,.5],5:[.75,.25,.5,.25,.25],6:[.5,.25,.25,.5,.25,.25],7:[.25]*6+[.5]}
mel=[A[0],A[1],A[2],A[3],A[0],A[1],B[2],A[3],A[2],B[0],A[1],A[3],B[2],B[1],B[3],A[3]]
for bar in range(bars):
    t0=bar*2*b
    for off,o in ((0,1),(.75,0),(1.0,1)):put(t0+off*b,zab(o),.9 if o else .5)
    for off in (.5,1.5):put(t0+off*b,bacalhau(),.25)
    for k in range(8):put(t0+k*.25*b,tri(k%4==2),.11 if k%4==2 else .07)
    for off in (.5,.75,1.5):
        for m in chords[prog[bar]]:put(t0+off*b,san(m,b*.22),.07)
    put(t0,san(chords[prog[bar]][0]-12,b*.7),.14);put(t0+.75*b,san(chords[prog[bar]][0]-12,b*.25),.1)
    notes=mel[bar];d=rit.get(len(notes),[2/len(notes)]*len(notes));d=np.array(d)*2/sum(d);t=t0
    for m,l in zip(notes,d):
        if m:put(t,san(m,l*b*.92),.22)
        t+=l*b
mix[:R]+=mix[N:N+R];mix=mix[:N];mix/=np.abs(mix).max()/.85
with wave.open("/tmp/m.wav","wb") as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes())
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets","music","baiao.mp3")
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/m.wav","-b:a","64k",out],check=True)
