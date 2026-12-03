export function clearCamera(eye, aim, minHeight, barrier) {
  let result = eye.slice();
  for (let i = 1; i <= 12; i++) {
    const u = i / 12;
    const point = aim.map((value, axis) => value + (eye[axis] - value) * u);
    if (barrier(point) || point[1] < minHeight(point[0], point[2])) {
      const distance = Math.max(.08, (i - 1) / 12);
      result = aim.map((value, axis) => value + (eye[axis] - value) * distance);
      break;
    }
  }
  result[1] = Math.max(result[1], minHeight(result[0], result[2]));
  return result;
}

export function chaseSurfCamera({x,z,heading,dir,speed,air,lean,inside,mode,zoom,yaw,pitch,water}){
  const angle=Math.atan2(Math.sin(heading),Math.cos(heading));
  const side=dir>=0?1:-1;
  const nose=[Math.cos(angle),-Math.sin(angle)];
  const trim=Math.min(1,Math.max(0,(speed-4)/11));
  const barrel=inside&&mode===0;
  const length=(barrel?3.60:mode===1?2.40:mode===2?7.10:3.7+trim*.9)*zoom;
  const shore=(barrel?.36:mode===1?5.2:mode===2?9:3.55+trim*.7)*zoom;
  const relative=[-side*length,-shore];
  const cosine=Math.cos(yaw),sine=Math.sin(yaw);
  const eyeX=x+relative[0]*cosine-relative[1]*sine;
  const eyeZ=z+relative[0]*sine+relative[1]*cosine;
  const sea=water(x,z),nearby=water(eyeX,eyeZ);
  const elevation=barrel?.94:mode===2?3.6:1.62+Math.abs(lean)*.48;
  const eye=[eyeX, Math.max(nearby+(barrel?.24:.59),sea+elevation+pitch*2+air*.52),eyeZ];
  const lookAhead=barrel?1.68:1.05+trim*.84;
  const aim=[x+side*lookAhead,sea+(barrel?.60:.88)+air*.72,z+(barrel?.13:.64)+nose[1]*.27];
  return {eye,aim};
}
