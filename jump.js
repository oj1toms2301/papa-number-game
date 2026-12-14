'use strict';

// The frog follows one continuous path. A row turns at each multiple of ten.
// Flowering lily pads are the count. Unvisited water has only dashed ripples.
const jumpBackHint='화살표 −1 톡! 또는 아래로 쓱!';
function jumpLayout(){
  const heroH=wide?H-180:min(204,96+(H-622)*.5);
  const y=90+heroH/2,bar=90+heroH+45;
  hot('target','갈 수 '+state.target+' 다시 듣기',L-107,y,154,heroH);
  hot('friend','깃발을 톡 눌러 도착 확인',L+78,y,208,heroH);
  hot('count','같이 세기',L,bar,196,90);
  hot('minus','한 칸 뒤로',L+146,bar,90,90);
  const top=wide?0:bar+45;
  // Reserve at least 224 units for the pond and 32 for the hint.
  // Even at the shortest portrait height (622), both controls keep 90.
  const toolH=min(156,(H-top)*.335,H-top-256);
  const room=H-top-toolH-32;
  hot('jumpPond','연못을 길게 올려 열 칸, 짧게 올려 한 칸, 아래로 한 칸 뒤로. 톡 누르면 같이 세기',R,top+room/2,382,room);
  hot('jumpTen','큰 연잎을 위로 튕겨 열 칸 폴짝',R-82,H-toolH/2,202,toolH);
  hot('jumpOne','작은 연잎을 위로 튕겨 한 칸 폴짝',R+107,H-toolH/2,158,toolH)
}
function jumpStep(g){
  const rise=g.y0-g.y;
  if(g.id==='jumpPond')return rise>=64?10:rise>=24?1:rise<=-32?-1:0;
  // A wobbly tap and a flick both launch the spring. Pull back to cancel.
  if(rise<=-32||abs(g.x-g.x0)>max(64,1.6*rise))return 0;
  return g.id==='jumpTen'?10:1
}
function jumpAction(id,g){
  const step=jumpStep(g);
  if(!step){
    if(id==='jumpPond')assist();
    else{tip('위로 폴짝!',1.25);sound.fx('paper')}
    return
  }
  const v=state.value+step;
  if(v>=0&&v<=40){change(v);return}
  if(state.value===state.target){tip('깃발을 톡!',1.6);sound.queue(tapCue())}
  else if(state.value>state.target){tip(jumpBackHint,1.6);sound.queue('less')}
  else{tip('한 칸씩 폴짝!',1.6);sound.queue('more')}
}
function jumpPitch(){
  return min(88,(boxes.jumpPond.h-10)/4)
}
function jumpWidth(width){
  return max(36,36/scale,width)
}
function jumpSpot(n){
  const b=boxes.jumpPond,j=floor((max(n,1)-1)/10),i=n-1-10*j;
  const x=n?((i-4.5)*31+(i<5?-5:5))*(j%2?-1:1):-170;
  // Leave the extra headroom above the last row, not below the first.
  const y=(2-j)*jumpPitch()-9+1.5*sin(i*.9+j+t*2);
  return {x:b.x+x,y:b.y+y,width:27,height:18,index:n}
}
function jumpPieces(){
  return Array.from({length:Math.ceil(state.value/10)},(_,j)=>
    Array.from({length:min(10,state.value-j*10)},(_,i)=>jumpSpot(j*10+i+1)))
}

// Separate feet, folded scarf, face, eyelids and pupils. The scarf and
// feet stretch out in midair, then fold back under the frog on landing.
function jumpIcon(x,y,width,leap=0,angle=0){
  const glue=state.theme===2;
  const face=memo('frog-face'+glue,()=>cut(102,74,
    [[0,49],[4,34],[10,27],[11,14],[17,5],[26,1],[36,3],[44,10],
     [58,10],[66,3],[76,1],[85,5],[91,14],[92,27],[98,34],[102,49],
     [96,61],[85,68],[67,73],[34,73],[17,68],[6,61]],'#8ee736',.76,2,p=>{
       dot(p,51,68,44,'#fffdc9',24);
       if(glue)pearl(p,102,74,true);
       for(const d of [-1,1]){
         dot(p,51+25*d,22,15,white);
         dot(p,51+34*d,44,10,'#ff7761',6);
         dot(p,49+34*d,42,2,'#ffbf91');
         dot(p,51+4*d,35,1.8,'#3e8840',2.3)
       }
    }));
  const foot=memo('frog-foot'+glue,()=>cut(38,26,
    [[0,17],[3,8],[11,2],[26,1],[32,7],[37,14],[37,21],[31,25],[25,19],[20,26],[15,25],[11,19],[6,24],[1,22]],'#37c447',.6,1.6,p=>{
      if(glue)pearl(p,38,26,true)
    }));
  const scarf=memo('frog-scarf'+glue,()=>cut(62,26,
    [[0,1],[33,4],[57,13],[62,21],[38,26],[19,15],[5,14],[12,9]],coral,.71,1.5,p=>{
      stroke(p,'M19 1L16 16M26 4L23 19',gold,4);
      if(glue)pearl(p,62,26,true)
    }));
  withPose(x,y,angle,width/120,()=>{
    place(scarf,-27,24-17*leap,4*bob(2)+25*leap);
    for(const d of [-1,1])place(foot,38*d,30+10*leap,d*(-18+55*leap));
    place(face,0,-6-5*leap,0,1,4);
    withPose(0,-6-5*leap,0,1,()=>{
      for(const d of [-1,1]){
        const xx=d*25+2*sin(t*1.7),yy=-16;
        if(t%3.7>3.53)stroke(ctx,'M'+(xx-8)+' -15q8 -10 16 0',ink,5);
        else{dot(ctx,xx,yy,9.8,ink,11);dot(ctx,xx-3,yy-4,3.5,'#fff')}
      }
      ctx.fillStyle=ink;ctx.fill(new Path2D('M-19 6Q0 11 19 6C16 30 -16 30 -19 6'));
      dot(ctx,0,18,9,'#ff7677',4.5)
    })
  })
}
function jumpFlower(p,active){
  const row=floor((p.index-1)/10),glue=state.theme===2;
  const bloom=memo('pond-bloom'+row+glue,()=>cut(54,36,
    [[0,17],[5,8],[14,3],[28,0],[43,3],[51,11],[54,20],[50,28],[39,34],
     [29,36],[23,27],[19,35],[7,30],[2,24]],'#72d936',.6,1.8,c=>{
      for(const d of [-1,1])stroke(c,'M27 18l'+(20*d)+' 4m'+(-20*d)+' -4l'+(16*d)+' -10','#159a55',2);
      dot(c,27,18,18,'#166e56',13);
      const petals=Array.from({length:60},(_,i)=>{
        const a=i*PI/30,r=14+2.5*cos(5*a);return [27+sin(a)*r,17-cos(a)*r]
      });
      c.fillStyle=['#ff578c','#ff742f','#9951ed','#ff3f49'][row];c.fill(pathOf(petals));
      stroke(c,pathOf(petals),white,2.8);
      dot(c,27,17,6.3,'#ffd83b');dot(c,25,15,2.2,white);
      if(glue)pearl(c,54,36,true)
    }));
  if(active){
    dot(ctx,p.x,p.y,15.5,white,13.5);dot(ctx,p.x,p.y,14.5,gold,12)
  }
  place(bloom,p.x,p.y,3*bob(p.index),p.width/54,active?6:3)
}

function jumpGate(){
  const a=boxes.target,b=boxes.friend,active=state.value===state.target;
  const z=min(1.06,b.h/174),x=b.x,y=b.y-19*z,glue=state.theme===2;
  withPose(a.x,a.y,-4+bob(1),min(1.05,a.h/151)*press('target'),()=>{
    place(tile(130,128,coral,22,turn(0),true),0,0,0,1,6);
    label('갈 곳',0,-36,19,white);
    label(state.target,0,12,65,white,105)
  });
  const finish=memo('finish-flag'+glue,()=>cut(86,59,
    [[0,0],[20,1],[54,9],[86,2],[73,29],[86,53],[58,59],[24,54],[0,50]],coral,.86,1.9,p=>{
      for(let i=0;i<8;i++)for(let j=0;j<6;j++){
        if((i+j)%2)continue;
        p.fillStyle=white;p.fillRect(i*11,j*10,11,10)
      }
      if(glue)pearl(p,86,59,true)
    }));
  withPose(x,y,0,z*press('friend'),()=>{
    pic('rainbow',0,10,183,-2+2*bob());
    const u=state.won&&!reduce.matches?ease((sec-wonAt)/.6):0;
    withPose(-22-34*u,37,-8-13*u+2*bob(),1,()=>{
      stroke(ctx,'M0 0V-91',white,11);stroke(ctx,'M0 0V-91',navy,7);
      dot(ctx,0,-91,8,gold);dot(ctx,-2,-94,3,white);
      place(finish,43,-55,3*bob(2)+5*hop(),1,4,.25,.93+.065*bob(2))
    });
    place(cloud[turn(0)],0,37,0,1.21,5);
    if(active)for(const d of [-1,1])twinkle(79*d,-22+7*bob(d),d,1.7);
    place(tile(165,40,active?gold:white,19,turn(2)),0,78,-2,1,4);
    label(state.won?'도착!':active?'깃발을 톡!':'다 오면 톡!',0,78,20,ink,136)
  });
  if(!state.won||reduce.matches)countLabel();
  return {x,y:y+3*z,width:97*z}
}
function jumpPad(id){
  const b=boxes[id],big=id==='jumpTen',glue=state.theme===2;
  const g=gesture;
  const drag=held(id)||held('jumpPond')&&jumpStep(g)===(big?10:1);
  const force=drag?clamp((g.y0-g.y)/68):0;
  const fresh=state.change>startedAt&&state.value-changedFrom===(big?10:1);
  const kick=fresh&&!reduce.matches?sin(PI*clamp((sec-state.change)/.28)):0;
  const z=min(1,b.h/134),size=big?1:.76;
  const leaf=memo('jump-pad'+glue,()=>cut(177,75,
    [[1,35],[12,17],[37,6],[70,1],[115,2],[139,5],[163,16],[176,31],[175,46],[162,58],
     [128,69],[96,75],[87,59],[72,74],[44,69],[14,57],[4,46]],'#b7f540',1.12,2.5,p=>{
      dot(p,89,75,120,'#12b06a',22);
      for(const d of [-1,1]){
        stroke(p,'M89 37l'+(74*d)+' 8m'+(-74*d)+' -8l'+(58*d)+' -22','#7ddb3d',5);
        dot(p,89+64*d,27,5,white);dot(p,96+64*d,33,2,white)
      }
      if(glue)pearl(p,177,75,false)
    }));
  withPose(b.x,b.y,0,size,()=>{
    const lift=drag?-11+26*force:2*bob(big?0:2)+12*kick;
    if(drag){
      dot(ctx,0,0,97,'#fff48880',54);
      for(const d of [-1,1])twinkle(83*d,-32,d,1.5)
    }
    place(tile(143,26,'#084c81',13,turn(0)),0,46,0,1,4);
    // The spring folds when pressed, then stretches with the finger.
    withPose(0,48,0,1,()=>{
      const coil='M-43 0L42 -10L-42 -22L43 -34L-43 -46';
      stroke(ctx,coil,white,11);stroke(ctx,coil,big?'#fc4c61':'#ffb01b',7)
    },1+lift/46);
    place(leaf,0,-lift,-2+2*bob(2),press(id),6,.28,.87*press(id));
    label(big?'+10':'+1',0,-lift-3,37,navy,92,3);
    const arrow='M0 -42V-62M-12 -51L0 -63L12 -51';
    withPose(0,1-lift*.42,0,1,()=>{
      stroke(ctx,arrow,white,11);stroke(ctx,arrow,big?'#fc3552':'#f6820b',6)
    })
  },size*z)
}
function jumpCue(){
  if(gesture||state.won||state.tip||state.highlight||reduce.matches)return;
  const age=sec-max(startedAt,state.impact,state.bump?.time||0)-2;
  if(age<0||age%5>1.35)return;
  const phase=(age%5)/1.35,delta=state.target-state.value;
  const pad=delta>0,b=delta<0?boxes.minus:delta===0?boxes.friend:
    delta>=10?boxes.jumpTen:boxes.jumpOne;
  const x=b.x+(pad?48:18),y=b.y+(pad?8-58*phase:4*bob()+4);
  withPose(x,y,-18,.76,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*phase));
    if(pad)stroke(ctx,'M0 0v'+(58*phase),white,4,[3,6]);
    dot(ctx,0,0,11,coral);
    const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  })
}

// Keep numbers on the banks, outside the countable flowers. Alternate
// direction so the next step after 10, 20 or 30 is always straight up.
function jumpPath(){
  const path=new Path2D();
  for(let i=1;i<=40;i++){
    const {x,y}=jumpSpot(i);
    path.lineTo(x,y);
    if(i>state.value)stroke(ctx,pathOf(oval(x,y,10,6)),'#caffff9c',2,[4,3]);

  }
  stroke(ctx,path,'#ceffff80',2,[1,7]);
  for(let i=10;i<=30;i+=10){
    const {x,y}=jumpSpot(i);
    withPose(x,y-jumpPitch()*.5,0,1,()=>stroke(ctx,'M-5 2L0 -3L5 2','#ddffffab',2))
  }
}
function jumpPose(gate){
  const b=boxes.jumpPond,still=reduce.matches;
  const dist=state.value-changedFrom;
  const k=still||state.change<=startedAt?1:clamp((sec-state.change)/(dist===10?.52:.31));
  const arc=4*k*(1-k);
  function perch(n){
    const p=jumpSpot(n),width=jumpWidth(min(n?59:36,(jumpPitch()-22)*1.08));
    return {x:p.x,y:p.y-11-width*.39,width}
  }
  const a=perch(changedFrom),c=perch(state.value);
  const flight=state.won&&!still?clamp((sec-wonAt-.12)/.85):0,leap=4*flight*(1-flight);
  const x=a.x+(c.x-a.x)*k;
  const width=a.width+(c.width-a.width)*k;
  const y=max(b.y-b.h/2+width*(.43+.10*arc)+4,a.y+(c.y-a.y)*k-(dist===10?52:28)*arc);
  // In landscape, drop down the right bank first, then curve under the
  // sound button. In portrait, swing right before rising past the target.
  const size=width+(gate.width-width)*flight;
  const fx=x+(gate.x-x)*(wide?flight*flight:flight*(2-flight));
  const fy=y+(gate.y-y)*(wide?flight*(2-flight):flight)-(wide?0:32)*leap;
  const tilt=(c.x-a.x)*arc*.086-22*leap;
  return {x,y,fx,fy,size,tilt,arc,leap,flight,a,c,k,dist}
}
function jumpTrail({x,y,fx,fy,arc,leap,flight,a}){
  // The rainbow wakes up along the same arc as the jumping frog.
  if(arc||leap){
    const ox=flight?x:a.x,oy=flight?y:a.y;
    const bend=flight?(wide?-38:72)*leap:arc*24;
    for(let i=0;i<4;i++){
      const stripe=new Path2D(),off=(i-1.5)*3;
      stripe.moveTo(ox,oy+off);
      stripe.quadraticCurveTo((ox+fx)/2,(oy+fy)/2-bend+off,fx,fy+off);
      stroke(ctx,stripe,['#ff4863',gold,'#99f329','#659bff'][i],3.5)
    }
  }
  if(held('jumpPond')){
    const n=jumpStep(gesture),pow=clamp(abs(gesture.y0-gesture.y)/64);
    const color=n<0?'#fb9d00':n===10?coral:'#04bc6b';
    const path=new Path2D();
    path.moveTo(gesture.x0,gesture.y0);path.lineTo(gesture.x,gesture.y);
    stroke(ctx,path,white,8);stroke(ctx,path,color,4,[4,6]);
    dot(ctx,gesture.x,gesture.y,5+3*pow,color)
  }
}
function jumpFrog({fx,fy,size,tilt,arc,leap,flight,k,dist}){
  const down=held('jumpPond');
  jumpIcon(fx,fy+(down?2:0)-sin(PI*flight*3)*4,down?jumpWidth(size*.93):size,arc+leap,tilt);
  if(!reduce.matches&&k===1&&state.change>startedAt&&sec-state.change<1&&!flight){
    const u=clamp((sec-state.change-(dist===10?.52:.31))/.45);
    const b=boxes.jumpPond,top=b.y-b.h/2;
    const rise=min(dist===10?29:18,fy-top-15);
    for(const d of [-1,1]){
      const travel=min(35,b.w/2-9-d*(fx-b.x));
      const sx=fx+d*(10+(travel-10)*u),sy=fy-6-rise*sin(PI*u);
      if(u<1)drop(sx,sy,d*35,.61*sin(PI*u))
    }
  }
  if(flight===1)for(const d of [-1,1])place(heartChip,fx+size*.61*d,fy-size*.21+4*bob(d),10*d,1)
}
function jumpScene(){
  const pond=boxes.jumpPond,base=wide?H*.50:pond.y-pond.h/2-22;
  sky('#64dcff');
  for(let i=0;i<4;i++){
    const x=(i%2?W-10:18)+sin(t*.65+i*2)*48;
    place(cloud[turn(i)],x,base*(.19+i*.2)+8*bob(i),3*bob(i),1.2,3)
  }
  if(wide)place(cloud[turn(2)],R,45,0,1.4);
  for(let i=0;i<3;i++)ocean(['#4fdbbc','#0bbacd','#077dcf'][i],base+i*min(86,(H-base)*.22),t,i);
  grainLayer();
  if(wide){
    place(tile(383,396,'#009cbd',38,turn(1)),R,H/2,0,1,5,.23,(H-12)/396)
  }
  for(const d of [-1,1])leaves(R+d*200,H+6,.83,-d);
  if(!state.won||reduce.matches)withPose(L-147,boxes.count.y,0,.8,()=>{
    leaves(0,42,.7,1);leaves(0,42,.7,-1);
    for(const d of [-1,1]){
      const x=d*21;
      stroke(ctx,'M0 43Q'+x+' 11 '+x+' -29','#057f58',4);
      place(tile(12,34,'#c25034',6,turn(d+1)),x,-29,4*d,1,2)
    }
  });
  if(state.won)confetti(wonAt,1.68);
  const gate=jumpGate();
  jumpPath();
  if(state.won){
    const v=reduce.matches?1:clamp((sec-wonAt)*1.8);
    withPose(R,boxes.jumpTen.y-9,-3+2*bob(),.76+.24*ease(v)+.14*sin(PI*v),()=>{
      for(const d of [-1,1]){
        place(heartChip,d*119,1+7*bob(d),15*d,1.23);
        twinkle(d*147,-16,d,1.44)
      }
      place(tile(196,64,gold,27,turn(0),true),0,0,0,1,6);
      label(state.value+'칸 폴짝!',0,0,28,ink,166)
    })
  }else{
    const preview=held('jumpPond')?jumpStep(gesture):0;
    const msg=preview?(preview===10?'열 칸 폴짝!':preview===1?'한 칸 폴짝!':'한 칸 뒤로!'):
      state.tip||(state.value===state.target?'깃발을 톡!':
      state.value>state.target?jumpBackHint:'연잎을 위로 튕겨 봐!');
    label(msg,R,H-boxes.jumpTen.h-15,19,navy,328,5);
    jumpPad('jumpTen');jumpPad('jumpOne');jumpCue();spray()
  }
  if(state.theme===2){
    for(const d of [-1,1]){
      twinkle(L+d*113,88,d,1.2);
      twinkle(R+d*152,H-boxes.jumpTen.h-14,d+3,1.1)
    }
  }
  const frog=jumpPose(gate);
  jumpTrail(frog);
  for(let i=10;i<=40;i+=10){
    const xx=R+(i%20?175:-175),on=i<=state.value,y=jumpSpot(i).y;
    dot(ctx,xx,y,14,on?gold:'#14659d',13);
    label(i,xx,y,15,on?ink:white,23)
  }
  // The trail passes behind all flowers, never hiding a reached step.
  for(const row of beatRows(jumpPieces()))for(const p of row){
    const h=state.highlight;
    jumpFlower(p,h===p.index||h>0&&h%10===0&&p.index<=h&&p.index>h-10)
  }
  jumpFrog(frog)
}
