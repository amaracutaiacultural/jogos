"""Camadas do Quintal da Vó. uso: python3 quintal.py pasta_texturas saida"""
import bpy,bmesh,math,random,sys
from mathutils import Vector
TEX,OUT=sys.argv[1],sys.argv[2];random.seed(5)

def new(res,samples):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine="CYCLES"
    s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=res;s.view_settings.view_transform="Standard"
    w=bpy.data.worlds.new("w");s.world=w;w.use_nodes=True;nt=w.node_tree
    env=nt.nodes.new("ShaderNodeTexEnvironment");env.image=bpy.data.images.load(TEX+"/env.jpg")
    mp=nt.nodes.new("ShaderNodeMapping");tc=nt.nodes.new("ShaderNodeTexCoord");nt.links.new(tc.outputs["Generated"],mp.inputs[0]);mp.inputs["Rotation"].default_value=(0,0,math.radians(200));nt.links.new(mp.outputs[0],env.inputs[0])
    bg=nt.nodes["Background"];nt.links.new(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.85
    cam=bpy.data.cameras.new("c");cam.lens=32;c=bpy.data.objects.new("c",cam);s.collection.objects.link(c);s.camera=c
    c.location=(0,-14,2.4);c.rotation_euler=(math.radians(96),0,0)
    l=bpy.data.lights.new("sun","SUN");l.energy=3.4;l.color=(1,.82,.55);l.angle=.05;o=bpy.data.objects.new("sun",l);s.collection.objects.link(o);o.rotation_euler=(math.radians(52),0,math.radians(-42))
    return s,cam
def mat(name,color=None,img=None,rough=.75,scale=1,trans=0,tint=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes["Principled BSDF"];b.inputs["Roughness"].default_value=rough
    if color:b.inputs["Base Color"].default_value=(*color,1)
    if img:
        t=nt.nodes.new("ShaderNodeTexImage");t.image=bpy.data.images.load(TEX+"/"+img);t.projection="BOX";t.projection_blend=.2
        tc=nt.nodes.new("ShaderNodeTexCoord");mp=nt.nodes.new("ShaderNodeMapping");mp.inputs["Scale"].default_value=(scale,)*3
        nt.links.new(tc.outputs["Object"],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs[0])
        if tint:
            x=nt.nodes.new("ShaderNodeMix");x.data_type="RGBA";x.blend_type="MULTIPLY";x.inputs["Factor"].default_value=1;x.inputs["B"].default_value=(*tint,1)
            nt.links.new(t.outputs[0],x.inputs["A"]);nt.links.new(x.outputs["Result"],b.inputs["Base Color"])
        else:nt.links.new(t.outputs[0],b.inputs["Base Color"])
    return m
def add(me,m,smooth=False):
    o=bpy.data.objects.new("o",me);bpy.context.collection.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def mesh(verts,faces,m,smooth=True):
    me=bpy.data.meshes.new("m");me.from_pydata(verts,[],faces);me.update();return add(me,m,smooth)
def box(x,y,z,sx,sy,sz,m,rot=(0,0,0),bev=.04):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:v.co.x*=sx;v.co.y*=sy;v.co.z*=sz
    me=bpy.data.meshes.new("b");bm.to_mesh(me);bm.free();o=add(me,m);o.location=(x,y,z);o.rotation_euler=rot
    md=o.modifiers.new("b","BEVEL");md.width=bev;md.segments=2;return o
def tube(pts,r,m,taper=1):
    cu=bpy.data.curves.new("c","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.use_fill_caps=True
    sp=cu.splines.new("BEZIER");sp.bezier_points.add(len(pts)-1)
    for i,(bp,p) in enumerate(zip(sp.bezier_points,pts)):
        bp.co=p;bp.handle_left_type=bp.handle_right_type="AUTO";bp.radius=1-(1-taper)*i/(len(pts)-1)
    cu.materials.append(m);o=bpy.data.objects.new("c",cu);bpy.context.collection.objects.link(o);return o

def leaf(base,ang,length,width,lean,greens,droop=.55):
    """folha de bananeira rasgada"""
    n=46;d=Vector((math.cos(ang),lean,math.sin(ang)));side=d.cross(Vector((0,1,0))).normalized()
    mid=[];V=[];F=[]
    for i in range(n+1):
        t=i/n;p=Vector(base)+d*length*t+Vector((0,0,-droop*length*t*t));mid.append(p)
    tear={1:set(random.sample(range(10,n-4),4)),-1:set(random.sample(range(10,n-4),4))}
    m=random.choice(greens)
    for s in (-1,1):
        for i in range(n):
            if i in tear[s]:continue
            q=[]
            for j in (i,i+1):
                t=j/n;w=width*math.sin(math.pi*min(.98,max(.03,t)))**.6*(1 if t>.12 else t/.12)
                edge=mid[j]+side*s*w+Vector((0,-.18*w+random.uniform(-.02,.02),-.22*w))
                q.append((mid[j],edge))
            k=len(V);V+= [q[0][0],q[0][1],q[1][1],q[1][0]];F.append((k,k+1,k+2,k+3))
    mesh(V,F,m)
    tube([mid[0],mid[n//3],mid[2*n//3],mid[-1]],.045,greens[-1],.15)
def greens(dim=1):
    out=[]
    for i,c in enumerate([(.06,.22,.015),(.1,.3,.02),(.16,.36,.03),(.2,.3,.02)]):
        m=mat("g%d"%i,tuple(v*dim for v in c),rough=.45);b=m.node_tree.nodes["Principled BSDF"]
        b.inputs["Emission Color"].default_value=(c[0]*dim,c[1]*dim,c[2]*dim,1);b.inputs["Emission Strength"].default_value=.12;out.append(m)
    return out
def banana(x,y,h,g):
    stem=mat("stem",(.17,.2,.04),rough=.8)
    tube([(x,y,-1),(x+.15,y,h*.5),(x,y,h)],.24,stem,.55)
    for i in range(11):
        a=math.radians(random.uniform(5,175));leaf((x,y+random.uniform(-.3,.3),h+random.uniform(-.4,.25)),a,random.uniform(2.4,3.8),random.uniform(.45,.75),random.uniform(-.35,.3),g,random.uniform(.25,.65))
def pot(x,y,z,r,m,g,broken=False):
    prof=[(r*.62,0),(r*.92,r*.9),(r,r*1.15),(r*1.14,r*1.17),(r*1.14,r*1.4),(r*.98,r*1.4),(r*.9,r*1.15)]
    n=32;V=[];F=[]
    for pr,pz in prof:
        for i in range(n):
            a=i/n*math.tau;cut=1
            if broken and pz>r*.8 and .62<i/n<.86:pz2=r*.8+random.uniform(-.1,.15)
            else:pz2=pz
            V.append((x+math.cos(a)*pr,y+math.sin(a)*pr,z+pz2))
    for k in range(len(prof)-1):
        for i in range(n):F.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    mesh(V,F,m,False)
    for i in range(16):
        a=random.uniform(.15,3.0);leaf((x,y,z+r*1.2),a,random.uniform(.7,1.5),.13,random.uniform(-.5,.3),g,.7)
def cloth(x,z,w,h,m,y):
    n=18;V=[];F=[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=i/n,j/n;V.append((x+u*w+(v*.08*math.sin(u*3)),y+math.sin(u*9+v*2)*.09*v,z-v*h-math.sin(u*math.pi)*.08))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    mesh(V,F,m)

# ---- fundo distante: jardim real desfocado ----
s,cam=new((2048,1024),16);cam.dof.use_dof=False
s.render.filepath=OUT+"/ceu.png";bpy.ops.render.render(write_still=True)

# ---- meio: muro da casa, bananeiras, vasos e varal ----
s,cam=new((2048,1024),48);s.render.film_transparent=True
g=greens();brick=mat("br",img="red_brick_03.jpg",scale=.42);plaster=mat("pl",img="worn_mossy_plasterwall.jpg",scale=.3,tint=(.95,.72,.42))
wood=mat("wd",img="wood_planks_dirt.jpg",scale=.6);tile=mat("tl",(.42,.09,.03),rough=.7);blue=mat("bw",(.02,.16,.25),rough=.5);glass=mat("gl",(.03,.06,.08),rough=.08)
clay=mat("cl",(.45,.12,.04),rough=.85);white=mat("wh",(.75,.72,.65),rough=.9);red=mat("rd",(.5,.02,.03),rough=.9);yel=mat("yl",(.75,.4,.02),rough=.9);rope=mat("rp",(.08,.06,.04))
box(-6.6,4.5,1.0,7.4,.5,5.4,plaster)                      # casa
for i in range(23):
    x=-10.4+i*.34
    for k in range(4): box(x,4.0-k*.36,3.85-k*.2,.3,.5,.1,tile,(math.radians(28),0,0),.05)
box(-7.2,4.18,1.55,2.3,.2,1.9,wood);box(-7.2,4.08,1.55,1.95,.1,1.55,glass)
for sx in (-1,1): box(-7.2+sx*1.62,3.95,1.55,.85,.1,1.7,blue,(0,0,sx*.35))
box(-7.2,4.05,1.55,.1,.1,1.6,blue);box(-7.2,4.05,1.55,2,.1,.1,blue)
x=-3.2
while x<11:                                                 # muro velho com topo quebrado
    h=1.5+math.sin(x*.9)*.35+random.uniform(-.15,.2);box(x,5.2,h/2-1,.82,.5,h+1.2,brick,bev=.02);box(x,5.15,h+.1,.9,.6,.16,mat("cap",(.25,.2,.15)),(0,random.uniform(-.05,.05),0));x+=.83
banana(5.6,3.9,2.5,g);banana(8.3,4.8,3.1,g);banana(-2.2,6.0,2.6,greens(.7))
for i in range(90):                                         # trepadeira
    x=random.uniform(.2,3.6);z=2.2-abs(random.gauss(0,.8))
    leaf((x,4.85,z),random.uniform(0,math.tau),random.uniform(.22,.4),.14,-.1,g,.2)
tube([(-2.9,3.2,3.35),(0,3.2,2.85),(3.9,3.2,3.45)],.022,rope);box(3.9,3.3,1.2,.14,.14,4.6,wood)
cloth(-2.2,3.12,1.1,1.25,red,3.18);cloth(-.7,2.93,1.5,1.0,white,3.18);cloth(1.35,2.98,.8,1.4,yel,3.18);cloth(2.45,3.12,.75,.8,blue,3.18)
pot(-4.3,2.6,-.6,.75,clay,g);pot(-9.4,2.8,-.5,.6,clay,g);pot(3.1,2.4,-.8,.55,clay,g,True)
for bx,bz,rz in ((6.9,-.2,.1),(7.15,.65,-.08)): box(bx,2.6,bz,1.25,.9,.8,wood,(0,0,rz))
tube([(-3.4,2.0,-.3),(-2.6,1.8,.5),(-1.6,2.2,.1),(-.8,1.9,-.4),(.4,2.1,-.3)],.09,mat("hose",(.03,.25,.06),rough=.35))
for i in range(130): leaf((random.uniform(-11,11),random.uniform(2.2,3.2),-.9),random.uniform(.4,2.7),random.uniform(.4,1.05),.08,random.uniform(-.3,.3),g,.45)
s.render.filepath=OUT+"/meio.png";bpy.ops.render.render(write_still=True)

# ---- primeiro plano: folhas nos cantos ----
s,cam=new((2048,1024),24);s.render.film_transparent=True;g=greens(.28)
for side in (-1,1):
    for i in range(9):
        base=(side*random.uniform(3.9,5.2),-6,random.uniform(.5,1.4));a=math.radians(random.uniform(35,100))
        leaf(base,a if side<0 else math.pi-a,random.uniform(1.4,2.6),random.uniform(.28,.5),0,g,.4)
s.render.filepath=OUT+"/frente.png";bpy.ops.render.render(write_still=True)
