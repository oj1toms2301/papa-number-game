'use strict';

function numberRoad(){
  const game=round,{start,target,values}=game;
  const field=by('field'),first=values.indexOf(start),goal=values.indexOf(target);
  by('prompt').innerHTML=`<button class="carrot-sign" aria-label="당근 ${target}">
    ${art.icon('carrot')}<b>${target}</b></button>`;
  if(game.locate)return hiddenCarrot(game,field);
  field.innerHTML=`<div class="road">${values.map((n,i)=>
    `<button id="cell${n}" class="road-step${i===goal?' goal-step':''}" aria-label="${n}${i===goal?' 당근':''}">
      <span>${n}</span>${i===goal?art.icon('carrot','carrot'):''}
    </button>`).join('')}</div>${art.icon('bunny','host')}`;
  const road=field.querySelector('.road'),cells=[...road.children];
  road.insertAdjacentHTML('beforeend',art.icon('bunny','token')+
    `<svg class="tap-cue" viewBox="0 0 56 62" aria-hidden="true">
       <circle cx="20" cy="14" r="12" stroke="white" stroke-width="4" fill="#ffa327"/>
       <path d="M14 53 3 39Q0 32 7 33l8 5V14a5 5 0 0 1 10 0v14q4-7 10-1 6-5 10 2 8-2 8 6l-2 12-6 10H19Z"
         fill="#fff7e4" stroke="#854b42" stroke-width="3" stroke-linejoin="round"/>
     </svg>`);
  const token=road.querySelector('.token'),hand=road.querySelector('.tap-cue');
  let here=first,pending=0,reading=false,replay=false;
  const sign=by('prompt').firstElementChild;
  sign.onclick=()=>by('again').click();
  let idle;
  function remind(){
    if(round!==game||here===goal)return;
    hand.classList.add('large');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      hand.animate([{scale:1},{scale:1.45},{scale:1.26}],{duration:520})
  }
  function resetHint(){
    clearTimeout(idle);
    hand.classList.remove('large');
    if(here<goal)idle=after(remind,5000)
  }
  // Keep the entire line when it fits. On shorter screens, frame the route
  // in whole cells and slide only when the next step needs room.
  game.layout=()=>{
    const wide=road.clientWidth>road.clientHeight;
    const length=wide?road.clientWidth:road.clientHeight;
    const count=Math.min(cells.length,Math.max(2,Math.floor(length/76)));
    const offset=Math.min(cells.length-count,Math.max(0,Math.min(here,goal-count+1)));
    road.style.setProperty('--slots',count);
    cells.forEach((b,i)=>b.hidden=i<offset||i>=offset+count);
    for(const [el,i] of [[token,here],[hand,here+1]]){
      if(i>goal){el.style.display='none';continue}
      const b=cells[i];
      const last=el===hand&&i===goal;
      el.style.left=b.offsetLeft+b.offsetWidth*(wide?.5:last?.36:.24)+'px';
      el.style.top=b.offsetTop+b.offsetHeight*(wide?(last?.36:.25):.5)+'px'
    }
  };
  function draw(){
    cells.forEach((b,i)=>{
      b.classList.toggle('outside',i<first||i>goal);
      b.classList.toggle('past',i>=first&&i<here);
      b.classList.toggle('here',i===here);
      b.classList.toggle('ahead',i===here+1&&i<=goal);
      b.setAttribute('aria-current',i===here?'step':'false')
    });
    game.layout()
  }
  function light(cell){
    flash(cell);
    const face=cell.firstElementChild;
    const glow={boxShadow:'inset 0 0 0 7px #ff7b24,inset 0 0 0 11px #fff,0 0 14px #ffe044',background:'#ffef56'};
    face.animate([{},glow,{},glow,{}],{duration:1040,easing:'ease-in-out'})
  }
  game.readGoal=intro=>{
    if(here===goal)return;
    resetHint();
    if(reading){replay=true;return}
    const name='n'+target;
    game.voice=sound.sequence(intro?[name,'N']:[name],clip=>{
      if(clip===name){light(cells[goal]);bounce(by('prompt').firstElementChild)}
    });
    // A win from the old game does not mean the new instruction was heard.
    if(intro)game.voice.then(last=>{
      if(last==='N'&&round===game){save.carrotIntro=true;store()}
    })
  };
  // Keep the rabbit on the number being spoken, even on rapid taps.
  async function hop(){
    reading=true;
    while(pending){
      pending--;here++;game.step++;game.mistakes=0;resetHint();
      const left=token.offsetLeft,top=token.offsetTop;
      draw();
      const x=left-token.offsetLeft,y=top-token.offsetTop;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        token.animate([{transform:`translate(${x}px,${y}px)`},
          {transform:`translate(${x/2-12}px,${y/2-15}px) scale(1.15)`},
          {transform:'none'}],{duration:310,easing:'ease-out'})
      }
      game.voice=sound.say('n'+values[here]);
      await game.voice;
      if(game!==round)return;
      if(here===goal)return win(cells[here]);
      // Keep taps queued during the remaining silence, even if none arrived yet.
      const pause=sound.gap('n'+values[here],'n'+values[here+1],300);
      await new Promise(resolve=>after(resolve,pause));
      if(game!==round)return;
      if(document.hidden){pending=0;replay=false}
    }
    reading=false;
    if(replay){replay=false;game.readGoal(false)}
  }
  cells.forEach((b,i)=>{
    b.onclick=()=>{
      if(game!==round||here===goal)return;
      if(i!==here&&i!==here+1){
        sound.fx('soft');shake(b);light(cells[here+1]);
        miss(values[i],values[here+1]);
        if(game.mistakes>=2)remind();
        else {resetHint();bounce(hand)}
        return
      }
      if(here+pending<goal)pending++;
      if(!reading)hop()
    }
  });
  draw()
}

function hiddenCarrot(game,field){
  const {target,values}=game,goal=values.indexOf(target);
  const sign=by('prompt').firstElementChild;
  sign.onclick=()=>by('again').click();
  game.readGoal=()=>{game.voice=sound.say('n'+target,'where')};
  field.innerHTML=`<div class="road hidden-road">${values.map(n=>
    `<button id="cell${n}" class="road-step"><span></span></button>`).join('')}</div>${art.icon('bunny','host')}`;
  const road=field.firstElementChild,cells=[...road.children],opened=new Set();
  let glimmer;
  game.layout=()=>{
    const count=Math.min(cells.length,Math.floor(Math.max(road.clientWidth,road.clientHeight)/76));
    const offset=Math.max(0,Math.min(cells.length-count,goal-Math.floor(count/2)));
    road.style.setProperty('--slots',count);
    cells.forEach((b,i)=>{
      b.hidden=i<offset||i>=offset+count;
      const closed=i>offset&&i<offset+count-1&&!opened.has(i);
      b.firstElementChild.textContent=closed?'?':values[i];
      b.classList.toggle('covered',closed)
    })
  };
  cells.forEach((b,i)=>b.onclick=()=>{
    if(game.won)return;
    glimmer?.cancel();
    opened.add(i);
    if(i===goal){
      b.classList.add('goal-step');
      b.insertAdjacentHTML('beforeend',art.icon('carrot','carrot'));
      game.voice=sound.say('n'+target);
      win(b)
    }else{
      miss(values[i]);shake(b);retryCue(game.readGoal);
      // Highlight only one neighbour. Keep its number hidden until tapped.
      const anchor=cells[opened.has(goal+1)&&!opened.has(goal-1)?goal+1:goal-1];
      glimmer=anchor.firstElementChild.animate([{},
        {boxShadow:'inset 0 0 0 5px #ffc348',filter:'brightness(1.16)'},{}],
        {duration:850,easing:'ease-in-out'})
    }
    game.layout()
  });
  game.layout()
}

function pearlCue(name){
  const shell=name==='n'+round.target;
  if(shell&&round.step===round.target%10)return;
  if(!shell&&name!=='n'+round.values[0])return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const el of main.querySelectorAll(shell?'.goal-shell':'.bundle')){
    el.animate([{scale:1},{scale:reduced?1:shell?1.08:1.04,offset:.4},{scale:1}],
      {duration:shell?720:590,easing:'ease-in-out'});
    el.classList.add('gold')
  }
}
function clearPearlCue(){
  main.querySelectorAll('.gold').forEach(el=>el.classList.remove('gold'))
}
function explainPearls(intro){
  const names=['n'+round.target];
  if(intro&&round.target%10)names.push('Q');
  if(!round.step&&round.target%10)names.push('n'+round.values[0]);
  round.lidIdle();
  clearPearlCue();
  round.voice=sound.sequence(names,pearlCue,{finished:clearPearlCue})
}
function pearlShell(){
  const {target}=round,base=target-target%10;
  by('prompt').innerHTML=`<button id="lid" class="goal-shell" aria-label="진주 ${target}개 조개 닫기">
    ${art.hingedShell()}<b>${target}</b>${art.icon('whale','sea-friend')}</button>`;
  const field=by('field');
  field.innerHTML=`
    <div class="bundles">${Array.from({length:base/10},()=>
      `<div class="bundle" aria-label="진주 10개">${'<i></i>'.repeat(10)}</div>`).join('')}</div>
    <b id="total" aria-live="polite">${base}</b>
    <div class="singles">${Array.from({length:10},(_,i)=>
      `<button id="pearl${i}" class="single" aria-pressed="false" aria-label="진주 ${i+1}"><i></i></button>`).join('')}</div>
    ${art.icon('whale','host')}`;
  let lastCell,lastTap=-Infinity,pendingTotal;
  function flush(){
    if(!pendingTotal)return;
    clearTimeout(round.promptTimer);
    pendingTotal();
    pendingTotal=null
  }
  round.cancelTotal=()=>{clearTimeout(round.promptTimer);pendingTotal=null};
  const lid=by('lid'),sockets=[...field.querySelectorAll('.single')];
  let idle;
  function suggestLid(){
    if(round.won||base+round.step!==target||lid.classList.contains('ready'))return;
    clearTimeout(idle);
    lid.classList.add('ready');
    round.voice=sound.say('closeShell')
  }
  round.lidIdle=()=>{
    clearTimeout(idle);
    lid.classList.remove('ready');
    if(base+round.step===target)idle=after(suggestLid,3200)
  };
  function guide(){
    const left=target-base-round.step;
    sockets.forEach(b=>b.classList.remove('needed'));
    if(round.easy&&left){
      sockets.filter(b=>b.ariaPressed==='false').slice(0,left).forEach(b=>b.classList.add('needed'))
    }
  }
  guide();
  lid.onclick=()=>{
    if(round.won)return;
    clearTimeout(idle);
    lid.classList.remove('ready');
    round.cancelTotal();
    if(base+round.step!==target){
      miss(base+round.step);shake(lid);guide();retryCue(()=>explainPearls(false));
      return
    }
    lid.classList.add('shut');
    if(sound.current!=='n'+target||round.voice!==round.totalVoice)round.voice=sound.say('n'+target);
    win(lid)
  };
  sockets.forEach(b=>{
    let spill;
    // Another socket confirms the previous count. Only a second touch on
    // this socket may cancel it before release. Restore it on cancellation.
    b.onpointerdown=e=>{
      if(!e.isPrimary||round.won||!pendingTotal)return;
      if(lastCell===b)clearTimeout(round.promptTimer);
      else flush()
    };
    b.onpointercancel=flush;
    b.onclick=()=>{
      const on=b.getAttribute('aria-pressed')==='true';
      if(round.won)return;
      if(!on&&round.step===target-base){
        if(target===base)suggestLid();
        else if(!lid.classList.contains('ready'))round.lidIdle();
        // Keep the winning arrangement and score while the excess pearl pops out.
        clearTimeout(spill);
        if(b.classList.contains('spill')){
          b.classList.remove('spill');
          void b.offsetWidth
        }
        b.style.setProperty('--row-offset',b.offsetTop-b.parentElement.firstElementChild.offsetTop+'px');
        b.classList.add('spill');
        spill=after(()=>b.classList.remove('spill'),480);
        return
      }
      b.setAttribute('aria-pressed',String(!on));
      round.step+=on?-1:1;
      const current=base+round.step;
      by('total').textContent=current;
      round.lidIdle();
      guide();
      // Cancel even the unspoken part of the introduction on the first tap.
      round.cancelTotal();
      const now=performance.now(),toggle=lastCell===b&&now-lastTap<1000;
      // Keep the longer fade for an explanation or undo. The short fade
      // between distinct sockets fits inside the next tap's response time.
      const moving=lastCell&&lastCell!==b&&round.voice===round.totalVoice;
      sound.stop(!moving);
      clearPearlCue();
      const readTotal=()=>{
        if(!document.hidden)round.totalVoice=round.voice=sound.sequence(['n'+current],pearlCue,{finished:clearPearlCue})
      };
      lastCell=b;lastTap=now;
      if(current===target){
        readTotal();
      }else{
        pendingTotal=readTotal;
        round.promptTimer=after(flush,toggle?240:120)
      }
    }
  })
}
