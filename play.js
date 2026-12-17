'use strict';
function today(){
  const d=new Date();
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function miss(answer,expected=round.target){
  round.mistakes++;
  round.easy=true;
  (save.misses??=[]).push({date:today(),mode:round.mode,target:expected,answer});
  store()
}
function retryCue(fn){
  clearTimeout(round.promptTimer);
  sound.fx('soft');
  round.promptTimer=after(fn,380)
}
function parentEntry(){
  const jar=main.querySelector('.collection');
  jar.id='jar';
  let timer;
  jar.onpointerdown=e=>{
    if(!e.isPrimary)return;
    jar.setPointerCapture(e.pointerId);
    timer=after(historyPage,2000)
  };
  jar.onpointerup=jar.onpointercancel=jar.onlostpointercapture=()=>clearTimeout(timer);
  jar.oncontextmenu=e=>e.preventDefault()
}
function historyPage(){
  clear();
  main.className='parent';
  main.innerHTML=`<header><button id="home" aria-label="첫 화면">${art.icon('home')}</button>
    <h1>부모 기록</h1></header><section id="history"><p>날짜 · 정답 → 고른 수</p></section>`;
  bind('home',menu);
  for(const [mode,title] of Object.entries(titles)){
    const label=document.createElement('h2'),list=document.createElement('p');
    label.textContent=title;
    list.textContent=(save.misses||[]).filter(r=>r.mode===mode).reverse()
      .map(r=>r.date+'　'+r.target+' → '+r.answer).join('\n')||'기록 없음';
    by('history').append(label,list)
  }
}
function rest(){
  clear();
  main.className='break happy';
  main.innerHTML=art.scenery('menu')+`<h1>오늘은 여기까지!</h1>
    <svg viewBox="0 0 120 120" class="bye">${art.cheer('C')}</svg>
    <button id="more">${art.icon('play')}더 놀기</button>`;
  bind('more',menu);
  sound.say('rest')
}

// Tapping a choice and dragging the character to it commit the same answer.
function chooseWith(actor,choose,horizontal=false){
  const game=round,field=by('field');
  let start;
  const ready=()=>game===round&&!game.won&&!game.busy;
  game.values.forEach((_,i)=>{
    by('p'+i).onclick=()=>{if(ready())choose(i)}
  });
  actor.onpointerdown=e=>{
    if(!e.isPrimary||!ready())return;
    start=e;
    actor.setPointerCapture(e.pointerId)
  };
  actor.onpointermove=e=>{
    if(!start||!ready())return;
    actor.style.setProperty('--dx',e.clientX-start.clientX+'px');
    actor.style.setProperty('--dy',(horizontal?0:e.clientY-start.clientY)+'px')
  };
  function reset(){
    actor.style.removeProperty('--dx');actor.style.removeProperty('--dy');
    start=null
  }
  actor.onpointercancel=actor.onlostpointercapture=reset;
  actor.onpointerup=e=>{
    if(!start)return;
    const moved=Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>12;
    reset();
    if(!moved||!ready())return;
    const r=field.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
    const i=horizontal?Number(e.clientX>=r.left+r.width/2):game.values.findIndex((_,j)=>{
      const b=by('p'+j).getBoundingClientRect();
      return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom
    });
    if(i>=0)choose(i)
  }
}
function compareBaskets(){
  const game=round,{values,target,small}=game;
  const field=by('field'),[lo,hi]=numbers.ranges[save.stage];
  by('prompt').insertAdjacentHTML('afterbegin',`<span class="size-cue ${small?'size-down':'size-up'}" aria-hidden="true">
    ${art.icon('star')}
    <svg viewBox="0 0 40 52"><path d="M20 46V6M5 21 20 6 35 21" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </span>`);
  field.innerHTML=`<div class="baskets"><button id="p0"></button><button id="p1"></button></div>
    <div class="number-line" hidden></div>
    <div id="rail"><div id="cart"><span class="slide-left"></span>${art.rider()}<span class="slide-right"></span></div></div>`;
  const line=field.querySelector('.number-line');
  function draw(){
    line.hidden=true;
    values.forEach((n,i)=>{
      const b=by('p'+i);
      b.ariaLabel=n;
      b.innerHTML=`<span class="basket">${art.icon('basket')}<b>${n}</b></span>${groups(n)}`
    })
  }
  function compare(i){
    line.hidden=false;
    line.innerHTML=numbers.range(save.stage).map(n=>{
      const mark=values.includes(n);
      return `<i>${mark?`<b class="scale-mark${n===target?' chosen':''}">${n}</b>`:''}
        ${n===lo||n===hi?`<small>${n}</small>`:''}</i>`
    }).join('');
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
      for(const b of line.querySelectorAll('b')){
        const rise=-b.offsetTop-b.offsetHeight;
        b.animate([{transform:'translateY('+rise+'px)',opacity:0},
          {transform:'translateY(-3px)',opacity:1,offset:.8},{transform:'none'}],
          {duration:360,easing:'ease-out'})
      }
    }
    if(values[i]===target)return win(by('p'+i));
    miss(values[i]);game.busy=true;
    shake(by('p'+i));sound.fx('soft');
    after(()=>{
      values[i]=numbers.easier(game,save.stage);
      field.classList.add('easy');
      draw();game.busy=false;game.repeat()
    },1550)
  }
  game.repeat=()=>{game.voice=sound.say(small?'smaller':'bigger')};
  draw();chooseWith(by('cart'),compare,true);game.repeat()
}
function answers(icon){
  return '<div class="answers">'+round.values.map((n,i)=>
    `<button id="p${i}" aria-label="${n}">${art.icon(icon)}<b>${n}</b></button>`).join('')+'</div>'
}
function frogBoat(){
  const game=round,{start,delta,values,target}=game;
  const field=by('field'),plus=delta>0;
  field.innerHTML=`<div class="dock">${art.icon('pad')}</div>
    <div class="boat">${art.icon('pad')}<b>${start}</b></div>
    <div class="jump-path${plus?'':' leaving'}" hidden>
      <svg viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 75Q35 -6 105 33" fill="none" stroke="currentColor" stroke-width="4"
          stroke-linecap="round" stroke-dasharray="2 9" vector-effect="non-scaling-stroke"/>
        <path d="${plus?'M93 15 114 39 84 39Z':'M2 51 0 80 21 63Z'}" fill="currentColor"/>
      </svg>
    </div>
    ${art.icon('frog','guide')}${answers('pad')}`;
  const frog=field.querySelector('.guide'),options=field.querySelector('.answers');
  const trail=field.querySelector('.jump-path');
  frog.id='frog';
  game.repeat=async()=>{
    game.busy=true;options.inert=true;options.classList.add('waiting');
    trail.hidden=true;
    frog.classList.toggle('aboard',!plus);
    const duration=game.easy?1900:980;
    let landing;
    game.voice=sound.sequence(['n'+start,plus?'board':'leave'],(_,index)=>{
      if(!index)return;
      const from=frog.getBoundingClientRect();
      frog.classList.toggle('aboard',plus);
      const to=frog.getBoundingClientRect(),dx=from.x-to.x,dy=from.y-to.y;
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
        const pose=(x,y)=>({transform:`translate(${x}px,${y}px)`});
        landing=frog.animate([pose(dx,dy),pose(dx/2,dy/2-field.clientHeight*.14),pose(0,0)],
          {duration,easing:'ease-in-out'}).finished
      }
    });
    await game.voice;
    await landing;
    if(round!==game)return;
    trail.hidden=false;
    options.inert=false;options.classList.remove('waiting');
    game.busy=false
  };
  chooseWith(frog,i=>{
    const b=by('p'+i);
    if(values[i]===target){
      field.querySelector('.boat b').textContent=target;
      win(b)
    }else{
      miss(values[i]);shake(b);sound.fx('soft');game.busy=true;
      after(game.repeat,460)
    }
  });
  game.repeat()
}
function memoryShell(){
  const game=round,field=by('field');
  by('prompt').innerHTML='<h1>몇 개였지?</h1>';
  field.innerHTML=`<div class="memory">${groups(game.target)}${art.icon('shell')}</div>
    ${answers('bubble')}${art.icon('whale','host')}`;
  const tray=field.querySelector('.memory'),options=field.querySelector('.answers');
  game.repeat=()=>{
    game.busy=true;options.inert=true;options.classList.add('waiting');
    tray.classList.add('covered');
    after(()=>{
      tray.classList.remove('covered');
      after(()=>{
        tray.classList.add('covered');options.inert=false;options.classList.remove('waiting');
        game.busy=false;game.voice=sound.say('howMany')
      },2000)
    },400)
  };
  game.values.forEach((n,i)=>{
    const b=by('p'+i);
    b.onclick=()=>{
      if(game.busy||game.won)return;
      tray.classList.remove('covered');
      if(n===game.target){
        options.inert=true;b.classList.add('picked');
        return win(b)
      }
      miss(n);shake(b);
      game.repeat=()=>{game.voice=sound.say('howMany')};
      retryCue(game.repeat)
    }
  });
  game.repeat()
}
