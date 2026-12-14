'use strict';
// Leave the number untouched until the lifted net is released. Each group
// has a lamp between the two schools of five, out of the swimmers' path.
const pondBirth=[],pondEcho=[],pondBells=new Map();
const pondLightDelay=.18;
let pondSplash=null;
function pondClearBells(n=0){
  for(const [k,timer] of pondBells)if(k>n){
    clearTimeout(timer);pondBells.delete(k)
  }
}
function pondTrim(n){
  pondSplash=null;
  pondClearBells(n);
  for(const a of [pondBirth,pondEcho])a.length=min(n,a.length)
}
function pondReset(){pondTrim(0)}
function pondLayout(){
  const h=wide?H-180:min(201,117+.37*(H-622)),top=wide?8:180+h;
  const strip=min(134,96+.19*(H-top-325));
  hot('target','모을 별고기 '+state.target+'마리 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','달님 옆 노란 깃발을 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','별고기 한 마리 빼기',L+106,135+h,90,90);
  hot('pondTray','연못을 쓸어 별고기와 물방울 연주하기',R,(H+top-strip-42)/2,380,H-top-strip-42);
  for(const big of [true,false])hot(big?'pondTen':'pondOne',
    '뜰채를 위로 당기거나 톡 눌러 별고기 '+(big?'열 마리':'한 마리')+' 건지기',
    R+(big?-94:94),H-42-strip/2,184,strip)
}
function pondBrush(g){
  const b=boxes.pondTray,at=now(),r=min(3,floor(4*clamp((g.y-b.y)/b.h+.5)));
  // Use the same split as the fish, so tapping the fish beside the lamp
  // reaches its own column even on a partially filled row.
  const dx=g.x-R,c=dx<0?max(0,min(4,floor((dx+19)/33+5))):min(9,max(5,floor((dx-19)/33+5)));
  if(g.row===r&&g.col===c)return;
  // Interpolate a flick in either direction, even on a slow device.
  const start=g.row===r?g.col:c;
  for(let j=min(start,c);j<=max(start,c);j++){
    const i=r*10+j;
    if(i<state.value){g.hit=true;pondEcho[i]=at+.024*abs(j-start)}
  }
  if(at-(g.note??-1)>.086){sound.fx('bubble',c+1);g.note=at}
  g.row=r;g.col=c
}
function pondStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='pondTray')return pondBrush(g);
  g.pull=0;g.cancelled=false;sound.fx('paper')
}
function pondMove(g){
  if(g.id==='pondTray')return pondBrush(g);
  const up=g.y0-g.y,dx=abs(g.x-g.x0);
  g.pull=clamp(up/70);
  if(!g.raised&&up>=30){g.raised=true;sound.fx('bubble',5)}
  g.cancelled=!(up>=14&&up>=.4*dx||!g.raised&&Math.hypot(up,dx)<=18)
}
function pondAction(g){
  if(g.id==='pondTray'||g.cancelled)return;
  const old=state.value,n=old+(g.id==='pondTen'?10:1);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('작은 뜰채를 톡!');sound.queue('more')}
    return
  }
  change(n);
  if(!reduce.matches)pondSplash={id:g.id,at:state.change};
  for(let k=old+1;k<=n;k++){
    if(!reduce.matches)pondBirth[k-1]=state.change+.041*(k-1-old);
    if(k%5||state.mute)continue;
    const ring=()=>{
      pondBells.delete(k);
      if(!state.won&&!document.hidden&&state.value>=k)sound.fx(k%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else pondBells.set(k,setTimeout(ring,1000*(pondBirth[k-1]+pondLightDelay-now())))
  }
}
function pondLine(r){
  const b=boxes.pondTray,h=b.h/4;
  return {y:b.y+(r-1.5)*h,h:min(h,94)}
}
function pondPieces(){
  const rows=[];
  for(let i=0;i<state.value;i++){
    const r=floor(i/10),j=i%10,b=pondLine(r),dir=j<5?1:-1;
    const birth=reduce.matches?1:clamp((sec-(pondBirth[i]??-2))/.45);
    const echo=reduce.matches?0:sin(PI*clamp((sec-(pondEcho[i]??-2))/.57));
    const wave=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt-.068*j-.095*r)/.63)):0;
    const jump=max(echo,wave,sin(PI*birth)),w=min(28,.56*b.h)*(.66+.34*ease(birth));
    const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:state.highlight===10*(r+1));
    (rows[r]??=[]).push({index:i+1,box:r,lit,jump,dir,
      x:R+(j-4.5)*33-dir*19,
      y:b.y+b.h*(.048+.024*bob(i)-.121*jump+.052*(1-birth)),
      width:w,height:.74*w,angle:dir*(2*bob(i+1)-6*jump)})
  }
  return rows
}
const pondDyes=['#ff2861','#f79100','#8a31e9','#008763','#ff5422','#0062da'];
// The split tail turns at a separate fold. The eyes and the little gold
// star stay on the body as the fish swims towards the centre light.
function pondFish(x,y,w,dye,dir,angle,jump,lit,phase){
  const glue=state.theme===2;
  const tail=memo('lake-tail'+dye,()=>cut(26,54,[[25,20],[9,3],[2,1],[0,6],[6,26],[1,49],[4,53],[13,49],[26,34]],dye,.65,2.5,p=>{
    stroke(p,'M5 10L20 25M6 44L20 29','#ffffff8c',4)
  }));
  const fish=memo('lake-fish'+dye+glue,()=>cut(75,66,
    [[0,33],[7,22],[19,14],[27,3],[36,0],[45,10],[57,12],[69,20],[75,32],[71,45],[63,52],[50,58],[40,58],[31,66],[24,65],[23,56],[11,50],[2,40]],
    dye,.61,2.5,p=>{
      stroke(p,'M15 46Q38 65 68 45','#fffbcb70',9);
      if(glue){p.save();p.globalAlpha=.65;pearl(p,75,66,false);p.restore()}
      const badge=pathOf(star(24,33,14));
      stroke(p,badge,white,3.6);p.fillStyle='#ffe729';p.fill(badge);
      dot(p,52,27,10,white);dot(p,54,28,7,ink);dot(p,56,25,2.5,white);
      dot(p,45,42,6,'#ff88ac',4);stroke(p,'M55 40Q61 47 66 39',ink,3.1)
    }));
  withPose(x,y,angle,w/100,()=>{
    if(lit){
      dot(ctx,0,0,56,navy,48);dot(ctx,0,0,51,'#ffef29',43)
    }
    ctx.scale(dir,1);
    const fin=reduce.matches?0:sin(7*t+phase+6*jump);
    withPose(-22,0,fin*(7+13*jump),1,()=>place(tail,-12,0,0,.88+.12*fin,2,.22,1));
    place(fish,10,0,0,1,4)
  })
}
function pondIcon(x,y,w){
  pondFish(x,y,w,pondDyes[0],1,-12+5*bob(),.5,false,0);
  for(let j=0;j<2;j++)pondBubble(x+w*(.39+.1*j),y-w*(.28+.17*j)+w*.025*bob(j),w*(.073-.024*j))
}
function pondDraw(p){
  pondFish(p.x,p.y,p.width,pondDyes[(floor((p.index-1)/5)+state.round)%6],
    p.dir,p.angle,p.jump,p.lit,p.index)
}
function pondBubble(x,y,r){
  dot(ctx,x,y,r,white);dot(ctx,x,y,r*.79,'#29d4f4');dot(ctx,x-r*.25,y-r*.27,r*.3,white)
}
function pondPool(r){
  const glue=state.theme===2;
  return memo('lake-water'+r+glue,()=>cut(373,71,
    [[1,29],[6,17],[16,11],[31,12],[48,7],[67,11],[86,7],[104,6],[123,11],[152,5],[177,9],[195,5],[218,10],[249,4],[272,9],[291,6],[313,10],[336,6],[356,12],[369,23],[373,41],[366,56],[342,64],[320,61],[293,66],[264,63],[238,67],[206,61],[186,66],[158,63],[133,66],[104,62],[80,68],[59,62],[31,64],[14,59],[4,49]],
    ['#6addff','#79f4cd','#78d6fc','#83f7f8'][r],1.13,2,p=>{
      stroke(p,'M3 14Q27 23 54 16T110 15T167 16M204 16Q236 21 264 15T321 15T370 14','#fcffffb9',4);
      stroke(p,'M0 53Q35 67 65 58T130 58T194 58T262 58T327 57T380 51','#007ec341',12);
      // Soft flecks only. No large star shapes among the counted fish.
      if(glue){
        p.save();p.globalAlpha=.47;
        p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,373,71);
        p.restore()
      }
    }))
}
function pondLamp(x,y,z,on,phase){
  const lamp=memo('lake-lamp'+on,()=>cut(32,40,[[7,1],[25,1],[32,12],[31,27],[25,39],[7,39],[1,30],[0,14]],
    on?'#ff7d00':'#3d6095',.65,1.8,p=>{
      dot(p,16,20,12,on?'#ffe444':'#6899c5',17);
      seam(p,'M9 6Q3 20 9 34M23 6Q29 20 23 34',white,1.1,[2,3])
    }));
  withPose(x,y,4*bob(phase),z,()=>{
    if(on){
      dot(ctx,0,0,23,'#fffd97a8',26);
      dot(ctx,0,0,20,'#ffef37bd',23)
    }
    stroke(ctx,'M0 16V29',coral,3);
    for(const d of [-1,1])place(tile(18,6,ink,2),0,d*20,0,1,1);
    place(lamp,0,0,0,1,2);
    if(on)place(spark,0,0,0,.91+.12*bob(phase),0)
  })
}
function pondWater(){
  const rows=beatRows(pondPieces());
  for(let r=0;r<4;r++){
    const b=pondLine(r),row=rows[r]||[],full=row.length===10,at=pondBirth[10*r+9];
    place(pondPool(r),R,b.y,0,1,4,.25,b.h/77);
    const light=full&&(reduce.matches||at==null||sec>=at+pondLightDelay);
    const pulse=light&&!reduce.matches&&at!=null?sin(PI*clamp((sec-at-pondLightDelay)/.48)):0;
    pondLamp(R,b.y,min(.89,b.h/76)*(1+.1*pulse),light,r);
    for(const p of row)pondDraw(p)
  }
}

function pondNet(big){
  const id=big?'pondTen':'pondOne',b=boxes[id],z=min(1.06,b.h/119);
  const g=held(id)?gesture:null,glue=state.theme===2;
  const age=pondSplash?.id===id?clamp((sec-pondSplash.at)/.66):1;
  const pop=reduce.matches?0:sin(PI*age),lift=g&&!g.cancelled?g.pull:pop;
  const dy=reduce.matches?0:4*bob(+big)-13*lift;
  const mesh=memo('lake-net'+big+glue,()=>cut(114,78,
    [[1,22],[8,12],[26,5],[52,1],[77,3],[99,9],[112,20],[113,34],[103,53],[87,68],[69,76],[46,77],[25,69],[11,54],[3,39]],
    big?'#9d41dc':'#fa567d',.82,2.2,p=>{
      for(let j=-6;j<10;j++)for(const d of [-1,1])
        stroke(p,'M'+(16*j)+' 0l'+(d*70)+' 80','#fffdbd9c',2.7);
      stroke(p,pathOf(oval(57,27,52,22)),white,12);
      const rim=p.createLinearGradient(0,0,114,0);
      const dyes=big?['#ff2468','#ff7d12','#ffdb13','#80d738','#00ded2','#1379ff','#8d23dc']:['#ffae00','#ff6b00','#ffae00'];
      dyes.forEach((c,i)=>rim.addColorStop(i/(dyes.length-1),c));
      stroke(p,pathOf(oval(57,27,52,22)),rim,8);
      if(glue)pearl(p,114,78,false)
    }));
  withPose(b.x,b.y,0,z,()=>{
    const wake=big?87:75;
    for(const d of [-1,1]){
      withPose(0,0,0,d,()=>{
        const ripple='M18 39Q'+wake+' 39 '+(wake-6)+' 29Q'+(wake-9)+' 25 51 25';
        stroke(ctx,ripple,'#83fcff',3);
        stroke(ctx,'M40 45Q59 45 69 41',white,2.3)
      },1)
    }
    withPose(0,dy+2,0,big?1:.86,()=>{
      place(tile(18,46,'#ff8b17',8),0,28,0,1,4);
      for(let j=0;j<3;j++)stroke(ctx,'M-6 '+(32+6*j)+'l12 -4',white,3);
      place(mesh,0,-8,0,1,5)
    });
    const arrow='M0 12V-12M-8 -4L0 -12L8 -4';
    for(const d of [-1,1]){
      withPose(69*d,-5+(reduce.matches?0:5*bob(+big)-11*lift),0,1,()=>{
        stroke(ctx,arrow,navy,8);stroke(ctx,arrow,white,4.3)
      });
      if(lift>.01&&!reduce.matches){
        for(let j=0;j<3;j++)pondBubble(d*(43+7*j+10*pop),-18+10*j-(44-6*j)*lift,3+2*lift)
      }
    }
    const y=dy-7;
    place(tile(big?72:58,34,white,16),0,y,0,1,3);
    if(g?.cancelled)withPose(0,y,0,1,()=>stroke(ctx,'M-9 -9L9 9M-9 9L9 -9',coral,6));
    else label(big?'+10':'+1',0,y,26,navy,big?52:38);
    if(g&&!g.cancelled)for(const d of [-1,1])place(spark,d*39,dy-17,15*d,.85,0)
  })
}
function pondHero(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+1.5*bob(),min(1.05,a.h/139)*press('target'),()=>{
    place(tile(131,121,'#005b95',24,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  withPose(b.x,b.y,0,min(1.04,b.h/195)*press('friend'),()=>{
    withPose(30,32,4+3*bob(),1,()=>{
      stroke(ctx,'M0 6V-108',white,10);stroke(ctx,'M0 6V-108',navy,5);
      const flag=memo('lake-flag',()=>cut(60,54,[[0,1],[14,1],[45,8],[60,4],[49,27],[60,51],[43,53],[21,46],[0,49]],gold,.69,2,p=>{
        seam(p,'M7 7Q22 5 49 13M7 42Q23 36 49 45',white,2)
      }));
      dot(ctx,0,-108,6,coral);
      place(flag,30,-78,0,1,3);
      place(heartChip,26,-78,6*bob(),done?1.4+.17*bob():1.1)
    });
    const pull=held('pondTen')||held('pondOne')?gesture.pull:0;
    pic('moon',-31,-15+5*bob()-6*pull,122,5*bob(1)+9*pull);
    if(done)for(const d of [-1,1])place(spark,58+22*d,-48-12*d,15*d,1.2+.21*bob(d));
    place(tile(175,36,done?gold:white,16,turn(1)),0,71,0,1,3);
    label(state.won?'별고기 소풍!':done?'노란 깃발을 톡!':'다 모으면 톡!',0,72,20,ink,159)
  });
  countLabel()
}
function pondHint(){
  if(reduce.matches||gesture||state.tip||state.won||state.highlight||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.3);
  if(age<0||age%4>1.4)return;
  const p=(age%4)/1.4;
  if(done){
    const b=boxes.friend,z=min(1.04,b.h/195);
    gardenHand(b.x+55*z,b.y-44*z,-18,.79*z,p,.5+.5*cos(2*TAU*p))
  }else{
    const b=state.roomForTen&&age%8<4?boxes.pondTen:boxes.pondOne;
    gardenHand(b.x+42,b.y+b.h*(.18-.56*p),-18,.67,p,.3)
  }
}
function pondBoat(){
  const b=boxes.pondTen,z=min(1.11,b.h/126),u=reduce.matches?.5:ease((sec-wonAt)/2.06);
  const boat=memo('lake-boat',()=>cut(164,52,[[0,2],[72,18],[112,14],[164,1],[136,45],[117,51],[38,51],[26,44]],'#ff4c62',.94,2,p=>{
    stroke(p,'M9 18Q83 42 155 17',gold,11);
    seam(p,'M16 31Q89 54 145 30',white,2.5)
  }));
  withPose(R+(u-.5)*165,b.y+10*z+3*bob(),3*bob(),z,()=>{
    stroke(ctx,'M-59 1Q0 -66 59 1',white,4);
    // Carry one light per full school, including the fourth light at 40.
    const lights=floor(state.value/10);
    for(let j=0;j<lights;j++){
      const dx=(j-(lights-1)/2)*34;
      pondLamp(dx,-27+.005*dx*dx,.82,true,j)
    }
    place(boat,0,9,0,1,4);
    for(let j=0;j<3;j++)stroke(ctx,'M'+(-90+32*j)+' '+(26+j*7)+'q22 6 62 1',white,3)
  })
}
function pondPlay(){
  const b=boxes.pondTray,top=b.y-b.h/2;
  const glow=ctx.createLinearGradient(0,0,0,wide?H:top+32);
  glow.addColorStop(0,['#41268d','#19449c','#6c208f'][state.round%3]);
  glow.addColorStop(.61,'#9a56e5');glow.addColorStop(1,'#ff98a7');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  for(let j=0;j<18;j++){
    const x=L-181+((j*79)%363),y=12+(j*53)%(wide?H-38:top-22);
    twinkle(x,y,j,.57+.25*cos(j))
  }
  ocean('#0479bf',wide?H-115:top-36,t,1);
  ocean('#084d98',top+b.h-10,t,2);grainLayer();
  if(state.won)confetti(wonAt,1.8);
  pondHero();pondWater();
  if(state.won)pondBoat();
  else{pondNet(true);pondNet(false)}
  const text=state.won?state.value+'마리 성공!':state.tip||
    (state.value===state.target?'노란 깃발을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('pondTray')?(gesture?.hit?'별고기가 춤을 춰!':'물결이 찰랑!'):gesture?.cancelled?'위로 다시 쓱!':
      gesture?.pull?'손을 떼면 퐁당!':'뜰채를 위로 쓱!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);
  pondHint();spray()
}
