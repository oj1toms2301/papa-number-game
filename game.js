'use strict';
const main=document.querySelector('main');
const by=id=>document.getElementById(id);
const titles={C:'듣고 찾기',D:'순서 잇기',H:'빨리 잡기'};
const key='sparkle-island.3';
const milestones=[3,6,10];
const friendNames=['별이','삐약이','물범이','해님','야옹이','문어'];
const initial=()=>({stage:0,clears:0,levels:[0,1].map(()=>({count:0,won:[],best:0,deck:[],starts:[],last:null}))});
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s&&[0,1].includes(s.stage)&&s.levels?.length===2&&s.levels.every((l,i)=>
      [l.best,l.count].every(n=>Number.isInteger(n)&&n>=0&&n<=10)&&l.count<=l.best&&
      Array.isArray(l.won)&&l.won.every(m=>Object.hasOwn(titles,m))&&
      ['starts','deck'].every(k=>Array.isArray(l[k])&&l[k].every(n=>numbers.range(i,k==='starts'?2:0).includes(n))))){
      // Old three-pad games can still have 28 or 38 in the saved deck.
      s.levels.forEach((l,i)=>{
        const valid=numbers.range(i,numbers.pathLength-1);
        l.starts=l.starts.filter(n=>valid.includes(n));
        // Only saves from before the island counter awarded a friend at nine.
        if(!Object.hasOwn(s,'clears')&&l.best===9)l.earlyFriend=true
      });
      const completed=s.levels.filter(l=>l.best===10).length;
      s.clears=Math.max(completed,Number.isSafeInteger(s.clears)?s.clears:0);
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
  const friends=friendNames.map((_,id)=>id).filter(collected);
  main.className='menu';
  main.innerHTML=art.scenery('menu')+`<header>${art.title()}</header>
    <section class="cards">${Object.entries(titles).map(([id,title])=>`
    <button id="${id}" class="tile" aria-label="${title}${level().won.includes(id)?' 완료':''}">
      ${art.preview(id,numbers.ranges[stage][0])}
      <strong>${title}</strong>
      <span class="start">${art.icon('play')}</span>
      ${level().won.includes(id)?art.icon('check','badge'):''}
    </button>`).join('')}</section>
    <footer>
      <div class="scene">${art.island(save.clears)}
        <div class="friends">${friends.map(id=>art.icon(id)).join('')}</div>
      </div>
      ${jar()}
      ${swap?`<button id="stage" aria-label="숫자 바꾸기 ${label}"><span>${label} ${art.icon('switch')}</span></button>`:`<b class="range"><span>${label}</span></b>`}
      <button id="album" aria-label="친구 앨범 ${friends.length}명">${art.icon('album')}<span>친구 앨범</span></button>
    </footer>`;
  bind('album',album);
  for(const mode of 'CDH'){
    bind(mode,()=>begin(mode,true));
    // The global gesture handler has opened Web Audio before this button runs.
    by(mode).addEventListener('pointerdown',()=>sound.preload(mode))
  }
  if(swap)bind('stage',()=>{save.stage=1-stage;store();menu();sound.fx('pop')})
}
function album(){
  clear();
  main.className='album';
  main.innerHTML=art.scenery('menu')+`<header>
      <button id="home" aria-label="앨범 닫기">${art.icon('home')}</button>
      <h1>${art.icon('album')}친구 앨범</h1>
    </header>
    <section class="pages">${friendNames.map((name,id)=>{
      const picture=art.icon(id);
      if(!collected(id))return `<div class="sticker locked" aria-label="아직 만나지 못한 친구">${picture}</div>`;
      return `<button id="friend${id}" class="sticker" aria-label="${name} 숫자 놀이">
        ${picture}<span>${name} ${art.icon('listen')}</span><b></b></button>`
    }).join('')}</section>`;
  bind('home',menu);
  let dancing,finish;
  friendNames.forEach((_,id)=>{
    if(!collected(id))return;
    const b=by('friend'+id);
    const range=numbers.range(Math.floor(id/3));
    let index=milestones[id%3]-1;
    bind(b.id,()=>{
      clearTimeout(finish);
      if(dancing===b){
        for(const a of b.querySelector('svg').getAnimations())a.currentTime=0
      }else dancing?.classList.remove('dancing');
      const n=range[index];
      index=(index+1)%range.length;
      b.querySelector('b').textContent=n;
      dancing=b;
      b.classList.add('dancing');
      sound.say('n'+n);
      finish=after(()=>b.classList.remove('dancing'),1350)
    })
  })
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
  sound.preload(...numbers.range(save.stage).map(n=>'n'+n),'count','gift',save.stage?'done':'next');
  const hint={C:'어떤 방울일까?',D:'작은 수부터 쭉!',H:'들은 열매를 받아 줘!'}[mode];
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
  if(mode==='H')orchard(intro);
  // Later paths wait for the first touch or an explicit replay.
  if(mode!=='D'||intro)speak(intro)
}
function speak(intro){
  const {target,mode,values,step}=round;
  if(mode==='D'){
    // On entry, read the instruction. The first pad speaks on contact.
    round.voice=sound.say(intro?'D':'n'+values[Math.max(0,step-1)])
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
    sound.say('n'+n,round.mistakes===2?'count':450,'n'+round.target);
    by('hint').innerHTML=groups(round.target)
  }else if(round.mode==='D'){
    const k=Math.max(0,round.step-1);
    round.voice=sound.say('n'+round.values[k]);
    by('hint').innerHTML=groups(round.values[k])
  }else sound.say('n'+round.target)
}
let praiseIndex=0;
const cheers={C:0,D:0,H:0};
function celebrate(mode){
  const field=by('field');
  const actor=field.querySelector('.host,.guide,.rider');
  actor.innerHTML=art.cheer(mode);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  field.classList.add(cheers[mode]++%2?'encore':'cheer');
  main.insertAdjacentHTML('beforeend',`<div class="sparkles" aria-hidden="true">${art.twinkle().repeat(6)}</div>`)
}
function win(b){
  if(round.won)return;
  round.won=true;drag=null;
  const {mode,target}=round, l=level();
  const finalVoice=mode==='D'?round.voice:sound.say('n'+target);
  const praise=sound.praise(finalVoice,'cheer'+(1+praiseIndex++%3));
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
  const played=round;
  let advanced=false;
  const advance=()=>{
    if(round!==played||advanced)return;
    advanced=true;
    if(milestones.includes(n))prize(mode,n,stage);
    else begin(mode)
  };
  // Keep the original result time. A stalled compliment gets at most one extra second.
  after(()=>finalVoice.then(()=>{
    if(round!==played)return;
    praise.then(advance);
    after(advance,950)
  }),1850);
  after(advance,mode==='D'?7500:5200)
}
function prize(mode,n,stage){
  clear();
  const end=n===10,id=stage*3+milestones.indexOf(n);
  const name=friendNames[id];
  main.className='prize';
  main.innerHTML=art.scenery('menu')+`<section class="gift">
    <h1>${end?(stage?'두 섬을 다 깼어!':'31~40 열렸어!'):name+'의 반짝 그림'}</h1>
    <div id="portrait" aria-label="${name}">${art.portrait(id)}${end?art.icon('star','finish-star'):''}</div>
    <b>${end?name+' · ':''}10개 중 ${n}개</b>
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
    // A replay or hint may already be reading the first pad.
    const name='n'+round.values[i];
    if(sound.current!==name)round.voice=sound.say(name);
    b.classList.add('linked');bounce(b);round.step++;
    line();
    if(round.step===round.values.length){win(b);lead.style.opacity=0;return}
    sound.fx('hop',i);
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
  // H from voice/fix10.tsv, n20..n40 from voice/fix10d.tsv.
  const introSeconds=2.246;
  const numberSeconds=[.583,.691,.680,.738,.735,.648,.636,.644,.594,.618,.617,
    .757,.772,.753,.832,.726,.731,.737,.675,.724,.501];
  const fallSeconds=5,catchStart=.92,catchEnd=1.055,reset=1.10,entry=-.05;
  // Leave a second after the word. Give three-syllable targets at least
  // 4.05 s of flight, and keep the media player's startup allowance offline.
  const spoken=numberSeconds[round.target-20];
  const goalTime=sound.usesBuffers()
    ? Math.max(round.target%10 ? 4.05 : 0, introSeconds+spoken+1.01)
    : Math.max(4.483, introSeconds+.07+Math.max(...numberSeconds)+1);
  // Keep the other apples in the same arrival range as the faster target.
  const heights=intro?numbers.mix([.05,.085]):numbers.mix([.19,.225,.26]);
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
