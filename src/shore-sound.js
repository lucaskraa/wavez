const pi = Math.PI;

function noiseBuffer(context, duration, seed) {
  const buffer = context.createBuffer(2, Math.ceil(context.sampleRate * duration), context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let coast = 0;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const white = seed / 2147483648 - 1;
      coast = coast * .91 + white * .09;
      samples[i] = coast * 1.12 + white * .13;
    }
  }
  return buffer;
}

const oneShots = {
  sand:   {duration:.19, frequency:770, q:.62, gain:.25},
  sandal: {duration:.13, frequency:1700, q:.76, gain:.19},
  wood:   {duration:.145, frequency:245, q:1.7, gain:.32, tones:[116,201]},
  door:   {duration:.39, frequency:620, q:1.2, gain:.26, tones:[155,97]},
  board:  {duration:.17, frequency:487, q:1.7, gain:.28, tones:[212,455]},
  paddle: {duration:.31, frequency:1050, q:.65, gain:.22},
  foam:   {duration:.67, frequency:2620, q:.74, gain:.22},
  splash: {duration:.52, frequency:1280, q:.58, gain:.42},
  dive:   {duration:.73, frequency:410, q:.82, gain:.41, tones:[70,122]},
  skim:   {duration:.44, frequency:2050, q:.64, gain:.33},
  wipe:   {duration:.80, frequency:570, q:.65, gain:.46, tones:[58,110]},
  clap:   {duration:.17, frequency:1370, q:.62, gain:.38},
};

export function createShoreSound(context, ambient, effects) {
  const bank = noiseBuffer(context, 7, 2004);
  const time = () => context.currentTime;

  function bed(preset, type) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.loop = true;
    source.playbackRate.value = preset;
    source.buffer = bank;
    filter.type = type;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(ambient);
    source.start(0, preset % 1 * 3);
    return {filter, gain:gain.gain};
  }

  const ocean = bed(.91, 'lowpass');
  const wind = bed(.77, 'bandpass');
  const crowd = bed(1.21, 'bandpass');
  wind.filter.Q.value = .67;
  crowd.filter.Q.value = 1.73;

  function oscillator(bus, from, to, begin, duration, scale, wave='sine') {
    const source = context.createOscillator();
    const envelope = context.createGain();
    source.type = wave;
    source.frequency.setValueAtTime(from, begin);
    source.frequency.exponentialRampToValueAtTime(Math.max(20,to),begin+duration);
    envelope.gain.setValueAtTime(0, begin);
    envelope.gain.linearRampToValueAtTime(scale, begin+.021);
    envelope.gain.exponentialRampToValueAtTime(.0001, begin+duration);
    source.connect(envelope).connect(bus);
    source.start(begin);
    source.stop(begin+duration+.02);
  }

  function effect(name, pan=0, strength=1, delay=0) {
    const profile = oneShots[name];
    if (!profile || context.state !== 'running') return;
    const begin = time()+delay;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    const position = context.createStereoPanner();
    const pitch = .89+Math.random()*.23;
    const volume = profile.gain*strength;
    filter.type = 'bandpass';
    filter.Q.value = profile.q;
    filter.frequency.setValueAtTime(profile.frequency*pitch,begin);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60,profile.frequency*.52),begin+profile.duration);
    source.buffer = bank;
    source.playbackRate.value = pitch;
    position.pan.value = Math.max(-1,Math.min(1,pan));
    envelope.gain.setValueAtTime(.0001,begin);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0001,volume),begin+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,begin+profile.duration);
    source.connect(filter).connect(envelope).connect(position).connect(effects);
    source.start(begin, Math.random()*5);
    source.stop(begin+profile.duration+.01);
    for (const f of profile.tones||[]) oscillator(position,f*pitch,f*pitch*.61,begin,profile.duration*.60,volume*.105,'triangle');
  }

  function gull(pan, gain) {
    const lane = context.createStereoPanner();
    lane.pan.value = pan;
    lane.connect(ambient);
    const begin = time();
    oscillator(lane,1260,815,begin,.23,gain,'triangle');
    oscillator(lane,1500,1110,begin+.29,.31,gain*.72,'triangle');
    oscillator(lane,1380,950,begin+.70,.18,gain*.43,'sine');
  }

  let previous = null;
  let lastUpdate = 0;
  let nextGull = time()+5;
  let nextWash = time()+1.2;
  let stride = 0;
  let stroke = 0;
  let side = 1;

  function update(world) {
    if (context.state !== 'running') return;
    const now = time();
    const dt = Math.min(.12, now-lastUpdate);
    if (dt < .034) return;
    lastUpdate = now;
    const { screen, phase, submerged, tube, heat, speed, shoreDistance, shoes, time:worldTime } = world;
    const indoors = screen === 'home' || screen === 'homeExplore' || (screen === 'walk' && world.indoors);
    const playing = screen === 'play';
    const active = playing || screen === 'walk' || screen === 'homeExplore';
    const pause = screen === 'pause';
    const shore = 1-Math.max(0,Math.min(1,Math.abs(shoreDistance)/45));
    const wash = .5+.33*Math.sin(worldTime*1.51)+.17*Math.sin(worldTime*.663);
    const oceanGain = pause||screen==='menu'?.027:indoors?.070:submerged?.19:
      .125+shore*.21+wash*.12+(tube?.15:0);
    ocean.gain.setTargetAtTime(oceanGain,now,.15);
    ocean.filter.frequency.setTargetAtTime(indoors?415:submerged?220:tube?650:720+wash*820+speed*35,now,.12);
    wind.gain.setTargetAtTime(active&&!indoors&&!submerged ? .052+speed*.007 : .012, now, .26);
    wind.filter.frequency.setTargetAtTime(indoors?390:600+180*wash,now,.20);
    crowd.gain.setTargetAtTime(heat&&playing&&!submerged?.036+shore*.06:0,now,.34);
    crowd.filter.frequency.setTargetAtTime(560+wash*370,now,.22);

    if (active&&!indoors&&!submerged&&now>nextGull) {
      gull((Math.random()>.5?1:-1)*(.24+Math.random()*.45), .023+shore*.014);
      nextGull = now+8+Math.random()*10;
    }
    if (playing&&!submerged&&shore>.58&&now>nextWash) {
      effect('foam',(Math.random()-.5)*.7,.12+wash*.18);
      nextWash = now+2.5+Math.random()*3;
    }
    if (screen === 'walk' && previous?.screen !== 'walk') {
      effect('board',.25,.66,.22);
      effect('door',-.28,.56,1.4);
    }
    if (playing&&previous?.phase!=='wipe'&&phase==='wipe') effect('wipe',0,1);
    if (playing&&previous?.phase==='swim'&&phase==='paddle') effect('board',.2,.74);
    if (playing&&previous?.phase!=='mount'&&phase==='mount') effect('splash',0,.45);
    if (previous?.screen!=='finished'&&screen==='finished'&&heat) {
      for(let i=0;i<14;i++) effect('clap',(Math.random()-.5)*1.6,.27+Math.random()*.20,.071*i+Math.random()*.17);
    }
    if (active&&speed>.18&&(indoors||screen==='walk'||phase==='beach')) {
      stride+=speed*dt;
      const length = .50+Math.min(.27,speed*.038);
      if (stride>=length) {
        stride%=length;
        side*=-1;
        effect(indoors?'wood':shoreDistance>-.24?'paddle':'sand',side*.22,.56+Math.min(.34,speed*.072));
        if(shoes) effect('sandal',side*.28,.47,.043);
      }
    } else stride=0;
    if(playing&&['paddle','swim','skimRide','ride'].includes(phase)&&speed>.5&&!submerged) {
      stroke+=dt*(.76+Math.min(1.7,speed*.34));
      if(stroke>1) {
        stroke %= 1;
        side*=-1;
        if(phase==='paddle'||phase==='swim') effect('paddle',side*.28,.40+Math.min(.36,speed*.10));
        if(phase==='skimRide'||phase==='ride') effect(phase==='skimRide'?'skim':'foam',side*.34,tube?.52:.25);
      }
    } else stroke=0;
    previous=world;
  }

  return {update,effect};
}
