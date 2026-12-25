"""Fundo dos mapas urbanos (entardecer roxo). uso: python3 urbano.py pasta_texturas saida"""
import bpy,math,random,sys,numpy as np,cv2
TEX,OUT=sys.argv[1],sys.argv[2];random.seed(11);np.random.seed(11)
exec(open(__file__.replace("urbano.py","quintal.py")).read().split("def new(res,samples):")[0].split("TEX,OUT=")[0])
src=open(__file__.replace("urbano.py","quintal.py")).read()
exec(src[src.index("def mat(name"):src.index("def greens(")])

# ---------- céu pintado: degradê, nuvens, lua e cidade distante ----------
W,H=2048,768
def bgr(h): return np.array([int(h[5:7],16),int(h[3:5],16),int(h[1:3],16)],np.float32)
stops=[(0,"#2a1f5c"),(.32,"#6a3f93"),(.56,"#c6679a"),(.74,"#ff9c74"),(1,"#ffcf8a")]
yy=np.linspace(0,1,H);col=np.stack([np.interp(yy,[s[0] for s in stops],[bgr(s[1])[c] for s in stops]) for c in range(3)],1)
sky=np.repeat(col[:,None,:],W,1).astype(np.float32)
def noise(sx,sy):
    out=0
    for o,a in ((1,.55),(2,.27),(4,.13),(8,.07)):
        n=np.random.rand(int(sy*o)+2,int(sx*o)+2).astype(np.float32);out=out+a*cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)
    return out
for sx,sy,thr,cor,al,dy in ((5,9,.52,"#4a2f7d",.85,14),(7,14,.56,"#f0859a",.7,-6)):
    n=noise(sx,sy);m=np.clip((n-thr)*4.5,0,1)*np.interp(yy,[0,.1,.6,.82],[.5,1,.8,0])[:,None]
    lit=np.roll(m,dy,0);sky+=(bgr(cor)-sky)*(m*al)[...,None];sky+=(bgr("#ffc2a0")-sky)*(np.clip(m-lit,0,1)*.7)[...,None]
mx,my,r=1560,190,92
X,Y=np.meshgrid(np.arange(W),np.arange(H));d=np.hypot(X-mx,Y-my).astype(np.float32)
sky+=(bgr("#ffd9b8")-sky)*(np.exp(-np.maximum(d-r,0)/70)*.55)[...,None]
moon=np.clip(r-d+1,0,1);tex=noise(30,11)
mc=bgr("#ffe6c4")+(bgr("#e9a98f")-bgr("#ffe6c4"))*np.clip((tex-.46)*3,0,1)[...,None]
sky+=(mc-sky)*moon[...,None]
img=np.clip(sky,0,255).astype(np.uint8)
for base,cor,luz,mn,mxh in ((600,"#8a4f86","#ffc98a",40,170),(690,"#553468","#ffd27a",60,230)):
    x=-20
    while x<W:
        w=random.randint(46,120);h=random.randint(mn,mxh);c=tuple(int(v) for v in bgr(cor));top=base-h
        cv2.rectangle(img,(x,top),(x+w,H),c,-1)
        k=random.random()
        if k<.3: cv2.rectangle(img,(x+w//4,top-18),(x+3*w//4,top),c,-1)
        elif k<.45:
            cv2.ellipse(img,(x+w//2,top-34),(20,9),0,0,360,c,-1,cv2.LINE_AA);cv2.rectangle(img,(x+w//2-20,top-34),(x+w//2+20,top-12),c,-1)
            for q in (-14,14): cv2.line(img,(x+w//2+q,top-12),(x+w//2+q,top),c,3,cv2.LINE_AA)
        elif k<.65:
            cv2.line(img,(x+w//2,top-50),(x+w//2,top),c,2,cv2.LINE_AA)
            for q,l in ((-44,16),(-34,12),(-24,8)): cv2.line(img,(x+w//2-l,top+q),(x+w//2+l,top+q),c,2,cv2.LINE_AA)
        for j in range(top+12,H-8,22):
            for i in range(x+8,x+w-10,17):
                if random.random()<.13: cv2.rectangle(img,(i,j),(i+6,j+9),tuple(int(v) for v in bgr(luz)),-1)
        x+=w+random.randint(-6,14)
    haze=np.clip((Y-(base-200))/(H-base+200),0,1).astype(np.float32)*.35
    img=np.clip(img+(bgr("#d07a9c")-img)*(haze*(Y>base-60))[...,None]*.5,0,255).astype(np.uint8)
cv2.imwrite(OUT+"/ceu.png",img)

# ---------- camada do meio em 3D: prédios, caixas-d'água, antenas, janelas ----------
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine="CYCLES"
s.cycles.samples=40;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=2048,1024;s.view_settings.view_transform="Standard";s.render.film_transparent=True
w=bpy.data.worlds.new("w");s.world=w;w.use_nodes=True;bg=w.node_tree.nodes["Background"];bg.inputs[0].default_value=(.16,.1,.36,1);bg.inputs[1].default_value=1.1
cam=bpy.data.cameras.new("c");cam.type="ORTHO";cam.ortho_scale=24;c=bpy.data.objects.new("c",cam);s.collection.objects.link(c);s.camera=c;c.location=(0,-20,9);c.rotation_euler=(math.radians(82),0,0);cam.shift_y=0
def sun(e,cor,rx,rz):
    l=bpy.data.lights.new("s","SUN");l.energy=e;l.color=cor;l.angle=.08;o=bpy.data.objects.new("s",l);s.collection.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
sun(3.2,(1,.5,.3),62,58);sun(1.0,(.45,.35,1),50,-50)
def emis(name,cor,f):
    m=mat(name,cor);b=m.node_tree.nodes["Principled BSDF"];b.inputs["Emission Color"].default_value=(*cor,1);b.inputs["Emission Strength"].default_value=f;return m
walls=[mat("p%d"%i,img="worn_mossy_plasterwall.jpg",scale=.28,tint=t) for i,t in enumerate([(.8,.45,.55),(.55,.45,.8),(.9,.62,.4),(.4,.55,.7),(.7,.6,.65)])]
walls.append(mat("br",img="red_brick_03.jpg",scale=.4,tint=(.8,.6,.7)))
lit=emis("lit",(1,.42,.07),1.5);dark=mat("dk",(.03,.025,.07),rough=.2);frame=mat("fr",(.12,.07,.08));trim=mat("tr",(.3,.2,.3));metal=mat("mt",(.06,.05,.1),rough=.45);blue=mat("bl",(.02,.07,.28),rough=.35)
wood=mat("wd",img="wood_planks_dirt.jpg",scale=.7,tint=(.8,.6,.6));tile=mat("tl",(.3,.06,.05),rough=.6);leafm=mat("lf",(.03,.12,.04),rough=.6);dishm=mat("ds",(.5,.45,.55),rough=.4)
def cyl(x,y,z,r,h,m,v=24,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z));o=bpy.context.object;o.data.materials.append(m);return o
def bush(x,y,z,r):
    for i in range(46):
        a=random.uniform(0,6.28);b=random.uniform(-.4,1.5);d=r*random.uniform(.4,1)
        o=box(x+math.cos(a)*math.cos(b)*d,y+math.sin(a)*math.cos(b)*d*.5,z+math.sin(b)*d,r*.5,.04,r*.28,leafm,(random.random(),random.random()*2,random.random()*3),.02)
def window(x,y,z,on):
    box(x,y,z,.62,.12,.82,frame);box(x,y-.05,z,.5,.08,.7,lit if on else dark);box(x,y-.1,z,.04,.04,.7,frame);box(x,y-.1,z+.05,.5,.04,.04,frame);box(x,y-.14,z-.46,.76,.22,.09,trim)
def antenna(x,y,z):
    h=random.uniform(1.4,2.2);cyl(x,y,z+h/2,.025,h,metal,6)
    for k,l in ((0,.9),(.22,.72),(.44,.55)): box(x,y,z+h-k,l,.04,.04,metal,(0,random.uniform(-.04,.04),0),.005)
def tank(x,y,z):
    for dx in (-.55,.55):
        for dy in (-.4,.4): box(x+dx,y+dy,z+.7,.09,.09,1.4,metal)
    box(x,y,z+.75,1.25,.06,.06,metal,(0,math.radians(48),0));box(x,y,z+.75,1.25,.06,.06,metal,(0,math.radians(-48),0))
    cyl(x,y,z+2.05,.85,1.3,blue);
    for k in (1.55,2.05,2.55): cyl(x,y,z+k,.88,.07,metal)
    cyl(x,y,z+2.9,.9,.42,blue,24,.12)
x=-12.5;i=0
while x<12.5:
    bw=random.uniform(2.1,3.8);h=random.uniform(2.6,5.4);y=random.uniform(0,2.2);cx=x+bw/2;m=walls[i%len(walls)] if random.random()<.7 else random.choice(walls)
    box(cx,y,h/2,bw,1.6,h,m,bev=.03);box(cx,y-.02,h+.1,bw+.22,1.8,.2,trim)
    fy=y-.82
    cols=max(1,int(bw/1.05));
    for j in range(int((h-.6)/1.25)):
        for k in range(cols):
            if random.random()<.82: window(cx+(k-(cols-1)/2)*.98,fy,h-.95-j*1.25,random.random()<.45)
    if random.random()<.5:
        for k in range(int(bw/.24)+1):
            for q in range(3): box(x+k*.24,fy-.06-q*.2,h-.02-q*.14,.21,.3,.07,tile,(math.radians(32),0,0),.03)
    top=h+.2;r=random.random()
    if i%4==1: tank(cx,y,top)
    elif r<.45: antenna(cx+random.uniform(-.5,.5),y,top)
    elif r<.65:
        cyl(cx,y,top+.35,.04,.7,metal,6);o=cyl(cx,y-.1,top+.85,.55,.08,dishm,28);o.rotation_euler=(math.radians(62),math.radians(20),0)
    else: box(cx-.4,y,top+.45,.55,.6,.9,walls[5]);box(cx-.4,y,top+.95,.72,.75,.12,trim)
    if random.random()<.55: bush(x+random.choice((.2,bw-.2)),fy,h+.25,random.uniform(.3,.55))
    if random.random()<.45:
        for k in range(int(random.uniform(3,9))): bush(x+.12+random.uniform(-.08,.08),fy-.05,h-k*.32,.19)
    if i%3==0:
        for k in range(14):
            t=k/13;cyl(x+bw*t,fy-.5,h-.25-math.sin(t*math.pi)*.4,.055,.1,emis("bulb%d_%d"%(i,k),(1,.55,.15),2.6),8)
    x+=bw+random.uniform(-.15,.25);i+=1
s.render.filepath=OUT+"/meio.png";bpy.ops.render.render(write_still=True)
m=cv2.imread(OUT+"/meio.png",-1).astype(np.float32)
# névoa roxa e brilho das luzes
rgb,a=m[...,:3],m[...,3:]/255
rgb=rgb+(bgr("#8a4f8f")-rgb)*.2
bright=np.where((rgb[...,2:3]>225)&(rgb[...,1:2]>130),rgb,0)*a
glow=cv2.resize(cv2.GaussianBlur(cv2.resize(bright,(512,256)),(0,0),4),(2048,1024))
rgb=np.clip(rgb+glow*.8,0,255)
cv2.imwrite(OUT+"/meio.png",np.dstack([rgb,m[...,3]]).astype(np.uint8))
def save(n,q):
    from PIL import Image
    Image.open(OUT+"/"+n+".png").save(OUT+"/urbano_"+n+".webp",quality=q,method=5)
save("ceu",84);save("meio",84)
