'use strict';
// One chord, three individual notes. Glissando previews are free. Only
// the key under the released finger goes into this round's melody.
const pianoKeys=['pianoTen','pianoOne','pianoMi','pianoSol'];
const pianoTones=[0,1,3,5],pianoInk=['#6941bb','#ec1956','#008876','#1b5add'];
const pianoTunes=[[1,3,5,3,1,3,3,5,5,1],[5,3,1,3,5,5,1,5,3,1],[1,1,5,5,3,5,3,1,3,1]];
let pianoSong=null,pianoStrike=null;
const pianoBirth=[],pianoEcho=[];
function pianoReset(){
  pianoSong=pianoStrike=null;pianoBirth.length=pianoEcho.length=0
}
function pianoTrim(n){
  pianoSong=null;
  for(const a of [state.level.notes,pianoBirth,pianoEcho])if(Array.isArray(a)&&a.length>n)a.length=n
}
function pianoPitch(i){
  return state.level.notes?.[i]||pianoTunes[(state.round+floor(i/10))%3][i%10]
}
function pianoLayout(){
  const h=wide?H-180:min(201,117+.37*(H-622)),top=wide?8:180+h;
  const strip=min(131,96+.19*(H-top-325));
  hot('target','모을 음표 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','새 옆 노란 깃발을 눌러 연주 마치기',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','음표 하나 빼기',L+106,135+h,90,90);
  hot('pianoTray','구름을 누르면 마지막 음표 열 개까지 다시 연주해요',R,(H+top-strip-42)/2,380,H-top-strip-42);
  pianoKeys.forEach((id,i)=>hot(id,['화음 열 개','도 한 개','미 한 개','솔 한 개'][i],R+94*(i-1.5),H-42-strip/2,94,strip))
}
function pianoHear(i){
  const pitch=pianoPitch(i);
  pianoEcho[i]=now();pianoStrike={at:now(),key:pianoTones.indexOf(pitch)};
  sound.fx('piano',pitch)
}
function pianoRow(y){
  const b=boxes.pianoTray;
  return min(3,floor(4*clamp(.5+(y-b.y)/b.h)))
}
// Replay only the child's last phrase. The score and save are read-only here.
function pianoEncore(){
  pianoSong={i:max(0,state.value-5),end:state.value,n:state.value,next:wonAt+.36,encore:true}
}
function pianoTick(){
  const song=pianoSong;
  if(!song)return;
  if(state.won!==!!song.encore||document.hidden||state.highlight||sound.counting||song.n!==state.value){
    pianoSong=null;return
  }
  if(sec<song.next)return;
  pianoHear(song.i++);
  // Follow the intended beat, independent of refresh rate. Skip no notes,
  // but never play back a whole backlog after a slow frame.
  song.next=max(song.next+(song.encore?.235:.145),sec+.083);
  if(song.i>=song.end)pianoSong=null
}
function pianoStrikeKey(g,key){
  g.key=key;pianoStrike={at:now(),key};
  sound.fx('piano',pianoTones[key])
}
function pianoStart(g){
  if(sound.counting)sound.stop();
  pianoSong=null;state.highlight=0;state.tip='';info();
  if(g.id!=='pianoTray')return pianoStrikeKey(g,pianoKeys.indexOf(g.id));
  // The entire cloud is one target, even on short landscape screens.
  // A tap replays the latest phrase. A stroke scrubs any older notes.
  g.first=max(0,state.value-10);g.onset=now();
  if(state.value)pianoHear(g.first);
  else sound.fx('paper')
}
function pianoMove(g){
  if(g.id==='pianoTray'){
    if(!g.moved)return;
    const first=10*pianoRow(g.y);
    const i=first+min(9,floor(10*clamp((g.x-R)/360+.5)));
    if(i!==g.index&&i<state.value){
      pianoHear(i);g.index=i
    }
    return
  }
  const b=boxes[g.id],outside=abs(g.x-R)>198||abs(g.y-b.y)>b.h/2+17;
  if(!outside){
    const k=min(3,floor(4*clamp((g.x-R)/376+.5)));
    if(abs(g.x-g.x0)>18)g.sliding=true;
    if(g.cancelled||k!==g.key&&g.sliding)pianoStrikeKey(g,k)
  }
  g.cancelled=outside
}
function pianoAction(g){
  if(g.id==='pianoTray'){
    const first=g.first;
    if(!g.moved&&first+1<state.value){
      pianoSong={i:first+1,end:state.value,n:state.value,next:max(g.onset+.145,now())}
    }
    return
  }
  if(g.cancelled)return;
  const old=state.value,n=old+(g.key?1:10);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('도·미·솔 건반을 톡!');sound.queue('more')}
    return
  }
  const notes=state.level.notes??=[];
  for(let i=old;i<n;i++){
    notes[i]=g.key?pianoTones[g.key]:pianoTunes[(state.round+floor(old/10))%3][i-old];
    if(!reduce.matches)pianoBirth[i]=now()+.043*(i-old)
  }
  change(n)
}
function pianoLine(r){
  const b=boxes.pianoTray,step=b.h/4;
  return {y:b.y+(r-1.5)*step,h:min(88,step)}
}
function pianoPieces(){
  const rows=[];
  for(let i=0;i<state.value;i++){
    const r=floor(i/10),j=i%10,b=pianoLine(r),pitch=pianoPitch(i);
    const rise=reduce.matches?1:clamp((sec-(pianoBirth[i]??-2))/.32);
    const play=reduce.matches?0:sin(PI*clamp((sec-(pianoEcho[i]??-2))/.41));
    const bow=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt-.071*j-.08*r)/.55)):0;
    const jump=max(play,bow,sin(PI*rise)),z=min(1,b.h/65)*(.73+.27*ease(rise));
    const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:state.highlight===10*(r+1));
    (rows[r]??=[]).push({index:i+1,box:r,pitch,lit,jump,
      x:R+(j-4.5)*34+(j<5?-10:10),y:b.y+b.h*(.052+(3-pitch)*.031-.074*jump+.016*bob(i)),
      width:27*z,height:34*z,angle:-4+2*bob(i)+7*jump})
  }
  return rows
}
function pianoNote(k){
  const glue=state.theme===2;
  return memo('song-note'+k+glue,()=>cut(26,34,
    [[15,18],[15,1],[19,0],[25,6],[26,10],[25,16],[21,12],[20,12],[21,25],[19,30],[13,34],[5,33],[1,30],[0,25],[2,21],[7,18]],
    pianoInk[k],.36,1.5,p=>{
      if(glue)pearl(p,26,34,false);
      dot(p,6,24,1.6,white);dot(p,14,24,1.6,white);
      stroke(p,'M7 28Q10 31 13 28',white,1.6);
      stroke(p,'M17 3L17 16','#ffffff78',1.7)
    }))
}
function pianoDraw(p){
  const z=p.width/27;
  if(p.lit||p.jump>.02){
    dot(ctx,p.x,p.y,16*z,p.lit?navy:gold,20*z);
    dot(ctx,p.x,p.y,14*z,'#fff33d',18*z)
  }
  place(pianoNote(pianoTones.indexOf(p.pitch)),p.x,p.y,p.angle,z,1.6+p.jump*2)
}
function pianoCloud(r){
  const glue=state.theme===2;
  return memo('song-cloud'+r+glue,()=>cut(371,66,
    [[0,32],[6,21],[18,18],[26,7],[37,5],[52,9],[65,2],[82,1],[94,8],[115,3],[133,9],[152,1],[174,5],[187,12],[199,5],[222,1],[237,8],[257,3],[271,9],[287,2],[304,5],[314,10],[333,4],[343,7],[350,17],[364,21],[371,36],[367,49],[356,55],[339,55],[325,64],[306,60],[291,64],[277,59],[257,65],[231,61],[207,66],[186,57],[163,65],[146,62],[125,66],[94,58],[73,65],[54,60],[36,64],[23,55],[11,55],[3,46]],
    ['#fff8ce','#e2ffff','#ffe4f4','#efffd8'][r],.88,2,p=>{
      for(let j=0;j<5;j++)stroke(p,'M11 '+(21+7*j)+'q79 -5 165 0m19 0q81 5 165 0','#9462b342',1.65);
      if(glue)pearl(p,371,66,true)
    }))
}
function pianoScore(){
  const rows=beatRows(pianoPieces());
  for(let r=0;r<4;r++){
    const b=pianoLine(r),row=rows[r]||[],z=b.h/76;
    place(pianoCloud(r),R,b.y,0,1,4,.24,z);
    withPose(R,b.y,0,min(1,z),()=>{
      if(row.length===10){
        place(prizeStar,0,0,14*bob(r),1.05,2);
        if(state.theme===2)twinkle(0,-12,2*r,.61)
      }else seam(ctx,'M0 -14V14','#9969b7',2,[2,5])
    });
    for(const p of row)pianoDraw(p)
  }
}
function pianoIcon(x,y,w){
  withPose(x,y,-6+4*bob(),w/100,()=>{
    place(tile(98,62,'#5c2cbc',15,1,true),0,4,0,1,4);
    for(let i=0;i<5;i++){
      const u=(i-2)*17;
      place(tile(14,31,white,4,i),u,11+2*bob(i),0,1,2);
      if(i!==2&&i!==4)place(tile(8,16,navy,2,i),u+8,-1,0,1,1)
    }
    place(heartChip,0,-19,0,1.09)
  })
}
function pianoKeyboard(){
  const b=boxes.pianoTen,z=min(1.15,b.h/110),s=min(1,z);
  const pressed=gesture?.key!=null&&!gesture.cancelled?gesture.key:-1;
  withPose(R,b.y,0,1,()=>{
    place(tile(374,97,'#39267b',19,2,true),0,1,0,1,4,.3,z);
    for(let i=0;i<4;i++){
      const x=94*(i-1.5),down=i===pressed;
      const age=pianoStrike?.key===i?sec-pianoStrike.at:1;
      const glow=age<.41?1-clamp(age/.41):0;
      const hint=sec-max(startedAt,state.impact)-1.1;
      const slot=(state.roomForTen?i:i-1);
      const cue=!gesture&&!state.won&&!state.tip&&!state.highlight&&!pianoSong&&
        state.value<state.target&&hint>0&&slot>=0&&!reduce.matches?
        sin(PI*clamp((hint%4.6-.39*slot)/.53)):0;
      const y=down?5:reduce.matches?0:-3*glow-4*cue;
      place(tile(83,86,pianoInk[i],13,i),x,3,0,1,1,.28,z);
      withPose(x,y-3,0,1,()=>{
        const cap=memo('song-key'+i+state.theme,()=>cut(82,82,box(82,82,12),i?white:gold,.66,1.8,p=>{
          if(!i)for(let j=0;j<7;j++)stroke(p,'M'+(12*j-9)+' 30l18 -35',['#fc265f','#ff8300',gold,'#69cf31','#00c0c3','#2361e5','#b55aff'][j],13);
          if(state.theme===2)pearl(p,82,82,true)
        }));
        place(cap,0,0,0,1,down?1:4,.23,z);
        if(!i)place(tile(74,40,'#5b2c9c',15),0,13*z,0,.94,1);
        else{
          dot(ctx,0,-17.5*z,14.5*s,pianoInk[i]);
          // Hangul counters close up at the heavier weight used by numbers.
          ctx.save();ctx.fillStyle=white;
          ctx.font='700 '+17*s+'px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
          ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillText(['','도','미','솔'][i],0,-17.5*z);ctx.restore()
        }
        label(i?'+1':'+10',0,(i?18.5:13)*z,i?25*s:28,i?pianoInk[i]:white);
        if((cue||glow||down)&&!reduce.matches)for(const d of [-1,1])
          place(spark,29*d,-12*z-13*(cue+glow),20*d*glow,.66+.25*glow+.28*cue,0)
      })
    }
  })
}
function pianoHero(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+1.4*bob(),min(1.05,a.h/139)*press('target'),()=>{
    place(tile(131,121,'#5730ad',24,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  const swing=reduce.matches?0:state.won?sin(PI*clamp((sec-(pianoStrike?.at??-2))/.235)):sin(PI*clamp((sec-(pianoStrike?.at??-2))/.48));
  withPose(b.x,b.y,0,min(1.05,b.h/195)*press('friend'),()=>{
    withPose(12,16,12+14*swing,1,()=>{
      stroke(ctx,'M0 13V-94',white,10);stroke(ctx,'M0 13V-94',navy,5);
      const flag=memo('piano-flag',()=>cut(68,55,[[0,3],[20,1],[44,8],[68,5],[58,32],[67,50],[41,53],[19,46],[0,48]],gold,.72,2,p=>{
        seam(p,'M6 8Q22 4 56 13M6 42Q19 38 57 48',white,2)
      }));
      dot(ctx,0,-94,6,coral);place(flag,34,-65,0,1,3);
      place(heartChip,30,-66,0,done?1.54+.17*bob():1.07)
    });
    pic('bird',-27,-16+4*bob()-7*swing,116,7*bob(1)+9*swing);
    place(tile(175,36,done?gold:white,16,turn(1)),0,71,0,1,3);
    label(state.won?'멋진 연주!':done?'노란 깃발을 톡!':'다 모으면 톡!',0,72,20,ink,159)
  });
  countLabel()
}
function pianoPlay(){
  pianoTick();
  sky('#60cdfa');
  const b=boxes.pianoTray,k=boxes.pianoTen;
  if(!wide)for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.5)*W/4+12*bob(i),128+35*sin(i*2),3*bob(i),.81);
  ocean('#8863eb',wide?H-122:b.y-b.h/2-37,t,1);
  ocean('#d13499',k.y-k.h/2-21,t,2);grainLayer();
  if(state.won)confetti(wonAt,1.8);
  pianoHero();pianoScore();
  if(state.won){
    const z=min(1,k.h/125);
    withPose(R,k.y,0,z,()=>{
      for(const d of [-1,1]){
        pic('bird',d*121,-4+10*bob(d),90,d*10*bob(),d*52);
        for(let j=0;j<3;j++)place(spark,d*(58+22*j),-28+14*bob(j),t*75,1.2)
      }
      pianoIcon(0,0,110)
    })
  }else pianoKeyboard();
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'노란 깃발을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      gesture?.cancelled?'건반으로 돌아와!':pianoSong||held('pianoTray')?'내 노래가 들려!':
      gesture?.key!=null?'손을 떼면 쏙!':'건반을 톡! 구름을 톡!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);spray()
}
