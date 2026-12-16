'use strict';
const main=document.querySelector('main');
const by=id=>document.getElementById(id);
const titles={C:'듣고 찾기',D:'순서 잇기',H:'빨리 잡기',N:'당근 찾아가기',Q:'진주 만들기'};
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
  const solved=save.levels.some(level=>level.won.includes(mode));
  round={mode,...q,order,step:0,won:false,mistakes:0,solved};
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
  const hint={C:'어떤 방울일까?',D:'작은 수부터 쭉!',H:'들은 열매를 받아 줘!',N:'당근까지 한 칸씩 가 보자!',Q:'진주 만들기'}[mode];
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
    const replay=mode==='D'?round.values[round.step-1]:round.target;
    if(sound.current==='n'+replay||round.correcting){
      if(mode==='H'&&!round.hold&&round.voice)holdFruit(round.voice);
      return
    }
    if(mode==='Q'&&!round.step&&sound.current==='n'+round.values[0])return;
    clearTimeout(round.promptTimer);
    round.cancelTotal?.();
    speak(false)
  };
  if(mode==='C')bubbles();
  if(mode==='D')path();
  if(mode==='N')numberRoad();
  if(mode==='Q')pearlShell();
  if(mode==='C'&&!intro)round.promptTimer=after(()=>speak(false),sound.speechGap);
  else if(mode==='D'&&!intro){
    sound.fx('pop');startPad()
  }else speak(intro&&(mode==='N'||!solved));
  if(mode==='H')orchard()
}
function holdFruit(voice){
  const game=round;
  game.hold=voice;
  // Leave one fully stationary frame after playback, including at 30 fps.
  voice.then(()=>{
    if(round===game&&game.hold===voice)after(()=>{
      if(game.hold===voice)game.hold=null
    },40)
  })
}
function speak(intro){
  const {target,mode,values,step}=round;
  if(mode==='N'){
    round.readGoal(intro&&!save.carrotIntro)
  }else if(mode==='Q'){
    explainPearls(intro)
  }else if(mode==='D'){
    if(step)readPad(step-1);
    else if(round.solved){
      startPad();
      if(sound.current!=='n'+values[0])round.voice=sound.say('n'+values[0])
    }
    else{
      const game=round;
      by('p0').classList.remove('start-pad');
      game.voice=sound.say('D').then(heard=>{
        if(heard&&game===round&&!game.step)startPad();
        return heard
      })
    }
  }else if(mode==='H'){
    const game=round,number='n'+target;
    game.voice=intro?sound.say(number,'H',number):sound.say(number);
    holdFruit(game.voice)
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
function startPad(){
  by('p0').classList.add('start-pad')
}
function readPad(i,wrong=false){
  const game=round,pad=by('p'+i),name='n'+game.values[i];
  const cue=wrong?'mistake':'speaking';
  if(sound.current===name&&pad.classList.contains(cue))return game.voice;
  main.querySelector('.start-pad')?.classList.remove('start-pad');
  main.querySelector('.speaking,.mistake')?.classList.remove('speaking','mistake');
  const voice=game.voice=sound.sequence([name],()=>pad.classList.add(cue));
  voice.then(()=>{
    if(game.voice===voice)pad.classList.remove(cue)
  });
  return voice
}
function help(b,n){
  const game=round,hint=by('hint');
  game.mistakes++;
  shake(b);
  if(game.mode==='D'){
    const voice=readPad(game.values.indexOf(n),true);
    voice.then(heard=>{
      if(heard&&game===round&&game.voice===voice&&!game.won&&!game.step)startPad()
    });
    return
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
  clearTimeout(round.promptTimer);
  const finalVoice=(mode==='N'||mode==='D'||mode==='Q'||(mode==='C'&&sound.current==='n'+target)
    ?round.voice:sound.say('n'+target));
  const cheer='cheer'+(1+praiseIndex++%3);
  const played=round;
  // Keep the finished route in view while the last number is spoken.
  let ready=finalVoice;
  if(mode==='D'){
    const pads=played.values.map((_,i)=>by('p'+i));
    ready=finalVoice.then(last=>{
      if(round!==played||!last)return;
      return new Promise(resolve=>{
        pads.forEach((pad,i)=>after(()=>flash(pad,190),i*190));
        after(()=>resolve(last),pads.length*190)
      })
    })
  }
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
    if(mode==='H'){
      const prompt=by('prompt');
      const previous=[...prompt.children];
      prompt.insertAdjacentHTML('beforeend',result);
      after(()=>previous.forEach(el=>el.remove()),200)
    }else by('prompt').innerHTML=result
  }
  if(mode==='D'||mode==='Q')ready.then(showResult);
  else showResult();
  let advanced=false;
  const advance=()=>{
    if(round!==played||advanced)return;
    advanced=true;
    if(milestones.includes(n))prize(mode,n,stage);
    else begin(mode)
  };
  // The next bubbles already have a pause before the spoken prompt.
  // On D the sweep now follows the voice, so an advance timed from
  // the last touch could interrupt praise. Wait for its own completion.
  if(nextBubbles||mode==='D'){
    praise.then(advance);
    after(advance,mode==='D'?7500:5200);
    return
  }
  after(()=>ready.then(()=>{
    if(round!==played)return;
    praise.then(advance);
    after(advance,950+sound.gap(cheer))
  }),1850);
  after(advance,5200)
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

// A stroke or a tap on the next pad commits one segment.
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
    readPad(i);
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
    by('hint').innerHTML=groups(round.values[i])
  }
  function point(e){
    const r=field.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  function miss(i){
    help(by('p'+i),round.values[i]);
    waitForHint()
  }
  function grab(e,i){
    if(!e.isPrimary||round.won)return;
    if(i!==round.step&&i!==round.step-1){miss(i);return}
    field.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,...point(e)};
    if(i===round.step)step(i);
    else {waitForHint();if(!sound.current)sound.fx('hop',i);line()}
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
    else if(hit>round.step&&drag.last!==hit)miss(hit);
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
function orchard(){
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
    t:heights[i],hitAt:null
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
      const t=f.hitAt??f.t;
      const y=t*base;
      const room=fieldHeight-y;
      f.el.style.transform=`translate(${(f.lane+.5)*width/3-side/2}px,${y-side/2}px)`;
      f.el.style.opacity=f.hitAt!==null?1:Math.max(0,Math.min(1,(t-entry)*9,(reset-t)*10));
      // Fit a late catch above the bottom edge without moving its center.
      f.el.firstElementChild.style.scale=Math.max(0,Math.min(1,2*room/side))
    }
  }
  round.layout=layout;layout();
  function slide(value){
    const next=Math.min(5/6,Math.max(1/6,value));
    if(Math.abs(next-(start+.5)/3)>.04)played=true;
    if(!round.hold&&!sound.current&&Math.round(next*3-.5)!==Math.round(basket*3-.5))sound.fx('glide');
    basket=next;cart.style.left=(100*basket)+'%';
    rail.setAttribute('aria-valuenow',String(Math.round(basket*3+.5)))
  }
  field.onpointerdown=e=>{
    if(!e.isPrimary||round.won)return;
    field.setPointerCapture(e.pointerId);
    const x=e.clientX-field.getBoundingClientRect().left;
    drag={id:e.pointerId,x,origin:basket};
    bounce(cart);
  };
  field.onpointermove=e=>{
    if(e.pointerId!==drag?.id||round.won)return;
    const dx=e.clientX-field.getBoundingClientRect().left-drag.x;
    if(Math.abs(dx)>8)drag.moved=true;
    if(drag.moved)slide(drag.origin+dx/width)
  };
  field.onpointerup=e=>{
    if(e.pointerId===drag?.id&&!drag.moved&&!round.won)slide((Math.floor(3*drag.x/width)+.5)/3)
  };
  field.onlostpointercapture=()=>drag=null;
  rail.onkeydown=e=>{
    if(!round.won&&['ArrowLeft','ArrowRight'].includes(e.key))slide(basket+(e.key==='ArrowLeft'?-1:1)/3)
  };
  let previous=performance.now();
  frame=requestAnimationFrame(tick);
  function tick(t){
    const delta=Math.min(.08,Math.max(0,(t-previous)/1000));previous=t;
    if(round.hold){frame=requestAnimationFrame(tick);return}
    for(const f of fruits)f.t+=delta/fallSeconds;
    for(const f of fruits){
      if(f.hitAt===null&&f.t>=catchStart&&f.t<=catchEnd&&played&&Math.abs(basket-(f.lane+.5)/3)<.162){
        f.hitAt=f.t;
        if(f.n===round.target){
          draw();f.el.classList.add('caught');bounce(cart);win(cart);return
        }
        const game=round;
        game.mistakes++;game.correcting=true;bounce(cart);
        draw();
        // Show a fresh, fully visible set for the target. No automatic
        // wraparound announcement can race this two-number correction.
        holdFruit(sound.sequence(['n'+f.n,'n'+round.target],name=>{
          if(name!=='n'+round.target)return;
          fruits.forEach((fruit,i)=>{
            fruit.t=heights[i];fruit.hitAt=null;fruit.el.classList.remove('away')
          });
          draw()
        },{finished:(_,index)=>{
          if(!index)f.el.classList.add('away')
        }}));
        game.hold.then(()=>game.correcting=false);
        break
      }
      if(f.t>reset){
        f.t-=reset-entry;f.hitAt=null;f.el.classList.remove('away');
        if(f.n===round.target)speak(false)
      }
    }
    draw();
    frame=requestAnimationFrame(tick)
  }
}
new ResizeObserver(()=>{if(round?.layout){drag=null;round.layout()}}).observe(main);
art.install();menu();
