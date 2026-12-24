"""Explosão volumétrica (16 quadros) e ícones das armas. uso: python3 fx.py saida"""
import bpy,bmesh,math,random,sys
from mathutils import Vector,Matrix
OUT=sys.argv[1]
def new(res,samples,scale):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine="CYCLES";s.cycles.samples=samples;s.cycles.use_denoising=True
    s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=res;s.view_settings.view_transform="Standard"
    w=bpy.data.worlds.new("w");s.world=w;w.use_nodes=True;bg=w.node_tree.nodes["Background"];bg.inputs[0].default_value=(.45,.42,.6,1);bg.inputs[1].default_value=.6
    cam=bpy.data.cameras.new("c");cam.type="ORTHO";cam.ortho_scale=scale;c=bpy.data.objects.new("c",cam);s.collection.objects.link(c);s.camera=c;c.location=(0,-10,0);c.rotation_euler=(math.pi/2,0,0)
    for e,col,rot in ((3,(1,.9,.75),(45,0,35)),(2,(.55,.75,1),(-50,-40,0))):
        l=bpy.data.lights.new("s","SUN");l.energy=e;l.color=col;o=bpy.data.objects.new("s",l);s.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot]
    return s
def explosion():
    for f in range(16):
        t=f/15;s=new(192,48,4.4);s.cycles.volume_step_rate=.5
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=4,radius=2);me=bpy.data.meshes.new("m");bm.to_mesh(me);bm.free()
        o=bpy.data.objects.new("v",me);s.collection.objects.link(o);m=bpy.data.materials.new("v");m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
        out=N("ShaderNodeOutputMaterial");pv=N("ShaderNodeVolumePrincipled");L(pv.outputs[0],out.inputs["Volume"])
        tc=N("ShaderNodeTexCoord");noise=N("ShaderNodeTexNoise");noise.inputs["Scale"].default_value=1.7-.5*t;noise.inputs["Detail"].default_value=5
        mp=N("ShaderNodeMapping");mp.inputs["Location"].default_value=(0,0,-t*1.3);L(tc.outputs["Object"],mp.inputs[0]);L(mp.outputs[0],noise.inputs["Vector"])
        ln=N("ShaderNodeVectorMath");ln.operation="LENGTH";L(tc.outputs["Object"],ln.inputs[0])
        def math_(op,a,b):
            n=N("ShaderNodeMath");n.operation=op
            for i,v in enumerate((a,b)):
                if isinstance(v,(int,float)):n.inputs[i].default_value=v
                else:L(v,n.inputs[i])
            return n.outputs[0]
        radius=.45+1.35*(1-(1-t)**2.2)
        # dentro = raio - distância + turbulência
        d=math_("ADD",math_("SUBTRACT",radius,ln.outputs["Value"]),math_("MULTIPLY",math_("SUBTRACT",noise.outputs["Fac"],.5),3.0))
        if t>.45: d=math_("SUBTRACT",d,(t-.45)*1.3)
        dens=math_("MULTIPLY",d,7);dens.node.use_clamp=False
        cl=N("ShaderNodeClamp");cl.inputs["Max"].default_value=7*(1-t*.6);L(dens,cl.inputs[0]);L(cl.outputs[0],pv.inputs["Density"])
        heat=math_("SUBTRACT",math_("MULTIPLY",d,1.25),t*1.0-.3)
        r=N("ShaderNodeValToRGB");e=r.color_ramp.elements;e[0].position=0;e[0].color=(0,0,0,1);e[1].position=.2;e[1].color=(.5,.02,0,1)
        for p,c in ((.45,(1,.22,0,1)),(.72,(1,.65,.03,1)),(1,(1,.97,.7,1))):
            x=e.new(p);x.color=c
        L(heat,r.inputs[0]);L(r.outputs[0],pv.inputs["Emission Color"])
        st=N("ShaderNodeClamp");st.inputs["Max"].default_value=1;L(heat,st.inputs[0]);L(math_("MULTIPLY",st.outputs[0],11*(1-t*.55)),pv.inputs["Emission Strength"])
        pv.inputs["Color"].default_value=(.16,.11,.1,1);me.materials.append(m)
        s.render.filepath=f"{OUT}/boom{f:02d}.png";bpy.ops.render.render(write_still=True)

def mat(c,rough=.4,metal=0,emit=0):
    m=bpy.data.materials.new("m");m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=rough;b.inputs["Metallic"].default_value=metal
    if emit:b.inputs["Emission Color"].default_value=(*c,1);b.inputs["Emission Strength"].default_value=emit
    return m
def obj(me,m):
    o=bpy.data.objects.new("o",me);bpy.context.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    return o
def ball(p,r,m,sc=(1,1,1),rot=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=4,radius=r);me=bpy.data.meshes.new("b");bm.to_mesh(me);bm.free();o=obj(me,m);o.location=p;o.scale=sc;o.rotation_euler=rot;return o
def tube(pts,r,m,radii=None):
    cu=bpy.data.curves.new("c","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.use_fill_caps=True;sp=cu.splines.new("BEZIER");sp.bezier_points.add(len(pts)-1)
    for i,(bp,p) in enumerate(zip(sp.bezier_points,pts)):
        bp.co=p;bp.handle_left_type=bp.handle_right_type="AUTO";bp.radius=radii[i] if radii else 1
    cu.materials.append(m);o=bpy.data.objects.new("c",cu);bpy.context.collection.objects.link(o);return o
def lathe(prof,m,n=40,noise=0):
    V=[];F=[]
    for r,z in prof:
        for i in range(n):a=i/n*math.tau;V.append((math.cos(a)*r,math.sin(a)*r,z))
    for k in range(len(prof)-1):
        for i in range(n):F.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    me=bpy.data.meshes.new("l");me.from_pydata(V,[],F);me.update();return obj(me,m)
def mats():
    global green,red,dgreen,wood,clay,pink,brown,blue,white,dark,portal,cyan
    green=mat((.05,.28,.02));red=mat((.7,.01,.01),.18);dgreen=mat((.01,.09,.008),.5);wood=mat((.28,.11,.02),.6);clay=mat((.55,.14,.04),.8);pink=mat((.85,.1,.2),.25)
    brown=mat((.16,.055,.012),.35);blue=mat((.01,.18,.6),.35);white=mat((.9,.9,.85),.3);dark=mat((.02,.015,.015),.5);portal=mat((.35,.08,.9),.3,0,2.5);cyan=mat((.05,.8,.9),.3,0,3)
def icons():
    def pimenta():
        tube([(-.9,0,-.85),(-.35,0,-.6),(.2,0,-.1),(.35,0,.55)],.42,red,[.04,.6,1,.8]);tube([(.35,0,.55),(.45,-.1,.95),(.8,-.1,1.05)],.1,green);ball((.35,0,.62),.34,green,(1,1,.5),(0,.35,0))
    def abacate():
        ball((0,0,-.25),.9,dgreen,(1,.8,1));ball((0,0,.55),.55,dgreen,(1,.8,1.1));ball((0,-.55,-.25),.66,mat((.55,.62,.08),.5),(1,.4,1.05));ball((0,-.8,-.3),.4,brown)
    def estilingue():
        tube([(0,0,-1.2),(0,0,-.2),(-.7,0,.5),(-.75,0,1.0)],.17,wood);tube([(0,0,-.2),(.7,0,.5),(.75,0,1.0)],.17,wood)
        tube([(-.75,-.1,1.0),(0,-.5,.45),(.75,-.1,1.0)],.06,red);ball((0,-.55,.45),.28,mat((.25,.25,.27),.7))
    def vaso():
        lathe([(0,-.9),(.55,-.9),(.82,.3),(.86,.45),(1.0,.47),(1.0,.75),(.85,.75),(.8,.55),(0,.5)],clay)
        for a in (30,75,120,160):
            r=math.radians(a);tube([(0,0,.6),(math.cos(r)*.5,-.1,1.0),(math.cos(r)*1.1,-.2,.8+math.sin(r)*.5)],.11,green,[.6,1.3,.1])
    def mamona():
        ball((0,0,0),.75,mat((.28,.38,.03),.5))
        for i in range(90):
            y=1-2*(i+.5)/90;r=math.sqrt(1-y*y);a=i*2.399;v=Vector((math.cos(a)*r,y,math.sin(a)*r))
            tube([v*.72,v*1.1],.06,mat((.5,.14,.03),.5),[1,.05])
    def linguada():
        tube([(-1.2,0,-.7),(-.3,0,-.75),(.1,0,.1),(.65,0,.55)],.27,pink,[1.2,1,.85,1]);ball((.8,0,.66),.46,pink,(1.1,.8,.95));tube([(-1,-.27,-.68),(-.3,-.27,-.7),(.1,-.25,.1),(.7,-.4,.6)],.028,mat((.45,.02,.08),.4))
    def rabo():
        sk=mat((.09,.45,.05),.4);tube([(-1,0,-.7),(-.1,0,-.85),(.8,0,-.3),(.65,0,.55),(.05,0,.6),(.15,0,.15)],.34,sk,[1.15,1,.7,.5,.32,.12])
        ball((-1,0,-.7),.4,mat((.9,.45,.4),.5));tube([(-1.2,-.1,-.45),(-1.25,-.2,.15),(-.95,-.25,.5)],.05,dark);ball((-.92,-.27,.62),.18,mat((1,.55,.02),.3,0,5))
    def havaiana():
        for z,m,d in ((0,white,0),(1,blue,-.14)):
            o=ball((0,d,0),1,m,(.62,.14,1.15),(0,.5,0))
        tube([(-.45,-.3,.05),(.05,-.55,.55),(.5,-.3,.3)],.085,mat((.9,.6,.02),.3));tube([(.05,-.55,.55),(.2,-.25,.75)],.07,mat((.9,.6,.02),.3))
    def sumico():
        for k,(r,m) in enumerate(((1.1,portal),(.78,cyan),(.45,portal))):
            tube([(math.cos(a+k)*r*(1-.35*a/6.6),0,math.sin(a+k)*r*(1-.35*a/6.6)) for a in [i*.55 for i in range(12)]],.1,m,[.2+i/10 for i in range(12)])
        for i in range(9):ball((random.uniform(-1.2,1.2),-.2,random.uniform(-1.2,1.2)),.07,cyan)
    for i,fn in enumerate((pimenta,abacate,estilingue,vaso,mamona,linguada,rabo,havaiana,sumico)):
        random.seed(i);s=new(128,32,3.0);mats();fn();s.render.filepath=f"{OUT}/ic{i}.png";bpy.ops.render.render(write_still=True)
icons()
if len(sys.argv)<3: explosion()
