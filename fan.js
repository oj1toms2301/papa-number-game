'use strict';
const fanStarts=[],fanNotes=[],fanRings=new Map();
let fanGust=null;
function fanTrim(n){
  fanGust=null;
  for(const a of [fanStarts,fanNotes])a.length=min(n,a.length);
  for(const [k,id] of fanRings)if(k>n){clearTimeout(id);fanRings.delete(k)}
}
function fanReset(){fanTrim(0)}
function fanLayout(){
  const h=wide?H-180:min(201,117+.37*(H-622));
  const top=wide?8:180+h,strip=min(134,96+.19*(H-top-325));
  hot('target','모을 나비 '+state.target+'마리 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','꿀벌 옆 노란 깃발을 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','나비 한 마리 빼기',L+106,135+h,90,90);
  hot('fanTray','꽃밭을 쓸어 나비 날리기',R,(H+top-strip-42)/2,380,H-top-strip-42);
  for(const big of [true,false])
    hot(big?'fanTen':'fanOne','부채를 쓸거나 톡 눌러 나비 '+(big?'열 마리':'한 마리')+' 부르기',
      R+(big?-94:94),H-42-strip/2,184,strip)
}

// Flutter through both banks of petals. Interpolate fast strokes so a
// finger crossing a whole flower in one frame still plays every column.
function fanBrush(g){
  const b=boxes.fanTray,at=now();
  const row=min(1,floor(2*clamp((g.y-b.y)/b.h+.5)));
  const col=min(9,floor(10*clamp((g.x-R)/372+.5)));
  if(g.row===row&&g.col===col)return;
  const from=g.row===row?g.col:col;
  for(let c=min(from,col);c<=max(from,col);c++){
    const j=row*20+floor(c/5)*10+c%5;
    for(const i of [j,j+5])if(i<state.value)fanNotes[i]=at+.022*abs(c-from)+(i===j?0:.075)
  }
  if(at-(g.note??-1)>.08){sound.fx('chime',col+1);g.note=at}
  g.row=row;g.col=col
}
function fanStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='fanTray')return fanBrush(g);
  g.swing=0;g.power=0;g.wind=0;
  sound.fx('paper')
}
function fanMove(g){
  if(g.id==='fanTray')return fanBrush(g);
  const dx=g.x-g.x0,dy=g.y-g.y0;
  g.swing=max(-1,min(1,dx/65));
  g.power=clamp(Math.hypot(dx,min(0,dy))/78);
  g.cancelled=dy>40&&dy>abs(dx);
  const dir=Math.sign(dx);
  if(!g.cancelled&&abs(dx-g.wind)>43){
    g.wind=dx;
    // Several sweeps can play the whole garden, without adding twice.
    const at=now();
    for(let i=0;i<state.value;i++)fanNotes[i]=at+.043*(dir>0?i%5:4-i%5)+.06*floor(i/10);
    if(at-(g.last??-1)>.19){sound.fx('flower',dir>0?4:2);g.last=at}
  }
}
function fanAction(g){
  if(g.id==='fanTray'||g.cancelled)return;
  const big=g.id==='fanTen',old=state.value,n=old+(big?10:1);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('작은 부채를 쓱!');sound.queue('more')}
    return
  }
  change(n);
  fanGust={big,at:state.change,dir:g.swing<0?-1:1};
  for(let i=old;i<n;i++){
    const delay=.033*(i-old),k=i+1;
    if(!reduce.matches)fanStarts[i]=state.change+delay;
    if(k%5||state.mute)continue;
    const ring=()=>{
      fanRings.delete(k);
      if(!state.won&&!document.hidden&&state.value>=k)sound.fx(k%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else fanRings.set(k,setTimeout(ring,(delay+.33)*1000))
  }
}

const fanColours=['#fa215f','#0081ea','#ff8615','#8536d9','#00987e'];
// Wings pivot independently around a single body. The darkest part stays
// visible even when the pleats close on a breeze.
function fanButterfly(x,y,w,i,angle,spread,lit){
  const glue=state.theme===2;
  const wing=memo('fan-wing'+i+glue,()=>cut(47,68,
    [[1,31],[7,17],[21,6],[36,1],[43,2],[46,9],[45,20],[39,29],[31,34],[38,40],[39,50],[34,60],[24,66],[14,65],[5,55],[1,43]],
    fanColours[i],.55,2.1,p=>{
      stroke(p,'M1 37L27 26M2 39L22 52','#51144e52',6);
      dot(p,30,16,8,'#fff9c7');dot(p,22,51,7,i===2?'#fa3260':gold);
      if(glue)pearl(p,47,68,false)
    }));
  const body=memo('fan-body',()=>cut(15,55,oval(7.5,27,7.5,26),ink,.38,1.25,p=>{
    stroke(p,'M3 22H12M3 33H12',gold,4)
  }));
  withPose(x,y,angle,w/104,()=>{
    if(lit){
      dot(ctx,0,0,58,navy,49);dot(ctx,0,0,53,'#fff714',44)
    }
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);
      place(wing,4+23*spread,3,0,spread,5, .27,1);
      stroke(ctx,'M2 -12Q4 -28 14 -32',ink,4);
      dot(ctx,15,-33,4.3,ink);
      ctx.restore()
    }
    place(body,0,6,0,1,1);dot(ctx,0,-16,10,ink);dot(ctx,-3,-18,2.3,white)
  })
}
function fanIcon(x,y,w){
  fanButterfly(x,y,w,0,-13+6*bob(1),.87+.13*bob(),false)
}
function fanBed(id){
  const b=boxes.fanTray,step=b.h/2;
  return {x:R+(id%2?94:-94),y:b.y+(floor(id/2)-.5)*step,h:min(159,step)}
}
function fanPieces(){
  const groups=[];
  for(let id=0;id*10<state.value;id++){
    const b=fanBed(id),row=[];
    for(let j=0;j<10&&10*id+j<state.value;j++){
      const i=10*id+j,c=j%5-2,u=reduce.matches?1:clamp((sec-(fanStarts[i]??-2))/.33);
      const hop=sin(PI*u),play=reduce.matches?0:max(sin(PI*clamp((sec-(fanNotes[i]??-2))/.54)),
        state.won?sin(PI*clamp((sec-wonAt-.072*j-.05*id)/.61)):0);
      const k=max(hop,play),w=min(27.3,.274*b.h)*(.62+.38*ease(u));
      const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:state.highlight===10*(id+1));
      row.push({index:i+1,box:id,x:b.x+c*33,
        y:b.y+b.h*((j<5?-.195:.195)+.012*c*c-.071*k+.028*(1-u)),
        width:w,height:.78*w,lit,play,hop,angle:c*2+2*bob(i)+3*k,
        spread:reduce.matches?1:1-(.09+.41*k)*(.5+.5*cos(8*t+i+5*k))})
    }
    groups.push(row)
  }
  return groups
}
function fanDraw(p){
  const i=p.index-1;
  fanButterfly(p.x,p.y,p.width,(floor(i/5)*2+state.round)%5,p.angle,p.spread,p.lit)
}
function fanBlossom(id){
  const glue=state.theme===2;
  return memo('fan-bloom'+id+glue,()=>cut(178,125,
    [[2,45],[7,32],[17,28],[16,18],[22,10],[35,7],[46,12],[57,3],[72,1],[89,8],[102,2],[119,3],[132,12],[146,7],[160,11],[166,21],[165,28],[175,37],[177,52],[169,62],[176,76],[175,89],[167,97],[157,98],[151,110],[136,114],[125,109],[112,120],[96,121],[88,115],[73,123],[58,119],[49,109],[34,114],[22,111],[16,100],[6,96],[2,82],[8,64]],
    ['#ff5999','#ffc00b','#a473ee','#33ccf0'][id],.8,2,p=>{
      for(const d of [-1,1])for(let i=-2;i<=2;i++){
        const x=89+33*i,y=62+d*24+2*i*i;
        dot(p,x,y,17.2,'#fff4d2',21.7)
      }
      seam(p,'M9 66Q89 49 169 66',white,1.7,[5,5]);
      if(glue)pearl(p,178,125,true)
    }))
}
function fanGarden(){
  const rows=beatRows(fanPieces());
  for(let id=0;id<4;id++){
    const b=fanBed(id),row=rows[id]||[],k=b.h/139;
    const full=row.length===10,at=fanStarts[id*10+9];
    const rise=full?(at==null||reduce.matches?1:ease((sec-at-.15)/.26)):0;
    place(fanBlossom(id),b.x,b.y,0,1,4,.29,k);
    withPose(b.x,b.y,0,min(k,1.1),()=>{
      dot(ctx,0,0,16,white,10);dot(ctx,0,0,14,full?gold:'#ffaf45',9);
      for(const d of [-1,1]){
        if(full||held('fanTray'))stroke(ctx,'M'+(d*6-2)+' -1q2 -5 4 0',ink,1.8);
        else dot(ctx,d*6,-2,1.8,ink)
      }
      stroke(ctx,'M-3 2q3 4 6 0',ink,1.9);
      if(rise)for(const d of [-1,1])place(spark,d*23,0,8*d,rise*(.86+.19*bob(id)),0)
    });
    for(const p of row)fanDraw(p)
  }
}

// Each pleat rotates about the brass pin. The number stays still even
// when the child sweeps back and forth across the fan.
function fanScale(b){return min(1.08,b.h/119)}
function fanTool(big){
  const id=big?'fanTen':'fanOne',b=boxes[id],g=held(id)?gesture:null;
  const glue=state.theme===2,z=fanScale(b);
  const age=fanGust?.big===big?max(0,sec-fanGust.at):2;
  const puff=reduce.matches?0:sin(PI*clamp(age/.52));
  const open=g?(g.cancelled?-.77:.22+.62*g.power):puff;
  const tilt=reduce.matches?0:g?g.swing*10:age<.52?fanGust.dir*puff*11:2*bob(+big);
  withPose(b.x,b.y+29*z,0,z,()=>{
    const span=(big?14:12)+2.3*open;
    for(let j=-4;j<=4;j++){
      const c=(big?['#f51e65','#ff7219','#ffd616','#5cca45','#00bca3','#009eef','#6a54ee','#bc43f9','#ff2895']:
        ['#fc601a','#ffcb11','#ff901d'])[(j+4)%(big?9:3)];
      const blade=memo('fan-leaf'+c+glue,()=>cut(26,79,[[0,6],[12,0],[26,5],[15,78],[11,78]],c,.56,1.3,p=>{
        stroke(p,'M13 3V78','#ffffff69',3);
        stroke(p,'M14 3L25 6L15 72Z','#96214234',5);
        seam(p,'M0 12Q12 8 26 12',white,1.8,[3,3]);dot(p,13,18,3.5,white);
        if(glue)pearl(p,26,79,false)
      }));
      withPose(0,0,j*span+tilt,big?1:.91,()=>place(blade,0,-39,0,1,2))
    }
    place(tile(19,31,'#a3492c',8),0,6,0,1,2);
    dot(ctx,0,7,6,gold);dot(ctx,-1,6,2,white);
    place(tile(73,38,'#523277',17),0,-19,0,1,3);
    place(tile(69,34,white,15),0,-20,0,1,1);
    if(g?.cancelled)stroke(ctx,'M-9 -29L9 -11M-9 -11L9 -29',coral,6);
    else label(big?'+10':'+1',0,-20,29,navy);
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);
      const arrow='M58 0h17l-6 -6m6 6l-6 6';
      stroke(ctx,arrow,white,5);
      stroke(ctx,arrow,navy,2.8);
      const breeze=g&&!g.cancelled?g.power:puff;
      if(breeze&&!reduce.matches)withPose(58,-50-9*breeze,12,.7*breeze,()=>{
        stroke(ctx,'M-30 4Q-18 -4 7 0T22 -12Q13 -19 12 -10M-12 11Q12 9 26 12',white,4)
      });
      ctx.restore()
    }
  })
}
function fanHero(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+1.7*bob(),min(1.05,a.h/139)*press('target'),()=>{
    place(tile(131,121,'#5d379f',24,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  withPose(b.x,b.y,0,min(1.04,b.h/195)*press('friend'),()=>{
    if(state.won){
      pic('flower',0,-12,127,17*bob());
      place(memo('fan-ok',()=>disk(76,'#008570',p=>stroke(p,'M18 38L32 52L59 24',cream,10))),0,-12,0,1,2)
    }else{
      const flag=memo('fan-flag',()=>cut(70,54,[[0,3],[19,1],[48,8],[69,5],[57,27],[69,49],[49,52],[18,46],[0,49]],gold,.78,2,p=>{
        seam(p,'M5 8Q25 3 57 14M6 43Q23 35 56 45',white,2)
      }));
      withPose(32,39,-9+3*bob(),1,()=>{
        stroke(ctx,'M0 4V-110',white,10);stroke(ctx,'M0 4V-110',navy,5);
        dot(ctx,0,-110,6,coral);
        place(flag,33,-79,4*bob(1),1,3);
        place(heartChip,29,-79,6*bob(),done?1.56+.17*bob():1.15)
      });
      const sway=(held('fanTen')||held('fanOne'))?gesture.swing:0;
      pic('bee',-30+7*sway,-10+6*bob()-6*hop(),125,-6+6*bob(1)+14*sway);
      if(done)for(const d of [-1,1])place(spark,63+23*d,-68+13*d,9*d,1.15+.23*bob(d))
    }
    place(tile(173,36,done?gold:white,16,turn(1)),0,71,0,1,3);
    label(state.won?'꽃밭 완성!':done?'노란 깃발을 톡!':'다 모으면 톡!',0,72,20,ink,157)
  });
  countLabel()
}
function fanHelp(){
  if(reduce.matches||gesture||state.tip||state.won||state.highlight||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.27);
  if(age<0||age%4.1>1.5)return;
  const p=(age%4.1)/1.5;
  if(done){
    const b=boxes.friend,z=min(1.04,b.h/195);
    gardenHand(b.x+53*z,b.y-43*z,-18,.79*z,p,.5+.5*cos(2*TAU*p))
  }else{
    const b=state.roomForTen&&age%8.2<4.1?boxes.fanTen:boxes.fanOne;
    gardenHand(b.x-58*cos(PI*p),b.y-22-10*sin(PI*p),-18,.76,p,1-sin(PI*p))
  }
}
function fanDance(){
  const b=boxes.fanTen,z=min(1.05,b.h/119),u=reduce.matches?.5:clamp((sec-wonAt)/1.91);
  const x=R+118*cos(PI*u),y=b.y-8*z;
  for(let i=0;i<5;i++){
    const d=(i-2)*10*z;
    const path='M'+(R+172)+' '+(b.y+d)+'Q'+R+' '+(b.y+d+26*z)+' '+x+' '+(y+d);
    stroke(ctx,path,white,12*z);stroke(ctx,path,fanColours[i],8*z)
  }
  pic('bee',x,y+5*z*bob(),105*z,8*bob());
  for(let j=0;j<6;j++)pic('flower',R+(j-2.5)*55,b.y+31*z+5*bob(j),28*z,j*19+12*bob(j),j*39)
}
function fanPlay(){
  sky('#72e3f8');
  const b=boxes.fanTray,top=b.y-b.h/2;
  if(!wide)for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.5)*W/4+12*bob(i),128+35*sin(i*2),3*bob(i),.81);
  ocean('#87dc4c',wide?H-143:top-58,t,2);
  ocean('#009a83',top+b.h-14,t,1);
  grainLayer();
  if(state.won)confetti(wonAt,1.8);
  fanHero();fanWind();fanGarden();
  if(state.won)fanDance();
  else{fanTool(true);fanTool(false)}
  const text=state.won?state.value+'마리 성공!':state.tip||
    (state.value===state.target?'노란 깃발을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('fanTray')?'나비가 춤을 춰!':gesture?.cancelled?'다시 부채 위로!':
      gesture?.power?'바람이 분다! 손을 떼 봐!':'부채를 옆으로 쓱!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);
  fanHelp();spray()
}

// Let the breeze climb between the two flowers, never above the numbers.
function fanWind(){
  if(reduce.matches||state.won)return;
  const live=held('fanTen')||held('fanOne');
  if(!live&&!fanGust||live&&gesture.cancelled)return;
  const u=live?gesture.power:clamp((sec-fanGust.at)/.78);
  if(u<=0||(!live&&u>=1))return;
  const b=(live?held('fanTen'):fanGust.big)?boxes.fanTen:boxes.fanOne;
  const dir=live?gesture.swing:fanGust.dir;
  const base=b.y-27,reach=boxes.fanTray.h*(live?.45*u:ease(u));
  ctx.save();ctx.globalAlpha=live?.8:.9*(1-u*u);
  for(let j=-1;j<=1;j++){
    const x=R+j*6,y=base-reach+9*j;
    const line='M'+(b.x+j*15)+' '+base+'C'+(b.x+dir*61)+' '+(base-76)+' '+(x-12*dir)+' '+(y+55)+' '+x+' '+y;
    stroke(ctx,line,white,6);stroke(ctx,line,[gold,coral,'#11d3dd'][j+1],3);
    place(spark,x,y,dir*u*170,.85,0)
  }
  ctx.restore()
}
