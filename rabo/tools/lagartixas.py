"""Seis lagartixas com silhueta própria e um quadro para cada ação (arte original, Blender).
uso: python3 lagartixas.py pasta_saida [lista,de,lagartixas] [lista,de,quadros]
Grava PNGs em pasta_saida, junta em ../assets/characters/*.webp e atualiza a tabela ANCORAS de ../client/art.js
(onde ficam olho, pescoço, costas, mão, boca e pé em cada quadro, para a loja e as armas)."""
import bpy,bmesh,math,sys,os,json
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image,ImageFilter
AQUI=os.path.dirname(os.path.abspath(__file__))
fonte=open(os.path.join(AQUI,"gecko.py"),encoding="utf-8").read();G={"__name__":"gecko_base"}
exec(fonte[fonte.index("import bpy"):fonte.index("OUT=")]+fonte[fonte.index("def mat("):fonte.index("def build(")]+fonte[fonte.index("def scene("):fonte.index("def render(")],G)
mat,chain,fuse,ball,tube,obj=G["mat"],G["chain"],G["fuse"],G["ball"],G["tube"],G["obj_from_bm"]
V=Vector
ESCALA,GIRO,RES=5.6,math.radians(-24),320
QUADROS=["parada","pisca","mira","semrabo","anda0","anda1","anda2","anda3","anda4","anda5","pulo","queda","dano","afogando","comemora","mirasem","pulosem","quedasem","danosem"]

def cone(p,dirv,r,h,m,r2=0,seg=14):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r2,depth=h)
    o=obj(bm,"cone",m);o.location=p;o.rotation_euler=V(dirv).normalized().to_track_quat("Z","Y").to_euler();return o
def anel(c,eixo,r,esp,m,n=18):
    q=V(eixo).normalized().to_track_quat("Z","Y")
    tube([V(c)+q@V((math.cos(i*2*math.pi/n)*r,math.sin(i*2*math.pi/n)*r,0)) for i in range(n+1)],esp,m)

# ---------- poses (x para a frente, z para cima). "mao"/"pe" = (cotovelo ou joelho, ponta); 2 = lado de trás ----------
def chao(**k):
    b=dict(quadril=(-.62,0,.86),peito=(.42,0,1.02),cabeca=(.98,0,1.55),rabo=[(-1.0,0,.82),(-1.34,0,.68),(-1.8,0,.66),(-2.18,0,.88),(-2.34,0,1.22),(-2.28,0,1.5)],
       mao=((.62,.62,.52),(.9,.62,.13)),mao2=((.3,.62,.52),(.52,.62,.13)),pe=((-.3,.72,.52),(-.66,.72,.13)),pe2=((-.66,.72,.52),(-1.02,.72,.13)))
    b.update(k);return b
POSES={
 "parada":chao(), "pisca":chao(olho="fechado"), "semrabo":chao(semrabo=True),
 "mira":dict(quadril=(-.5,0,.86),peito=(-.08,0,1.62),cabeca=(.34,0,2.14),rabo=[(-.86,0,.7),(-1.2,0,.46),(-1.66,0,.42),(-2.02,0,.56),(-2.24,0,.86),(-2.22,0,1.16)],
   mao=((.42,.62,1.2),(1.04,.34,1.45)),mao2=((.24,.55,1.26),(.82,.3,1.62)),pe=((-.02,.74,.56),(-.22,.72,.13)),pe2=((-.6,.72,.56),(-.9,.72,.13)),olho="pisca",sobr=.45,lingua=True),
 "pulo":dict(quadril=(-.55,0,.98),peito=(.28,0,1.55),cabeca=(.82,0,2.02),rabo=[(-.9,0,.78),(-1.18,0,.5),(-1.55,0,.3),(-1.96,0,.26),(-2.3,0,.4),(-2.46,0,.62)],
   mao=((.82,.66,1.52),(1.34,.66,1.74)),mao2=((.5,.66,1.3),(.98,.66,1.2)),pe=((-.72,.74,.42),(-1.26,.74,.3)),pe2=((-.34,.72,.4),(-.7,.72,.1)),boca="aberta",sobr=-.3,voa=(-.3,0,.18),abertos=True),
 "queda":dict(quadril=(-.5,0,1.34),peito=(.34,0,1.14),cabeca=(.96,0,1.34),rabo=[(-.82,0,1.54),(-1.02,0,1.86),(-1.24,0,2.3),(-1.16,0,2.68),(-.9,0,2.86),(-.66,0,2.84)],
   mao=((.52,.85,1.64),(.56,1.02,2.12)),mao2=((.74,.66,.64),(1.1,.66,.3)),pe=((-.94,.9,1.3),(-1.44,1.0,1.42)),pe2=((-.56,.72,.72),(-.82,.74,.3)),boca="grito",olho="arregalado",sobr=-.7,voa=(-.1,0,.52),abertos=True),
 "dano":dict(quadril=(-.46,0,.82),peito=(.22,0,1.12),cabeca=(.52,0,1.62),rabo=[(-.82,0,.84),(-1.12,0,1.04),(-1.46,0,1.36),(-1.62,0,1.74),(-1.5,0,2.08),(-1.26,0,2.18)],
   mao=((.72,.8,1.4),(1.1,.95,1.72)),mao2=((.6,.7,.7),(1.02,.7,.52)),pe=((.02,.8,.7),(.42,.85,.3)),pe2=((-.66,.74,.5),(-.98,.74,.13)),boca="aberta",olho="aperto",sobr=-.8,voa=(-.16,0,.3),abertos=True),
 "afogando":dict(quadril=(-.4,0,.5),peito=(.02,0,1.04),cabeca=(.36,0,1.6),rabo=[(-.72,0,.42),(-1.06,0,.46),(-1.44,0,.74),(-1.66,0,1.12),(-1.68,0,1.46),(-1.52,0,1.66)],
   mao=((-.22,.95,1.62),(-.3,1.08,2.32)),mao2=((.78,.7,1.44),(1.3,.7,2.02)),pe=((-.1,.7,.34),(-.36,.72,.06)),pe2=((-.66,.7,.34),(-.96,.72,.06)),boca="grito",olho="arregalado",sobr=-.9,abertos=True),
 "comemora":dict(quadril=(-.3,0,.98),peito=(-.12,0,1.66),cabeca=(.2,0,2.2),rabo=[(-.66,0,.82),(-1.04,0,.62),(-1.52,0,.66),(-1.86,0,.94),(-1.94,0,1.34),(-1.74,0,1.6)],
   mao=((-.6,.98,2.06),(-.82,1.1,2.72)),mao2=((.66,.7,2.02),(1.18,.66,2.62)),pe=((.16,.76,.72),(.42,.74,.34)),pe2=((-.58,.74,.6),(-.62,.72,.14)),boca="grito",olho="feliz",sobr=-.4,voa=(-.12,0,.16),abertos=True),
}
for q in("mira","pulo","queda","dano"):POSES[q+"sem"]=dict(POSES[q],semrabo=True)
def andando(i):
    w=i/6;bob=.05*abs(math.sin(w*math.pi*2));P=chao()
    for k in("quadril","peito","cabeca"):x,y,z=P[k];P[k]=(x,y,z+bob)
    onda=math.sin(w*math.pi*2)*.14
    P["rabo"]=[(x,y,z+onda*j/5) for j,(x,y,z) in enumerate(P["rabo"])]
    for nome,fase in(("mao",0),("mao2",.5),("pe",.5),("pe2",0)):
        (jx,jy,jz),(px,py,pz)=P[nome];ph=(w+fase)*math.pi*2;sw=math.sin(ph)*.3;lv=max(0,math.cos(ph))*.24
        P[nome]=((jx+sw*.45,jy,jz+lv*.6),(px+sw,py,pz+lv))
    P["voa"]=(0,0,bob)
    return P
for i in range(6):POSES["anda%d"%i]=andando(i)

# ---------- as seis ----------
# corpo = raios (quadril, barriga, peito); H = cabeça; alto = quanto a cabeça sobe; pata = grossura; olho = tamanho
CHARS={
 "zuleica":  dict(corpo=(.38,.4,.3),  H=1.04,alto=.3, pata=.78,olho=1.02,rabo="espiral"),
 "tonho":    dict(corpo=(.62,.9,.56), H=1.0, alto=-.06,pata=1.18,olho=.86,rabo="toco"),
 "pipoca":   dict(corpo=(.27,.3,.24), H=1.32,alto=-.04,pata=.7, olho=1.22,rabo="raio"),
 "gertrudes":dict(corpo=(.56,.66,.43),H=1.16,alto=0,  pata=1.0, olho=1.0, rabo="nabo"),
 "biju":     dict(corpo=(.36,.38,.33),H=1.06,alto=.16,pata=.82,olho=1.08,rabo="chicote"),
 "osvaldo":  dict(corpo=(.4,.4,.37),  H=1.02,alto=.12,pata=.86,olho=1.0, rabo="crista",estica=.3),
}
def cauda(tipo,pts,skin):
    """pts = os 6 pontos de base da pose; devolve os pontos usados (para os anéis)."""
    a=pts[0]
    if tipo=="nabo":p=pts;r=[.3,.27,.46,.4,.2,.05]
    elif tipo=="toco":p=[a.lerp(q,.62) for q in pts[:4]];r=[.34,.3,.2,.07]
    elif tipo=="espiral":
        f=pts[-1];t=(pts[-1]-pts[-2]).normalized();c=f+V((.34,0,0))
        p=pts[:4]+[pts[4]+V((0,0,.16))];topo=p[-1]+V((.34,0,.18))
        ang0=math.pi*.95
        for i in range(0,10):
            g=ang0-i*math.pi/5.2;rr=.4*(1-i/14);p.append(topo+V((math.cos(g)*rr,0,math.sin(g)*rr)))
        r=[.24,.19,.15,.13,.12]+[.11-.007*i for i in range(10)]
    elif tipo=="raio":
        p=[pts[0]]
        for i,q in enumerate(pts[1:],1):p.append(q+V((0,0,(.2 if i%2 else -.14))))
        r=[.15,.12,.1,.085,.07,.04]
    elif tipo=="chicote":
        p=[a+(q-a)*1.18 for q in pts];p=[V((q.x,q.y,max(q.z,.2))) for q in p];r=[.2,.15,.11,.085,.065,.04]
    else:
        p=[a+(q-a)*1.06 for q in pts];r=[.27,.23,.18,.13,.09,.05]
    bm=bmesh.new();chain(bm,p,r[:len(p)],.3);fuse(bm,"rabo",skin,.028 if tipo!="raio" else .02)
    return p,r

def bicho(nome,P):
    C=CHARS[nome];H=C["H"]
    skin=mat("skin",(.09,.42,.05),.5,.35,skin=True)   # verde: o jogo troca para a cor do bando
    white=mat("w",(.93,.93,.9),.12);iris=mat("i",(.55,.19,0),.1);black=mat("k",(.004,.002,.008),.08)
    shine=mat("g",(1,1,1),.1,emit=(1,1,1));mouthm=mat("m",(.09,.006,.012),.5);tongue=mat("t",(.75,.08,.14),.35);tooth=mat("th",(.95,.92,.8),.3)
    xale=mat("xa",(.33,.02,.22),.85,.1);bol=mat("bo",(.92,.62,.04),.7);cabelo=mat("ca",(.55,.55,.66),.55);gold=mat("y",(.85,.48,.01),.3);dark=mat("d",(.03,.015,.02),.3);pau=mat("pa",(.45,.2,.05),.4)
    red=mat("red",(.72,.008,.02),.45);blue=mat("bl",(.012,.06,.42),.5);yel=mat("ye",(.92,.55,.01),.45);pink=mat("p",(.9,.09,.33),.45);creme=mat("cr",(.93,.8,.42),.6);branco=mat("br",(.85,.85,.8),.5)
    quadril,peito,cabeca=V(P["quadril"]),V(P["peito"]),V(P["cabeca"])
    st=C.get("estica",0)
    quadril=quadril+V((-st,0,0));peito=peito+V((st*.35,0,0));cabeca=cabeca+V((st*.35,0,C["alto"]))
    rq,rb,rp=C["corpo"]
    meio=quadril.lerp(peito,.45)
    bm=bmesh.new();chain(bm,[quadril,meio+V((0,0,-.04 if rb<.8 else -.12)),peito],[rq,rb,rp]);fuse(bm,"corpo",skin)
    hx,hz=cabeca.x,cabeca.z
    pescoco=[peito,(hx,0,hz)]
    bm=bmesh.new()
    if nome=="zuleica":  # pescoço comprido em S
        chain(bm,[peito,peito.lerp(cabeca,.5)+V((.2,0,-.04)),peito.lerp(cabeca,.8)+V((-.04,0,.04)),(hx,0,hz)],[.27,.19,.2,.36*H])
    elif C["alto"]>.05:chain(bm,[peito,(hx,0,hz)],[rp*.72,.4*H])
    else:chain(bm,[peito,(hx,0,hz)],[min(rp,.46),.55*H])
    foc=dict(zuleica=(.52,.74,.3,.17),tonho=(.4,.6,.46,.34),pipoca=(.36,.54,.34,.2),gertrudes=(.48,.7,.38,.24),biju=(.54,.8,.33,.19),osvaldo=(.6,.92,.3,.22))[nome]
    fx1,fx2,fr1,fr2=foc
    chain(bm,[(hx,0,hz),(hx+fx1*H,0,hz-.17),(hx+fx2*H,0,hz-.24)],[.53*H,fr1*H,fr2*H])
    for s in(-1,1):
        chain(bm,[(hx+.02,.28*s*H,hz+.3*H),(hx+.16,.3*s*H,hz+.34*H)],[.26*H*C["olho"],.26*H*C["olho"]])
        if nome in("gertrudes","tonho"):chain(bm,[(hx+.1,.25*s*H,hz-.25),(hx+.38,.25*s*H,hz-.32)],[.27*H,.2*H])   # papada
    fuse(bm,"cab",skin,.03)
    semrabo=P.get("semrabo")
    base=[V(p)+V((-st,0,0)) for p in P["rabo"]]
    if semrabo:
        bm=bmesh.new();chain(bm,[quadril,quadril.lerp(base[0],1)+(base[1]-base[0])*.35],[min(.3,rq*.7),.13]);fuse(bm,"toco",skin,.025)
    else:
        if nome=="tonho":base=[V((q.x-.12,q.y,q.z)) for q in base]
        pts,raios=cauda(C["rabo"],base,skin)
        if nome=="gertrudes":
            for i,(k,r) in enumerate(((2,.405),(3,.35))):
                d=(pts[k+1]-pts[k-1]).normalized();anel(pts[k],d,r,.055,xale,16)
        if nome=="zuleica":
            for k in(1,2,3):anel(pts[k],pts[k+1]-pts[k-1],raios[k]+.005,.035,pink)
        if nome=="osvaldo":
            for k in range(1,5):
                d=(pts[k+1]-pts[k-1]).normalized();n=V((-d.z,0,d.x))
                if n.z<0:n=-n
                cone(pts[k]+n*(raios[k]+.05),n,.09,.2,yel)
    # patas com dedos redondos
    pw=C["pata"]
    for s,pre in((-1,""),(1,"2")):
        for qual,base_,w in(("mao",peito+V((-.05,s*min(.42,rp*.75),-.16)),.19),("pe",quadril+V((.02,s*min(.5,rq*.75),-.1)),.25)):
            joelho,ponta=P[qual+pre];dx=st*.35 if qual=="mao" else -st
            joelho,ponta=V(joelho)+V((dx,0,0)),V(ponta)+V((dx,0,0))
            larg=1.12 if nome=="tonho" else 1
            joelho.y,ponta.y=s*abs(joelho.y)*larg,s*abs(ponta.y)*larg
            if nome=="biju" and ponta.z<.3:joelho=joelho+V((0,s*.06,.14))
            bm=bmesh.new();chain(bm,[base_,joelho,ponta],[w*pw,w*.72*pw,w*.5*pw],.35)
            d=ponta-joelho;ang0=math.atan2(d.z,d.x) if P.get("abertos") else 0
            dedo=max(.85,pw)
            for a in(-62,-20,22,64):
                a=math.radians(a)
                if P.get("abertos"):tip=ponta+V((math.cos(ang0+a)*.27*dedo,s*.04,math.sin(ang0+a)*.27*dedo))
                else:tip=ponta+V((math.cos(a)*.27*dedo,math.sin(a)*.27*dedo,-.05))
                chain(bm,[ponta,tip],[.062*dedo,.048*dedo],.4);bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.093*dedo,matrix=Matrix.Translation(tip))
            fuse(bm,"pata",skin,.022)
            if nome=="pipoca" and qual=="pe":   # tênis vermelho
                bm=bmesh.new();chain(bm,[ponta+V((-.08,0,.05)),ponta+V((.28,0,.03))],[.19,.16]);fuse(bm,"tenis",red,.022)
                tube([ponta+V((-.2,s*.02,-.09)),ponta+V((.1,s*.2,-.09)),ponta+V((.42,s*.02,-.07))],.045,branco)
    d=(cabeca-quadril).normalized();q=d.to_track_quat("X","Z");cima=q@V((0,0,1))
    if cima.z<0:cima=-cima
    voa=V(P.get("voa",(0,0,0)))
    olho=P.get("olho","normal")
    # olhos
    olhos=[]
    for s in(-1,1):
        p=V((hx+.17,.3*s*H,hz+.37*H));r=.265*H*C["olho"]
        olhos.append(p)
        o=olho if olho!="pisca" else("fechado" if s<0 else "normal")
        ball(p,r*(1.12 if o=="arregalado" else 1),white,sub=4)
        look=V((.82,-.55 if s<0 else .25,.05)).normalized()
        if o=="normal" or o=="arregalado":
            k=.62 if o=="arregalado" else 1
            R=r*(1.12 if o=="arregalado" else 1)
            ball(p+look*R*.72,R*.5*k,iris,sub=4);ball(p+look*R*(1.03 if k==1 else .9),R*.27*k,black,sub=3);ball(p+look*R*1.24+V((-.01,-.03,.07)),R*.1,shine,sub=2)
        else:
            ball(p,r*1.05,skin,sub=4)
            f=p+look*r*1.16
            if o=="aperto":tube([f+V((-.14,0,.13)),f+V((.07,-.03,0)),f+V((-.14,0,-.13))],.035,dark)
            elif o=="feliz":tube([f+V((-.15,0,-.08)),f+V((0,-.04,.1)),f+V((.15,0,-.08))],.035,dark)
            else:tube([f+V((-.15,0,.02)),f+V((0,-.04,-.06)),f+V((.15,0,.02))],.033,dark)
        if nome=="zuleica":   # cílios
            for dz,dx in((.95,-.55),(1.08,-.2),(1.02,.2)):
                tube([p+V((dx*r*.6,s*.04,r*.8)),p+V((dx*r*1.35,s*.1,r*dz*1.3))],.028,dark)
        b=P.get("sobr",dict(zuleica=-.4,tonho=.15,pipoca=.3,gertrudes=-.1,biju=-.15,osvaldo=.55)[nome])
        a_=p+V((-.13,s*.1,r*1.02-b*.12));b_=p+V((r*.98,-.02,r*.86+b*.14))
        esp=dict(gertrudes=.05,osvaldo=.075,tonho=.06).get(nome,.028)
        tube([a_,(a_+b_)/2+V((.03,0,.06)),b_],esp,cabelo if nome=="gertrudes" else dark)
    # boca, língua, narinas
    mz=hz-.36*H;boca=P.get("boca","sorriso" if nome in("zuleica","pipoca","biju") else "bico")
    ponta=fx2+.12
    linha=[(hx+ponta*H,-.12,hz-.27),(hx+.55*H,-.4*H,mz-.02),(hx+.2,-.47*H,mz+.05)]
    labio=red if nome=="zuleica" else mouthm
    if boca=="bico":tube(linha,.028,labio)
    elif boca=="sorriso":tube([(hx+(ponta-.02)*H,-.14,hz-.22),(hx+.55*H,-.43*H,mz-.08),(hx+.14,-.5*H,mz+.12)],.06 if nome=="zuleica" else .035,labio)
    else:
        raio={"aberta":.2,"grito":.27}[boca]
        ball((hx+.5*H,-.36*H,mz-.04),raio,mouthm,(1.25,.6,1),sub=4)
        ball((hx+.52*H,-.36*H-raio*.45,mz-.04-raio*.45),raio*.55,tongue,(1.2,.5,.6),sub=3)
        for dx in(.66,.44):cone((hx+dx*H,-.47*H,mz-.04+raio*.8),(0,0,-1),.045,.11,tooth)
    if P.get("lingua") or (nome=="biju" and boca in("bico","sorriso")):
        tube([(hx+.62*H,-.4,mz),(hx+(fx2+.14)*H,-.52,mz-.08),(hx+(fx2+.1)*H,-.54,mz-.26)],.075,tongue)
    for s in(-1,1):ball((hx+(fx2+.14)*H,.1*s,hz-.11),.035,black)
    topo=V((hx-.06,0,hz+.55*H))
    bate=V((-.1,0,.16)) if olho=="arregalado" else V((0,0,0))
    # ---------- o que faz cada uma ser reconhecida de longe ----------
    if nome=="gertrudes":
        c=peito+V((-.14,0,0))
        bm=bmesh.new();chain(bm,[c+cima*.36+V((.12,0,0)),c+cima*.36-d*.36,c+cima*.34-d*.72+voa],[.46,.52,.3]);fuse(bm,"xale",xale,.035)
        for s in(-1,1):
            cp=[c+cima*.36+V((.18,s*.34,0)),c+V((.24,s*.54,.02)),c+V((.36,s*.46,-.34))+voa*.4];tube(cp,.12,xale);ball(cp[-1],.13,bol)
        for i in range(7):
            t=i/6;p=(c+cima*.36+V((.1,0,0))).lerp(c+cima*.3-d*.82+voa,t);ball(p+V((0,-.54+.14*abs(t-.5),-.2)),.075,bol)
        g=V((.1,0,.26)) if olho=="arregalado" else V((.16,-.06,-.2)) if olho=="aperto" else V((0,0,0))
        for s,p in zip((-1,1),olhos):
            R=.265*H*1.12;gg=g*(1 if s<0 else .8)
            tube([p+gg+V((R*1.04,s*.02+math.cos(a)*R,math.sin(a)*R)) for a in[i*math.pi/8 for i in range(17)]],.028,gold)
        tube([V((hx+.47,-.05,hz+.42))+g,V((hx+.5,0,hz+.47))+g,V((hx+.47,.05,hz+.42))+g],.025,gold)
        top=V((hx-.18,0,hz+.55*H))+bate*.7
        ball(top+V((.06,0,-.02)),.3,cabelo,(1.25,1.1,.6),sub=4);ball(top+V((-.14,0,.27)),.29,cabelo,sub=4)
        anel(top+V((-.14,0,.33)),(0,0,1),.21,.035,cabelo,12)
        for a,b in(((-.62,-.12,.08),(.3,-.14,.66)),((-.55,-.2,.6),(.24,-.2,.06))):
            tube([top+V(a),top+V(b)],.027,pau);ball(top+V(b if b[2]>.3 else a),.07,bol)
    elif nome=="zuleica":
        nl=topo+V((-.26,0,.14))+bate
        for s,ang in((-1,.5),(1,-.42)):
            centro=nl+V((s*.42,-.06,.1*-s+.04))
            bm=bmesh.new();chain(bm,[nl+V((s*.08,0,0)),centro],[.1,.31]);o=fuse(bm,"laco",red,.025)
            for dx,dz in((0,.1),(.12*s,-.08),(-.1*s,-.06)):ball(centro+V((dx,-.3,dz)),.055,branco,(1,.5,1))
        ball(nl+V((0,-.12,0)),.16,red)
        for s in(-1,1):tube([nl+V((s*.05,-.1,-.05)),nl+V((s*.22,-.2,-.34))+voa*.5,nl+V((s*.34,-.2,-.5))+voa],.055,red)
        # saia de babado de bolinha na cintura
        c=quadril+V((.16,0,.02));eixo=(peito-quadril).normalized()
        cone(c-V((0,0,.12)),(0,0,1),rq+.42,.36,pink,r2=rq*.82,seg=28)
        for i in range(14):
            a=i*2*math.pi/14;ball(c+V((math.cos(a)*(rq+.4),math.sin(a)*(rq+.4),-.3)),.1,branco,sub=2)
        anel(c+V((0,0,.08)),(0,0,1),rq*.86,.06,red,24)
        for p in(peito.lerp(cabeca,.34)+V((.17,0,-.02)),):   # colar
            for i in range(9):
                a=i*2*math.pi/9;ball(p+V((math.cos(a)*.24,math.sin(a)*.24,math.cos(a)*-.08)),.065,creme,sub=2)
    elif nome=="tonho":
        c=peito+V((-.03,0,.05))
        bm=bmesh.new();chain(bm,[meio.lerp(c,.75),c],[rb*.86,rp+.035]);fuse(bm,"regata",branco,.03)
        um=meio+V((.62,-rb*.72,-.42));ball(um,.05,dark)
        for s in(-1,1):tube([c+V((-.1,s*.34,rp*.82)),c+V((.2,s*.45,rp*.62)),c+V((.46,s*.34,.1))],.07,blue)
        top=V((hx-.1,0,hz+.47*H))+bate
        ball(top,.45*H,blue,(1.05,1.02,.66),sub=4);ball(top+V((-.52,0,-.05)),.27,yel,(1.6,1.05,.2));ball(top+V((0,0,.32)),.08,yel);anel(top+V((0,0,-.03)),(0,0,1),.46*H,.045,yel,24)
        bx=hx+.86*H
        for s in(-1,1):
            tube([V((bx-.03,-.12,hz-.2)),V((bx-.14,-.12+s*.24,hz-.3)),V((bx-.34,-.2+s*.4,hz-.16))],.085,dark)
        for dx,dz in((.42,-.5),(.55,-.46),(.3,-.47),(.62,-.4)):ball((hx+dx*H,-.5*H,hz+dz),.022,dark,sub=1)
    elif nome=="pipoca":
        base_=topo+V((-.08,0,.02))+bate
        import random;R=random.Random(4)
        for k,(dx,dz,r) in enumerate(((-.34,.06,.21),(.02,.1,.24),(.36,.04,.2),(-.5,.32,.2),(-.16,.4,.27),(.24,.36,.23),(-.36,.66,.22),(.02,.72,.25),(-.12,1.0,.21),(.34,.64,.16))):
            p=base_+V((dx,R.uniform(-.14,.1),dz));m=creme if k%3 else yel
            ball(p,r*.82,m,sub=3)
            for i in range(4):
                a=i*math.pi/2+k;ball(p+V((math.cos(a)*r*.55,-.05,math.sin(a)*r*.55)),r*.55,m if i%2 else branco,sub=2)
        anel(peito.lerp(cabeca,.3),(cabeca-peito).normalized()+V((.3,0,.3)),.3,.06,blue,24)
    elif nome=="biju":
        # gola de pétalas (como um lagarto-de-gola) e flor grande
        c=V((hx-.3,.24,hz-.03))
        abre=1.18 if olho in("arregalado","aperto","feliz") or P.get("abertos") else 1
        for i in range(13):
            a=math.radians(40+i*(300/12));rr=.78*H*abre
            fim=c+V((math.cos(a)*rr,0,math.sin(a)*rr))
            bm=bmesh.new();chain(bm,[c+V((math.cos(a)*.3,0,math.sin(a)*.3)),fim],[.07,.19]);fuse(bm,"petala",pink if i%2 else yel,.025)
        ctr=topo+V((-.04,-.34,.05))+bate
        for i in range(7):
            a=i*2*math.pi/7;ball(ctr+V((math.cos(a)*.24,0,math.sin(a)*.24)),.16,branco,(1,.4,1))
        ball(ctr+V((0,-.09,0)),.13,yel)
        ball(ctr+V((.26,.1,-.14)),.14,mat("fo",(.02,.18,.1),.6),(1.5,.4,.7))
    elif nome=="osvaldo":
        for i in range(5):
            t=i/4;p=quadril.lerp(peito,t*.92);r=rq+(rp-rq)*t
            cone(p+cima*(r+.04),cima,.12,.28,yel)
        top=topo+V((-.1,0,-.02))+bate*.5
        ball(top,.4*H,red,(1.08,1.05,.62),sub=4);anel(top+V((0,0,-.04)),(0,0,1),.42*H,.095,branco,24)
        cai=voa*1.2
        g=[top+V((-.08,0,.14)),top+V((-.5,0,.46))+cai*.3,top+V((-1.0,0,.42))+cai*.6,top+V((-1.38,0,.1))+cai,top+V((-1.56,0,-.28))+cai]
        bm=bmesh.new();chain(bm,g,[.31,.23,.16,.11,.075],.3);fuse(bm,"gorro",red,.022)
        for k,r in((1,.23),(2,.16),(3,.11)):anel(g[k],g[k+1]-g[k-1],r+.01,.04,branco,16)
        ball(g[-1]+V((-.03,0,-.08)),.19,branco,sub=3)
        ball((hx+(fx2+.14)*H,-.03,hz-.12),.19,skin,sub=4)    # narigão
        for s in(-1,1):ball((hx+(fx2+.3)*H,.07*s,hz-.1),.03,black)
        gola=peito.lerp(cabeca,.28)
        cach=mat("ck",(.95,.33,.01),.7)
        anel(gola,(cabeca-peito).normalized()+V((.2,0,.1)),.4,.11,cach,24)
        tube([gola+V((-.05,-.4,-.1)),gola+V((-.34,-.52,-.3))+voa*.6,gola+V((-.66,-.5,-.28))+voa*1.4],.11,cach)
    if nome=="pipoca":
        for s,p in zip((-1,1),olhos):
            if s<0:
                for dx,dz in((.34,-.42),(.5,-.38),(.42,-.5)):ball((hx+dx*H,-.5*H,hz+dz),.024,pau,sub=1)
    # pontos que o jogo usa (lado da câmera = y negativo)
    mp=[V(v) for v in P["mao"]][1];m2=[V(v) for v in P["mao2"]][1];pe=V(P["pe"][1])
    ancoras=dict(
        olho=olhos[0],pesc=peito.lerp(cabeca,.45)+V((.1,-.3,-.1)),costas=quadril.lerp(peito,.6)+cima*rp*.9,
        mao=V((mp.x+st*.35,-abs(mp.y),mp.z)),mao2=V((m2.x+st*.35,abs(m2.y),m2.z)),
        boca=V((hx+(fx2+.12)*H,-.3*H,mz-.02)),pe=V((pe.x-st,-abs(pe.y),pe.z)))
    return ancoras

def render(nome,q,destino):
    bpy.ops.wm.read_factory_settings(use_empty=True);G["scene"](RES)
    s=bpy.context.scene;s.cycles.samples=28
    cam=s.camera;cam.data.ortho_scale=ESCALA;cam.location.z+=.3
    antes=set(s.collection.objects);anc=bicho(nome,POSES[q])
    root=bpy.data.objects.new("root",None);s.collection.objects.link(root)
    for o in list(bpy.context.collection.objects):
        if o not in antes and o is not root and o.type in("MESH","CURVE"):o.parent=root
    root.rotation_euler=(0,0,GIRO)
    bpy.context.view_layer.update()
    pts={}
    for k,p in anc.items():
        u=world_to_camera_view(s,cam,Matrix.Rotation(GIRO,4,"Z")@p);pts[k]=(round(u.x*200,1),round((1-u.y)*200,1))
    s.render.filepath=destino;bpy.ops.render.render(write_still=True)
    return pts

def contorno(im,px=7):
    a=im.getchannel("A");big=a.filter(ImageFilter.MaxFilter(px)).filter(ImageFilter.GaussianBlur(.7))
    o=Image.new("RGBA",im.size,(30,14,32,0));o.putalpha(big);o.alpha_composite(im);return o

if __name__=="__main__":
    saida=sys.argv[1];os.makedirs(saida,exist_ok=True)
    nomes=sys.argv[2].split(",") if len(sys.argv)>2 else list(CHARS)
    quadros=sys.argv[3].split(",") if len(sys.argv)>3 else QUADROS
    arq=os.path.join(saida,"ancoras.json");anc=json.load(open(arq)) if os.path.exists(arq) else {}
    for n in nomes:
        for q in quadros:
            anc.setdefault(n,{})[q]=render(n,q,f"{saida}/{n}_{q}.png")
        json.dump(anc,open(arq,"w"))
    # monta as folhas e a tabela de pontos quando tudo já foi renderizado
    destino=os.path.join(AQUI,"..")
    if all(os.path.exists(f"{saida}/{n}_{q}.png") for n in CHARS for q in QUADROS):
        for n in CHARS:
            folha=Image.new("RGBA",(200*len(QUADROS),200))
            for i,q in enumerate(QUADROS):
                folha.paste(contorno(Image.open(f"{saida}/{n}_{q}.png").convert("RGBA")).resize((200,200),Image.LANCZOS),(i*200,0))
            folha.save(f"{destino}/assets/characters/{n}.webp",quality=88,method=6)
        chaves=["olho","pesc","costas","mao","boca","pe","mao2"]
        linhas=[]
        for n,c in CHARS.items():
            k=round(c["H"]*4.7/(1.13*ESCALA),3)   # tamanho da cabeça em relação à lagartixa antiga (loja)
            q_=",".join("["+",".join(str(int(round(v))) for ch in chaves for v in anc[n][q][ch])+"]" for q in QUADROS)
            linhas.append(f'{n}:{{k:{k},q:[{q_}]}}')
        p=f"{destino}/client/art.js";js=open(p,encoding="utf-8").read()
        a=js.index("const ANCORAS={");b=js.index("\n/*FIM ANCORAS*/")
        js=js[:a]+"const ANCORAS={"+",\n".join(linhas)+"};"+js[b:]
        open(p,"w",encoding="utf-8").write(js)
        print("folhas e âncoras (client/art.js) prontas")
