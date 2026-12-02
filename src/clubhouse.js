// A shaped acoustic body with an open sound hole and separate neck hardware.
export function acousticBody() {
  const points=[[0,-.36],[.15,-.34],[.248,-.23],[.26,-.10],[.214,.005],[.154,.084],
    [.172,.16],[.192,.255],[.155,.342],[.087,.372],[0,.377]];
  const outline=[...points,...points.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const smooth=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  const samples=[];
  for(let i=0;i<outline.length;i++){
    const at=j=>outline[(j+outline.length)%outline.length];
    for(let j=0;j<6;j++)samples.push(at(i).map((_,axis)=>smooth(at(i-1)[axis],at(i)[axis],at(i+1)[axis],at(i+2)[axis],j/6)));
  }
  const p=[],n=[],ix=[];
  const vertex=(point,normal)=>{const i=p.length/3;p.push(...point);n.push(...normal);return i;};
  function face(a,b,c,d,normal){const i=vertex(a,normal);vertex(b,normal);vertex(c,normal);vertex(d,normal);ix.push(i,i+1,i+2,i,i+2,i+3);}
  const z=-.056,w=.05;
  for(const [i,a] of samples.entries()){
    const b=samples[(i+1)%samples.length];
    const circle=([x,y],depth)=>{
      const dx=x,dy=y-.132,l=Math.hypot(dx,dy)||1;
      return [dx/l*.062,.132+dy/l*.062,depth];
    };
    face([...a,z],[...b,z],circle(b,z),circle(a,z),[0,0,-1]);
    face([...b,w],[...a,w],[0,0,w],[0,0,w],[0,0,1]);
    const length=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    face([...b,z],[...a,z],[...a,w],[...b,w],[(b[1]-a[1])/length,-(b[0]-a[0])/length,0]);
    face(circle(a,z),circle(b,z),circle(b,-.032),circle(a,-.032),[0,0,-1]);
  }
  return {p,n,ix};
}

export function coverlet(width,length) {
  const p=[],n=[],ix=[],columns=30,rows=32;
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const u=i/columns*2-1,v=j/rows;
    const side=Math.max(0,Math.abs(u)-.84)/.16;
    const end=Math.max(0,v-.92)/.08;
    const folds=.023*Math.sin(u*19+v*4)*(.4+.6*v)+.013*Math.sin(v*14+u*8);
    p.push(u*width*.5,folds-.17*side**2-.12*end**2,v*length);
    n.push(-.28*Math.cos(u*19+v*4),1,-.10*Math.cos(v*14+u*8));
    const k=j*(columns+1)+i;
    if(i<columns&&j<rows)ix.push(k,k+columns+1,k+1,k+1,k+columns+1,k+columns+2);
  }
  return {p,n,ix};
}
