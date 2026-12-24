"""Modela e renderiza as lagartixas no Blender (arte original). uso: python3 gecko.py saida [preview]"""
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix
OUT=sys.argv[-1] if sys.argv[-1]!="preview" else sys.argv[-2]
PREVIEW=sys.argv[-1]=="preview"

CHARS={
 "zuleica":dict(head=1.0,belly=1.0,leg=1.0,eye=1.0,brow=-.45,acc="laco"),
 "tonho":dict(head=.92,belly=1.3,leg=.9,eye=.9,brow=.1,acc="bone"),
 "pipoca":dict(head=1.12,belly=.82,leg=.85,eye=1.22,brow=.35,acc="topete"),
 "gertrudes":dict(head=1.0,belly=1.18,leg=.95,eye=.9,brow=-.2,acc="oculos"),
 "biju":dict(head=1.08,belly=.9,leg=1.08,eye=1.05,brow=-.15,acc="flor",tongue=True),
 "osvaldo":dict(head=.96,belly=.88,leg=1.18,eye=1.12,brow=.55,acc="gorro"),
}

def mat(name,color,rough=.45,spec=.5,skin=False,emit=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*color,1);b.inputs["Roughness"].default_value=rough
    b.inputs["Specular IOR Level"].default_value=spec
    if emit: b.inputs["Emission Color"].default_value=(*emit,1);b.inputs["Emission Strength"].default_value=1
    if skin:
        L=nt.links.new;N=nt.nodes.new
        co=N("ShaderNodeTexCoord")
        spots=N("ShaderNodeTexNoise");spots.inputs["Scale"].default_value=3.2;L(co.outputs["Object"],spots.inputs["Vector"])
        r=N("ShaderNodeValToRGB");e=r.color_ramp.elements;e[0].position=.52;e[0].color=(*color,1);e[1].position=.6;e[1].color=(color[0]*.45,color[1]*.45,color[2]*.45,1)
        L(spots.outputs["Fac"],r.inputs["Fac"])
        sep=N("ShaderNodeSeparateXYZ");L(co.outputs["Object"],sep.inputs[0])
        mr=N("ShaderNodeMapRange");mr.inputs["From Min"].default_value=.55;mr.inputs["From Max"].default_value=.95;L(sep.outputs["Z"],mr.inputs["Value"])
        mix=N("ShaderNodeMix");mix.data_type="RGBA"
        mix.inputs["A"].default_value=(min(1,color[0]*1.6+.25),min(1,color[1]*1.15+.2),color[2]*1.2+.12,1)
        L(r.outputs["Color"],mix.inputs["B"]);L(mr.outputs["Result"],mix.inputs["Factor"]);L(mix.outputs["Result"],b.inputs["Base Color"])
        vor=N("ShaderNodeTexVoronoi");vor.inputs["Scale"].default_value=17;L(co.outputs["Object"],vor.inputs["Vector"])
        bump=N("ShaderNodeBump");bump.inputs["Strength"].default_value=.4;bump.inputs["Distance"].default_value=.04
        L(vor.outputs["Distance"],bump.inputs["Height"]);L(bump.outputs["Normal"],b.inputs["Normal"])
    return m

def obj_from_bm(bm,name,m,smooth=True):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def ball(p,r,m,scale=(1,1,1),name="b",sub=3):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
    o=obj_from_bm(bm,name,m);o.location=p;o.scale=scale;return o
def chain(bm,pts,radii,step=.35):
    for i in range(len(pts)-1):
        a,b=Vector(pts[i]),Vector(pts[i+1]);ra,rb=radii[i],radii[i+1]
        n=max(2,int((b-a).length/(min(ra,rb)*step))+1)
        for k in range(n+1):
            t=k/n
            bmesh.ops.create_icosphere(bm,subdivisions=2,radius=ra+(rb-ra)*t,matrix=Matrix.Translation(a.lerp(b,t)))
def fuse(bm,name,m,voxel=.035):
    o=obj_from_bm(bm,name,m)
    md=o.modifiers.new("r","REMESH");md.mode="VOXEL";md.voxel_size=voxel;md.use_smooth_shade=True
    s=o.modifiers.new("s","SMOOTH");s.iterations=6;s.factor=.6
    return o
def tube(pts,r,m):
    cu=bpy.data.curves.new("c","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.use_fill_caps=True
    sp=cu.splines.new("BEZIER");sp.bezier_points.add(len(pts)-1)
    for bp,p in zip(sp.bezier_points,pts):bp.co=p;bp.handle_left_type=bp.handle_right_type="AUTO"
    cu.materials.append(m);o=bpy.data.objects.new("c",cu);bpy.context.collection.objects.link(o);return o

def build(c,walk=0.0,blink=False,mouth=0.0,tail=True,moving=False):
    skin=mat("skin",(.09,.42,.05),.5,.35,skin=True)   # verde: o jogo troca para a cor do bando
    white=mat("w",(.93,.93,.9),.12);iris=mat("i",(.55,.19,.0),.1);black=mat("k",(.004,.002,.008),.08)
    shine=mat("g",(1,1,1),.1,emit=(1,1,1));mouthm=mat("m",(.09,.006,.012),.5);tongue=mat("t",(.75,.08,.14),.35);tooth=mat("th",(.95,.92,.8),.3)
    red=mat("red",(.62,.01,.025),.45);blue=mat("bl",(.02,.07,.35),.55);yel=mat("y",(.85,.48,.01),.4);pink=mat("p",(.85,.12,.3),.45);dark=mat("d",(.03,.015,.02),.3)
    B,H,LG,E=c["belly"]*1.12,c["head"]*1.13,c["leg"]*.92,c["eye"]*1.05
    bob=.04*abs(math.sin(walk*math.pi*2)) if moving else 0
    bm=bmesh.new()
    chain(bm,[(-.85,0,.92),(-.25,0,.98+bob),(.35,0,1.02+bob),(.72,0,1.28+bob)],[.27,.43*B,.36*B,.3])
    fuse(bm,"body",skin)
    hz=1.55+bob;hx=1.02
    bm=bmesh.new()
    chain(bm,[(.74,0,1.3+bob),(hx,0,hz)],[.3,.5*H])
    chain(bm,[(hx,0,hz),(hx+.5*H,0,hz-.14),(hx+.72*H,0,hz-.2)],[.5*H,.34*H,.22*H])
    for side in (-1,1):   # bochechas e arcada dos olhos
        chain(bm,[(hx+.02,.26*side*H,hz+.3*H),(hx+.16,.29*side*H,hz+.34*H)],[.25*H,.25*H])
    fuse(bm,"head",skin,.03)
    # rabo
    if tail:
        w=math.sin(walk*math.pi*2)*.12
        pts=[(-.8,0,.92),(-1.35,0,.78),(-1.85,.02,.82+w),(-2.15,.02,1.15+w),(-2.05,.02,1.45+w*1.5),(-1.82,.02,1.42+w*1.5)]
        bm=bmesh.new();chain(bm,pts,[.27,.21,.15,.11,.075,.045],.3);fuse(bm,"tail",skin,.025)
    else:
        bm=bmesh.new();chain(bm,[(-.8,0,.92),(-1.12,0,.85)],[.27,.15]);fuse(bm,"stump",skin,.025)
    # patas articuladas com dedos
    for side in (-1,1):
        for front,xa in ((True,.42),(False,-.55)):
            ph=walk+(0 if (side<0)==front else .5)
            sw=math.sin(ph*math.pi*2)*.3 if moving else 0
            lift=max(0,math.cos(ph*math.pi*2))*.2 if moving else 0
            hip=(xa,side*.26*B,.93+bob)
            foot=Vector((xa+(.24 if front else -.2)+sw,side*.62*LG,.12+lift))
            knee=Vector((xa+(-.14 if front else .28)+sw*.4,side*.66*LG,.55+lift*.6))
            bm=bmesh.new();chain(bm,[hip,knee,foot+Vector((0,0,.03))],[.23 if not front else .2,.14,.11],.35)
            chain(bm,[foot,foot+Vector((.08,0,-.02))],[.11,.1])
            for ang in (-58,-18,22,62):
                a=math.radians(ang+(0 if front else 8));tip=foot+Vector((math.cos(a)*.29,math.sin(a)*.29,-.05))
                chain(bm,[foot,tip],[.062,.045],.4);bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.08,matrix=Matrix.Translation(tip))
            fuse(bm,"leg",skin,.022)
    # olhos grandes
    for side in (-1,1):
        p=Vector((hx+.16,.29*side*H,hz+.38*H));r=.27*H*E
        ball(p,r,white,sub=4)
        look=Vector((.82,-.55 if side<0 else .25,.05)).normalized()
        if blink:
            ball(p,r*1.04,skin,sub=4)
            tube([p+Vector((r*.8,side*r*.7,-.02)),p+look*r*1.1+Vector((0,0,-.07)),p+Vector((r*.2,-r*.95,-.02))],.022,dark)
        else:
            ball(p+look*r*.72,r*.5,iris,sub=4);ball(p+look*r*1.03,r*.27,black,sub=3)
            ball(p+look*r*1.24+Vector((-.01,-.03,.07*E)),r*.11,shine,sub=2)
        tilt=c["brow"]
        a=p+Vector((-.12,side*.1,r*.98-tilt*.1));b=p+Vector((r*.95,-.02,r*.82+tilt*.12))
        tube([a,(a+b)/2+Vector((.03,0,.05)),b],.038,dark)
    # boca, dentes, língua, narinas
    mz=hz-.3*H
    for side in (-1,):
        yy=.37*H*side
        line=[(hx+.82*H,side*.12,hz-.22),(hx+.55*H,yy,mz-.02),(hx+.2,yy*1.2,mz+.02)]
        tube(line,.026+mouth*.05,mouthm)
        for k,(dx,dy) in enumerate(((.62,.95),(.46,1.04))):
            bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=8,radius1=.045,radius2=0,depth=.11)
            o=obj_from_bm(bm,"tooth",tooth);o.location=(hx+dx*H,yy*dy,mz-.07);o.rotation_euler=(math.pi,0,0)
    for side in (-1,1): ball((hx+.86*H,.09*side,hz-.08),.035,black)
    if c.get("tongue"):
        tube([(hx+.66*H,-.3,mz-.02),(hx+.8*H,-.42,mz-.18),(hx+.74*H,-.45,mz-.34)],.07,tongue)
    top=Vector((hx-.02,0,hz+.56*H))
    acc=c["acc"]
    if acc=="laco":
        for s in (-1,1): ball(top+Vector((-.15+s*.2,-.14,.14+s*.02)),.17,red,(1.25,.55,.85))
        ball(top+Vector((-.15,-.18,.13)),.09,red)
    elif acc=="bone":
        ball(top+Vector((-.14,0,.02)),.36*H,blue,(1.05,1.05,.62),sub=4);ball(top+Vector((-.55,0,-.02)),.2,yel,(1.5,1,.22));ball(top+Vector((-.14,0,.26)),.07,yel)
    elif acc=="topete":
        for k,(dx,dz) in enumerate(((0,.3),(-.2,.36),(-.36,.22))):
            tube([top+Vector((-.1-k*.08,0,-.05)),top+Vector((dx-.08,-.02,dz-.1)),top+Vector((dx+.08,-.04,dz))],.055,dark)
    elif acc=="oculos":
        for side in (-1,1):
            p=Vector((hx+.16,.29*side*H,hz+.38*H));r=.27*H*E
            pts=[p+Vector((r*1.02,side*.02+math.cos(a)*r*.98,math.sin(a)*r*.98)) for a in [i*math.pi/6 for i in range(13)]]
            tube(pts,.03,yel)
        tube([(hx+.45,-.04,hz+.45),(hx+.47,0,hz+.49),(hx+.45,.04,hz+.45)],.025,yel)
    elif acc=="flor":
        ctr=top+Vector((-.3,-.3,.02))
        for i in range(6):
            a=i*math.pi/3;ball(ctr+Vector((math.cos(a)*.15,0,math.sin(a)*.15)),.11,pink,(1,.45,1))
        ball(ctr+Vector((0,-.07,0)),.09,yel)
    elif acc=="gorro":
        ball(top+Vector((-.18,0,0)),.33*H,red,(1,1,.7),sub=4)
        tube([top+Vector((-.25,0,.15)),top+Vector((-.5,0,.38)),top+Vector((-.75,0,.22))],.1,red);ball(top+Vector((-.8,0,.18)),.12,white)

def scene(res):
    s=bpy.context.scene;s.render.engine="CYCLES";s.cycles.samples=40;s.cycles.use_denoising=True
    s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=res
    s.view_settings.view_transform="Standard"
    w=bpy.data.worlds.new("w");s.world=w;w.use_nodes=True;bg=w.node_tree.nodes["Background"];bg.inputs[0].default_value=(.45,.42,.62,1);bg.inputs[1].default_value=.55
    cam=bpy.data.cameras.new("c");cam.type="ORTHO";cam.ortho_scale=4.7;co=bpy.data.objects.new("c",cam);s.collection.objects.link(co);s.camera=co
    el=math.radians(9);co.location=(-.3,-12*math.cos(el),1.25+12*math.sin(el));co.rotation_euler=(math.radians(90)-el,0,0)
    def sun(e,col,rot,ang=12):
        l=bpy.data.lights.new("s","SUN");l.energy=e;l.color=col;l.angle=math.radians(ang);o=bpy.data.objects.new("s",l);s.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot]
    sun(2.6,(1,.9,.74),(48,0,28));sun(3.2,(.55,.75,1),(-55,-35,0),3);sun(.5,(1,.6,.5),(75,0,-60))

def render(name,pose,path,res=320):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene(res);before=set(bpy.context.scene.collection.objects)
    build(CHARS[name],**pose)
    # gira o personagem de leve para a câmera
    root=bpy.data.objects.new("root",None);bpy.context.scene.collection.objects.link(root)
    for o in list(bpy.context.collection.objects):
        if o not in before and o is not root and o.type in("MESH","CURVE"):o.parent=root
    root.rotation_euler=(0,0,math.radians(-22))
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)

FRAMES={"idle":dict(),"blink":dict(blink=True),"aim":dict(mouth=1.0),"semrabo":dict(tail=False),
        **{"walk%d"%i:dict(walk=i/6,moving=True) for i in range(6)}}
if PREVIEW:
    render("zuleica",{},OUT+"/zuleica_idle.png",640)
else:
    for n in CHARS:
        for f,p in FRAMES.items(): render(n,p,f"{OUT}/{n}_{f}.png")
