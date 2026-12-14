'use strict';

// The same paper duck appears in the bath, on the ticket and in the parade.
function duckIcon(x,y,width,hue=0,happy=false,angle=0){
  const glue=state.theme===2;
  const bird=memo('duck-body'+hue+glue+happy,()=>cut(76,65,
    [[1,31],[16,36],[25,32],[23,16],[31,5],[42,1],[54,3],[64,11],[66,20],
     [76,25],[73,30],[63,33],[68,43],[65,55],[54,63],[33,65],[14,58],[6,48]],
    ['#ffda0b','#ffec49','#ffba14','#ffe987'][hue],.56,1.8,p=>{
      stroke(p,'M9 52Q38 74 68 52','#ff9700',10);
      p.fillStyle='#ff5416';p.fill(pathOf([[60,22],[66,19],[76,20],[76,34],[61,31],[58,27]]));
      stroke(p,'M33 12Q38 6 44 7','#fffcbe',4);
      dot(p,42,31,5.8,'#ff8873',3.8);
      if(glue)pearl(p,76,65,true);
      if(happy)stroke(p,'M44 23Q49 13 54 23',ink,4);
      else{dot(p,49,21,4.9,ink,5.9);dot(p,50.5,19.5,1.6,white)}
    }));
  const wing=memo('duck-wing',()=>cut(32,17,[[0,0],[18,3],[26,1],[31,5],[32,11],[25,16],[13,17],[5,11]],'#ff9712',.42,1.1,
   p=>stroke(p,'M6 6Q17 13 25 6','#ffcf22',3)));
  withPose(x,y,angle,width/76,()=>{
    place(bird,0,0,0,1,4);
    place(wing,-7,12,12*bob(hue)+20*happy,1,2)
  })
}
const duckBursts=new Map();
const duckFlights=[],duckDrop=.36,duckStep=.028;
let duckWake=null;
function duckTrim(n){
  while(duckFlights.length>n)clearTimeout(duckFlights.pop()?.bell)
}
function duckReset(){duckBursts.clear();duckWake=null;duckTrim(0)}
function duckRelease(from,to,at){
  // Keep each duck's clock during quick sweeps. The next duck in the
  // same column waits for the lower one to reach the water.
  duckTrim(from);
  for(let i=from;i<to;i++){
    const after=duckFlights[i-1],below=duckFlights[i-10];
    duckFlights[i]={at:max(at,after?after.at+duckStep:at,below?below.at+duckDrop:at)}
  }
  if(state.mute||floor(from/5)===floor(to/5))return;
  // One bell for a big bubble, at the completed row even for 17 → 27.
  const ten=floor(to/10)>floor(from/10),mark=to-to%(ten?10:5);
  const bird=duckFlights[mark-1];
  const ring=()=>{
    if(!document.hidden&&state.value>=mark)sound.fx(ten?'ten':'half')
  };
  // Match the first audible note in fx.js after the short pickup.
  if(reduce.matches)ring();
  else bird.bell=setTimeout(ring,(bird.at+duckDrop-now())*1000-(ten?43:42))
}
const duckButtons=['duckTen','duckA','duckB','duckC'];
function duckLayout(){
  const h=wide?H-180:min(223,120+(H-622)*.47);
  const top=wide?0:180+h,strip=min(126,95+(H-top-322)*.14);
  hot('target','모을 오리 '+state.target+'마리 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','고래를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','오리 한 마리 빼기',L+146,135+h,90,90);
  duckButtons.forEach((id,i)=>hot(id,i?'작은 거품, 오리 한 마리':'큰 거품, 오리 열 마리',R+(i?94*i-136:-139),top+strip/2,i?92:100,strip));
  hot('duckBath','물결을 저어 오리와 놀기',R,(H+top+strip)/2,380,H-top-strip)
}
// A single finger breaks a chain once, even when the browser coalesces
// several moves into one. A small bubble never drags in an accidental ten.
function duckPop(g,i){
  if(g.popped.has(i))return;
  g.popped.add(i);
  const n=state.value+(i?1:10);
  if(n>40){
    const over=state.value>state.target;
    tip(over?'화살표로 덜어 봐!':state.value===state.target?'고래를 톡!':'작은 거품 톡!');
    sound.queue(over?'minus':state.value===state.target?'tapWhale':'more');
    return
  }
  duckBursts.set(i,now());
  const before=state.value;
  change(n);
  duckRelease(before,n,state.change)
}
function duckRipple(g){
  const b=boxes.duckBath;
  duckWake={x:clamp((g.x-b.x)/b.w+.5)*2-1,y:clamp((g.y-b.y)/b.h+.5),at:now()};
  sound.fx('duck',1+floor(8*clamp((g.x-R)/380+.5)));
  g.last=g.x;g.lastY=g.y
}
function duckStart(g){
  if(g.id==='duckBath'){duckRipple(g);return}
  if(sound.counting)sound.stop();
  state.highlight=0;g.popped=new Set();g.last=g.x;
  duckPop(g,duckButtons.indexOf(g.id))
}
function duckMove(g){
  if(g.id==='duckBath'){
    if(Math.hypot(g.last-g.x,g.lastY-g.y)>36)duckRipple(g);
    return
  }
  const a=boxes.duckA;
  if(abs(g.y-a.y)<=a.h/2&&abs(g.x-g.x0)>max(22,22/scale)){
    for(let i=1;i<=3;i++){
      const x=boxes[duckButtons[i]].x;
      if(min(g.last,g.x)<=x+28&&max(g.last,g.x)>=x-28)duckPop(g,i)
    }
  }
  g.last=g.x
}
function duckBubble(i){
  const b=boxes[duckButtons[i]],age=sec-(duckBursts.get(i)??-5);
  const p=reduce.matches?1:clamp(age/.49),r=i?35:min(47,b.h*.45);
  const z=r/48*(p===1?1:.36+.64*ease(p)+.14*sin(PI*p));
  const soap=memo('duck-soap'+i,()=>disk(96,['#ef277e','#0069be','#1461c1','#0078b0'][i],c=>{
    const rainbow=c.createLinearGradient(5,5,87,92);
    ['#fffba5','#ffb1e8','#ffffff','#98f5ff','#7bfcba'].forEach((t,j)=>rainbow.addColorStop(j/4,t));
    c.strokeStyle=rainbow;c.lineWidth=5;c.beginPath();c.arc(48,48,44,0,TAU);c.stroke();
    stroke(c,'M18 28Q27 14 42 14',white,6);dot(c,14,37,2.5,white);
    stroke(c,'M63 80Q74 75 78 66','#ffffffa0',5)
  }));
  withPose(b.x,b.y+3*bob(i),2*bob(i+1),z,()=>{
    place(soap,0,0,0,1,6);
    label(i?'+1':'+10',-1,2,i?42:36,white,73);
    twinkle(32,-29,i,1.22)
  });
  if(p<1)for(let j=0;j<9;j++){
    const a=TAU*j/9,k=r*(.76+.73*ease(p));
    place(j%2?water:spark,b.x+cos(a)*k,b.y+sin(a)*k+10*p*p,90+j*40,1.15*(1-p))
  }
}
function duckFrame(){
  const b=boxes.duckBath,top=b.y-b.h/2;
  return {top,pitch:min(78,(b.h-62)/4),base:H-51}
}
function duckPieces(){
  const {top,pitch,base}=duckFrame(),rows=[];
  const still=reduce.matches,wave=duckWake,win=state.won&&!still;
  for(let i=0;i<state.value;i++){
    const row=floor(i/10),j=i%10,x=R+(j-4.5)*34+(j<5?-7:7);
    const floorY=base-pitch*row-min(24,pitch*.5);
    const age=!still&&duckFlights[i]?sec-duckFlights[i].at:9;
    const landed=age-duckDrop,fall=clamp(age/duckDrop),splash=sin(PI*clamp(landed/.29));
    const ripple=wave&&!still?sin(PI*clamp((sec-wave.at-abs(x-R-wave.x*190)*.0016)/.46)):0;
    const dance=win?sin(PI*clamp((sec-wonAt-.057*j-.07*row)/.6)):0;
    const mark=state.highlight,lit=!!mark&&(mark%10?i+1===mark:row===mark/10-1);
    const y=max(top+17,floorY-min(170,floorY-top-21)*(1-fall*fall)+1.55*bob(j/3+row)
      -min(12,pitch*.16)*max(splash,ripple,dance,lit&&!still?.7:0));
    const width=min(29,pitch*.69)*(.81+.19*fall);
    (rows[row]??=[]).push({i,x,y,width,height:width*65/76,lit,splash,age,landed,happy:win||lit||ripple>.15,angle:3*bob(i)-6*(1-fall)-6*ripple})
  }
  return rows
}
function duckFoam(){
  const b=boxes.duckBath,u=duckWake?clamp((sec-duckWake.at)/.78):1;
  if(u===1||reduce.matches)return;
  const x=R+duckWake.x*153,y=b.y+(duckWake.y-.5)*(b.h-96)-20;
  ctx.save();ctx.globalAlpha=.96*(1-u*u);
  for(let i=0;i<2;i++){
    const r=12+57*ease(max(0,u-i*.19));
    ctx.beginPath();ctx.ellipse(x,y,r,r*.49,0,0,TAU);
    ctx.lineWidth=(1-u)*3;ctx.strokeStyle=i?white:'#58fdff';ctx.stroke()
  }
  for(let i=0;i<7;i++){
    const a=i*TAU/7;
    drop(x+cos(a)*39*ease(u),y+24*sin(a)*ease(u)-24*sin(PI*u),i*51,.78*(1-u))
  }
  ctx.restore()
}
function duckBath(){
  const {pitch,base}=duckFrame(),rows=beatRows(duckPieces()),h=pitch*4+11;
  // Two five-duck rafts share a single wave and a contrasting central seam.
  withPose(R,base-h/2+6,0,1,()=>{
    place(tile(373,220,'#fe5674',43,1,true),0,2,0,1,6,.33,h/220);
    place(tile(358,220,'#097cb7',39,2),0,-3,0,1,4,.27,(h-11)/220);
    // Sunlit ripples float behind the flock, including in an empty bath.
    for(let i=0;i<23;i++){
      const x=(i*107%319)-159+3*bob(i),y=(i*41%103/103-.5)*(h-35);
      const r=3+i%4;
      dot(ctx,x,y,r,'#88fbff59',r*.63);
      dot(ctx,x-r*.4,y-r*.32,1.3,'#f1ffffd1')
    }
  });
  for(let j=0;j<4;j++){
    const y=base-j*pitch;
    for(const side of [-1,1]){
      const x=R+side*92;
      withPose(x+1.8*bob(j+side),y-5+bob(j),.66*bob(j+side),1,()=>{
        const lake=memo('duck-lake'+j,()=>cut(168,15,[[0,6],[13,1],[30,5],[51,0],[70,4],[86,1],[104,5],[118,2],[144,6],[161,1],[168,5],[158,12],[17,14]],
          ['#36e3d3','#34c8ff','#30dddc','#43caff'][j],.6,.9));
        place(lake,0,0,0,1,2,.19,min(1.14,pitch/49))
      })
    }
    const last=rows[j]?.[9];
    if(last&&last.landed>=0){
      const u=clamp(last.landed/.32);
      place(heartChip,R,y-7,0,.55*(.52+.48*ease(3*u)+.29*sin(PI*u)))
    }
  }
  duckFoam();
  for(const row of rows)for(const p of row){
    if(p.age<0)continue;
    if(p.lit)dot(ctx,p.x,p.y,16,white);
    if(p.splash)for(const d of [-1,1])drop(p.x+14*d,p.y-8*p.splash,d*23,.53*p.splash);
    duckIcon(p.x,p.y,p.width,(floor(p.i/10)+state.round)%4,p.happy,p.angle)
  }
}
function duckWhale(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+bob(),min(1.07,a.h/146)*press('target'),()=>{
    place(tile(130,125,'#e61e60',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  withPose(b.x,b.y,0,min(1.08,b.h/177)*press('friend'),()=>{
    const cheer=state.won&&!reduce.matches;
    pic('whale',0,-18+6*bob()-9*hop(),174+9*hop(),5*bob(2));
    if(done)for(const d of [-1,1])place(heartChip,74*d,-46+7*bob(d),-12*d,1.06);
    if(cheer)for(let j=0;j<19;j++){
      const u=clamp((sec-wonAt-j*.051)/1.12);
      if(u<=0||u>=1)continue;
      const x=-15+(j%2?1:-1)*(63+j*4)*u,y=-48-(49+j%5*8)*sin(u*PI)+76*u*u;
      const r=(7+j%4*3)*sin(PI*u);
      dot(ctx,x,y,r,'#fffaddeb');dot(ctx,x,y,r*.75,'#29cced');dot(ctx,x-r*.24,y-r*.32,r*.24,white)
    }
    place(tile(159,40,done?gold:white,18,turn(1)),0,60,0,1,4);
    label(state.won?'퐁당! 신난다!':done?'고래를 톡!':'다 모으면 톡!',0,60,20,ink,144)
  });
  withPose(L-144,boxes.count.y,0,.91,()=>{drop(0,1,3*bob(),2.4);twinkle(18,-9,2)});
  countLabel()
}
function duckPlay(){
  scenery(0,wide?H*.68:H*.58);
  if(state.won)confetti(wonAt,1.72);
  duckWhale();duckButtons.forEach((_,i)=>duckBubble(i));duckBath();
  const text=state.won?state.value+'마리 성공!':state.tip||
    (state.value===state.target?'고래를 톡!':state.value>state.target?'화살표로 덜어 봐!':'거품을 톡톡!  옆으로 쓱!');
  place(tile(292,32,state.won?gold:white,14,turn(1)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,269);
  if(!state.won&&!gesture&&!reduce.matches&&state.value<state.target){
    const age=(sec-max(state.impact,startedAt))%4.8;
    if(age>2&&age<3.4){
      const p=(age-2)/1.4,x=boxes.duckA.x+188*p,y=boxes.duckA.y+26;
      withPose(x,y,0,sin(PI*p),()=>{dot(ctx,0,0,12,white);dot(ctx,0,0,9,coral);twinkle(-19,0,2)})
    }
  }
  spray()
}
