'use strict';
const main=document.querySelector('main');
const by=id=>document.getElementById(id);
const titles={C:'듣고 찾기',D:'순서 잇기',H:'빨리 잡기'};
const key='sparkle-island.3';
const initial=()=>({stage:0,levels:[0,1].map(()=>({count:0,won:[],best:0,deck:[],starts:[],last:null}))});
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s&&[0,1].includes(s.stage)&&s.levels?.length===2&&s.levels.every((l,i)=>
      [l.best,l.count].every(n=>Number.isInteger(n)&&n>=0&&n<=10)&&l.count<=l.best&&
      Array.isArray(l.won)&&l.won.every(m=>Object.hasOwn(titles,m))&&
      ['starts','deck'].every(k=>Array.isArray(l[k])&&l[k].every(n=>numbers.range(i,k==='starts'?2:0).includes(n)))))return s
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
function menu(){
  clear();
  const stage=save.stage,swap=save.levels[0].best===10;
  const label=numbers.ranges[stage].join('~');
  const friends=save.levels.flatMap((l,i)=>[3,6,9].flatMap((n,j)=>l.best>=n?[i*3+j]:[]));
  main.className='menu';
  main.innerHTML=art.scenery('menu')+`<header>${art.title()}</header>
    <section class="cards">${Object.entries(titles).map(([id,title])=>`
    <button id="${id}" class="tile" aria-label="${title}${level().won.includes(id)?' 완료':''}">
      ${art.preview(id,numbers.ranges[stage][0])}
      <strong>${title}</strong>
      <span class="start">${art.icon('play')}</span>
      ${level().won.includes(id)?art.icon('check','badge'):''}
    </button>`).join('')}</section>
    <footer><div class="friends">${friends.map(id=>art.icon(id)).join('')}</div>
    <div class="summary">${swap?`<button id="stage" aria-label="숫자 바꾸기">${label} ${art.icon('switch')}</button>`:`<b>${label}</b>`}${progress()}</div></footer>`;
  for(const mode of 'CDH')bind(mode,()=>begin(mode,true));
  if(swap)bind('stage',()=>{save.stage=1-stage;store();menu();sound.fx('pop')})
}
function begin(mode,intro=false){
  clear();
  const l=level();
  if(l.count===10){l.count=0;store()}
  const q=numbers.question(Object.assign(l,{stage:save.stage}),mode);
  const order=numbers.mix([0,1,2]);
  round={mode,...q,order,step:0,won:false,mistakes:0};
  const hint={C:'어떤 방울일까?',D:'작은 수부터 쭉!',H:'이 열매를 받아 줘!'}[mode];
  main.className='playing '+mode;
  main.innerHTML=art.scenery(mode)+`
    <header><button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
    <div id="progress">${progress()}</div>
    <button id="again" aria-label="다시 듣기">${art.icon('listen')}</button></header>
    <section id="prompt"><h1>${hint}</h1>${mode==='H'?`<div class="goal">${q.target}</div>`:''}</section>
    <section id="field" aria-label="${titles[mode]}"></section><div id="hint"></div>`;
  bind('home',menu);
  bind('again',()=>{if(!round.won){bounce(by('again'));speak(mode==='D')}});
  if(mode==='C')bubbles();
  if(mode==='D')path();
  if(mode==='H')orchard(intro);
  speak(intro)
}
function speak(intro){
  const {target,mode,values,step}=round;
  const voice=sound.say(...(intro?[mode]:[]),'n'+(mode==='D'?values[Math.max(0,step-1)]:target));
  if(mode==='D')round.voice=round.prompt=voice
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
    sound.say('n'+n,round.mistakes===2?'count':450,'n'+round.target);
    by('hint').innerHTML=groups(round.target)
  }else if(round.mode==='D'){
    const k=Math.max(0,round.step-1);
    round.voice=round.prompt=sound.say('n'+round.values[k]);
    by('hint').innerHTML=groups(round.values[k])
  }else sound.say('n'+round.target)
}
function win(b){
  if(round.won)return;
  round.won=true;drag=null;
  const {mode,target}=round, l=level();
  l.count++;l.best=Math.max(l.count,l.best);l.last=target;
  if(!l.won.includes(mode))l.won.push(mode);
  const n=l.count,stage=save.stage;
  by('progress').innerHTML=progress();
  if(n===10&&stage===0)save.stage=1;
  store();
  main.classList.add('happy');
  burst(b);sound.fx('win');
  const finalVoice=mode==='D'?sayStep(2):sound.say('n'+target);
  by('hint').innerHTML='';
  const result=`<div class="result"><b>${target}</b>${groups(target)}</div>`;
  if(mode==='H'){
    const prompt=by('prompt');
    const previous=[...prompt.children];
    prompt.insertAdjacentHTML('beforeend',result);
    after(()=>previous.forEach(el=>el.remove()),200)
  }else by('prompt').innerHTML=result;
  const played=round;
  let advanced=false;
  const advance=()=>{
    if(round!==played||advanced)return;
    advanced=true;
    if([3,6,9,10].includes(n))prize(mode,n,stage);
    else begin(mode)
  };
  // Give quick swipes time to finish speaking. A stalled audio device never locks play.
  after(()=>finalVoice.then(advance),1850);
  after(advance,5200)
}
function sayStep(i){
  const r=round,prompt=r.prompt;
  // A replay or correction replaces numbers still queued behind the old prompt.
  const say=()=>{if(round===r&&r.prompt===prompt)return sound.say('n'+r.values[i])};
  r.voice=i&&r.voice?r.voice.then(say):say();
  return r.voice
}
function prize(mode,n,stage){
  clear();
  const end=n===10,id=end?'star':stage*3+n/3-1;
  const name=['별이','삐약이','물범이','해님','야옹이','문어'][id];
  main.className='prize';
  main.innerHTML=art.scenery('menu')+`<section class="gift">
    <h1>${end?(stage?'두 섬을 다 깼어!':'31~40 열렸어!'):name+'의 반짝 그림'}</h1>
    <div id="portrait">${art.portrait(id)}</div>
    <b>10개 중 ${n}개</b>
    <div class="actions"><button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
    <button id="next" aria-label="계속 놀기">${art.icon('play')}</button></div></section>`;
  bind('home',menu);bind('next',()=>begin(mode));
  sound.say(end?(stage?'done':'next'):'gift')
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
    const i=Math.max(0,round.step-1);
    const [x,y]=center(i);
    guide.style.left=x+'px';guide.style.top=y+'px';
    if(!drag){lead.style.opacity=0;return}
    lead.style.opacity=1;
    for(const [a,b] of Object.entries({x1:x,y1:y,x2:drag.x,y2:drag.y}))lead.setAttribute(a,b)
  }
  // Give the child a fresh thinking interval after each stroke.
  let suggestion;
  function waitForHint(){
    clearTimeout(suggestion);
    field.querySelector('.demo')?.remove();
    if(!round.won&&!drag)suggestion=after(suggest,8000)
  }
  function suggest(){
    if(by('field')!==field||round.won)return;
    if(!drag){
      const i=Math.max(0,round.step-1);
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
    const b=by('p'+i);
    b.classList.add('linked');bounce(b);round.step++;
    line();
    if(round.step===3){win(b);lead.style.opacity=0;return}
    sound.fx('hop',i);
    // The prompt already reads the first pad. Skip ahead only during the instruction.
    if(i>0||sound.current==='D')sayStep(i);
    by('hint').innerHTML=groups(round.values[i])
  }
  function point(e){
    const r=field.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  function grab(e,i){
    if(!e.isPrimary||round.won)return;
    if(i!==Math.max(0,round.step-1)){help(by('p'+i),round.values[i]);return}
    field.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,...point(e)};
    waitForHint();
    if(!round.step)step(0);
    else {sound.fx('hop',i);line()}
  }
  guide.onpointerdown=e=>grab(e,Math.max(0,round.step-1));
  round.values.forEach((n,i)=>{
    const b=by('p'+i);
    b.onpointerdown=e=>grab(e,i);
    b.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)&&!round.won&&!e.repeat){
        e.preventDefault();if(i===round.step)step(i);else help(b,n)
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
  field.onlostpointercapture=()=>{
    if(by('lead')!==lead)return;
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
  // Allow for H.m4a (2.79s), local playback startup and a second to react.
  // Durations of n20..n40, rounded to 10ms. Never wait on audio playback.
  const numberSeconds=[.70,1.20,1.06,1.15,.90,1.19,1.27,1.53,1.32,1.13,.70,
    .98,.84,1.11,1.11,1.12,1.46,1.09,1.12,1.33,.89];
  const fallSeconds=5,catchStart=.92,catchEnd=1.055,reset=1.10,entry=-.05;
  const goalTime=2.79+.07+numberSeconds[round.target-20]+1;
  const heights=intro?numbers.mix([-.01,-.04]):numbers.mix([.19,.225,.26]);
  if(intro)field.classList.add('launch');
  const fruits=round.values.map((n,i)=>({
    n,el:by('fruit'+i),lane:i===targetIndex?lane:others.pop(),
    t:intro&&i===targetIndex?catchStart-goalTime/fallSeconds:heights.pop(),hitAt:null
  }));
  let width,fieldHeight,base,launch,side,basket=(start+.5)/3,played=false;
  function layout(){
    width=field.clientWidth;
    side=fruits[0].el.offsetWidth;
    launch=parseFloat(getComputedStyle(field).paddingTop);
    fieldHeight=field.getBoundingClientRect().height;
    base=fieldHeight-launch-cart.offsetHeight*.38-rail.offsetHeight*.06;
    cart.style.left=(basket*100)+'%';
    rail.setAttribute('aria-valuenow',String(Math.round(basket*3+.5)));
    draw()
  }
  function draw(){
    for(const f of fruits){
      // The flight clock keeps running, but a deflected apple leaves from contact.
      const t=f.hitAt??f.t;
      const y=launch+t*base;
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
  let previous=performance.now();
  frame=requestAnimationFrame(tick);
  function tick(t){
    const delta=Math.min(.08,Math.max(0,(t-previous)/1000));previous=t;
    for(const f of fruits)f.t+=delta/fallSeconds;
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
    // Once all three apples are inside the field, retire the masked entry area.
    if(launch&&fruits.every(f=>f.t>.25)){
      field.classList.remove('launch');layout()
    }else draw();
    frame=requestAnimationFrame(tick)
  }
}
new ResizeObserver(()=>{if(round?.layout){drag=null;round.layout()}}).observe(main);
art.install();menu();
