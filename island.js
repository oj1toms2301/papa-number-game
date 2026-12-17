'use strict';
// A position is a fraction of the available travel, excluding the toy's own
// width and height. Even at 0 or 1 the whole toy fits after a rotation.
const giftNames=['나무','집','무지개','별 깃발','야자수','돛단배'];
const seats={
  gift0:[.296,.30],gift1:[.57,.23],gift2:[.84,.01],
  gift3:[.99,.27],gift4:[.99,.63],gift5:[.93,.95],
  friend0:[.42,.53],friend1:[.69,.54],friend2:[.13,.67],
  friend3:[.40,0],friend4:[.61,.80],friend5:[.33,.90]
};
function restorePlaces(raw){
  const valid={};
  for(const [id,point] of Object.entries(raw||{})){
    if(Object.hasOwn(seats,id)&&Array.isArray(point)&&point.length===2&&
      point.every(n=>Number.isFinite(n)&&n>=0&&n<=1))valid[id]=point
  }
  return valid
}
function toy(id){
  const i=Number(id.at(-1)),friend=id.startsWith('friend');
  return {name:friend?friendNames[i]:giftNames[i],icon:friend?art.icon(i):art.present(i,save.clears),
    owned:friend?collected(i):i<save.clears,friend,i}
}
function position([x,y]){
  return `--x:${100*x}%;--y:${100*y}%`
}
function scene(edit){
  // Last moved is on top. A covered toy can always be picked up in the drawer.
  const ids=Object.keys(seats).filter(id=>!save.places[id]).concat(Object.keys(save.places));
  const items=ids.map(id=>{
    const {name,icon,owned,friend}=toy(id);
    if(!owned)return '';
    const props=`class="toy ${friend?'pal':'present'}" style="${position(save.places[id]||seats[id])}"`;
    return edit?`<button id="${id}" ${props} aria-label="${name}">${icon}<b></b></button>`:
      `<span ${props}>${icon}</span>`
  }).join('');
  return `<span class="scene" id="land">${art.island(save.clears)}${art.icon('parasol','parasol')}
    ${items}</span>`
}

function album(onHome=menu){
  clear();
  main.className='album';
  main.innerHTML=art.scenery('menu')+`<header>
      <button id="home" aria-label="첫 화면">${art.icon('home')}</button>
      <h1>나의 섬</h1>
      <button id="book" aria-label="친구 앨범" aria-expanded="true" aria-controls="drawer">${art.icon('album')}</button>
    </header>
    ${scene(true)}
    <section id="drawer">
      <div class="tabs"><button id="pals">${art.icon('album')}친구 앨범</button>
        <button id="gifts">${art.icon('gift1')}선물</button></div>
      <div class="pages"></div>
    </section>`;
  bind('home',onHome);
  const land=by('land'),pages=main.querySelector('.pages');
  let moving,dancing,finish;
  const indices=friendNames.map((_,i)=>milestones[i%3]-1);
  function dance(b){
    const {friend,i}=toy(b.id);
    if(!friend){sound.fx('pop');bounce(b.firstElementChild);return}
    clearTimeout(finish);
    dancing?.classList.remove('dancing');
    const range=numbers.range(Math.floor(i/3)),n=range[indices[i]];
    indices[i]=(indices[i]+1)%range.length;
    b.querySelector('b').textContent=n;
    dancing=b;
    void b.offsetWidth;
    b.classList.add('dancing');
    sound.say('n'+n);
    finish=after(()=>b.classList.remove('dancing'),1350)
  }
  function drawPage(friends){
    by('pals').setAttribute('aria-pressed',friends);
    by('gifts').setAttribute('aria-pressed',!friends);
    pages.innerHTML=(friends?friendNames:giftNames).map((_,i)=>{
      const id=(friends?'friend':'gift')+i,{icon,owned,name}=toy(id);
      return owned?`<button id="pick-${id}" class="sticker" aria-label="${name}">${icon}</button>`:
        `<div class="sticker locked" aria-label="아직 받지 못한 ${friends?'친구':'선물'}">${icon}</div>`
    }).join('');
    for(const b of pages.querySelectorAll('button'))enable(b,by(b.id.slice(5)))
  }
  function enable(source,b){
    source.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();dance(b)}
    };
    source.onpointerdown=e=>{
      if(!e.isPrimary||moving||e.button!==0)return;
      source.setPointerCapture(e.pointerId);
      const {left,top,width,height}=b.getBoundingClientRect();
      moving={id:e.pointerId,x:e.clientX,y:e.clientY,
        dx:source===b?e.clientX-left:width/2,dy:source===b?e.clientY-top:height/2};
      sound.fx('drop')
    };
    source.onpointermove=e=>{
      if(moving?.id!==e.pointerId)return;
      const m=moving;
      if(!m.point&&Math.hypot(e.clientX-m.x,e.clientY-m.y)<9)return;
      const r=land.getBoundingClientRect(),clamp=n=>Math.min(1,Math.max(0,n));
      m.point=[clamp((e.clientX-r.x-m.dx)/(r.width-b.offsetWidth)),
               clamp((e.clientY-r.y-m.dy)/(r.height-b.offsetHeight))];
      b.classList.add('moving');
      b.style.cssText=position(m.point)
    };
    source.onpointerup=e=>{
      if(moving?.id!==e.pointerId)return;
      const {point}=moving;moving=null;
      if(!point){dance(b);return}
      b.classList.remove('moving');
      delete save.places[b.id];
      save.places[b.id]=point;
      b.parentNode.append(b);
      store();sound.fx('pop')
    };
    source.onlostpointercapture=source.onpointercancel=e=>{
      if(moving?.id!==e.pointerId)return;
      moving=null;b.classList.remove('moving');
      b.style.cssText=position(save.places[b.id]||seats[b.id])
    }
  }
  for(const b of land.querySelectorAll('button'))enable(b,b);
  bind('pals',()=>{if(!moving)drawPage(true)});
  bind('gifts',()=>{if(!moving)drawPage(false)});
  bind('book',()=>{
    if(!moving)by('book').setAttribute('aria-expanded',!main.classList.toggle('closed'))
  });
  drawPage(true);
  const pal=land.querySelectorAll('.pal');
  if(pal.length&&!save.dragShown){
    const friend=pal[pal.length-1];
    const hand=document.createElement('span');
    hand.className='drag-hand';
    hand.setAttribute('aria-hidden','true');
    hand.innerHTML=`<svg viewBox="0 0 72 62">
      <path d="M11 11h44m-7-7 8 7-8 7" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M11 11h44m-7-7 8 7-8 7" fill="none" stroke="#cc3e78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14 53 3 39Q0 32 7 33l8 5V14a5 5 0 0 1 10 0v14q4-7 10-1 6-5 10 2 8-2 8 6l-2 12-6 10H19Z" fill="#fff7e4" stroke="#854b42" stroke-width="3" stroke-linejoin="round"/>
    </svg>`;
    if(friend.offsetLeft>land.clientWidth/2)hand.classList.add('left');
    friend.append(hand);
    land.addEventListener('pointerdown',()=>hand.remove(),{once:true});
    after(()=>hand.remove(),2450);
    save.dragShown=true;store()
  }
}

function prize(mode,n,stage,pause){
  const resume=()=>pause?rest():begin(mode);
  const result=by('prompt')?.innerHTML||'';
  clear();
  const id=stage*3+milestones.indexOf(n),name=friendNames[id];
  if(n!==10){
    // Leave the answer and the jar in place for the short sticker flight.
    main.className='playing bonus '+mode;
    main.innerHTML=art.scenery(mode)+`<header>
      <button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
      <div id="progress">${jar()}</div>
      <span class="pocket">${art.icon('album')}</span></header>
      <section id="prompt">${result}</section>
      <div class="flight"><button id="next" aria-label="계속 놀기">
        <span id="portrait" aria-label="${name}">${art.portrait(id)}</span>
        <strong>${name}</strong>
      </button></div>`;
    bind('home',menu);bind('next',resume);
    sound.say('gift');
    const sticker=by('next'),r=sticker.getBoundingClientRect();
    const dest=main.querySelector('.pocket').getBoundingClientRect();
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
      const x=dest.x+dest.width/2-r.x-r.width/2,y=dest.y+dest.height/2-r.y-r.height/2;
      sticker.animate([
        {transform:'scale(.12) rotate(-20deg)',opacity:0},
        {transform:'scale(1.18) rotate(8deg)',opacity:1,offset:.16},
        {transform:'scale(1) rotate(-5deg)',offset:.28},
        {transform:'scale(1.05) rotate(4deg)',offset:.66},
        {transform:`translate(${x}px,${y}px) scale(.32) rotate(-12deg)`,opacity:1,offset:.94},
        {transform:`translate(${x}px,${y}px) scale(.1)`,opacity:0}
      ],{duration:1950,easing:'ease-in-out',fill:'forwards'})
    }
    after(resume,2000);
    return
  }
  const gift=Math.max(0,save.clears-1)%giftNames.length;
  const confetti=Array.from({length:24},(_,i)=>
    `<i style="left:${(i*37)%100}%;animation-delay:${-(i%12)*.19}s"></i>`).join('');
  main.className='prize';
  main.innerHTML=art.scenery('menu')+`<div class="rays"></div><div class="confetti">${confetti}</div>
    <button id="home" aria-label="놀이 바꾸기">${art.icon('home')}</button>
    <section class="gift">
      <div class="headline"><b>10개 중 10개</b><h1>${stage?'두 섬을 다 깼어!':'31~40 열렸어!'}</h1></div>
      <div id="portrait" aria-label="${name}">
        ${art.present(gift,save.clears,'grand')}${art.icon(id,'guest')}${art.icon('star','finish-star')}
      </div>
      <strong>${name} · ${giftNames[gift]}</strong>
      <div class="actions">
        <button id="decorate">${art.icon('album')}나의 섬</button>
        <button id="next" aria-label="계속 놀기">${art.icon('play')}</button>
      </div>
    </section>`;
  const onHome=pause?rest:menu;
  bind('home',onHome);bind('decorate',()=>album(onHome));bind('next',resume);
  if(pause)by('next').ariaLabel='오늘은 여기까지!';
  const panel=by('portrait');
  sound.say(stage?'done':'next').then(heard=>{
    if(heard&&panel.isConnected)after(()=>sound.fx('win'),sound.gap(heard,null,150))
  });
  after(()=>main.classList.add('settled'),5500)
}
