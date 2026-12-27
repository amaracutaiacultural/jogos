"""Camadas da Cozinha. uso: python3 cozinha.py pasta_assets saida"""
import bpy,bmesh,math,random,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
ASSETS,OUT=sys.argv[1],sys.argv[2];random.seed(7);rng=np.random.default_rng(7)

# ---------- fundo pintado: parede, azulejo antigo e janelas com o quintal ----------
W,H=2048,768
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def grad(w,h,a,b):
    t=np.linspace(0,1,h)[:,None,None];return Image.fromarray((np.array(rgb(a))*(1-t)+np.array(rgb(b))*t).repeat(w,1).astype(np.uint8))
def ruido(w,h,cel):
    n=rng.random((h//cel+2,w//cel+2));return np.array(Image.fromarray((n*255).astype(np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255-.5
ceu=grad(W,H,"#c9785a","#f0b579")
a=np.array(ceu,np.float32)+(ruido(W,H,140)*22+ruido(W,H,11)*7)[...,None];ceu=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
d=ImageDraw.Draw(ceu,"RGBA");y0=330;tw,th=64,64
for j,y in enumerate(range(y0,H,th)):
    for i,x in enumerate(range(0,W,tw)):
        v=random.randint(-7,7);c=(236+v,214+v,184+v)
        d.rectangle((x,y,x+tw-1,y+th-1),fill=c,outline=(178,140,112),width=3)
        d.line((x+7,y+8,x+tw-14,y+8),fill=(255,250,235,150),width=4)
        if j==1:  # faixa de azulejo decorado
            cx,cy=x+32,y+32
            for ang in range(4):
                dx,dy=math.cos(ang*math.pi/2)*15,math.sin(ang*math.pi/2)*15
                d.ellipse((cx+dx-9,cy+dy-9,cx+dx+9,cy+dy+9),fill=(70,132,148,215))
            d.ellipse((cx-7,cy-7,cx+7,cy+7),fill=(222,128,62,255))
d.rectangle((0,y0-16,W,y0+2),fill=rgb("#8e4f3c"));d.rectangle((0,y0-16,W,y0-11),fill=(255,214,170,150))
for wx in (250,1290):
    ww,wh,wy=420,300,56
    vista=grad(ww,wh,"#7cc4e8","#ffe3b0");v=ImageDraw.Draw(vista,"RGBA")
    for k in range(26):
        px=random.uniform(0,ww);py=random.uniform(wh*.62,wh);r=random.uniform(34,66)
        v.ellipse((px-r,py-r,px+r,py+r),fill=random.choice([(94,148,92),(122,170,96),(76,126,86)]))
    for k in range(3):
        px=random.uniform(40,ww-90);py=random.uniform(34,120)
        for q in range(4): v.ellipse((px+q*24,py-(q%2)*9,px+q*24+46,py+26),fill=(255,250,240,225))
    d.rectangle((wx-24,wy-24,wx+ww+24,wy+wh+24),fill=rgb("#6e3b2c"));d.rectangle((wx-12,wy-12,wx+ww+12,wy+wh+12),fill=rgb("#e9d3b0"))
    ceu.paste(vista,(wx,wy));d=ImageDraw.Draw(ceu,"RGBA")
    d.rectangle((wx+ww/2-6,wy,wx+ww/2+6,wy+wh),fill=rgb("#e9d3b0"));d.rectangle((wx,wy+wh*.46,wx+ww,wy+wh*.46+11),fill=rgb("#e9d3b0"))
    # cortina xadrez curtinha e peitoril
    for lado in (0,1):
        cor=Image.new("RGBA",(120,190),(0,0,0,0));c=ImageDraw.Draw(cor,"RGBA")
        c.rectangle((0,0,120,190),fill=(236,226,205,255))
        for q in range(0,120,30): c.rectangle((q,0,q+14,190),fill=(196,64,58,120))
        for q in range(0,190,30): c.rectangle((0,q,120,q+14),fill=(196,64,58,120))
        m=Image.new("L",(120,190),0);ImageDraw.Draw(m).polygon([(0,0),(120,0),(70,70),(38,130),(28,190),(0,190)],fill=255)
        if lado: cor=cor.transpose(Image.FLIP_LEFT_RIGHT);m=m.transpose(Image.FLIP_LEFT_RIGHT)
        ceu.paste(cor,(wx+ww-118 if lado else wx-2,wy-6),m)
    d=ImageDraw.Draw(ceu,"RGBA");d.rectangle((wx-34,wy+wh+18,wx+ww+34,wy+wh+36),fill=rgb("#8e4f3c"))
# luz da janela caindo na parede
luz=Image.new("L",(W,H),0);l=ImageDraw.Draw(luz)
for wx in (250,1290): l.polygon([(wx,100),(wx+420,100),(wx+720,H),(wx+180,H)],fill=60)
ceu=Image.composite(Image.new("RGB",(W,H),(255,232,180)),ceu,luz.filter(ImageFilter.GaussianBlur(30)))
ceu.filter(ImageFilter.GaussianBlur(1.6)).save(OUT+"/cozinha_ceu.webp",quality=86,method=5)

# ---------- camada do meio em 3D: geladeira, fogão, prateleiras, panelas ----------
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine="CYCLES"
s.cycles.samples=40;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=2048,1024;s.view_settings.view_transform="Standard";s.render.film_transparent=True
wo=bpy.data.worlds.new("w");s.world=wo;wo.use_nodes=True;bg=wo.node_tree.nodes["Background"];bg.inputs[0].default_value=(.75,.62,.55,1);bg.inputs[1].default_value=.75
cam=bpy.data.cameras.new("c");cam.type="ORTHO";cam.ortho_scale=24;c=bpy.data.objects.new("c",cam);s.collection.objects.link(c);s.camera=c;c.location=(0,-20,9);c.rotation_euler=(math.radians(82),0,0)
def sun(e,cor,rx,rz):
    l=bpy.data.lights.new("s","SUN");l.energy=e;l.color=cor;l.angle=.2;o=bpy.data.objects.new("s",l);s.collection.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
sun(2.6,(1,.8,.58),50,42);sun(.6,(.6,.72,1),60,-55)
def mat(n,cor,rough=.55,metal=0,img=None,emis=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*cor,1);b.inputs["Roughness"].default_value=rough;b.inputs["Metallic"].default_value=metal
    if emis:b.inputs["Emission Color"].default_value=(*cor,1);b.inputs["Emission Strength"].default_value=emis
    if img:
        t=nt.nodes.new("ShaderNodeTexImage");t.image=bpy.data.images.load(img);t.projection="BOX"
        tc=nt.nodes.new("ShaderNodeTexCoord");mp=nt.nodes.new("ShaderNodeMapping");mp.inputs["Scale"].default_value=(.45,)*3
        nt.links.new(tc.outputs["Object"],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs[0]);nt.links.new(t.outputs[0],b.inputs["Base Color"])
    return m
madeira=mat("wd",(1,1,1),img=ASSETS+"/terrain/madeira.webp")
creme=mat("cr",(.8,.7,.52),.3);menta=mat("mn",(.2,.5,.42),.3);verm=mat("vm",(.55,.05,.035),.25);amar=mat("am",(.8,.42,.03),.3);azul=mat("az",(.04,.16,.36),.3)
inox=mat("ix",(.55,.57,.6),.28,.9);cobre=mat("cb",(.72,.28,.12),.3,.9);ferro=mat("fe",(.03,.028,.035),.45,.5);barro=mat("br",(.42,.14,.06),.8)
folha=mat("fl",(.04,.2,.05),.6);vidro=mat("vd",(.35,.55,.55),.08,.3);branco=mat("bc",(.86,.84,.8),.3);chama=mat("ch",(1,.35,.04),.5,emis=3)
def obj(me,m,smooth=False):
    o=bpy.data.objects.new("o",me);s.collection.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def box(x,y,z,sx,sy,sz,m,rot=(0,0,0),bev=.05):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:v.co.x*=sx;v.co.y*=sy;v.co.z*=sz
    me=bpy.data.meshes.new("b");bm.to_mesh(me);bm.free();o=obj(me,m);o.location=(x,y,z);o.rotation_euler=rot
    md=o.modifiers.new("b","BEVEL");md.width=bev;md.segments=3;return o
def torno(x,y,z,perfil,m,n=32):
    V=[];F=[];k=len(perfil)
    for i in range(n):
        a=i/n*6.28318
        for r,h in perfil:V.append((math.cos(a)*r,math.sin(a)*r,h))
    for i in range(n):
        j=(i+1)%n
        for q in range(k-1):F.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    me=bpy.data.meshes.new("t");me.from_pydata(V,[],F);me.update();o=obj(me,m,True);o.location=(x,y,z);return o
def bola(x,y,z,r,m,sz=1):
    return torno(x,y,z,[(r*math.sin(t/12*math.pi),-r*sz*math.cos(t/12*math.pi)) for t in range(13)],m,20)
def tubo(pts,r,m):
    cu=bpy.data.curves.new("c","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.use_fill_caps=True
    sp=cu.splines.new("POLY");sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts):p.co=(*q,1)
    cu.materials.append(m);o=bpy.data.objects.new("c",cu);s.collection.objects.link(o);return o
def panela(x,y,z,r,h,m,tampa=True):
    torno(x,y,z,[(0,0),(r*.9,0),(r,h*.12),(r,h),(r*1.07,h*1.03),(r*.94,h*1.04)],m)
    for d in (-1,1):tubo([(x+d*r,y,z+h*.82),(x+d*(r+.22),y,z+h*.82),(x+d*(r+.22),y,z+h*.62),(x+d*r,y,z+h*.62)],.05,ferro)
    if tampa:torno(x,y,z+h*1.02,[(r*1.04,0),(r*.7,r*.22),(0,r*.3)],m);bola(x,y,z+h*1.02+r*.36,.11,ferro)
def pote(x,y,z,r,h,conteudo,tp):
    torno(x,y,z,[(0,0),(r,0),(r,h*.62),(0,h*.62)],conteudo)
    torno(x,y,z+h*.62,[(r*.99,0),(r,h*.24),(r*.7,h*.36)],vidro);torno(x,y,z+h*.94,[(r*.74,0),(r*.74,h*.14),(0,h*.16)],tp)
def vaso(x,y,z,r):
    torno(x,y,z,[(0,0),(r*.7,0),(r,r*1.2),(r*1.15,r*1.25),(r*1.1,r*1.45),(0,r*1.4)],barro)
    for i in range(70):
        a=random.uniform(0,6.28);d=random.uniform(.1,1.4)*r;h=r*1.5+random.uniform(0,1.5)*r*(1.5-d/r*.5)
        o=bola(x+math.cos(a)*d,y+math.sin(a)*d*.5,z+h,r*.3,folha,.35);o.rotation_euler=(random.uniform(-.6,.6),random.uniform(-.6,.6),0)
def armario(x,y,z,w,h,m,portas):
    box(x,y,z+h/2,w,1.3,h,m)
    pw=w/portas
    for i in range(portas):
        px=x-w/2+pw*(i+.5);box(px,y-.66,z+h/2,pw-.14,.08,h-.22,m,bev=.03);box(px,y-.69,z+h/2,pw-.5,.06,h-.62,m,bev=.08)
        bola(px+(pw*.32 if i%2==0 else -pw*.32),y-.8,z+h*.6,.09,inox)
def prateleira(x,z,w):
    box(x,.3,z,w,.9,.16,madeira)
    for d in (-.4,.4):tubo([(x+d*w,.6,z-.75),(x+d*w,.6,z-.05),(x+d*w,-.05,z-.05)],.06,ferro);tubo([(x+d*w,.6,z-.7),(x+d*w,0,z-.1)],.045,ferro)
    px=x-w/2+.45
    while px<x+w/2-.4:
        q=random.random()
        if q<.42:pote(px,0,z+.09,.3,random.uniform(.8,1.15),random.choice((barro,amar,creme,verm,folha)),random.choice((verm,menta,madeira)));px+=.78
        elif q<.62:
            for i in range(random.randint(3,6)):torno(px+.1,0,z+.09+i*.11,[(0,0),(.3,0),(.52,.1),(.5,.13)],random.choice((branco,menta,creme)))
            px+=1.2
        elif q<.8:vaso(px,0,z+.09,.27);px+=.95
        else:
            for i in range(2):
                torno(px,0,z+.09+i*.48,[(0,0),(.2,0),(.27,.4),(.24,.4)],random.choice((azul,amar,verm)))
                tubo([(px+.25,0,z+.41+i*.48),(px+.4,0,z+.37+i*.48),(px+.24,0,z+.17+i*.48)],.035,creme)
            px+=.78
# chão de trás: balcão corrido
x=-12.6;i=0
while x<12.6:
    w=random.choice((2.4,3.2));cx=x+w/2
    if i==1:   # geladeira antiga
        box(cx,.6,2.85,2.5,1.6,5.7,menta,bev=.35);box(cx,-.22,3.95,2.3,.05,.05,ferro)
        for z,l in ((4.75,1.0),(3.0,1.5)):box(cx+.85,-.34,z,.14,.14,l,inox,bev=.06)
        box(cx-.35,-.22,5.0,.8,.04,.2,inox)
        for k,m in enumerate((verm,amar,azul,branco)):box(cx-.7+k*.36,-.24,3.2+(k%2)*.3,.24,.03,.3,m,(0,random.uniform(-.2,.2),0),.02)
        vaso(cx-.5,.3,5.7,.4);w=2.5
    elif i==4: # fogão com panela no fogo
        box(cx,.3,1.5,2.7,1.5,3,creme,bev=.12);box(cx,-.47,1.25,2.1,.06,1.4,ferro);box(cx,-.55,2.02,1.9,.1,.1,inox)
        for k in range(5):bola(cx-.9+k*.45,-.55,2.55,.13,ferro)
        box(cx,.3,3.05,2.75,1.55,.14,ferro);box(cx,1.0,3.7,2.75,.2,1.2,creme,bev=.1)
        for k in range(9):bola(cx-.9+k*.11,-.1,3.22,.09,chama,1.8)
        panela(cx-.6,0,3.3,.6,.75,verm);panela(cx+.75,.1,3.12,.45,.5,inox,False);w=2.75
    else:
        m=(creme,menta,creme,amar)[i%4];armario(cx,.4,0,w-.08,2.7,m,2 if w<3 else 3);box(cx,.32,2.82,w,1.65,.24,madeira)
        t=2.94
        if i%3==0:
            torno(cx-.4,0,t,[(0,0),(.45,0),(.85,.45),(.8,.5)],azul)
            for k,(dx,dz,m2) in enumerate(((-.35,.5,amar),(.2,.55,verm),(-.05,.85,amar),(.45,.45,folha))):bola(cx-.4+dx,-.1*k,t+dz,.3,m2)
        elif i%3==2:
            for k,r in enumerate((.5,.4,.32)):pote(cx-.8+k*.85,0,t,r*.8,r*2.6,(creme,barro,amar)[k],madeira)
        else:
            panela(cx,0,t,.55,.6,cobre)
    x+=w+.06;i+=1
# prateleiras e varal de panelas, com respiro no alto
prateleira(-10.6,5.2,3.4);prateleira(-1.6,6.1,4.2);prateleira(8.9,5.5,3.8)
tubo([(1.6,.5,7.3),(6.4,.5,7.3)],.07,ferro)
for k,(tipo,m) in enumerate((("f",cobre),("c",inox),("f",ferro),("e",madeira),("f",cobre))):
    px=2.0+k*1.0;tubo([(px,.4,7.3),(px,.3,6.85)],.035,ferro)
    if tipo=="f":
        r=.55-.04*k;tubo([(px,.3,6.85),(px,.3,6.15)],.09,ferro);o=torno(px,.3,6.15-r,[(0,.12),(r*.82,.1),(r,-.12),(r*.9,-.14),(r*.75,.02),(0,.04)],m);o.rotation_euler=(math.radians(90),0,0)
    elif tipo=="c":tubo([(px,.3,6.85),(px,.3,5.6)],.05,inox);o=bola(px,.2,5.45,.3,inox,.8)
    else:tubo([(px,.3,6.85),(px,.3,5.7)],.08,madeira);o=bola(px,.3,5.45,.26,madeira,1.4)
# réstia de alho e pimenta
for x0,m,n in ((-6.3,creme,9),(11.2,verm,14)):
    tubo([(x0,.5,8.2),(x0,.5,6.2)],.04,barro)
    for k in range(n):bola(x0+random.uniform(-.25,.25),.4+random.uniform(-.2,.2),7.6-k*1.6/n,.2,m,1.1 if m is creme else 1.9)
s.render.filepath=OUT+"/meio.png";bpy.ops.render.render(write_still=True)
m=np.array(Image.open(OUT+"/meio.png").convert("RGBA"),np.float32)
# recua o plano: névoa quente, para não brigar com o terreno e as lagartixas
m[...,:3]+=(np.array(rgb("#d99a76"),np.float32)-m[...,:3])*.42
Image.fromarray(np.clip(m,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)).save(OUT+"/cozinha_meio.webp",quality=86,method=5)
