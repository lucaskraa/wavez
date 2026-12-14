import bpy as b, math as m, json, os
from mathutils import Vector
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
parts={}
def loft(name,color,rows,n=12):
    vs=[];fs=[]
    for j,(x,y,z,a,c) in enumerate(rows):
        for i in range(n):
            t=i*2*m.pi/n
            vs.append((x+a*m.cos(t),y,z+c*m.sin(t)))
            if j:
                k=j*n+i;h=j*n+(i+1)%n
                fs.append((k-n,k,h,h-n))
    fs.extend([tuple(range(n)),tuple(reversed(range(len(vs)-n,len(vs))))])
    mesh=b.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],fs);mesh.update()
    ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob)
    mat=b.data.materials.get(color) or b.data.materials.new(color)
    mat.diffuse_color=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
    mesh.calc_loop_triangles()
    parts[name]=[color,[round(v,4) for pt in vs for v in pt],[i for t in mesh.loop_triangles for i in t.vertices]]
    return ob
def section(name,col,rows):
    return loft(name,col,[(0,y,0,a,c) for y,a,c in rows])
skin='a95532';hair='271723'
section('torso','15645d',[(-.12,.164,.125),(-.08,.19,.138),(.08,.154,.109),(.26,.185,.12),(.385,.232,.135),(.438,.207,.102),(.493,.085,.076)])
section('neck',skin,[(.43,.075,.07),(.59,.068,.068)])
loft('head',skin,[(0,.516,.046,.05,.052),(0,.55,.017,.092,.102),(0,.63,.008,.117,.124),(0,.71,0,.122,.122),(0,.79,0,.105,.111),(0,.84,0,.045,.05)])
loft('nose',skin,[(0,.604,.123,.021,.02),(0,.621,.132,.023,.028),(0,.67,.117,.012,.008)])
section('crown',hair,[(.693,.128,.132),(.752,.146,.144),(.829,.126,.126),(.868,.067,.076),(.876,.005,.005)])
for i in range(15):
    a=.81+i*.33
    loft('lock'+str(i),hair if i%3 else '40212a',[(r*m.sin(a)+.02*m.cos(i+y*12),y,r*m.cos(a),s,s) for y,r,s in [(.32+.09*m.sin(7*i),.21,.014),(.48,.185,.024),(.635,.15,.026),(.79,.114,.028),(.84,.07,.024)]],7)
section('shorts','202341',[(-.145,.174,.124),(-.045,.186,.14),(.005,.17,.13)])
section('thigh','262b49',[(-.37,.107,.104),(-.31,.107,.111),(-.115,.103,.117),(0,.087,.093),(.047,.05,.053)])
section('stripe','ffb526',[(-.346,.109,.108),(-.308,.11,.114)])
section('leg',skin,[(-.44,.037,.044),(-.35,.042,.05),(-.2,.063,.074),(-.13,.071,.079),(-.04,.064,.067),(.02,.066,.067),(.1,.074,.078)])
loft('foot',skin,[(0,-.072,.06,.055,.131),(0,-.035,.06,.061,.135),(0,.012,.01,.046,.074),(0,.041,0,.036,.04)])
section('arm',skin,[(-.32,.043,.047),(-.25,.051,.05),(-.115,.066,.062),(.025,.06,.062)])
section('sleeve','15645d',[(-.185,.079,.077),(-.066,.085,.087),(.02,.078,.074),(.058,.046,.05)])
section('fore',skin,[(-.397,.023,.02),(-.336,.042,.023),(-.259,.031,.029),(-.108,.049,.048),(-.047,.054,.051),(.026,.043,.041)])
section('band','ef4035',[(-.255,.036,.034),(-.224,.039,.038)])
board=loft('board','fff6d6',[(0,t,.106*t*t,w,.036*(1-.65*abs(t))) for t,w in [(-.96,.08),(-.91,.15),(-.7,.205),(-.38,.245),(0,.263),(.29,.25),(.56,.206),(.81,.129),(.99,.049),(1.055,.004)]],24)
board.rotation_euler.x=-m.pi/2
with open('parts.js','w') as f:f.write('const parts='+json.dumps(parts,separators=(',',':'))+';')
b.ops.export_scene.gltf(filepath=os.path.abspath('kit.glb'),export_format='GLB')
