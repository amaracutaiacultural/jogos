"""Camadas de fundo da Praia, Serra Gelada, Arraiá e Lua: céu pintado (PIL) e meio em 3D (Blender). Arte original.
uso: python3 mapas.py pasta_saida [praia,neve,arraia,lua]  -> <mapa>_ceu.webp e <mapa>_meio.webp em ../assets/backgrounds"""
import bpy,bmesh,math,random,sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
TMP=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets","backgrounds");os.makedirs(TMP,exist_ok=True)
W,H=2048,768
rng=np.random.default_rng(3)
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def lin(h): return tuple((v/255)**2.2 for v in rgb(h))
def grad(w,h,*cs):
    t=np.linspace(0,len(cs)-1,h);i=np.minimum(t.astype(int),len(cs)-2);f=(t-i)[:,None]
    a=np.array([rgb(c) for c in cs],float);col=a[i]*(1-f)+a[i+1]*f
    return Image.fromarray(np.repeat(col[:,None,:],w,1).astype(np.uint8))
def ruido(w,h,cel):
    n=rng.random((h//cel+2,w//cel+2));return np.array(Image.fromarray((n*255).astype(np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255-.5
def textura(im,a=18,b=6):
    v=np.array(im,np.float32)+(ruido(W,H,160)*a+ruido(W,H,12)*b)[...,None];return Image.fromarray(np.clip(v,0,255).astype(np.uint8))
def brilho(im,x,y,r,cor,forca=1.0):
    m=Image.new("L",(W,H),0);ImageDraw.Draw(m).ellipse((x-r,y-r,x+r,y+r),fill=int(255*forca));m=m.filter(ImageFilter.GaussianBlur(r*.6))
    return Image.composite(Image.new("RGB",(W,H),rgb(cor)),im,m)
def serra(d,base,amp,cor,n,neve=None,semente=1):
    R=random.Random(semente);pts=[(0,H)];picos=[]
    for i in range(n+1):
        x=i*W/n;y=base-amp*R.uniform(.45,1);pts+= [(x-W/n*.5,base+R.uniform(-20,20)),(x,y)];picos.append((x,y))
    pts+=[(W,base),(W,H)];d.polygon(pts,fill=rgb(cor))
    if neve:
        for x,y in picos:
            a=(base-y)*.34;k=W/n*.5/(base-y+1)
            d.polygon([(x,y),(x+a*k,y+a),(x+a*k*.45,y+a*.72),(x+a*k*.1,y+a*1.08),(x-a*k*.35,y+a*.7),(x-a*k,y+a)],fill=rgb(neve))

# ---------- céus ----------
def ceu_praia():
    im=textura(grad(W,H,"#4fb4e8","#9bd8f2","#ffe6b8","#ffd9a0"),14,4);im=brilho(im,1500,150,150,"#fff6c8",.75);d=ImageDraw.Draw(im,"RGBA")
    d.ellipse((1452,102,1548,198),fill=(255,248,200))
    R=random.Random(2)
    for _ in range(11):
        x,y=R.uniform(0,W),R.uniform(60,300)
        for k in range(6):r=R.uniform(22,48);d.ellipse((x+k*34-r,y-r*.6+R.uniform(-10,10),x+k*34+r,y+r*.6),fill=(255,252,245,205))
    # morro tipo Pão de Açúcar ao longe, mar e espuma
    d.polygon([(120,520),(250,470),(330,330),(400,285),(470,330),(520,460),(640,480),(760,520)],fill=(104,150,156))
    d.polygon([(660,520),(820,430),(940,420),(1100,520)],fill=(128,170,170))
    d.rectangle((0,512,W,H),fill=(46,150,178))
    for i in range(520):
        x,y=R.uniform(0,W),R.uniform(516,H);l=10+(y-512)*.25;d.line((x,y,x+l,y),fill=(214,250,250,120),width=2+(y>640))
    d.polygon([(1180,506),(1214,506),(1200,440)],fill=(250,246,235));d.polygon([(1166,512),(1234,512),(1222,524),(1178,524)],fill=(176,70,60))
    return im
def ceu_neve():
    im=textura(grad(W,H,"#35508f","#6f8fc8","#b7cdea","#f4e3ea"),12,3);d=ImageDraw.Draw(im,"RGBA")
    R=random.Random(4)
    au=Image.new("RGBA",(W,H),(0,0,0,0));a=ImageDraw.Draw(au)
    for f,cor in((0,(130,255,205)),(1,(170,150,255))):
        for x in range(0,W,14):
            y=130+f*70+math.sin(x/170+f*2)*55+math.sin(x/61)*16;a.line((x,y,x,y+R.uniform(70,150)),fill=cor+(46,),width=12)
    im.paste(au.filter(ImageFilter.GaussianBlur(14)),(0,0),au.filter(ImageFilter.GaussianBlur(14)))
    im=brilho(im,330,140,110,"#fff8e8",.6);d=ImageDraw.Draw(im,"RGBA");d.ellipse((288,98,372,182),fill=(255,249,232))
    for _ in range(130):x,y=R.uniform(0,W),R.uniform(0,230);d.ellipse((x,y,x+3,y+3),fill=(255,255,255,190))
    serra(d,610,360,"#8ba3cb",7,"#f1f6ff",5);serra(d,690,270,"#6f88b4",9,"#e2ecfb",8)
    d.rectangle((0,680,W,H),fill=(206,220,242))
    return im
def ceu_arraia():
    im=textura(grad(W,H,"#0f1440","#2a2266","#6a3478","#c85f66"),14,3);d=ImageDraw.Draw(im,"RGBA")
    R=random.Random(6)
    for _ in range(420):x,y=R.uniform(0,W),R.uniform(0,470);r=R.choice((1,1,1,2,3));d.ellipse((x,y,x+r,y+r),fill=(255,250,230,R.randint(90,230)))
    im=brilho(im,330,130,110,"#ffe9b0",.45);d=ImageDraw.Draw(im,"RGBA");d.ellipse((288,88,372,172),fill=(253,240,196))
    for x,y,cor in((760,170,(255,110,130)),(1460,130,(110,230,210)),(1810,250,(255,205,80))):   # fogos
        im=brilho(im,x,y,90,"#%02x%02x%02x"%cor,.3);d=ImageDraw.Draw(im,"RGBA")
        for i in range(26):
            a=i/26*6.283;r=R.uniform(70,112)
            d.line((x+math.cos(a)*r*.35,y+math.sin(a)*r*.35,x+math.cos(a)*r,y+math.sin(a)*r),fill=cor+(170,),width=3)
            d.ellipse((x+math.cos(a)*r-4,y+math.sin(a)*r-4,x+math.cos(a)*r+4,y+math.sin(a)*r+4),fill=cor+(230,))
    serra(d,690,190,"#3b2458",6,None,3);serra(d,730,120,"#2b1a44",9,None,9)
    # igrejinha no alto do morro
    d.rectangle((1120,520,1230,600),fill=(58,38,84));d.polygon([(1110,522),(1175,478),(1240,522)],fill=(58,38,84));d.rectangle((1215,470,1262,600),fill=(58,38,84));d.polygon([(1208,470),(1238,420),(1268,470)],fill=(58,38,84))
    d.line((1238,420,1238,396),fill=(255,225,150),width=4);d.line((1229,405,1247,405),fill=(255,225,150),width=4)
    for x,y in((1140,548),(1190,548),(1232,500)):d.rectangle((x,y,x+16,y+26),fill=(255,196,90))
    for y0,n in((40,0),(120,2)):   # bandeirinhas ao longe
        for i in range(0,W,34):
            y=y0+math.sin((i%520)/520*math.pi)*62
            c=[(214,80,100),(230,178,60),(60,170,160),(140,100,210),(110,180,80)][(i//34+n)%5]
            d.polygon([(i,y),(i+27,y+3),(i+26,y+38),(i+14,y+26),(i+1,y+36)],fill=c+(175,))
    return im
def ceu_lua():
    im=textura(grad(W,H,"#03030d","#0c0c2a","#1b1946","#352a5c"),10,3)
    for x,y,r,c in((1500,520,330,"#5a2f86"),(600,200,260,"#163a6a"),(1000,640,300,"#70305e")):im=brilho(im,x,y,r,c,.35)
    d=ImageDraw.Draw(im,"RGBA");R=random.Random(8)
    for _ in range(900):x,y=R.uniform(0,W),R.uniform(0,H);r=R.choice((1,1,1,1,2,2,3));d.ellipse((x,y,x+r,y+r),fill=(255,255,255,R.randint(60,235)))
    cx,cy,r=1420,230,160;im=brilho(im,cx,cy,r+60,"#3c8fe0",.55)
    terra=grad(W,H,"#2f7fd0","#1d4f96").crop((0,0,2*r,2*r));t=ImageDraw.Draw(terra,"RGBA")
    for _ in range(34):
        x,y=R.uniform(0,2*r),R.uniform(0,2*r);a=R.uniform(12,44);t.ellipse((x-a,y-a*.6,x+a,y+a*.6),fill=R.choice([(79,160,96),(110,170,90),(176,156,98)]))
    for _ in range(16):
        x,y=R.uniform(0,2*r),R.uniform(0,2*r);a=R.uniform(30,70);t.ellipse((x-a,y-7,x+a,y+7),fill=(255,255,255,150))
    terra=terra.filter(ImageFilter.GaussianBlur(2))
    yy,xx=np.mgrid[0:2*r,0:2*r];sombra=np.clip(1.25-np.hypot(xx-r*.6,yy-r*.6)/(r*1.5),.18,1)[...,None]
    terra=Image.fromarray((np.array(terra)*sombra).astype(np.uint8));m=Image.new("L",(2*r,2*r),0);ImageDraw.Draw(m).ellipse((0,0,2*r-1,2*r-1),fill=255)
    im.paste(terra,(cx-r,cy-r),m)
    return im

# ---------- camada do meio, em 3D ----------
s=None
def cena(amb,forca_amb,sois):
    global s
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine="CYCLES"
    s.cycles.samples=32;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=2048,1024;s.view_settings.view_transform="Standard";s.render.film_transparent=True
    wo=bpy.data.worlds.new("w");s.world=wo;wo.use_nodes=True;bg=wo.node_tree.nodes["Background"];bg.inputs[0].default_value=(*amb,1);bg.inputs[1].default_value=forca_amb
    cam=bpy.data.cameras.new("c");cam.type="ORTHO";cam.ortho_scale=24;c=bpy.data.objects.new("c",cam);s.collection.objects.link(c);s.camera=c;c.location=(0,-20,9);c.rotation_euler=(math.radians(82),0,0)
    for e,cor,rx,rz in sois:
        l=bpy.data.lights.new("s","SUN");l.energy=e;l.color=cor;l.angle=.2;o=bpy.data.objects.new("s",l);s.collection.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
MATS={}
def mat(cor,rough=.6,metal=0,emis=0):
    m=bpy.data.materials.new("m");m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"]
    c=lin(cor);b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=rough;b.inputs["Metallic"].default_value=metal
    if emis:b.inputs["Emission Color"].default_value=(*c,1);b.inputs["Emission Strength"].default_value=emis
    return m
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

def cone(x,y,z,r,h,m,r2=0,n=24):return torno(x,y,z,[(0,0),(r,0),(r2,h),(0,h)],m,n)
def folhas(x,y,z,n,l,m,caida=1.0,leque=6.28,ang0=0):
    for i in range(n):
        a=ang0+i*leque/n;V=[];F=[];K=9
        for k in range(K+1):
            t=k/K;px=math.cos(a)*l*t;py=math.sin(a)*l*t*.6;pz=math.sin(t*2.4)*l*.32-t*t*l*.4*caida;w=math.sin(t*math.pi)*l*.13+.02
            V+=[(px-math.sin(a)*w,py+math.cos(a)*w*.6,pz-w*.3),(px,py,pz+w*.3),(px+math.sin(a)*w,py-math.cos(a)*w*.6,pz-w*.3)]
        for k in range(K):
            q=k*3;F+=[(q,q+1,q+4,q+3),(q+1,q+2,q+5,q+4)]
        me=bpy.data.meshes.new("f");me.from_pydata(V,[],F);me.update();o=obj(me,m);o.location=(x,y,z)
def monte(x,y,z,rx,rz,m,ry=2.0):
    o=torno(x,y,z,[(math.cos(t/10*1.5708),math.sin(t/10*1.5708)) for t in range(11)],m,40);o.scale=(rx,ry,rz);return o

def meio_praia():
    cena((.7,.8,.9),.8,[(3.0,(1,.86,.64),50,38),(.7,(.6,.75,1),60,-55)])
    areia=mat("#e6bd7c",.95);areia2=mat("#d8a665",.95);tronco=mat("#8a5a34",.9);folha=mat("#2f8f4a",.7);folha2=mat("#4cae4e",.7);coco=mat("#6b4a24",.6)
    palha=mat("#c99a48",.9);mad=mat("#9a6436",.8);verm=mat("#d9483b",.6);branco=mat("#f3ead8",.6);azul=mat("#2f74b8",.5);amar=mat("#f0b429",.5);verde=mat("#2fa58c",.5)
    for x,rx,rz in((-10,5,1.3),(-3,6,.8),(4,5,1.2),(11,5,1.6)):monte(x,1.5,0,rx,rz,areia if x%2 else areia2)
    box(0,2,.2,30,3,.5,areia)
    def coqueiro(x,h,inc):
        pts=[(x+inc*(t/10)**2,.8,t/10*h) for t in range(11)]
        for i in range(10):
            a,b=pts[i],pts[i+1];tubo([a,b],.3-.015*i,tronco);torno(a[0],a[1],a[2],[(.33-.015*i,0),(.37-.015*i,.06),(.3-.015*i,.12)],coco,14)
        tx,ty,tz=pts[-1];folhas(tx,ty,tz,9,3.3,folha,1.1);folhas(tx,ty-.1,tz+.15,7,2.5,folha2,.6,6.28,.4)
        for dx in(-.28,.22,0):bola(tx+dx,ty-.4,tz-.28-abs(dx),.26,coco)
    coqueiro(-11,8.4,1.9);coqueiro(-8.6,5.8,-1.2);coqueiro(9.6,7.6,-2.0);coqueiro(11.8,5.4,.8)
    def guardasol(x,z,c1,c2,inc):
        tubo([(x,0,z),(x+inc,0,z+3)],.07,branco)
        for i in range(12):
            a,b=i*math.pi/6,(i+1)*math.pi/6;V=[(0,0,.9)]+[(math.cos(q)*1.6,math.sin(q)*1.6,.1) for q in(a,(a+b)/2,b)]
            me=bpy.data.meshes.new("g");me.from_pydata(V,[],[(0,1,2),(0,2,3)]);me.update();o=obj(me,c1 if i%2 else c2);o.location=(x+inc,0,z+2.55);o.rotation_euler=(math.radians(-10),math.radians(inc*14),0)
        bola(x+inc,0,z+3.5,.12,amar)
    guardasol(-6,.8,verm,branco,.3);guardasol(3.2,1.1,azul,amar,-.35);guardasol(7,.9,verde,branco,.2)
    # quiosque
    for dx in(-1.9,1.9):tubo([(dx-1.2,.6,.3),(dx-1.2,.6,4)],.16,mad)
    box(-1.2,.4,1.4,4.2,1.1,1.8,mad)
    for k in range(10):box(-3.1+k*.42,-.18,1.4,.34,.06,1.7,mat("#b07a44" if k%2 else "#8f5c30",.8))
    box(-1.2,.3,2.4,4.6,1.5,.2,branco)
    for i,(r,z) in enumerate(((3.2,3.9),(2.55,4.45),(1.8,5.0))):
        cone(-1.2,.6,z,r,1.0,palha,r*.45,36)
        for k in range(46):
            a=k/46*6.283;tubo([(-1.2+math.cos(a)*r*.9,.6+math.sin(a)*r*.9,z+.14),(-1.2+math.cos(a)*r*1.06,.6+math.sin(a)*r*1.06,z-.34-random.random()*.2)],.045,palha)
    cone(-1.2,.6,5.9,.6,.8,palha)
    box(-1.2,-.3,3.5,2.4,.12,.65,verde);
    for k in range(4):bola(-2+k*.55,-.45,2.75,.24,mat(["#f2a33a","#7ac043","#e8556a","#f6d038"][k],.4))
    for x,m1,m2,g in((5.2,amar,verm,.18),(5.95,verde,branco,-.12),(-7.4,azul,branco,-.2)):
        o=bola(x,.2,1.9,.48,m1,3.6);o.scale=(1,.22,1);o.rotation_euler=(0,g,0);box(x+math.sin(g)*.2,.04,1.9,.16,.04,3,m2,(0,g,0))
    # cadeira de praia e balde
    for x in(1.2,8.4):
        for k in range(5):box(x+k*.2,-.3,1.1+k*.02,.18,.7,.1,azul if k%2 else branco)
        for k in range(5):box(x+1.0+k*.09,-.3,1.3+k*.22,.14,.7,.2,azul if k%2 else branco,(0,.5,0))
        for dx in(0,.9):tubo([(x+dx,-.3,.4),(x+dx+.2,-.3,1.1)],.05,mad)
    torno(-4.2,-.6,.55,[(0,0),(.3,0),(.42,.55),(.36,.55)],verm)

def meio_neve():
    cena((.55,.66,.95),.85,[(2.4,(1,.86,.72),52,40),(.9,(.55,.68,1),58,-52)])
    neve=mat("#e8f1ff",.75);sombra=mat("#c4d5f2",.8);folha=mat("#2c6258",.8);folha2=mat("#3d7a66",.8);tronco=mat("#6a4433",.9);mad=mat("#8a5236",.85);luz=mat("#ffc55c",.5,0,2.6);verm=mat("#c8403c",.6);pedra=mat("#77809a",.9);preto=mat("#22202c",.6);laranja=mat("#f08a2a",.6)
    for x,rx,rz,m in((-10,5.5,2.1,neve),(-4,5,1.1,sombra),(3,6,1.6,neve),(10,5.5,2.4,sombra)):monte(x,1.8,0,rx,rz,m)
    box(0,2,.2,30,3,.6,neve)
    def pinheiro(x,y,z,e):
        cone(x,y,z,.18*e,.8*e,tronco,.16*e)
        for i in range(4):
            r=(1.35-i*.26)*e;zz=z+(.6+i*.78)*e;cone(x,y,zz,r,1.3*e,folha if i%2 else folha2,.08,14);cone(x,y,zz+.62*e,r*.56,.7*e,neve,.06,14)
    def araucaria(x,y,z,h):
        tubo([(x,y,z),(x+.15,y,z+h)],.24,tronco)
        for i,(zz,l) in enumerate(((h*.66,2.2),(h*.83,2.7),(h*1.0,2.0))):
            for k in range(8):
                a=k*.785+i*.4;px,py=math.cos(a)*l,math.sin(a)*l*.5
                tubo([(x+.1,y,z+zz-.3),(x+px*.6,y+py*.6,z+zz-.25),(x+px,y+py,z+zz+.3)],.09,tronco)
                for q in range(5):bola(x+px+random.uniform(-.28,.28),y+py+random.uniform(-.2,.2),z+zz+.3+random.uniform(-.05,.3),.34,folha if q%2 else folha2,.6)
                bola(x+px,y+py-.05,z+zz+.68,.36,neve,.32)
    araucaria(-9.8,1,1.4,6.6);araucaria(10.4,1,1.6,5.8)
    for x,e in((-12,1.3),(-7.6,.9),(-6.3,1.2),(5.9,1.0),(7.4,1.45),(12.2,1.0),(2.6,.7)):pinheiro(x,.8+random.random(),.6+random.random()*.6,e)
    # chalé de toras com janelas acesas e chaminé
    for k in range(9):tubo([(-3.4,0,.7+k*.33),(1.4,0,.7+k*.33)],.19,mad)
    box(-1,.7,2.1,4.6,1.2,3,tronco)
    for side in(-1,1):
        box(-1+side*1.45,.1,4.35,3.45,2.1,.22,verm,(0,side*.6,0));box(-1+side*1.45,.05,4.55,3.5,2.15,.3,neve,(0,side*.6,0))
    for k in range(5):tubo([(-3+k*.45,.15,3.7+k*.34),(1-k*.45,.15,3.7+k*.34)],.18,mad)
    for x in(-2.4,.4):
        box(x,-.24,2.2,.95,.1,.95,luz);box(x,-.3,2.2,.08,.06,.95,tronco);box(x,-.3,2.2,.95,.06,.08,tronco);box(x,-.34,1.66,1.2,.25,.14,neve)
    box(-1,-.24,1.4,.9,.1,1.6,verm);box(.9,.3,5.0,.6,.6,1.5,pedra);box(.9,.3,5.8,.8,.8,.2,neve)
    for k in range(7):bola(.9+k*.22+random.uniform(-.1,.1),.3,6.3+k*.34,.2+k*.07,sombra)
    # boneco de neve e cerca
    bola(4.3,-.3,1.35,.75,neve);bola(4.3,-.3,2.35,.52,neve);bola(4.3,-.3,3.1,.37,neve)
    tubo([(4.3,-.65,3.12),(4.75,-.9,3.06)],.07,laranja)
    for dx in(-.13,.13):bola(4.3+dx,-.66,3.24,.05,preto)
    for k in range(3):bola(4.3,-1.04+k*.02,2.15+k*.22,.06,preto)
    torno(4.3,-.3,2.72,[(.4,0),(.46,.1),(.34,.18)],verm);cone(4.3,-.3,3.38,.3,.5,preto,.27)
    for side in(-1,1):tubo([(4.3+side*.45,-.3,2.4),(4.3+side*1.2,-.3,3.0),(4.3+side*1.3,-.3,3.3)],.045,tronco)
    for k in range(16):
        x=6.4+k*.34;box(x,-.6,1.0,.14,.14,1.0,mad);bola(x,-.6,1.55,.13,neve,.6)
    box(9,-.6,1.2,5.6,.08,.1,mad)
    for k in range(240):bola(random.uniform(-12,12),random.uniform(-2,0),random.uniform(1,11),random.uniform(.015,.045),neve)

def meio_arraia():
    cena((.3,.22,.55),.9,[(1.5,(.6,.66,1),48,-40),(1.3,(1,.6,.35),66,35)])
    terra=mat("#7a4630",.95);mad=mat("#8a5832",.85);verm=mat("#d8434f",.6);branco=mat("#efe3cc",.6);azul=mat("#2f6fb5",.55);amar=mat("#f0b12e",.55);verde=mat("#3aa06a",.6);roxo=mat("#8a55c0",.6)
    palha=mat("#d8a43e",.9);fogo=mat("#ff7a1e",.4,0,5);fogo2=mat("#ffd45a",.4,0,6);lamp=mat("#ffd070",.4,0,3.2);preto=mat("#241830",.8)
    box(0,2,.2,30,3,.6,terra)
    for x,rz in((-10,1.0),(0,.6),(10,1.2)):monte(x,2,0,6,rz,terra)
    def barraca(x,c1,c2,w=3.6):
        for dx in(-w/2+.15,w/2-.15):tubo([(x+dx,.2,.5),(x+dx,.2,3.9)],.11,mad)
        box(x,.2,1.35,w,1.2,1.5,mad)
        n=int(w/.45)
        for k in range(n):
            px=x-w/2+w/n*(k+.5);m=c1 if k%2 else c2
            box(px,-.44,1.35,w/n*.92,.06,1.3,m);box(px,.0,4.25,w/n,1.7,.1,m,(math.radians(24),0,0));cone(px,-.8,3.55,w/n*.5,.4,m,w/n*.5,10);bola(px,-.8,3.55,w/n*.5,m,.8)
        box(x,.6,4.9,w*.8,.3,.5,branco);box(x,.1,2.2,w+.2,1.4,.16,branco)
        for k in range(5):
            px=x-w/2+.5+k*(w-1)/4;torno(px,-.2,2.3,[(0,0),(.22,0),(.3,.34),(.26,.36)],(amar,branco,verde,verm,amar)[k]);bola(px,-.2,2.72,.2,amar,.7)
        bola(x,-.5,3.3,.2,lamp)
    barraca(-8.6,verm,branco,4.2);barraca(-3.4,azul,amar,3.4);barraca(6.8,verde,branco,3.6);barraca(11,roxo,amar,3)
    # fogueira
    for k in range(5):
        z=.65+k*.34;l=1.5-k*.2
        for dy in(-l*.5,l*.5):tubo([(1.6-l,dy,z),(1.6+l,dy,z)],.13,mad)
        for dx in(-l*.7,l*.7):tubo([(1.6+dx,-l*.65,z+.17),(1.6+dx,l*.65,z+.17)],.13,mad)
    for dx,h,r,m in((0,3.0,.75,fogo),(-.45,2.0,.45,fogo),(.5,2.3,.5,fogo),(0,1.9,.4,fogo2),(.15,1.3,.28,fogo2)):
        cone(1.6+dx,-.1*(m is fogo2)*6,1.9,r,h,m,0,16);bola(1.6+dx,-.1*(m is fogo2)*6,1.95,r,m,.7)
    for k in range(26):bola(1.6+random.uniform(-1,1),random.uniform(-.5,.5),random.uniform(3.5,7),random.uniform(.025,.06),fogo2)
    for x,n in((-6,3),(4,2),(9,1),(-11.6,2)):
        for k in range(n):
            box(x+k*.3,-.7,.85+k*.62,1.5-k*.25,.8,.6,palha,bev=.14)
            for d in(-.35,.35):box(x+k*.3+d*(1-k*.2),-.72,.85+k*.62,.08,.86,.62,mad)
    def varal(x0,x1,z,cai):
        pts=[(x0+(x1-x0)*t/16,-.2,z-math.sin(t/16*math.pi)*cai) for t in range(17)];tubo(pts,.025,preto)
        for i in range(16):
            a,b=pts[i],pts[i+1];me=bpy.data.meshes.new("v");me.from_pydata([a,b,((a[0]+b[0])/2,-.2,(a[2]+b[2])/2-.62)],[],[(0,1,2)]);me.update();obj(me,(verm,amar,azul,verde,roxo,branco)[i%6])
            if i%4==2:bola(a[0],-.35,a[2]-.2,.16,lamp)
    for x in(-12,-4,4,12):tubo([(x,.5,0),(x,.5,8.4)],.12,mad)
    varal(-12,-4,8.3,1.2);varal(-4,4,8.3,1.5);varal(4,12,8.3,1.1)

def meio_lua():
    cena((.25,.22,.5),.75,[(3.0,(.9,.92,1),55,48),(1.1,(.55,.4,1),65,-60)])
    r1=mat("#9c9ab4",.95);r2=mat("#7c7a9a",.95);escuro=mat("#4c4a70",.95);metal=mat("#c9ccd8",.35,.7);ouro=mat("#d9a62e",.35,.8);verde=mat("#3fbf6a",.6);amar=mat("#ffd23f",.5);verm=mat("#e0503c",.6)
    cri=mat("#5ff0e0",.2,0,2.2);cri2=mat("#c98bff",.2,0,2.0);luz=mat("#ffd87a",.4,0,3)
    for x,rx,rz,m in((-11,4.5,2.6,r2),(-5,5,1.3,r1),(2,4,.9,r2),(8,5,2.0,r1),(12,3.5,3.0,r2)):monte(x,2,0,rx,rz,m)
    box(0,2,.2,30,3,.6,r1)
    def cratera(x,y,z,r):
        torno(x,y,z,[(r*1.35,0),(r*1.1,r*.3),(r*.95,r*.34),(r*.75,r*.1),(0,r*.05)],r1,30);torno(x,y,z+r*.07,[(r*.7,0),(0,.01)],escuro,30)
    for x,r in((-8,1.1),(-1.5,.7),(5,.9),(10.5,.6)):cratera(x,-.6,.5,r)
    def pedra(x,y,z,r):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r)
        for v in bm.verts:v.co*=random.uniform(.72,1.2)
        me=bpy.data.meshes.new("p");bm.to_mesh(me);bm.free();o=obj(me,random.choice((r1,r2,escuro)));o.location=(x,y,z);o.scale=(1,1,.75)
    for k in range(46):pedra(random.uniform(-12,12),random.uniform(-1.5,.8),.6+random.random()*.3,random.uniform(.12,.55))
    for x,y,z,m in((-10,.3,2.2,cri),(-3.6,.6,1.3,cri2),(7.4,.3,2.2,cri),(11.4,.5,2.6,cri2)):
        for dx,h,g in((0,1.9,0),(-.4,1.1,-.45),(.45,1.3,.4),(.15,.8,.9)):
            o=cone(x+dx,y,z-.4,.22,h,m,.02,6);o.rotation_euler=(0,g,0)
    # módulo pousado
    for dx in(-1.5,1.5):
        tubo([(-2.6+dx*.5,0,2.6),(-2.6+dx,-.3,.7)],.09,metal);torno(-2.6+dx,-.3,.6,[(0,0),(.35,0),(.2,.12),(0,.12)],ouro)
    box(-2.6,0,2.9,2.2,1.5,1.0,ouro,bev=.2);torno(-2.6,0,3.4,[(.95,0),(1.0,.5),(.8,1.3),(.3,1.6),(0,1.65)],metal,8)
    bola(-2.6,-.9,4.25,.34,cri);tubo([(-2.6,0,5),(-2.6,0,6.1)],.04,metal);bola(-2.6,0,6.2,.13,luz)
    # antena parabólica e bandeira com um rabo de lagartixa
    tubo([(4.4,0,.5),(4.4,0,3.2)],.12,metal);o=torno(4.4,-.1,3.5,[(0,0),(.7,.12),(1.3,.45),(1.36,.55)],metal,32);o.rotation_euler=(math.radians(55),math.radians(-28),0)
    tubo([(4.4,-.1,3.5),(3.9,-.9,4.1)],.035,metal);bola(3.9,-.9,4.1,.12,verm)
    tubo([(1.0,-.4,.6),(1.0,-.4,4.4)],.05,metal);box(1.75,-.4,3.95,1.5,.04,.95,verde)
    tubo([(1.35,-.5,3.7),(1.75,-.5,3.8),(2.05,-.5,4.0),(2.0,-.5,4.25),(1.8,-.5,4.2)],.085,amar)
    for x,z in((9.2,6.8),(-8.4,7.6),(-6.6,5.6),(7,8.8)):
        for k in range(3):pedra(x+k*.6-.6,.5,z-(k%2)*.4,.62-k*.14)

NEVOA={"praia":("#bfe0e6",.3),"neve":("#aec4ea",.3),"arraia":("#4a2c6e",.3),"lua":("#252250",.34)}
CEUS={"praia":ceu_praia,"neve":ceu_neve,"arraia":ceu_arraia,"lua":ceu_lua};MEIOS={"praia":meio_praia,"neve":meio_neve,"arraia":meio_arraia,"lua":meio_lua}
if __name__=="__main__":
    for n in (sys.argv[2].split(",") if len(sys.argv)>2 else CEUS):
        random.seed(11);ceu=CEUS[n]();ceu.filter(ImageFilter.GaussianBlur(1.4)).save(f"{OUT}/{n}_ceu.webp",quality=82,method=6)
        MEIOS[n]();s.render.filepath=f"{TMP}/{n}_meio.png";bpy.ops.render.render(write_still=True)
        m=np.array(Image.open(f"{TMP}/{n}_meio.png").convert("RGBA"),np.float32);cor,f=NEVOA[n]
        # recua o plano: névoa, para o terreno, as lagartixas e os tiros saltarem na frente
        m[...,:3]+=(np.array(rgb(cor),np.float32)-m[...,:3])*f
        Image.fromarray(np.clip(m,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3)).save(f"{OUT}/{n}_meio.webp",quality=82,method=6)
        print("pronto",n)
