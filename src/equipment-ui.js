const categories=[
  ['topChoice','Camisetas'],['shortChoice','Bermudas'],['shoeChoice','Calçados'],
  ['hairChoice','Cabelo'],['headChoice','Bonés e óculos'],['extraChoice','Acessórios'],
  ['ankleChoice','Tornozeleiras'],['lookChoice','Coleções'],['boardChoice','Pranchas'],
];
export const riders=[
  { name:'Dante', photo:'mare', style:'Equilíbrio', copy:'Técnica e controle em qualquer onda.', speed:1, support:1, air:1 },
  { name:'Kauê', photo:'reef', style:'Controle', copy:'Base estável para manter a linha no tubo.', speed:.974, support:1.13, air:.97 },
  { name:'Niko', photo:'sol', style:'Aéreos', copy:'Impulso maior e menor margem nas curvas.', speed:1.034, support:.91, air:1.06 },
];
export function mountRiderCards(list,select,change){
  function refresh(){for(const [index,button] of [...list.children].entries())button.setAttribute('aria-pressed',String(index===Number(select.value)));}
  riders.forEach((rider,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='riderCard';
    const image=new Image(230,230);
    image.decoding='async';
    image.src=new URL('../assets/portraits/'+rider.photo+'.jpg',import.meta.url);
    image.alt='';
    const label=document.createElement('span');
    const name=document.createElement('strong');
    name.textContent=rider.name;
    const style=document.createElement('small');
    style.textContent=rider.style;
    label.append(name,style);
    button.append(image,label);
    button.onclick=()=>{select.value=String(index);refresh();change(index);};
    list.append(button);
  });
  list.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    const offset=event.key==='ArrowLeft'?-1:1;
    const next=(Number(select.value)+offset+riders.length)%riders.length;
    list.children[next].focus();
    list.children[next].click();
  });
  refresh();
  return refresh;
}

export function mountEquipment($,colorOf,boardOf,paintArt,onChange){
  const tabs=$('equipmentTabs'),items=$('equipmentItems'),stats=$('equipmentStats'),views=$('boardInspection');
  const pick=$('gearSelection');
  let current=categories[0][0];
  for(const [id,label] of categories){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.dataset.category=id;
    button.onclick=()=>{current=id;items.scrollTop=0;refresh();onChange(id);};
    tabs.append(button);
  }
  function refresh(){
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.category===current));
    const field=$(current),fragment=document.createDocumentFragment();
    for(const option of field.options){
      if(option.value==='')continue;
      const button=document.createElement('button');
      button.type='button';
      button.className='gearTile';
      button.dataset.choice=option.value;
      button.disabled=option.disabled;
      button.setAttribute('aria-pressed',String(option.selected));
      const thumbnail=document.createElement('canvas');
      thumbnail.width=68;thumbnail.height=44;
      thumbnail.setAttribute('aria-hidden','true');
      drawItem(thumbnail,current,colorOf(current,Number(option.value)),Number(option.value),paintArt);
      const name=document.createElement('span');name.textContent=option.text;
      button.append(thumbnail,name);
      button.onclick=()=>{
        field.value=option.value;
        field.onchange?.();
        refresh();
        onChange(current);
        [...items.children].find(item=>item.dataset.choice===option.value)?.focus({preventScroll:true});
      };
      fragment.append(button);
    }
    items.replaceChildren(fragment);
    if(pick)pick.textContent=field.selectedOptions[0]?.value?field.selectedOptions[0].text:'';
    stats.hidden=current!=='boardChoice';
    if(views)views.hidden=stats.hidden;
    if(!stats.hidden){
      const board=boardOf(Number(field.value));
      const heading=document.createElement('div');
      heading.className='boardFacts';
      heading.textContent=board.type+' · '+board.length.toFixed(2).replace('.',',')+' m';
      const numbers=document.createElement('dl');
      numbers.className='boardMetrics';
      for(const [name,value] of [['Velocidade',board.speed],['Estabilidade',board.stability],['Curva',board.response],['Remada',board.paddle]]){
        const label=document.createElement('dt'),result=document.createElement('dd');
        label.textContent=name;result.textContent=value.toFixed(2).replace('.',',')+'×';
        numbers.append(label,result);
      }
      stats.replaceChildren(heading,numbers);
    }
  }
  refresh();
  return {refresh,isBoard:()=>current==='boardChoice'};
}

function drawItem(canvas,category,color,variant,paintArt){
  const g=canvas.getContext('2d');
  const gradient=g.createLinearGradient(0,0,68,44);
  gradient.addColorStop(0,'#253f47');gradient.addColorStop(1,'#111f26');
  g.fillStyle=gradient;g.fillRect(0,0,68,44);
  g.fillStyle=color;g.strokeStyle='#e4d5a38c';g.lineWidth=1;
  g.beginPath();
  if(category==='boardChoice'){
    const skim=[16,17,18,24,25].includes(variant);
    const fish=[6,14,20].includes(variant);
    const long=[7,15,22].includes(variant);
    const tip=skim?57:64,left=skim?10:4,rail=skim?10:long?6:7;
    g.moveTo(left,22-rail*.47);
    g.bezierCurveTo(15,22-rail,tip-19,22-rail,tip,22);
    g.bezierCurveTo(tip-19,22+rail,15,22+rail,left,22+rail*.47);
    if(fish)g.lineTo(left+6,22);
    g.closePath();
  }else if(category==='topChoice'){
    g.moveTo(20,9);g.lineTo(28,7);g.quadraticCurveTo(34,14,40,7);
    for(const [x,y] of [[49,9],[58,20],[48,25],[44,20],[44,38],[24,38],[24,20],[19,25],[10,20]])g.lineTo(x,y);
    g.closePath();
  }else if(category==='shortChoice'){
    for(const [x,y] of [[20,8],[48,8],[53,36],[37,36],[34,23],[31,36],[15,36]])g.lineTo(x,y);
    g.closePath();
  }else if(category==='shoeChoice'){
    g.ellipse(23,22,6,13,.26,0,Math.PI*2);
    g.moveTo(48,10);
    g.ellipse(45,22,6,13,-.26,0,Math.PI*2);
  }else{
    g.ellipse(34,22,12,11,0,0,Math.PI*2);
  }
  g.fill();g.stroke();
  g.save();g.clip();
  if(paintArt(g,category,variant)){g.restore();return;}
  g.strokeStyle='#fff6c750';
  for(let i=0;i<7;i++){
    g.beginPath();g.moveTo(9+i*8,42);g.lineTo(21+i*8-variant%4*3,4);g.stroke();
  }
  g.restore();
}
