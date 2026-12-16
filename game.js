'use strict';
const main=document.querySelector('main');
const by=id=>document.getElementById(id);
const titles={C:'듣고 찾기',D:'순서 잇기',H:'빨리 잡기',N:'숫자길',Q:'진주 만들기'};
const key='sparkle-island.3';
const milestones=[3,6,10];
const friendNames=['별이','삐약이','물범이','해님','야옹이','문어'];
const initial=()=>({stage:0,clears:0,places:{},levels:[0,1].map(()=>({count:0,won:[],best:0,deck:[],starts:[],last:null}))});
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s&&[0,1].includes(s.stage)&&s.levels?.length===2&&s.levels.every((l,i)=>
      [l.best,l.count].every(n=>Number.isInteger(n)&&n>=0&&n<=10)&&l.count<=l.best&&
      Array.isArray(l.won)&&l.won.every(m=>Object.hasOwn(titles,m))&&
      Array.isArray(l.deck)&&l.deck.every(n=>numbers.range(i).includes(n))&&
      Array.isArray(l.starts)&&l.starts.every(n=>numbers.range(i,2).includes(n)||numbers.crossings[i].includes(n)))){
      s.levels.forEach((l,i)=>{
        // Old queues could contain three-pad starts or a long run of plain paths.
        // Keep the next playable path, then switch to the new five-path mix.
        const valid=numbers.range(i,numbers.pathLength-1);
        if(!Object.hasOwn(l,'lastStart')){
          l.starts=l.starts.filter(n=>valid.includes(n)&&n+numbers.pathLength-1!==l.last).slice(-1)
        }else{
          l.starts=l.starts.filter(n=>valid.includes(n)||numbers.crossings[i].includes(n))
        }
        // Only saves from before the island counter awarded a friend at nine.
        if(!Object.hasOwn(s,'clears')&&l.best===9)l.earlyFriend=true
      });
      const completed=s.levels.filter(l=>l.best===10).length;
      s.clears=Math.max(completed,Number.isSafeInteger(s.clears)?s.clears:0);
      s.places=restorePlaces(s.places);
      return s
    }
  }catch{}
  return initial()
}
const save=load(), level=()=>save.levels[save.stage];
function store(){
  try{localStorage.setItem(key,JSON.stringify(save))}
  catch{main.dataset.storage='이 기기에서 저장할 수 없어요'}
}
let round=null,timers=[],drag=null,frame;
function after(fn,ms){
  const id=setTimeout(fn,ms);
  timers.push(id);
  return id
}
function clear(){
  sound.stop();cancelAnimationFrame(frame);
  timers.forEach(clearTimeout);timers=[];
  drag=null; round=null
}
function progress(){
  const n=level().count;
  return `<div class="meter"><b>10개 중 ${n}개</b><div class="pearls">${Array.from({length:10},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('')}</div></div>`
}
function groups(n){
  return `<div class="groups" aria-label="${n}개">${numbers.groups(n).map(k=>`<div class="ten">${'<i></i>'.repeat(k)}</div>`).join('')}</div>`
}
function bind(id,fn){
  const b=by(id);
  b.onpointerdown=e=>{if(e.isPrimary)sound.fx('drop')};
  b.onclick=fn
}
function collected(id){
  const l=save.levels[Math.floor(id/3)];
  return l.best>=milestones[id%3]||(id%3===2&&l.earlyFriend===true)
}
function jar(drop=false){
  const n=level().count;
  return `<div class="collection" aria-label="구슬 10개 중 ${n}개">${art.jar(n,drop)}<b>${n}<small> / 10</small></b></div>`
}
function menu(){
  clear();
  const stage=save.stage,swap=save.levels[0].best===10;
  const label=numbers.ranges[stage].join('~');
  main.className='menu';
  main.innerHTML=art.scenery('menu')+`<header>
    ${jar()}${art.title()}
    ${swap?`<button id="stage" aria-label="숫자 바꾸기 ${label}"><span>${label} ${art.icon('switch')}</span></button>`:`<b class="range"><span>${label}</span></b>`}
    </header>
    <button id="album" aria-label="나의 섬">
      ${scene(false)}
      <span class="isle-label">${art.icon('album')}나의 섬</span>
    </button>
    <section class="cards">${Object.entries(titles).map(([id,title])=>`
    <button id="${id}" class="tile" aria-label="${title}${level().won.includes(id)?' 완료':''}">
      ${art.preview(id,numbers.ranges[stage][0])}
      <strong>${title}</strong>
      <span class="start">${art.icon('play')}</span>
      ${level().won.includes(id)?art.icon('check','badge'):''}
    </button>`).join('')}</section>`;
  bind('album',album);
  for(const mode of Object.keys(titles)){
    bind(mode,()=>begin(mode,true));
    // The global gesture handler has opened Web Audio before this button runs.
    by(mode).addEventListener('pointerdown',()=>sound.preload(mode))
  }
  if(swap)bind('stage',()=>{save.stage=1-stage;store();menu();sound.fx('pop')})
}
function begin(mode,intro=false){
  clear();
  const l=level();
  if(l.count===10){l.count=0;store()}
  const q=numbers.question(Object.assign(l,{stage:save.stage}),mode);
  const order=numbers.mix([...q.values.keys()]);
  round={mode,...q,order,step:0,won:false,mistakes:0};
  // Request this round first, then warm the rest of the island in the background.
  if(intro)sound.preload(mode);
  sound.preload(...(mode==='D'?q.values:[q.target,...q.values]).map(n=>'n'+n));
  const warm=new Set(numbers.range(save.stage));
  if(mode==='D'){
    for(const start of numbers.crossings[save.stage]){
      for(let i=0;i<numbers.pathLength;i++)warm.add(start+i)
    }
  }
  sound.preload(...Array.from(warm,n=>'n'+n),'count','gift',save.stage?'done':'next');
  const hint={C:'어떤 방울일까?',D:'작은 수부터 쭉!',H:'들은 열매를 받아 줘!',N:'주사위를 톡!',Q:'진주 만들기'}[mode];
  main.className='playing '+mode;
  main.innerHTML=art.scenery(mode)+`
    <header><button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
    <div id="progress">${progress()}</div>
    <button id="again" aria-label="다시 듣기">${art.icon('listen')}</button></header>
    <section id="prompt"><h1>${hint}</h1></section>
    <section id="field" aria-label="${titles[mode]}"></section><div id="hint"></div>`;
  bind('home',menu);
  bind('again',()=>{if(!round.won){bounce(by('again'));speak(false)}});
  if(mode==='C')bubbles();
  if(mode==='D')path();
  if(mode==='N')numberRoad();
  if(mode==='Q')pearlShell();
  // Later paths wait for the first touch or an explicit replay.
  if(mode!=='D'||intro)speak(intro);
  if(mode==='H')orchard(intro)
}
function speak(intro){
  const {target,mode,values,step}=round;
  if(mode==='N'||mode==='Q'){
    round.queue=null;round.counting=null;
    if(mode==='N')sound.say(...(intro?['N']:[]),'n'+values[step]);
    else sound.say('n'+target,...(intro?['Q']:[]),...(step?[]:['n'+values[0]]))
  }else if(mode==='D'){
    // On entry, read the instruction. The first pad speaks on contact.
    round.voice=sound.say(step?'n'+values[step-1]:'D')
  }else if(mode==='H'){
    // Start with the number. The first flight follows actual playback, including
    // the short pause between number and instruction, on both audio backends.
    round.voice=intro?sound.say('n'+target,'H'):sound.say('n'+target)
  }else sound.say(...(intro?[mode]:[]),'n'+target)
}
function bounce(b){
  b.animate([{scale:1},{scale:.87,offset:.26},{scale:1.08,offset:.65},{scale:1}],{duration:365})
}
function burst(b){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=b.getBoundingClientRect(),a=main.getBoundingClientRect();
  // Keep the expanding light behind every piece, label and character.
  const glow=document.createElement('i');
  glow.className='glint';
  glow.style.cssText=`animation:none;top:${r.y-a.y}px;left:${r.x-a.x}px;width:${r.width}px;height:${r.height}px`;
  main.append(glow);
  glow.animate([{scale:.8,opacity:1},{scale:2,opacity:0}],{duration:680,easing:'ease-out'}).finished.then(()=>glow.remove())
}
function help(b,n){
  round.mistakes++;
  sound.fx('soft');bounce(b);
  if(round.mode==='C'){
    sound.say('n'+n,...(round.mistakes===2?['count']:[]),'n'+round.target);
    by('hint').innerHTML=groups(round.target)
  }else if(round.mode==='D'){
    const heard=round.step?round.values[round.step-1]:n;
    round.voice=sound.say('n'+heard);
    by('hint').innerHTML=groups(heard)
  }else sound.say('n'+round.target)
}
let praiseIndex=0;
const cheers={C:0,D:0,H:0,N:0,Q:0};
function celebrate(mode){
  const field=by('field');
  const actor=field.querySelector('.host,.guide,.rider');
  actor.innerHTML=art.cheer(mode);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced&&mode!=='Q')return;
  // Fit the largest pose to the available space in either orientation. The
  // bunny moves in its own SVG units, independently of the stationary basket.
  const layout=round.layout;
  round.layout=()=>{
    layout?.();
    const w=field.clientWidth,h=field.clientHeight;
    const room=mode==='Q'?field.querySelector('.singles').offsetTop:h;
    if(mode==='Q'){
      actor.style.top=room/2+'px';
      actor.style.maxWidth=.85*room+'px';
      if(reduced)return
    }
    const side=parseFloat(getComputedStyle(actor).width);
    let peak=Math.min(.74*w,.68*h)/side;
    if(mode==='N')peak=1.08;
    if(mode==='Q')peak=Math.min(.74*w,.85*room)/side;
    if(mode==='D')peak=Math.min(.92*w,.92*h)/side;
    if(mode==='H'){
      const cart=by('cart'),unit=side/120;
      actor.style.setProperty('--in',(w/2-cart.offsetLeft)/unit+'px');
      actor.style.setProperty('--lift',(.42*h-by('rail').offsetTop-cart.offsetTop)/unit-46+'px');
      peak=Math.min(.80*w/70,.63*h/85)/unit
    }
    actor.style.setProperty('--peak',peak)
  };
  round.layout();
  if(reduced)return;
  field.classList.add(cheers[mode]++%2?'encore':'cheer');
  field.insertAdjacentHTML('beforeend',`<div class="sparkles" aria-hidden="true">${art.twinkle().repeat(6)}</div>`)
}
function win(b){
  if(round.won)return;
  round.won=true;drag=null;
  const {mode,target}=round, l=level();
  const finalVoice=round.counting??(mode==='D'?round.voice:sound.say('n'+target));
  const cheer='cheer'+(1+praiseIndex++%3);
  const played=round;
  // A burst of taps can leave several spoken numbers ahead of the compliment.
  const praise=round.counting?countPraise(played,cheer):sound.praise(finalVoice,cheer);
  l.count++;l.best=Math.max(l.count,l.best);l.last=target;
  if(!l.won.includes(mode))l.won.push(mode);
  const n=l.count,stage=save.stage;
  by('progress').innerHTML=jar(true);
  if(n===10)save.clears++;
  if(n===10&&stage===0)save.stage=1;
  store();
  main.classList.add('happy');
  burst(b);sound.fx('win');
  by('hint').innerHTML='';
  celebrate(mode);
  const result=`<div class="result"><b>${target}</b>${groups(target)}</div>`;
  if(mode==='H'){
    const prompt=by('prompt');
    const previous=[...prompt.children];
    prompt.insertAdjacentHTML('beforeend',result);
    after(()=>previous.forEach(el=>el.remove()),200)
  }else by('prompt').innerHTML=result;
  let advanced=false;
  const advance=()=>{
    if(round!==played||advanced)return;
    advanced=true;
    if(milestones.includes(n))prize(mode,n,stage);
    else begin(mode)
  };
  // Leave room for the pauses on both sides of the compliment.
  after(()=>finalVoice.then(()=>{
    if(round!==played)return;
    if(played.counting){
      // A tap on an extra pearl can add a replay even during the celebration.
      praise.then(()=>played.counting).then(advance)
    }else{
      praise.then(advance);
      after(advance,950+sound.gap(cheer))
    }
  }),1850);
  after(advance,round.counting?12000:mode==='D'?7500:5200)
}
function pieces(type){
  return round.values.map((n,i)=>`<button class="piece pos${round.order[i]}" id="p${i}" aria-label="${n}">
    <span>${art.icon(type)}<b>${n}</b></span></button>`).join('')
}
function bubbles(){
  by('field').innerHTML=pieces('bubble')+art.icon('whale','host');
  round.values.forEach((n,i)=>{
    const b=by('p'+i);
    function pop(){
      if(round.won)return;
      if(n===round.target){
        sound.fx('pop');b.classList.add('popped');win(b)
      }else help(b,n)
    }
    b.onpointerdown=e=>{if(e.isPrimary)pop()};
    b.onclick=e=>{if(!e.detail)pop()}
  })
}

// A segment is committed only by reaching the next pad from the active pad.
// A lift or a wrong turn leaves the completed part of the route in place.
function path(){
  const field=by('field');
  field.innerHTML=`<svg class="trail" width="100%" height="100%">
    <polyline id="border"/><polyline id="solid"/><polyline id="glitter"/>
    <line id="lead"/></svg>`+pieces('pad')+art.icon('frog','guide');
  const lead=by('lead'),guide=field.querySelector('.guide');
  guide.id='frog';
  function center(i){
    const p=by('p'+i);
    return [p.offsetLeft+p.offsetWidth/2,p.offsetTop+p.offsetHeight/2]
  }
  function line(){
    const pts=round.values.slice(0,round.step).map((n,i)=>center(i).join(',')).join(' ');
    for(const id of ['border','solid','glitter'])by(id).setAttribute('points',pts);
    if(!round.step){
      guide.classList.add('waiting');
      guide.style.left=guide.style.top='';
      lead.style.opacity=0;
      return
    }
    // Read layout while the water position still applies. Then change both
    // coordinates and the anchor together, without a layout read in between.
    const [x,y]=center(round.step-1);
    guide.classList.remove('waiting');
    guide.style.left=x+'px';guide.style.top=y+'px';
    // Aim at the field center from the final pad, including after rotation.
    if(round.step===round.values.length){
      guide.style.setProperty('--in',field.clientWidth/2-x+'px');
      guide.style.setProperty('--lift',`calc(${field.clientHeight/2-y}px + 80%)`)
    }
    if(!drag){lead.style.opacity=0;return}
    lead.style.opacity=1;
    for(const [a,b] of Object.entries({x1:x,y1:y,x2:drag.x,y2:drag.y}))lead.setAttribute(a,b)
  }
  // Give the child a fresh thinking interval after each stroke.
  let suggestion,nod;
  function waitForHint(){
    clearTimeout(suggestion);
    field.querySelector('.demo')?.remove();
    if(round.step<round.values.length&&!drag)suggestion=after(suggest,round.step?8000:15000)
  }
  function suggest(){
    if(by('field')!==field||round.won)return;
    clearTimeout(suggestion);
    field.querySelector('.demo')?.remove();
    if(!round.step){
      const mark=document.createElement('i');
      mark.className='glint demo start-cue';
      by('p0').append(mark);
      mark.animate([{opacity:0},{opacity:1},{opacity:0}],{duration:1500}).finished.then(()=>mark.remove())
    }else if(!drag){
      const i=round.step-1;
      const [x,y]=center(i),[u,v]=center(i+1);
      const mark=document.createElement('i');
      mark.className='glint demo';field.append(mark);
      // Leave the number clear when the direction cue appears.
      const start=by('p'+i).offsetWidth*.35/Math.hypot(u-x,v-y);
      mark.style.left=x+'px';mark.style.top=y+'px';
      const cue=(k,opacity)=>({transform:`translate(${(u-x)*k}px,${(v-y)*k}px)`,opacity});
      mark.animate([cue(start,0),cue(start+.08,1),cue(.62,0)],{duration:1350}).finished.then(()=>mark.remove())
    }
    suggestion=after(suggest,8000)
  }
  waitForHint();
  round.layout=line;
  line();
  function step(i){
    if(i===0)nod?.cancel();
    const b=by('p'+i);
    const name='n'+round.values[i];
    if(sound.current!==name)round.voice=sound.say(name);
    b.classList.add('linked');bounce(b);round.step++;
    waitForHint();
    guide.classList.toggle('landing',i===0);
    line();
    if(i===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const hop=guide.animate([{translate:'0 0',easing:'ease-out'},
        {translate:'0 -40%',easing:'ease-in'},{translate:'0 0'}],{duration:380});
      hop.onfinish=()=>guide.classList.remove('landing')
    }
    if(round.step===round.values.length){win(b);lead.style.opacity=0;return}
    sound.fx('hop',i);
    by('hint').innerHTML=groups(round.values[i])
  }
  function point(e){
    const r=field.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  function miss(i){
    help(by('p'+i),round.values[i]);
    if(!round.step&&round.mistakes>=2&&!field.querySelector('.start-cue'))suggest()
  }
  function grab(e,i){
    if(!e.isPrimary||round.won)return;
    if(i!==Math.max(0,round.step-1)){miss(i);return}
    field.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,...point(e)};
    if(!round.step)step(0);
    else {waitForHint();sound.fx('hop',i);line()}
  }
  guide.onpointerdown=e=>{
    if(round.step)return grab(e,round.step-1);
    if(!e.isPrimary)return;
    sound.fx('drop');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    nod?.cancel();
    nod=guide.animate([{rotate:'0deg'},{rotate:'-8deg'},{rotate:'0deg'}],{duration:240,easing:'ease-in-out'})
  };
  round.values.forEach((_,i)=>{
    const b=by('p'+i);
    b.onpointerdown=e=>grab(e,i);
    b.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)&&!round.won&&!e.repeat){
        e.preventDefault();if(i===round.step)step(i);else miss(i)
      }
    }
  });
  field.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||round.won)return;
    Object.assign(drag,point(e));line();
    const hit=round.values.findIndex((_,i)=>{
      const [x,y]=center(i);
      return Math.hypot(x-drag.x,y-drag.y)<=by('p0').offsetWidth*.5
    });
    if(hit===round.step)step(hit);
    else if(hit>round.step&&drag.last!==hit)help(by('p'+hit),round.values[hit]);
    if(drag)drag.last=hit
  };
  field.onlostpointercapture=e=>{
    // A tap on a wrong pad also releases implicit touch capture. Only a
    // stroke captured by the field should reset the hint clock.
    if(e.target!==field||by('lead')!==lead)return;
    drag=null;line();waitForHint()
  }
}

// Fruit keeps falling in distinct lanes. An untouched basket cannot win.
// The target is guaranteed to return even if the player is away.
function orchard(intro){
  const field=by('field');
  field.innerHTML=round.values.map((n,i)=>`<div class="fruit" id="fruit${i}"><span>${art.icon('apple')}<b>${n}</b></span></div>`).join('')+
    `<div id="rail" role="slider" aria-label="바구니" aria-valuemin="1" aria-valuemax="3" tabindex="0">
     <div id="cart"><span class="slide-left"></span>${art.rider()}<span class="slide-right"></span></div></div>`;
  const rail=by('rail'),cart=by('cart');
  const targetIndex=round.values.indexOf(round.target);
  const others=numbers.mix([0,1,2]),lane=others.pop(),start=others[0];
  const fallSeconds=5,catchStart=.92,catchEnd=1.055,reset=1.10,entry=-.05;
  const heights=numbers.mix([.19,.225,.26]);
  const fruits=round.values.map((n,i)=>({
    n,el:by('fruit'+i),lane:i===targetIndex?lane:others.pop(),
    t:heights.pop()-(intro ? .05 : 0),hitAt:null
  }));
  let width,fieldHeight,base,side,basket=(start+.5)/3,played=false;
  function layout(){
    width=field.clientWidth;
    side=fruits[0].el.offsetWidth;
    fieldHeight=field.getBoundingClientRect().height;
    base=fieldHeight-cart.offsetHeight*.38-rail.offsetHeight*.06;
    cart.style.left=(basket*100)+'%';
    rail.setAttribute('aria-valuenow',String(Math.round(basket*3+.5)));
    draw()
  }
  function draw(){
    for(const f of fruits){
      // The flight clock keeps running, but a deflected apple leaves from contact.
      const t=f.hitAt??f.t;
      const y=t*base;
      const room=fieldHeight-y;
      f.el.style.transform=`translate(${(f.lane+.5)*width/3-side/2}px,${y-side/2}px)`;
      f.el.style.opacity=Math.max(0,Math.min(1,(t-entry)*9,(reset-t)*10));
      // Fit a late catch above the bottom edge without moving its center.
      f.el.firstElementChild.style.scale=Math.max(0,Math.min(1,2*room/side))
    }
  }
  round.layout=layout;layout();
  function slide(value){
    const next=Math.min(5/6,Math.max(1/6,value));
    if(Math.abs(next-(start+.5)/3)>.04)played=true;
    if(Math.round(next*3-.5)!==Math.round(basket*3-.5))sound.fx('glide');
    basket=next;cart.style.left=(100*basket)+'%';
    rail.setAttribute('aria-valuenow',String(Math.round(basket*3+.5)))
  }
  field.onpointerdown=e=>{
    if(!e.isPrimary||round.won)return;
    field.setPointerCapture(e.pointerId);
    const x=e.clientX-field.getBoundingClientRect().left;
    drag={id:e.pointerId,x,origin:basket};
    sound.fx('drop');bounce(cart);
  };
  field.onpointermove=e=>{
    if(e.pointerId===drag?.id&&!round.won)slide(drag.origin+(e.clientX-field.getBoundingClientRect().left-drag.x)/width)
  };
  field.onlostpointercapture=()=>drag=null;
  rail.onkeydown=e=>{
    if(!round.won&&['ArrowLeft','ArrowRight'].includes(e.key))slide(basket+(e.key==='ArrowLeft'?-1:1)/3)
  };
  let previous=performance.now(),slow=intro,elapsed=0;
  if(intro){
    round.voice.then(()=>slow=false);
    // Allow the 4.2 s loading timeout plus one full playback on the fallback
    // player. Clip lengths come from voice/fix10.tsv and voice/fix10d.tsv.
    const numberSeconds=[.583,.744,.680,.738,.735,.648,.636,.644,.594,.690,.617,
      .757,.772,.753,.832,.726,.731,.737,.675,.755,.501];
    const expected=numberSeconds[round.target-20]+sound.gap('n'+round.target,'H')/1000+2.246;
    after(()=>slow=false,4200+expected*1000+500)
  }
  frame=requestAnimationFrame(tick);
  function tick(t){
    const delta=Math.min(.08,Math.max(0,(t-previous)/1000));previous=t;
    // During a typical 3 s introduction, travel ~.18 of the field. The
    // remaining 2.65–3 s then match the time after a later number is spoken.
    elapsed+=delta;
    const speed=slow ? (elapsed<3.2 ? .30 : .03) : 1;
    for(const f of fruits)f.t+=delta/fallSeconds*speed;
    for(const f of fruits){
      if(f.hitAt===null&&f.t>=catchStart&&f.t<=catchEnd&&played&&Math.abs(basket-(f.lane+.5)/3)<.162){
        f.hitAt=f.t;
        if(f.n===round.target){
          draw();f.el.classList.add('caught');bounce(cart);win(cart);return
        }
        help(cart,f.n);
        const remaining=(reset-f.t)*fallSeconds;
        f.el.firstElementChild.style.animationDuration=Math.min(.42,remaining)+'s';
        f.el.classList.add('away')
      }
      if(f.t>reset){
        f.t-=reset-entry;f.hitAt=null;f.el.classList.remove('away');
        if(f.n===round.target)sound.say('n'+round.target)
      }
    }
    draw();
    frame=requestAnimationFrame(tick)
  }
}
new ResizeObserver(()=>{if(round?.layout){drag=null;round.layout()}}).observe(main);
art.install();menu();
