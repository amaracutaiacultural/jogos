"""Junta os renders e downloads em assets/. uso: python3 montar.py /tmp  (ver CREDITS.md)"""
import sys,os,glob,subprocess,wave,json
from PIL import Image,ImageFilter,ImageEnhance
T=sys.argv[1];D=T+"/dl";A=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets")
for d in ("characters","backgrounds","terrain","weapons","vfx","audio","voices"):os.makedirs(f"{A}/{d}",exist_ok=True)
FR=["idle","blink","aim","semrabo"]+["walk%d"%i for i in range(6)]
def outline(im,px=5):
    a=im.getchannel("A");big=a.filter(ImageFilter.MaxFilter(px)).filter(ImageFilter.GaussianBlur(.7))
    o=Image.new("RGBA",im.size,(30,14,32,0));o.putalpha(big);o.alpha_composite(im);return o
for c in ["zuleica","tonho","pipoca","gertrudes","biju","osvaldo"]:
    sh=Image.new("RGBA",(200*len(FR),200))
    for i,f in enumerate(FR):sh.paste(outline(Image.open(f"{T}/frames/{c}_{f}.png").convert("RGBA"),7).resize((200,200),Image.LANCZOS),(i*200,0))
    sh.save(f"{A}/characters/{c}.webp",quality=90,method=6)
Image.open(T+"/bg/ceu.png").convert("RGB").filter(ImageFilter.GaussianBlur(5)).resize((1536,768)).save(A+"/backgrounds/ceu.webp",quality=84)
m=Image.open(T+"/bg/meio.png").convert("RGBA");r,g,b,a=m.split();rgb=Image.merge("RGB",(r,g,b)).filter(ImageFilter.GaussianBlur(1.1))
rgb=Image.blend(rgb,Image.new("RGB",m.size,(190,200,215)),.14);rgb.putalpha(a);rgb.resize((1600,800)).save(A+"/backgrounds/meio.webp",quality=86)
Image.open(T+"/bg/frente.png").convert("RGBA").filter(ImageFilter.GaussianBlur(3)).resize((1280,640)).save(A+"/backgrounds/frente.webp",quality=82)
for n,src,br,sat in (("tijolo","red_brick_03",1.3,1.25),("terra","brown_mud_leaves_01",1.05,1.1),("madeira","wood_planks_dirt",1.15,1.15)):
    im=Image.open(f"{D}/{src}.jpg").convert("RGB").resize((512,512));im=ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(br)).enhance(sat);im.save(f"{A}/terrain/{n}.webp",quality=86)
sh=Image.new("RGBA",(192*16,192))
for f in range(16):sh.paste(Image.open(f"{T}/fx/boom{f:02d}.png").convert("RGBA"),(f*192,0))
sh.save(A+"/vfx/explosao.webp",quality=86)
for i in range(9):outline(Image.open(f"{T}/fx/ic{i}.png").convert("RGBA"),5).save(f"{A}/weapons/{i}.webp",quality=92)
P=D+"/x_kenney_particlePack/PNG/"
for n,s,col in (("fumaca","smoke_07",(120,100,96)),("poeira","smoke_04",(205,160,125)),("clarao","light_01",(255,225,150)),("faisca","spark_04",(255,200,90)),("marca","scorch_02",(25,12,10))):
    a=Image.open(P+s+".png").convert("L").resize((128,128));o=Image.new("RGBA",(128,128),col+(0,));o.putalpha(a);o.save(f"{A}/vfx/{n}.webp",quality=88)
def ff(args):subprocess.run(["ffmpeg","-y","-loglevel","error"]+args,check=True)
def mp3(src,dst,filt="anull",q="6"):ff(["-i",src,"-af",filt,"-ac","1","-ar","44100","-codec:a","libmp3lame","-q:a",q,dst])
S=D+"/x_100-CC0-SFX_0/";W=D+"/x_water-splash-slime-sfx/";O=A+"/audio/"
ff(["-i",S+"explosion.ogg","-i",S+"slam_01.ogg","-i",S+"explosion.ogg","-filter_complex",
    "[0]volume=1.3[a];[1]volume=.9[b];[2]asetrate=22050,aresample=44100,lowpass=f=220,volume=2.2[c];[a][b][c]amix=inputs=3:normalize=0,aecho=.8:.6:90|160:.25|.12,alimiter=limit=.95","-ac","1","-codec:a","libmp3lame","-q:a","5",O+"explosao.mp3"])
for dst,src in (("impacto","hit_01"),("quica","wooden_01"),("tijolo","slam_03"),("ceramica","pot_01"),("pulo","spring_02"),("tiro","shot_01"),("lingua","plop_01"),("chinelo","slam_05"),("sumico","bell_01"),("selecao","switch_01"),("vitoria","gong_01")):
    mp3(S+src+".ogg",O+dst+".mp3")
mp3(W+"splash_03.ogg",O+"agua.mp3")
ff(["-ss","3","-t","24","-i",D+"/birds.wav","-af","afade=t=in:d=1,afade=t=out:st=23:d=1","-ac","1","-ar","32000","-codec:a","libmp3lame","-b:a","48k",O+"ambiente.mp3"])
# vozes (Piper, modelos CC0 pt-BR) — timbre por personagem
V={"zuleica":("faber",1.32,.95),"tonho":("jeff",.92,1.0),"pipoca":("faber",1.55,.85),"gertrudes":("cadu",1.12,1.15),"biju":("jeff",1.38,.95),"osvaldo":("cadu",1.0,.95)}
F={"zuleica":{"ataque":["Segura essa, miserável!","Respeita o meu quintal!"],"dano":["Aí você me quebra!","Tá doido, é?!"]},
 "tonho":{"ataque":["Hoje eu tô impossível!","Toma lhe!"],"dano":["Eita, desgraça!","Que paulada foi essa?!"]},
 "pipoca":{"ataque":["Lá vai pedrada!","Receba!"],"dano":["Misericórdia!","Ai, ai, ai!"]},
 "gertrudes":{"ataque":["Sai da frente, criatura!","Vai dar ruim pra você."],"dano":["Ô, trem ruim!","Vixe Maria!"]},
 "biju":{"ataque":["Chupa essa manga!","Toma, bobão!"],"dano":["Foi o vento!","Isso fazia parte do plano!"]},
 "osvaldo":{"ataque":["Finge que não viu!","É agora, meu Deus!"],"dano":["Eu tenho família!","Chama a mãe!"]}}
RABO=["Perdi foi o rabo!","Depois cresce outro!","Meu rabinho!"];AGUA="Eu não sei nadar!";VIT="O quintal é nosso!"
from piper import PiperVoice,SynthesisConfig
voices={}
for c,(v,pitch,length) in V.items():
    voices.setdefault(v,PiperVoice.load(f"{T}/voz/pt_BR-{v}-medium.onnx"))
    lines={"ataque0":F[c]["ataque"][0],"ataque1":F[c]["ataque"][1],"dano0":F[c]["dano"][0],"dano1":F[c]["dano"][1],"rabo":RABO[list(V).index(c)%3],"agua":AGUA,"vitoria":VIT}
    for k,t in lines.items():
        with wave.open("/tmp/v.wav","wb") as w:voices[v].synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=length*pitch,noise_scale=.8,noise_w_scale=1.0))
        rate=wave.open("/tmp/v.wav").getframerate()
        mp3("/tmp/v.wav",f"{A}/voices/{c}_{k}.mp3",f"asetrate={int(rate*pitch)},aresample=44100,acompressor=threshold=-18dB:ratio=3,volume=1.6,alimiter=limit=.95","7")
