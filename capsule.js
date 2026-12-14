'use strict';
// A ratchet winds as the finger turns. Only releasing the handle dispenses
// a batch. Each capsule opens inside its own cubby, never behind another one.
const capsuleBirth=[],capsuleEcho=[],capsuleBells=new Map();
let capsuleSpin=null;
function capsuleTrim(n){
  capsuleSpin=null;
  for(const a of [capsuleBirth,capsuleEcho])a.length=min(a.length,n);
  for(const [k,timer] of capsuleBells)if(k>n){
    clearTimeout(timer);capsuleBells.delete(k)
  }
}
function capsuleReset(){capsuleTrim(0)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)capsuleReset()});
function capsuleLayout(){
  const h=wide?H-180:min(201,117+.37*(H-622)),top=wide?8:180+h;
  const strip=min(134,96+.19*(H-top-325));
  hot('target','모을 캡슐 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','아기 곰 옆 노란 깃발을 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','캡슐 하나 빼기',L+106,135+h,90,90);
  hot('capsuleTray','캡슐을 쓸어 인형 연주하기',R,(H+top-strip-42)/2,380,H-top-strip-42);
  for(const big of [true,false])hot(big?'capsuleTen':'capsuleOne',
    '손잡이를 돌리거나 톡 눌러 캡슐 '+(big?'열 개':'한 개')+' 뽑기',
    R+(big?-94:94),H-42-strip/2,184,strip)
}
function capsuleBrush(g){
  const b=boxes.capsuleTray,r=min(3,floor(4*clamp((g.y-b.y)/b.h+.5)));
  const c=max(0,min(9,Math.round((g.x-R+(g.x<R?19:-19))/33+4.5)));
  if(g.row===r&&g.col===c)return;
  const from=g.row===r?g.col:c,at=now();
  g.hit=false;
  for(let j=min(from,c);j<=max(from,c);j++){
    const i=r*10+j;
    if(i<state.value){capsuleEcho[i]=at+.028*abs(j-from);g.hit=true}
  }
  if(g.hit&&at-(g.note??-1)>.085){sound.fx('bubble',c+1);g.note=at}
  g.row=r;g.col=c
}
function capsuleAngle(g){
  const b=boxes[g.id],x=g.x-b.x,y=g.y-b.y;
  return Math.hypot(x,y)<10?null:Math.atan2(y,x)
}
function capsuleStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='capsuleTray'){sound.fx('paper');return capsuleBrush(g)}
  g.turn=0;g.last=capsuleAngle(g);g.cancelled=false;g.tick=0;
  g.clicked=now();sound.fx('ratchet',1)
}
function capsuleMove(g){
  if(g.id==='capsuleTray')return capsuleBrush(g);
  const a=capsuleAngle(g);
  if(a!==null&&g.last!==null){
    const d=a-g.last,step=Math.atan2(sin(d),cos(d));
    // Crossing the central hub is not a half turn.
    if(abs(step)<2.68)g.turn+=step
  }
  g.last=a;
  const tick=floor(abs(g.turn)*6/PI+.01),at=now();
  if(g.tick!==tick&&at-g.clicked>.061){sound.fx('ratchet',tick%4+1);g.clicked=at}
  g.tick=tick;
  if(Math.hypot(g.x-g.x0,g.y-g.y0)>18||abs(g.turn)>=1)g.spun=true;
  g.cancelled=!!g.spun&&abs(g.turn)<1
}
function capsuleAction(g){
  if(g.id==='capsuleTray'||g.cancelled)return;
  const old=state.value,n=old+(g.id==='capsuleTen'?10:1);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('작은 손잡이를 톡!');sound.queue('more')}
    return
  }
  change(n);
  if(!reduce.matches)capsuleSpin={id:g.id,at:state.change,turn:g.turn};
  for(let i=old;i<n;i++){
    const k=i+1,delay=.041*(i-old);
    if(!reduce.matches)capsuleBirth[i]=state.change+delay;
    if(k%5)continue;
    const timer=setTimeout(()=>{
      capsuleBells.delete(k);
      if(!document.hidden&&state.screen==='play'&&modes[state.mode]==='capsule'&&state.value>=k)
        sound.fx(k%10?'half':'ten')
    },1000*(delay+.18));
    capsuleBells.set(k,timer)
  }
}
function capsuleLine(r){
  const b=boxes.capsuleTray,h=b.h/4;
  return {y:b.y+(r-1.5)*h,h:min(h,94)}
}
function capsulePieces(){
  const rows=[];
  for(let i=0;i<state.value;i++){
    const r=floor(i/10),b=capsuleLine(r),j=i%10,dir=j<5?1:-1;
    const u=reduce.matches?1:clamp((sec-(capsuleBirth[i]??-2))/.44);
    const echo=reduce.matches?0:sin(PI*clamp((sec-(capsuleEcho[i]??-2))/.55));
    const cheer=state.won&&!reduce.matches?abs(sin(TAU*clamp((sec-wonAt-.068*j-.06*r)/1.29))):0;
    const jump=state.highlight?0:max(cheer,echo,sin(PI*u)),w=min(27,b.h*.52);
    const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:state.highlight===10*(r+1));
    (rows[r]??=[]).push({index:i+1,box:r,lit,jump,open:ease((u-.29)*2.4),
      x:R+(j-4.5)*33-dir*(19+.90*sin(TAU*u)),
      y:b.y+b.h*(.041+.012*bob(i)-.069*jump),
      width:w,height:w*1.19,angle:1.7*bob(i+2)+3.4*dir*jump})
  }
  return rows
}

// A folded cup, a lid hinged along its back edge and one smiling paper face.
// The same toy remains inside its cup when the tray is strummed.
const capsuleDyes=['#ff3060','#7b3ddc','#008dad','#fb5d19'];
function capsuleCharm(x,y,w,kind,angle,open,jump,lit){
  const glue=state.theme===2,dye=capsuleDyes[kind];
  const face=memo('capsule-face'+kind+glue,()=>{
    const petals=Array.from({length:72},(_,i)=>{
      const a=i*TAU/72,s=38+6*cos(6*a);
      return [44+s*cos(a),44+s*sin(a)]
    });
    const shape=[star(44,47,46),heart(44,35,42),petals,
      [[1,9],[18,10],[44,22],[68,10],[87,9],[83,44],[87,75],[70,76],[44,64],[18,76],[2,75],[5,44]]][kind];
    return cut(88,88,shape,['#ffdc16','#ff6295','#82ee70','#64eafd'][kind],.68,3.4,p=>{
      if(glue)pearl(p,88,88,true);
      if(kind===3)dot(p,44,44,27,'#98fdff');
      for(const d of [-1,1]){
        dot(p,44+12*d,41,5,ink,7);dot(p,43+12*d,39,1.8,white);
        dot(p,44+20*d,51,5,'#ff6d66',3.8)
      }
      stroke(p,'M37 51Q44 60 51 51',ink,4)
    })
  });
  const cup=memo('capsule-cup'+kind+glue,()=>cut(100,48,
    [[0,1],[100,1],[96,17],[88,31],[73,42],[57,48],[39,47],[20,39],[7,24],[2,13]],dye,.53,2.9,p=>{
      stroke(p,'M2 4H100',white,6);stroke(p,'M8 20Q44 53 91 23','#4d184a55',8);
      dot(p,18,14,7,'#ffffff9c',4);
      if(glue)pearl(p,100,48,true)
    }));
  const lid=memo('capsule-lid'+kind+glue,()=>cut(100,52,
    [[0,52],[4,31],[14,15],[28,5],[51,0],[71,5],[86,16],[97,34],[100,52]],dye,.69,2.7,p=>{
      stroke(p,'M14 32Q22 14 40 11',white,7);dot(p,50,10,3,white);
      stroke(p,'M5 44H94','#ffffff75',8);
      if(glue)pearl(p,100,52,true)
    }));
  withPose(x,y,angle,w/104,()=>{
    if(lit){dot(ctx,0,0,61,ink,68);dot(ctx,0,0,57,gold,64)}
    // The lid rolls back before the charm peeks above the rim.
    if(open<1)place(lid,0,-19+26*open,0,1,2,.24,1-open);
    if(open>0)place(face,0,15-28*open-4*jump,7*jump,.34+.66*open,2);
    place(cup,0,30+4*open,0,1,4,.28,1-.18*open)
  })
}
function capsuleIcon(x,y,w){
  capsuleCharm(x,y,w,0,-8+5*bob(),1,.5,false);
  place(spark,x+w*.38,y-w*.34,14,w/83*(1+.18*bob(2)),0)
}
function capsuleDraw(p){
  capsuleCharm(p.x,p.y,p.width,(floor((p.index-1)/5)+state.round)%4,p.angle,p.open,p.jump,p.lit)
}
function capsuleTicket(x,y,z,on,r){
  withPose(x,y,3*bob(r),z,()=>{
    const ticket=memo('capsule-ticket'+on,()=>cut(32,40,
      [[0,0],[32,0],[32,15],[28,20],[32,25],[32,40],[0,40],[0,25],[4,20],[0,15]],on?gold:'#146388',.45,1.15,p=>{
        seam(p,'M3 6H29M3 34H29',white,1.6,[3,3])
      }));
    place(ticket,0,0,0,1,2);
    if(on)label('10',0,0,18,ink,23);
    else stroke(ctx,'M-7 0H7','#badbe8',3)
  })
}
function capsuleShelves(){
  const rows=beatRows(capsulePieces()),glue=state.theme===2;
  const rail=memo('capsule-rail'+glue,()=>cut(374,64,box(374,64,19),'#fa3260',.96,1.75,p=>{
    for(const x of [6,205]){
      p.save();p.translate(x,6);
      const well=pathOf(box(163,50,15));
      p.fillStyle='#074b77';p.fill(well);p.clip(well);
      stroke(p,'M-2 2H170','#053163',16);
      stroke(p,'M0 47H168','#00bbbc',13);
      stroke(p,'M1 42H169','#96ffeb',3);
      p.restore()
    }
    if(glue){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,56,374,8)}
    seam(p,'M14 60H360',cream,1.5,[4,4])
  }));
  for(let r=0;r<4;r++){
    const b=capsuleLine(r),at=capsuleBirth[r*10+9],row=rows[r]||[];
    const on=row.length===10&&(reduce.matches||at==null||sec>=at+.18);
    const pop=on&&!reduce.matches&&at!=null?sin(PI*clamp((sec-at-.18)/.41)):0;
    place(rail,R,b.y,0,1,4,.26,(b.h-5)/64);
    capsuleTicket(R,b.y,min(.92,b.h/72)*(1+.11*pop),on,r);
    for(const p of row)capsuleDraw(p)
  }
}
function capsuleKnob(big){
  const id=big?'capsuleTen':'capsuleOne',b=boxes[id],g=held(id)?gesture:null;
  const z=min(1.06,b.h/119),glue=state.theme===2;
  const spin=capsuleSpin?.id===id?capsuleSpin:null;
  const u=spin&&!reduce.matches?clamp((sec-spin.at)/.47):1;
  // Finish the current revolution so the handle never snaps back to its rest angle.
  const a=g?g.turn:u<1?spin.turn+ease(u)*((spin.turn<0?-TAU:TAU)-spin.turn%TAU):0;
  const gear=memo('capsule-gear'+big+glue,()=>cut(104,104,
    Array.from({length:48},(_,j)=>{
      const theta=TAU*j/48,r=j%4<2?52:47;return [52+r*cos(theta),52+r*sin(theta)]
    }),big?'#ffb411':'#f62f75',.69,1.8,p=>{
      const colors=['#ff2252','#ff7904','#ffe023','#79dc19','#00d3b9','#008cfe','#6545fa','#eb43c2'];
      for(let j=0;j<8;j++){
        p.beginPath();p.moveTo(52,52);p.arc(52,52,44,j*PI/4,(j+1)*PI/4+.01);p.closePath();
        p.fillStyle=big?colors[j]:j%2?'#fe879b':'#ffdc25';p.fill()
      }
      stroke(p,pathOf(oval(52,52,45)),white,2.7);
      seam(p,pathOf(oval(52,52,38)),white,2,[3,4]);
      if(glue)pearl(p,104,104,true)
    }));
  withPose(b.x,b.y,0,z,()=>{
    const rot=reduce.matches?0:a*180/PI+4*bob(+big);
    const size=(big?1:.88)*(g?.95:1);
    place(gear,0,0,rot,size,6);
    withPose(0,0,rot,1,()=>{
      place(memo('capsule-peg',()=>disk(19,'#ff4c39',p=>{
        dot(p,9,9,6,'#ffbd00');dot(p,7,6,2.9,white)
      })),0,-41*size,0,1,4)
    });
    place(memo('capsule-hub',()=>disk(61,white)),0,0,0,size,3);
    label(big?'+10':'+1',0,0,27*size,navy,53*size);
    const arrow='M-64 -19Q-73 0 -61 23M-72 19L-61 23L-59 10';
    for(const d of [-1,1]){
      withPose(0,0,3*bob(+big),-d,()=>{
        stroke(ctx,arrow,navy,9);stroke(ctx,arrow,g&&!g.cancelled?gold:white,4.8)
      },d)
    }
    if(g&&!g.cancelled)for(const d of [-1,1])place(spark,d*54,-31,15*d,.93,0)
  })
}
function capsuleHero(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+1.5*bob(),min(1.05,a.h/139)*press('target'),()=>{
    place(tile(131,121,'#7822ab',24,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  withPose(b.x,b.y,0,min(1.04,b.h/195)*press('friend'),()=>{
    const spin=held('capsuleTen')||held('capsuleOne')?gesture.turn:0;
    withPose(30,32,4+3*bob(),1,()=>{
      stroke(ctx,'M0 6V-108',white,10);stroke(ctx,'M0 6V-108',navy,5);
      const flag=memo('capsule-flag',()=>cut(60,54,[[0,1],[13,1],[47,8],[60,5],[50,27],[60,51],[42,53],[21,46],[0,49]],gold,.69,2,p=>{
        seam(p,'M7 7Q22 5 49 13M7 42Q23 36 49 45',white,2)
      }));
      dot(ctx,0,-108,6,coral);
      place(flag,30,-78,0,1,3);
      place(heartChip,26,-78,6*bob(),done?1.4+.17*bob():1.1)
    });
    withPose(-31,-11+4*bob()-5*hop(),reduce.matches?0:7*sin(spin),1,()=>{
      candyIcon(0,0,129,state.won,abs(sin(spin)))
    });
    if(done)for(const d of [-1,1])place(spark,58+22*d,-48-12*d,15*d,1.2+.21*bob(d));
    place(tile(175,36,done?gold:white,16,turn(1)),0,71,0,1,3);
    label(state.won?'선물 도착!':done?'노란 깃발을 톡!':'다 모으면 톡!',0,72,20,ink,159)
  });
  countLabel()
}
function capsuleHint(){
  if(reduce.matches||gesture||state.tip||state.won||state.highlight||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.3);
  if(age<0||age%4>1.4)return;
  const p=(age%4)/1.4;
  if(done){
    const b=boxes.friend,z=min(1.04,b.h/195);
    gardenHand(b.x+55*z,b.y-44*z,-18,.79*z,p,.5+.5*cos(2*TAU*p))
  }else{
    const b=state.roomForTen&&age%8<4?boxes.capsuleTen:boxes.capsuleOne;
    const z=min(1.06,b.h/119),a=-PI/2+2.8*p;
    gardenHand(b.x+42*z*cos(a),b.y+42*z*sin(a),-18,.66*z,p,.28)
  }
}
function capsuleCart(){
  const b=boxes.capsuleTen,z=min(1.11,b.h/126),u=reduce.matches?.5:ease((sec-wonAt)/2.03);
  const basket=memo('capsule-basket',()=>cut(172,43,[[0,0],[172,0],[160,36],[144,43],[26,43],[11,36]],'#ff4829',.91,1.9,p=>{
    for(let j=-1;j<12;j++)for(const d of [-1,1])stroke(p,'M'+(j*18)+' 0l'+(d*26)+' 46','#ffcf4a',4);
    stroke(p,'M0 4H172','#ffa318',9);seam(p,'M12 6H159',white,2.5)
  }));
  withPose(R+(u-.5)*166,b.y+2*bob(),2*bob(),z,()=>{
    const n=floor(state.value/10);
    stroke(ctx,'M-68 9Q0 -104 68 9','#ffbc1a',8);
    stroke(ctx,'M-68 9Q0 -104 68 9',white,2.8);
    for(let j=0;j<n;j++)capsuleTicket(37*(j-(n-1)/2),-19,1,true,j);
    for(const d of [-1,1]){
      const wheel=memo('capsule-wheel',()=>disk(31,navy,p=>{
        dot(p,15,15,10,white);dot(p,15,15,6,'#ff3771');dot(p,15,7,3,gold)
      }));
      place(wheel,d*51,35,u*630,1,3)
    }
    place(basket,0,11,0,1,4);
    place(heartChip,0,10,6*bob(),1.24,3)
  })
}
function capsulePlay(){
  const b=boxes.capsuleTray,top=b.y-b.h/2;
  sky(['#35dbd0','#64d8ff','#72e3ad'][state.round%3]);
  // Striped scallops above the booth and a torn counter below it.
  const awning=memo('capsule-awning',()=>cut(76,124,
    [[0,0],[76,0],[76,99],[72,111],[60,118],[48,113],[38,104],[28,116],[16,121],[5,115],[0,104]],'#ff3d67',.86,1.6,p=>{
      p.fillStyle='#fff6c0';p.fillRect(38,0,40,124);
      seam(p,'M2 100Q17 126 37 98',white,2)
    }));
  for(let x=-25,j=0;x<W+40;x+=76,j++)place(awning,x,-20+3*bob(j),0,1,4);
  for(let j=0;j<12;j++)twinkle(L-178+((j*97)%353),65+(j*57)%(wide?H-98:top-72),j,.8);
  ocean('#188cca',wide?H-117:top-32,t,1);
  ocean('#6130bb',top+b.h-9,t,2);
  grainLayer();if(state.won)confetti(wonAt,1.8);
  capsuleHero();capsuleShelves();
  if(state.won)capsuleCart();
  else{capsuleKnob(true);capsuleKnob(false)}
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'노란 깃발을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('capsuleTray')?gesture.hit?'인형이 춤을 춰!':'빈칸이야!':
      gesture?.cancelled?'조금 더 돌려 봐!':gesture?.turn?'손을 떼면 짠!':'손잡이를 돌리거나 톡!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);
  capsuleHint();spray()
}
