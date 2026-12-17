'use strict';
const main=document.querySelector('main');
const by=id=>document.getElementById(id);
const titles={C:'듣고 찾기',D:'하나 더·하나 빼기',H:'크기 비교',N:'당근 찾아가기',Q:'진주 만들기'};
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
let round=null,timers=[];
function after(fn,ms){
  const id=setTimeout(fn,ms);
  timers.push(id);
  return id
}
function clear(){
  sound.stop();
  timers.forEach(clearTimeout);timers=[];
  round=null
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
  bind('album',()=>album());
  parentEntry();
  for(const mode of Object.keys(titles)){
    bind(mode,()=>begin(mode,true));
    // The global gesture handler has opened Web Audio before this button runs.
    by(mode).addEventListener('pointerdown',()=>{if('CNQ'.includes(mode))sound.preload(mode)})
  }
  if(swap)bind('stage',()=>{save.stage=1-stage;store();menu();sound.fx('pop')})
}
function begin(mode,intro=false){
  clear();
  const l=level();
  if(l.count===10){l.count=0;store()}
  const q=numbers.play(Object.assign(l,{stage:save.stage}),mode);
  const order=numbers.mix([...q.values.keys()]);
  const solved=save.levels.some(level=>level.won.includes(mode));
  round={mode,...q,order,step:0,won:false,mistakes:0,solved};
  // Request this round first, then warm the rest of the island in the background.
  sound.preload(...[q.target,...q.values].map(n=>'n'+n));
  sound.preload(...numbers.range(save.stage).map(n=>'n'+n),'count','gift',save.stage?'done':'next');
  const hint={C:'어떤 방울일까?',D:q.delta>0?'한 마리가 더 타면?':'한 마리가 내리면?',
    H:q.small?'더 작은 수!':'더 큰 수!',N:'당근까지 한 칸씩 가 보자!',Q:'진주 만들기'}[mode];
  main.className='playing '+mode;
  main.innerHTML=art.scenery(mode)+`
    <header><button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
    <div id="progress">${progress()}</div>
    <button id="again" aria-label="다시 듣기">${art.icon('listen')}</button></header>
    <section id="prompt"><h1>${hint}</h1></section>
    <section id="field" aria-label="${titles[mode]}"></section><div id="hint"></div>`;
  bind('home',menu);
  by('again').onclick=()=>{
    if(round.won)return;
    bounce(by('again'));
    if(round.busy)return;
    if(round.repeat){clearTimeout(round.promptTimer);return round.repeat()}
    if(sound.current==='n'+round.target)return;
    if(mode==='Q'&&!round.step&&sound.current==='n'+round.values[0])return;
    clearTimeout(round.promptTimer);
    round.cancelTotal?.();
    speak(false)
  };
  if(mode==='C')bubbles();
  if(mode==='H')return compareBaskets();
  if(mode==='D')return frogBoat();
  if(q.flash)return memoryShell();
  if(mode==='N')numberRoad();
  if(mode==='Q')pearlShell();
  if(mode==='C'&&!intro)round.promptTimer=after(()=>speak(false),sound.speechGap);
  else speak(intro&&(mode==='N'||!solved))
}
function speak(intro){
  const {target,mode}=round;
  if(mode==='N'){
    round.readGoal(intro&&!save.carrotIntro)
  }else if(mode==='Q'){
    explainPearls(intro)
  }else{
    const hint=by('hint');
    if(hint.querySelector('.dim')){
      round.voice=sound.sequence(['n'+target],()=>{hint.innerHTML=groups(target)})
    }else round.voice=sound.say(...(intro?[mode]:[]),'n'+target)
  }
}
function flash(el,duration=850){
  const glow='brightness(1.2) drop-shadow(0 0 9px #fff36a) drop-shadow(0 0 4px white)';
  const frames=[{filter:'none'},{filter:glow,offset:.32},{filter:'none'}];
  if(el.classList.contains('piece'))frames[1].boxShadow='inset 0 0 0 7px #fff791,0 0 14px #fff';
  el.animate(frames,{duration,easing:'ease-out'})
}
function shake(b){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  b.animate([0,-5,5,-3,3,0].map(x=>({translate:x+'px 0'})),{duration:360})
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
  const game=round,hint=by('hint');
  miss(n);
  shake(b);
  if(game.mistakes===1){
    const other=game.values.findIndex(x=>x!==n&&x!==game.target);
    by('p'+other).hidden=true
  }
  clearTimeout(game.promptTimer);
  const target=game.target,base=target-target%10;
  const counting=game.mistakes===2;
  if(!counting)hint.replaceChildren();
  const names=counting?['count',...Array.from({length:target-base+1},(_,i)=>'n'+(base+i))]:['n'+target];
  const voice=game.voice=sound.sequence(['n'+n,...names],(name,index)=>{
    if(!index)return;
    if(!hint.firstChild)hint.innerHTML=groups(target);
    if(!counting)return;
    if(name==='count'){
      const tens=[...hint.querySelectorAll('.ten')];
      hint.insertAdjacentHTML('beforeend','<b id="countNow"></b>');
      for(const ten of tens.slice(0,base/10))ten.classList.add('dim');
      if(target>base)for(const pearl of tens.at(-1).children)pearl.classList.add('dim');
      return
    }
    const next=Number(name.slice(1))-base;
    if(!next){
      hint.querySelectorAll('.ten.dim').forEach((ten,i)=>{
        function reveal(){
          if(game.voice!==voice||!ten.isConnected)return;
          by('countNow').textContent=(i+1)*10;
          ten.classList.remove('dim');flash(ten,360)
        }
        if(i)after(reveal,i*240);else reveal()
      })
    }else{
      by('countNow').textContent=base+next;
      const pearl=hint.querySelector('.ten:last-child').children[next-1];
      pearl.classList.remove('dim');bounce(pearl)
    }
  },{pause:(_,index)=>counting&&index>=2?500:undefined});
  if(counting)voice.then(()=>{
    if(game===round&&game.voice===voice)by('countNow')?.remove()
  })
}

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
    const room=mode==='Q'?field.querySelector('.singles,.answers').offsetTop:h;
    if(mode==='Q'){
      actor.style.top=room/2+'px';
      actor.style.maxWidth=.85*room+'px';
      if(reduced)return
    }
    const side=parseFloat(getComputedStyle(actor).width);
    let peak=Math.min(.74*w,.68*h)/side;
    if(mode==='N')peak=1.08;
    if(mode==='Q')peak=Math.min(.74*w,.85*room)/side;
    if(mode==='D'){
      const at=getComputedStyle(actor);
      actor.style.setProperty('--in',w/2-parseFloat(at.left)+'px');
      actor.style.setProperty('--lift',h/2-parseFloat(at.top)+'px');
      peak=Math.min(.8*w,.8*h)/side
    }
    if(mode==='H'){
      const cart=by('cart'),unit=side/120;
      actor.style.setProperty('--in',(w/2-cart.offsetLeft)/unit+'px');
      actor.style.setProperty('--lift',(.57*h-by('rail').offsetTop-cart.offsetTop)/unit-46+'px');
      peak=Math.min(.74*w/70,.48*h/85)/unit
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
  round.won=true;
  const {mode,target,small,delta,locate,flash}=round,l=level();
  clearTimeout(round.promptTimer);
  const finalVoice=mode==='N'||(mode==='Q'&&!flash)||sound.current==='n'+target
    ?round.voice:sound.say('n'+target);
  const cheer={C:'foundC',H:small?'foundSmall':'foundBig',D:delta>0?'foundPlus':'foundMinus',
    N:locate?'foundPlace':'foundN',Q:flash?'foundFlash':'foundQ'}[mode];
  const played=round;
  const ready=finalVoice;
  l.plays??={};
  l.plays[mode]=(l.plays[mode]||0)+1;
  const date=today();
  save.day={date,count:(save.day?.date===date?save.day.count:0)+1};
  const pause=save.day.count%10===0;
  const nextBubbles=mode==='C'&&!milestones.includes(l.count+1);
  const praise=sound.praise(finalVoice,cheer,()=>sound.fx('win'),!nextBubbles);
  l.count++;l.best=Math.max(l.count,l.best);l.last=target;
  if(!l.won.includes(mode))l.won.push(mode);
  const n=l.count,stage=save.stage;
  by('progress').innerHTML=jar(true);
  if(n===10)save.clears++;
  if(n===10&&stage===0)save.stage=1;
  store();
  burst(b);
  by('hint').innerHTML='';
  function showResult(){
    if(round!==played)return;
    main.classList.add('happy');
    celebrate(mode);
    const result=`<div class="result"><b>${target}</b>${groups(target)}</div>`;
    by('prompt').innerHTML=result
  }
  if(mode==='D'||mode==='Q'||mode==='H')ready.then(showResult);
  else showResult();
  let advanced=false;
  const advance=()=>{
    if(round!==played||advanced)return;
    advanced=true;
    if(milestones.includes(n))prize(mode,n,stage,pause);
    else if(pause)rest();
    else begin(mode)
  };
  praise.then(advance);
  after(advance,7500)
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
        b.classList.add('popped');win(b)
      }else help(b,n)
    }
    b.onpointerdown=e=>{if(e.isPrimary)pop()};
    b.onclick=e=>{if(!e.detail)pop()}
  })
}

new ResizeObserver(()=>round?.layout?.()).observe(main);
art.install();menu();
