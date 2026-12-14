let checks=[]
function check(id,val){checks.push(id+' '+(val?'OK':'FALHA'))}
function tick(n){for(let i=0;i<n;i++)step(1/60)}
$('play').click();keys.add('w');tick(80);check('remada',v>=3)
keys.clear();key(' ');check('take-off',state==='ride')
keys.add('c');tick(220);check('tubo',score>100&&state==='ride')
key('x');check('curva',score>150)
tick(50);keys.add('w');tick(45);keys.delete('w');key(' ');check('aéreo',jump>0);tick(60);check('pouso',jump===0&&state==='ride')
keys.add('d');tick(81);check('queda',state==='fall');keys.clear();tick(105);check('retorno',state==='paddle')
left=.01;tick(3);check('fim',state==='menu'&&record>0)
$('board').click();$('free').click();check('long',long&&mode==='free')
$('training').click();keys.add('c');tick(71);check('treino',tube>0);renderer.render(scene,cam)
let test=document.createElement('div');test.style='position:absolute;bottom:0;background:black;color:white;font-size:12px';test.textContent=checks.join(' | ');document.body.append(test)
paused=true;