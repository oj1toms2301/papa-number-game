'use strict';
const $=el, nav=el('nav'), out=el('output');
const modes=['fish','flower','balloon','stars','train','peek','jump','pop','cake','duck','acorn','candy','garden','pizza','beads','rain','scoop','post','fan','piano','pond','capsule'], pets=['whale','bee','rabbit','moon','rabbit','bird','frog','shell','rabbit','duck','squirrel','bear','hedgehog','rabbit','bear','rabbit','bear','bird','bee','bird','moon','bear'];
const games=['고래 소풍','꽃길 쓱쓱','풍선 여행','별빛 짝꿍','구름 기차','종이 까꿍','무지개 폴짝','진주 뽁뽁','딸기 쿵쿵','오리 퐁당','도토리 톡톡','솜사탕 빙글','물뿌리개 쪼르르','치즈 피자 쭉쭉','반짝이 구슬 팔찌','무지개 빗방울','와플 아이스크림','꼬마 우체국','종이 나비 팔랑','종이 피아노','별빛 연못 낚시','종이 캡슐 뽑기'], petNames=['고래','벌','토끼','달님','토끼','새','깃발','고래','토끼','고래','다람쥐','아기 곰','고슴도치','토끼','아기 곰','토끼','아기 곰','깃발','깃발','깃발','깃발','깃발'];
const themes=['파스텔','쨍한 색','반짝이 풀'];
const hints=['물고기를 고래에게 쏙!','왼쪽부터 쓱 문질러 봐!','열 개씩, 하나씩 꾹!'];
// Keep unreviewed toys in an isolated save.
const preview=location.hash==='#preview';
const gameCount=preview?modes.length:21;
// Leave room for at least four toys on the last page.
const shelfStarts=[0];
for(let left=gameCount;left>0;){
  const pages=Math.ceil(left/6);
  // Balance the last pair so adding a fifth toy keeps its neighbours in place.
  const take=pages===2?Math.ceil(left/2):min(6,left-4*(pages-1));
  shelfStarts.push(gameCount-(left-=take))
}
const pageCount=shelfStarts.length-1;
function toyPage(i){return shelfStarts.findIndex(end=>end>i)-1}
function turnShelf(delta){
  state.shelf=(state.shelf+pageCount+delta)%pageCount;
  state.turned=startedAt=now();layout();sound.fx('tear')
}
const key='number-island.2'+(preview?'.preview':''), ranges=['20~30','31~40'];
function drawNumber(stage,exclude){
  const deck=Array.from({length:stage?10:11},(_,i)=>(stage?31:20)+i).filter(n=>!exclude.includes(n));
  return deck[floor(Math.random()*deck.length)]
}
function fresh(stage,last=[]){
  return {done:[],target:drawNumber(stage,last),value:stage?20:10}
}
let storageOK=true,lastGame=-1;
function readSave(){
  const base={theme:1,mute:false,stage:0,levels:[fresh(0),fresh(1)],unlocked:false,
    played:[],pictures:[{id:0,dots:[]}],seen:[],prize:null,cycles:[0,0]};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&saved.levels?.length===2&&saved.pictures?.length&&saved.levels.every((v,i)=>
      v.done.length<=10&&Number.isInteger(v.value)&&v.value>=0&&v.value<=40&&
      Number.isInteger(v.target)&&v.target>=(i?31:20)&&v.target<=(i?40:30)))
      return {...base,...saved};
    const old=JSON.parse(localStorage.getItem('cloud-whale.1'));
    const index=['soft','bright','glue'].indexOf(old?.theme);
    if(index>=0)base.theme=index;
    if(old?.level===0)base.mute=true
  }catch{storageOK=false}
  return base
}
const data=readSave();
const state={
  screen:'home',shelf:0,mode:0,skies:[],pick:'',bump:null,bloom:null, page:0,won:false,tip:'',highlight:0,clock:0,change:0,impact:0,
  get theme(){return data.theme},get mute(){return data.mute},
  get level(){return data.levels[data.stage]},get target(){return this.level.target},
  get value(){return this.level.value},get count(){return this.level.done.length},
  // Save the win right away, but keep this round's paper colours until we leave.
  get round(){return this.count-(this.won?1:0)},
  get roomForTen(){return this.value+10<=40},
  get choosing(){return this.mode===3||this.mode===5}
};
let scale,W,H,px,wide,L,R,topY,gap,band,boxes={},gesture=null,holdTimer,winTimer,
    ready=false,untilTip=0,wonAt=0,changedFrom=0,startedAt=0,returnMode=null;
const now=()=>performance.now()/1000;
function save(){
  try{localStorage.setItem(key,JSON.stringify(data));storageOK=true}catch{storageOK=false}
}
function info(){
  out.textContent=(state.screen==='play'?games[state.mode]+' 목표 '+state.target+(state.choosing?'':' 지금 '+state.value)+' · ':'')+
   ranges[data.stage]+' · 10개 중 '+state.count+'개 '+state.tip+(storageOK?'':' · 저장 공간을 열 수 없어요');
  if($('#progress'))$('#progress').ariaLabel='10개 중 '+state.count+'개, 하트 연주';
  if($('#count'))$('#count').ariaLabel='지금 '+state.value+'개. 같이 세기';
  if($('#pile'))$('#pile').ariaLabel=state.value+'개. 톡 눌러 놀기'+(canSweepAway()?', 아래로 쓸어 덜기':'');
  if($('#trainWheel'))$('#trainWheel').ariaLabel=trainWheelLabel();
  if($('#stick'))$('#stick').ariaLabel='친구 톡, 빈 곳에 반짝이 붙이기, 스티커를 쓸어 연주하기'+(hasStoryStamp(data.pictures[state.page])?', 오른쪽 위 놀이 도장 톡':'');
  if($('#sound'))$('#sound').ariaLabel=data.mute?'소리 켜기':'소리 끄기'
}
function hot(id,text,x,y,w,h){
  const b=document.createElement('button');
  b.id=id;b.setAttribute('aria-label',text);
  boxes[id]={x,y,w,h};
  b.style.cssText='left:'+((x-w/2)*scale)+'px;top:'+((y-h/2)*scale)+'px;width:'+w*scale+'px;height:'+h*scale+'px';
  nav.appendChild(b)
}
function layout(){
  nav.replaceChildren();boxes={};
  const a=page.clientWidth,b=page.clientHeight;
  wide=a>b*1.16;
  scale=wide?min(a/780,b/390):min(a/390,b/622);
  if(!scale)return;
  W=a/scale;H=b/scale;L=wide?W*.25:W/2;R=wide?W*.75:W/2;
  px=scale*min(2,devicePixelRatio||1);
  screenPaper.width=Math.round(W*px);screenPaper.height=Math.round(H*px);
  // Resizing the canvas resets the drawing matrix to identity. Install
  // logical coordinates immediately, even before the next animation frame.
  ctx.setTransform(px,0,0,px,0,0);
  screenPaper.style.filter=data.theme===0?'saturate(.62) brightness(1.055) contrast(.88)':'none';
  const s=state.screen;
  if(s==='home'||s==='play'){
    hot(s==='home'?'book':'home',s==='home'?'내 그림책':'놀이 바꾸기',L-149,45,90,90);
    hot('sound','소리',L+149,45,90,90);
    if(data.unlocked&&s==='home')hot('stage','숫자 바꾸기 '+ranges[1-data.stage],L,45,206,90);
    else hot('progress','10개 중 '+state.count+'개, 하트 연주',L,45,206,90)
  }
  if(s==='home'){
    // Two rows of toys, then a separate strip for discovery and paging.
    const room=wide?H-98:(H-100)*(.54+.06*clamp((H-650)/100));
    // Leave a full finger of space between the title and the whale for the plane.
    gap=min(164,(room-92)/2,wide?Infinity:max(1+77/scale,(H-272-240/scale)/2));
    topY=H-186-gap*2;
    const first=shelfStarts[state.shelf],n=shelfStarts[state.shelf+1]-first,upper=Math.ceil(n/2);
    for(let j=0;j<n;j++){
      const row=Number(j>=upper),cols=row?n-upper:upper;
      const step=cols===1?258:cols===2?184:124,i=first+j;
      hot(modes[i],games[i],R+(j-row*upper-(cols-1)/2)*step,topY+gap*(row+.5),step-2,gap-1)
    }
    hot('surprise','깜짝 놀이 하나 고르기',R-93,H-140,182,90);
    hot('flip',state.shelf===pageCount-1?'첫 놀이로':'놀이 더 보기',R+93,H-140,182,90);
    for(let i=0;i<3;i++)hot('theme'+i,themes[i],R+121*(i-1),H-46,118,90)
  }else if(s==='play'){
    if(state.mode===3){starsLayout();info();return}
    if(state.mode===4){trainLayout();info();return}
    if(state.mode===5){peekLayout();info();return}
    if(state.mode===6){jumpLayout();info();return}
    if(state.mode===7){popLayout();info();return}
    if(state.mode===8){cakeLayout();info();return}
    if(state.mode===9){duckLayout();info();return}
    if(state.mode===10){acornLayout();info();return}
    if(state.mode===11){candyLayout();info();return}
    if(state.mode===21){capsuleLayout();info();return}
    if(state.mode===20){pondLayout();info();return}
    if(state.mode===19){pianoLayout();info();return}
    if(state.mode===18){fanLayout();info();return}
    if(state.mode===17){postLayout();info();return}
    if(state.mode===16){scoopLayout();info();return}
    if(state.mode===15){rainLayout();info();return}
    if(state.mode===14){beadsLayout();info();return}
    if(state.mode===13){pizzaLayout();info();return}
    if(state.mode===12){gardenLayout();info();return}
    const air=state.mode===2&&!wide;
    const heroH=wide?H-88:air?min(171,H*.21):min(242,H*.295);
    const ty=88+heroH/2,panelTop=wide?0:heroH+88;
    band=min(160,max(116,(H-panelTop)*.31));
    const toolY=H-band/2+11, cy=air?max(136,ty-10):panelTop+45;
    const basketH=air?min(167,H*.19):0;
    hot('target','목표 '+state.target+' 다시 듣기',L-(air?120:105),ty,air?136:150,heroH-6);
    hot('friend',petNames[state.mode]+' 톡! 다 모았는지 확인',air?R:L+76,air?H-band-basketH/2:ty,air?200:208,air?basketH:heroH-6);
    hot('count','같이 세기',R+(air?67:0),cy,196,90);
    hot('minus','하나 빼기',R+146,air?H-band-basketH/2:cy,90,90);
    const startY=panelTop+(air?0:90),endY=H-band-basketH-5;
    hot('pile','모은 그림 톡!',R,(startY+endY)/2,374,endY-startY);
    if(state.mode===0){
      hot('ten','물고기 열 마리',R-110,toolY,146,band-23);
      hot('five','물고기 다섯 마리',R+24,toolY,118,band-23);
      hot('one','물고기 한 마리',R+135,toolY,94,band-23)
    }else if(state.mode===1)hot('vine','왼쪽부터 꽃길을 문질러요',R,toolY,344,band-23);
    else{
      hot('bundle','풍선 열 개',R-92,toolY,176,band-23);
      hot('pump','꾹 눌러 하나씩 키우기',R+92,toolY,176,band-23)
    }
  }else{
    const album=s==='book',count=data.pictures.length;
    hot('sound','소리',L+147,45,90,90);
    hot(album?'back':'home',album?'그림책 닫기':'놀이 바꾸기',L-147,45,90,90);
    if(album){
      if(count>1){
        hot('prev','앞 그림',R-134,H-50,98,92);
        hot('next','다음 그림',R+134,H-50,98,92)
      }
    }else hot('continue',continueLabel(),R+78,H-50,206,92);
    const h=min(430,H-(wide?123:346));
    hot('stick','가운데 친구를 톡 누르거나 문질러 반짝이 붙이기',R,H-106-h/2,352,h);
    if(album){paradeLayout();albumButton()}
    if(!album){
      const room=(wide?H:H-106-h)-90;
      hot('parcel',state.unwrapped?'친구를 다시 톡!':'선물 상자를 톡 누르거나 쓱 열어요',L,90+room/2,264,min(184,room-4))
    }
    hot('erase','마지막 반짝이 떼기',album?R:R-109,H-50,album?152:145,92)
  }
  info()
}
function cancel(released=false){
  if(released!==true)glitterReset();
  clearTimeout(holdTimer);gesture=null
}
function switchTo(screen,keepVoice=false){
  cancel();clearTimeout(winTimer);if(!keepVoice)sound.stop();
  albumSong=null;paradeStop();finaleReset();duckReset();acornReset();candyReset();gardenReset();pizzaReset();beadsReset();rainReset();scoopReset();postReset();fanReset();pianoReset();pondReset();if(preview)capsuleReset();state.pulseAt=null;state.parcelHop=0;state.parcelTug=0;
  state.unwrapped=0;state.bump=null;state.decade=null;state.scatter=null;state.bloom=null;state.encore=null;state.dance=null;state.pick='';state.highlight=0;state.tip='';state.screen=screen;
  state.sailing=state.surprise=state.turned=0;state.won=false;state.impact=0;state.change=0;startedAt=now();layout()
}
function tell(){
  state.highlight=0;state.tip='';info();
  const guide=state.mode===5&&state.level.peek.open.some(Boolean)?'basket':
    state.choosing?modes[state.mode]:state.value===state.target?tapCue():
    state.value>state.target?'minus':['give','sprout','bellows',null,'train',null,'jump','pop','cake','duck','acorn','candy','garden','pizza','beads','rain','scoop','bellows','bellows','bellows','bellows','bellows'][state.mode];
  sound.say(['s'+state.target,guide])
}
function play(i){
  lastGame=i;state.mode=i;state.shelf=toyPage(i);
  if(state.count===10){
    data.levels[data.stage]=fresh(data.stage,state.level.done.slice(-1));save()
  }
  if(i===5)peekInit();
  if(i===3){
    const n=state.target,l=state.level;
    if(!l.skies?.includes(n)){
      const other=drawNumber(data.stage,[n]);
      l.skies=Math.random()<.5?[n,other]:[other,n]
    }
    state.skies=l.skies
  }
  save();switchTo('play');tell()
}
function countSteps(n){
  const steps=[];
  for(let j=10;j<=n;j+=10)steps.push(j);
  for(let j=n-n%10+1;j<=n;j++)steps.push(j);
  return steps
}
function assist(){
  const n=state.value,steps=countSteps(n);
  if(!n){sound.say('more');return}
  sound.stop();
  sound.count(steps.map(j=>'n'+j),i=>{if(!state.won)state.highlight=steps[i]},()=>{if(!state.won)state.highlight=0})
}
function tip(text,duration=3){
  state.tip=text;untilTip=now()+duration;info()
}
function change(n,spoken=true){
  const v=max(0,min(40,n));if(state.won||v===state.value)return;
  changedFrom=state.value;state.level.value=v;state.highlight=0;
  state.change=now();state.impact=now();state.tip='';
  if(state.mode<3)markDecade(changedFrom,v);
  if(state.mode===9&&v<changedFrom)duckTrim(v);
  if(state.mode===10&&v<changedFrom)acornTrim();
  if(state.mode===11&&v<changedFrom)candyTrim();
  if(state.mode===12&&v<changedFrom)gardenTrim();
  if(state.mode===13&&v<changedFrom)pizzaTrim();
  if(state.mode===14&&v<changedFrom)beadsTrim();
  if(v<changedFrom&&(state.mode===16||state.level.flavours))scoopTrim(v);
  if(state.mode===15&&v<changedFrom)rainTrim();
  if(v<changedFrom&&(state.mode===17||state.level.seals))postTrim(v);
  if(state.mode===21&&v<changedFrom)capsuleTrim(v);
  if(state.mode===20&&v<changedFrom)pondTrim(v);
  if(state.mode===18&&v<changedFrom)fanTrim(v);
  if(v<changedFrom&&(state.mode===19||state.level.notes))pianoTrim(v);
  // Piano notes already sound on key down and when sliding to a new key.
  if(state.mode!==19||v<changedFrom)sound.fx(v<changedFrom?'pop':modes[state.mode],(v-1)%10+1);
  save();info();
  if(spoken)speakValue()
}
function speakValue(){
  const n=state.value;
  if(!n){sound.queue('more');return}
  const words=['n'+n];
  if(n===state.target)words.push(tapCue());
  if(n>state.target&&changedFrom<=state.target)words.push('minus');
  sound.queue(words)
}
function tapCue(){
  return ['tapWhale','tapBee','tapRabbit',null,'tapRabbit',null,'tapFlag','tapWhale','tapRabbit','tapWhale','tapSquirrel','tapBear','tapHedge','tapRabbit','tapBear','tapRabbit','tapBear','tapFlag','tapFlag','tapFlag','tapFlag','tapFlag'][state.mode]
}
function tooLarge(){
  if(state.value>state.target){
    tip('화살표로 덜어 봐!');sound.queue('less')
  }else if(state.value===state.target){
    tip(petNames[state.mode]+' 톡!');sound.queue(tapCue())
  }else if(state.mode===0){
    tip('한 마리씩 쏙!');sound.queue('more')
  }else{
    tip('하나씩 꾹!');sound.queue('bellows')
  }
}
function pump(){
  if(gesture?.id!=='pump'||state.won||state.value>=40)return;
  change(state.value+1);
  // Give the child a beat to let go. Five strokes per squeeze, even past the goal.
  gesture.amount++;
  if(state.value<40&&gesture.amount<5)
    holdTimer=setTimeout(pump,state.value===state.target?1250:state.value%5===0?910:465)
}
function sweep(x){
  const v=boxes.vine,g=gesture;
  const f=clamp((x-v.x)/v.w+.5);
  if(!g.begun){
    if(f>.30+1e-6)return;
    g.begun=true
  }
  if(g.amount>=2)g.crossed=true;
  const n=min(40-g.base,max(g.crossed?0:1,Math.round(f*10)));
  if(g.amount===n)return;
  const prev=state.value;
  g.amount=n;g.called=null;change(g.base+n,false);
  const landmark=floor(state.value/5)*5;
  if(landmark>prev&&landmark<state.value)sound.fx(landmark%10?'half':'ten');
  if(state.value===state.target||state.value===40||landmark>prev){
    g.called=state.value===state.target?state.value:landmark;
    if(g.called===state.target&&state.value===state.target)speakValue();
    else sound.queue('n'+g.called)
  }
}
function trySky(id){
  const n=state.skies[id==='leftSky'?0:1];
  sound.fx('star',(n-1)%10+1);
  state.pick=id;state.impact=now();state.highlight=0;
  if(n===state.target){check(n);return}
  // Light the chosen card on actual audio starts, including silent play.
  // A new choice supersedes the pending count at the next word boundary.
  const steps=countSteps(n);
  tip('같이 세어 보자!',2);
  sound.count(['count',...steps.map(j=>'n'+j)],i=>{
    if(state.won)return;
    state.highlight=steps[i-1]||0;
    if(i)tip((id==='leftSky'?'왼쪽':'오른쪽')+'  ·  '+state.highlight+'개',3)
  },()=>{
    if(state.won)return;
    state.highlight=0;
    tip('달님에게 다시 쏙!',1.5)
  })
}
function check(answer=state.value){
  if(state.won)return;
  // Cancel the help sequence, including its silent timers and pending loads.
  // A normal last number from a pump or tray must still finish before cheering.
  if(state.mute||state.highlight||sound.counting)sound.stop();
  state.impact=now();state.highlight=0;
  if(answer!==state.target){
    const over=answer>state.target;
    tip(over?(state.mode===6?jumpBackHint:state.mode===7?popBackHint:'화살표로 덜어 봐!'):'조금 더 모아 볼까?',2);
    sound.queue(over?'less':'more');
    return
  }
  state.won=true;wonAt=now();state.tip='';
  const n=state.target,lvl=state.level;
  lvl.done.push(n);
  if(!data.played.includes(state.mode))data.played.push(state.mode);
  const total=state.count;
  if(total%3===0||total===10){
    const id=4*data.stage+(total===10?4:total/3);
    let pageIndex=data.pictures.findIndex(p=>p.id===id);
    const repeat=pageIndex!==-1;
    if(!repeat){
      data.pictures.push({id,dots:[],n,mode:state.mode});pageIndex=data.pictures.length-1
    }
    data.prize={repeat,index:pageIndex,mode:state.mode,amount:total,stage:data.stage};
    if(total===10&&!data.stage&&!data.unlocked)data.sailPending=true;
    if(total===10){data.unlocked=true;data.cycles[data.stage]++}
  }
  data.seen=[n,total];save();info();
  sound.fx(state.mode===4?'whistle':'win');
  if(state.mode===19)pianoEncore();
  const stamp=wonAt;
  const afterSpeech=()=>{
    if(state.won&&wonAt===stamp){
      clearTimeout(winTimer);
      winTimer=setTimeout(finish,max(0,2150-1000*(now()-stamp)))
    }
  };
  if(state.mute)afterSpeech();
  else sound.queueWin('n'+n,total===10?'done':total%2?'go':'fly',afterSpeech)
}
function advance(){
  if(!data.seen.length)return;
  const [n,k]=data.seen;data.seen=[];delete state.level.skies;delete state.level.peek;delete state.level.flavours;delete state.level.seals;delete state.level.notes;
  if(k===10){
    if(!data.stage)data.stage=1
  }else{
    state.level.target=drawNumber(data.stage,state.level.done);
    state.level.value=data.stage?20:10
  }
  save()
}
function finish(){
  clearTimeout(winTimer);advance();
  if(data.prize){
    state.page=data.prize.index;state.mode=data.prize.mode;
    switchTo('gift');sound.fx('gift');
    sound.say(prizeVoice())
  }else play(state.mode)
}
function prizeVoice(){
  return !data.prize.repeat&&data.prize.amount===10&&!data.prize.stage?['next','parcel']:'parcel'
}
function book(){
  state.page=data.pictures.length-1;switchTo('book');sound.say(data.pictures[state.page].dots.length>=2?'music':'stick')
}
const rewards=['bird','sheep','leaf','rainbow','moon','bee','rabbit','whale'];
function decorate(x,y){
  const b=boxes.stick,dots=data.pictures[state.page].dots;
  const u=clamp((x-b.x)/(b.w-42)+.5),v=clamp((y-b.y)/(b.h-125)+.5);
  const near=d=>Math.hypot((d[0]-u)*(b.w-42),(d[1]-v)*(b.h-125))<29;
  const found=dots.findLastIndex(near);
  if(albumPlay(x,y,dots,found)){albumButton();return}
  if(albumTap(x,y))return;
  const earned=data.pictures.filter(p=>p.id>0);
  // Preserve sticker IDs from older saves. A first train win also unlocks
  // stickers on the cover before the first three-round gift.
  const friends=earned.reverse().map(p=>4+p.id);
  if(data.played.includes(4))friends.unshift(13,14);
  if(data.played.includes(5))friends.unshift(15);
  if(data.played.includes(6))friends.unshift(16);
  if(data.played.includes(7))friends.unshift(17);
  if(data.played.includes(8))friends.unshift(18);
  // From duck onwards each toy has one sticker, always ten above its ID.
  for(let i=9;i<gameCount;i++)if(data.played.includes(i))friends.unshift(i+10);
  const slot=dots.length;
  const type=friends.length&&slot%3===0?friends[floor(slot/3)%friends.length]:floor(Math.random()*5);
  dots.push([u,v,type]);gesture.amount++;
  if(dots.length>60)dots.shift();
  albumButton();
  state.impact=now();state.dance={index:dots.length-1,page:state.page,at:now()};
  sound.fx('sticker',dots.length%10);save()
}
function home(){
  clearTimeout(winTimer);advance();
  if(state.screen==='gift'){data.prize=null;returnMode=null}
  const firstCrossing=data.sailPending&&data.stage&&!data.prize;
  if(firstCrossing)delete data.sailPending;
  save();switchTo('home',state.won);
  if(firstCrossing&&!reduce.matches){
    state.sailing=startedAt;sound.fx('glide')
  }
}
// A tap on the collection is always safe. Commit a deliberate downward
// stroke only on release. Pulling back or cancelling keeps the collection.
function canSweepAway(){
  return state.mode<3&&state.value>state.target&&!state.won
}
function takeAway(g){
  const dy=g.y-g.y0;
  if(!canSweepAway()||dy<54||dy<abs(g.x-g.x0)*1.2)return 0;
  return dy>=122&&state.value-state.target>=5?5:1
}
function suggestions(visibleOnly=false){
  const options=modes.slice(0,gameCount).map((_,i)=>i)
    .filter(i=>i!==lastGame&&(!visibleOnly||boxes[modes[i]]));
  const fresh=options.filter(i=>!data.played.includes(i));
  return fresh.length?fresh:options
}
// The chest visits unfinished toys, starting at the far end of the map.
// Its clock never consumes a random draw or changes the child's progress.
function chestGuest(){
  if(reduce.matches||data.prize||state.screen!=='home')return null;
  const age=sec-startedAt-.24,phase=age%4;
  if(age<0||phase>=1.55)return null;
  const pool=suggestions();
  if(!pool.length||data.played.includes(pool[0]))return null;
  const i=pool[pool.length-1-floor(age/4)%pool.length];
  return {i,lift:ease(clamp(min(phase,1.55-phase)/.35)),tilt:sin(phase*8)}
}
// advance() switches stages before opening the gift. The gift remembers
// the completed round even when the new stage has no wins yet.
function finishedIsland(){return state.count===10||data.prize?.amount===10}
function continueLabel(){return finishedIsland()?'숫자섬으로':'계속 놀기'}
function action(id,g){
  if(id==='sound'){
    data.mute=!data.mute;sound.stop();state.highlight=0;state.tip='';save();info();
    if(state.won){clearTimeout(winTimer);winTimer=setTimeout(finish,max(50,2150-1000*(now()-wonAt)))}
    if(!data.mute){if(state.screen==='play'&&!state.won)tell();else sound.fx('sticker')}
    return
  }
  if(id==='home'||id==='back'){home();return}
  if(state.won)return;
  if(state.screen==='home'&&id==='flip'){
    turnShelf(1);
    return
  }
  const surprise=state.screen==='home'&&id==='surprise';
  if(surprise){
    const pool=suggestions();
    id=modes[pool.includes(g?.guest?.i)?g.guest.i:pool[floor(Math.random()*pool.length)]];
    sound.fx('gift')
  }
  if(data.prize&&state.screen==='home'&&(id==='book'||modes.includes(id)||id==='stage')){
    returnMode=modes.includes(id)?modes.indexOf(id):null;
    return finish()
  }
  if(modes.includes(id)&&modes.indexOf(id)<gameCount){
    play(modes.indexOf(id));
    if(surprise)state.surprise=startedAt;
    return
  }
  if(id.startsWith('theme')){
    titleWave(Number(id.at(-1)));data.theme=Number(id.at(-1));save();layout();sound.fx('sticker');return
  }
  switch(id){
    case 'progress':break;
    case 'stage':state.sailing=0;data.stage=1-data.stage;save();layout();break;
    case 'book':book();break;
    case 'parade':paradeStart();albumButton();break;
    case 'concert':concert();break;
    case 'prev':case 'next':
      paradeStop();albumSong=null;
      state.page=(state.page+(id==='next'?1:-1)+data.pictures.length)%data.pictures.length;
      startedAt=now();albumButton();break;
    case 'erase':albumSong=null;data.pictures[state.page].dots.pop();albumButton();sound.fx('pop');save();break;
    case 'continue':
      if(finishedIsland()){home();break}
      data.prize=null;save();play(returnMode??state.mode);returnMode=null;
      break;
    case 'parcel':
      if(g.fired)break;
      if(!state.unwrapped)state.parcelTug=parcelPull(g);
      openParcel();break;
    case 'capsuleTen':case 'capsuleOne':case 'capsuleTray':capsuleAction(g);break;
    case 'pondTen':case 'pondOne':case 'pondTray':pondAction(g);break;
    case 'pianoTen':case 'pianoOne':case 'pianoMi':case 'pianoSol':case 'pianoTray':pianoAction(g);break;
    case 'fanOne':case 'fanTen':case 'fanTray':fanAction(g);break;
    case 'postOne':case 'postTen':case 'postTray':postAction(g);break;
    case 'scoopOne':case 'scoopTen':case 'scoopTray':scoopAction(g);break;
    case 'rainOne':case 'rainTen':case 'rainTray':rainAction(g);break;
    case 'beadsOne':case 'beadsTen':case 'beadsTray':case 'beadsBow':beadsAction(g);break;
    case 'pizzaOne':case 'pizzaTen':case 'pizzaTray':pizzaAction(g);break;
    case 'gardenOne':case 'gardenTen':case 'gardenBed':gardenAction(g);break;
    case 'candyOne':case 'candyTen':case 'candyTray':candyAction(g);break;
    case 'acornOne':case 'acornTen':case 'acornShelf':acornAction(id,g);break;
    case 'cakeOne':case 'cakeTen':case 'cakeStack':cakeAction(id,g);break;
    case 'popBoard':popAction(id,g);break;
    case 'target':state.highlight=0;tell();break;
    case 'count':assist();break;
    case 'friend':if(state.choosing){state.impact=now();tell()}else check();break;
    case 'leftSky':case 'rightSky':{
      const moon=boxes.friend;
      if(g.moved&&(abs(g.x-moon.x)>moon.w/2+52||abs(g.y-moon.y)>moon.h/2+54)){
        tip('달님한테 쏙!',1.7);sound.fx('star',3)
      }else trySky(id);
      break
    }
    case 'pile':{
      const remove=takeAway(g);
      state.highlight=0;
      if(remove){
        state.scatter={amount:remove,x:g.x,y:g.y,at:now()};
        change(state.value-remove)
      }else if(state.value)sound.queue('n'+state.value);
      break
    }
    case 'minus':
      if(state.mode===7&&state.value){popChange(state.value-1);speakValue()}
      else change(state.value-1);
      break;
    case 'peekTree':case 'peek0':case 'peek1':case 'peek2':peekAction(id,g);break;
    case 'jumpTen':case 'jumpOne':case 'jumpPond':jumpAction(id,g);break;
    case 'trainCar':case 'trainWheel':trainAction(id,g);break;
    case 'bundle':
      if(state.value<=30)change(state.value+10);
      else tooLarge()
      break;
    case 'ten':case 'five':case 'one':{
      let a=boxes.friend,b=boxes.pile;
      const near=box=>abs(g.x-box.x)<box.w/2+45&&abs(g.y-box.y)<box.h/2+46;
      if(g.moved&&!near(a)&&!near(b)){tip('고래에게 쏙!');sound.queue('give');break}
      let amount=id==='ten'?10:id==='five'?5:1;
      if(state.value+amount<=40)change(state.value+amount);
      else tooLarge()
      break
    }
    case 'vine':
      if(!g.begun){tip('왼쪽부터 쓱!');sound.queue('sprout');break}
      if(g.base===40){tooLarge();break}
      if(g.amount)state.bloom={time:now(),amount:g.amount,base:g.base};
      if(g.called!==state.value)speakValue();
      break
  }
}
function pos(e){
  const b=page.getBoundingClientRect();
  return {x:(e.clientX-b.left)/scale,y:(e.clientY-b.top)/scale}
}
function bounce(x,y,id='sky'){
  if(finaleTap(x,y)||id==='sky'&&(catchPlane(x,y)||catchSun(x,y)||catchTitle(x,y)||catchSkyPop(x,y)))return;
  if(id==='sky'&&state.screen==='book'&&!state.page&&!boxes.parade&&data.played.length&&
      abs(x-L)<=183&&y>=90&&y<=(wide?H:boxes.stick.y-boxes.stick.h/2)){
    // The entire strip responds, even before the parade has opened.
    state.encore={id:0,at:now(),opened:startedAt};
    sound.fx('chime',x<L?3:5);return
  }
  state.bump={x,y,time:now(),id};
  if(id==='sky'&&state.screen==='home'&&y>89&&y<(wide?H:topY)&&(!wide||x<2*L)){
    state.bump.side=x<L-69?-1:x>L+69?1:0;
    if(catchTwilight(x,y))return;
    sound.fx(['flower','fish','star'][state.bump.side+1],3+state.bump.side*2);
    return
  }
  sound.fx(id==='pile'?modes[state.mode]:id==='sky'?'sticker':'star',1+floor(clamp(x/W)*8))
}
function start(id,x,y,pointer){
  if(gesture||!id||!boxes[id]||(state.won&&!['home','sound'].includes(id)))return;
  sound.open();
  if(state.mode===19)pianoSong=null;
  gesture={id,x,y,x0:x,y0:y,pointer,base:state.value,amount:0,moved:false};
  if(id==='surprise')gesture.guest=chestGuest();
  if(id==='parcel'&&finaleTap(x,y)){
    gesture.fired=true;
    state.parcelHop=now()
  }
  else if(id==='pile')bounce(x,y,id);
  else if(id==='pump'){
    if(state.value>=40)tooLarge();
    else pump()
  }
  else if(id==='vine'){state.bloom=null;sweep(x)}
  else if(id==='stick'){paradeStop();albumSong=null;albumButton();decorate(x,y)}
  else if(id==='popBoard')popStart(gesture);
  else if(id==='progress'){state.pulseAt=now();state.pulseNote=-1;progressNotes(state.pulseAt)}
  else if(state.screen==='play'&&id.startsWith('capsule'))capsuleStart(gesture);
  else if(state.screen==='play'&&id.startsWith('pond'))pondStart(gesture);
  else if(state.screen==='play'&&id.startsWith('piano'))pianoStart(gesture);
  else if(state.screen==='play'&&id.startsWith('fan'))fanStart(gesture);
  else if(state.screen==='play'&&id.startsWith('post'))postStart(gesture);
  else if(state.screen==='play'&&id.startsWith('scoop'))scoopStart(gesture);
  else if(state.screen==='play'&&id.startsWith('rain'))rainStart(gesture);
  else if(state.screen==='play'&&id.startsWith('beads'))beadsStart(gesture);
  else if(state.screen==='play'&&id.startsWith('pizza'))pizzaStart(gesture);
  else if(state.screen==='play'&&id.startsWith('garden'))gardenStart(gesture);
  else if(state.screen==='play'&&id.startsWith('candy'))candyStart(gesture);
  else if(state.screen==='play'&&id.startsWith('acorn'))acornStart(gesture);
  else if(state.screen==='play'&&id.startsWith('duck'))duckStart(gesture);
  else if(state.screen==='play'&&id.startsWith('cake'))cakeStart(gesture);
  else if(/^peek(?:[0-2]|Tree)$/.test(id))peekStart(gesture);
  else if(id==='trainCar'||id==='trainWheel')trainStart(gesture);
  else if(id!=='concert')sound.fx('paper');
  return true
}
function move(id,{x,y}){
  const g=gesture;if(!g||g.pointer!==id)return;
  g.x=x;g.y=y;
  // Keep a 22 CSS-pixel tap on the smallest landscape phone, too.
  const slack=g.id==='trainWheel'?max(22,22/scale)+1e-4:
    ['leftSky','rightSky','ten','five','one','trainCar','jumpTen','jumpOne','jumpPond','cakeOne','cakeTen','cakeStack'].includes(g.id)?22:9;
  if(Math.hypot(x-g.x0,y-g.y0)>slack)g.moved=true;
  glitterMove(g);
  if(g.id==='vine')sweep(x);
  if(g.id==='stick')decorate(x,y);
  if(g.id==='popBoard')popMove(g);
  if(state.screen==='play'&&g.id.startsWith('capsule'))capsuleMove(g);
  if(state.screen==='play'&&g.id.startsWith('pond'))pondMove(g);
  if(state.screen==='play'&&g.id.startsWith('piano'))pianoMove(g);
  if(state.screen==='play'&&g.id.startsWith('fan'))fanMove(g);
  if(state.screen==='play'&&g.id.startsWith('post'))postMove(g);
  if(state.screen==='play'&&g.id.startsWith('scoop'))scoopMove(g);
  if(state.screen==='play'&&g.id.startsWith('rain'))rainMove(g);
  if(state.screen==='play'&&g.id.startsWith('beads'))beadsMove(g);
  if(state.screen==='play'&&g.id.startsWith('pizza'))pizzaMove(g);
  if(state.screen==='play'&&g.id.startsWith('garden'))gardenMove(g);
  if(state.screen==='play'&&g.id.startsWith('candy'))candyMove(g);
  if(state.screen==='play'&&g.id.startsWith('acorn'))acornMove(g);
  if(state.screen==='play'&&g.id.startsWith('duck'))duckMove(g);
  if(state.screen==='play'&&g.id.startsWith('cake'))cakeMove(g);
  if(/^peek(?:[0-2]|Tree)$/.test(g.id))peekMove(g);
  if(g.id==='trainCar'||g.id==='trainWheel')trainMove(g)
}
nav.addEventListener('touchend',sound.open,{passive:true});
nav.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const p=pos(e);
  // Mobile browsers can redirect a tap just below the header to a nearby button.
  if((e.target===nav||titleKey(p.x,p.y)>=0)&&!gesture&&!state.won){
    if(onStamp(p.x,p.y)&&start('stick',p.x,p.y,e.pointerId)){
      nav.setPointerCapture(e.pointerId);return
    }
    sound.open();bounce(p.x,p.y);return
  }
  if(start(e.target.id,p.x,p.y,e.pointerId))e.target.setPointerCapture(e.pointerId)
});
nav.addEventListener('pointermove',e=>move(e.pointerId,pos(e)));
nav.addEventListener('pointerup',e=>{
  if(!gesture||gesture.pointer!==e.pointerId)return;
  sound.open();move(e.pointerId,pos(e));const g=gesture,b=boxes[g.id];cancel(true);
  if(state.screen==='home'&&modes.includes(g.id)){
    const dx=g.x-g.x0;
    // A page turn that finishes on a second toy must never pick either one.
    if(abs(dx)>=62&&abs(dx)>abs(g.y-g.y0)*1.4){
      if(dx<0?state.shelf<pageCount-1:state.shelf>0)turnShelf(dx<0?1:-1);
      return
    }
  }
  if(['capsuleTen','capsuleOne','capsuleTray','pondTen','pondOne','pondTray','pianoTen','pianoOne','pianoMi','pianoSol','pianoTray','fanTen','fanOne','fanTray','postTen','postOne','postTray','scoopTen','scoopOne','scoopTray','rainTen','rainOne','rainTray','beadsTen','beadsOne','beadsTray','beadsBow','pizzaTen','pizzaOne','pizzaTray','gardenOne','gardenTen','gardenBed','candyOne','candyTen','candyTray','acornOne','acornTen','acornShelf','cakeTen','cakeOne','cakeStack','popBoard','parcel','pile','vine','pump','one','five','ten','stick','leftSky','rightSky','trainCar','trainWheel','jumpTen','jumpOne','jumpPond','peek0','peek1','peek2','peekTree'].includes(g.id)||abs(g.x-b.x)<=b.w/2+12&&abs(g.y-b.y)<=b.h/2+12)action(g.id,g)
});
for(const ev of ['pointercancel','lostpointercapture'])nav.addEventListener(ev,e=>{if(e.pointerId===gesture?.pointer)cancel()});
nav.addEventListener('click',e=>{
  if(e.detail||!e.target.id)return;
  const b=boxes[e.target.id];
  if(start(e.target.id,b.x-(e.target.id==='vine'?b.w*.46:0),b.y,'key')){const g=gesture;cancel();action(g.id,g)}
});
window.addEventListener('resize',()=>{if(ready){cancel();layout()}});
window.addEventListener('blur',cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();pianoSong=null;pondClearBells();sound.stop();state.highlight=0;if(state.won)finish()}});

// A single playhead avoids queued callbacks after leaving the screen.
function progressNotes(at){
  if(state.pulseAt==null)return -1;
  const elapsed=at-state.pulseAt;
  if(elapsed>1.04){state.pulseAt=null;return -1}
  const beat=floor(elapsed/.23);
  if(beat>=0&&beat<3&&beat>state.pulseNote){
    state.pulseNote=beat;sound.fx('chime',[1,3,5][beat])
  }
  return elapsed
}
