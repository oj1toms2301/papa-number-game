'use strict';

// One wide touch surface, not forty tiny buttons. Relative travel means a
// finger may start between two strands, or on the wrong one, without a jump.
const popBackHint='↶ 하나씩 또는 왼쪽으로 쓱!';
function popLayout(){
  const h=wide?H-180:min(220,109+(H-622)*.5);
  const top=wide?0:180+h;
  hot('target','모을 진주 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','고래를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','진주 하나 빼기',L+146,135+h,90,90);
  hot('popBoard','오른쪽으로 쓸어 진주 꿰기, 왼쪽으로 쓸어 덜기, 톡 누르면 하나',R,(H+top)/2,382,H-top);
  popRipples.fill(-10);popWaves.fill(-10);popBursts.fill(-10)
}
const popRipples=new Float64Array(41),popWaves=new Float64Array(4),popBursts=new Float64Array(41);
function popStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';
  sound.fx('paper');g.rolling=false;
  info()
}
function popChange(v){
  const prev=state.value;
  if(v===prev)return;
  const up=v>prev,at=now();
  change(v,false);
  for(let n=v+1;n<=prev;n++)popBursts[n]=at;
  for(let n=prev+1;n<=v;n++){
    popRipples[n]=at;
    if(n%10===0)popWaves[n/10-1]=at
  }
  sound.fx('chime',up?(v-1)%10+1:v%10+1);
  if(floor(v/10)>floor(prev/10))sound.fx('ten')
}
function popMove(g){
  const dx=g.x-g.x0;
  // Absorb shaky taps before starting. Then use a small hysteresis band
  // so a held finger on a bead boundary doesn't chatter between two notes.
  if(!g.rolling){
    if(abs(dx)<=max(22,22/scale)||abs(dx)<abs(g.y-g.y0)*.8)return;
    g.rolling=true
  }
  const step=dx/(.08*boxes.popBoard.w);
  if(abs(step-g.amount)<.61)return;
  g.amount=min(10,max(-10,Math.round(step)));
  popChange(min(40,max(0,g.base+g.amount)))
}
function popAction(id,g){
  if(!g.rolling){
    if(abs(g.y-g.y0)>max(35,28/scale)){
      if(state.value>state.target){tip(popBackHint,1.8);sound.queue('minus')}
      else if(state.value===state.target){tip('고래를 톡!',1.4);sound.queue(tapCue())}
      else{tip('옆으로 쓱!',1.4);sound.queue('pop')}
      return
    }
    popChange(min(40,g.base+1))
  }
  if(state.value===40&&g.base===40){
    const done=state.target===40;
    tip(done?'고래를 톡!':popBackHint,1.8);
    sound.queue(done?tapCue():'less')
  }else if(state.value>state.target&&g.base<=state.target){
    sound.queue(['n'+state.value,'minus'])
  }else speakValue()
}

// The mascot is a folded scallop. Its two halves hinge at the back.
function popFan(){
  const glue=state.theme===2;
  return memo('pop-fan'+glue,()=>cut(180,132,
    [[80,128],[55,116],[12,81],[2,67],[1,53],[8,43],[18,40],
     [17,28],[22,17],[34,11],[47,15],[54,5],[67,1],[81,2],
     [90,11],[100,3],[114,1],[127,6],[134,15],[146,11],[159,16],
     [164,27],[163,40],[173,44],[179,52],[179,67],[169,81],
     [126,116],[100,128],[90,130]],'#ff599c',.93,1.9,p=>{
      for(const [i,x] of [4,24,61,97,131,164].entries()){
        const y=[54,25,8,9,26,54][i];
        stroke(p,'M90 123L'+x+' '+y,'#c41e75',7);
        stroke(p,'M90 123L'+(x+10)+' '+y,'#ffb29b',10)
      }
      stroke(p,'M8 67Q80 -27 172 67','#ffda60',5,[1,8]);
      if(glue)pearl(p,180,132,false)
    }))
}
function popIcon(x,y,width){
  const glue=state.theme===2;
  const lip=memo('pop-lip'+glue,()=>cut(160,48,
    [[0,3],[36,12],[80,15],[124,12],[160,3],[146,21],[121,38],
     [80,46],[39,38],[14,21]],'#ff5782',.8,2,p=>{
      seam(p,'M9 11Q80 65 151 11',gold,5,[2,9]);
      if(glue)pearl(p,160,48,false)
    }));
  withPose(x,y,3*bob(),width/180,()=>{
    place(popFan(),0,-13,0,1,5,.29,1+.04*bob(2));
    dot(ctx,0,24,74,'#892061',28);
    const y=-1+5*bob(1);
    place(popBead(0),0,y,0,1.34,5);
    for(const d of [-1,1]){
      dot(ctx,d*14,y+3,4.5,navy,6);
      dot(ctx,d*25,y+11,5,'#ff6985',3.5)
    }
    stroke(ctx,'M-6 '+(y+10)+'q6 10 12 0',ink,4);
    place(lip,0,47,0,1,4);
    twinkle(-59,-26,0,1.8);twinkle(58,5,1,1.45)
  })
}
function popBead(j){
  const glue=state.theme===2;
  return memo('pop-bead'+j+glue,()=>disk(60,['#ffdc45','#ff8ca9','#4bf5dc','#ce9aff'][j],p=>{
    const wash=p.createRadialGradient(22,17,1,29,28,32);
    wash.addColorStop(0,'#fffefa');wash.addColorStop(.42,'#fff9e473');
    wash.addColorStop(.77,'#ffe79700');wash.addColorStop(.94,'#61337069');
    wash.addColorStop(1,white);
    dot(p,30,30,30,wash);
    stroke(p,'M9 23Q12 12 26 9',white,6);
    dot(p,35,9,2.3,white);
    if(glue)pearl(p,60,60,true)
  }))
}
function popFrame(){
  const b=boxes.popBoard,h=min(b.h-16,538),bottom=b.y+h/2;
  return {top:bottom-h,bottom,pitch:(h-76)/4}
}
function popSpot(index){
  const j=floor((index-1)/10),i=(index-1)%10,{top,pitch}=popFrame();
  const x=R+(i-4.5)*32+(i<5?-5:5);
  const still=reduce.matches;
  const pulse=still?0:sin(PI*clamp((sec-popRipples[index])/.29));
  const wave=still?0:sin(PI*clamp((sec-popWaves[j]-.043*i)/.43));
  const cheer=still||!state.won?0:sin(PI*clamp((sec-wonAt-.064*i-.081*j)/.55));
  const lift=max(pulse,wave,cheer);
  const sag=1-((i-4.5)/4.5)**2;
  const y=top+24+(j+.5)*pitch+min(23,pitch*.21)*(sag-.5)
    +2*sin(t*3+.56*i+1.5*j)-lift*min(15,.18*pitch);
  const width=27+2.5*lift;
  return {x,y,width,height:width,index,lift}
}
function popPieces(){
  return Array.from({length:Math.ceil(state.value/10)},(_,j)=>
    Array.from({length:min(10,state.value-j*10)},(_,i)=>popSpot(j*10+i+1)))
}
function popPearl(p){
  const {x,y,index,width,lift}=p;
  const j=floor((index-1)/10),h=state.highlight;
  const lit=h===index||h>0&&h%10===0&&index<=h&&index>h-10;
  if(lit){
    dot(ctx,x,y,16,white);dot(ctx,x,y,15,gold)
  }
  place(popBead((j+state.round)%4),x,y,5*bob(index),width/60,6+7*lift);
  // The last pearl in each complete ten opens its eyes. The entire
  // necklace smiles when the child invites the whale to celebrate.
  if(state.won||index%10===0||lift>.4)withPose(x,y,-6*lift,width/28,()=>{
    if(state.won||lift>.4){
      stroke(ctx,'M-8 0q2 -5 4 0M4 0q2 -5 4 0',ink,1.8)
    }else for(const d of [-1,1])dot(ctx,d*5.5,.4,1.5,ink,2);
    stroke(ctx,'M-2.5 4Q0 8 2.5 4',ink,1.5)
  });
  if(lift>.25||lit)twinkle(x+8,y-13,index,1.1)
}
function popShell(){
  const {top,bottom}=popFrame();
  const tall=bottom-top-48;
  // Line the scalloped shell with violet paper. Every necklace contains
  // two groups of five, with a wider gap at the centre of its cord.
  const glue=state.theme===2;
  const scallops=
    [[1,39],[8,24],[28,15],[52,15],[77,6],[103,10],[128,3],[158,7],
     [178,2],[197,7],[227,3],[251,10],[277,6],[302,15],[326,15],[346,24],
     [353,39],[353,242],[345,255],[326,264],[235,270],[178,277],[119,270],
     [28,264],[9,254],[1,242]];
  const rim=memo('pop-rim'+glue,()=>cut(354,278,scallops,'#ff6083',.9,2.1,p=>{
    for(let i=0;i<24;i++)stroke(p,'M177 198L'+(177+254*sin(i*PI/12))+' '+(198-254*cos(i*PI/12)),'#ffb456',14);
    if(glue)pearl(p,354,278,false)
  }));
  place(rim,R,top+tall/2,0,1.046,5,.25,tall/278);
  const lining=memo('pop-lining'+glue,()=>cut(354,278,scallops,'#44368d',1,1.5,p=>{
      for(let i=0;i<8;i++)stroke(p,'M177 290L'+(i*76-89)+' -12','#ab74f437',31);
      if(glue)seam(p,'M12 247Q177 285 342 247','#fff7ba',3,[1,6])
    }));
  place(lining,R,top+tall/2,0,1,3,.29,(tall-13)/278);
  for(let j=0;j<4;j++){
    const cord=new Path2D(),complete=state.value>=10*(j+1);
    const left=popSpot(j*10+1),right=popSpot(j*10+10);
    cord.moveTo(R-173,left.y-3);
    for(let i=0;i<10;i++){
      const p=popSpot(j*10+i+1);
      cord.lineTo(p.x,p.y)
    }
    cord.lineTo(R+173,right.y-3);
    stroke(ctx,cord,complete?gold:state.value>=10*j?'#fff1cb':'#c8bbf68c',complete?4:2.5,complete?[]:[5,6]);
    for(const d of [-1,1]){
      const y=(d<0?left:right).y-3;
      withPose(R+173*d,y,d*9,.83,()=>{
        place(complete?prizeStar:heartChip,0,0,0,1.06,2)
      })
    }
  }
  // A removed pearl bursts into tiny paper sparks, never another bead.
  if(!reduce.matches)for(let n=state.value+1;n<=40;n++){
    const k=clamp((sec-popBursts[n])/.46);
    if(k===1)continue;
    const p=popSpot(n);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      place(spark,p.x+cos(a)*17*ease(k),p.y+sin(a)*21*ease(k),a*180/PI,.72*(1-k),0)
    }
  }
  for(const row of beatRows(popPieces()))for(const p of row)popPearl(p)
}
function popWhale(){
  const a=boxes.target,b=boxes.friend,done=state.target===state.value;
  withPose(a.x,a.y,-3+2*bob(1),press('target')*min(1.05,a.h/151),()=>{
    place(tile(130,128,'#eb355e',22,turn(0),true),0,0,0,1,6);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,105)
  });
  const z=min(1.02,b.h/207);
  withPose(b.x,b.y,0,z*press('friend'),()=>{
    const leap=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt)/.65)):0;
    withPose(0,-10+6*bob(2)-17*leap,-3+6*bob()-12*leap,1,()=>{
      place(popFan(),-11,-19,0,.98,4,.28,.94);
      pic('whale',0,4,164+7*hop(),1)
    });
    if(done)for(const d of [-1,1]){
      place(heartChip,78*d,-36+9*bob(d),17*d,1.1);
      twinkle(91*d,-7,d,1.42)
    }
    place(tile(166,40,done?gold:white,19,turn(2)),0,71,-1,1,4);
    label(state.won?'반짝반짝!':done?'고래를 톡!':'다 모으면 톡!',0,71,20,ink,142)
  });
  countLabel();
  withPose(L-144,boxes.count.y+25,0,.6,()=>{
    leaves(0,9,.88,1);leaves(0,9,.75,-1);
    place(popFan(),0,-42,12*bob(2),.51,3)
  })
}
function popCue(){
  if(gesture||state.won||state.tip||state.highlight||reduce.matches)return;
  const time=sec-max(startedAt,state.impact,state.bump?.time||0)-1.8;
  if(time<0||time%4.8>1.48)return;
  const k=(time%4.8)/1.48,done=state.target===state.value,over=state.target<state.value;
  const j=over?floor((state.value-1)/10):floor(state.value/10);
  const {top,pitch}=popFrame();
  const x=done?boxes.friend.x+45:R+(over?-1:1)*(k-.5)*275;
  const y=done?boxes.friend.y:top+25+(j+.5)*pitch;
  withPose(x,y,-18,.76,()=>{
    ctx.globalAlpha=clamp(4*sin(PI*k));
    dot(ctx,0,0,13,coral);dot(ctx,0,0,8,gold);
    const hand='M-6 24V3Q-1 -5 3 3V15Q6 11 11 16Q23 17 20 29L16 42H-4L-16 27Q-16 20 -10 22Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  })
}
function popScene(){
  const {top,bottom}=popFrame();
  sky('#a1f6fa');
  for(let i=0;i<3;i++)ocean(['#22d8cb','#0e92d6','#1553ba'][i],(wide?H*.44:top-121)+i*83,t,i);
  grainLayer();
  for(const d of [-1,1]){
    leaves(R+d*193,H-3,1.6,-d);
    if(state.theme===2)twinkle(L+d*98,92,d,1.5)
  }
  if(state.won)confetti(wonAt,1.72);
  popWhale();popShell();
  const over=state.value>state.target;
  const text=state.won?state.value+'개 반짝!':state.tip||
    (state.value===state.target?'고래를 톡!':over?popBackHint:'오른쪽으로 쓱!   하나는 톡!');
  place(tile(309,36,state.won?gold:white,17,turn(1)),R,bottom-24,0,1,3);
  label(text,R,bottom-24,19,navy,281);
  if(held('popBoard')){
    const {x,y}=gesture;
    twinkle(x,y,2,2);twinkle(x-17,y-9,5,1.3);
    stroke(ctx,pathOf(oval(x,y,18)),'#fffce7',3,[4,6])
  }
  popCue();spray()
}
