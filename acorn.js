'use strict';

// Each branch bends under a finger. A round trip drops one helping,
// even if a fast swipe skips straight across the neutral point.
function acornLayout(){
  const h=wide?H-180:min(220,132+(H-622)*.4);
  const top=wide?0:180+h,strip=min(128,94+.12*(H-top-330));
  hot('target','모을 도토리 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','다람쥐를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','도토리 한 알 빼기',L+146,135+h,90,90);
  hot('acornTen','큰 가지를 당겼다 놓거나 톡, 도토리 열 알',R-94,top+strip/2,184,strip);
  hot('acornOne','작은 가지를 당겼다 놓거나 톡, 도토리 한 알',R+94,top+strip/2,184,strip);
  hot('acornShelf','통나무를 쓸어 연주하기',R,(H+top+strip)/2,380,H-top-strip)
}
let acornWind,acornShake;
const acornNotes=new Map(),acornStarts=[];
function acornReset(){
  acornWind=acornShake=null;
  acornStarts.length=0;
  for(const timer of acornNotes.values())clearTimeout(timer);
  acornNotes.clear()
}
function acornTrim(){
  acornStarts.length=min(acornStarts.length,state.value);
  for(const [mark,timer] of acornNotes)if(mark>state.value){
    clearTimeout(timer);acornNotes.delete(mark)
  }
}
function acornTune(g){
  const b=boxes.acornShelf,k=clamp((g.x-R)/b.w+.5);
  const note=min(10,1+floor(k*10));
  if(note===g.note)return;
  g.note=note;
  acornWind={x:(k-.5)*b.w,y:clamp((g.y-b.y)/b.h+.5),at:now()};
  sound.fx('chime',note)
}
function acornStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='acornShelf'){acornTune(g);return}
  g.lean=g.pull=g.side=0;
  sound.fx('paper')
}
// Each batch starts together. The last kernel in each five takes a
// little longer. Match the bell attack to the ribbon tying itself.
function acornFlight(i){return .29+.026*(i%10)}
function acornDrop(g){
  const n=state.value+(g.id==='acornTen'?10:1);
  if(n>40){
    const over=state.value>state.target,done=state.value===state.target;
    tip(over?'화살표로 덜어 봐!':done?'다람쥐를 톡!':'작은 가지를 톡!');
    sound.queue(over?'less':done?'tapSquirrel':'more');return
  }
  const before=state.value,ten=floor(n/10)>floor(before/10);
  change(n);
  for(let i=before;i<n;i++)acornStarts[i]=reduce.matches?-9:state.change;
  acornShake={id:g.id,at:state.change,strength:.64+.36*max(g.pull||0,abs(g.lean||0))};
  if(!ten&&n%10!==5)return;
  const mark=ten?n-n%10:n;
  clearTimeout(acornNotes.get(mark));
  acornNotes.delete(mark);
  if(state.mute)return;
  const ring=()=>{
    acornNotes.delete(mark);
    if(!document.hidden&&state.value>=mark)sound.fx(ten?'ten':'half')
  };
  if(reduce.matches)ring();
  else acornNotes.set(mark,setTimeout(ring,acornFlight(mark-1)*1000-43))
}
function acornMove(g){
  if(g.id==='acornShelf'){acornTune(g);return}
  const dx=g.x-g.x0,dy=g.y-g.y0;
  g.lean=max(-1,min(1,dx/55));g.pull=max(-.32,min(1,dy/82));
  if(g.side&&dx*g.side<=10){
    g.side=0;g.amount++;acornDrop(g)
  }
  if(!g.side&&abs(dx)>=46&&abs(dy)<abs(dx)*1.3){
    g.side=Math.sign(dx);sound.fx('paper')
  }
}
function acornAction(id,g){
  // A tap or a pull in any direction drops one batch on release.
  // A completed shake already paid out on the return stroke.
  if(id!=='acornShelf'&&!g.amount)acornDrop(g)
}

function acornLeaf(i){
  const c=['#ffb90a','#fc5b2e','#a6d90b','#00b87a','#e74368'][i];
  return memo('acorn-leaf'+i,()=>cut(44,27,
    [[0,14],[7,4],[18,1],[31,4],[44,0],[42,14],[34,23],[22,27],[11,24]],c,.77,1.3,p=>{
      stroke(p,'M-2 15Q27 20 43 2M17 15L10 7M24 13L32 6M21 14L27 21','#fff7ab',1.9)
    }))
}
// The branches and trunks share the same two hinges, even when the
// counting area is only the right half of the screen.
function acornHinge(d){return R-193*d}
function acornForest(){
  sky('#ffdd77');
  for(let i=0;i<3;i++)ocean(['#cde849','#73cf51','#00a57b'][i],H-[183,130,75][i],t,i);
  grainLayer();
  const trunk=memo('acorn-trunk',()=>cut(76,430,
    [[0,0],[63,0],[54,80],[76,137],[55,111],[51,188],[54,302],[68,430],[0,430],
     [9,339],[13,253],[6,127],[14,65]],'#a85431',1.1,2,p=>{
      stroke(p,'M20 5Q38 68 23 172T28 420M49 12Q35 180 45 290','#7e3832',7);
      stroke(p,'M59 0Q39 159 45 241M34 359L41 426','#f29249',5)
    }));
  for(const d of [1,-1]){
    withPose(acornHinge(d),0,0,d,()=>{
      place(trunk,-4,H/2,0,1,4,.24,(H+20)/430);
      if(wide&&d===1){
        for(let j=0;j<4;j++)place(acornLeaf((j+1)%4),-8+j*12,6+j%2*12,j*48+5*bob(j),1.1,4);
        place(acornLeaf(3),-7,H-9,73+5*bob(),1.5,4)
      }
    },1);
    withPose(d===1?0:W,0,0,d,()=>{
      if(wide&&d===1)place(trunk,-4,H/2,0,1,4,.24,(H+20)/430);
      for(let j=0;j<8;j++)place(acornLeaf((j+1)%4),21+j*13,8+29*sin(j*2.4),j*47+6*bob(j),1.8,5);
      for(let j=0;j<4;j++)place(acornLeaf((j+2)%4),8+j*9,H-10-(j%3)*20,-61+j*28+4*bob(j),1.4,4)
    },1)
  }
  for(let j=0;j<11;j++){
    const u=(j*.37+t*.092)%1;
    place(acornLeaf((j+1)%5),(j*137+45)%W+16*bob(j),u*H,u*450+j*37,.39+.18*cos(j),2)
  }
}
// A ginger squirrel with a separate curled tail, ears, cheeks and paws.
// There are no decorative nuts anywhere outside the four counting logs.
function acornIcon(x,y,width,win=false,excite=0){
  const glue=state.theme===2;
  const tail=memo('acorn-tail'+glue,()=>cut(103,125,
    [[1,113],[9,90],[37,78],[54,55],[46,48],[28,56],[21,47],[11,53],[13,37],[4,39],
     [8,21],[21,7],[34,2],[57,0],[72,5],[87,17],[97,34],[101,51],[97,66],[102,64],
     [95,85],[85,93],[94,91],[78,110],[54,121],[29,125],[12,122]],'#ed551b',.96,2,p=>{
      stroke(p,'M5 111Q77 97 77 53C77 10 15 9 35 42','#ffac19',28);
      stroke(p,'M-8 104C88 104 101 15 47 17Q25 17 29 40','#fff2ab',11);
      seam(p,'M13 117Q96 108 93 45','#ffe880',2);
      if(glue)pearl(p,103,125,false)
    }));
  const ear=memo('acorn-ear',()=>cut(33,42,
    [[3,40],[0,20],[4,1],[17,8],[31,25],[32,40]],'#cb4514',.7,1.4,p=>{
      stroke(p,'M10 14L18 30','#ffb097',9)
    }));
  const face=memo('acorn-head'+glue,()=>cut(112,84,
    [[3,43],[7,24],[21,10],[45,2],[69,3],[88,10],[103,26],[109,42],[111,58],[102,71],
     [88,78],[65,82],[43,83],[23,79],[8,67],[1,56]],'#ff8511',.76,2,p=>{
      for(const dx of [-1,0,1])stroke(p,'M'+(56+dx*14)+' -3l'+(-dx*3)+' '+(dx?16:23),'#b63a0c',6);
      if(glue)pearl(p,112,84,true)
    }));
  const chest=memo('acorn-body',()=>cut(82,68,oval(41,34,40,33),'#e65816',.85,1.7,p=>{
    dot(p,34,43,26,cream,27);stroke(p,'M6 22Q34 38 77 19','#00bdaa',12)
  }));
  const paw=memo('acorn-paw',()=>cut(28,22,oval(14,11,14,11),'#f78823',.49,1.24));
  const cheek=memo('acorn-cheek',()=>cut(58,39,oval(29,19,29,19),cream,.55,.4));
  const blink=!reduce.matches&&t%3.62<.115;
  withPose(x,y,0,width/196,()=>{
    const wag=win?16*sin(t*15):6*bob(2)+8*excite;
    withPose(20,48,wag,1,()=>place(tail,22,-51,0,1,6));
    place(chest,-14,31,0,1,5);
    withPose(-29,-11-4*excite,3*bob(3),1,()=>{
      for(const d of [-1,1])place(ear,d*33,-35,d*(8+6*bob(d)),-d,3,.23,1);
      place(face,0,0,0,1,3);
      for(const d of [-1,1]){
        const puff=win?1.23+.08*bob():1;
        place(cheek,d*24,19,0,puff,0);
        dot(ctx,d*38,16,8,'#ff8c7a',5.4);
        if(win||blink)stroke(ctx,'M'+(d*23-8)+' 5q8 -13 16 0',ink,4.8);
        else{dot(ctx,d*23,1,6.7,ink,8.5);dot(ctx,d*23-1.8,-2,2.7,white)}
      }
      dot(ctx,0,9,7.4,ink,5.3);
      stroke(ctx,'M0 13v3q-5 9 -12 3M0 16q5 9 12 3',ink,3.2);
      if(win)dot(ctx,0,24,5.7,ink,6)
    });
    for(const d of [-1,1])place(paw,-20+28*d,40-7*excite-7*(win?1+bob(d):0),d*(35-20*excite),1,3)
  })
}
function acornFriend(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+bob(2),min(1.08,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#df185a',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  withPose(b.x,b.y,0,min(1.05,b.h/172)*press('friend'),()=>{
    const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*7)):hop();
    acornIcon(0,-18+3*bob()-7*joy,184,state.won,joy);
    if(done)for(const d of [-1,1])place(heartChip,79*d,-51+6*bob(d),d*12,1.13);
    place(tile(168,40,done?gold:white,18,turn(1)),0,67,0,1,4);
    label(state.won?'볼이 빵빵!':done?'다람쥐를 톡!':'다 모으면 톡!',0,67,20,ink,148)
  });
  place(acornLeaf(1),L-144,boxes.count.y,-37+5*bob(1),1.36,3);
  twinkle(L-146,boxes.count.y-15,1,1.3);
  countLabel()
}

function acornBranch(id){
  const b=boxes[id],big=id==='acornTen',d=big?1:-1;
  const age=acornShake?.id===id&&!reduce.matches?sec-acornShake.at:1;
  const kick=age<.65?sin(age*25)*(1-age/.65)**2*acornShake.strength:0;
  const lean=held(id)?gesture.lean:0,pull=held(id)?gesture.pull:0;
  const angle=d*(1.7*bob(d)+13*pull-8*kick+2*held(id))+4*lean;
  const wood=memo('acorn-twig',()=>cut(183,40,
    [[0,10],[52,18],[73,16],[57,1],[70,2],[93,16],[133,20],[171,8],[183,11],[149,27],[119,33],[70,33],[0,40]],
    '#9a4123',.88,1.8,p=>{
      stroke(p,'M-2 17Q89 34 152 20','#e48b3b',5);
      seam(p,'M1 30Q65 28 119 28','#ffc56d',1.7)
    }));
  withPose(acornHinge(d),b.y-7,angle,1,()=>{
    const shift=16*lean;
    place(wood,91*d+shift*.5,-3,0,d+shift/183,4,.27,big?1:.78);
    for(let i=0;i<4;i++){
      const at=i<2?38:147;
      place(acornLeaf((i+(big?2:0))%4),d*at+shift*at/183,-9+(i%2?14:-12),
        d*((i%2?36:-34)+7*bob(i)+22*kick),i<2?1.13:.98,4)
    }
    withPose(d*99+shift,10-4*kick,-angle*.6+6*lean,press(id),()=>{
      const w=big?110:87,h=big?63:57;
      place(tile(w,h,big?'#e51162':'#006ec4',27,turn(big?0:2),true),0,0,0,1,5);
      label(big?'+10':'+1',0,0,37,white,w-19)
    })
  });
  if(age<.63){
    for(let i=0;i<8;i++){
      const u=clamp(age/.63),dx=(i%2?1:-1)*(51+32*ease(u));
      place(i%3?acornLeaf(i%5):spark,b.x+dx,b.y+24*sin(i*5)-20*sin(PI*u)+u*u*36,100*i+237*u,.62*(1-u),1)
    }
  }
}

// A log is one ten. Its centre stays open for the ribbon between the
// two fives. A +10 fills every column once, even across a partial log.
function acornFrame(){
  const b=boxes.acornShelf;
  return {top:b.y-b.h/2,base:H-71,pitch:min(80,(b.h-71)/4)}
}
function acornRopes(){
  const start=boxes.acornTen.y,end=H-55;
  const cord=memo('acorn-rope',()=>cut(10,310,box(10,310,4),'#bf6925',.6,1.18,p=>{
    for(let i=0;i<29;i++)stroke(p,'M0 '+(11*i)+'l10 -7','#ffcd62',4)
  }));
  for(const d of [-1,1]){
    const x=R+d*180;
    place(cord,x,(start+end)/2,0,.88,2,.2,(end-start)/310);
    for(let j=0;j<4;j++){
      const y=end-acornFrame().pitch*j;
      place(acornLeaf((j+(d===1?2:3))%4),x,y-5,d*(57+5*bob(j)),.55,2)
    }
  }
}
function acornPieces(){
  const {top,pitch,base}=acornFrame(),rows=[],still=reduce.matches;
  for(let i=0;i<state.value;i++){
    const j=i%10,r=floor(i/10),x=R+(j-4.5)*32+(j<5?-17:17);
    const launch=acornStarts[i]??(i>=changedFrom?state.change:0);
    const age=!still&&state.change>0&&launch>0?sec-launch:9,span=acornFlight(i),fall=clamp(age/span);
    const bounce=sin(PI*clamp((age-span)/.23));
    const gust=acornWind&&!still?sin(PI*clamp((sec-acornWind.at-abs(x-R-acornWind.x)*.0016)/.42)):0;
    const cheer=state.won&&!still?sin(PI*clamp((sec-wonAt-.057*j-.11*r)/.55)):0;
    const mark=state.highlight,lit=!!mark&&(mark%10?i+1===mark:r===mark/10-1);
    const end=base-pitch*r,dy=min(8,max(1,pitch-42))*max(bounce,gust,cheer,lit&&!still?.68:0);
    const y=end-(end-top-21)*(1-fall*fall)-dy*fall;
    const width=min(26,pitch*.63)*(.67+.33*fall);
    (rows[r]??=[]).push({i,index:i+1,x,y,width,height:width*1.18,fall,age,lit,
      angle:3*bob(i)+8*gust+9*cheer+(j<5?-1:1)*(1-fall)*197,
      happy:state.won||lit||gust>.18||bounce>.45})
  }
  // If another batch is shaken loose mid-fall, the heavier column
  // pushes its lower nuts down without stealing their landing times.
  for(let r=rows.length-2;r>=0;r--)for(const upper of rows[r+1]){
    const below=rows[r][upper.i%10];
    below.y=max(below.y,upper.y+35)
  }
  return rows
}
function acornNut(p){
  const c=(state.round+floor(p.i/10)+4)%4,glue=state.theme===2;
  const nut=memo('acorn-nut'+c+glue,()=>cut(60,71,
    [[1,29],[2,19],[10,13],[23,10],[22,1],[31,0],[33,10],[49,13],[57,20],[59,29],
     [55,33],[54,46],[48,58],[35,65],[30,71],[24,65],[11,58],[6,49],[5,34]],
    ['#ffb610','#fb7323','#ffcf2d','#ff9541'][c],.57,2,p=>{
      stroke(p,'M6 43Q12 69 44 63','#e7520d',7);
      p.fillStyle='#722e21';p.fill(new Path2D('M0 0H60V31Q31 24 0 33Z'));
      stroke(p,'M4 24Q30 10 56 23','#d3722e',8);
      for(let i=0;i<5;i++)dot(p,10+i*10,19+abs(i-2)*2,2.3,'#ffdc68');
      stroke(p,'M11 39L12 35','#fff2b0',4);
      if(glue)pearl(p,60,71,true)
    }));
  withPose(p.x,p.y,p.angle,p.width/60,()=>{
    if(p.lit){dot(ctx,0,0,37,white,41);dot(ctx,0,0,34,'#00e8fc',39)}
    place(nut,0,0,0,1,4);
    if(p.happy)stroke(ctx,'M-16 8q5 -8 10 0M6 8q5 -8 10 0',ink,3.8);
    else for(const d of [-1,1])dot(ctx,d*11,7,3.6,ink,4.6);
    stroke(ctx,'M-5 14q5 6 10 0',ink,3.3)
  });
  if(p.lit)twinkle(p.x+10,p.y-11,p.i,.96)
}
function acornBow(p,y){
  if(!p||p.fall<1)return;
  const age=p.age-acornFlight(p.i);
  const z=1+.17*sin(PI*clamp(age/.27));
  const c=(floor(p.i/10)+state.round+4)%4;
  const bow=memo('acorn-bow'+c,()=>cut(44,45,
    [[0,0],[14,5],[22,11],[30,5],[44,0],[43,24],[32,22],[41,45],[29,41],[24,45],[21,22],
     [15,44],[10,39],[0,43],[11,21],[1,23]],['#f11c65','#0081eb','#b434d3','#00a895'][c],.5,1.7,p=>{
       seam(p,'M4 6L19 14L4 18ZM40 6L24 14L40 18Z',white,1.5,[2,3]);
       dot(p,22,15,7.1,gold);dot(p,20,13,2.6,white)
     }));
  place(bow,R,y+6,3*bob(y),.68*z,3);
  if(age<.46)twinkle(R+9,y-8,p.i,1.7*sin(PI*age/.46))
}
function acornShelves(){
  const {base,pitch}=acornFrame(),rows=beatRows(acornPieces());
  const wood=memo('acorn-log',()=>cut(356,18,box(356,18,8),'#ae4926',.68,1.55,p=>{
    stroke(p,'M1 3Q67 7 178 4T353 3','#faad40',6);
    stroke(p,'M35 13L145 12M214 14L295 12','#72341d',2);
    for(const x of [10,346]){
      dot(p,x,9,7,'#ffc766');dot(p,x,9,4,'#bd5729');dot(p,x,9,2,'#ffdc80')
    }
  }));
  for(let j=0;j<4;j++){
    const y=base-j*pitch;
    place(wood,R,y+16,0,1,4);
    acornBow(rows[j]?.[9],y)
  }
  for(const row of rows)for(const p of row)acornNut(p)
}
function acornBreeze(){
  if(!acornWind||reduce.matches)return;
  const u=clamp((sec-acornWind.at)/.58);
  if(u===1)return;
  const b=boxes.acornShelf,x=R+acornWind.x,y=b.y+(acornWind.y-.5)*(b.h-96)-20;
  for(let j=0;j<6;j++){
    const a=j*TAU/6,dx=x+cos(a)*58*ease(u),dy=y+sin(a)*32*ease(u)-27*u;
    place(j%2?acornLeaf(j%5):spark,dx,dy,119*j+165*u,.74*(1-u),1)
  }
}
function acornCue(){
  if(reduce.matches||gesture||state.won||state.tip||state.highlight||state.value>=state.target)return;
  const age=sec-max(startedAt,state.impact)-1.85;
  if(age<0||age%5>1.66)return;
  const p=(age%5)/1.66;
  // Start on the label, pull once, then lift in place. Alternate a
  // downward and a sideways pull without pointing out the answer.
  const down=state.roomForTen&&age%10<5,b=down?boxes.acornTen:boxes.acornOne;
  const pull=.5-.5*cos(PI*clamp((p-.17)/.54)),lift=clamp((p-.71)/.29);
  const x=b.x-(down?0:54*pull),y=b.y+9+(down?41*pull:0);
  withPose(x,y,-18,.76,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*p));
    dot(ctx,0,0,13+10*lift,coral);dot(ctx,0,0,8+13*lift,gold);
    ctx.translate(0,-19*lift);
    const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  })
}
function acornPlay(){
  acornForest();
  if(state.won)confetti(wonAt,1.75);
  acornFriend();acornRopes();
  acornBranch('acornTen');acornBranch('acornOne');
  acornShelves();acornBreeze();
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'다람쥐를 톡!':state.value>state.target?'화살표로 덜어 봐!':'가지를 당겼다 놓아 봐!');
  place(tile(296,33,state.won?gold:white,15,turn(2)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,271);
  acornCue();spray()
}
