'use strict';

// Only the first number cuts off the introduction. Further taps queue behind it.
// A replay, leaving the game or hiding the page cancels any pending numbers.
function readCount(n){
  const game=round, queue=game.queue??={};
  const play=()=>{
    if(round===game&&game.queue===queue&&!document.hidden)return sound.say('n'+n)
  };
  game.counting=game.counting?game.counting.then(play):play()
}
async function countPraise(game,cheer){
  let last;
  do{
    last=game.counting;
    await last;
    if(round!==game||document.hidden)return;
    // An extra tap can also arrive in the pause before the compliment.
    if(game.counting===last)await sound.praise(last,cheer)
  }while(round===game&&game.counting!==last);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&round?.counting)round.queue=null
});

function numberRoad(){
  const field=by('field');
  round.left=0;
  field.innerHTML=`
    <div class="throw">
      <button id="die" aria-label="주사위 굴리기"><span></span></button>
      <b id="moves" aria-live="polite"></b>
    </div>
    <div class="road">${round.values.map(n=>
      `<button class="road-step" aria-label="${n}"><span>${n}</span></button>`).join('')}
      ${art.icon('bunny','token')}
    </div>${art.icon('bunny','host')}`;
  const cells=[...field.querySelectorAll('.road-step')];
  const token=field.querySelector('.token'),die=by('die'),face=die.firstElementChild;
  const moves=by('moves'),title=by('prompt').querySelector('h1');
  function position(){
    const b=cells[round.step];
    token.style.left=b.offsetLeft+b.offsetWidth/2+'px';
    token.style.top=b.offsetTop+b.offsetHeight/2+'px'
  }
  round.layout=position;
  function draw(){
    const {left,step,roll}=round;
    title.textContent=left?'한 칸씩 톡!':'주사위를 톡!';
    moves.textContent=left?left+'칸 남았어':step?'한 번 더!':'';
    die.setAttribute('aria-disabled',String(!!left));
    die.classList.toggle('ready',!left);
    face.dataset.dots=roll||1;
    face.innerHTML='<i></i>'.repeat(roll||1);
    [...face.children].forEach((dot,i)=>dot.classList.toggle('used',i<roll-left));
    cells.forEach((b,i)=>{
      b.classList.toggle('past',i<step);
      b.classList.toggle('here',i===step);
      b.classList.toggle('ahead',!!left&&i===step+1);
      b.setAttribute('aria-current',i===step?'step':'false')
    });
    position()
  }
  function guide(){
    sound.fx('soft');
    if(!round.left)return bounce(face);
    const next=cells[round.step+1].firstElementChild;
    next.animate([{filter:'none'},{filter:'brightness(1.2)',boxShadow:'inset 0 0 0 6px #ffbc19,0 0 18px #fff177'},{filter:'none'}],{duration:610});
  }
  die.onclick=()=>{
    if(round.won)return;
    if(round.left)return guide();
    // On the last two spaces, roll only a distance the rabbit can travel.
    const remaining=cells.length-1-round.step;
    round.left=round.roll=1+Math.floor(Math.random()*Math.min(3,remaining));
    sound.fx('pop');draw();bounce(face)
  };
  cells.forEach((b,i)=>{
    b.onclick=()=>{
      if(round.won)return;
      if(!round.left||i!==round.step+1)return guide();
      round.step++;round.left--;
      draw();
      readCount(round.values[i]);
      if(i===cells.length-1)return win(b);
      sound.fx('hop',round.roll-round.left-1)
    }
  });
  draw()
}

function pearlCue(name){
  const shell=name==='n'+round.target;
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
  if(intro)names.push('Q');
  if(!round.step)names.push('n'+round.values[0]);
  clearPearlCue();
  round.voice=sound.sequence(names,pearlCue,{finished:clearPearlCue})
}
function pearlShell(){
  const {target}=round,base=target-target%10;
  by('prompt').innerHTML=`<h1 class="goal-shell" aria-label="진주 ${target}개">
    ${art.icon('shell')}<b>${target}</b>${art.icon('whale','sea-friend')}</h1>`;
  const field=by('field');
  field.innerHTML=`
    <div class="bundles">${Array.from({length:base/10},()=>
      `<div class="bundle" aria-label="진주 10개">${'<i></i>'.repeat(10)}</div>`).join('')}</div>
    <b id="total" aria-live="polite">${base}</b>
    <div class="singles">${Array.from({length:10},(_,i)=>
      `<button class="single" aria-pressed="false" aria-label="진주 ${i+1}"><i></i></button>`).join('')}</div>
    ${art.icon('whale','host')}`;
  field.querySelectorAll('.single').forEach(b=>{
    let spill;
    b.onclick=()=>{
      const on=b.getAttribute('aria-pressed')==='true';
      if(round.won){
        if(on)return;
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
      // Cancel even the unspoken part of the introduction on the first tap.
      clearTimeout(round.promptTimer);
      sound.stop(true);
      clearPearlCue();
      const readTotal=()=>{
        if(!document.hidden)round.voice=sound.sequence(['n'+current],pearlCue,{finished:clearPearlCue})
      };
      if(current===target){
        readTotal();win(b)
      }else round.promptTimer=after(readTotal,350)
    }
  })
}
