'use strict';

// Drop a whole layer or a single berry. Only berries on the cake are
// countable. The two handles above the plate carry numbers and arrows.
function cakeLayout(){
  const h=wide?H-180:min(221,103+(H-622)*.45);
  const top=wide?0:180+h,strip=min(123,92+.09*(H-top-339));
  hot('target','모을 딸기 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','토끼를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','딸기 하나 빼기',L+146,135+h,90,90);
  hot('cakeTen','딸기 열 개, 아래로 당기거나 톡!',R-94,top+strip/2,184,strip);
  hot('cakeOne','딸기 한 개, 아래로 당기거나 톡!',R+94,top+strip/2,184,strip);
  hot('cakeStack','케이크 위 딸기 같이 세기',R,(H+top+strip)/2,380,H-top-strip)
}
function cakeStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  sound.fx(g.id==='cakeStack'?'chime':'paper',1+floor(state.value/10));
  g.pull=0
}
function cakeMove(g){
  if(g.id==='cakeStack')return;
  g.pull=clamp((g.y-g.y0)/82)
}
let cakeBell;
function cakeLanding(from,to){
  const ten=floor(to/10)>floor(from/10);
  if(!ten&&floor(to/5)===floor(from/5))return;
  // A split layer gets one candle bell, even if the last berry ends on 5.
  // A quick undo or a trip home must not ring a stale bell.
  clearTimeout(cakeBell);
  if(state.mute)return;
  const scene=startedAt,mark=to-to%(ten?10:5);
  const ring=()=>{
    if(startedAt===scene&&!document.hidden&&state.value>=mark)sound.fx(ten?'ten':'half')
  };
  // The bell sample has 43 ms of pickup before its first note.
  if(reduce.matches)ring();
  else cakeBell=setTimeout(ring,247)
}
function cakeAction(id,g){
  if(id==='cakeStack'){state.impact=now();assist();return}
  const dy=g.y-g.y0,dx=g.x-g.x0;
  if(Math.hypot(dx,dy)>max(22,22/scale)+.001&&(dy<32||dy<abs(dx)*.45)){
    tip('아래로 쿵!',1.5);sound.queue('cake');return
  }
  const amount=id==='cakeTen'?10:1;
  if(state.value+amount>40){
    if(state.value>state.target){tip('화살표로 덜어 봐!');sound.queue('less')}
    else if(state.value===state.target){tip('토끼를 톡!');sound.queue('tapRabbit')}
    else{tip('하나씩 쿵!');sound.queue('more')}
    return
  }
  const from=state.value;
  change(from+amount);
  cakeLanding(from,state.value)
}

function cakeFruit(){
  const glue=state.theme===2;
  return memo('cake-fruit'+glue,()=>cut(60,68,
    [[2,29],[5,20],[13,14],[19,12],[11,3],[25,6],[29,0],[34,8],[48,2],
     [42,13],[52,18],[58,27],[57,37],[52,48],[42,59],[30,67],[18,60],[7,47]],
    '#fc1647',.64,1.9,p=>{
      stroke(p,'M9 43Q34 75 57 30L48 62L30 69','#cb1254',9);
      for(const [x,y] of [[12,34],[24,32],[37,32],[49,34],[19,44],[31,45],[43,43],[29,55]])
        dot(p,x,y,1.85,'#fff789',3.1);
      stroke(p,'M10 27Q12 22 16 22','#ffbcad',5);
      p.fillStyle='#008868';
      p.fill(pathOf([[0,1],[65,0],[51,13],[52,23],[35,18],[30,28],[23,18],[10,22]]));
      stroke(p,'M18 8L30 15L41 9M30 14L30 4','#8fed40',5);
      if(glue)pearl(p,60,68,true)
    }))
}
function cakeIcon(x,y,width){
  withPose(x,y,3*bob(1),width/136,()=>{
    place(tile(129,11,'#009fae',5),0,54,0,1,4);
    place(tile(112,60,'#ffae25',14),0,21,0,1,4);
    stroke(ctx,'M-55 29H55','#fe4074',10);
    const cream=memo('cake-icon-icing',()=>cut(116,31,
      [[0,8],[8,1],[103,1],[115,7],[115,21],[106,26],[98,20],[90,19],[82,29],
       [73,28],[64,21],[56,21],[42,30],[32,26],[24,19],[11,24],[2,21]],white,.73,1.6));
    place(cream,0,4,0,1,3);
    const y=-28+3*bob(2);
    place(cakeFruit(),0,y,0,1.17,5);
    for(const d of [-1,1]){
      twinkle(47*d,y,d,1.7);
      dot(ctx,12*d,y+5,3.4,ink,4.5)
    }
    stroke(ctx,'M-6 '+(y+14)+'q6 8 12 0',ink,4)
  })
}

// A layer grows from the plate up, in two groups of five. On a +10
// starting from a partial layer, the ten new berries share one offset.
// They never go through an existing berry in the same column.
function cakeFrame(){
  const b=boxes.cakeStack,top=b.y-b.h/2;
  const pitch=min(80,(b.h-77)/4),base=H-56-pitch/2;
  const rows=Math.ceil(state.value/10);
  const age=sec-state.change;
  const adding=!reduce.matches&&state.change>0&&age<.85&&state.value>changedFrom;
  const u=adding?clamp(age/.29):1;
  const spring=adding?clamp((age-.29)/.54):1;
  const bounce=sin(spring*TAU*1.65)*(1-spring)**2;
  const drop=adding?(base-(rows-1)*pitch-top-max(24,pitch/2+3))*(1-u*u):0;
  const sway=reduce.matches?0:2.2*hop();
  return {base,pitch,top,drop,bounce,adding,sway}
}
function cakePieces(frame=cakeFrame()){
  const {base,pitch,drop,bounce,adding,sway}=frame;
  return Array.from({length:Math.ceil(state.value/10)},(_,j)=>
    Array.from({length:min(10,state.value-j*10)},(_,i)=>{
      const index=10*j+i+1,falling=adding&&index>changedFrom;
      const cheer=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt-.058*i-.11*j)/.51)):0;
      const x=R+31*(i-4.5)+(i<5?-17:17);
      const y=base-j*pitch-2+(falling?-drop+4*bounce:0)-sway-4*cheer;
      return {x,y,index,width:26,height:29-4*bounce+2*cheer,cheer}
    }))
}
function cakeBerry(p){
  const {x,y,index,width,height,cheer}=p;
  const h=state.highlight;
  const lit=h===index||h>0&&h%10===0&&h-10<index&&index<=h;
  if(lit){
    dot(ctx,x,y,16,navy,18);
    dot(ctx,x,y,14,gold,16)
  }
  place(cakeFruit(),x,y,bob(index)*4+cheer*7,width/60,4,.27,height/68);
  if(lit||cheer>.3)twinkle(x+9,y-12,index,1.1)
}
function cakeLayer(j,x,y,pitch,bounce){
  const k=(state.round+j+4)%4,glue=state.theme===2;
  const sponge=memo('cake-tier'+k+glue,()=>cut(352,58,box(352,58,12),
    ['#ffb32b','#f88dce','#3fe5c0','#b591ff'][k],.88,1.9,p=>{
      stroke(p,'M0 43H352',['#f65e1a','#bd2887','#008e9b','#7545d8'][k],10);
      seam(p,'M3 44H349','#fffbcc',2,[3,5]);
      for(let i=0;i<14;i++)dot(p,13+25*i,6,14,white,15+7*sin(i*4));
      stroke(p,'M0 5H352',white,16);
      const edge=p.createLinearGradient(0,0,352,0);
      edge.addColorStop(0,'#79072a37');edge.addColorStop(.1,'#ffffff00');
      edge.addColorStop(.84,'#ffffff00');edge.addColorStop(1,'#79072a42');
      p.fillStyle=edge;p.fillRect(0,0,352,58);
      if(glue)pearl(p,352,58,false)
    }));
  place(sponge,x,y,0,1.02-.014*j+.016*bounce,4,.26,(pitch+1)*(1-.105*bounce)/58)
}
function cakeCandle(j,x,y){
  const age=sec-state.change;
  const arrive=!reduce.matches&&state.change&&changedFrom<(j+1)*10&&age<.73;
  const fire=arrive?ease((age-.25)/.37):1;
  withPose(x,y,0,1,()=>{
    const stick=memo('cake-wick',()=>cut(13,22,box(13,22,3),'#1165d8',.41,.93,p=>{
      stroke(p,'M-1 8L14 1M-1 17L14 10M-1 26L14 19',white,4)
    }));
    place(stick,0,7,0,1,2);
    if(!fire)return;
    const flame=memo('cake-flame',()=>cut(17,21,
      [[0,14],[3,8],[6,6],[8,0],[15,9],[17,15],[14,19],[8,21],[3,19]],
      '#ff7a08',.37,1.35,p=>dot(p,9,13,4.4,'#fff246',6.2)));
    withPose(bob(j)*1.2,-11,9*bob(j+4),fire,()=>{
      dot(ctx,0,0,14,'#ffd33574');
      place(flame,0,0,0,1,2,.24,.86+.12*bob(2*j));
      if(state.won||arrive)twinkle(9,-4,2*j,1.1)
    })
  })
}
// Each candle sends up one shooting star. Fly behind the fruit, then
// burst in the space vacated by the handles above the highest layer.
function cakeFireworks(j,x,y){
  const k=clamp((sec-wonAt-.20*j)/1.25);
  if(k===0||k===1)return;
  const side=j%2?-1:1;
  const a=clamp(k/.4),b=clamp((k-.4)/.6);
  const fx=x+side*(j<2?114:70),fy=boxes.cakeTen.y;
  if(b)return {j,fx,fy,b};
  for(let i=4;i>=0;i--){
    const u=a-.047*i;
    if(u<=0)continue;
    const xx=x+(fx-x)*u+side*33*sin(PI*u);
    const yy=y+(fy-y)*(1-(1-u)**2);
    place(i?spark:prizeStar,xx,yy,260*u,1.63-.29*i,2)
  }
}
function cakeBurst({j,fx,fy,b}){
  const rise=ease(b),z=(1-b)*ease(b/.22);
  if(b<.54){
    const flash=sin(PI*b/.54);
    place(prizeStar,fx,fy,96*b,2.7*flash,2);
    twinkle(fx-13,fy-8,j,1.6*flash)
  }
  for(let i=0;i<16;i++){
    const theta=TAU*i/16+.18*j,r=rise*(i%2?.63:1);
    const dx=cos(theta)*r*68,dy=sin(theta)*r*(boxes.cakeTen.h/2-16)+8*b*b;
    place(i%4?scraps[(i+j)%6]:spark,fx+dx,fy+dy,i*36+191*b,1.68*z,1)
  }
}
function cakeTower(){
  const f=cakeFrame(),rows=beatRows(cakePieces(f));
  const {pitch,base,sway,bounce,drop,adding}=f;
  withPose(R,H-53,0,1,()=>{
    place(tile(366,13,'#063f95',6,turn(2)),0,0,0,1,4);
    place(tile(360,7,'#42e7ef',3),0,-5,0,1,1)
  });
  for(let j=0;j<rows.length;j++){
    const newTier=adding&&changedFrom<=j*10;
    const y=base-j*pitch-sway+(newTier?-drop+4*bounce:0);
    cakeLayer(j,R,y,pitch,bounce);
    if(rows[j].length===10)cakeCandle(j,R,y)
  }
  const blossoms=[];
  if(state.won&&!reduce.matches)for(let j=0;j<floor(state.value/10);j++){
    const burst=cakeFireworks(j,R,base-j*pitch-18);
    if(burst)blossoms.push(burst)
  }
  for(const row of rows)for(const p of row)cakeBerry(p);
  for(const burst of blossoms)cakeBurst(burst)
}
function cakeParty(){
  sky(['#56e7e5','#ffc087','#8dd3ff'][(state.round+3)%3]);
  for(let i=0;i<3;i++)ocean(['#ffd252','#ff7c80','#dc3670'][i],H-[154,115,87][i],t,i);
  grainLayer();
  withPose(L,88,0,1,()=>{
    const span=wide?W/4:max(206,W/2+12);
    stroke(ctx,'M-'+span+' 0Q0 52 '+span+' 0',white,3);
    for(let i=-4;i<=4;i++){
      const flag=memo('cake-flag'+(i+4),()=>cut(34,32,[[0,0],[34,0],[17,32]],chips[(i+4)%6],.59,1));
      place(flag,i*44,41-26*(i*44/span)**2,-i*3+5*bob(i),1,3)
    }
    if(wide)place(prizeStar,span,0,12,1.28,2)
  });
  if(state.won)confetti(wonAt,1.75)
}
function cakeBunny(){
  const a=boxes.target,b=boxes.friend,done=state.target===state.value;
  withPose(a.x,a.y,-3+bob(2),press('target')*min(1.08,a.h/148),()=>{
    place(tile(130,125,'#e61e60',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  const compact=b.h<175;
  withPose(b.x,b.y,0,press('friend')*min(1.04,b.h/184),()=>{
    withPose(0,compact?-17+2*bob()-4*hop():-21+4*bob()-10*hop(),3*bob(1),1,()=>{
      place(cloud[turn(0)],0,44,0,1.45,4);
      pic('rabbit',0,0,128+4*hop(),4*bob(3));
      for(const d of [-1,1]){
        twinkle(79*d,-27+10*bob(d),d,1.6);
        if(done)place(heartChip,65*d,4+9*bob(d),18*d,1.2)
      }
    });
    const y=compact?69:75;
    place(tile(163,40,done?gold:white,18,turn(1)),0,y,1,1,4);
    label(state.won?'생일 축하해!':done?'토끼를 톡!':'다 모으면 톡!',0,y,20,ink,144)
  });
  withPose(L-143,boxes.count.y,0,.92,()=>{
    place(prizeStar,0,0,9*bob(2),2.6);
    twinkle(-20,-12,0,1.25);twinkle(19,13,3,1.4)
  });
  countLabel()
}
function cakeHandle(id){
  const b=boxes[id],ten=id==='cakeTen',pull=held(id)?gesture.pull:0;
  const h=b.h-21,dy=pull*18;
  const fold=state.won&&!reduce.matches?ease((sec-wonAt)/.31):0;
  if(fold===1)return;
  withPose(b.x,b.y+dy,(ten?-1:1)*24*fold+1.5*bob(ten?0:1),press(id)*(1-fold),()=>{
    place(tile(168,86,ten?'#631966':'#014396',22,1),0,5,0,1,5,.25,h/86);
    place(tile(168,86,ten?'#f4297f':'#0084c8',22,turn(1),true),0,0,0,1,3,.28,h/86);
    label(ten?'+10':'+1',-19,-1,42,white,92);
    const arrow=memo('cake-arrow',()=>cut(37,42,
      [[10,0],[27,0],[27,20],[37,20],[19,42],[0,20],[10,20]],gold,.48,1.2));
    place(arrow,51,4*bob(1)+3*pull,0,.95,3)
  })
}
function cakeCue(){
  if(held('cakeTen')||held('cakeOne')){
    const x=max(R-158,min(R+158,gesture.x)),y=min(H-66,max(gesture.y,boxes.cakeTen.y));
    twinkle(x-16,y,0,1.56);twinkle(x+18,y-11,2,1.14);
    return
  }
  if(state.won||gesture||state.tip||state.highlight||reduce.matches)return;
  const age=sec-max(startedAt,state.impact)-1.9;
  if(age<0||age%4.3>1.24)return;
  const k=(age%4.3)/1.24,done=state.target===state.value,over=state.target<state.value;
  const b=done?boxes.friend:over?boxes.minus:age%8.6>4.3||!state.roomForTen?boxes.cakeOne:boxes.cakeTen;
  const x=b.x+(done?41:over?0:51),y=b.y+(done||over?5:54*k);
  withPose(x,y,-18,.76,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*k));
    dot(ctx,0,0,13,coral);dot(ctx,0,0,8,gold);
    const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  })
}
function cakePlay(){
  cakeParty();cakeBunny();cakeTower();
  cakeHandle('cakeTen');cakeHandle('cakeOne');
  const text=state.won?state.value+'개 완성!':state.tip||
    (state.value===state.target?'토끼를 톡!':state.value>state.target?'화살표로 덜어 봐!':'아래로 쿵!   톡 해도 돼!');
  place(tile(296,34,state.won?gold:white,16,turn(2)),R,H-24,0,1,3);
  label(text,R,H-24,19,navy,271);
  cakeCue();spray()
}
