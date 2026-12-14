'use strict';
// One press prints one batch. Holding charges the gold seal but never
// auto-repeats. The little red flags count full mailboxes, not presses.
function postLayout(){
  const h=wide?H-180:min(201,117+.37*(H-622));
  const top=wide?8:180+h,strip=min(132,96+.19*(H-top-325));
  hot('target','모을 편지 '+state.target+'통 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','우체부 옆 노란 깃발을 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','편지 한 통 빼기',L+106,135+h,90,90);
  hot('postTray','우편함을 쓸어 연주하기',R,(H+top-strip-42)/2,380,H-top-strip-42);
  for(const big of [true,false])
    hot(big?'postTen':'postOne','도장을 꾹 눌렀다 떼서 편지 '+(big?'열 통':'한 통')+' 넣기',
      R+(big?-94:94),H-42-strip/2,184,strip)
}

const postStarts=[],postNotes=[],postRings=new Map();
let postSeal=null;
function postTrim(n){
  state.level.seals?.splice(n);
  postClear(n)
}
// Changing toys clears motion and sound, but keeps this round's seals.
function postClear(n){
  postSeal=null;
  for(const a of [postStarts,postNotes])a.length=min(a.length,n);
  for(const [k,id] of postRings)if(k>n){clearTimeout(id);postRings.delete(k)}
}
function postReset(){
  if(gesture?.id==='postTen'||gesture?.id==='postOne')clearTimeout(holdTimer);
  postClear(0)
}
function postTune(g){
  const b=boxes.postTray,at=now();
  const row=min(1,floor(2*clamp((g.y-b.y)/b.h+.5)));
  const col=min(9,floor(10*clamp((g.x-R)/372+.5)));
  if(g.row===row&&g.col===col)return;
  // Sweep both rows of letters. A quick swipe can skip several columns.
  const from=g.row===row?g.col:col;
  for(let c=min(from,col);c<=max(from,col);c++){
    const j=row*20+floor(c/5)*10+c%5;
    for(const i of [j,j+5])if(i<state.value)postNotes[i]=at+.021*abs(c-from)+(i===j?0:.056)
  }
  if(at-(g.last??-1)>=.07){sound.fx('chime',col+1);g.last=at}
  g.row=row;g.col=col
}
const postHold=.4;
function postCharge(g){
  if(g.charged)return;
  g.charged=true;sound.fx('star',g.id==='postTen'?8:5)
}
function postArm(g){
  if(g.charged||state.value+(g.id==='postTen'?10:1)>40)return;
  g.down=now();
  // The shared hold timer is cancelled by pointerup, blur and rotation.
  holdTimer=setTimeout(()=>{
    if(gesture===g&&!g.cancelled&&!document.hidden)postCharge(g)
  },1000*postHold)
}
function postStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='postTray')return postTune(g);
  g.cancelled=g.charged=false;
  postArm(g);
  sound.fx('paper')
}
function postMove(g){
  if(g.id==='postTray')return postTune(g);
  const b=boxes[g.id];
  const outside=abs(g.x-b.x)>b.w/2+12||abs(g.y-b.y)>b.h/2+12;
  if(g.cancelled===outside)return;
  g.cancelled=outside;
  if(outside)clearTimeout(holdTimer);
  else postArm(g)
}
function postAction(g){
  if(g.id==='postTray'||g.cancelled)return;
  const big=g.id==='postTen',old=state.value,n=old+(big?10:1);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('한 통씩 꾹!');sound.queue('more')}
    return
  }
  // A release can arrive ahead of a queued timer on a busy frame.
  if(now()-g.down>=postHold)postCharge(g);
  const seals=state.level.seals??=[];
  for(let i=old;i<n;i++)seals[i]=g.charged;
  change(n);
  postSeal={big,at:state.change,special:g.charged};
  for(let i=old;i<n;i++){
    const delay=.032*(i-old),k=i+1;
    if(!reduce.matches)postStarts[i]=state.change+delay;
    if(k%5||state.mute)continue;
    const ring=()=>{
      postRings.delete(k);
      if(!state.won&&!document.hidden&&state.value>=k)sound.fx(k%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else postRings.set(k,setTimeout(ring,(delay+.26)*1000))
  }
}

// Each folded letter has one seal. Only the letters count.
// Keep the same shape from the tiny album sticker to the menu illustration.
const postPaper=['#ffda36','#ff9cc0','#76f3cf','#ffb866','#94eaff'];
function postLetter(i,special=false){
  const glue=state.theme===2;
  return memo('post-letter'+i+glue+special,()=>cut(80,56,box(80,56,5),postPaper[i],.58,2,p=>{
    stroke(p,'M0 53L40 22L80 53','#ad4a4777',3);
    p.fillStyle='#fff9e5';p.fill(new Path2D('M-2 0H82L40 34Z'));
    stroke(p,'M0 3L40 34L80 3','#8c445e',4);
    if(glue)pearl(p,80,56,true);
    if(special){
      const seal=pathOf(star(40,31,17));
      stroke(p,seal,'#712455',6);
      p.fillStyle=gold;p.fill(seal);
      dot(p,38,28,2.9,white)
    }else{
      p.fillStyle='#f71d50';p.fill(pathOf(heart(40,31,12)));
      dot(p,34,26,2.3,'#fff4ea')
    }
  }))
}
function postIcon(x,y,w){
  withPose(x,y,-10+4*bob(1),w/101,()=>{
    place(postLetter(2),-4,-10,-15,1,5);
    place(postLetter(0),4,7,11,1,6);
    place(heartChip,4,10,16,1.47,3);
    place(spark,39,-25,8,.9+.2*bob())
  })
}
function postBox(id){
  const b=boxes.postTray,step=b.h/2,h=min(151,step);
  return {x:R+(id%2?93:-93),top:b.y+(floor(id/2)-.5)*step-h/2,h}
}
function postPieces(){
  const groups=[];
  for(let id=0;10*id<state.value;id++){
    const row=[],b=postBox(id);
    for(let j=0;j<10&&10*id+j<state.value;j++){
      const i=10*id+j,dt=sec-(postStarts[i]??-2);
      const u=reduce.matches?1:clamp(dt/.26),hop=sin(PI*u);
      const play=reduce.matches?0:max(sin(PI*clamp((sec-(postNotes[i]??-2))/.43)),
        state.won?sin(PI*clamp((sec-wonAt-.061*j)/.52)):0);
      const w=min(26.7,.284*b.h)*(.57+.43*ease(u));
      const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:state.highlight===10*(id+1));
      // Shrink and spring inside a private lane, even if a second batch
      // arrives before this one has settled.
      row.push({index:i+1,box:id,x:b.x+(j%5-2)*31.5,
        y:b.top+b.h*((j<5?.383:.674)+.036*(1-u)-.043*max(hop,play)),
        width:w,height:w*.7,lit,play,hop,special:state.level.seals?.[i]===true})
    }
    groups.push(row)
  }
  return groups
}
function postDraw(p){
  const z=p.width/80,k=max(p.hop,p.play);
  withPose(p.x,p.y,1.8*bob(p.index)+6*k,z,()=>{
    if(p.lit){
      place(tile(94,70,ink,13),0,0,0,1,0);
      place(tile(89,65,'#fffd38',10),0,0,0,1,0)
    }
    place(postLetter((p.index-1+state.round)%5,p.special),0,0,0,1,6+12*k);
    if(p.play>.04)place(spark,27,-23,18,1.76*p.play,1)
  })
}
function postCabinet(id){
  const glue=state.theme===2;
  return memo('post-case'+id+glue,()=>cut(174,101,box(174,101,18),
    ['#0994d4','#ee4973','#8e4ed6','#00a683'][id],.85,2,p=>{
      stroke(p,'M2 93H172','#241e5b57',12);
      stroke(p,'M15 13H158','#fff3bc',6);
      for(let i=0;i<12;i++)stroke(p,'M'+(17+i*12)+' 16l4 -6',i%2?'#f32851':'#0056ab',4);
      p.save();p.translate(6,21);
      p.fillStyle='#1f3454';p.fill(pathOf(box(162,62,9)));
      stroke(p,'M8 3H154','#121933',6);
      p.restore();
      seam(p,'M13 91H59M115 91H161',white,1.8,[4,5]);
      if(glue)pearl(p,174,101,false)
    }))
}
function postBoxes(){
  const rows=beatRows(postPieces());
  for(let id=0;id<4;id++){
    const b=postBox(id),row=rows[id]||[],filled=row.length===10;
    const last=postStarts[10*id+9],k=!filled?0:last==null||reduce.matches?1:ease((sec-last-.18)/.21);
    const z=b.h/112;
    place(postCabinet(id),b.x,b.top+.52*b.h,0,1,4,.25,z);
    // A heart flag rises into the airmail trim. Its hinge stays above
    // the letters. Use a uniform scale so the heart never stretches.
    withPose(b.x+51,b.top+.207*b.h,0,min(1,z),()=>{
      if(k){
        stroke(ctx,'M0 0V'+(-17*k),white,5);
        stroke(ctx,'M0 0V'+(-17*k),navy,2);
        const flag=memo('post-red',()=>cut(29,19,[[0,1],[28,1],[24,9],[28,18],[0,18]],'#fc1240',.52,1.6,p=>{
          p.fillStyle=white;p.fill(pathOf(heart(12,9,6)))
        }));
        place(flag,13,-11*k,3*bob(id),k,2)
      }
      dot(ctx,0,0,4.1,white);dot(ctx,0,0,2.8,navy)
    });
    withPose(b.x,b.top+.873*b.h,0,min(1.21,z),()=>{
      for(const d of [-1,1]){
        const x=12*d;
        dot(ctx,18*d,1,4.5,'#ffafaf',2.5);
        if(filled||gesture?.row===floor(id/2)&&floor(gesture.col/5)===id%2)
          stroke(ctx,'M'+(x-3)+' 0q3 -6 6 0',ink,2.4);
        else dot(ctx,x,-1,2.4,ink,3)
      }
      stroke(ctx,'M-4 -1q4 7 8 0',ink,2.3)
    });
    for(const p of row)postDraw(p)
  }
}

// A tiny swallow in a peaked cap. Swing the wing around the satchel strap
// instead of moving the whole silhouette as one piece.
function postBird(x,y,angle,z,flying){
  const glue=state.theme===2;
  const tail=memo('post-tail',()=>cut(71,50,[[1,2],[67,18],[67,36],[6,49],[24,26]],'#075bbd',.71,1.9,p=>{
    stroke(p,'M14 9L57 25M23 39L59 28','#01c5ed',4)
  }));
  const body=memo('post-swallow'+glue,()=>cut(118,105,
    [[0,55],[15,47],[25,13],[43,3],[68,0],[90,6],[107,19],[115,39],[117,58],[112,76],[98,94],[79,102],[56,103],[33,97],[16,85]],
    '#178ee8',.93,2,p=>{
      dot(p,82,75,47,white,36);
      stroke(p,'M9 71Q41 129 113 84','#0052a345',7);
      if(glue)pearl(p,118,105,false)
    }));
  const flap=memo('post-wing'+glue,()=>cut(73,46,
    [[72,25],[68,38],[56,44],[39,45],[17,39],[14,34],[19,30],[6,24],[4,18],[13,14],[3,8],[2,1],[39,4],[59,10]],
    '#02c9f2',.72,2,p=>{
      stroke(p,'M5 21Q23 36 48 31M4 8L35 17','#0075c0',4);
      if(glue)pearl(p,73,46,true)
    }));
  const bag=memo('post-bag'+glue,()=>cut(60,40,box(60,40,9),'#ae4131',.76,1.6,p=>{
    stroke(p,'M0 8Q31 26 60 7','#fa8137',19);
    seam(p,'M2 14Q31 31 58 14',cream,1.6,[3,3]);dot(p,30,23,6,gold);dot(p,28,21,2,white);
    if(glue)pearl(p,60,40,true)
  }));
  const cap=memo('post-cap'+glue,()=>cut(86,33,
    [[7,26],[1,14],[3,7],[19,3],[41,1],[65,3],[80,7],[85,13],[79,23],[70,31],[16,31]],
    '#ff2542',.74,1.8,p=>{
      stroke(p,'M4 30H83','#063b77',13);seam(p,'M12 19H76',cream,1.8);
      if(glue)pearl(p,86,33,true)
    }));
  const visor=memo('post-brim',()=>cut(54,13,oval(27,6,26,6),'#093575',.53,1.6));
  const beak=memo('post-beak',()=>cut(34,27,[[1,4],[10,0],[33,12],[4,26],[0,16]],'#ffb50d',.6,1.6,p=>{
    stroke(p,'M0 16L33 12','#ba4212',3)
  }));
  const beat=reduce.matches?0:sin(t*(flying?13:6));
  const close=state.won||held('postTray')||(!reduce.matches&&t%3.67<.13);
  withPose(x,y,angle,z,()=>{
    place(tail,-49,8+4*beat,-4+12*beat,1,3);
    stroke(ctx,'M2 31L-8 51H4M20 36L15 48H28',cream,11);
    stroke(ctx,'M2 31L-8 51H4M20 36L15 48H28','#fa851a',7);
    place(body,0,-6,0,1,6);
    place(beak,60,-13+3*beat,-7,1,3);
    dot(ctx,18,-5,10,'#ff9491',6);
    if(close)stroke(ctx,'M17 -16q8 -14 16 0',ink,5);
    else{
      dot(ctx,27,-20,6.7,ink,8.4);
      dot(ctx,25,-23,2.6,white)
    }
    withPose(5,-56+1.6*beat,-9,1,()=>{
      place(cap,0,0,0,1,4);place(visor,31,16,7,1,3);place(prizeStar,11,-1,6,1.33,2)
    });
    stroke(ctx,'M-15 -28L26 30','#712a24',9);
    stroke(ctx,'M-15 -28L26 30','#ff8c3c',5);
    place(bag,20,30,10+7*beat,1,4);
    withPose(-11,1,flying?30+44*beat:10+15*beat,1,()=>place(flap,-32,-7,0,1,4))
  })
}
function postHero(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+1.7*bob(),min(1.05,a.h/139)*press('target'),()=>{
    place(tile(131,121,'#1b488e',24,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  const z=min(1.04,b.h/195);
  withPose(b.x,b.y,0,z*press('friend'),()=>{
    if(state.won){
      const seal=memo('post-ok',()=>cut(120,120,star(60,60,57,18),gold,.6,1.4));
      withPose(0,-12,-12+4*bob(),1,()=>{
        place(seal,0,0,0,1.16,5);
        place(memo('post-mark',()=>disk(98,'#009d8e',p=>{
          seam(p,pathOf(oval(49,49,43)),cream,2);stroke(p,'M26 49L44 66L74 34',cream,11)
        })),0,0,0,1,3)
      })
    }else{
      const flag=memo('post-flag',()=>cut(69,52,
        [[0,4],[21,2],[49,8],[68,5],[57,28],[67,49],[46,52],[19,45],[1,46]],'#ffce0c',.84,2,p=>{
          stroke(p,'M5 6V44','#fb8c26',7);seam(p,'M9 8Q27 5 58 13M8 42Q22 38 58 46',white,1.7)
        }));
      withPose(36,37,-8+3*bob(1),1,()=>{
        stroke(ctx,'M0 1V-109',white,9);stroke(ctx,'M0 1V-109',navy,5);
        dot(ctx,0,-111,6,coral);place(flag,31,-79,3*bob(1),1,4);
        place(heartChip,29,-79,6*bob(1),done?1.56+.18*bob():1.15)
      });
      postBird(-25,-7+4*bob()-6*hop(),4*bob(1),.85,false);
      if(done)for(const d of [-1,1])place(spark,65+22*d,-71+12*d,9*d,1.16+.28*bob(d))
    }
    place(tile(173,36,done?gold:white,16,turn(1)),0,71,0,1,3);
    label(state.won?'배달 출발!':done?'노란 깃발을 톡!':'다 모으면 톡!',0,72,20,ink,157)
  });
  countLabel()
}
function postStamp(big){
  const id=big?'postTen':'postOne',b=boxes[id],g=held(id)?gesture:null;
  const glue=state.theme===2,c=big?'#0a77cb':'#e3266a',z=min(1.09,b.h/114);
  const charge=g&&!g.cancelled&&g.down!=null?clamp((sec-g.down)/postHold):0;
  const age=postSeal?.big===big?max(0,sec-postSeal.at):2;
  const stamp=reduce.matches||g?0:sin(PI*clamp(age/.35));
  const grip=memo('post-grip'+big+glue,()=>cut(110,59,[[0,22],[3,11],[17,5],[40,1],[72,1],[95,5],[108,13],[109,24],[103,32],[82,39],[75,47],[75,58],[34,58],[34,48],[25,39],[6,32]],c,.7,2,p=>{
    stroke(p,'M11 19Q24 7 56 10','#ffffff80',6);stroke(p,'M1 29Q54 47 111 28','#63233e56',9);
    if(big)for(let i=0;i<5;i++)stroke(p,'M'+(72+5*i)+' 10l-5 15',chips[i],5);
    if(glue)pearl(p,110,59,true)
  }));
  const base=memo('post-base'+big+glue,()=>cut(154,49,box(154,49,14),c,.82,1.9,p=>{
    stroke(p,'M3 42H152','#40164c76',12);
    seam(p,'M6 31V17Q6 8 17 8H133Q147 8 147 22V31',cream,1.6);
    if(glue)pearl(p,154,49,false)
  }));
  withPose(b.x,b.y,0,z,()=>{
    const push=g&&!g.cancelled?5+11*charge:-6*stamp;
    const show=g?g.charged&&!g.cancelled:age<.56&&postSeal.special&&!reduce.matches;
    if(show||stamp){
      const k=show?1:stamp;
      for(const d of [-1,1])for(let j=0;j<3;j++)
        place(j===1?prizeStar:spark,d*(59+12*j),-35+13*j+3*bob(j),17*d,k*(j===1?1.12:.69),1)
    }
    place(tile(137,16,'#39284c',6),0,41,0,1,3);
    place(grip,0,-18+push,0,1+.13*charge,4,.28,1-.24*charge);
    place(show?prizeStar:heartChip,0,-27+push,0,show?1.46:.9,2);
    place(base,0,17+push*.24,0,1,4);
    place(tile(85,43,show?gold:white,18),0,15+push*.24,0,1,2);
    if(g?.cancelled)stroke(ctx,'M-9 6L9 24M-9 24L9 6',coral,6);
    else label(big?'+10':'+1',0,16+push*.24,31,navy);
    for(const d of [-1,1]){
      const y=15+push*.24;
      if(show)place(prizeStar,d*57,y,7*bob(d),1.16,2);
      else stroke(ctx,'M'+(d*57-6)+' '+(y-3)+'l6 7l6 -7',white,4)
    }
  })
}
function postHelp(){
  if(reduce.matches||gesture||state.tip||state.won||state.highlight||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.27);
  if(age<0||age%4.1>1.5)return;
  const p=(age%4.1)/1.5;
  if(done){
    const b=boxes.friend,z=min(1.04,b.h/195);
    gardenHand(b.x+57*z,b.y-45*z,-17,.79*z,p,.5+.5*cos(2*TAU*p))
  }else{
    const b=state.roomForTen&&age%8.2<4.1?boxes.postTen:boxes.postOne;
    const hold=clamp((p-.07)/.22)*clamp((.91-p)/.21);
    gardenHand(b.x+25,b.y-25+14*hold,-17,.76,p,1-hold)
  }
}
function postDeliver(){
  const b=boxes.postTen,z=min(.83,b.h/170),u=reduce.matches?.74:clamp((sec-wonAt)/1.86);
  const x=R-119+235*(1-cos(PI*u))*.5,y=b.y+5-8*sin(PI*u);
  for(let i=0;i<3;i++){
    const w=(x-R+148)*(.78+.11*sin(i*4)),v=y+(i-1)*16;
    const path='M'+(x-w)+' '+v+'q'+(.36*w)+' '+(9*bob(i))+' '+(w-15)+' 0';
    stroke(ctx,path,white,11);stroke(ctx,path,['#ff326c',gold,'#00bef0'][i],7)
  }
  postBird(x,y,-5+6*bob(),z,true)
}
function postPlay(){
  sky('#6cdff9');
  const b=boxes.postTray,top=b.y-b.h/2;
  for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.5)*(wide?W/2:W)/4+16*bob(i),125+48*sin(i*2),3*bob(i),.85);
  ocean('#65d596',wide?H-134:top-66,t,2);
  ocean('#0ca994',top+b.h-8,t,1);
  grainLayer();
  if(state.won)confetti(wonAt,1.8);
  postHero();postBoxes();
  if(state.won)postDeliver();
  else{postStamp(true);postStamp(false)}
  const text=state.won?state.value+'통 성공!':state.tip||
    (state.value===state.target?'노란 깃발을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('postTray')?'편지가 노래해!':gesture?.cancelled?'다시 도장 위로!':
      gesture?.charged?'별 도장! 손을 떼 봐!':'도장을 꾹 눌렀다 떼 봐!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);
  postHelp();spray()
}
