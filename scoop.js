'use strict';
// The bottom two tubs lift a batch on release. Tilt the spoon for a
// different flavour. Tracing a trail across the waffles never changes n.
function scoopLayout(){
  const h=wide?H-180:min(207,115+.41*(H-622));
  const top=wide?11:180+h,strip=min(128,94+.17*(H-top-327));
  hot('target','모을 아이스크림 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','아기 곰을 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','아이스크림 하나 빼기',L+106,135+h,90,90);
  hot('scoopTray','와플을 쓸어 아이스크림을 간질여 봐!',R,(H+top-strip-42)/2,380,H-top-strip-42);
  for(const big of [true,false])
    hot(big?'scoopTen':'scoopOne','위로 튕겨 아이스크림 '+(big?'열 개':'한 개')+' 담기',
      R+(big?-94:94),H-42-strip/2,184,strip)
}
const scoopStarts=[],scoopSmiles=[],scoopRings=new Map();
function scoopTrim(n){
  for(const a of [scoopStarts,scoopSmiles])a.length=min(n,a.length);
  state.level.flavours?.splice(n);
  for(const [k,id] of scoopRings)if(k>n){clearTimeout(id);scoopRings.delete(k)}
}
function scoopReset(){
  scoopStarts.length=scoopSmiles.length=0;
  for(const id of scoopRings.values())clearTimeout(id);
  scoopRings.clear()
}
function scoopTickle(g){
  const b=boxes.scoopTray,at=now();
  const r=min(1,floor(2*clamp((g.y-b.y)/b.h+.5))),c=min(9,floor(10*clamp((g.x-R)/374+.5)));
  if(g.row===r&&g.col===c)return;
  const from=g.row===r?g.col:c;
  for(let col=min(from,c);col<=max(from,c);col++){
    const j=r*20+10*floor(col/5)+col%5;
    for(const i of [j,j+5])if(i<state.value)
      scoopSmiles[i]=at+.022*abs(col-from)+(i===j?0:.062)
  }
  if(at-(g.last??-1)>.068){sound.fx('chime',c+1);g.last=at}
  g.row=r;g.col=c
}
function scoopStart(g){
  if(sound.counting)sound.stop();
  state.tip='';state.highlight=0;info();
  if(g.id==='scoopTray')return scoopTickle(g);
  g.pull=0;g.tilt=0;g.swept=false;g.cancelled=false;sound.fx('paper')
}
function scoopMove(g){
  if(g.id==='scoopTray')return scoopTickle(g);
  const dx=g.x-g.x0,up=g.y0-g.y;
  if(max(abs(dx),abs(up))>20)g.swept=true;
  g.cancelled=g.swept&&(up<13||up<abs(dx)*.76);
  g.pull=clamp(up/43);
  g.tilt=!g.cancelled&&up>=22&&abs(dx)>=21?Math.sign(dx):0;
  if(g.tilt!==g.flavour&&g.pull>.55&&!g.cancelled){
    sound.fx('chime',4+2*g.tilt);g.flavour=g.tilt
  }
}
function scoopAction(g){
  if(g.id==='scoopTray'||g.cancelled)return;
  const old=state.value,n=old+(g.id==='scoopTen'?10:1);
  if(n>40){
    if(old>=state.target)tooLarge();
    else{tip('한 개씩 떠 봐!');sound.queue('more')}
    return
  }
  const choices=state.level.flavours??=[];
  for(let i=old;i<n;i++){
    choices[i]=g.tilt<0?1:g.tilt>0?3:g.id==='scoopOne'?0:(state.round+i)%5
  }
  change(n);
  for(let i=old;i<n;i++){
    const delay=.031*(i-old),k=i+1;
    if(!reduce.matches)scoopStarts[i]=state.change+delay;
    if(k%5||state.mute)continue;
    const ring=()=>{
      scoopRings.delete(k);
      if(!state.won&&!document.hidden&&state.value>=k)sound.fx(k%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else scoopRings.set(k,setTimeout(ring,(delay+.31)*1000))
  }
}

const scoopCream=['#ff5897','#00d9b8','#ffc719','#ad79f7','#ff822d'];
function scoopBall(flavour,smile){
  const glue=state.theme===2;
  return memo('ice'+flavour+glue+smile,()=>cut(60,60,oval(30,30,29),scoopCream[flavour],.74,2,p=>{
    stroke(p,'M4 34C16 63 50 60 57 30','#76155546',11);
    stroke(p,'M11 20Q16 9 30 8','#fffade91',7);
    for(const [x,y,c] of [[22,15,white],[34,10,coral],[42,17,cream]]){
      stroke(p,'M'+x+' '+y+'l4 '+(x===34?4:-4),c,3.8)
    }
    if(glue)pearl(p,60,60,true);
    for(const d of [-1,1]){
      const x=30+d*11;
      dot(p,30+d*18,37,smile?7:5,smile?'#ff3269':'#ffada7',4);
      if(smile)stroke(p,'M'+(x-5)+' 32q5 -11 10 0',ink,4);
      else dot(p,x,30,3.6,ink,4.8)
    }
    stroke(p,smile?'M23 37q7 15 14 0Z':'M26 38q4 6 8 0',ink,3)
  }))
}
function scoopWaffle(){
  const glue=state.theme===2;
  return memo('waffle'+glue,()=>cut(169,47,[[1,2],[168,2],[151,34],[133,45],[36,45],[18,34]],'#ffa427',.75,2,p=>{
    for(const side of [-1,1])for(let i=-55;i<230;i+=19){
      const line='M'+i+' -1l'+side*48+' 48';
      stroke(p,line,'#c36518',5);stroke(p,line,'#ffdb71',3)
    }
    stroke(p,'M0 10H169','#8f390e6a',7);stroke(p,'M0 5H169','#ffed94',8);
    if(glue)pearl(p,169,47,false)
  }))
}
function scoopCherry(x,y,z){
  withPose(x,y,7*bob(1),z,()=>{
    const path='M0 0Q-2 -13 8 -20';
    stroke(ctx,path,cream,5);stroke(ctx,path,'#057758',3);
    place(memo('ice-leaf',()=>cut(19,10,oval(9,5,9,5),'#75de24',.4,1)),10,-13,-5,1,1);
    place(memo('ice-cherry',()=>disk(24,'#f51042',p=>{
      dot(p,8,7,3.5,white);stroke(p,'M5 18Q15 25 21 13','#bb113b',3)
    })),0,0,0,1,2)
  })
}
function scoopIcon(x,y,w){
  withPose(x,y,-9+5*bob(),w/106,()=>{
    place(scoopWaffle(),0,28,0,.60,4);
    place(scoopBall(1,false),-19,1,-14,.65,3);
    place(scoopBall(0,true),13,-7,10,.84,3);
    scoopCherry(6,-33,.8);
    place(spark,-34,-25,13,.83+.22*bob(2))
  })
}

// Five lower scoops, then five above. Animate in separate vertical lanes
// inside each waffle, so rapid flicks cannot hide a scoop behind another.
function scoopPlate(id){
  const b=boxes.scoopTray,pitch=b.h/2;
  const h=min(154,pitch),top=b.y-b.h/2+floor(id/2)*pitch+(pitch-h)/2;
  return {x:R+(id%2?93:-93),top,h,diam:min(28,h*.24)}
}
function scoopPieces(){
  const groups=[];
  for(let id=0;id*10<state.value;id++){
    const b=scoopPlate(id),row=[];
    for(let j=0;j<10&&id*10+j<state.value;j++){
      const i=id*10+j,c=j%5-2;
      const play=reduce.matches?0:sin(PI*clamp((sec-(scoopSmiles[i]??-2))/.54));
      const age=reduce.matches?2:max(0,sec-(scoopStarts[i]??-2)),u=clamp(age/.31);
      const hop=4*u*(1-u),wave=state.won&&!reduce.matches?
        sin(PI*clamp((sec-wonAt-.055*j)/.48)):0;
      const smile=max(play,wave);
      const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:id===state.highlight/10-1);
      const size=b.diam*(.47+.53*ease(u));
      const y=b.top+b.h*((j<5?.502:.186)+.007*c*c)+b.diam*(.42*(1-u)-.15*hop-.10*smile);
      row.push({index:i+1,plate:id,x:b.x+c*31,y,width:size,height:size,smile,lit,hop,
        flavour:state.level.flavours?.[i]??(i+state.round)%5})
    }
    groups.push(row)
  }
  return groups
}
function scoopDraw(p){
  if(p.lit){
    dot(ctx,p.x,p.y,p.width*.58,navy);dot(ctx,p.x,p.y,p.width*.54,'#fffb77')
  }
  const laugh=state.won||p.smile>.06;
  place(scoopBall(p.flavour,laugh),p.x,p.y,3*bob(p.index)+13*p.smile+14*p.hop,p.width/60,3+p.hop*5);
  if(p.smile>.08)place(spark,p.x+.36*p.width,p.y-.40*p.height,20,.61*p.smile,1)
}
// A folded cream backing joins each new five to its waffle. The scalloped
// edge follows the filled portion; there are no empty worksheet slots.
function scoopFold(b,n,upper){
  const glue=state.theme===2;
  const h=upper?65:36,w=31*n+3;
  const creamFold=memo('ice-fold'+glue+n+upper,()=>{
    const edge=[[4,h],[1,19],[4,13]];
    for(let j=0;j<n;j++)for(let k=0;k<=14;k++)
      edge.push([2+31*(j+k/14),14-12*sin(k*PI/14)]);
    edge.push([w-1,19],[w-4,h]);
    return cut(w,h,edge,upper?'#ffe9b7':white,.42,1.3,p=>{
      stroke(p,'M0 '+(h-3)+'H'+w,'#ffb877',5);
      if(glue)pearl(p,w,h,true)
    })
  });
  const y=b.top+b.h*(.665-h/200);
  place(creamFold,b.x+(n-5)*15.5,y,0,1,2,.18,b.h/100)
}
function scoopBaskets(){
  const groups=beatRows(scoopPieces());
  for(let id=0;id<4;id++){
    const b=scoopPlate(id),row=groups[id]||[],filled=row.length===10;
    const last=scoopStarts[10*id+9];
    const k=!filled?0:reduce.matches||last==null?1:ease((sec-last-.16)/.26);
    const base=b.top+.77*b.h,sy=b.h/145;
    if(row.length>5)scoopFold(b,row.length-5,true);
    if(row.length)scoopFold(b,min(5,row.length),false);
    place(scoopWaffle(),b.x,base,0,1,5,.27,sy);
    if(k){
      withPose(b.x,base,0,k*min(1,sy),()=>{
        const swirls=memo('ice-swirl',()=>cut(87,26,[[0,21],[8,11],[18,12],[29,3],[41,8],[53,2],[63,11],[75,9],[86,21],[64,25],[19,25]],white,.55,1.1,p=>{
          stroke(p,'M2 20Q42 29 84 19','#ffc4db',4);
          seam(p,'M12 17H74','#ffad48',2,[3,6])
        }));
        place(swirls,0,3,0,1,2);
        scoopCherry(0,2,.79)
      })
    }
    for(const p of row)scoopDraw(p)
  }
}

function scoopChef(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+bob(),min(1.08,a.h/137)*press('target'),()=>{
    place(tile(130,122,'#a22d70',23,turn(1),true),0,0,0,1,5);
    label('모을 수',0,-34,19,white);label(state.target,0,13,66,white,106)
  });
  const fur='#d57e39';
  const ear=memo('chef-ear',()=>disk(49,fur,p=>dot(p,25,24,16,'#ffbd96')));
  const face=memo('chef-bear',()=>cut(151,106,oval(75,53,74,52),fur,.8,2,p=>{
    stroke(p,'M3 58C13 118 138 115 147 56','#a64222',12);
    dot(p,76,68,32,cream,22);
    dot(p,76,60,12,brown,8);dot(p,72,58,3,white,2);
    stroke(p,'M76 63V69q7 12 16 2M76 69q-7 12 -16 2',brown,3.6)
  }));
  const hat=memo('chef-hat',()=>cut(90,53,[[13,49],[11,36],[2,30],[1,16],[9,8],[22,9],[32,1],[48,1],[60,9],[75,6],[88,17],[87,29],[76,35],[72,51]],white,.85,2,p=>{
    stroke(p,'M0 44H90','#ff2064',10);
    stroke(p,'M22 12L26 26M60 9L55 23','#ffdfbe',4)
  }));
  const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*7)):hop();
  withPose(b.x,b.y,0,min(1.04,b.h/204)*press('friend'),()=>{
    withPose(0,-5-6*joy,3*bob(2),1,()=>{
      for(const d of [-1,1])place(ear,54*d,-35-3*joy,10*d,1,4);
      place(face,0,0,0,1,5);
      const blink=state.won||held('scoopTray')||(!reduce.matches&&t%3.9<.15);
      for(const d of [-1,1]){
        dot(ctx,48*d,12,11,'#ff888a',7);
        const x=33*d+(held('scoopTen')?-4:held('scoopOne')?4:0);
        if(blink)stroke(ctx,'M'+(x-8)+' 0q8 -16 16 0',ink,5);
        else{dot(ctx,x,-3,6,ink,8);dot(ctx,x-2,-6,2.5,white)}
        if(done)place(heartChip,83*d,-9+4*bob(d),12*d,1.1)
      }
      place(hat,-4,-56-4*joy,-7+6*bob(1),1,4);
      place(heartChip,-2,-59,-5,.91)
    });
    place(tile(176,37,done?gold:white,16,turn(1)),0,72,0,1,3);
    label(state.won?'맛있게 냠냠!':done?'아기 곰을 톡!':'다 모으면 톡!',0,72,20,ink,158)
  });
  countLabel()
}
function scoopTub(big){
  const id=big?'scoopTen':'scoopOne',b=boxes[id],g=held(id)?gesture:null;
  const pull=g?.pull||0,tilt=g?.tilt||0,z=min(1.1,b.h/110);
  const c=tilt?scoopCream[tilt<0?1:3]:big?'#0ca7cd':'#ff2870';
  const glue=state.theme===2;
  const cup=memo('scoop-tub'+c+glue,()=>cut(161,68,[[1,5],[159,4],[148,59],[138,66],[21,66],[12,58]],c,.75,2,p=>{
    for(let i=-18;i<174;i+=22)stroke(p,'M'+i+' 0l24 70','#ffffff40',11);
    stroke(p,'M0 56Q80 74 161 56','#75204a60',10);
    seam(p,'M13 25L19 54Q80 64 142 54L148 25',cream,1.7);
    if(glue)pearl(p,161,68,false)
  }));
  withPose(b.x,b.y+6*z,0,z,()=>{
    withPose(0,-14-13*pull,tilt*8,1,()=>{
      const mound=memo('ice-mound'+big,()=>cut(157,45,[[0,43],[3,23],[17,16],[28,16],[35,8],[50,5],[61,7],[72,2],[89,2],[99,7],[114,6],[123,10],[132,16],[147,19],[155,29],[156,43]],big?'#fff2ae':'#ffaac1',.73,1.8,p=>{
        for(let i=0;i<14;i++){
          const x=i*11+3,y=17+11*cos(i*5);
          stroke(p,'M'+x+' '+y+'l6 '+(i%2?-6:6),scoopCream[i%5],4)
        }
      }));
      place(mound,0,0,0,1,4)
    });
    // The scoop pivots towards the flavour the finger steers to.
    if(g&&!g.cancelled)withPose(tilt*22,-19-16*pull,tilt*22+8,1,()=>{
      const spoon=memo('ice-spoon',()=>cut(50,32,oval(25,16,24,15),'#2f78b7',.66,1.4,p=>{
        stroke(p,'M7 16Q22 34 43 15','#9dfaff',6)
      }));
      stroke(ctx,'M11 3L40 26',cream,12);
      stroke(ctx,'M11 3L40 26',navy,8);
      place(spoon,0,0,0,1,3);
      stroke(ctx,'M-16 -4Q0 -19 16 -4',tilt?c:big?gold:'#ff5c99',9)
    });
    place(cup,0,5+3*pull,0,1,5);
    place(tile(84,46,white,21,1),0,6,0,press(id),2);
    if(g?.cancelled)stroke(ctx,'M-10 -3L10 15M-10 15L10 -3',coral,6);
    else label(big?'+10':'+1',0,6,32,navy);
    for(const d of [-1,1]){
      const y=14-21*pull+2*bob(d);
      withPose(d*56,y,tilt*18,1,()=>{
        const up='M0 5V-13M-8 -6L0 -15L8 -6';
        stroke(ctx,up,navy,9);stroke(ctx,up,gold,5)
      })
    }
  })
}
function scoopHelp(){
  if(reduce.matches||gesture||state.won||state.highlight||state.tip||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.27);
  if(age<0||age%4.1>1.5)return;
  const p=(age%4.1)/1.5,b=done?boxes.friend:!state.roomForTen||age%8.2>=4.1?boxes.scoopOne:boxes.scoopTen;
  gardenHand(b.x+45,b.y+(done?8:14-52*ease((p-.2)/.62)),-16,.72,p,done?.5+.5*cos(2*TAU*p):clamp((p-.74)/.24))
}
function scoopFinish(){
  const b=boxes.scoopTen;
  const k=reduce.matches?1:ease((sec-wonAt)/.48);
  withPose(R,b.y,0,min(1,b.h/115)*k,()=>{
    for(const d of [-1,1]){
      const ribbon='M0 8Q'+(d*79)+' 35 '+(d*163)+' -13';
      stroke(ctx,ribbon,cream,18);stroke(ctx,ribbon,d>0?'#ff2371':teal,11);
      for(let i=0;i<3;i++){
        const x=d*(63+43*i),y=5-i*6+7*bob(i);
        place(i===1?heartChip:prizeStar,x,y,10*bob(i),1.45+.18*bob(d+i),4)
      }
    }
    const medal=memo('ice-medal',()=>cut(96,96,star(48,48,46,14),'#ff9c00',.58,1.8));
    place(medal,0,0,12*bob(),1,4);
    place(memo('ice-medal-face',()=>disk(66,gold,p=>seam(p,pathOf(oval(33,33,29)),white,2))),0,0,0,1,3);
    label(state.value,0,1,36,brown,55)
  })
}
function scoopPlay(){
  const b=boxes.scoopTray,top=b.y-b.h/2;
  if(wide){
    ctx.fillStyle='#ff9db4';ctx.fillRect(0,0,W,H)
  }else{
    sky('#7deaf9');
    for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.5)*W/4+11*bob(i),124+51*sin(i*2),3*bob(i),.82);
    ocean('#ff9db4',top-84,t,0)
  }
  ctx.save();
  ctx.fillStyle='#fff4b93a';
  for(let x=0;x<W;x+=42)ctx.fillRect(x,top,21,b.h);
  for(let y=top;y<top+b.h;y+=42)ctx.fillRect(0,y,W,min(21,top+b.h-y));
  ctx.restore();
  ocean('#14aeaf',top+b.h-12,t,2);
  grainLayer();
  if(state.won)confetti(wonAt,1.8);
  scoopChef();scoopBaskets();
  if(state.won)scoopFinish();
  else{scoopTub(true);scoopTub(false)}
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'아기 곰을 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('scoopTray')?'간질간질, 까르르!':gesture?.tilt?gesture.tilt<0?'민트 맛!':'포도 맛!':'위로 튕겨 봐!');
  place(tile(348,33,state.won?gold:white,15,turn(2)),R,H-22,0,1,3);
  label(text,R,H-22,19,navy,318);
  scoopHelp();spray()
}
