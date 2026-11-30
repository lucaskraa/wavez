function drawAvatar(q,root,shoes=false){
let skin=[.77,.53,.37],hair=hairColor(),front=q.front;
const B=(p,scale,col,sty=0,shape=ball,m=null)=>object([0,0,0],[1,1,1],col,sty,0,m||mul(root,model(p,scale,0)),shape);
const line=(a,b,r,col,sty=0)=>segment(avTransform(root,a),avTransform(root,b),r,col,sty);
let transform=drawSourceHuman(q,root);
for(let l of q.limbs){let k=l.k;
let footCenter=avMix(l.ankle,l.toe,.58);
if(shoes)flipFlop(avTransform(root,[footCenter[0],footCenter[1]-.043,footCenter[2]]),heading,gear.shoe);
if(hasAnkle(k))for(let j=0;j<3;j++){let a=avMix(l.ankle,l.knee,.10+j*.033),b=avMix(l.ankle,l.knee,.126+j*.033);line(a,b,.052,ankleColor(j))}
if(k===1&&(hasWrist()||hasWatch()))for(let j=0;j<(hasWatch()?1:3);j++)line(avMix(l.hand,l.elbow,.08+j*.042),avMix(l.hand,l.elbow,.12+j*.042),.039,hasWatch()?[.11,.12,.12]:[[.69,.19,.13],[.87,.71,.20],[.21,.49,.23]][j]);
}
let [hf,hu,hs]=transform.q,headM=mul(root,[...hf,0,...hu,0,...hs,0,...q.head,1]);
function face(p,sc,col,style=0,shape=ball){B(p,sc,col,style,shape,mul(headM,model(p,sc,0)))}
face([0,.005,0],[1.02,.91,.98],hair,31,hairSculpts[gear.hair]);
if(gear.hair===1)for(let k of [-1,1])face([-.065,-.075,k*.083],[.043,.080,.027],hair,31);
if(!sourceEye.ready)for(let k of [-1,1]){face([.099,.050,k*.029],[.004,.007,.008],[.22,.23,.18]);face([.102,.050,k*.029],[.0025,.004,.004],[.035,.043,.033]);}
if(gear.head===1){for(let k of [-1,1]){face([.115,.052,k*.040],[.009,.021,.036],[.12,.105,.076]);face([.124,.052,k*.040],[.005,.017,.031],[.055,.085,.095]);line(avTransform([ ...hf,0,...hu,0,...hs,0,...q.head,1],[.112,.052,k*.073]),avTransform([...hf,0,...hu,0,...hs,0,...q.head,1],[-.022,.052,k*.097]),.005,[.13,.12,.09])}face([.124,.054,0],[.008,.006,.013],[.12,.11,.08])}
if(gear.head>=2){let col=gear.head===2?[.14,.27,.39]:gear.head===4?[.12,.13,.14]:[.65,.53,.34];face([-.015,.115,0],[.112,.057,.104],col,32);face([.093,.079,0],[.111,.012,.089],col,32)}
if(hasNeck()){for(let j=0;j<=10;j++){let a=j/10*PI,pp=avAdd(avMix(q.neck,q.chest,.55+.30*Math.sin(a)),avAdd(avMul(front,.103),avMul(q.side,Math.cos(a)*.079)));B(pp,[.012,.009,.012],gear.extra===4||gear.extra===7?[.86,.82,.66]:[.28,.19,.11],0)}}
}
