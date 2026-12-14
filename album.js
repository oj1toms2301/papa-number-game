'use strict';

// An empty tap still paints. A sweep from the margin can become a tune.
// Keep all timing off the saved page: notes belong to this visit only.
let albumSong,albumLastNote=-1;
const curtainTime=.8;
// The title turns into a music box when there is a tune to play.
// Change only this button, so adding a third sticker keeps pointer capture.
function albumButton(){
  if(state.screen!=='book')return;
  const canPlay=data.pictures[state.page].dots.length>=3;
  if(canPlay&&!boxes.concert)hot('concert','내 그림책 스티커 연주',L,45,196,90);
  if(!canPlay&&boxes.concert){$('#concert').remove();delete boxes.concert}
  if(canPlay)$('#concert').ariaLabel=concertOn()?'연주 멈추기':'내 그림책 스티커 연주'
}
function concertOn(){
  return !!(albumSong?.auto&&albumSong.opened===startedAt&&(albumSong.queue.length||sec-albumLastNote<curtainTime))
}
function concert(){
  if(concertOn()){albumSong=null;state.dance=null;albumButton();return}
  paradeStop();sound.stop();
  const dots=data.pictures[state.page].dots;
  if(dots.length<3)return;
  // Sort a copy. The original order also determines which sticker Undo removes.
  const queue=dots.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  albumSong={auto:true,dots,queue,opened:startedAt,beats:new WeakMap(),
    interval:min(.32,6/dots.length),step:0};
  albumLastNote=now()-1;
  albumBeat();albumButton()
}
function concertTitle(){
  const playing=concertOn(),s=playing&&!reduce.matches?sin((sec-albumLastNote)*PI/albumSong.interval):0;
  withPose(L,45,0,press('concert'),()=>{
    place(tile(184,68,playing?'#7138ab':gold,27,turn(2),true),0,0,0,1,5);
    label('내 그림책',0,-11,21,playing?white:ink,111);
    label(playing?'멈추기':'스티커 연주',0,14,16,playing?white:navy,110);
    for(const d of [-1,1]){
      if(playing)place(tile(14,14,white,3,1),69*d,-3*s,0,1,2);
      else withPose(67*d,-2+3*bob(d),d*12,.96,()=>albumNote(0,0,t,d+1))
    }
  })
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&albumSong?.auto){albumSong=null;state.dance=null;albumButton()}
});
// Let the touch area extend into the unpainted margin above the page.
// Leave the parade and parcel buttons alone, including on short screens.
function stampBox(){
  const b=boxes.stick,edge=max(64,77/scale);
  const above=boxes.parade||boxes.parcel;
  const limit=wide?0:above?above.y+above.h/2:90;
  return {x:b.x+137,y:max(limit+edge/2,b.y-b.h/2+32),edge}
}
function onStamp(x,y){
  if(!boxes.stick||!hasStoryStamp(data.pictures[state.page]))return false;
  const b=stampBox();
  return abs(b.x-x)<=b.edge/2&&abs(b.y-y)<=b.edge/2
}
function albumPlay(x,y,dots,found){
  const g=gesture,b=boxes.stick;
  if(g.stamp)return true;
  if(!g.brush){
    albumSong=null;
    // The title strip cannot hold stickers. A clamped sticker coordinate
    // there must not steal a tap from the printed stamp. Below that strip,
    // let stickers keep the first tap, including ones from older saves.
    const item=data.pictures[state.page],top=y-b.y+b.h/2;
    if(onStamp(x,y)&&(top<47||found<0)){
      g.stamp=true;
      state.stamp={page:state.page,opened:startedAt,at:now()};
      const toy=modes[item.mode];
      sound.fx(toy==='stars'?'star':toy==='peek'?'tear':toy,3);
      return true
    }
    // Keep the original objects, including the oldest one if painting
    // at the 60-sticker limit shifts it off the page.
    g.brush={x,y,original:dots.slice(),seen:new Set()};
    if(found>=0){
      g.brush.seen.add(dots[found]);
      albumSong={dots,opened:startedAt,queue:[dots[found]],beats:new WeakMap()};
      albumBeat()
    }
    return found>=0
  }
  const p=g.brush,dx=x-p.x,dy=y-p.y,d2=dx*dx+dy*dy;
  if(!g.moved||!d2)return !!albumSong||found>=0;
  // One move event can span the whole page. Visit even skipped stickers
  // in travel order, once each, without painting over the gaps.
  const crossed=[];
  for(const dot of p.original){
    if(p.seen.has(dot))continue;
    const u=b.x+(dot[0]-.5)*(b.w-42)-p.x,v=b.y+(dot[1]-.5)*(b.h-125)-p.y;
    const k=clamp((u*dx+v*dy)/d2);
    if(Math.hypot(u-k*dx,v-k*dy)<29)crossed.push({k,dot})
  }
  p.x=x;p.y=y;
  for(const {dot} of crossed.sort((a,b)=>a.k-b.k)){
    p.seen.add(dot);
    if(albumSong)albumSong.queue.push(dot)
  }
  if(!albumSong){
    if(p.seen.size<2)return found>=0;
    // Only the stickers painted by this same stroke are provisional.
    if(g.amount){dots.splice(0,dots.length,...p.original);save()}
    albumSong={dots,opened:startedAt,queue:[...p.seen],beats:new WeakMap()}
  }
  albumBeat();
  return true
}

// Release one note at a time on the animation clock. No timers or
// future audio sources can outlive the book, a page turn, or a new brush.
function albumBeat(){
  const s=albumSong;
  if(!s||s.opened!==startedAt||!s.queue.length)return;
  const at=now();
  if(at-albumLastNote<(s.interval||.063))return;
  const dot=s.queue.shift(),index=s.dots.indexOf(dot);
  if(index<0)return;
  albumLastNote=at;
  // Each row of the page has a different pitch. End on the home note.
  const pitch=s.auto?(s.queue.length?[1,2,3,5,6,8][Math.round((1-dot[1])*5)]:1):1+Math.round(dot[0]*7);
  if(s.auto)s.step++
  s.beats.set(dot,{at,pitch});
  state.dance={index,page:state.page,at};
  sound.fx('chime',pitch);
  if(s.auto&&!s.queue.length){
    s.curtain=at;
    sound.fx('encore')
  }
}
function albumDance(dot,i){
  if(reduce.matches)return 0;
  const beat=albumSong?.opened===startedAt&&albumSong.beats.get(dot);
  const d=state.dance;
  const at=beat?.at??(d?.page===state.page&&d.index===i?d.at:-1);
  return sec>at&&sec-at<.5?sin(PI*(sec-at)*2):0
}
function albumChime(dot,x,y,h){
  const beat=albumSong?.opened===startedAt&&albumSong.beats.get(dot);
  if(!beat||sec<beat.at||sec-beat.at>.62)return;
  const k=reduce.matches?.5:(sec-beat.at)/.62;
  // Use the resting position so a bounce cannot flip the note's path.
  const side=x>0?-1:1,dir=dot[1]*(h-125)<64?1:-1;
  ctx.save();ctx.globalAlpha*=clamp((1-k)*4);
  albumNote(x+side*(14+9*sin(PI*k)),y+dir*(21+30*k),k,beat.pitch%3);
  ctx.restore()
}

// The sticker under the finger always gets the first tap. An empty centre
// wakes the illustration. A sweep can still leave stickers across its face.
function albumTap(x,y){
  if(gesture.moved||gesture.amount)return false;
  const b=boxes.stick;
  if(!gesture.encore){
    if(abs(x-b.x)>63||abs(y-b.y)>53)return false;
    const id=data.pictures[state.page].id;
    const [effect,note]=[
      ['fish',3],['star',5],['balloon',3],['fish',8],['flower',10],
      ['star',1],['flower',3],['balloon',5],['star',10]
    ][id];
    gesture.encore=true;
    state.encore={id,at:now(),opened:startedAt};
    sound.fx(effect,note)
  }
  return true
}

function albumNote(x,y,a,i){
  const note=memo('albumNote'+i,()=>cut(21,29,
    [[11,2],[20,6],[20,12],[15,10],[15,23],[12,28],[5,29],[0,25],[1,19],[7,16],[11,17]],
    [coral,teal,'#8051e1'][i],.4,1.4));
  place(note,x,y,14*sin(a*TAU+i),.92,3)
}

// Two paper fountains, framed by the illustration's own clip. Match the
// first high note with the leap and let the last scraps fall on the rebound.
function albumCurtain(k){
  if(reduce.matches){
    for(const d of [-1,1])place(prizeStar,124*d,-50,15*d,1.7);
    return
  }
  ctx.save();ctx.globalAlpha*=clamp(8*(1-k));
  for(const d of [-1,1])for(let i=0;i<10;i++){
    const a=clamp((k-(i%4)*.038)*1.14);
    if(!a)continue;
    const x=d*(64+9*(i%5)+(28+17*sin(i*2))*a);
    const y=66-(106+44*cos(i*4.5))*4*a*(1-a)+18*a;
    const z=sin(PI*a)**.45;
    if(i===2||i===5)place(prizeStar,x,y,d*(i*24+160*a),1.48*z);
    else place(scraps[(i+(d+1))%6],x,y,d*(i*61+266*a),z*(.3+.8*abs(cos(a*TAU+i))),1,.25,z)
  }
  ctx.restore()
}

function albumScene(id,h){
  albumBeat();
  // Wait for the last floating note to settle, then update the button once.
  if(albumSong?.auto&&!concertOn()){albumSong=null;albumButton()}
  const e=state.encore,curtain=albumSong?.curtain;
  const elapsed=curtain===undefined&&e?.id===id&&e.opened===startedAt?sec-e.at:Infinity;
  const active=elapsed>=0&&elapsed<1.18;
  const still=reduce.matches;
  const u=active?(still?.5:clamp(elapsed/1.18)):0;
  const wave=sin(PI*u),jump=still?0:wave,rock=jump*sin(TAU*u);
  const k=curtain===undefined||still?0:clamp((sec-curtain)/curtainTime);
  const hop=k<.67?sin(PI*k/.67):.32*sin(PI*(k-.67)/.33);
  const z=min(1.06,(h-94)/222);
  withPose(0,0,0,z,()=>{
    // Leave both lines of print clear, even on a short landscape page.
    ctx.beginPath();ctx.rect(-166/z,(47-h/2)/z,332/z,(h-94)/z);ctx.clip();
    const name=['cover','tune','sheep','leaf','rainbow','sleep','nest','rabbit','cover'][id];
    const fit=min([278,245,188,230,249,239,250,152,245][id],178*art[name].width/art[name].height);
    const swim=[0,1,3,8].includes(id);
    const high=id===2||id===7?15:id===6?3:9;
    const angle=2*bob(1)+(id===2?12:7)*rock;
    const y=3*bob(1)-high*jump-17*hop;
    const x=swim?8*rock:0;
    if(active){
      ctx.save();ctx.globalAlpha=clamp(wave*3);
      if(id===2||id===7){
        for(const i of [-1,1])
          place(cloud[turn(i+1)],i*(26+77*u),64-20*u,i*15*u,.38+.23*wave,2);
        for(let i=0;i<6;i++){
          const side=i%2?1:-1;
          place(prizeStar,side*(87+39*u),45-36*floor(i/2)-56*wave,i*18+u*90,1.44)
        }
      }else if(id===3){
        for(let i=0;i<14;i++){
          const k=(u*1.8+.27*i)%1;
          drop(-128+i*21-12*k,-92+k*166,10,.52+.26*wave)
        }
      }else if(id===4){
        for(let i=0;i<9;i++){
          const a=PI*(i/8),p=sin(PI*clamp((u-i*.052)*1.9));
          place(stickers[i%5],-135*cos(a),15-114*sin(a),i*17,.32+.46*p,2)
        }
      }
      ctx.restore()
    }
    pic(name,x,y,fit,angle,0,1+(id===6?.088:.025)*jump);
    if(id===4)pic('bee',-74+156*jump*jump,43+8*bob()-103*abs(rock),78,-15+26*rock);
    if(id===7)pic('bird',85+21*jump,8*bob(1)-48*jump,93,11-27*rock);
    if(id===8){
      pic('bee',-115+16*rock,41-90*jump,66,10-33*rock);
      pic('rabbit',110+12*rock,49-78*jump,72,-5+24*rock)
    }
    if(curtain!==undefined)albumCurtain(k);
    if(!active)return;
    ctx.globalAlpha*=clamp(wave*3);
    if(id===0){
      for(let i=-2;i<=2;i++){
        const k=clamp((u-.045*(i+2))*1.23);
        drop(x-79+(i*23-18)*k,y-26-(58-abs(i)*8)*sin(k*PI)+20*k*k,i*22,.8)
      }
    }else if(id===1||id===5){
      for(let i=0;i<3;i++){
        const k=clamp((u-.12*i)*1.38);
        const px=id===1?-46-86*k:101+28*sin(k*PI);
        albumNote(px,id===1?-53-27*sin(k*PI)+16*i:18+17*i-96*k,k,i)
      }
    }else if(id===3){
      for(const side of [-1,1])for(let i=0;i<3;i++)
        drop(side*(71+21*i+14*u),-43-26*sin(PI*u)+107*u*u,side*(28+18*i),.87)
    }else if(id===6){
      for(let i=0;i<3;i++)place(heartChip,-119+12*sin(i+u*TAU),32*i-33-57*u,16*sin(i+u*TAU),wave)
    }else if(id===8){
      for(let i=0;i<5;i++){
        const k=clamp((u-.07*i)*1.36);
        place(heartChip,(i-2)*(27+26*u),87-8*abs(i-2)-12*sin(k*PI),18*sin(i+k*TAU),.72+.46*sin(PI*k))
      }
    }
  });
  const melody=data.pictures[state.page].dots.length>=2;
  label(melody?'스티커를 쓱, 딩동댕!':'친구는 톡! 반짝이는 쓱!',0,h/2-30,18,teal);
  if(melody)for(const side of [-1,1])
    withPose(side*96,h/2-30,side*13,.64,()=>albumNote(0,0,.5,side+1))
}

// The saved mode records the game that first opened the page.
// Older pages with no game attached keep the original paper margin.
function hasStoryStamp(item){
  return !!item.id&&Number.isInteger(item.mode)&&item.mode>=0&&item.mode<gameCount
}
function storyStamp(item,h,book){
  if(!hasStoryStamp(item))return;
  const hit=state.stamp;
  const age=hit?.opened===startedAt&&hit.page===state.page?sec-hit.at:Infinity;
  const active=age>=0&&age<.54;
  const pop=reduce.matches?0:active?sin(PI*age/.54):book?0:sin(PI*clamp((sec-startedAt-.14)/.48));
  withPose(137,32-h/2,10+(active?-18:9)*pop,1+pop*(active?.17:.27),()=>{
    friendStamp(item.mode,pop);
    if(active)place(heartChip,-29-8*pop,8+5*pop,-15,.84)
  })
}
function friendStamp(m,pop){
  const color=['#88edfc','#bde972','#ffb6c9','#b0a7ff','#6ae4dc','#ffd279','#abecff','#9ef3ea','#ffdf91','#72ebff','#cde971','#ffa9e7','#a4f7ce','#ffd78a','#dcc8ff','#91f2ff','#ffbdcf','#a3fcdb','#ffe287','#bbf4ff','#ded4ff','#fff399'][m];
  place(tile(51,45,color,8,m,true),0,0,0,1,2+5*pop);
  if(m===4)trainIcon(0,1,41);
  else if(m===5)peekIcon(0,0,35);
  else if(m===6)jumpIcon(0,0,37);
  else if(m===7)popIcon(0,0,37);
  else if(m===8)cakeIcon(0,0,37);
  else if(m===12)gardenIcon(0,0,38);
  else if(m===21)capsuleIcon(0,0,38);
  else if(m===20)pondIcon(0,0,39);
  else if(m===19)pianoIcon(0,0,38);
  else if(m===18)fanIcon(0,0,37);
  else if(m===17)postIcon(0,0,37);
  else if(m===16)scoopIcon(0,0,37);
  else if(m===15)rainIcon(0,0,37);
  else if(m===14)beadsIcon(0,0,37);
  else if(m===13)pizzaIcon(0,0,38);
  else if(m===11)candyIcon(0,0,37);
  else if(m===10)acornIcon(0,0,36);
  else if(m===9)duckIcon(0,0,35);
  else pic(pets[m],0,0,[39,33,24,37][m],-5);
  if(pop)place(spark,20,-18,-17,pop)
}

// Keep the collection outside the drawing area. Reuse the order of first
// wins in existing saves, independently of movable stickers and gift pages.
function coverVisitors(){
  if(data.pictures[state.page].id!==0)return false;
  const ids=[...new Set(data.played)].filter(i=>Number.isInteger(i)&&i>=0&&i<gameCount);
  if(!ids.length)return false;
  const e=state.encore;
  const start=e?.id===0&&e.opened===startedAt?e.at:startedAt;
  // Centre each column independently, but size both from the fuller side.
  const maxRows=Math.ceil(ids.length/4);
  const step=maxRows>=6?23.5:maxRows>=5?27:maxRows>=4?34:41,stampSize=maxRows>=6?.39:maxRows>=5?.47:maxRows>=4?.58:.65;
  for(const side of [-1,1]){
    const group=ids.filter((_,i)=>i%2===(side+1)/2);
    if(!group.length)pic('bird',119,-6+6*bob(1),63,7*bob());
    const rows=Math.ceil(group.length/2);
    for(let k=0;k<group.length;k++){
      const row=floor(k/2),solo=k===group.length-1&&k%2===0;
      const x=side*(134+(solo?0:k%2?21:-21));
      const y=(row-(rows-1)/2)*step;
      const index=k*2+(side+1)/2;
      const pulse=reduce.matches?0:sin(PI*clamp((sec-start-.064*index)/.38));
      withPose(x,y-2*pulse,side*(k%2?4:-4)+4*pulse,
        stampSize*(1+.09*pulse),()=>friendStamp(group[k],pulse))
    }
  }
  return true
}
