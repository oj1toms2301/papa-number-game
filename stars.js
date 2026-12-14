'use strict';

// Two skies sit side by side. The second line of five always belongs to the
// first, even on the short edge of a landscape phone.
const skiesIds=['leftSky','rightSky'];
function starsLayout(){
  const heroH=wide?H-166:min(280,max(150,H*.32-34));
  const center=90+heroH/2;
  hot('target','찾을 수 '+state.target+' 다시 듣기',L-100,center,154,heroH);
  hot('friend','달님에게 별을 가져다줘',L+79,center,198,heroH);
  const top=wide?0:90+heroH+62;
  const bh=min(472,H-top-21);
  const by=top+(H-top)/2;
  const width=min(199,(wide?W/2:W)/2-10);
  skiesIds.forEach((id,i)=>hot(id,(i?'오른쪽':'왼쪽')+' 별을 달님에게',R+(i-.5)*(width+2),by,width,bh))
}
function skyGrid(b){
  const bands=max(3,Math.ceil(max(...state.skies)/10));
  const space=min((b.h-32)/bands,122);
  const dx=(b.w-35)/5,dy=min(dx,space*.349);
  return {space,dx,dy,first:b.y-space*(bands-1)/2}
}
function starsPieces(id){
  const n=state.skies[skiesIds.indexOf(id)],b=boxes[id];
  const {space,dx,dy,first}=skyGrid(b),w=min(dx,dy)*.88;
  return Array.from({length:Math.ceil(n/10)},(_,j)=>
    Array.from({length:min(10,n-j*10)},(_,i)=>({
      x:b.x+dx*(i%5-2),y:first+j*space+(floor(i/5)-.5)*dy+1.2*bob(i+j),
      width:w,height:w,index:j*10+i+1
    })))
}
function starPiece(x,y,w,row,i,active){
  const c=['#ffcb0a','#2de6cd','#ff7c96','#bda2ff'][row];
  const glittering=state.theme===2;
  const starlet=memo('starlet'+row+glittering,()=>cut(36,36,star(18,18,18),c,.44,1.25,p=>{
    const glint=p.createLinearGradient(6,9,22,29);
    glint.addColorStop(0,'#fffff0aa');glint.addColorStop(.49,'#fff8d42b');
    glint.addColorStop(.5,'#8c281912');glint.addColorStop(1,'#8c281945');
    p.fillStyle=glint;p.fillRect(0,0,36,36);
    if(glittering){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,36,36)}
    dot(p,13,14,2.4,'#fff9df',1.7)
  }));
  if(active){
    dot(ctx,x,y,w*.6,white);
    dot(ctx,x,y,w*.52,'#ffbd19')
  }
  place(starlet,x,y,bob(i+row)*7,(active?1.13:1)*w/36,active?6:3)
}
let liftedSky=null;
function skyPanel(id){
  const b=boxes[id],side=skiesIds.indexOf(id)?1:-1,pick=state.pick===id;
  const winning=state.won&&pick,age=sec-wonAt;
  const fly=winning&&!reduce.matches,hand=held(id),drag=hand&&gesture.moved;
  const friend=boxes.friend;
  const rows=beatRows(starsPieces(id),pick),{space,first}=skyGrid(b);
  // Keep the paper attached to the last touch as it springs back into place.
  if(drag)liftedSky={id,at:sec,x:min(W-50,max(50,gesture.x+(wide?59:0))),
    y:min(H-b.h*.21,max(b.h*.21,gesture.y+(wide?0:86)))};
  const liftAmount=drag?1:!reduce.matches&&liftedSky?.id===id&&liftedSky.at>=startedAt
    ?1-ease((sec-liftedSky.at)*3.6):0;
  const z=hand&&!drag?.97:1-.6*liftAmount;
  const x=b.x+(liftAmount?(liftedSky.x-b.x)*liftAmount:0);
  const y=b.y+(liftAmount?(liftedSky.y-b.y)*liftAmount:hand?-6:2*bob(side));
  const angle=liftAmount?side*6*liftAmount:pick&&!winning&&state.tip?hop()*1.8:0;
  if(drag){
    const path='M'+x+' '+y+'Q'+friend.x+' '+(y+22)+' '+friend.x+' '+friend.y;
    stroke(ctx,path,'#33299588',5,[1,10]);stroke(ctx,path,white,3,[1,10])
  }
  withPose(x,y,angle,z,()=>{
    ctx.translate(-b.x,-b.y);
    const edge=winning||pick&&state.highlight?gold:side<0?'#21deeb':'#ff839d';
    const paper=side<0?'#153e86':'#602788';
    place(tile(172,350,edge,34,side),b.x,b.y+3,0,(b.w-9)/172,6,.3,(b.h-12)/350);
    place(tile(172,350,paper,32,turn(side+1),true),b.x,b.y,0,(b.w-14)/172,3,.22,(b.h-21)/350);
    rows.forEach((row,j)=>{
      const y0=first+j*space;
      const reading=pick&&state.highlight===(j+1)*10;
      place(tile(145,86,reading?'#9552ae':'#171e57',21,j),b.x,y0,0,(b.w-30)/145,2,.16,min(space-12,99)/86);
      // A sewn trail joins both halves of a ten. Empty positions are blank.
      const path=new Path2D();
      for(const a of row)path.lineTo(a.x,a.y);
      stroke(ctx,path,'#ffefbf80',1.6,[2,4]);
      row.forEach(({x:sx,y:sy,width,index},i)=>{
        const active=reading||pick&&state.highlight===index;
        let xx=sx,yy=sy,w=width;
        if(fly){
          const k=clamp((age-.016*(index-1))/.82),u=k*k*(3-2*k);
          xx+=(friend.x-x+b.x-sx)*u+side*29*sin(k*PI);
          yy+=(friend.y-y+b.y-sy)*u-40*sin(k*PI);
          w*=1-u*u
        }
        starPiece(xx,yy,w,j,i,active)
      })
    })
  })
}
function skyBackdrop(){
  const g=ctx.createLinearGradient(0,0,0,H);
  const phase=state.round%3;
  g.addColorStop(0,['#3834a0','#612782','#163586'][phase]);
  g.addColorStop(.48,['#548ce5','#d062ac','#159dbf'][phase]);
  g.addColorStop(.75,'#9cc4ed');g.addColorStop(1,'#ffd9b5');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const moon=boxes.friend;
  const halo=min(moon.h,210);
  for(let j=0;j<3;j++)dot(ctx,moon.x,moon.y,halo*(.49+j*.12)+4*bob(j),'#fff4b927');
  for(let j=0;j<4;j++){
    const x=(j%2?W-26:15)+34*sin(.73*t+j);
    place(cloud[turn(j)],x,H*(j<2?.2:.48)+8*bob(j),3*bob(j),1.25,3)
  }
  for(let j=0;j<3;j++)ocean(['#bb91ec','#9467e1','#6345c2'][j],H*(.61+j*.15),t,j);
  grainLayer()
}
function moonAndGoal(){
  const a=boxes.target,b=boxes.friend,age=sec-wonAt;
  const z=min(1,a.h/170);
  withPose(a.x,a.y,-5+bob(1)*2,z*press('target'),()=>{
    place(tile(129,136,'#f84149',32,turn(2),true),0,0,0,1,7);
    label('찾을 수',0,-38,20,white);
    label(state.target,0,13,68,white,107)
  });
  const near=gesture&&skiesIds.includes(gesture.id)&&abs(gesture.x-b.x)<b.w/2&&abs(gesture.y-b.y)<b.h/2;
  const joy=state.won&&!reduce.matches?sin(clamp((age-.4)/1.35)*PI):0;
  if(near||state.won){
    const pulse=reduce.matches?0:sin(6*t)*.05;
    dot(ctx,b.x,b.y,74*z*(1+pulse),'#fff1a5be')
  }
  if(joy>0){
    const phase=clamp((age-.65)/.98);
    ctx.save();ctx.globalAlpha=sin(phase*PI);
    for(let i=0;i<18;i++){
      const r=(80+phase*(i%2?55:30))*z;
      withPose(b.x,b.y,i*20+12*phase,1,()=>{
        stroke(ctx,'M0 '+r+'v14',i%2?white:gold,4)
      })
    }
    ctx.restore()
  }
  pic('moon',b.x,b.y+5*bob()-10*joy,min(191,b.h*.96)*(near?1.08:press('friend'))*(1+.14*joy),5*bob(2)-joy*15);
  // Only unfold the caption once stars have passed through its space.
  if((gesture?.moved&&skiesIds.includes(gesture.id))||
      (!reduce.matches&&liftedSky?.at>=startedAt&&sec-liftedSky.at<.16))return;
  const cue=skyCuePhase();
  const reveal=state.won&&!reduce.matches?ease((age-1.28)*4):
    !wide&&cue>0?clamp(1-cue*8)+clamp((cue-.7)*6):1;
  if(!reveal)return;
  const y=b.y+b.h*.5+(wide?24:27);
  withPose(L,y,0,reveal,()=>{
    place(tile(276,43,state.won?gold:white,19,turn(3)),0,0,0,1,4);
    label(state.won?'달님이 반짝반짝!':state.tip||'별을 세고 달님에게 쏙!',0,0,20,navy,253)
  })
}
function skyCuePhase(){
  if(reduce.matches||state.won||gesture||state.tip||state.highlight)return 0;
  const phase=(sec-max(startedAt,state.impact))%6;
  return phase<1.5||phase>3.15?0:(phase-1.5)/1.65
}
function skyCue(){
  const a=skyCuePhase();
  if(!a)return;
  const u=a*a*(3-2*a);
  const sky=boxes.leftSky,b=boxes.friend;
  // Demonstrate the motion from outside the counting area, never from a star.
  const fromX=wide?sky.x-sky.w*.5:R,fromY=wide?sky.y:sky.y-sky.h*.43;
  const x=fromX+(b.x+33-fromX)*u;
  const y=fromY+(b.y+15-fromY)*u;
  ctx.save();ctx.globalAlpha=sin(PI*a);
  withPose(x,y,-22,.95,()=>{
    const hand='M-6 7V-15Q-1 -23 3 -15V-3Q6 -7 11 -2Q23 -1 20 11L16 24H-4L-16 9Q-16 2 -10 4Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  });
  ctx.restore()
}
function starsScene(){
  skyBackdrop();moonAndGoal();
  const raised=state.won?state.pick:gesture?.id;
  if(raised==='leftSky'){skyPanel('rightSky');skyPanel('leftSky')}
  else{skyPanel('leftSky');skyPanel('rightSky')}
  skyCue()
}
