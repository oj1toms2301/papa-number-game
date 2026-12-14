'use strict';
// Stretch a forkful on the large pot to choose 1–10. Release to drop it.
// A tap adds a whole helping. Tray touches never change the current number.
function pizzaLayout(){
  const h=wide?H-180:min(212,128+.43*(H-622));
  const top=wide?0:180+h,strip=min(134,96+.18*(H-top-310));
  hot('target','모을 토마토 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','토끼 톡! 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('pizzaBell','요리 종을 톡! 치즈가 춤춰요',L-146,135+h,90,90);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','토마토 한 개 빼기',L+146,135+h,90,90);
  hot('pizzaTen','큰 냄비를 톡 누르면 열 개, 치즈를 늘이면 한 개부터 열 개까지',R-94,top+strip/2,184,strip);
  hot('pizzaOne','작은 냄비를 톡 누르거나 치즈를 늘이면 한 개',R+94,top+strip/2,184,strip);
  hot('pizzaTray','피자 위를 문질러 치즈를 늘여 봐',R,(H+top+strip)/2,380,H-top-strip)
}
const pizzaStarts=[],pizzaRings=new Map();
let pizzaTouch,pizzaChime;
function pizzaTrim(n=state.value){
  pizzaStarts.length=min(n,pizzaStarts.length);
  for(const [mark,id] of pizzaRings)if(mark>n){clearTimeout(id);pizzaRings.delete(mark)}
}
function pizzaReset(){pizzaTouch=pizzaChime=null;pizzaTrim(0)}
function pizzaStart(g){
  if(g.id==='pizzaBell'){
    const step=((pizzaChime?.step??-1)+1)%6;
    pizzaChime={at:now(),step};
    sound.fx('chime',[1,3,5,8,6,5][step]);
    return
  }
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  g.stretch=false;g.take=g.id==='pizzaTen'?10:1;
  if(g.id==='pizzaTray')pizzaMove(g);
  else sound.fx('paper')
}
function pizzaMove(g){
  if(g.id==='pizzaBell')return;
  if(g.id==='pizzaTray'){
    const b=boxes.pizzaTray,u=clamp((g.x-R)/b.w+.5),v=clamp((g.y-b.y+b.h/2)/(b.h-44));
    const id=Number(u>.5)+2*Number(v>.5);
    const note=1+min(9,floor(u*10));
    if(note!==g.note||g.plate!==id)sound.fx('chime',note);
    g.note=note;g.plate=id;
    pizzaTouch={id,at:now(),u,v};
    return
  }
  const d=Math.hypot(g.x-g.x0,g.y-g.y0)*scale;
  // Tolerate finger wobble. After a pull, returning to the pot cancels it.
  if(d<23&&!g.stretch)return;
  g.stretch=true;
  const n=d<13?0:g.id==='pizzaOne'?1:min(10,max(1,Math.round((d/scale-12)/11)));
  if(g.note!==n&&n)sound.fx('chime',n);
  g.note=g.take=n
}
function pizzaAction(g){
  if(g.id==='pizzaTray'||!g.take)return;
  const old=state.value,n=old+g.take;
  if(n>40){
    const full=old===state.target,over=old>state.target;
    tip(full?'토끼 톡!':over?'화살표로 덜어 봐!':'작은 냄비를 톡!');
    sound.queue(full?'tapRabbit':over?'less':'more');return
  }
  change(n);
  for(let i=old;i<n;i++){
    const delay=.032*(i-old);
    pizzaStarts[i]=reduce.matches?-1:state.change+delay;
    const mark=i+1;
    if(mark%5||state.mute)continue;
    const ring=()=>{
      pizzaRings.delete(mark);
      if(!document.hidden&&state.value>=mark)sound.fx(mark%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else pizzaRings.set(mark,setTimeout(ring,1000*(delay+.22)))
  }
}

// A smiling pizza slice for the shelf, stamp, sticker and parade.
function pizzaIcon(x,y,w){
  const glue=state.theme===2;
  const slice=memo('pizza-slice'+glue,()=>cut(100,86,
    [[1,19],[12,9],[32,3],[52,1],[73,4],[89,11],[99,19],[59,79],[51,85],[46,84]],'#ffce17',.83,2,p=>{
      stroke(p,'M1 25 Q50 -8 100 25','#de3c16',12);
      stroke(p,'M0 15Q51 -11 100 16','#bf4f19',18);
      stroke(p,'M0 12Q51 -13 100 13','#ff9023',15);
      seam(p,'M4 10Q48 -10 94 11','#ffe295',3,[6,5]);
      for(const [u,v] of [[16,34],[77,26],[58,68],[44,19]]){
        dot(p,u,v,9,'#ce2530');dot(p,u-1,v-1,7,'#ff4127');
        dot(p,u-3,v-4,2,cream)
      }
      if(glue)pearl(p,100,86,false)
    }));
  withPose(x,y,-10+4*bob(3),w/100,()=>{
    place(slice,0,0,0,1,4);
    for(const d of [-1,1]){
      dot(ctx,14*d,-3,3.7,ink,5.3);dot(ctx,14*d-1,-5,1.4,white);
      dot(ctx,17*d,4,4.7,'#ff8560',3)
    }
    stroke(ctx,'M-7 4Q0 16 7 4',ink,3.6)
  })
}
function pizzaChef(){
  const a=boxes.target,b=boxes.friend,ready=state.value===state.target;
  withPose(a.x,a.y,-3+bob(2),min(1.08,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#007299',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*8)):hop();
  withPose(b.x,b.y,0,min(1.1,b.h/184)*press('friend'),()=>{
    const ear=memo('pizza-ear',()=>cut(28,62,oval(14,31,14,31),white,.74,2,p=>dot(p,14,31,8,'#ff9799',24)));
    const hat=memo('pizza-hat',()=>cut(90,53,[[11,28],[3,24],[0,13],[6,5],[21,4],[26,7],[37,0],[50,0],[62,7],[73,5],[85,9],[90,18],[86,27],[78,30],[76,51],[14,53]],'#fffdf1',.9,2,p=>{
      stroke(p,'M14 42Q43 46 77 40','#2bbeab',8);
      stroke(p,'M25 14l4 14M46 9v20M67 14l-4 13','#e2d4c0',3)
    }));
    const head=memo('pizza-bun',()=>cut(129,88,oval(64,44,64,44),white,.85,2,p=>{
      stroke(p,'M1 55Q53 110 131 58','#ffce99',9)
    }));
    withPose(0,-7-6*joy,2*bob(),1,()=>{
      for(const d of [-1,1])place(ear,d*41,-41,d*(31+9*bob(d)+20*joy),1,3);
      place(head,0,0,0,1,6);
      place(hat,-8,-53+2*bob(2),-8+4*bob(2),1,4);
      for(const d of [-1,1]){
        dot(ctx,38*d,11,10,'#ff8d94',7);
        if(state.won||(!reduce.matches&&t%3.2<.12))stroke(ctx,'M'+(d*25-7)+' 1q7 -14 14 0',ink,4.8);
        else{dot(ctx,d*24,-2,6.2,ink,8.2);dot(ctx,d*24-2,-5,2.6,white)}
      }
      dot(ctx,0,6,6,'#b33f44',4);
      if(state.won){dot(ctx,0,19,10,ink,7+joy*3);dot(ctx,0,23,6,coral,3)}
      else stroke(ctx,'M0 10q-5 12 -12 3M0 10q5 12 12 3',ink,3.3);
      for(const d of [-1,1]){
        place(memo('pizza-paw',()=>disk(26,cream)),d*57,32-16*joy,d*24,1,4);
        if(ready)place(heartChip,80*d,-21+5*bob(d),d*10,1.13)
      }
    });
    place(tile(172,38,ready?gold:white,17,turn(1)),0,66,0,1,3);
    label(state.won?'노릇노릇 땡!':ready?'토끼 톡!':'다 모으면 톡!',0,66,20,ink,153)
  });
  countLabel();
  // A dinner bell celebrates a finished pie. There is no countdown.
  const ding=pizzaChime?clamp(1-(sec-pizzaChime.at)/.82):0;
  const sway=reduce.matches?0:ding*sin(ding*TAU*3);
  withPose(L-146,boxes.count.y,6*bob()+joy*19+32*sway,.91*press('pizzaBell'),()=>{
    const bell=memo('pizza-bell',()=>cut(67,50,[[0,41],[9,36],[14,15],[22,6],[32,2],[43,5],[54,14],[59,36],[67,42],[63,49],[3,49]],gold,.68,2,p=>{
      stroke(p,'M1 42Q34 48 66 42','#f27813',6);
      stroke(p,'M20 26Q22 14 30 12',white,5)
    }));
    dot(ctx,0,23,8,'#a1491c');dot(ctx,0,-24,7,teal);place(bell,0,0);
    if(state.won||ding)for(const d of [-1,1])place(spark,31*d,-22,0,.82)
  })
}

// Each crust holds two rows of five. Keep the sizes independent of the
// number of occupied spots so the last empty slot never shifts its neighbours.
function pizzaPlate(id){
  const b=boxes.pizzaTray,pitch=(b.h-45)/2;
  const height=min(139,pitch-7);
  const joy=state.won&&!reduce.matches?sin((sec-wonAt)*8+id*1.8):0;
  return {x:R+(id%2?93:-93),y:b.y-b.h/2+pitch*(.5+floor(id/2))+1.3*bob(id)+joy*2,
    height,step:min(32,height*.285)}
}
function pizzaPieces(){
  const groups=[];
  for(let id=0;id*10<state.value;id++){
    const b=pizzaPlate(id),row=[];
    for(let j=0;j<10&&id*10+j<state.value;j++){
      const i=id*10+j,age=pizzaStarts[i]==null?1:max(0,sec-pizzaStarts[i]);
      const k=reduce.matches?1:clamp(age/.22),z=sin(k*PI);
      const size=min(b.step*.75,21.2)*(1+.064*z);
      row.push({index:i+1,plate:id,x:b.x+26*(j%5-2),
        y:b.y+(j<5?-.5:.5)*b.step+b.step*(.024*bob(i)-z*.043),
        width:size,height:size,k,lit:state.highlight===i+1||
          !!state.highlight&&state.highlight%10===0&&id===state.highlight/10-1})
    }
    groups.push(row)
  }
  return groups
}
function pizzaCrust(){
  const glue=state.theme===2;
  return memo('pizza-dough'+glue,()=>cut(174,114,oval(87,57,86,55),'#d76820',.9,2,p=>{
    dot(p,87,54,86,'#ffac35',53);
    stroke(p,'M8 61C4 4 144 -16 164 49','#ffde7c',5);
    stroke(p,'M17 78Q84 137 159 77','#b75720',3,[6,9]);
    dot(p,87,56,77,'#ef5022',46);
    const cheese=oval(87,56,73,42,100).map(([x,y],i)=>[x+1.9*sin(1.2*i),y+1.7*cos(.89*i)]);
    p.fillStyle='#ffe267';p.fill(pathOf(cheese));
    for(let k=0;k<22;k++){
      const a=TAU*k/22;
      dot(p,87+81*cos(a),55+49*sin(a),1.1+k%3*.7,k%2?'#bf571f':'#ffeb99',1.7)
    }
    for(const d of [-1,1]){
      stroke(p,'M'+(87+35*d)+' 56q8 -4 12 -1','#ffb72c',3);
      stroke(p,'M'+(86+14*d)+' 56l4 0','#fff2a2',4)
    }
    if(glue)pearl(p,174,114,false)
  }))
}
function pizzaTomato(p){
  const glue=state.theme===2;
  const fruit=memo('pizza-tomato'+glue,()=>disk(32,'#bd1838',c=>{
    dot(c,16,15,14,'#ff3433');dot(c,16,15,10.7,'#e22422');
    for(let j=0;j<3;j++){
      c.save();c.translate(16,15);c.rotate(j*TAU/3);
      stroke(c,'M0 0L0 10','#ff7760',3);
      dot(c,6,3,1.8,'#ffdb7a',2.3);c.restore()
    }
    dot(c,16,15,4,'#ff9570');
    stroke(c,'M5 13Q6 7 12 5',white,2.6);
    if(glue)pearl(c,32,32,true)
  }));
  if(p.lit){
    dot(ctx,p.x,p.y,p.width*.68,navy);
    dot(ctx,p.x,p.y,p.width*.58,white)
  }
  const bounce=sin(p.k*PI);
  place(fruit,p.x,p.y,17*sin(p.index*19)+7*bob(p.index)+145*(1-p.k),p.width/32,2+bounce*6);
  if(bounce>.2)place(spark,p.x+8,p.y-8,30,.48*bounce,1)
}
function pizzaStrings(x,y,u,v,fat){
  const length=Math.hypot(u-x,v-y);
  if(length<2)return;
  for(const j of [-1,1,0]){
    const a=x+j*fat,c=(x+u)/2+j*fat*.44;
    const sag=min(29,length*.21)*(1+j*.41);
    const line='M'+a+' '+y+' Q'+c+' '+((y+v)/2+sag)+' '+(u+j*fat*.38)+' '+v;
    const thick=j?3:6;
    stroke(ctx,line,'#c36716',thick+2);
    stroke(ctx,line,j?'#ffde34':'#fff186',thick)
  }
}
function pizzaBakes(){
  const groups=beatRows(pizzaPieces()),touch=pizzaTouch;
  for(let id=0;id<4;id++){
    const b=pizzaPlate(id),a=groups[id]||[],done=a.length===10;
    const lit=state.highlight&&a.some(p=>p.lit);
    const u=touch&&id===touch.id?held('pizzaTray')?1:1-clamp((sec-touch.at)/.61):0;
    const line=u&&(!reduce.matches||held('pizzaTray'));
    const z=b.height/114;
    if(lit)dot(ctx,b.x,b.y,91,teal,b.height/2+4);
    place(pizzaCrust(),b.x,b.y,0,1,4+u*3,.31,z);
    if(line){
      const tray=boxes.pizzaTray;
      const dx=max(-69,min(69,R+tray.w*(touch.u-.5)-b.x));
      const dy=max(-b.height*.4,min(b.height*.4,tray.y-tray.h/2+touch.v*(tray.h-44)-b.y));
      const v=ease(u);
      pizzaStrings(b.x-dx*.4,b.y,b.x+dx*v,b.y+dy*v,11);
      place(spark,b.x+dx*v,b.y+dy*v,51*t,v*.96)
    }
    if(done){
      // Basil leaves tuck into the rim; they never stand in for a tomato.
      const basil=memo('pizza-basil',()=>cut(22,12,[[0,7],[5,1],[12,0],[21,6],[15,11],[7,11]],'#008653',.42,1,p=>stroke(p,'M2 7L16 5','#a4ef43',1.8)));
      withPose(b.x+1,b.y-43*z,5*bob(id),min(.94,z),()=>{
        for(const d of [-1,1])place(basil,d*9,0,26*d,1,2)
      })
    }
    for(const p of a)pizzaTomato(p)
  }
}
function pizzaPot(big,duet){
  const id=big?'pizzaTen':'pizzaOne',b=boxes[id],glue=state.theme===2;
  const active=held(id),pull=active&&gesture.stretch&&gesture.take;
  const z=min(1.12,(b.h-6)/102),color=big?'#0a89c1':'#e63862';
  const pot=memo('pizza-pot'+big+glue,()=>cut(108,64,
    [[0,7],[13,1],[90,1],[108,6],[95,52],[86,59],[63,64],[35,63],[16,57]],color,.88,2,p=>{
      stroke(p,'M6 16Q55 32 104 16',white,5);
      stroke(p,'M14 49Q44 68 94 50',big?'#135292':'#b31651',6);
      seam(p,'M14 45Q52 64 96 45',cream,1.45,[4,4]);
      if(glue)pearl(p,108,64,false)
    }));
  const x=b.x,y=b.y+14*z,serving=pull?gesture.take:big?10:1;
  const steam=state.won&&!reduce.matches?sin(8*(sec-wonAt)+(big?0:2)):0;
  withPose(x,y-3*steam,(active?3:2*bob(big?1:2))+steam*5,z*press(id),()=>{
    for(const d of [-1,1]){
      place(memo('pizza-grip',()=>tile(24,13,navy,6)),d*54,-14,d*-16,1,3)
    }
    place(pot,0,0,0,1,4);
    dot(ctx,0,-23,54,white,12);dot(ctx,0,-24,50,'#ffb115',10);dot(ctx,0,-26,46,'#ffe552',7);
    if(!pull&&!duet){
      pizzaStrings(0,-25,3,-41+3*bob(big?1:3),16);
      place(memo('pizza-scoop',()=>cut(54,14,oval(27,7,27,7),'#fff197',.5,1.5)),4,-42+3*bob(big?1:3),4*bob(),1,2)
    }
    label('+'+serving,0,6,30,white,74,2,navy)
  });
  if(state.won){
    for(let j=0;j<3;j++){
      const a=reduce.matches?.55:((sec-wonAt)*1.6+j/3)%1;
      place(heartChip,x+(j-1)*39+5*bob(j),y-(22+35*a)*z,15*bob(j),sin(a*PI)*.92)
    }
  }
}
function pizzaPull(x,y,b,n){
  const u=max(R-164,min(R+164,x)),v=max(b.y-b.h/2+31,min(H-68,y));
  // Run the cheese under the printed quantities and the tomatoes.
  ctx.save();
  ctx.beginPath();ctx.rect(R-190,b.y-b.h/2,380,H-44-b.y+b.h/2);
  for(const pot of [boxes.pizzaTen,boxes.pizzaOne])ctx.rect(pot.x-34,pot.y+2,68,38);
  for(const p of pizzaPieces().flat()){
    const r=p.width/2+1.4;
    ctx.moveTo(p.x+r,p.y);ctx.arc(p.x,p.y,r,0,TAU)
  }
  ctx.clip('evenodd');
  pizzaStrings(b.x,b.y-8,u,v,21);
  ctx.restore();
  place(memo('pizza-spoon',()=>disk(44,'#ffce0a',p=>dot(p,20,19,17,'#fff494'))),u,v,0,1,4);
  label('+'+n,u,v,20,ink,38)
}
function pizzaDuet(a){
  const b=boxes.pizzaTen;
  const reach=reduce.matches?1:state.won?ease(a/.48):sin(PI*a/1.05);
  const y=b.y+b.h*.26-(b.h*.44+5*bob(2))*reach;
  // Raise a golden paper heart on two strings. The tray stays uncovered.
  for(const d of [-1,1]){
    const x=R+94*d;
    pizzaStrings(x-23*d,b.y-8,R+d*(71-64*reach),y,9);
    if(state.won||reach>.21)place(spark,R+31*d,y-6,24*d,reach*.84)
  }
  place(heartChip,R,y,8*bob(),reach*1.72,4)
}
function pizzaHelp(){
  if(gesture){
    if(gesture.stretch&&gesture.take)pizzaPull(gesture.x,gesture.y,boxes[gesture.id],gesture.take);
    return
  }
  if(state.won||state.highlight||state.tip||reduce.matches||state.value>state.target)return;
  const age=sec-max(startedAt,state.impact),ok=state.value===state.target;
  const loop=(age-(ok?.56:1.12))%4.5;
  if(loop<0||loop>1.62)return;
  const big=state.roomForTen,p=loop/1.62,b=ok?boxes.friend:big?boxes.pizzaTen:boxes.pizzaOne;
  const d=clamp((p-.13)/.64),x=ok?b.x+39:b.x+(big?124:-61)*d,y=ok?b.y:b.y+9*sin(d*PI);
  if(!ok&&p>.13&&p<.83)pizzaPull(x,y,b,big?max(1,min(10,Math.round((124*d-12)/11))):1);
  gardenHand(x,y+10,-17,.79,p,ok?.5+.5*cos(p*TAU*2):ease((p-.81)/.19))
}
function pizzaPlay(){
  sky('#50d6f4');
  const b=boxes.pizzaTray;
  for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.4)*W/4+17*bob(i),115+31*sin(i*2),5*bob(i),.9);
  const top=b.y-b.h/2-boxes.pizzaTen.h;
  // Woven picnic cloth below the kitchen window.
  const edge=wide?2*L:0;
  ctx.save();ctx.beginPath();ctx.rect(edge,top,W-edge,H-top);ctx.clip();
  ctx.fillStyle='#fa6b54';ctx.fillRect(edge,top,W-edge,H-top);
  ctx.fillStyle='#fff8da49';
  for(let x=edge;x<W;x+=48)ctx.fillRect(x,top,24,H-top);
  for(let y=top;y<H;y+=48)ctx.fillRect(edge,y,W-edge,24);
  ctx.restore();grainLayer();
  place(tile(376,340,'#a14227',32,turn(0),true),R,b.y-22,0,1,4,.28,(b.h-46)/340);
  if(state.won)confetti(wonAt,1.7);
  const age=sec-(state.won?wonAt:pizzaChime?.at);
  const duet=state.won||(age>=0&&age<=1.05);
  pizzaChef();pizzaPot(true,duet);pizzaPot(false,duet);
  if(duet)pizzaDuet(max(0,age));
  pizzaBakes();
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'토끼 톡!':state.value>state.target?'화살표로 덜어 봐!':'치즈를 당겼다 놓아 봐!');
  place(tile(348,34,state.won?gold:white,15,turn(2)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,318);
  pizzaHelp();spray()
}
