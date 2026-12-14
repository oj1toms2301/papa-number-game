'use strict';

// Both cans pour toward the garden. A tilt winds up the pour, and lifting
// commits one helping. A tap has the same result. Cancelling spends nothing.
function gardenLayout(){
  const h=wide?H-180:min(217,132+.42*(H-622));
  const top=wide?0:180+h,strip=min(137,102+.19*(H-top-310));
  hot('target','모을 튤립 '+state.target+'송이 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','고슴도치를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','튤립 한 송이 빼기',L+146,135+h,90,90);
  hot('gardenTen','무지개 물뿌리개를 기울이거나 톡, 열 송이',R-94,top+strip/2,184,strip);
  hot('gardenOne','노랑 물뿌리개를 기울이거나 톡, 한 송이',R+94,top+strip/2,184,strip);
  hot('gardenBed','꽃밭을 쓸어 나비와 연주하기',R,(H+top+strip)/2,380,H-top-strip)
}
let gardenWind;
const gardenStarts=[],gardenDrops=[],gardenRings=new Map(),gardenPours={};
function gardenReset(){
  gardenWind=null;
  gardenStarts.length=gardenDrops.length=0;
  delete gardenPours.gardenTen;delete gardenPours.gardenOne;
  for(const timer of gardenRings.values())clearTimeout(timer);
  gardenRings.clear()
}
function gardenTrim(){
  gardenStarts.length=min(gardenStarts.length,state.value);
  gardenDrops.length=min(gardenDrops.length,state.value);
  for(const [mark,timer] of gardenRings)if(mark>state.value){
    clearTimeout(timer);gardenRings.delete(mark)
  }
}
function gardenStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='gardenBed'){gardenMove(g);return}
  g.lean=0;sound.fx('paper')
}
function gardenMove(g){
  if(g.id==='gardenBed'){
    const b=boxes.gardenBed;
    const u=clamp(.5+(g.x-R)/b.w),v=clamp((g.y-b.y+b.h/2)/(b.h-45));
    const note=min(10,1+floor(10*u)),row=min(3,floor(v*4));
    if(note!==g.note||row!==g.row){
      g.note=note;g.row=row;sound.fx('chime',note)
    }
    gardenWind={x:(u-.5)*b.w,y:v,at:now()};
    return
  }
  const d=g.id==='gardenTen'?1:-1;
  g.lean=max(-1,min(1,(d*(g.x-g.x0)+.33*(g.y-g.y0))/53))
}
function gardenTime(i){return .43+.026*(i%10)}
function gardenAction(g){
  if(g.id==='gardenBed')return;
  const before=state.value,n=before+(g.id==='gardenTen'?10:1);
  if(n>40){
    const done=before===state.target,over=before>state.target;
    tip(done?'고슴도치를 톡!':over?'화살표로 덜어 봐!':'작은 물뿌리개를 톡!');
    sound.queue(done?'tapHedge':over?'less':'more');return
  }
  change(n);
  const pour={id:g.id,at:state.change,lean:g.lean||0};
  gardenPours[g.id]=pour;
  for(let i=before;i<n;i++){
    gardenStarts[i]=reduce.matches?-1:pour.at;
    gardenDrops[i]=pour
  }
  const ten=floor(before/10)<floor(n/10);
  if(state.mute||(!ten&&n%10!==5))return;
  const mark=ten?n-n%10:n;
  const bell=()=>{
    gardenRings.delete(mark);
    if(!document.hidden&&state.value>=mark)sound.fx(ten?'ten':'half')
  };
  if(reduce.matches)bell();
  else gardenRings.set(mark,setTimeout(bell,gardenTime(mark-1)*1000-43))
}

// Spines, face, ears and paws have separate folds. The crown uses round
// daisies, distinct from the pointed tulips that carry the count.
function gardenIcon(x,y,width,win=false,joy=0){
  const glue=state.theme===2;
  const back=memo('garden-spines'+glue,()=>cut(184,130,
    [[8,94],[0,71],[12,75],[3,46],[18,49],[18,26],[38,32],[44,10],[59,19],[73,0],
     [89,12],[104,1],[117,17],[137,7],[141,26],[164,17],[162,40],[182,37],[174,61],
     [184,66],[171,84],[182,93],[161,102],[159,116],[125,127],[77,130],[37,124],[17,113],
     [20,103],[1,103]],'#893952',.83,2,p=>{
      stroke(p,'M13 99Q16 30 89 29Q166 27 167 94','#b65338',25);
      for(let i=0;i<13;i++){
        const a=PI*(i-6)/12;
        stroke(p,'M'+(92+69*sin(a))+' '+(88-62*cos(a))+'l'+(9*sin(a))+' '+(-10*cos(a)),'#ffab54',4.5)
      }
      if(glue)pearl(p,184,130,false)
    }));
  const ear=memo('garden-ear',()=>disk(31,'#f29053',p=>dot(p,15,15,10,'#ff6279')));
  const face=memo('garden-face',()=>cut(136,85,
    [[1,54],[8,29],[20,9],[38,1],[55,5],[68,17],[82,4],[99,0],[114,7],[128,25],
     [136,54],[129,70],[106,80],[72,85],[31,81],[10,72]],cream,.65,1.65,p=>{
      stroke(p,'M-5 51Q7 86 72 79T141 47','#ffc373',5)
    }));
  const paw=memo('garden-paw',()=>cut(32,21,oval(16,10,16,10),'#f88a53',.4,1.3,p=>{
    stroke(p,'M11 20L12 13M21 19L20 13','#ad3c37',2.3)
  }));
  const blink=!reduce.matches&&t%3.6<.12;
  withPose(x,y,2*bob(2),width/190,()=>{
    place(back,0,0,2*bob(3),1,5);
    for(const d of [-1,1])place(ear,50*d,-17-4*joy,8*bob(d),1,3);
    withPose(0,14-3*joy,3*bob(1),1,()=>{
      place(face,0,0,0,1,4);
      for(const d of [-1,1]){
        dot(ctx,d*46,13,11,'#ff8b83',7);
        if(win||blink)stroke(ctx,'M'+(d*31-8)+' 2q8 -14 16 0',ink,4.8);
        else{dot(ctx,d*31,-2,6.3,ink,8.2);dot(ctx,d*31-2,-5,2.5,white)}
      }
      dot(ctx,0,6,13,ink,9);dot(ctx,-4,3,4,white,2.4);
      if(win){
        dot(ctx,0,23,10,ink,6+joy*4);dot(ctx,0,26+3*joy,7,coral,3)
      }else stroke(ctx,'M0 13v4q-7 11 -16 3M0 17q7 11 16 3',ink,3.4)
    });
    for(const d of [-1,1])place(paw,d*39,53-8*joy,d*(15+18*joy),1,3);
    if(win){
      const daisy=memo('garden-daisy',()=>cut(37,37,
        Array.from({length:72},(_,i)=>{
          const a=i*TAU/72,r=15+3.5*cos(6*a);
          return [18+r*cos(a),18+r*sin(a)]
        }),white,.5,1,p=>{dot(p,18,18,8,'#ff9100');dot(p,16,16,5,gold)}));
      for(let j=-2;j<=2;j++){
        const u=reduce.matches?1:clamp((sec-wonAt-abs(j)*.065)/.31);
        const z=(1-.11*abs(j))*(ease(u)+.18*sin(PI*u));
        place(daisy,28*j,-47+4.8*j*j+3*bob(j),j*18+104*u,z,4)
      }
    }
  })
}
function gardenFriend(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+bob(2),min(1.08,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#0058af',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  withPose(b.x,b.y,0,min(1.06,b.h/174)*press('friend'),()=>{
    const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*8)):hop();
    gardenIcon(0,-18+2*bob()-5*joy,177,state.won,joy);
    if(done)for(const d of [-1,1])place(heartChip,85*d,-54+4*bob(d),d*10,1.12);
    place(tile(174,40,done?gold:white,18,turn(1)),0,66,0,1,4);
    label(state.won?'꽃 왕관이 뿅!':done?'고슴도치를 톡!':'다 모으면 톡!',0,66,20,ink,155)
  });
  gardenButterfly(L-145,boxes.count.y+5*bob(1),1.22,-16+5*bob());
  countLabel()
}

// The tip and the jet share one local coordinate system. Record which can
// watered each stem so that rapid taps can leave several pours in flight.
function gardenPose(id,age,lean=0){
  const b=boxes[id],big=id==='gardenTen',d=big?1:-1;
  const z=min(.99,(b.h-7)/123)*(big?1:.9);
  const tilt=lean<0?lean*12:lean*29;
  const a=age<0?tilt:age<.12?tilt+(36-tilt)*ease(age/.12):
    age<.36?36:age<.73?36*(1-ease((age-.36)/.37))-4*sin((age-.36)*TAU/.37):0;
  return {x:b.x-d*13*z,y:b.y+2,d,z,a}
}
// Let the last real drops leave the nozzles before the cans start dancing.
function gardenDance(){
  if(!state.won)return null;
  const start=max(wonAt,(gardenPours.gardenTen?.at??-1)+.31,(gardenPours.gardenOne?.at??-1)+.31);
  const age=max(0,sec-start);
  if(reduce.matches)return {joy:1,beat:.5,phase:.69};
  const phase=age/.72%1;
  return {joy:ease(age/.31),beat:.5-.5*cos(phase*TAU),phase}
}
function gardenCan(id,dance){
  const big=id==='gardenTen',glue=state.theme===2,active=held(id);
  const pour=gardenPours[id],age=reduce.matches||!pour?1:max(0,sec-pour.at);
  let {x,y,d,z,a}=gardenPose(id,active?-1:age,active?gesture.lean:pour?.lean);
  const joy=dance?.joy||0,beat=dance?.beat||0;
  if(joy){
    a+=(24*beat-4-a)*joy;
    x-=d*(13-6*beat)*joy;
    y-=z*(8-8*beat)*joy;
    z*=1-.21*joy
  }
  const hue=big?'#006bbe':'#ef6b13',body=big?'#f12070':'#ffca05';
  const handle=memo('garden-handle'+big,()=>cut(54,64,
    [[54,2],[24,1],[9,6],[1,18],[0,37],[8,54],[25,64],[51,62],[50,48],[26,48],
     [16,38],[16,23],[23,16],[52,16]],hue,.61,1.8,p=>{
      seam(p,'M48 9L24 8Q4 10 8 32Q9 60 44 55',cream,1.6,[4,3])
    }));
  const spout=memo('garden-spout'+big,()=>cut(63,56,
    [[0,31],[12,25],[56,0],[63,12],[22,50],[0,56]],hue,.71,1.8,p=>{
      stroke(p,'M17 29L62 4',big?'#23edff':gold,6)
    }));
  const nozzle=memo('garden-nozzle'+big,()=>cut(25,37,
    [[1,10],[13,0],[23,1],[25,35],[13,36],[0,26]],big?'#00d3bf':'#ff9e00',.7,1.4,p=>{
      for(let i=0;i<4;i++)dot(p,18,6+8*i,2,navy)
    }));
  const can=memo('garden-can'+big+glue,()=>cut(100,76,
    [[0,1],[100,1],[95,62],[88,73],[63,76],[36,76],[12,73],[6,65]],body,.81,1.85,p=>{
      if(big){
        const colors=['#6333ca','#0083ff','#00dfa8','#ffed18','#ff8427'];
        colors.forEach((color,j)=>stroke(p,'M-8 '+(65-5*j)+'Q50 '+(89-5*j)+' 108 '+(65-5*j),color,6))
      }else{
        for(let i=0;i<13;i++)stroke(p,'M'+(9*i-9)+' 74l12 -16','#ff8814',5)
      }
      stroke(p,'M0 11Q54 21 100 10',big?'#aa0f51':'#ed7412',7);
      if(glue)pearl(p,100,76,false)
    }));
  const lip=memo('garden-lip'+big,()=>cut(108,19,oval(54,9,53,9),hue,.51,1.5,p=>{
    dot(p,54,10,43,'#56edfe',5);stroke(p,'M22 10Q49 7 64 10',white,2)
  }));
  withPose(x,y,d*a,z,()=>{
    withPose(0,0,0,d,()=>{
      place(handle,-49,-3,0,1,3);
      place(spout,57,6,0,1,3);
      place(nozzle,86,-16,-30,1,3);
      place(can,0,4,0,1,5);
      place(lip,0,-33,0,1,2);
      if(active){
        const k=gesture.lean,z=.39+.33*abs(k);
        const q=a*PI/180;
        drop(97+sin(q)*9*z,-16+cos(q)*9*z,-a,z)
      }
    },1);
    withPose(0,big?0:5,-d*a*.7,press(id)*abs(1-2*joy),()=>{
      if(joy<.5){
        place(tile(big?82:69,46,big?'#4931a4':'#fffbda',22,turn(big?0:1)),0,0,0,1,3);
        label(big?'+10':'+1',0,0,34,big?white:ink,big?73:57)
      }else{
        for(const side of [-1,1]){
          dot(ctx,side*30,6,8,big?'#ff9995':'#ff6838',5);
          stroke(ctx,'M'+(side*20-7)+' 0q7 -13 14 0',big?white:ink,4.5)
        }
        dot(ctx,0,7,8,ink,4+5*beat);
        dot(ctx,0,9+3*beat,5,'#ff8075',2.5)
      }
    })
  });
  // Two drops meet between the cans, then bloom into one paper heart.
  if(!joy||reduce.matches)return;
  const u=clamp((dance.phase-.21)/.43);
  if(u<=0||u>=1)return;
  const q=a*PI/180;
  const tx=x+d*z*(97*cos(q)+16*sin(q)),ty=y+z*(97*sin(q)-16*cos(q));
  const h=boxes[id].y;
  drop(tx+(R-tx)*u,ty+(h-4-ty)*u-17*sin(PI*u),d*(68+51*u),.89*joy*sin(PI*u))
}
function gardenHeart({joy,phase}){
  const bloom=sin(PI*clamp((phase-.51)/.49));
  const y=boxes.gardenTen.y-4-9*bloom;
  const size=joy*(1.12+1.04*bloom);
  place(heartChip,R,y,0,size,4);
  for(const d of [-1,1])twinkle(R+d*(16+12*bloom),y+d*12,d,joy*(.75+.4*bloom))
}
function gardenRain(p){
  const pour=gardenDrops[p.i];
  if(reduce.matches||!pour||p.age>=gardenTime(p.i))return;
  const emit=.12+.021*(p.i%10);
  const {x,y,d,z,a}=gardenPose(pour.id,emit,pour.lean);
  const angle=a*PI/180;
  const startX=x+d*z*(97*cos(angle)+16*sin(angle)),startY=y+z*(97*sin(angle)-16*cos(angle));
  const land=gardenTime(p.i)-.12;
  for(let j=0;j<3;j++){
    const u=(p.age-emit-.024*j)/(land-emit);
    if(u<0||u>=1)continue;
    const dx=p.x-startX,dy=p.base-startY;
    const tx=startX+dx*u+d*5*j*sin(PI*u),ty=startY+dy*u*u;
    drop(tx,ty,-Math.atan2(dx,2*dy*u)*180/PI,.83-.22*j)
  }
}

// Four window boxes, each split by a ladybird-sized gap into two fives.
// Their rims and the base of each stem share the same baseline.
function gardenFrame(){
  const b=boxes.gardenBed,pitch=min(80,(b.h-46)/4);
  return {pitch,top:b.y-b.h/2+(b.h-46-4*pitch)/2}
}
function gardenPieces(){
  const {pitch,top}=gardenFrame(),rows=[],still=reduce.matches;
  for(let i=0;i<state.value;i++){
    const j=i%10,r=floor(i/10),x=R+(j-4.5)*32+(j<5?-17:17);
    const base=top+(r+.8)*pitch;
    const at=gardenStarts[i]??(i>=changedFrom?state.change:0);
    const age=still||!at||at<0?9:max(0,sec-at),landed=age-gardenTime(i);
    const rise=clamp(1+landed/.17);
    const lit=!!state.highlight&&(state.highlight%10?i+1===state.highlight:r===state.highlight/10-1);
    const gust=gardenWind&&!still?sin(PI*clamp((sec-gardenWind.at-.0016*abs(x-R-gardenWind.x))/.42)):0;
    const cheer=state.won&&!still?sin(PI*clamp((sec-wonAt-.049*j-.07*r)/.57)):0;
    const hop=still?0:max(cheer,gust,sin(PI*clamp(landed/.29)),lit?.72:0);
    const width=min(27,pitch*.62)*(.48+.52*ease(rise));
    const height=min(44,pitch*.697)*(.43+.57*ease(rise))+min(9,pitch*.057+max(0,pitch-45)*.18)*hop;
    (rows[r]??=[]).push({i,index:i+1,x,y:base-height/2,base,width,height,lit,rise,hop,age,landed,
      angle:3*bob(i)+10*gust+7*cheer})
  }
  return rows
}
function gardenDraw(p){
  const color=(2*floor(p.i/10)+floor((p.i%10)/5)+state.round+4)%4,glue=state.theme===2;
  const tulip=memo('garden-tulip'+color+glue,()=>cut(64,53,
    [[0,3],[19,15],[32,0],[45,15],[64,3],[62,32],[57,43],[46,50],[32,53],[17,51],[6,43],[1,33]],
    ['#ff1064','#ff9900','#ae3fef','#008eee'][color],.71,2.2,k=>{
      stroke(k,'M-2 9Q27 23 29 46M65 12Q54 14 48 25','#fffdc54a',9);
      stroke(k,'M9 16L10 23',white,4);
      if(glue)pearl(k,64,53,true)
    }));
  const stem=memo('garden-stem',()=>cut(62,56,
    [[0,15],[14,17],[26,30],[27,0],[35,0],[36,32],[48,22],[62,21],[55,41],[32,56],[9,40]],
    '#00a75a',.62,1.8,k=>{
      stroke(k,'M2 18L30 48L59 25','#9beb29',5)
    }));
  const z=p.width/64,cy=p.base-p.height+26*z;
  if(p.lit){
    dot(ctx,p.x,p.y,16,white,p.height/2+3);
    dot(ctx,p.x,p.y,14.5,gold,p.height/2+1.5)
  }
  place(stem,p.x,(cy+p.base)/2,0,z,2,.25,(p.base-cy+2)/56);
  withPose(p.x,cy,p.angle,z,()=>{
    place(tulip,0,0,0,1,3);
    if(p.hop>.24||state.won)stroke(ctx,'M-17 3q5 -9 11 0M6 3q5 -9 11 0',ink,4.3);
    else for(const d of [-1,1])dot(ctx,12*d,0,4,ink,5.3);
    stroke(ctx,'M-5 9q5 7 10 0',ink,3.5)
  });
  if(p.lit||p.hop>.5)twinkle(p.x+9,cy-7,p.i,1)
}
function gardenLady(r,y,age){
  const wing=memo('garden-lady',()=>cut(14,24,oval(7,12,7,12),'#ff3522',.5,1.2,p=>{
    dot(p,7,7,3.1,ink);dot(p,8,15,2.5,ink);dot(p,4,12,1.5,white)
  }));
  const u=reduce.matches?1:clamp(age/.29),k=sin(PI*u);
  withPose(R+4*k*sin(u*TAU),y-33*(1-ease(u)),6*bob(r)+k*18,.94+.1*k,()=>{
    dot(ctx,0,-10,9,ink);dot(ctx,0,1,13,ink);
    for(const d of [-1,1]){
      dot(ctx,4*d,-12,2.6,white);dot(ctx,4*d,-12,1.3,ink);
      place(wing,d*(6+3*k),3,-d*(8+k*24),d,2,.25,1)
    }
  });
  if(k>.1)twinkle(R+10,y-16,r,1.4*k)
}
function gardenBeds(){
  const {pitch,top}=gardenFrame(),rows=beatRows(gardenPieces());
  const boxPiece=memo('garden-box',()=>cut(163,22,
    [[0,0],[163,0],[158,10],[153,21],[10,21],[5,11]],'#db4826',.59,1.5,p=>{
      stroke(p,'M1 5H162','#ff9e36',8);
      seam(p,'M8 15H155','#ffdf54',2.4,[5,6])
    }));
  for(const row of rows)for(const p of row)gardenRain(p);
  for(let r=0;r<4;r++){
    const base=top+(r+.8)*pitch;
    const last=rows[r]?.[9];
    if(last?.rise===1)gardenLady(r,base-pitch*.31,last.landed);
    for(const p of rows[r]||[])gardenDraw(p);
    const h=min(16,pitch*.24);
    for(const d of [-1,1])place(boxPiece,R+97*d,base+.28*h,0,1,3,.25,h/22)
  }
}

function gardenButterfly(x,y,z,a){
  const wing=memo('garden-wing',()=>cut(28,40,
    [[0,20],[7,6],[22,1],[27,6],[25,15],[20,22],[24,28],[19,37],[8,40],[1,30]],
    '#7740dd',.68,1.5,p=>{
      dot(p,14,13,9,'#ff477c',7);dot(p,13,29,6,gold);
      dot(p,18,10,3.25,cream);dot(p,10,16,2.3,cream)
    }));
  withPose(x,y,a,z,()=>{
    for(const d of [-1,1]){
      const flap=.75+.25*cos(16*t);
      place(wing,d*14*flap,0,d*6,d*flap,3,.26,1)
    }
    stroke(ctx,'M-6 -17L0 -10L6 -17',ink,2);
    dot(ctx,0,2,3.6,ink,12);dot(ctx,0,-9,5,ink)
  })
}
function gardenFlutter(){
  if(!gardenWind||reduce.matches)return;
  const u=held('gardenBed')?0:clamp((sec-gardenWind.at)/.79);
  if(u===1)return;
  const {top,pitch}=gardenFrame();
  // Land on the rim, below the faces, so a resting finger never
  // makes a group look one tulip short.
  const row=min(3,floor(gardenWind.y*4)),y=top+(row+.785)*pitch;
  const x=R+gardenWind.x*.9+9*sin(6*t)*u;
  for(let j=0;j<6;j++){
    const a=TAU*j/6+1.9*t;
    twinkle(x+cos(a)*(22+44*u),y+sin(a)*(20+22*u)-18*u,j,1.27*(1-u))
  }
  ctx.save();ctx.globalAlpha=clamp(1.3-1.3*u);
  gardenButterfly(x,y,min(.72,pitch*.009)*(1-.6*u),8*bob(1));
  ctx.restore()
}
function gardenHand(x,y,angle,z,p,lift){
  withPose(x,y,angle,z,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*p));
    dot(ctx,0,0,13+10*lift,coral);dot(ctx,0,0,8+10*lift,gold);
    ctx.translate(0,-17*lift);
    const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  })
}
function gardenCue(){
  if(reduce.matches||gesture||state.won||state.tip||state.highlight||state.value>state.target)return;
  if(state.value===state.target){
    // The voice invites a tap. Show the cheek twice per cycle.
    const age=sec-max(startedAt,state.impact)-.61;
    if(age<0||age%2.9>1.32)return;
    const p=(age%2.9)/1.32,b=boxes.friend,z=min(1.06,b.h/174);
    const lift=.5+.5*cos(2*TAU*p);
    gardenHand(b.x+43*z,b.y+8*z,-24,.78*z,p,lift);
    return
  }
  const age=sec-max(startedAt,state.impact)-1.85;
  if(age<0||age%5>1.66)return;
  const p=(age%5)/1.66,d=state.roomForTen&&age%10<5?1:-1,b=d===1?boxes.gardenTen:boxes.gardenOne;
  const k=.5-.5*cos(PI*clamp((p-.15)/.56)),lift=clamp((p-.71)/.29);
  gardenHand(b.x+d*(57*k-16),b.y+9+11*k*k,-15+d*31*k,.73,p,lift)
}
function gardenPlay(){
  sky('#65e1ff');
  const b=boxes.gardenBed;
  for(let i=0;i<(wide?5:3);i++){
    const x=W*(i+.19)/(wide?5:3)+16*bob(i);
    place(cloud[turn(i)],x,86+abs(sin(i*5))*87+5*bob(i),4*bob(i),.73+.23*sin(i),3)
  }
  for(let i=0;i<3;i++)ocean(['#d6ee45','#82d847','#00ad83'][i],H-b.h*[1.13,.81,.38][i],t,i);
  grainLayer();
  leaves(R-211,H+8,1.09,1);leaves(R+211,H+8,1.09,-1);
  if(wide)leaves(2,H+8,1.47,1);
  if(state.won)confetti(wonAt,1.75);
  gardenFriend();
  const dance=gardenDance();
  gardenCan('gardenTen',dance);gardenCan('gardenOne',dance);
  if(dance)gardenHeart(dance);
  gardenBeds();gardenFlutter();
  const text=state.won?state.value+'송이 성공!':state.tip||
    (state.value===state.target?'고슴도치를 톡!':state.value>state.target?'화살표로 덜어 봐!':'물뿌리개를 기울여 봐!  톡 해도 돼!');
  place(tile(348,34,state.won?gold:white,15,turn(2)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,318);
  gardenCue();spray()
}
