'use strict';

// Two decks of five window seats make a carriage. The car and the crank
// share the very same passenger count as the other hands-on games.
function trainLayout(){
  const heroH=wide?H-180:min(206,H*.209);
  const heroY=90+heroH/2,barY=90+heroH+45;
  hot('target','모을 수 '+state.target+' 다시 듣기',L-107,heroY,154,heroH);
  hot('friend','기관사 토끼를 톡 눌러 출발',L+78,heroY,208,heroH);
  hot('count','같이 세기',L,barY,196,90);
  hot('minus','한 마리 내리기',L+146,barY,90,90);
  const top=wide?0:barY+45;
  const toolH=min(158,(H-top)*.36);
  const room=H-top-toolH-34;
  hot('pile','창문에 탄 병아리 톡!',R,top+room/2,376,room);
  hot('trainCar','객차를 올려 열 마리 태우기',R-92,H-toolH/2,178,toolH);
  hot('trainWheel',trainWheelLabel(),R+92,H-toolH/2,178,toolH)
}
function trainStep(){
  return state.value>state.target?-1:1
}
function trainWheelLabel(){
  return trainStep()<0?'톡 누르거나 왼쪽으로 돌려 한 마리 내리기':'톡 누르거나 오른쪽으로 돌려 한 마리 태우기'
}
function trainAngle(g){
  const b=boxes.trainWheel,dx=g.x-b.x,dy=g.y-b.y;
  // Near the hub, a tiny diagonal wobble can look like a half-turn.
  return Math.hypot(dx,dy)<max(22,22/scale)+1e-4?null:Math.atan2(dy,dx)
}
function trainStart(g){
  sound.fx('paper');
  if(g.id==='trainWheel'){
    g.angle=trainAngle(g);g.arc=0;g.turned=false
  }
}
// Keep a separate timestamp for each pennant. More turns of the crank
// shouldn't interrupt the little salute that started on the tenth chick.
const flagTimes=[0,0,0,0];
function trainAdd(step){
  const next=state.value+step;
  if(next>=0&&next<=40){
    const i=floor(state.value/10);
    if(floor(next/10)>i)flagTimes[i]=now();
    change(next);return
  }
  if(step<0){tip('오른쪽으로 돌려 봐!',1.6);sound.queue('more')}
  else if(state.value>state.target){tip('화살표로 한 마리씩!',1.6);sound.queue('less')}
  else if(state.value===state.target){tip('토끼를 톡!',1.6);sound.queue('tapRabbit')}
  else{tip('바퀴로 하나씩!',1.6);sound.queue('more')}
}
function trainMove(g){
  if(g.id!=='trainWheel')return;
  const a=trainAngle(g),old=g.angle;
  g.angle=a;
  if(old===null||a===null)return;
  // Unwrap at ±π. A third of a notch of backlash keeps a shaky hand
  // from repeatedly adding/removing the same passenger at a detent.
  g.arc+=Math.atan2(sin(a-old),cos(a-old))/(PI/4);
  if(abs(g.arc)<2/3-1e-6)return;
  const steps=Math.sign(g.arc)*floor(abs(g.arc)+1/3+1e-6);
  g.turned=true;g.arc-=steps;
  const actual=max(-state.value,min(40-state.value,steps));
  if(actual){g.blocked=false;g.amount+=actual;trainAdd(actual)}
  else if(!g.blocked){g.blocked=true;trainAdd(Math.sign(steps))}
}
function trainAction(id,g){
  if(id==='trainCar'){
    if(!g.moved||g.y0-g.y>=32)trainAdd(10);
    else{tip('위로 쓱!',1.6);sound.fx('paper')}
  }else if(id==='trainWheel'&&!g.turned&&!g.moved)trainAdd(trainStep())
}

// The small engine on the map and the moving engine use the same cutouts.
function trainTyre(x,y,r,angle){
  const tyre=memo('rail-tyre',()=>disk(40,'#353064',p=>{
    dot(p,20,20,15,'#ff4c49');
    for(let i=0;i<6;i++)stroke(p,'M20 20L'+(20+cos(i*PI/3)*13)+' '+(20+sin(i*PI/3)*13),'#ffe39e',2.8);
    dot(p,20,20,6,'#fffcee');dot(p,20,20,3.8,'#d89718')
  }));
  place(tyre,x,y,angle,r/20,2)
}
function trainIcon(x,y,width,ride=0){
  const rot=-t*111-ride*780;
  withPose(x,y,0,width/188,()=>{
    // Conical chimney, curved cowcatcher, copper boiler and a red cab.
    place(memo('smokestack',()=>cut(33,39,[[0,0],[33,0],[26,35],[8,39]],'#394075',.54,1.5)),-52,-18);
    place(tile(42,12,coral,5,turn(1)),-52,-37,2*bob(1));
    place(tile(69,82,'#0897bc',11,1),42,1);
    place(tile(52,61,navy,10,2),42,-1);
    place(tile(80,12,coral,6,turn(3)),42,-41);
    pic('rabbit',41,-17+2*bob(2),83,3*bob(1));
    place(tile(79,47,coral,9,2,true),44,21);
    place(tile(93,45,'#ee3837',18,turn(2)),-34,11);
    for(let j=0;j<2;j++)place(tile(9,46,gold,4,0),-53+39*j,10);
    place(tile(15,36,'#126887',6,1),-78,10);
    place(memo('rail-front',()=>cut(34,21,[[0,20],[12,0],[33,0],[33,21]],gold,.55,1.1,p=>{
      stroke(p,'M13 5L7 21M21 5L17 21M28 5L26 21',coral,3)
    })),-75,39);
    place(tile(158,12,'#343561',5,2),6,36);
    place(heartChip,43,19,-6,1.06);
    for(const [dx,dy,r] of [[-47,47,14],[-11,47,14],[44,40,21]])trainTyre(dx,dy,r,rot);
    withPose(-30+cos(rot*PI/180)*6,47+sin(rot*PI/180)*6,0,1,()=>{
      stroke(ctx,'M-17 0H19',cream,4);dot(ctx,-17,0,2.4,ink);dot(ctx,19,0,2.4,ink)
    });
    dot(ctx,-83,8,10,gold);dot(ctx,-85,6,6,white);
    twinkle(-92,1,2,.9)
  })
}
function trainPuffs(x,y,z,ride){
  for(let j=0;j<3;j++){
    const p=(t*.87+ride*2+j/3)%1;
    ctx.save();ctx.globalAlpha=1-p;
    place(cloud[turn(j)],x+z*(-52+32*p),y-z*(41+54*p),-11+17*p,z*(.14+.37*p),2);
    ctx.restore()
  }
}
function trainChick(x,y,w,angle,lower,active){
  const glue=state.theme===2;
  const chick=memo('chick'+glue+lower,()=>cut(38,38,
    [[0,25],[1,16],[5,9],[12,6],[9,1],[18,4],[24,0],[23,6],[30,8],[36,15],[38,24],
     [35,31],[29,36],[19,38],[10,36],[3,31]],lower?'#ffac2d':'#ffdf2b',.48,1.2,p=>{
      if(glue)pearl(p,38,38,true);
      for(const d of [-1,1]){
        dot(p,19+d*7,18,2.4,ink,3.1);dot(p,18.5+d*7,17,1,white);
        dot(p,19+d*11,25,4.5,'#ff7254',2.7)
      }
      p.fillStyle='#dc4120';p.fill(pathOf([[13,23],[19,20],[25,23],[19,28]]));
      dot(p,17,23,1.65,'#ffac3b',.9)
    }));
  if(active){dot(ctx,x,y,w*.67,white);dot(ctx,x,y,w*.6,'#18edc7')}
  place(chick,x,y,angle,w/38,active?5:2)
}
const trainColors=['#f74458','#009c93','#794acc','#007cd6'];
function trainCars(){
  const b=boxes.pile,count=Math.ceil(state.value/10),rows=Math.ceil(count/2);
  const pitch=min(137,(b.h-10)/max(1,rows));
  // Reserve headroom above each deck for its pennant, even in landscape.
  const z=min(1.06,(pitch-8)/130);
  return Array.from({length:count},(_,j)=>{
    const paired=j%2===1||j+1<count;
    const x=R+(paired?j%2?91:-91:0);
    const y=b.y+(floor(j/2)-(rows-1)/2)*pitch+10*z;
    return {x,y,z}
  })
}
function trainPieces(cars=trainCars()){
  return cars.map(({x,y,z},j)=>Array.from({length:min(10,state.value-j*10)},(_,i)=>{
    const w=min(24.8,28*z);
    return {index:j*10+i+1,x:x+(i%5-2)*30,y:y+((i<5?-23:9)+1.4*bob(i+j))*z,width:w,height:w}
  }))
}
function trainFlag(j){
  const glue=state.theme===2;
  const flag=memo('pennant'+glue,()=>cut(38,19,[[0,0],[38,1],[28,10],[38,18],[0,19]],gold,.48,1.4,p=>{
    if(glue)pearl(p,38,19,true);
    stroke(p,'M6 0V19',coral,4);
    stroke(p,'M15 5L21 10L15 15',coral,3.6)
  }));
  const k=reduce.matches||flagTimes[j]<=startedAt?1:clamp((sec-flagTimes[j])/.55);
  const pop=sin(PI*k);
  withPose(-20,-48,0,1,()=>{
    stroke(ctx,'M0 0V-26',white,5);stroke(ctx,'M0 0V-26',navy,3);
    place(flag,20,-16+1.2*bob(j),4*bob(j)-8*pop,1+.17*pop,2);
    if(k<1){
      for(const side of [-1,1])twinkle(19+side*(23+20*k),-13-7*pop,j+side,1.5*pop)
    }
  },ease(2*k)*(1+.09*pop))
}
function trainBody(j,z,ride,ten){
  const c=trainColors[(j+state.round)%4];
  withPose(0,0,0,1,()=>{
    if(state.value>=(j+1)*10)trainFlag(j);
    place(tile(165,84,c,13,j),0,-5,0,1,4);
    place(tile(168,10,ten?gold:cream,5,turn(j)),0,-46,0,1,2);
    // Both window strips stay dark behind unoccupied seats.
    for(const y of [-23,9])place(tile(150,29,ten?'#663273':'#193c65',9,0),0,y,0,1,1);
    seam(ctx,'M-74 31H74',cream,2,[6,5]);
    for(const sign of [-1,1]){
      dot(ctx,sign*76,31,3,cream);
      for(const k of [35,61])trainTyre(k*sign,44,10,-t*107-ride*890)
    }
  },z)
}
function trainRail(y,shift){
  ctx.save();
  for(let i=0;i<=20;i++){
    const dx=(i-10)*21-shift%21;
    stroke(ctx,'M'+(R+dx-2)+' '+(y+5)+'l5 -10','#6f4c67',5)
  }
  stroke(ctx,'M'+(R-215)+' '+y+'h430','#3a3061',5);
  stroke(ctx,'M'+(R-215)+' '+(y-2)+'h430','#ffe8a3',2);
  ctx.restore()
}
function trainToolCar(){
  const b=boxes.trainCar,g=gesture,drag=held('trainCar');
  const u=drag?clamp((g.y0-g.y)/58):0;
  const z=min(1,b.h/134);
  withPose(b.x,b.y,0,1,()=>{
    place(tile(166,116,'#46cbd0',24,turn(0),true),0,1,0,1,5,.23,z);
    const dy=15*z-28*u*z;
    const arrow='M-12 -37L0 -48L12 -37M0 -48V-31';
    withPose(0,-3*z*bob(),0,z,()=>stroke(ctx,arrow,white,5));
    withPose(0,dy,-3*u,press('trainCar'),()=>{
      place(tile(139,62,'#fc3747',13,turn(1),true),0,-6,0,1,5+7*u);
      place(tile(144,10,gold,5,2),0,-35,0,1,2);
      label('+10',0,-7,36,white,105);
      for(const x of [-46,46])trainTyre(x,26,12,-u*140)
    },press('trainCar')*z)
  })
}
function trainToolWheel(){
  const b=boxes.trainWheel,g=gesture,z=min(1.04,b.h/137);
  const glue=state.theme===2,reverse=trainStep()<0;
  const theta=45*(state.value+(held('trainWheel')?g.arc:0));
  withPose(b.x,b.y,0,z*press('trainWheel'),()=>{
    place(memo('crank'+glue,()=>disk(117,navy,p=>{
      dot(p,58.5,58.5,51,'#0bb4e5');
      for(let j=0;j<8;j++){
        const x=58.5+43*cos(j*PI/4),y=58.5+43*sin(j*PI/4);
        stroke(p,'M58.5 58.5L'+x+' '+y,white,8);
        dot(p,x,y,5,gold)
      }
      if(glue){
        pearl(p,117,117,false);
        const rim=pathOf(oval(58.5,58.5,54));
        stroke(p,rim,'#ffce61',5);stroke(p,rim,p.createPattern(glitter,'repeat'),7);
        stroke(p,rim,white,2.5,[1,5])
      }
      dot(p,58.5,58.5,29,cream)
    })),0,0,theta,1,5);
    if(glue){twinkle(-42,-32,2);twinkle(39,38,5,.87)}
    label(reverse?'−1':'+1',0,0,30,navy,56);
    const u=theta-90+(!held('trainWheel')&&!reduce.matches?9*bob():0);
    withPose(0,0,u,1,()=>{
      place(memo('crank-pin',()=>disk(26,coral,p=>dot(p,9,8,4,white))),44,0,0,1,5)
    });
    const path=reverse?
      'M-44 -48Q-74 -24 -67 15M-57 4L-67 17L-78 4':
      'M44 -48Q74 -24 67 15M57 4L67 17L78 4';
    stroke(ctx,path,white,10);stroke(ctx,path,coral,5)
  })
}
// Trace the gesture above the tools, leaving values and passengers untouched.
function trainCue(){
  if(reduce.matches||gesture||state.won||state.tip||state.highlight||state.value===state.target)return;
  let phase=sec-max(startedAt,state.impact,state.bump?.time||0)-1.6;
  if(phase<0)return;
  phase%=6;
  const direction=trainStep(),showCar=state.target-state.value>=10;
  const car=showCar&&phase<1.15;
  if(!car&&showCar)phase-=1.3;
  const k=phase/(car?1.15:1.55);
  if(k<=0||k>=1)return;
  const b=boxes[car?'trainCar':'trainWheel'];
  const z=car?min(1,b.h/134):min(1.04,b.h/137);
  const u=k*k*(3-2*k);
  withPose(b.x,b.y,0,z,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*k));
    const a=(45*state.value-90+9*bob())*PI/180,end=a+direction*PI*.9*u;
    const x=car?32:44*cos(end),y=car?32-75*u:44*sin(end);
    const trail=new Path2D();
    if(car){trail.moveTo(x,32);trail.lineTo(x,y)}
    else trail.arc(0,0,44,a,end,direction<0);
    stroke(ctx,trail,white,7);stroke(ctx,trail,coral,3.5,[3,6]);
    // Tilt the wrist around the bottom edge of the wheel on short screens.
    const tilt=car?-14:-(18+50*clamp((y-4)/40))*direction;
    withPose(x,y,tilt,.72,()=>{
      dot(ctx,0,0,10,coral);
      const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
      ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
    })
  })
}
function trainScene(){
  const goal=boxes.target,engine=boxes.friend,pile=boxes.pile;
  const flying=state.won&&!reduce.matches;
  const age=sec-wonAt,ride=flying?clamp(age/2.1):0;
  const u=ease((ride-.07)/.27);
  const across=ease((ride-.21)/.35),down=ease((ride-.43)/.31);
  const motion=sin(PI*ride);
  const cars=trainCars(),rows=beatRows(trainPieces(cars));
  const z=min(1.12,engine.h/182);
  const hintY=H-boxes.trainWheel.h-17;
  sky('#4bcbff');
  for(let j=0;j<5;j++){
    const x=(j%2?W-24:9)+sin(.42*t+j)*49;
    place(cloud[turn(j)],x,H*(.11+.13*j)+10*bob(j),-3,1.3)
  }
  for(let i=0;i<3;i++)ocean(['#dca7ed','#9f83e9','#6853bc'][i],H*(.42+.135*i),t+ride*2,i);
  grainLayer();
  withPose(goal.x,goal.y,-4+bob(),min(1,goal.h/153)*press('target'),()=>{
    place(tile(133,132,coral,24,turn(0),true),0,0,0,1,6);
    label('모을 수',0,-37,19,white);
    label(state.target,0,13,66,white,109)
  });
  const active=state.target===state.value;
  const ex=engine.x,ey=engine.y-18*z;
  if(!flying||u<1){
    ctx.save();ctx.globalAlpha=1-u;
    place(cloud[turn(2)],ex,ey+48*z,1,1.51*z);
    const msg=active?'토끼를 톡!':'다 모으면 톡!';
    place(tile(148,37,active?gold:white,16,turn(1)),ex,engine.y+67*z,1,z,3);
    label(msg,ex,engine.y+67*z,19*z,ink,119*z);
    ctx.restore()
  }
  if(!flying){
    withPose(L-146,boxes.count.y,0,1,()=>{
      place(tile(44,63,'#39315f',18,1),0,0);
      dot(ctx,0,-13,11,active?'#211b40':'#ff503c');
      dot(ctx,0,13,11,active?'#41db6a':'#211b40');
      dot(ctx,-3,(active?13:-13)-4,3,white)
    })
  }
  if(!flying||wide)countLabel();
  if(flying){
    const skyX=wide?R:ex,skyY=wide?59:ey+18*z;
    withPose(skyX,skyY,3*bob(),wide?down*.69:u*z,()=>{
      pic('rainbow',0,2,182,0);
      pic('sun',-4,8+6*bob(2),94,-11*bob(1));
      for(const d of [-1,1])twinkle(d*82,-32+6*bob(d),d,1.8)
    });
    confetti(wonAt,1.62)
  }
  // On departure the separate pairs of carriages couple behind the engine.
  // The whole convoy fits inside the screen, even with forty passengers.
  const edge=wide?goal.x+105:0;
  const fit=min(1,(W-edge-30)/(188*(cars.length+1)));
  const lead=(W+edge)/2-fit*cars.length*94+7*sin(ride*PI*2);
  const track=(wide?H*.47:pile.y-36)+6*sin(ride*PI*4);
  if(!cars.length)label('병아리를 태워 봐!',R,pile.y,23,navy,310,5);
  if(u<1){
    ctx.save();ctx.globalAlpha=1-u;
    cars.forEach(({y,z},j)=>{if(j%2===0)trainRail(y+54*z,0)});
    ctx.restore()
  }
  if(down>0){
    ctx.save();ctx.globalAlpha=down;
    const ground=track+54*fit;
    for(let j=0;j<6;j++){
      const x=edge+(W-edge)*((ride*.93+j/6)%1);
      place(cloud[turn(j)],x,ground+25+7*bob(j),0,.8,4)
    }
    const trackPath='M'+edge+' '+ground+'H'+W;
    stroke(ctx,trackPath,white,10);
    ctx.lineDashOffset=-ride*340;stroke(ctx,trackPath,navy,5,[10,10]);
    ctx.lineDashOffset=0;
    stroke(ctx,'M'+lead+' '+(track+32*fit)+'h'+188*fit*cars.length,ink,6*fit);
    ctx.restore()
  }
  cars.forEach(({x,y,z:sy},j)=>{
    const tx=x+(lead+(j+1)*188*fit-x)*across;
    // On a short landscape screen the upper deck starts to the right of
    // the header. Lower both decks before coupling beneath the sound button.
    const clear=wide?100+(55+118*floor(j/2))*fit:y;
    const lane=y+(clear-y)*u;
    const ty=lane+(track-lane)*down+2*bob(j);
    const scale=1+(fit-1)*u;
    const all=state.highlight===(j+1)*10;
    const sway=flying?2*motion*bob(j):.53*bob(j);
    withPose(tx,ty,sway,scale,()=>{
      trainBody(j,sy+(1-sy)*down,ride,all);
      rows[j].forEach(({x:sx,y:sy,width,index},i)=>{
        const on=all||state.highlight===index;
        const fresh=!reduce.matches&&index>changedFrom&&state.change>startedAt;
        const pop=fresh?sin(PI*clamp((sec-state.change-.017*i)*2.8)):0;
        const wave=pulse(sx,sy,53);
        const row=sy-y+((i<5?-23:9)-(sy-y))*down;
        trainChick(sx-x,row-4*pop-5*wave,width,4*bob(i)+22*wave-13*pop,i>=5,on);
        if(on||wave>.2||pop>.5)twinkle(sx-x+9,sy-y-10,i,.85)
      })
    })
  });
  const x=ex+(lead-ex)*across;
  const platform=wide?ey:ey+(pile.y-pile.h/2-47-ey)*u;
  const y=platform+(track-7*fit-platform)*down+(2*bob(2)-5*hop())*z;
  const ez=(z+(fit-z)*u)*press('friend');
  trainPuffs(x,y,ez,ride);trainIcon(x,y,188*ez,ride);
  if(flying){
    withPose(R,boxes.trainWheel.y,0,wide?down:u,()=>{
      place(tile(228,62,gold,26,turn(1),true),0,0,0,1,4);
      label(state.value+'마리 출발!',0,0,26,ink,188)
    })
  }else{
    const hint=state.tip||(state.won?'출발!':active?'':state.value>state.target?'반대로 돌려 봐!':
      state.target-state.value<10?'바퀴를 돌려 봐!':'기차를 붙이고 바퀴를 돌려 봐!');
    if(hint)label(hint,R,hintY,19,navy,322,5);
    trainToolCar();trainToolWheel();trainCue();spray()
  }
}
