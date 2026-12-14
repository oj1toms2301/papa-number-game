'use strict';
(() => {
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const app = $('#app');
const themes = ['soft','bright','glue'];
const covers = ['quilt','house','sheep','drum','moon'];
const labels = ['고래 이불','자장가 집','꿈속의 양','빗방울 북','달빛 길'];
const names = ['폭신폭신, 고래 이불','자장가는 어느 집에서?','바람이 섞어 놓은 꿈','톡톡톡, 빗방울 북','사르르, 달빛 숫자 길'];
const items = ['patch','light','sheep','drop','star'];
const key = 'cloud-whale.1';
const numbers = (lo,hi) => Array.from({length:hi-lo+1},(_,i)=>lo+i);
const games = numbers(0,4);
let saved, storageOK=true;
try { saved = JSON.parse(localStorage.getItem(key)); } catch { storageOK=false; }
const data = {n:23, theme:'bright', level:1, done:{}, color:{}, ...saved};
const finished = n => games.every(i=>data.done[n+'-'+i]);
const unlocked = () => numbers(20,30).every(finished);
if (!Number.isInteger(data.n) || data.n<20 || data.n>(unlocked()?40:30)) data.n=23;
if (!themes.includes(data.theme)) data.theme='bright';
function save(){
  try { localStorage.setItem(key,JSON.stringify(data)); storageOK=true; }
  catch { storageOK=false; }
}
voice.volume(data.level);
const svg = body => '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const icons = {
  book:svg('<path fill="#ff806b" d="M4 14H60V53Q43 49 32 55Q21 49 4 53Z"/><path fill="#fffdea" d="M7 10Q20 6 32 15Q44 6 57 10V46Q43 42 32 50Q20 42 7 46Z"/><path d="M32 16V48" stroke-width="3"/>'),
  sound:svg('<path fill="#ffd362" d="M8 24H17L32 11V53L17 40H8Z"/><path d="M41 22Q51 32 41 42M49 13Q66 32 49 51"/>'),
  home:svg('<path fill="#ffe6ad" d="M13 28V54H51V28"/><path fill="#fd8270" d="M5 28L32 6L59 28L54 34L32 17L10 34Z"/><path fill="#94d1ef" d="M26 53V39Q32 32 38 39V53Z"/>'),
  lock:svg('<rect fill="#f8d688" x="12" y="26" width="40" height="30" rx="7"/><path d="M20 26V19A12 12 0 0 1 44 19V26M32 39V44"/>'),
  right:svg('<path d="M20 10L44 32L20 54" stroke-width="9"/>'),
  left:svg('<path d="M44 10L20 32L44 54" stroke-width="9"/>'),
  check:svg('<path d="M10 33L25 48L54 16" stroke-width="10"/>'),
  brush:svg('<path fill="#ffdd76" d="M23 30L51 5Q61 1 58 12L34 41Z"/><path fill="#fff9e7" d="M19 35L27 26L39 38L31 46Z"/><path fill="#654539" d="M32 44Q31 60 4 58C12 53 7 35 21 34Z"/><path stroke="white" d="M17 47Q18 42 21 42"/>'),
  order:svg('<path stroke-width="5" d="M7 31L55 7M39 5L55 7L48 21"/><g stroke="none" fill="#fff"><rect width="14" x="5" y="44" height="14" rx="3"/><rect width="14" x="25" y="35" height="23" rx="3"/><rect width="14" x="45" y="26" height="32" rx="3"/></g>'),
  paint:svg('<path fill="#ffdc9c" d="M50 36C32 32 53 58 32 57C1 57 -4 16 24 8C56 -1 70 39 50 36Z"/><g stroke="none"><circle cx="18" cy="36" r="6" fill="#3daede"/><circle cx="26" cy="20" r="6" fill="#f85068"/><circle cx="43" cy="21" r="6" fill="#57b475"/></g>'),
};
const art = name => 'art/'+name+'.webp';
const img = (name,theme=data.theme) => '<img draggable="false" alt="" data-art="'+name+'" class="pic '+theme+'" src="'+art(name+(theme==='glue'?'-g':''))+'">';
const btn = (action,label,body,cls='') => '<button type="button" data-act="'+action+'" aria-label="'+label+'" class="'+cls+'">'+body+'</button>';
const mark = '<i class="mark">'+icons.check+'</i>';
const globe = (act,label,icon,extra='') => btn(act,label,'<span class="badge">'+icons[icon]+'</span>'+extra,'globe');
const ribbon = (act,label,text) => btn(act,label,'<span class="ribbon">'+text+'</span>','number');
let view, n=data.n, game, round, page, path, hold, held=false;
let repeat, counting=false, countCursor=0, paused=false;
function clear(){
  voice.stop();
  path?.destroy(); path=null;
  clearTimeout(hold);
  counting=false; paused=false; countCursor=0;
}
function render(screen,body,header=''){
  clear();
  view=screen;
  document.body.className=data.theme;
  delete app.dataset.paint; app.removeAttribute('aria-label');
  app.className=screen+(game!=null?' g'+game:'');
  app.innerHTML=(header?'<header>'+header+'</header>':'')+'<section>'+body+'</section>';
}
function announce(sequence){
  repeat=()=>voice.play(sequence);
  repeat();
}
function styles(){
  return '<div class="swatches">'+themes.map(t=>btn(t,voice.lines[t],
    '<span class="swatch '+t+'">'+img('whale',t)+'<b>'+voice.lines[t]+'</b>'+(data.theme===t?mark:'')+'</span>',t===data.theme?'chosen':'')).join('')+'</div>';
}
function cover(){
  game=null;
  render('cover','<div class="coverHead">'+
    '<span class="brand"><em>숫자 그림책</em><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1NzYgMTI2IiBmaWxsPSJub25lIiBzdHJva2U9IiMyODU1ODkiIHN0cm9rZS13aWR0aD0iMTAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDExIDMyKSByb3RhdGUoLTcgMzAgMzgpIj4KPHBhdGggZD0iTTcgOSBRMzIgNyA1MyA4IEw0OSAzNSBNMCA0MCBRMjUgMzcgNjEgMzggTTMyIDM5IEwzMiA3OCIvPgo8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDkxIDIwKSByb3RhdGUoLTUgMzAgNDIpIj4KPHBhdGggZD0iTTExIDMgTDUwIDMgTDQ5IDE3IEwxMCAxNyBMMTAgMzEgTDUxIDMwIE0wIDQ0IFEzMCA0MyA2MSA0MyBNMTAgNTkgTDUyIDU4IEw1MSA4MCBMMTEgODAgWiIvPgo8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE3MiAxNCkgcm90YXRlKDMgMzAgNDApIj4KPHBhdGggZD0iTTcgMTMgUTI2IDExIDUyIDEzIEw0OCA1MiBNMjUgNDAgTDI1IDY4IE0wIDcwIFEzMiA2NyA2MiA2OCIvPgo8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI0NyAxMSkgcm90YXRlKC0zIDM0IDQwKSI+CjxwYXRoIGQ9Ik0xIDEzIEwyNSAxMyBMMjQgMzggTDEgMzkgTDIgNjQgTDI4IDYxIE00MiA0IEw0MiA3NiBNNDMgMzcgTDYxIDM2IE02MiAyIEw2MiA3OCIvPgo8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMzMCAxNCkgcm90YXRlKDQgMzQgNDApIj4KPHBhdGggZD0iTTE4IDE1IEMtNyAxNiAtOCA2MiAxNyA2MiBDNDIgNjIgNDIgMTMgMTggMTUgWiBNNTAgMyBMNTAgNzggTTUxIDI0IEw2NSAyMyBNNTEgNTAgTDY1IDQ5IE03OCA3MCBRNzcgNzggNzIgODMiLz4KPC9nPgo8ZyBzdHJva2U9IiNlYjY1NTYiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQzMiAyNykgcm90YXRlKDcgNDIgNDApIj4KPHBhdGggZD0iTTAgNiBMMzIgNiBNMTcgNyBRMTUgMjUgMCAzNiBNMTUgMjEgTDMzIDM0IE00NiAwIEw0NiA0MiBNNDYgMTkgTDU5IDE5IE04IDUzIEw0NiA1MiBMNDYgNjYgTDkgNjcgTDkgODEgTDQ5IDgxIi8+CjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDc0IDcpIiBkPSJNMCA3IEwzMiA3IE0xNyA4IFExNiAzNCAwIDU3IE0xMyAzMyBMMzIgNTQgTTQ3IDAgTDQ3IDcwIE00OCAzMSBMNjAgMzEiLz4KPC9nPgo8L3N2Zz4K" alt="구름고래야, 잘 자"></span>'+
    globe('hear','표지 안내 듣기','sound')+'</div>'+
    btn('start','구름고래야, 잘 자. 책 열기',img('cover')+'<span class="start">'+icons.book+'놀러 가기'+icons.right+'</span>','coverArt')+styles());
  repeat=()=>voice.play(['cover']);
}
function map(){
  game=null; n=data.n;
  const header=globe('home','표지로 가기, 길게 누르면 부모님 설정','home','<small>꾹 눌러 부모님</small>')+
    ribbon('pick','숫자 고르기',n+'<small>수 고르기 ▾</small>')+globe('hear','다시 듣기','sound');
  const next = numbers(n+1,unlocked()?40:30).concat(numbers(20,n-1)).find(x=>!finished(x));
  const onward=finished(n) && next?btn('next-'+next,'다음 숫자 '+next,'<span>다음 숫자 <strong>'+next+'</strong>'+icons.right+'</span>','onward'):'';
  const tiles=games.map(i=>{
    const id=n+'-'+i, done=data.done[id];
    return btn('g'+i,labels[i]+(done?' 완료':''),'<span class="tile '+(done?'done':'gray')+' '+(data.color[id]||'')+'">'+img(covers[i])+'<b>'+labels[i]+'</b>'+(done?mark:'')+'</span>');
  }).join('');
  render('map','<div class="story">'+img(n>30?'sleep':'cover')+(onward||'<h1>'+(finished(n)?'다섯 놀이를 해냈어!':'어디서 놀까?')+'</h1>')+'</div>'+
    '<div class="tiles">'+tiles+btn('look','그림체 바꾸기','<span class="tile palette">'+icons.paint+'<b>그림체</b></span>')+'</div>',header);
  const cue = onward ? [()=>light($('.onward')),'onward'] :
    ['map',...games.flatMap(i=>[()=>light($('[data-act=g'+i+']')),'g'+i]),()=>light($('.number')),'guide'];
  announce(['today'+n,...cue,()=>light(null)]);
}
function light(el){
  $$('.lit').forEach(e=>e.classList.remove('lit'));
  el?.classList.add('lit');
}
function pick(high=n>30){
  page=high && unlocked();
  const lo=page?31:20, hi=page?40:30;
  const tiles=numbers(lo,hi).map(x=>{
    const done=finished(x);
    return btn('num-'+x,'숫자 '+x+(done?' 완료':''),'<span class="numTile '+(done?'done':'')+' '+(x===n?'selected':'')+'">'+x+
      '<span class="pips">'+games.map(i=>'<i class="'+(data.done[x+'-'+i]?'yes':'')+'"></i>').join('')+'</span>'+(done?mark:'')+'</span>');
  }).join('');
  render('choose','<div class="digits">'+tiles+(page?btn('low','20부터 30으로','<span class="numTile turn">'+icons.left+'20~30</span>'):
    unlocked()?btn('high','31부터 40으로','<span class="numTile turn">'+icons.right+'31~40</span>'):
    '<div class="locked"><span class="numTile turn">'+icons.lock+'31~40</span></div>')+'</div>',
    globe('map','놀이 지도','book')+'<h1>'+lo+'~'+hi+'</h1>'+globe('hear','다시 듣기','sound'));
  announce(['choose']);
}
function audioLabel(){
  return {
    pack:'게임에 담은 유나 녹음', muted:'소리 꺼짐',
    local:'브라우저 한국어 합성 · 기기', remote:'브라우저 한국어 합성 · 온라인',
    auto:'브라우저 한국어 합성 · 자동',
    missing:'음성 재생을 지원하지 않아요.', error:'안내 음성을 재생하지 못했어요.'
  }[voice.status];
}
function settings(){
  const levels=[0,.5,1];
  render('settings','<div class="options"><h1>부모님 설정</h1><p>'+
    (storageOK?'이 브라우저에 진행을 저장합니다.':'저장소가 막혀 이번에만 유지됩니다.')+'<br>'+
    '<span id="audioLabel">'+audioLabel()+'</span>'+
    '</p><div class="volumes">'+levels.map((v,i)=>btn('vol-'+i,'소리 '+v,'<b>'+['끄기','작게','크게'][i]+'</b>',v===data.level?'chosen':'')).join('')+
    '</div>'+btn('practice','하나부터 다섯까지 연습','<span>1~5 함께 세기</span>','practice')+'</div>',globe('map','놀이 지도','book'));
}
function exercise(){

  render('practicePage','<h1>하나부터 다섯까지</h1>'+board(5,5,'sheep')+btn('practice','다시 세기','<span>한 번 더</span>','practice'),globe('map','놀이 지도','book'));
  announce(['count',...numbers(1,5).flatMap(i=>[()=>light($$('[data-item]')[i-1]),'n'+i])]);
}
function board(amount,capacity,kind){
  const ten=Math.ceil(capacity/10);
  let html='<span class="board '+kind+' frames'+ten+'" data-kind="'+kind+'">';
  for(let t=0;t<ten;t++){
    html+='<span class="ten'+(amount>=(t+1)*10?' full':'')+'">';
    for(let j=1;j<=10;j++){
      const i=t*10+j, fill=i<=amount;
      const drawing=kind==='sheep'?img('sheep'):'';
      html+='<span class="cell'+(i>capacity?' spare':'')+'"'+(fill?' data-item="'+kind+'"':'')+'>'+(fill?drawing:'')+'</span>';
    }
    html+='</span>';
  }
  return html+'</span>';
}
function start(i){
  game=i;
  const lo=n>30?31:20, hi=n>30?40:30;
  const id=n+'-'+i, variant=(data.done[id]||0)%2;
  round={id,variant,value:0,step:0,base:Math.floor(n/10)*10,beats:n%10||n/10};
  if(i===1){
    const diff=variant?1:2;
    const other=n+diff>hi?n-diff:n-diff<lo?n+diff:n+((n+variant)%3?diff:-diff);
    round.options=(variant+n)%2?[other,n]:[n,other];
  }
  if(i===2){
    const first=Math.min(hi-2,Math.max(lo,n-1));
    round.order=[first,first+1,first+2];
    round.options=[[2,0,1],[1,2,0],[1,0,2],[2,1,0]][(n+variant)%4].map(x=>first+x);
  }
  play();
}
function nav(win=false){
  const cue=game===2?'<span class="orderCue">'+icons.order+'</span>':n;
  return globe('map','놀이 지도','book')+
    ribbon(win?'read':'count',win?'숫자 읽기':'하나부터 같이 세기',win?n:cue+'<small>같이 세기</small>')+globe('hear','다시 듣기','sound');
}
function stage(title,body,buttons=''){
  render('play','<h1>'+title+'</h1><div class="stage">'+body+'</div>'+buttons,nav());
  app.setAttribute('aria-label',names[game]); app.dataset.variant=round.variant;
}
function tool(act,title,picture){
  return btn(act,title,img(picture)+'<b>'+title+'</b>','tool');
}
function play(){
  const r=round;
  if(game===0){
    stage('이불을 만들어 줘','<div class="blanket">'+img('whale')+board(0,n,'patch')+'</div>',tool('add','두루마리','roll'));
    announce(['quilt'+n,'roll']);
  }else if(game===1){
    const cap=n<=30?30:40;
    stage('불이 '+n+'개 켜진 집은?', '<div class="houses">'+r.options.map((x,k)=>btn('house-'+k,(k?'오른쪽':'왼쪽')+' 집','<span class="roof"></span>'+board(x,cap,'light')+'<span class="door">♪</span>','house')).join('')+'</div>');
    announce(['house'+n,...numbers(1,Math.floor(Math.min(...r.options)/10)).flatMap(i=>[()=>$$('.board').forEach(b=>b.children[i-1].classList.add('warm')),'n'+i*10])]);
  }else if(game===2){
    stage('양이 가장 적은 그림은?','<div class="pages">'+r.options.map((x,k)=>btn('sheep-'+k,(k+1)+'번째 그림',board(x,n<=30?30:40,'sheep'),'sheet')).join('')+'</div>');
    announce(['sheep','sheepHelp']);
  }else if(game===3){
    stage('빗소리만큼 북을 쳐 봐','<div class="leaf">'+board(n,n,'drop')+'</div>',tool('beat',n%10?'작은북':'큰북','drum'));
    rain();
  }else{
    stage('달빛 길을 그려 봐',board(n,n,'star')+'<div class="pathRow"><div id="path"></div>'+tool('step','달','moon')+'</div>');
    mountPath();
    announce(['star'+n,'trace']);
  }
}
function rain(second=false){
  const big=n%10===0;
  repeat=()=>{
    const from=round.value, end=round.beats>5 && from<5?5:round.beats;
    const sequence=second?['n'+(round.base+5),'listen']:['listen'];
    second=false;
    if(big) sequence.push('big');
    else if(!from) for(let i=1;i<=round.base/10;i++) sequence.push(()=>light($$('.ten')[i-1]),'n'+i*10);
    for(let i=from;i<end;i++) sequence.push(()=>{
      light(big?$$('.ten')[i]:$$('[data-item]')[round.base+i]);
      voice.fx(big?'big':round.variant?'rain':'drop');
    },big?700:490);
    voice.play([...sequence,()=>light($('.tool')),'tap']);
  };
  repeat();
}
function mountPath(){
  path?.destroy();
  path=window.moonPath($('#path'),String(n)[round.step],{
    variant:round.variant,
    onProgress(){voice.fx('star');},
    onDone(){
      if(round.step===1) { win(); return; }
      round.step++;
      mountPath();
      $('h1').textContent='다음 길을 그려 봐';
      announce([n%10?'trace2':'zero','trace']);
    }
  });
}
function countHelp(){
  const list=$$('[data-item]');
  if(!list.length){repeat();return;}
  if(counting){
    paused=true; counting=false; voice.stop();
    $('.ribbon small').textContent='이어서';
    return;
  }
  if(!paused) countCursor=0;
  paused=false; counting=true;
  $('.ribbon small').textContent='잠깐 쉬기';
  const sequence=['count'];
  list.slice(countCursor).forEach((el,k)=>{
    const idx=countCursor+k;
    const j=[...el.closest('.board').querySelectorAll('[data-item]')].indexOf(el)+1;
    if(j===1 && idx) sequence.push(500);
    sequence.push(()=>{light(el); el.classList.add('counted');countCursor=idx+1;},'n'+j);
  });
  voice.play(sequence,()=>{endHelp();repeat();});
}
function endHelp(){
  counting=paused=false;
  light(null);
  $$('.counted').forEach(el=>el.classList.remove('counted'));
  if($('.ribbon small')) $('.ribbon small').textContent='같이 세기';
}
function act(a,k){
  const r=round;
  endHelp(); voice.stop();
  if(a==='add'){
    r.value+=r.value<r.base?10:1;
    voice.fx(r.value<=r.base?'page':'stamp');
    $('.board').outerHTML=board(r.value,n,'patch');
    light(r.value<=r.base?$$('.ten')[r.value/10-1]:$$('[data-item]').at(-1));
    if(r.value===n) return win();
    if(r.value===r.base) $('.tool').outerHTML=tool('add','도장','stamp');
    repeat=()=>voice.play(['quilt'+n,r.value<r.base?'roll':'stamp']);
    voice.play(['n'+r.value,...(r.value===r.base?['stamp']:[])]);
  }else if(a==='house'){
    const x=r.options[k];
    if(x===n) return win();
    const houses=$$('.house');
    houses.forEach((h,j)=>[...h.querySelectorAll('.cell')].forEach((el,i)=>{
      if(i>=Math.min(n,x) && i<Math.max(n,x)) el.classList.add('hint');
    }));
    light(houses[1-k]); voice.play(['n'+x,x>n?'fewer':'extra','help']);
  }else if(a==='sheep'){
    const x=r.options[k], expected=r.order[r.step];
    if(x!==expected){
      light($$('.sheet')[r.options.indexOf(expected)]);
      voice.play(['n'+x,r.step?'next':'sheep']); return;
    }
    const sheet=$$('.sheet')[k];sheet.disabled=true;
    sheet.insertAdjacentHTML('beforeend',mark);
    voice.fx('page');
    if(++r.step===2) return win();
    $('.orderCue').classList.add('next');
    $('h1').textContent='한 마리 더 온 그림은?';
    announce(['n'+x,'next']);
  }else if(a==='beat'){
    const big=n%10===0;
    r.value++;
    const el=big?$$('.ten')[r.value-1]:$$('[data-item]')[r.base+r.value-1];
    el.classList.add('hit');light(el); voice.fx(big?'big':'drum');
    if(r.value===r.beats) return win();
    if(r.value===5){rain(true);return;}
    voice.play(['n'+(big?r.value*10:r.base+r.value)]);
  }else if(a==='step') path.step();
}
function win(){
  const before=unlocked(), r=round;
  data.done[r.id]=(data.done[r.id]||0)+1;
  save();
  const newStage=!before && unlocked();
  const title=['따뜻한 이불이야!','자장가를 찾았어!','꿈이 이어졌어!','빗소리 답장이 왔어!','잘 자, 구름고래야!'][game];
  const picture=['nest','tune','whale','leaf','sleep'][game];
  render('win','<h1>'+(newStage?'31~40이 열렸어!':title)+'</h1>'+
    '<div class="stage"><div class="scene">'+img(picture)+board(n,n,items[game])+'</div></div>'+
    '<div class="paints">'+['pink','blue'].map(c=>btn(c,voice.lines[c]+'으로 꾸미기','<span class="paint '+c+'">'+icons.brush+'</span>')).join('')+
    btn('map','놀이 지도로 돌아가기','<span class="badge">'+icons.book+'</span>','return')+'</div>',nav(true));
  app.dataset.variant=r.variant;
  app.dataset.paint=data.color[r.id]||'';
  voice.fx(game===1?(r.variant?'song2':'song'):'win');
  const end=['n'+n,'win'+game,...(newStage?['unlock']:[]),'paint'];
  repeat=()=>voice.play(end);
  if(game===2){
    voice.play([...r.order.flatMap((x,i)=>[...(i===2?['last']:[]),()=>{
      $('.board').outerHTML=board(x,n<=30?30:40,'sheep');
      $('.ribbon').textContent=x; light($$('[data-item]').at(-1));
    },'n'+x,250]),()=>resetScene(),...end]);
  }else if(game===3){
    const echoes=numbers(0,r.beats-1).flatMap(i=>[()=>{
      light(n%10?$$('[data-item]')[r.base+i]:$$('.ten')[i]);
      voice.fx(n%10?'drop':'big');
    },320]);
    voice.play(['n'+n,...echoes,()=>light(null),...end.slice(1)]);
  }else repeat();
}
function resetScene(){
  if(game===2 && view==='win'){
    $('.board').outerHTML=board(n,n,'sheep');
    $('.ribbon').textContent=n;
  }
  light(null);
}
function handle(action){
  voice.unlock();
  const [a,param]=action.split('-'), k=Number(param);
  if(view==='win') resetScene();
  if(themes.includes(a)){
    data.theme=a; save(); cover(); voice.play([a,'openBook']); return;
  }
  switch(a){
    case 'start': case 'map': map();voice.fx('page');break;
    case 'home':case 'look':cover();voice.play(['style']);break;
    case 'pick': pick();break;
    case 'num':case 'next': data.n=k;save();map();break;
    case 'high':case 'low': pick(a==='high');break;
    case 'hear':endHelp();repeat();break;
    case 'read':voice.play(['s'+n]);break;
    case 'count':countHelp();break;
    case 'vol':data.level=[0,.5,1][k];voice.volume(data.level);save();settings();voice.play(['n'+n]);break;
    case 'practice':exercise();break;
    case 'blue':case 'pink':
      data.color[round.id]=a;save();app.dataset.paint=a;
      voice.fx('paint');voice.play([a,'paint']);break;
    default:
      if(/^g[0-4]$/.test(a)) start(+a.slice(1));
      else if(view==='play') act(a,k);
  }
}
app.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button || button.disabled || !button.isConnected) return;
  if(held){held=false;return;}
  handle(button.dataset.act);
});
app.addEventListener('pointerdown',e=>{
  held=false;
  if(e.target.closest('[data-act="home"]')){
    hold=setTimeout(()=>{held=true;settings();},1000);
  }
});
for(const event of ['pointerup','pointercancel','pointerleave']) app.addEventListener(event,()=>clearTimeout(hold));
app.addEventListener('keydown',event=>{
  if(event.key==='Enter' && event.shiftKey && event.target.closest('[data-act="home"]')){
    event.preventDefault();settings();
  }
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.stop();endHelp();resetScene();}});
function audioStatus(){
  const label=$('#audioLabel');
  if(label && label.textContent!==audioLabel()) label.textContent=audioLabel();
  const issue=data.level && ['error','missing'].includes(voice.status);
  const hint=$('.globe small');
  if(view==='map' && hint) hint.textContent=issue?'음성 확인 · 꾹':'꾹 눌러 부모님';
  document.body.classList.toggle('silent',Boolean(issue));
}
setInterval(audioStatus,900);
cover();
})();
