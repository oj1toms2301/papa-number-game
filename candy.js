'use strict';
let candySwirl,candyBrush,candyLastBeat=-1;
const candyTurns=new Map(), candyTouches=[], candyMelody=[];
const candyStarts=[],candyColors=[],candyRings=new Map();
function candyReset(){
  candySwirl=candyBrush=null;
  candyLastBeat=-1;candyTurns.clear();candyTouches.length=candyMelody.length=0;
  candyStarts.length=candyColors.length=0;
  for(const timer of candyRings.values())clearTimeout(timer);
  candyRings.clear()
}
function candyTrim(){
  candyColors.length=min(candyColors.length,state.value);
  candyStarts.length=min(candyStarts.length,state.value);
  for(const [mark,timer] of candyRings)if(mark>state.value){
    clearTimeout(timer);candyRings.delete(mark)
  }
}
function candyLayout(){
  const h=wide?H-180:min(217,132+.42*(H-622));
  const top=wide?0:180+h,strip=min(157,114+.17*(H-top-310));
  hot('target','모을 솜사탕 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','아기 곰을 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','솜사탕 하나 빼기',L+146,135+h,90,90);
  hot('candyTray','솜사탕을 쓸어서 색칠하기',R,(H+top-strip)/2,380,H-top-strip);
  hot('candyTen','큰 솜사탕 기계를 돌리거나 톡, 열 개',R-94,H-strip/2,184,strip);
  hot('candyOne','작은 솜사탕 기계를 돌리거나 톡, 한 개',R+94,H-strip/2,184,strip)
}

// A gingerbread bear. Use the same ears, paper folds and sticky moustache
// in the stall, the album stamp and the parade.
function candyIcon(x,y,width,won=false,joy=0){
  const glue=state.theme===2;
  const ear=memo('floss-ear',()=>disk(50,'#9c492f',p=>{
    dot(p,25,25,16,'#ff9781');seam(p,pathOf(oval(25,25,20)),cream)
  }));
  const head=memo('floss-head'+glue,()=>cut(148,118,
    [[0,69],[6,44],[19,25],[36,11],[58,3],[82,1],[105,6],[125,17],[139,37],[147,66],
     [144,88],[132,103],[107,113],[76,117],[39,114],[14,104],[3,88]],'#ce712d',.92,2,p=>{
      stroke(p,'M-3 65Q8 123 94 109T150 67','#a24a28',13);
      stroke(p,'M21 31Q35 13 54 12','#ffc853',7);
      if(glue)pearl(p,148,118,true)
    }));
  const nose=memo('floss-snout',()=>cut(77,49,oval(38,24,38,24),cream,.7,1.2,p=>{
    dot(p,38,14,11,ink,7);dot(p,35,12,3,white,1.8);
    stroke(p,'M38 19v4q-7 12 -16 3M38 23q7 12 16 3',ink,3.6)
  }));
  const bow=memo('floss-bow',()=>cut(64,28,[[1,0],[32,10],[63,1],[61,27],[33,17],[3,28]],'#ec1266',.6,1.5,p=>{
    for(const i of [10,51])dot(p,i,12,3,white);
    dot(p,32,14,10,gold)
  }));
  const fluff=memo('floss-whisker',()=>cut(66,36,
    [[0,21],[6,7],[17,4],[22,6],[30,0],[43,2],[50,15],[66,19],[59,29],[39,35],[23,30],[9,35]],
    '#fff4fa',.83,1.4,p=>stroke(p,'M5 24Q20 10 30 22T62 23','#ff9bd0',6)));
  const blink=!reduce.matches&&t%3.55<.12;
  withPose(x,y,3*bob(3),width/174,()=>{
    for(const d of [-1,1])place(ear,55*d,-44-7*joy,d*12,1,4);
    place(head,0,-2,0,1,4);
    for(const d of [-1,1]){
      dot(ctx,50*d,14,12,'#ff8975',8);
      if(won||blink)stroke(ctx,'M'+(d*34-9)+' 0q9 -14 18 0',ink,5);
      else{dot(ctx,d*34,-4,7,ink,9);dot(ctx,d*34-2,-7,2.6,white)}
    }
    place(nose,0,18,0,1,2);
    place(bow,0,56,7*bob(),1,3);
    if(won){
      for(const d of [-1,1])place(fluff,d*31,27,9*d*bob(),d,4,.23,1);
      dot(ctx,0,37,7,ink,5+4*joy);
      dot(ctx,1,40,4,coral,2+2*joy)
    }
  })
}

// Keep the top row below the sign even at the peak of the bounce.
function candyPitch(){return min(87,(boxes.candyTray.h-46)/4)}
function candyPaint(g){
  const b=boxes.candyTray;
  const x=max(b.x-178,min(b.x+178,g.x)),y=max(b.y-b.h/2+48,min(b.y+b.h/2-10,g.y));
  const row=min(3,max(0,floor(2+(y-b.y-21)/candyPitch())));
  const col=min(9,max(0,Math.round(4.5+(x-R+(x<R?17:-17))/32)));
  const at=now();
  if(row===g.row&&col===g.col){
    // Follow small movements without retriggering a note on pointerup.
    if(held('candyTray'))Object.assign(candyBrush,{x,y});
    return
  }
  if(row!==g.row){
    const step=g.row===undefined?1:Math.sign(row-g.row);
    for(let r=g.row===undefined?row:g.row+step; ;r+=step){
      const hue=(candyHue(r*10)+1)%4;
      for(let i=r*10;i<min(state.value,r*10+10);i++)candyColors[i]=hue;
      if(r===row)break
    }
  }
  // Fill gaps in a fast horizontal stroke. Give every cone a separate
  // bounce and space skipped notes out rather than playing a loud chord.
  const from=g.row===row?g.col:col,dir=Math.sign(col-from);
  for(let c=from+dir; ;c+=dir){
    const when=max(at,(candyMelody.at(-1)?.at??-1)+.056);
    candyTouches[row*10+c]=when;
    if(!state.mute&&candyMelody.length<10)candyMelody.push({at:when,step:c+1});
    if(c===col)break
  }
  g.row=row;g.col=col;
  candyBrush={row,col,at,x,y};
  candyBeat(at)
}
function candyBeat(clock){
  if(document.hidden||state.mute||state.won){candyMelody.length=0;return}
  if(candyMelody.length&&clock>=candyMelody[0].at&&clock-candyLastBeat>=.05){
    const note=candyMelody.shift();
    if(clock-note.at<.55){candyLastBeat=clock;sound.fx('chime',note.step)}
  }
}
function candySparkles(){
  candyBeat(sec);
  if(!candyBrush||state.won)return;
  const {x,y,at,col}=candyBrush;
  const age=max(0,sec-at);
  if(age>.48)return;
  const u=reduce.matches?.37:age/.48;
  ctx.save();ctx.globalAlpha=1-u*u;
  for(let i=0;i<7;i++){
    const q=i*TAU/7+col*.5,d=8+u*(i%2?23:32);
    place(i%2?scraps[(col+i)%6]:spark,x+d*cos(q),y+d*sin(q)-10*u,90*u+40*i,1.03-.55*u,2)
  }
  ctx.restore()
}
function candyRotation(id,clock){
  const s=candyTurns.get(id);
  if(!s)return 0;
  return s.from+360*ease(clamp((clock-s.at)/.66))*s.dir
}
function candyAngle(g){
  const b=boxes[g.id],x=g.x-b.x,y=g.y-b.y;
  return Math.hypot(x,y)<15?null:Math.atan2(y,x)
}
function candyStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='candyTray'){candyPaint(g);return}
  g.from=candyRotation(g.id,now())%360;
  g.angle=candyAngle(g);g.arc=g.spin=0;
  sound.fx('paper')
}
function candyTime(i){return .24+.021*(i%10)}
function candyAdd(g){
  const before=state.value,n=before+(g.id==='candyTen'?10:1);
  if(n>40){
    if(g.blocked)return;
    g.blocked=true;
    if(before===state.target){tip('아기 곰을 톡!');sound.queue('tapBear')}
    else if(before>state.target){tip('화살표로 덜어 봐!');sound.queue('less')}
    else{tip('작은 기계를 톡!');sound.queue('more')}
    return
  }
  change(n);
  for(let i=before;i<n;i++){
    candyStarts[i]=reduce.matches?-1:state.change;
    if(i%10)candyColors[i]=candyHue(i-1)
  }
  candySwirl={id:g.id,at:state.change};
  const ten=floor(n/10)>floor(before/10),mark=ten?n-n%10:n;
  if(state.mute||(!ten&&n%10!==5))return;
  const ring=()=>{
    candyRings.delete(mark);
    if(!document.hidden&&state.value>=mark)sound.fx(ten?'ten':'half')
  };
  if(reduce.matches)ring();
  else candyRings.set(mark,setTimeout(ring,candyTime(mark-1)*1000-43))
}
function candyMove(g){
  if(g.id==='candyTray'){candyPaint(g);return}
  const a=candyAngle(g),old=g.angle;
  g.angle=a;
  if(a===null||old===null)return;
  const turn=Math.atan2(sin(a-old),cos(a-old));
  g.spin+=turn;g.arc+=turn;
  // Let a child finish a little short of closing the circle. A reversal
  // unwinds the leftover angle. Lifting never counts a completed loop twice.
  if(abs(g.arc)>=TAU*5/6){
    g.arc-=Math.sign(g.arc)*TAU;
    g.amount++;candyAdd(g)
  }
}
function candyAction(g){
  if(g.id==='candyTray')return;
  if(!g.amount)candyAdd(g);
  // A full turn may have paid out before release. Momentum begins at the
  // actual release angle, even after a pause or a second grab mid-coast.
  candyTurns.set(g.id,{from:g.from+g.spin*180/PI,at:now(),
    dir:reduce.matches||g.blocked?0:Math.sign(g.spin)||1})
}
function candyHue(i){return candyColors[i]??((floor(i/10)+state.round+4)%4)}
function candyPieces(){
  const b=boxes.candyTray,pitch=candyPitch(),rows=[];
  // Pop up on the destination cone, without crossing a filled shelf.
  for(let i=0;i<state.value;i++){
    const r=floor(i/10),j=i%10;
    const x=R+(j-4.5)*32+(j<5?-17:17),y=b.y+21+(r-1.5)*pitch;
    const at=candyStarts[i]??(i>=changedFrom?state.change:0);
    const age=reduce.matches||at<=0?8:max(0,sec-at);
    const rise=clamp(age/candyTime(i)),landed=age-candyTime(i);
    const bounce=sin(PI*clamp(landed/.25));
    const lit=!!state.highlight&&(state.highlight%10?i+1===state.highlight:r===state.highlight/10-1);
    const brush=sin(PI*clamp((sec-(candyTouches[i]??-1))/.38));
    const joy=state.won?sin(PI*clamp((sec-wonAt-.056*j-.09*r)/.54)):0;
    const hop=reduce.matches?0:max(brush,joy,bounce,lit?.6:0);
    const width=min(27,pitch*.61)*(.39+.61*ease(rise));
    (rows[r]??=[]).push({i,index:i+1,x,y:y+min(10,pitch*.21)*(1-rise)-min(9,max(2,pitch-42))*hop,
      width,height:width*1.32,lit,hop,brush,rise,landed,angle:2*bob(i)+4*hop})
  }
  return rows
}
const flossPalette=['#ff4897','#02b9e6','#ab63ed','#ff941e'];
function candyPuff(hue){
  const glue=state.theme===2;
  return memo('floss-cloud'+hue+glue,()=>cut(64,61,
    [[2,26],[6,19],[12,17],[11,10],[21,4],[27,6],[33,0],[45,2],[52,10],[53,16],[60,19],
     [64,30],[60,37],[63,45],[56,53],[47,53],[42,60],[29,61],[23,57],[12,58],[4,51],[5,43],[0,36]],
    flossPalette[hue],.73,2.8,p=>{
      stroke(p,'M6 28Q19 17 36 21T55 13M11 41Q26 52 50 40','#fff9f96b',8);
      stroke(p,'M15 16Q18 11 24 12M34 9L37 8',white,5);
      if(glue)pearl(p,64,61,true)
    }))
}
function candyDraw(p){
  const cone=memo('floss-cone',()=>cut(30,39,[[8,0],[22,0],[21,39],[9,39]],cream,.42,2,k=>{
    stroke(k,'M5 36L26 25M3 20L27 11','#ee5530',6)
  }));
  withPose(p.x,p.y,p.angle,p.width/64,()=>{
    if(p.lit){dot(ctx,0,-8,39,white,41);dot(ctx,0,-8,36,'#9aff2c',38)}
    place(cone,0,22,0,1,2);
    withPose(0,-11,(1-p.rise)*260,1,()=>{
      place(candyPuff(candyHue(p.i)),0,0,0,1,4);
      if(p.hop>.28||state.won)stroke(ctx,'M-18 1q5 -9 10 0M8 1q5 -9 10 0',ink,4.1);
      else for(const d of [-1,1])dot(ctx,13*d,0,4.3,ink,5.7);
      stroke(ctx,'M-5 7q5 8 10 0',ink,3.4)
    })
  });
  if(p.lit||p.brush>.1)twinkle(p.x+9,p.y-12,p.i,p.lit?1.2:p.brush)
}
function candyShelves(){
  const b=boxes.candyTray,pitch=candyPitch(),rows=beatRows(candyPieces());
  const shelf=memo('floss-shelf',()=>cut(363,15,box(363,15,7),'#762691',.55,1.5,p=>{
    stroke(p,'M2 4H362','#ff6ac0',7);seam(p,'M6 11H357',cream,1.4,[6,4])
  }));
  const cap=memo('floss-star',()=>cut(32,32,star(16,16,16),gold,.5,1.4,p=>{
    dot(p,13,12,2,white);dot(p,19,16,3,'#ff832a')
  }));
  for(let r=0;r<4;r++){
    const y=b.y+21+(r-1.5)*pitch;
    place(shelf,R,y+min(17,pitch*.337),0,1,3);
    const last=rows[r]?.[9];
    if(last?.landed>=0){
      const pulse=sin(PI*clamp(last.landed/.48));
      place(cap,R,y+1,10*bob(r)+pulse*35,1+.24*pulse,4);
      if(pulse)twinkle(R+11,y-12,r,pulse*1.7)
    }
  }
  for(const row of rows)for(const p of row)candyDraw(p)
}
function candyDial(id){
  const b=boxes[id],big=id==='candyTen',active=held(id),glue=state.theme===2;
  const age=candySwirl?.id===id&&!reduce.matches?max(0,sec-candySwirl.at):5;
  const pulse=sin(PI*clamp(age/.66)),a=active?gesture.from+gesture.spin*180/PI:candyRotation(id,sec);
  const z=min(1.07,(b.h-8)/118);
  const ring=memo('candy-dial'+big+glue,()=>cut(150,112,oval(75,56,74,55),big?'#ef1460':'#0071ca',.95,2,p=>{
    for(let i=0;i<18;i++){
      const a=i*TAU/18;
      stroke(p,'M75 56L'+(75+78*cos(a))+' '+(56+57*sin(a)),i%2?cream:big?'#ff8a18':'#00e0cf',14)
    }
    if(glue)pearl(p,150,112,false)
  }));
  withPose(b.x,b.y,2*bob(big?0:2),z*press(id),()=>{
    place(tile(159,90,big?'#bd115d':'#1948a8',34,turn(1)),0,9,0,1,6);
    withPose(0,-2,0,1,()=>{
      // Spin inside a fixed ellipse, so no part sweeps into another control.
      withPose(0,0,a,1,()=>place(ring,0,0,0,1,3,.23,150/112))
    },112/150);
    place(tile(big?101:83,62,big?'#d71061':'#1055b9',29,turn(2),true),0,-2,0,1,5);
    label(big?'+10':'+1',0,-2,38,white,88);
    if(pulse)for(let i=0;i<10;i++){
      const q=i*TAU/10+age*7;
      place(i%3?scraps[i%6]:spark,cos(q)*(62+18*pulse),sin(q)*(42+15*pulse)-15*pulse,age*270,1.2*pulse)
    }
  });
  if(gesture||state.tip||state.highlight||state.value>=state.target||reduce.matches)return;
  const offset=sec-max(startedAt,state.impact)-1.45;
  if(offset<0||offset%4>1.8||(state.roomForTen&&offset%8<4)!==big)return;
  const u=(offset%4)/1.8,q=u*TAU-PI/2;
  withPose(b.x+55*z*cos(q),b.y+32*z*sin(q),-19,.6*z,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*u));
    dot(ctx,0,0,15,coral);dot(ctx,0,0,8,gold);
    const finger='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(finger));stroke(ctx,finger,navy,2.5)
  })
}
function candyPlay(){
  sky('#91dcff');
  for(let i=0;i<3;i++)ocean(['#ff9bc7','#cf75eb','#7636ab'][i],H-[245,171,112][i],t,i);
  grainLayer();
  const a=boxes.target,b=boxes.friend,c=boxes.candyTray,done=state.value===state.target;
  for(let j=0;j<8;j++){
    const x=(wide?2*L:W)*(j+.5)/8;
    const flag=memo('floss-flag'+j%4,()=>cut(64,51,[[0,0],[64,0],[33,51]],flossPalette[j%4],.88,1.65,p=>{
      seam(p,'M4 3L33 45L60 3')
    }));
    place(flag,x,9+6*sin(j),6*bob(j),.92,3)
  }
  if(state.won)confetti(wonAt,1.75);
  withPose(a.x,a.y,-3+bob(2),min(1.1,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#ad2185',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  withPose(b.x,b.y,0,min(1.06,b.h/176)*press('friend'),()=>{
    const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*7)):hop();
    candyIcon(0,-17+3*bob()-6*joy,169,state.won,joy);
    if(done)for(const d of [-1,1])place(heartChip,88*d,-43+5*bob(d),d*10,1.1);
    place(tile(166,40,done?gold:white,18,turn(1)),0,67,0,1,4);
    label(state.won?'수염이 뿅!':done?'아기 곰을 톡!':'다 모으면 톡!',0,67,20,ink,148)
  });
  withPose(L-144,boxes.count.y,-13+bob(),1,()=>pic('rainbow',0,0,81));
  countLabel();
  const y=c.y-c.h/2;
  for(const d of [-1,1]){
    const pole=memo('floss-post',()=>cut(14,286,box(14,286,6),'#d91a69',.66,1.35,p=>{
      for(let i=0;i<16;i++)stroke(p,'M-2 '+(i*19)+'l18 11',cream,8)
    }));
    place(pole,R+d*181,c.y+15,0,1,3,.24,(c.h-35)/286)
  }
  candyShelves();candySparkles();
  if(!state.won){candyDial('candyTen');candyDial('candyOne')}
  else{
    pic('rainbow',R,H-boxes.candyTen.h*.52,boxes.candyTen.h*1.06);
    for(const d of [-1,1])place(heartChip,R+d*125,H-boxes.candyTen.h*.52+8*bob(d),18*d,2.6)
  }
  const msg=state.won?state.value+'개 성공!':state.tip||
    (done?'아기 곰을 톡!':state.value>state.target?'화살표로 덜어 봐!':'빙글 돌려 봐!  톡 해도 돼!');
  place(tile(344,34,state.won?gold:white,14,turn(1)),R,y+(wide?22:18),0,1,3);
  label(msg,R,y+(wide?22:18),19,navy,300);
  spray()
}
