const rig=group(scene),body=group(rig),chest=group(body),deck=group(rig),limbs=[]
function part(p,k,...a){
 const [c,v,i]=parts[k],g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(i);g.computeVertexNormals()
 return mesh(p,g,'#'+c,...a)
}
for(let k of ['torso','neck','head','nose','crown',...Array.from({length:15},(_,i)=>'lock'+i)])part(chest,k)
part(body,'shorts')
for(let s of [-1,1]){
 let hip=group(body,s*.094,-.052,0),knee=group(body),foot=part(body,'foot')
 part(hip,'thigh');part(hip,'stripe');part(knee,'leg')
 let shoulder=group(chest,.212*s,.392,0),elbow=group(shoulder,0,-.299,0)
 part(shoulder,'arm');part(shoulder,'sleeve');part(elbow,'fore');part(elbow,'band')
 limbs.push({s,hip,knee,foot,shoulder,elbow})
 ball(chest,0x291c1c,s*.049,.653,.119,.013,.008,.006)
 ball(chest,0x391f23,s*.05,.674,.118,.034,.007,.006).rotation.z=s*.11
 ball(chest,0x97452b,s*.118,.633,.004,.019,.034,.022)
}
ball(chest,0x582321,0,.575,.115,.037,.004,.005)
for(let j=0;j<3;j++)box(chest,[0xff5252,0xffca24,0x63be74][j],0,.32-j*.03,.129,.21,.027,.012)
const plank=part(deck,'board');plank.rotation.x=PI/2
for(let j=0;j<3;j++)box(deck,[0xff4530,0xfab825,0x116a69][j],0,.07+j*.009,.585+j*.066,.35-j*.04,.012,.063)
function aim(o,v){o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),v.clone().normalize());o.scale.y=v.length()/.43}
function pose(t,c,lean,prone,air,long){
 deck.rotation.y=-PI/2;deck.scale.z=long?1.36:1
 let h=.88-.27*c+.026*sin(4*t)
 body.position.set(-long*.62,h*(1-prone)+.185*prone,0)
 body.rotation.set(-PI*.5*prone,prone*1.57,0,'YXZ')
 chest.rotation.set(.16+c*.42-prone*.49,lean*.55-.37,-lean*.33-.16+air*.4)
 for(let {s,hip,knee,foot,shoulder,elbow} of limbs){
 let ankle=new T.Vector3(s*(.37-.16*long),.113-h,.01)
 let mid=ankle.clone().lerp(hip.position,.5)
 let bend=Math.sqrt(max(.002,.43**2-hip.position.distanceToSquared(ankle)*.25))
 mid.z+=bend*.77;mid.x+=bend*(s*.36-.44)
 knee.position.copy(mid);foot.position.copy(ankle);foot.rotation.y=-.33
 aim(hip,mid.clone().sub(hip.position));aim(knee,ankle.clone().sub(mid))
 shoulder.rotation.set(-.47+lean*s*.55+prone*(t*5+s*1.57),.1,s*(1.19-.51*c+.21*sin(3*t+s)+air*.61-prone*.82))
 elbow.rotation.x=-.38-c*.47+.23*sin(3*t+s)
 }
}