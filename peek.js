'use strict';

// The fruit on the tree belongs to every possible answer. Pick ONE basket.
// Keep all three wrappers and the choices across reloads and game switches.
const peekIds=['peek0','peek1','peek2'];
let peekTears=[];
function peekInit(){
  peekTears=[];
  const level=state.level,p=level.peek,base=10*floor((state.target-1)/10),n=state.target-base;
  const sizes=Array.from({length:10},(_,i)=>i+1);
  // Old preview saves could contain a zero. Preserve all real fruit, the
  // basket positions and the opened wrappers, replacing just that empty slot.
  if(p&&(p.base===base||base===10&&p.base===20)&&Array.isArray(p.choices)&&p.choices.length===3&&
    new Set(p.choices).size===3&&p.choices.includes(state.target-p.base)&&
    p.choices.every(v=>Number.isInteger(v)&&v>=0&&v<=10)&&
    Array.isArray(p.open)&&p.open.length===3&&p.open.every(v=>typeof v==='boolean')){
    const empty=p.choices.indexOf(0);
    if(empty!==-1)p.choices[empty]=p.choices.includes(n)?sizes.find(v=>!p.choices.includes(v)):n;
    p.base=base;
    return
  }
  const available=sizes.filter(v=>v!==n);
  const near=available.filter(v=>abs(v-n)<=2);
  const a=near[floor(Math.random()*near.length)];
  available.splice(available.indexOf(a),1);
  const choices=[a,available[floor(Math.random()*available.length)]];
  choices.splice(floor(Math.random()*3),0,n);
  level.peek={base,choices,open:[false,false,false]}
}
function peekLayout(){
  const h=wide?H-104:min(225,H*.222);
  hot('target','찾을 수 '+state.target+' 다시 듣기',L-99,90+h/2,158,h);
  hot('friend','새와 함께 다시 듣기',L+78,90+h/2,194,h);
  const pad=wide?min(157,H*.342):min(184,H*.225);
  const top=wide?6:92+h,bottom=H-pad-67;
  hot('peekTree','나무의 사과 열 개씩 세기',R,(top+bottom)/2,374,bottom-top);
  peekIds.forEach((id,i)=>hot(id,peekLabel(i),R+(i-1)*124,H-pad/2-10,121,pad))
}
function peekLabel(i){
  const p=state.level.peek;
  return ['왼쪽','가운데','오른쪽'][i]+(p.open[i]?' 바구니 사과 '+p.choices[i]+'개 고르기':' 종이를 쓱 벗기기')
}
function peekStart(g){
  const i=peekIds.indexOf(g.id);
  g.sealed=i>=0&&!state.level.peek.open[i];
  sound.fx('paper');
  if(g.sealed)peekMove(g)
}
function peekMove(g){
  if(!g.sealed)return;
  const d=Math.hypot(g.x-g.x0,g.y-g.y0);
  g.split=.055+.77*clamp(d/80);
  if(d>=19&&!g.torn){g.torn=true;sound.fx('tear')}
}
function peekAction(id,g){
  const p=state.level.peek,i=peekIds.indexOf(id),b=boxes[id];
  state.impact=now();
  if(i>=0&&!p.open[i]){
    if(!g.torn)sound.fx('tear');
    peekTears[i]={at:now(),split:g.split||0};
    p.open[i]=true;
    if(!state.mute&&p.open.filter(Boolean).length===1&&(!sound.current||sound.current==='peek'))sound.queue('basket');
    el('#'+id).setAttribute('aria-label',peekLabel(i));
    sound.fx('sticker',i*3);save();info();return
  }
  // Prevent the end of a stray swipe from choosing an already open basket.
  if(g.moved&&(abs(g.x-b.x)>b.w/2+12||abs(g.y-b.y)>b.h/2+12))return;
  const n=p.base+(i<0?0:p.choices[i]);
  state.pick=id;state.highlight=0;
  sound.fx(i<0?'flower':'star',i<0?2:3+3*i);
  if(i>=0&&n===state.target){check(n);return}
  const steps=countSteps(n);
  tip('같이 세어 보자!',2);
  const keep=()=>!state.won&&state.screen==='play'&&state.pick===id&&state.level.peek===p;
  sound.count(['count',...steps.map(j=>'n'+j)],j=>{
    if(!keep())return;
    state.highlight=steps[j-1]||0;
    if(j)tip((j<=p.base/10?'나무에 ':'모두 ')+state.highlight+'개',3)
  },()=>{
    if(!keep())return;
    state.highlight=0;
    tip(i<0?'나무에 '+p.base+'개!':'모두 '+n+'개! 다시 골라 봐!',2)
  })
}

function peekApple(x,y,w,hue,active,angle=0){
  const glue=state.theme===2;
  const fruit=memo('apple'+hue+glue,()=>cut(40,43,[
    [20,10],[13,7],[7,8],[3,11],[0,18],[1,28],[5,36],[10,41],[15,42],
    [20,40],[25,42],[31,41],[36,36],[39,29],[40,19],[37,12],[32,8],[27,7],[22,9],
    [26,4],[23,1],[20,6],[15,2],[6,1],[9,6],[16,8]
  ],hue?'#ffad04':'#fa293b',.36,1.45,p=>{
    stroke(p,'M20 12Q20 7 25 1',brown,3.6);
    p.fillStyle='#3b970c';p.fill(new Path2D('M20 9Q6 10 5 0Q19 -1 20 9Z'));
    stroke(p,'M9 3L18 8','#b8ed37',1.5);
    stroke(p,'M5 28Q20 48 36 26',hue?'#ea650045':'#af07395b',8);
    stroke(p,'M7 20Q7 15 12 14','#fff6e9',3.8);
    dot(p,7,25,1.5,white);
    if(glue){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,40,43)}
  }));
  if(active){dot(ctx,x,y,w*.69,'#5039be');dot(ctx,x,y,w*.57,white)}
  place(fruit,x,y,angle,w/40*(active?1.07:1),active?6:3,.34)
}
// Each canopy is one ten. The trunk separates the two clusters of five.
function peekBranches(){
  const b=boxes.peekTree,count=state.level.peek.base/10;
  // Make room for one new branch as the winning basket springs open.
  const extra=state.won?(reduce.matches?1:ease((sec-wonAt)/.6)):0;
  const step=min(104,(b.h-14)/(count+extra));
  return {count,step,top:b.y-(count+extra)*step/2}
}
function peekPieces(id){
  const b=boxes[id],p=state.level.peek;
  if(id==='peekTree'){
    const {count,step,top}=peekBranches(),w=min(28,step*.65);
    return Array.from({length:count},(_,j)=>Array.from({length:10},(_,i)=>({
      x:b.x+(i-4.5)*32+(i<5?-9:9),
      y:top+(j+.5)*step+3*cos((i%5-2)*1.3)+1.3*bob(i+j),
      width:w,height:w*1.075,index:j*10+i+1
    })))
  }
  const n=p.choices[peekIds.indexOf(id)];
  return [Array.from({length:n},(_,i)=>({
    x:b.x+18.6*(i%5-(min(5,n)-1)/2),
    y:b.y+2+(n>5?(i<5?-11:11):0)+.65*bob(i),
    width:16.7,height:18,index:p.base+i+1
  }))]
}
function peekCrown(j){
  const glow=state.theme===2;
  return memo('crown'+j+glow,()=>cut(366,64,[
    [0,31],[6,16],[28,11],[41,1],[63,4],[80,0],[113,6],[136,1],[157,6],[175,3],
    [186,7],[198,0],[225,4],[239,1],[263,6],[292,0],[312,6],[328,5],[341,12],
    [357,15],[362,23],[366,38],[356,55],[333,56],[315,64],[285,59],[261,63],
    [245,60],[213,64],[194,58],[170,63],[144,60],[123,64],[102,59],[80,63],[48,58],
    [34,61],[22,53],[8,51]
  ],['#35c443','#69cd20','#25bb63','#12b797'][j],.96,2,p=>{
    for(let side of [0,1]){
      p.save();p.translate(side?366:0,0);if(side)p.scale(-1,1);
      p.fillStyle='#007e4475';p.fill(new Path2D('M0 16Q84 0 174 21L184 67H0Z'));
      stroke(p,'M185 58Q164 15 7 14','#00673c',6);
      for(let i=0;i<5;i++){
        const x=30+i*32;
        p.save();p.translate(x,13+.0007*x*x);p.rotate(-.6+i*.31);
        dot(p,-7,-4,9,'#baff4a',3.8);dot(p,8,-3,7,'#0c9643',4);p.restore()
      }
      p.restore()
    }
    stroke(p,'M182 68Q187 47 177 24M183 47L199 27','#90532e',9);
    stroke(p,'M182 60L182 42','#df9153',2);
    if(glow){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,366,64)}
  }))
}
function peekOrchard(){
  const id='peekTree',b=boxes[id],rows=beatRows(peekPieces(id));
  const {step,top}=peekBranches();
  const trunk=memo('orchard',()=>cut(90,224,[[31,0],[59,0],[60,95],[66,174],[76,203],[90,222],[2,224],[18,197],[27,141]],
    '#a65a28',.79,2,p=>{stroke(p,'M37 0Q47 159 24 225M50 119Q48 172 56 204','#7130226b',4)}));
  const bottom=b.y+b.h/2+39,treeH=bottom-top-step/2;
  place(trunk,b.x,bottom-treeH/2,0,1,5,.22,treeH/224);
  const leaf=memo('appleLeaf',()=>cut(54,24,[[0,17],[6,9],[19,2],[38,2],[54,8],[42,18],[23,24],[12,23]],
    '#81d224',.68,1.2,p=>stroke(p,'M0 17Q18 11 39 10','#248b3d',2.2)));
  const free=top-b.y+b.h/2;
  if(free>15){
    const spread=min(1,free/45);
    for(let i=-1;i<=1;i++)place(leaf,b.x+24*i*spread,top+3-spread*(i===0?15:4),
      [-135,-72,4][i+1]+5*bob(i),spread,4);
    for(let i of [-1,1])place(leaf,b.x+43*i*spread,bottom-43,i===1?-13:210,spread,3)
  }
  rows.forEach((row,j)=>{
    const y=top+(j+.5)*step;
    const active=state.highlight===(j+1)*10;
    if(active)place(tile(365,58,gold,28,j),b.x,y,0,1.02,4,.25,step/58);
    const size=active?.84:.93;
    place(peekCrown(j),b.x,y+1.5*bob(j),.38*bob(j),1,5,.3,step*size/64);
    row.forEach(({x,y,width},i)=>{
      const pop=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt-.036*(i+j*4))/.43)):0;
      peekApple(x,y-4*pop,width*(1+.05*pop)*(held(id)?.94:1),j%2,active,6*bob(i+j)+12*pop)
    })
  })
}

const peekColors=['#c545a9','#1275e6','#ff7525'];
function peekPaper(i,side){
  const glue=state.theme===2;
  return memo('wrapper'+i+side+glue,()=>{
    const edge=[[54,0],[51,12],[56,24],[52,37],[55,46],[52,60],[56,70],[51,84],[56,94],[52,112],[55,122],[54,136]];
    const outline=[...edge,[side>0?91:17,136],[side>0?105:3,130],[side>0?108:0,116],
      [side>0?108:0,19],[side>0?103:5,6],[side>0?93:15,0]];
    return cut(108,136,outline,peekColors[i],.69,1.9,p=>{
      for(let j=-4;j<5;j++)
        stroke(p,'M'+(j*30)+' 0l88 148','#fffbe621',13);
      roundSeam(p,108,136,15,6,white,1.5,[4,4]);
      p.fillStyle='#fff9d3';p.fillRect(0,20,108,12);
      p.fillStyle='#feba26';p.fillRect(0,23,108,6);
      const x=54+21*side;
      dot(p,x,59,4.2,ink,6.9);dot(p,x+1,56,1.6,white);
      dot(p,x+8*side,71,8,'#ff9a93',4.1);
      stroke(p,'M44 71Q54 84 64 71',ink,3.5);
      p.save();p.translate(54,106);p.scale(side,1);
      stroke(p,'M10 0H32L24 -8M32 0L24 8',white,5);p.restore();
      if(glue){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,108,136)}
    })
  })
}
function peekBow(){
  const glue=state.theme===2;
  return memo('appleBow'+glue,()=>cut(65,32,[[32,12],[10,0],[1,4],[1,26],[10,32],[32,22],[55,32],[64,28],[64,3],[56,0]],gold,.64,1.3,p=>{
    stroke(p,'M12 16L31 19L53 15','#e87817',3.2);
    dot(p,32,17,9,'#f3900d');dot(p,32,15,8,'#fff37b');
    if(glue)pearl(p,65,32,true)
  }))
}
function peekIcon(x,y,width){
  withPose(x,y,-6+2*bob(),width/113,()=>{
    for(const side of [-1,1])place(peekPaper(1,side),-16+side*2,1,side*11,.45,3);
    place(peekBow(),-16,-21,7,.53,4);
    peekApple(19,7+2*bob(2),55,0,false,15)
  })
}
function peekWicker(){
  const glue=state.theme===2;
  return memo('appleBasket'+glue,()=>cut(110,96,[[0,10],[6,3],[101,0],[110,8],[104,76],[98,92],[88,96],[17,94],[8,84]],
    '#db7821',.78,2,p=>{
      for(let i=0;i<14;i++)for(let j=0;j<7;j++)
        if((j+i)%2){p.fillStyle='#ffc347';p.fillRect(j*16,i*8,16,7)}
      roundSeam(p,110,96,10,6,white,1.1,[3,4]);
      if(glue){p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,110,96)}
    }))
}
// Move the winning basket first. From lift-off onwards the very same
// apples travel in two flights of five. The upper five take off first
// so the rows can fan apart without crossing on the way to the tree.
function peekLaunch(){
  const b=boxes[state.pick],i=peekIds.indexOf(state.pick);
  const age=reduce.matches?2:max(0,sec-wonAt),u=ease(age/.3);
  const {count,top,step}=peekBranches();
  return {age,x:b.x+(R-b.x)*u,y:b.y+1.5*bob(i)-4*u,
    zoom:1+.06*u,step,branchY:top+step*(count+.5)}
}
function peekFlight({age,x,y,zoom,step,branchY}){
  const b=boxes[state.pick],pieces=peekPieces(state.pick)[0];
  const fan=ease((age-.3)/.6);
  return pieces.map((a,i)=>{
    const u=ease((age-.3-(i>=5?.12:0))/.72);
    const dx=pieces.length>5?(i-4.5)*32+(i<5?-9:9):(i-(pieces.length-1)/2)*32;
    const dy=3*cos((i%5-2)*1.3)+1.3*bob(i);
    const sx=x+(a.x-b.x)*zoom,sy=y+(a.y-b.y)*zoom;
    const pop=sin(PI*clamp((age-.99-.033*i)/.29));
    return {x:sx+(R+dx-sx)*fan,y:sy+(branchY+dy-sy)*u-4*pop,
      width:a.width*zoom*(1-u)+min(28,step*.65)*u,
      angle:5*bob(a.index)+sin(u*PI)*(i%2?30:-30),u,pop}
  })
}
function peekMerge(launch){
  const {age,step,branchY}=launch;
  const grow=ease((age-.47)/.44);
  if(grow>0)place(peekCrown(3),R,branchY,0,grow,5,.29,step*.93*grow/64);
  peekBasket(state.pick,launch);
  for(const a of peekFlight(launch)){
    const trail=sin(PI*a.u);
    if(trail>.01)place(spark,a.x,a.y+a.width,15*trail,.8*trail,0);
    if(a.pop>0)place(spark,a.x,a.y+a.width*.78,16,.65*a.pop,0);
    peekApple(a.x,a.y,a.width,0,false,a.angle)
  }
}
function peekBasket(id,launch=null){
  const p=state.level.peek,i=peekIds.indexOf(id),b=boxes[id],open=p.open[i],pick=state.pick===id;
  const tear=launch?null:peekTears[i];
  const k=open&&tear&&!reduce.matches?clamp((sec-tear.at)/.47):1;
  const split=open?(tear?tear.split+(1-tear.split)*ease(k):1):held(id)?gesture.split:0;
  const {x,y,zoom}=launch||{x:b.x,y:b.y+1.5*bob(i),zoom:1};
  withPose(x,y,0,zoom,()=>{
    ctx.translate(-b.x,-b.y);
    if(open||split>0){
      const on=pick&&(state.tip||state.highlight||launch);
      const z=held(id)&&open?.95:1;
      withPose(b.x,b.y,0,z,()=>{
        if(on)place(tile(115,109,gold,22,i),0,5,0,1,5);
        stroke(ctx,'M-40 -23C-39 -70 39 -70 40 -23','#8a4c21',10);
        stroke(ctx,'M-40 -24C-39 -71 39 -71 40 -24','#ffca39',5);
        place(peekWicker(),0,9,0,1,4);
        place(tile(99,57,pick&&state.highlight>p.base?'#d4c7ff':white,13,i),0,1,0,1,2);
        // After the fruit springs out, the empty basket grins back.
        if(launch&&launch.age>.54){
          withPose(0,1,3*bob(2),ease((launch.age-.54)/.2),()=>{
            stroke(ctx,'M-30 -3Q-24 -16 -18 -3M18 -3Q24 -16 30 -3M-10 3Q0 20 10 3',ink,4);
            for(const side of [-1,1])dot(ctx,side*31,9,8,'#ff9288',4)
          })
        }
        if(!launch)for(const a of beatRows(peekPieces(id),pick,p.base)[0]){
          const active=pick&&(state.highlight===a.index||state.highlight===p.base+10);
          if(active&&state.highlight<p.base+10){
            const x=a.x-b.x,y=a.y-b.y+(a.index>p.base+5?17:-17);
            withPose(x,y,a.index>p.base+5?180:0,1,()=>{
              stroke(ctx,'M-4 -3L0 2L4 -3',white,6);
              stroke(ctx,'M-4 -3L0 2L4 -3','#3327a4',3)
            })
          }
          peekApple(a.x-b.x,a.y-b.y,a.width,0,active,5*bob(a.index))
        }
        label(launch?'까꿍!':'톡!',0,41,17,ink,80,3);
      })
    }
    if(split>=1&&k>=1)return;
    const h=min(148,b.h-14);
    withPose(b.x,b.y,0,1,()=>{
      // Pin each outside edge. The two sheets concertina under the finger,
      // showing the peach-coloured underside along the new torn seam.
      for(const side of [-1,1]){
        const fold=sin(split*PI);
        const x=side*(split*54-.6),a=side*fold*6;
        if(split<1)place(peekPaper(i,side),x,0,a,1-split,4+8*split,.29,h/136);
        if(fold>.01){
          const curl=memo('peekCurl',()=>cut(12,136,[
            [0,0],[9,5],[12,37],[8,69],[10,120],[0,136],[3,112],[0,94],[4,80],
            [1,62],[3,49],[0,23],[3,14]
          ],'#ffdfb2',.53,1,p=>stroke(p,'M6 9L8 68L6 123',white,2.4)));
          place(curl,x+side*5*fold,0,a,side*fold,4,.34,h/136)
        }
      }
      if(split<1)place(peekBow(),0,-h*.31-24*split,-7+5*bob(i)+split*55,1-split,6);
      if(open&&k<1)for(let j=0;j<10;j++){
        const r=28+30*k,angle=j*TAU/10;
        place(scraps[(j+i)%6],r*cos(angle),r*sin(angle)-49*sin(k*PI),j*98+285*k,(1-k)*.9,2)
      }
    })
  })
}
function peekCue(){
  if(reduce.matches||state.won||gesture||state.tip||state.highlight)return;
  const idle=sec-max(startedAt,state.impact);
  const sealed=peekIds.filter((_,i)=>!state.level.peek.open[i]);
  if(!sealed.length){
    // The same tap cue visits every basket. Never inspect the answer.
    const age=(idle-2.5)%6;
    if(idle<2.5||age>=2.7)return;
    return {id:peekIds[floor(age/.9)],u:age%.9/.9,tap:true}
  }
  const age=idle-1.6;
  if(age<0||age%5>1.4)return;
  return {id:sealed[floor(age/5)%sealed.length],u:age%5/1.4,tap:false}
}
function peekHint(){
  const cue=peekCue();
  if(!cue)return;
  const {id,u,tap}=cue,b=boxes[id],dir=b.x>R?-1:1;
  const x=tap?b.x+30:b.x+dir*(u-.5)*76;
  const y=tap?min(H-29,b.y+55-13*sin(PI*u)):b.y+b.h*.24;
  ctx.save();ctx.globalAlpha=sin(PI*u);
  if(tap)stroke(ctx,pathOf(oval(x-6,b.y+30,6+u*12)),white,3);
  withPose(x,y,-14,.92,()=>{
    const hand='M-6 7V-15Q-1 -23 3 -15V-3Q6 -7 11 -2Q23 -1 20 11L16 24H-4L-16 9Q-16 2 -10 4Z';
    ctx.fillStyle=white;ctx.fill(new Path2D(hand));stroke(ctx,hand,navy,2.5)
  });
  ctx.restore()
}
function peekScene(){
  const a=boxes.target,b=boxes.friend,tree=boxes.peekTree,p=state.level.peek;
  scenery(1,wide?H*.59:tree.y+tree.h*.24);
  // Confetti stays behind all fruit, including those in flight.
  if(state.won)confetti(wonAt,1.44);
  const z=min(1,a.h/160);
  withPose(a.x,a.y,-5+2*bob(),z*press('target'),()=>{
    place(tile(128,132,'#fb4145',31,turn(0),true),0,0,0,1,6);
    label('찾을 수',0,-38,20,white);
    label(state.target,0,13,68,white,105)
  });
  const jump=state.won&&!reduce.matches?sin(PI*clamp((sec-wonAt)/1.32)):0;
  const w=min(162,b.h*.76);
  pic('bird',b.x,b.y-17+5*bob()-10*jump,w*(1+.08*jump)*press('friend'),6*bob(1)-24*jump);
  const message=state.won?'찾았다!':p.open.some(Boolean)?'바구니 톡!':'종이를 쓱!';
  withPose(b.x,b.y+min(b.h*.34,76),2*bob(2),1,()=>{
    place(tile(137,36,state.won?gold:white,16,turn(1)),0,0,0,1,4);
    label(message,0,0,20,navy,117)
  });
  peekOrchard();
  const launch=state.won?peekLaunch():null;
  if(launch)peekMerge(launch);
  else for(const id of peekIds)peekBasket(id);
  const y=tree.y+tree.h/2+27;
  const sum=state.won?p.base+' + '+p.choices[peekIds.indexOf(state.pick)]+' = '+state.target:'';
  // Leave the space above the basket clear until the last apple lands.
  const banner=launch?ease((launch.age-.97)/.25):1;
  if(banner>0)withPose(R,y,0,banner,()=>{
    place(tile(263,42,state.won?gold:white,20,turn(1),true),0,0,0,1,4);
    label(state.won?sum:state.tip||'사과 '+p.base+'개 + 한 바구니',0,0,state.won?25:20,ink,238)
  });
  peekHint();
  if(!state.won)spray()
}
