"""Gera assets/voices/ a partir de client/falas.js com Piper. uso: python3 vozes.py /tmp/voz"""
import sys,os,re,json,wave,subprocess
from piper import PiperVoice,SynthesisConfig
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");O=R+"/assets/voices/"
js=open(R+"/client/falas.js",encoding="utf-8").read()
F={c:json.loads(v) for c,v in re.findall(r"^ (\w+):(\[.*?\])",js,re.M)}
P=json.loads(re.search(r"window\.FRASES=(\[.*?\]);",js).group(1))
# (modelo, altura, duração): bem exagerado, para soar de desenho
V={"zuleica":("faber",1.72,.95),"tonho":("jeff",1.55,.95),"pipoca":("faber",1.98,.84),"gertrudes":("cadu",1.82,1.1),"biju":("jeff",1.9,.9),"osvaldo":("cadu",1.66,1.02)}
M={}
def fala(c,nome,texto):
    v,alt,dur=V[c];M.setdefault(v,PiperVoice.load(f"{sys.argv[1]}/pt_BR-{v}-medium.onnx"))
    with wave.open("/tmp/v.wav","wb") as w:M[v].synthesize_wav(texto,w,syn_config=SynthesisConfig(length_scale=dur*alt,noise_scale=.95,noise_w_scale=1.15))
    r=wave.open("/tmp/v.wav").getframerate()
    fx=f"asetrate={int(r*alt)},aresample=44100"+(",vibrato=f=7:d=0.25" if c in("osvaldo","gertrudes") else "")+",acompressor=threshold=-18dB:ratio=3,volume=1.7,alimiter=limit=.95"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/v.wav","-af",fx,"-ac","1","-ar","32000","-codec:a","libmp3lame","-q:a","7",O+nome+".mp3"],check=True)
NOMES=["ataque0","ataque1","ataque2","ataque3","dano0","dano1","dano2","dano3","rabo"]
for c in V:
    for k,t in zip(NOMES,F[c]):fala(c,f"{c}_{k}",t)
    for i,t in enumerate(P):fala(c,f"{c}_f{i}",t)
    fala(c,c+"_agua","Eu não sei nadar, socorro!");fala(c,c+"_vitoria","É campeão! O quintal é nosso!")
