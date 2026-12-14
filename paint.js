'use strict';
let t=0,sec=0,lastFrame=-1,frameTick=0;
const bob=(i=0)=>sin(t*2.95+i*1.81), turn=i=>floor(t*6.5+i*1.73)%3;
const held=id=>gesture?.id===id;
const lift=()=>reduce.matches?0:max(0,1-(sec-state.impact)/.67);
const hop=()=>{const a=lift();return a*sin(a*PI*2.5)};
const press=id=>held(id)?.92:1;
const titles={
 '숫':'M15 2Q13 9 5 10 M14 5L25 10 M2 15Q10 16 29 15 M15 16L15 21 M15 23Q12 28 5 30 M15 24Q19 28 25 30',
 '자':'M2 5Q10 6 17 4 M10 6Q10 18 1 24 M9 15L17 23 M23 2L23 29 M23 14L29 13',
 '섬':'M10 3Q9 11 2 17 M9 9L16 16 M16 9L26 8 M26 2L26 17 M6 21L26 21L25 30L6 30Z',
};
function roundIcon(id,kind=id){
  const {x,y}=boxes[id],c=kind==='sound'&&state.mute?'#ac6f64':'#08466b';
  withPose(x,y,2*bob(x),press(id),()=>{
    const d=memo('icon'+turn(x),()=>disk(74,white,p=>roundSeam(p,74,74,32,5,'#e0b57c',1.4,[3,4])));
    place(d,0,0,0,1,held(id)?1:4);
    const shape=(path,fill,color=c,l=3)=>{
      if(fill){ctx.fillStyle=fill;ctx.fill(new Path2D(path))}
      if(color)stroke(ctx,path,color,l)
    };
    if(kind==='sound'){
      shape('M-17 -6L-10 -6L0 -15L0 15L-10 6L-17 6Z',gold);
      stroke(ctx,state.mute?'M7 -6L18 6M7 6L18 -6':'M7 -7Q16 0 7 7M13 -13Q27 0 13 13',c,3.5);
      if(sound.status==='error')label('!',24,-20,25,red)
    }else if(kind==='book'){
      shape('M-18 -10L18 -10L18 14Q9 11 0 16Q-10 12 -18 14Z',coral);
      shape('M-16 -14Q-7 -16 0 -10Q7 -16 16 -14L16 8Q7 6 0 11Q-7 6 -16 8Z','#ffdc62');
      stroke(ctx,'M0 -10L0 10',c,2);
      place(heartChip,8,-2,0,.4);
      if(data.prize){dot(ctx,21,-21,14,coral);place(prizeStar,21,-21,8*bob(),1.35)}
    }else if(kind==='home'){
      shape('M-14 -2V15H14V-2','#ffcf34');
      shape('M-19 -3L0 -18L19 -3L15 2L0 -9L-15 2Z',coral);
      shape('M-5 14V7Q0 -1 5 7V14Z',white)
    }else if(kind==='back')stroke(ctx,'M-10 -10L10 10M10 -10L-10 10',c,5);
    else stroke(ctx,kind==='prev'?'M6 -12L-6 0L6 12':'M-6 -12L6 0L-6 12',c,6)
  })
}
const prizeStar=cut(16,16,star(8,8,7.8),gold,.21,.7,p=>dot(p,7,6,1,white));
function header(){
  roundIcon(state.screen==='home'?'book':'home');roundIcon('sound');
  const done=state.count,swap=boxes.stage?' ↔':'',beat=progressNotes(sec);
  const boat=sailPose();
  const flash=boat?sin(PI*clamp((boat.u-.60)/.4)):0;
  withPose(L,42,0,press('stage')*press('progress')*(1+.043*flash),()=>{
    if(flash)place(tile(199,70,gold,28,1,true),0,0,0,1,3);
    place(tile(195,66,white,26,1,true),0,0,0,1,3);
    label(ranges[data.stage]+swap,-49,-10,16,navy,78);
    label('10개 중 '+done+'개',42,-10,17,ink,94);
    for(let i=0;i<10;i++){
      let x=(i-4.5)*16.6+(i<5?-2:2);
      const wave=reduce.matches||beat<0?0:sin(PI*clamp((beat-.069*i)/.35));
      const y=11-5*wave;
      if(i<done)place(heartChip,x,y+bob(i)*1.3,12*wave,.67+.15*wave,1);
      else if([2,5,8,9].includes(i)){
        const next=i===done,glow=next?(reduce.matches?.6:.5+.5*sin(t*4.6)):0;
        if(next)dot(ctx,x,y,8+glow,'#ff9b25');
        place(prizeStar,x,y,8*bob(i)+25*wave,1+.16*glow+.15*wave,1);
        if(next)place(spark,x+6,y+6,-8,.4+.28*glow,0)
      }else{
        dot(ctx,x,y,5.7,wave>.01?'#ff736f':'#ddbd96');
        dot(ctx,x,y+1,5.3,wave>.01?gold:'#f1ddbc')
      }
    }
  })
}
function twinkle(x,y,i,z=1){
  const s=(.62+.35*sin(4.8*t+i))*z;place(spark,x,y,12*bob(i),s,1)
}
function scenery(index,base){
  sky(['#54d6ff','#89e7ef','#ffb59b'][index]);
  for(let i=0;i<(wide?6:4);i++){
    const x=(i%2?W-10:16)+sin(t*.68+i*3)*45+(i>3?(i%2?-1:1)*W*.42:0);
    place(cloud[turn(i)],x,base*(.29+i%4*.19)+8*bob(i),3*bob(i),.86+.25*cos(i),3)
  }
  const space=H-base;
  for(let i=0;i<3;i++)ocean(waveColors[index][i],base+i*min(91,space*.22),t,i+index);
  grainLayer()
}
function pulse(x,y,r=70){
  const b=state.bump;
  if(!b||Math.hypot(x-b.x,y-b.y)>r||reduce.matches)return 0;
  return sin(PI*clamp((sec-b.time)/.61))
}
function spray(){
  const b=state.bump;if(!b)return;
  const k=clamp((sec-b.time)/.72);if(k===1)return;
  ctx.save();ctx.globalAlpha=1-k;
  for(let i=0;i<9;i++){
    const a=i*TAU/9,d=reduce.matches?24:16+62*k;
    const x=b.x+d*cos(a),y=b.y+d*sin(a)+32*k*k;
    if(i%3===0)drop(x,y,90+40*i,.78);
    else place(i%2?spark:heartChip,x,y,i*70+k*90,.77)
  }
  ctx.restore()
}
// Three broad areas of the illustration respond without moving the menu
// or changing a saved number. Let the wave hide the start/end of each leap.
function islandVisitors(){
  const hit=state.bump;
  if(hit?.side==null||reduce.matches)return;
  const age=sec-hit.time;
  if(age<0||age>=1.34)return;
  ctx.save();
  if(!hit.side){
    ctx.beginPath();ctx.rect(-190,-126,380,207);ctx.clip();
    for(let j=0;j<3;j++){
      const k=clamp((age-.15*j)/.94);
      if(k===0||k===1)continue;
      const x=-127+271*k,y=103-(102+21*j)*4*k*(1-k);
      pic('fish',x,y,51-6*j,Math.atan2((102+21*j)*4*(2*k-1),271)*180/PI,[0,28,-52][j]);
      if(k>.78||k<.22)for(const d of [-1,1])drop(x+16*d,76-16*sin(k*PI*4)**2,d*34,.56)
    }
  }else if(hit.side<0){
    for(let j=0;j<6;j++){
      const k=clamp((age-.058*j)/.97),a=j*TAU/6-1.1;
      const r=55*ease(k);
      if(k>0&&k<1)pic('flower',-130+cos(a)*r,-53+sin(a)*r+65*k*k,31*sin(PI*k),k*185,[0,45,-68][j%3])
    }
  }else{
    for(let j=0;j<16;j++){
      const k=clamp((age-.041*j)/.72);
      if(k<=0||k>=1)continue;
      const x=146+(-76+14*(j%8))*ease(k),y=-104-39*sin(k*PI)+177*k*k;
      place(j%4?scraps[j%6]:prizeStar,x,y,281*k+21*j,1.16*sin(k*PI),2)
    }
  }
  ctx.restore()
}
function islandHome(){
  let h=(wide?H:topY)-86;
  let z=min(1,h/297),y=86+h*.68;
  islandSky(y+58*z);
  if(!wide)titleWash();
  if(wide){
    ctx.save();ctx.globalAlpha=.25;place(cloud[turn(1)],W*.94,40,0,2);ctx.restore()
  }
  // A shelf turn ends the secret without replaying the ordinary fish leap.
  const hit=state.bump;
  if(hit?.twilight!=null&&(hit.twilight!==startedAt||sec-hit.time>(reduce.matches?.8:1.32)))state.bump=null;
  const touch=(x,dy,r)=>pulse(L+x*z,y+dy*z,r*z);
  const secret=state.bump?.twilight===startedAt;
  const bee=touch(-145,-64,50),book=touch(0,0,114),tree=touch(-134,36,53);
  const flight=planePose();
  withPose(L,y,0,z,()=>{
    pic('island',-134,36+3*bob()-23*tree,116,-3+bob(1)*3-19*tree);
    if(!flight)pic('bee',-145,-64+bob(1)*9-34*bee,58+14*bee,-8+8*bob()-55*bee);
    if(secret){
      withPose(5,bob()*8-8*book,-4+bob(3)*3-4*book,1+.03*book,()=>{
        pic('cover',0,0,260);
        twilightCover(sec-state.bump.time)
      })
    }else{
      pic('cover',5,bob()*8-24*book,260+12*book,-4+bob(3)*3-10*book);
      if(book>0)splash(-69,-32,book*2);
      islandVisitors()
    }
    twinkle(-95,-75,0);twinkle(111,4,4);twinkle(-43,65,2);
  });

  goldenBoat();flyPlane(flight);if(!secret)spray();islandSun();
  titlePaint();
  header();
  const wave=invitation();
  for(let i=0;i<gameCount;i++)if(boxes[modes[i]])choice(i,wave?.i===i?wave.rise:0);
  shelfTools();
  for(let i=0;i<3;i++)styleButton(i);
  // The cards fill the right half in landscape. Sweep above their paper.
  if(wide)titleWash()
}
function choice(i,wave=0){
  const id=modes[i],{x,y,w}=boxes[id],h=gap-17;
  const bg=['#fff6d1','#e5ffa7','#ffdfdf','#e7eaff','#d0ffff','#ffecc1','#ccffe9','#ffe4f4','#fff3b6','#bcfcff','#fff2ab','#ffe1f4','#c2ffdf','#fff2ba','#e5ddff','#c1faff','#ffdfec','#d1ffef','#fff4ab','#e1faff','#e5dfff','#fff1a8'][i];
  const edge=['#ff9c00','#048774','#ee5161','#7064c9','#078aab','#ef6629','#109467','#cf3983','#ff5943','#007db5','#cb5413','#b5329e','#008b67','#f24a21','#923acd','#147dd2','#cf3876','#00886c','#bc4685','#6726c7','#2456b8','#e2376a'][i];
  const card=w-14;
  const fold=state.turned&&!reduce.matches?1-ease((sec-state.turned-(i%3)*.036)/.25):0;
  withPose(x,y+1.3*bob(i),1.2*bob(i),press(id),()=>{
    if(fold)ctx.scale(1-.28*fold,1-.09*fold);
    place(tile(card,110,edge,26,i),0,5,0,1,4,.28,h/110);
    place(tile(card,110,bg,26,turn(i)),0,0,0,1,4,.24,h/110);
    if(wave){
      place(prizeStar,-card/2+15,-h/2+17-4*wave,18*wave,1.48*wave);
      ctx.save();ctx.translate(0,-min(9,h*.09)*wave)
    }
    const z=min(card<120?.82:1,(h-27)/94);
    withPose(-4,-h*.153,0,z,()=>{
        if(i===4)trainIcon(0,4,92);
        else if(i===5)peekIcon(0,0,81);
        else if(i===6)jumpIcon(0,0,80);
        else if(i===7)popIcon(0,0,84);
        else if(i===8)cakeIcon(0,0,84);
        else if(i===9)duckIcon(0,0,81);
        else if(i===21)capsuleIcon(0,0,82);
        else if(i===20)pondIcon(0,0,84);
        else if(i===19)pianoIcon(0,0,88);
        else if(i===18)fanIcon(0,0,85);
        else if(i===17)postIcon(0,0,83);
        else if(i===16)scoopIcon(0,0,81);
        else if(i===15)rainIcon(0,0,87);
        else if(i===14)beadsIcon(0,0,82);
        else if(i===13)pizzaIcon(0,0,88);
        else if(i===12)gardenIcon(0,0,94);
        else if(i===11)candyIcon(0,0,85);
        else if(i===10)acornIcon(0,0,86);
        else pic(pets[i],0,2*bob(i),[103,81,59,92][i],5*bob(i));
        if(i===0){
          pic('fish',-53,7,33,8);
          for(let j=-1;j<=1;j++)drop(-14+j*9,-39+abs(j)*5+3*bob(j),j*30,.55)
        }
        if(i===1)pic('flower',-48,6,40,-9+6*bob(1));
        if(i===2)pic('balloon',-46,-3+3*bob(),32,-14);
        if(i===3)place(prizeStar,-46,-13+3*bob(),-14+10*bob(2),2.2)
      });
    label(games[i],0,h*.318,min(22,h*.22),ink,card-19)
    if(wave)ctx.restore();
    if(data.played.includes(i)){
      withPose(card/2-9,-h/2+10,0,.82,()=>checkMark(0,0))
    }
  })
}
function checkMark(x,y){
  dot(ctx,x,y,15,white);dot(ctx,x,y,12,'#00966e');
  withPose(x,y,0,1,()=>stroke(ctx,'M-6 0L-1 5L7 -5',white,3.3))
}
function styleButton(i){
  const id='theme'+i,b=boxes[id],active=data.theme===i;
  withPose(b.x,b.y+(!active?3:-2),[2,-2,1][i],press(id),()=>{
    place(tile(108,69,active?gold:white,23,i,active),0,0,0,1,active?6:3);
    for(let j=0;j<3;j++)place(memo('swatch'+i+j,()=>disk(22,(i?['#ff4739','#11b379','#3281fe']:['#ffb0ba','#89d7bc','#94beff'])[j])),(j-1)*18,-11+abs(1-j)*2,0,1,1);
    if(i===2){twinkle(-15,-14,2,.9);twinkle(15,-10,4,1.1);twinkle(3,-17,8,.6)}
    label(themes[i],0,16,17);
    if(active){dot(ctx,41,-24,12,teal);stroke(ctx,'M35 -25L40 -20L47 -29',white,3)}
  })
}
const water=cut(13,22,[[6,0],[12,12],[12,18],[8,22],[3,21],[0,15]],'#00b4ed',.37,1,p=>dot(p,4,15,1.6,white,3));
function drop(x,y,a,z){place(water,x,y,a,z,2)}
function splash(x,y,power){
  for(let i=-2;i<3;i++){
    const k=(t*1.05+i*1.23)%1;
    if(k<0)continue;
    drop(x+i*k*30,y-(27+power*37-abs(i)*6)*sin(k*PI),i*26,.34+.36*k+.3*power)
  }
}
function hero(){
  const b=boxes.friend,a=boxes.target,z=min(1,b.h/208),m=state.mode;

  const matches=state.target===state.value;
  const reaction=hop(),h=lift();
  withPose(a.x,a.y,2*bob(1),press('target')*min(1,(a.h-10)/151),()=>{
    place(memo('goal'+turn(1),()=>cut(131,147,[[0,6],[22,0],[122,3],[131,21],[127,133],[116,147],[62,133],[13,147],[1,130]],'#fa4543',1,2,p=>{
      seam(p,'M8 11L120 10L120 135L62 126L10 135Z',cream,1.6,[4,4])
    })),0,0,-3,1,6);
    label('모을 수',-2,-43,19,white);
    label(state.target,0,11,70,white,106,1);
    for(let j=0;j<3;j++)dot(ctx,j*6-9,44,1.7,white,3+3*abs(j%2))
  });
  withPose(b.x,b.y-7*z,0,z*press('friend'),()=>{
    if(m===0)pic('island',69,22,86,3*bob(1));
    if(m===1)pic('rainbow',13,7,178,-4);
    if(m===2)place(cloud[turn(2)],-10,19+bob(2)*6,2,1.55);
    if(state.won&&!reduce.matches)return;
    if(m===0){
      splash(-24,-54,1.2*h);
      pic('whale',3,-9+9*bob(1)-reaction*21,182+11*reaction,-5+bob()*6-reaction*13,0,1-.13*reaction)
    }else if(m===1){
      const dx=bob(2)*14;
      pic('bee',dx,-13+bob()*10-reaction*22,151+reaction*15,7*bob(2)+reaction*13)
    }else{
      pic('rabbit',0,-12+8*bob()-reaction*20,137+reaction*11,7*bob());
      twinkle(-81,-35,3);twinkle(79,-53,4)
    }
    if(matches||h>.2){
      for(let j=0;j<3;j++)place(heartChip,65+j*13,-53-j*15+bob(j)*6-18*h,-12+j*14,.9-j*.15)
    }
    const f=matches?1+.06*bob(2):1;
    place(tile(143,45,matches?gold:white,21,1),0,77,2,f,4);
    label(state.won?'출발!':matches?petNames[m]+' 톡!':'다 모으면 톡!',0,78,21*f,ink,130)
  })
}
function countBeat(){
  if(!state.highlight||state.highlight%10||reduce.matches||state.won||sound.beatAt==null)return 0;
  const u=(sec-sound.beatAt)/.38;
  return u>0&&u<1?sin(PI*u):0
}
// Move only the new drawing coordinates, never the saved game or hit areas.
// All ten rise together, limited by the space under the group just above.
function beatRows(rows,selected=true,base=0){
  const beat=selected&&countBeat();
  if(!beat)return rows;
  const row=rows[(state.highlight-base)/10-1];
  if(row?.length!==10)return rows;
  let room=min(6,row[0].height*.21);
  for(const other of rows)if(other!==row)for(const p of row)for(const q of other){
    if(q.y<p.y&&abs(p.x-q.x)<(p.width+q.width)/2+2)
      room=min(room,p.y-q.y-(p.height+q.height)/2-2)
  }
  if(room>0)for(const p of row){
    p.y-=room*beat;
    if(p.base!=null)p.base-=room*beat
  }
  return rows
}
function countLabel(){
  const b=boxes.count;
  withPose(b.x,b.y,0,press('count'),()=>{
    place(tile(184,63,white,27,turn(1),true),0,0,0,1,4);
    label('지금',-61,0,16,ink);
    const beat=countBeat();
    if(beat)for(let i=0;i<4;i++){
      const d=i%2?1:-1,side=i<2?-1:1;
      place(scraps[(state.highlight/10+i)%6],-12+side*(36+17*beat),
        d*(17+6*beat),side*(22+53*beat),.79*beat,1)
    }
    label(state.highlight||state.value,-12,-3*beat,36+hop()*5+4*beat,state.value===state.target?teal:navy,64);
    label('같이 세기',52,0,14,ink,62)
  });
  const u=boxes.minus;
  withPose(u.x,u.y,0,press('minus'),()=>{
    place(memo('undo',()=>disk(73,'#fff3b4')),0,0,0,1,4);
    stroke(ctx,'M-17 -11H7C24 -11 22 6 10 6M-7 -21L-17 -11L-7 -2',navy,4);
    label('−1',-2,15,21,ink)
  })
}
const frond=variants(i=>cut(21,96,[[11,95],[2,68],[5,46],[1,13],[5,0],[13,3],[20,26],[17,47],[21,68]],['#009c6c','#74d545','#24c694'][i],.64,1,p=>stroke(p,'M12 92Q15 68 9 34','#047e639c',1.7)));
function leaves(x,y,z,dir){
  for(let i=0;i<4;i++){
    const a=dir*(i*19-22)+6*bob(i);
    withPose(x,y,a,z,()=>place(frond[i%3],0,-32+7*cos(i),0,1,2))
  }
}
function backdrop(){
  let m=state.mode;
  scenery(m,wide?H*.55:boxes.count.y-53);
  let b=boxes.pile;
  if(m!==2){
    leaves(R-205,H-5,.88,1);leaves(R+205,H-5,.83,-1);
    if(wide){leaves(L-156,H+15,1,1);leaves(L+156,H+15,1,-1)}
    if(!m)for(let j=0;j<15;j++){
      let k=(j*.314+t*.17)%1;
      let x=R+(j%2?1:-1)*(172+12*bob(j)),y=b.y+b.h/2-b.h*k;
      dot(ctx,x,y,3+j%4,'#ddfcff59');dot(ctx,x-1,y-2,1.4,white)
    }
  }else{
    for(let i=0;i<4;i++)place(cloud[turn(i)],R+(i%2?182:-172)+12*bob(i),b.y+b.h*.42+18*cos(i),2,.95)
  }
  if(data.pictures.length>1&&!(state.won&&wide&&state.mode===2&&!reduce.matches)){
    const name=['bird','sheep','moon'][(data.pictures.length-2)%3];
    const y=m===2&&!wide?boxes.friend.y:boxes.count.y;
    const k=pulse(R-145,y);
    pic(name,R-145,y+4*bob()-14*k,63+10*k,-6+5*bob()+24*k)
  }
}
// Each ten swims in a school, grows along a garland, or lifts one tether.
function stalk(j,g){
  return boxes.pile.x+(j-(g-1)/2)*min(117,352/g)
}
function pieces(){
  const n=state.value,g=Math.ceil(n/10),m=state.mode,b=boxes.pile;
  const rows=[],floats=m===2;
  const layers=floats?Math.ceil(g/2):max(2,g);
  const rh=min(floats?123:88,(b.h-10)/max(1,layers));
  for(let j=0;j<g;j++){
    const k=min(10,n-j*10),a=[];
    for(let i=0;i<k;i++){
      const group=b.x+(j%2?1:-1)*5;
      const centering=(i-(k-1)/2)*32+(i>=5?13:0)-(k>5?6.5:0);
      let x=group+centering,y=b.y+(j-(g-1)*.5)*rh,w;
      if(floats){
        const right=j%2===1,paired=g>j+1||right;
        const col=i%5,slot=i<5?min(5,k):k-5;
        const band=b.y+(floor(j/2)-(layers-1)/2)*rh;
        x=b.x+(paired?(right?90:-90):0)+(col-(slot-1)*.5)*32+3*bob(j);
        y=band+rh*((i<5?-.27:.105)+.024*abs(col-2)+.017*bob(i+j));
        w=min(30,rh*.267)
      }else if(m===1){
        // Two flowering branches of five grow up opposite sides of one stalk.
        const tier=i%5,step=min(43,(b.h-18)/5.4),dir=i<5?-1:1;
        x=stalk(j,g)+dir*(21+2*cos(2.6*tier))+2.5*sin(t*2+tier*.43+j);
        y=b.y+b.h/2-11-(tier+.58)*step+(dir*2)+1.1*bob(j+tier);
        w=min(34,step*.91)
      }else{
        x+=8*sin(1.6*t+j);
        y+=min(13,rh*.12)*sin(j*2+i*.61+t*2);
        w=min(30,rh*.81)
      }
      a.push({x,y,width:w,height:w*[.8,.985,1.203][m],index:j*10+i+1})
    }
    rows.push(a)
  }
  return rows
}
function basket(){
  const b=boxes.friend;
  if(!state.won||reduce.matches)return {x:b.x,y:b.y-10};
  const u=ease((sec-wonAt)/1.95),p=boxes.pile;
  // Keep the top of the small balloon bundles below the flag in portrait.
  const y=wide?p.y+39:max(p.y+92,p.y-p.h/2+86+.57*p.h);
  return {x:b.x+(R-b.x)*u+sin(u*PI*2)*25,y:b.y+(y-b.y)*u}
}
function drawPile(){
  const rows=beatRows(pieces()),m=state.mode,flight=state.won&&!reduce.matches;
  const victory=flight?clamp((sec-wonAt)/2.08):0;
  const bunny=basket();
  if(!rows.length)label(hints[m],R,boxes.pile.y,23,navy,310,5);
  if(m===2&&flight){
    const z=1-.43*ease(victory*2);
    const b=boxes.pile;
    for(const row of rows)for(const a of row){
      a.x+=(bunny.x+(a.x-b.x)*z-a.x)*ease(victory*2);
      a.y+=(bunny.y-69+(a.y-b.y-b.h/2)*z-a.y)*ease(victory*2);
      a.width*=z;a.height*=z
    }
  }
  drawDecade(rows);
  rows.forEach((row,j)=>{
    const h=row[0].height;
    const group=state.highlight&&state.highlight%10===0&&row.at(-1).index===state.highlight;
    if(m===1){
      const mx=stalk(j,rows.length),earth=boxes.pile.y+boxes.pile.h/2-6;
      const top=min(...row.map(a=>a.y));
      stroke(ctx,'M'+mx+' '+earth+'Q'+(mx-4)+' '+((earth+top)/2)+' '+mx+' '+top,'#006848',5);
      row.forEach(({x,y},i)=>{
        const dir=i<5?-1:1;
        stroke(ctx,'M'+mx+' '+(y+h*.4)+'Q'+(mx+dir*9)+' '+y+' '+x+' '+y,'#006848',3.4);
        withPose(x-dir*6,y+h*.34,-dir*19,1,()=>dot(ctx,0,0,h*.29,'#006f47',3.2))
      });
      withPose(mx,earth,0,.91,()=>{
        for(const d of [-1,1])withPose(11*d,-2,d*-16,1,()=>dot(ctx,0,0,14,'#c2eb50',4.6))
      })
    }else if(m===2){
      const mx=row.reduce((s,a)=>s+a.x,0)/row.length;
      const my=max(...row.map(a=>a.y))+.65*h;
      const knotX=bunny.x+(mx>bunny.x?24:-24);
      const knotY=bunny.y+17;
      stroke(ctx,'M'+mx+' '+my+'Q'+mx+' '+(my+18)+' '+knotX+' '+knotY,'#57345d96',1.7);
      row.forEach(a=>stroke(ctx,'M'+a.x+' '+(a.y+h*.36)+' L'+mx+' '+my,'#64316387',1));
      dot(ctx,mx,my,3.5,'#ffec80')
    }
    row.forEach(({x,y,width:w,index},i)=>{
      const fresh=index>changedFrom&&sec-state.change<.6&&!reduce.matches;
      const active=group||state.highlight===index;
      const pop=fresh?sin(PI*clamp((sec-state.change-.018*i)*2.6)):0;
      const leap=sin(PI*clamp((victory-.025*i)*1.48));
      const play=pulse(x,y,54);
      const tilt=(m===0?8:m===1?11:6)*bob(i+j);
      if(active){
        dot(ctx,x,y,w*.62,white);dot(ctx,x,y,w*.56,gold)
      }
      y-=pop*3+leap*6+play*13;
      let a=tilt+(m===1?leap*37:m===0?-leap*17:leap*9)+play*(m===1?108:-24);
      const hues=[[0,-46,23,-92],[0,47,-61,86],[0,57,212,293]][m];
      const color=hues[(j+state.round)%4]+(i>=5?9:0);
      const f=state.bloom;
      if(m===1&&f&&!reduce.matches&&index>f.base&&index<=f.base+f.amount){
        const local=index-1-f.base;
        const progress=ease((sec-f.time-.018*local)/.41);
        x+=(R-154.8+34.4*local-x)*(1-progress);
        y+=(boxes.vine.y+4-y)*(1-progress)-sin(progress*PI)*32;
        a+=progress*90
      }
      pic(modes[m],x,y,w*(1+.07*pop+.065*leap+.11*play),a,color,1+.035*bob(i));
      if(active||pop>.5||play>.3)twinkle(x+9,y-11,i,.72)
    })
  });
  if(held('pile'))place(spark,gesture.x,gesture.y,0,1)
}
function finale(){
  if(!state.won||reduce.matches)return;
  const m=state.mode,b=boxes.friend,p=boxes.pile;
  const k=clamp((sec-wonAt)/2.03),enter=ease(k*2.55);
  const dx=(wide?1:-1)*min(105,p.w*.28)*sin(k*PI*2);
  const x=b.x+(R-b.x+dx)*enter;
  const y=b.y+(p.y-b.y)*enter;
  if(m===0){
    const fy=y+24*cos(k*PI*3);
    splash(x-25,fy-38,1.8);
    for(let j=0;j<9;j++)drop(x+(j-4)*21*k,fy-34-(1-abs(4-j)/7)*112*sin(k*PI),j*21-82,1.05);
    pic('whale',x,fy,162+sin(PI*k)*27,-9+18*sin(PI*k*3))
  }else if(m===1){
    const by=y+sin(k*PI*5)*p.h*.26;
    for(let i=1;i<7;i++)place(prizeStar,x+sin(i)*i*12,by+cos(i)*i*9,i*36,.86);
    pic('bee',x,by,116+22*cos(PI*k),cos(PI*k*5)*21)
  }else{
    const air=basket();
    if(!wide)place(cloud[turn(1)],air.x,air.y+50,0,1.06);
    pic('rabbit',air.x,air.y,wide?89:108,11*sin(k*PI*3))
  }
}
function fishTray(id,x,y,s){
  const ten=id==='ten',five=id==='five',k=ten?10:five?5:1;
  const angle=ten?-2:five?2:-3;
  withPose(x,y,angle+1.4*bob(k),1,()=>{
    const w=ten?134:five?108:84;
    place(tile(w,100,ten?'#ffda42':five?'#b5ffcd':white,25,turn(k),true),0,0,0,1,6,.25,s);
    for(let j=0;j<k;j++){
      const dx=ten?(j%5-2)*22:five?(j<3?(j-1)*26:(j-3.5)*26):0;
      const dy=ten?(j<5?-23:-3):five?(j<3?-24:-3):-13;
      pic('fish',dx,s*(dy+bob(j)*1.5),ten?21:five?24:44,5*bob(j),ten&&j<5?-39:0,s)
    }
    label(k,0,s*26,28*s,ink)
  })
}
function releaseTrail(){
  const g=held('pile')&&canSweepAway()?gesture:null,burst=state.scatter;
  if(g&&g.y-g.y0>16){
    const d=takeAway(g);
    stroke(ctx,'M'+g.x0+' '+g.y0+' L'+g.x+' '+g.y,white,4,[2,10]);
    if(!d)return
  }else if(!burst||sec-burst.at>.68)return;
  const q=g&&takeAway(g)?g:burst;
  if(!q)return;
  const k=q===g?0:clamp((sec-q.at)/.68);
  const x=min(W-44,max(44,q.x)),y=min(H-band-24,max(135,q.y-48));
  ctx.save();ctx.globalAlpha=clamp(2-2*k);
  if(k&&!reduce.matches){
    for(let i=0;i<14;i++){
      const a=(i+.3)*TAU/14;
      const radius=(34+i%4*11)*ease(k);
      const xx=x+cos(a)*radius,yy=y+sin(a)*radius+18*k*k;
      if(state.mode===0)drop(xx,yy,i*26,.78);
      else place(scraps[i%6],xx,yy,i*39+k*240,.94)
    }
  }
  withPose(x,y-(reduce.matches?0:22*k),0,1,()=>{
    place(tile(72,42,gold,20,2),0,0,0,1,4);
    label('−'+(q===g?takeAway(g):q.amount),0,0,25,navy)
  });
  ctx.restore()
}
function flowersInFlight(){
  const f=state.bloom;
  return state.mode===1&&f&&!reduce.matches&&sec-f.time<.41+.018*(f.amount-1)
}
function tools(){
  let m=state.mode,b=boxes[['ten','vine','pump'][m]],y=b.y;
  const z=min(1,(band-24)/111);
  let hint=state.tip||(state.won?'잘했어!':state.value===state.target?['고래를 톡!','벌을 톡!','토끼를 톡!'][m]:state.value>state.target?'아래로 쓱!  또는  ↶ 하나씩':hints[m]);

  if(state.value===state.target&&!state.tip&&(!state.won||wide&&m===2))hint='';
  const hintY=H-band+10;
  if(!flowersInFlight())label(hint,R,hintY,19,navy,330,5);
  if(!m){
    for(let id of ['ten','five','one']){
      const q=boxes[id],drag=held(id);
      if(!drag)fishTray(id,q.x,q.y+2+bob(q.x)*3,z);
      else {
        place(tile(q.w-17,89,'#99effa',28,0,true),q.x,q.y,0,1,2,.2,z);
        fishTray(id,max(q.w/2,min(W-q.w/2,gesture.x)),max(55,gesture.y-26),1.05*z)
      }
    }
  }else if(m===1){
    const v=held('vine')?gesture.amount:0;
    place(tile(352,94,'#fff7cf',32,turn(1),true),R,y+4,0,1,4,.24,z);
    const x=R-153;
    stroke(ctx,'M'+x+' '+(y+14)+'q72 11 153 0t153 0','#44a354',4);
    for(let i=0;i<10;i++){
      const u=R-154.8+i*34.4;
      const vy=y+3+z*4*sin(i*.7+t);
      if(v>i)pic('flower',u,vy,30,6*bob(i),i>4?40:0);
      else{
        withPose(u,vy,0,z,()=>{
          dot(ctx,-5,7,8,'#35aa4d',5);dot(ctx,5,6,7,'#73c347',5);
          dot(ctx,0,-4,9,'#ff9db1',11);
          stroke(ctx,'M-4 -10L-5 -7',white,2.4)
        })
      }
    }
    if(held('vine')&&gesture.begun)twinkle(gesture.x,y-15,4,2.7);
    else withPose(R-111+20*sin(t*2),y+28*z,0,z,()=>{
      stroke(ctx,'M-31 0H31M24 -5L31 0L24 5',ink,3)
    })
  }else{
    for(const id of ['bundle','pump']){
      const q=boxes[id],big=id==='bundle';
      const resting=!big&&held(id)&&(gesture.amount===5||state.value===40);
      const squash=resting?.94:held(id)?.71+.12*sin(t*20):1+.033*bob(2);
      place(tile(163,96,big?'#ffdc40':'#fff4ce',32,turn(big?1:2),true),q.x,y+3,0,1,5,.24,z);
      pic('pump',q.x-34,y+3+32*z*(1-squash),(big?77:61)*z,-2,big?0:65,squash);
      label(big?'+10':'+1',q.x+39,y-5,27,ink,65);
      label(big?'한 묶음':resting?'손 떼기':'꾹!',q.x+39,y+17,15,navy,62);
      if(held(id))twinkle(q.x+9,y-15,1,1.55)
    }
  }
}
function confetti(start,duration){
  const a=(sec-start)/duration;if(a<0||a>1||reduce.matches)return;
  for(let i=0;i<46;i++){
    const x=W*.5+sin(i*120.4)*W*.67*a;
    const y=H*.42-(.3+.55*abs(cos(i*2.91)))*H*sin(a*PI)+H*.71*a*a;
    if(y<95)continue;
    place(scraps[i%6],x,y,a*870+i*171,.5+.44*cos(i*20+a*11),1,.23,1)
  }
}
const stories=['함께 떠나요','노래하는 새','양이 놀러 왔어','초록 우산','무지개 동산','달님과 낮잠','포근한 밤','구름 위로','다시 만난 친구들'];
function album(){
  const item=data.pictures[state.page],id=item.id,book=state.screen==='book',b=boxes.stick;
  const prize=data.prize;
  scenery(id%3,wide?H*.65:H*.64);
  if(!book)confetti(startedAt,1.32);
  roundIcon(book?'back':'home');roundIcon('sound');
  const main=book?'내 그림책':prize.repeat&&prize.amount===10?'10개 성공!':prize.amount===10?(prize.stage?'두 섬 완성!':'31~40 열림!'):prize.amount+'개 성공!';
  if(book&&boxes.concert)concertTitle();
  else label(main,L,46,26,navy,190,7);
  const y0=wide?H*.57:(b.y-b.h/2+78)*.5;
  if(!book)parcelToy();
  else if(boxes.parade)paradeDraw();
  else{
    const z=wide?1:min(1,(b.y-b.h/2-90)/160);
    withPose(L,y0,0,z,()=>{
      pic('rainbow',0,-9+4*bob(),122,5*bob(2));
      if(!coverVisitors()){
        pic('bee',-102,0+10*bob(),68,-6);
        pic('bird',104,-3+6*bob(1),68,7*bob())
      }
      twinkle(-67,-44,3);twinkle(76,19,0);
      label(data.pictures.length+'장 모았어!',0,60,20,navy,286,5)
    })
  }
  const {x,y,w,h}=b;
  const pageScale=reduce.matches?1:.86+.14*ease((sec-startedAt)*3.5);
  withPose(x,y,0,pageScale,()=>{
    place(tile(355,355,'#fe6555',20,0),1,4,-1,1,6,.3,h/355);
    place(tile(350,355,white,20,id%2,true),0,0,0,1,5,.25,h/355);
    label(stories[id],0,-h/2+29,22,ink);
    albumScene(id,h);storyStamp(item,h,book);
    item.dots.forEach(([u,v,j],i)=>{
      const a=albumDance(item.dots[i],i);
      const dx=(u-.5)*(w-42),dy=(v-.5)*(h-125)-9*a,angle=16*sin(i)+18*a;
      if(j===13)trainChick(dx,dy,35+9*a,angle,false,!!a);
      else if(j===14)withPose(dx,dy,angle,1,()=>trainIcon(0,0,45+10*a));
      else if(j===15)peekApple(dx,dy,34+9*a,0,false,angle);
      else if(j===16)withPose(dx,dy,angle,1,()=>jumpIcon(0,0,43+9*a));
      else if(j===17)withPose(dx,dy,angle,1,()=>popIcon(0,0,43+9*a));
      else if(j===18)withPose(dx,dy,angle,1,()=>cakeIcon(0,0,43+9*a));
      else if(j===31)withPose(dx,dy,angle,1,()=>capsuleIcon(0,0,45+9*a));
      else if(j===30)withPose(dx,dy,angle,1,()=>pondIcon(0,0,45+9*a));
      else if(j===29)withPose(dx,dy,angle,1,()=>pianoIcon(0,0,45+9*a));
      else if(j===28)withPose(dx,dy,angle,1,()=>fanIcon(0,0,46+9*a));
      else if(j===27)withPose(dx,dy,angle,1,()=>postIcon(0,0,46+9*a));
      else if(j===26)withPose(dx,dy,angle,1,()=>scoopIcon(0,0,46+9*a));
      else if(j===25)withPose(dx,dy,angle,1,()=>rainIcon(0,0,46+9*a));
      else if(j===24)withPose(dx,dy,angle,1,()=>beadsIcon(0,0,46+9*a));
      else if(j===23)withPose(dx,dy,angle,1,()=>pizzaIcon(0,0,46+9*a));
      else if(j===22)withPose(dx,dy,angle,1,()=>gardenIcon(0,0,46+9*a));
      else if(j===21)withPose(dx,dy,angle,1,()=>candyIcon(0,0,44+9*a));
      else if(j===20)withPose(dx,dy,angle,1,()=>acornIcon(0,0,44+9*a));
      else if(j===19)withPose(dx,dy,angle,1,()=>duckIcon(0,0,44+9*a));
      else if(j>=5)pic(rewards[j-5],dx,dy,39+11*a,angle);
      else place(stickers[j],dx,dy,angle,.77+.29*a,2);
      twinkle(dx+9,dy-8,i,.64+a);
      albumChime(item.dots[i],dx,dy,h)
    })
  });
  if(book){
    if(boxes.prev){roundIcon('prev');roundIcon('next')}
    place(tile(147,63,white,24,0),R,H-50,0,press('erase'));
    label((state.page+1)+' / '+data.pictures.length,R,H-63,16,navy);
    label('↶ 하나 떼기',R,H-38,17,ink,125)
  }else{
    const erase=boxes.erase,next=boxes.continue;
    place(tile(136,65,white,25,0),erase.x,erase.y,0,press('erase'),5);
    label('↶ 하나 떼기',erase.x,erase.y,17,ink,117);
    place(tile(195,67,gold,29,turn(0),true),next.x,next.y,bob(2),press('continue'),6);
    label(continueLabel(),next.x-11,next.y,22);
    withPose(next.x+72,next.y,0,1,()=>stroke(ctx,'M-5 -9L5 0L-5 9',ink,5))
  }
}
// Demonstrate the direction, never which quantity to pick.
function cue(){
  if(state.won||gesture||state.highlight||state.value>=state.target||reduce.matches)return;
  const age=sec-max(startedAt,state.change);
  if(age<1.6)return;
  const phase=(age-1.6)%5;
  if(phase>1.75)return;
  const k=phase/1.75,m=state.mode;
  ctx.save();ctx.globalAlpha=.83*sin(PI*k);
  let x=R,y=H-band+2;
  if(m===0){
    const b=boxes.friend;
    const destX=wide?b.x+30:R+48,destY=wide?b.y+48:y-62;
    const a=Math.atan2(destY-y,destX-x)*180/PI;
    withPose(x+(destX-x)*k,y+(destY-y)*k,a,1,()=>{
      const arrow='M-18 0H12L3 -9M12 0L3 9';
      stroke(ctx,arrow,white,11);stroke(ctx,arrow,coral,6)
    })
  }else{
    x+=m===1?306*(k-.5):58;y=H-band/2+9;
    const a=16+5*cos(k*PI*4);
    const circle=pathOf(oval(x,y,a));
    stroke(ctx,circle,white,7);stroke(ctx,circle,navy,3);
    dot(ctx,x,y,6,white)
  }
  ctx.restore()
}
function render(){
  ctx.setTransform(px,0,0,px,0,0);ctx.lineJoin=ctx.lineCap='round';
  if(state.screen==='home')islandHome();
  else if(state.screen==='play'){
    if(state.mode===21)capsulePlay();
    else if(state.mode===20)pondPlay();
    else if(state.mode===19)pianoPlay();
    else if(state.mode===18)fanPlay();
    else if(state.mode===17)postPlay();
    else if(state.mode===16)scoopPlay();
    else if(state.mode===15)rainPlay();
    else if(state.mode===14)beadsPlay();
    else if(state.mode===13)pizzaPlay();
    else if(state.mode===12)gardenPlay();
    else if(state.mode===11)candyPlay();
    else if(state.mode===10)acornPlay();
    else if(state.mode===9)duckPlay();
    else if(state.mode===8)cakePlay();
    else if(state.mode===7)popScene();
    else if(state.mode===6)jumpScene();
    else if(state.mode===5)peekScene();
    else if(state.mode===4)trainScene();
    else if(state.mode===3){
      starsScene();if(state.won)confetti(wonAt,1.6);else spray()
    }else{
      backdrop();
      if(state.won)confetti(wonAt,1.8);
      // A flower leaving the vine must stay above its paper tray.
      const flyingFlowers=flowersInFlight();
      if(flyingFlowers)tools();
      drawPile();hero();finale();spray();
      if(state.won&&wide&&state.mode===2&&!reduce.matches){
        const b=boxes.friend;
        place(tile(154,62,gold,22,1,true),b.x,b.y+64,0,1,4);
        label(state.target+'개 성공!',b.x,b.y+64,23,ink,134)
      }else countLabel();
      if(!flyingFlowers)tools();
      cue();releaseTrail()
    }
    // Brief sparkle on the edges, away from the count and the controls.
    if(state.surprise&&!reduce.matches){
      const u=clamp((sec-state.surprise)/.76);
      if(u<1)for(const side of [-1,1])for(let i=0;i<8;i++){
        const x=L+side*(176-26*sin(PI*u+i)),y=98+(H-136)*(i+.5)/8-43*sin(PI*u);
        place(i%3?scraps[(i+1)%6]:prizeStar,x,y,30*i+210*u,1.4*sin(PI*u),2)
      }
    }
    header()
  }else{album();if(state.screen==='gift')finalePaint()}
  if(data.theme===2&&!(state.screen==='play'&&[3,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21].includes(state.mode))){
    for(let i=0;i<14;i++)twinkle((i%2?W-17:17)+7*bob(i),H*(.11+.86*((i*.527)%1)),i*3.2,.9)
  }
  glitterPaint();
  if(!storageOK)label('이 기기엔 저장이 안 돼요',W/2,12,14,coral,300,4)
}
function animate(ms){
  if(ms-lastFrame>=(reduce.matches?65:1000/48)){
    lastFrame=ms;sec=ms/1000;t=reduce.matches?0:sec;
    if(state.tip&&sec>untilTip){state.tip='';info()}
    render();frameTick++
  }
  requestAnimationFrame(animate)
}
loaded.then(()=>{
  ready=true;el('p').remove();advance();
  if(data.prize){state.page=data.prize.index;state.mode=data.prize.mode;switchTo('gift')}
  else switchTo('home');
  requestAnimationFrame(animate)
}).catch(e=>{console.error(e);if(el('p'))el('p').textContent='그림을 다시 열어 주세요'})

// One invitation at a time. The enclosing card and its hit box stay put.
function invitation(){
  if(reduce.matches||gesture||data.prize)return null;
  const age=sec-startedAt-2;
  if(age<0||age%3>.88)return null;
  const choices=suggestions(true);
  const u=age%3/.88;
  return {i:choices[floor(age/3)%choices.length],rise:sin(PI*u)**2}
}

// The page has already been earned. The parcel is a toy, never a gate.
function openParcel(){
  const at=now();
  if(!state.unwrapped){
    state.unwrapped=at;
    $('#parcel').ariaLabel='친구를 다시 톡!';
    sound.fx('tear');
    sound.queue(data.prize.repeat?'stick':'gift')
  }else if(at-state.unwrapped>=.72){
    state.parcelHop=at;
    sound.fx('chime',data.pictures[state.page].id)
  }
}
function parcelHalf(side,color){
  const glue=state.theme===2;
  return memo('parcel'+color+glue+side,()=>{
    const edge=[[76,0],[84,8],[77,16],[85,23],[75,30],[82,38],[76,44],[84,52],[75,60],[80,68],[75,78]];
    const path=[[0,0],...edge.map(([x,y])=>[side<0?x:160-x,y]),[5,78],[4,23],[0,23]];
    return cut(85,78,path,color,.84,1.7,p=>{
      p.fillStyle='#84214748';p.fillRect(0,19,85,7);
      p.fillStyle=gold;p.fillRect(64,0,24,78);
      p.fillStyle='#fff3a6';p.fillRect(67,0,3,78);
      seam(p,'M8 5H60 M11 30V71H58',cream,1.5);
      for(let j=0;j<3;j++)for(let k=0;k<2;k++)dot(p,21+j*16,37+k*21+j%2*7,3.7,cream);
      if(glue)pearl(p,85,78,true)
    })
  })
}
function parcelToy(){
  const b=boxes.parcel,prize=data.prize,id=data.pictures[state.page].id;
  const age=sec-state.unwrapped,open=!!state.unwrapped;
  const k=open?(reduce.matches?1:clamp(age/.72)):0;
  const pulling=!open&&held('parcel')&&!reduce.matches;
  const tug=pulling?parcelPull(gesture):open?state.parcelTug*(1-ease(k)):0;
  const encore=state.parcelHop&&!reduce.matches?sin(PI*clamp((sec-state.parcelHop)/.54)):0;
  const split=ease(k),z=min(1.16,b.h/150),color=['#ed3568','#7e47ed','#0783d6','#e34034'][(id-1)%4];
  withPose(b.x,b.y-9*z,0,z,()=>{
    if(open||tug){
      const hop=sin(PI*k)+encore;
      withPose(0,-4-14*hop+3*bob(id),-8*hop+18*encore,press('parcel')*(.55+.45*split+.13*hop),()=>{
        const name=rewards[id-1];
        const image=art[name];
        pic(name,0,0,min(134,91*image.width/image.height),4*bob(2));
      });
      if(open)for(let i=0;i<8;i++){
        const a=i*TAU/8;
        const r=1+hop*.33;
        place(i%2?prizeStar:heartChip,cos(a)*92*r,sin(a)*39*r,15*bob(i),.72+.36*hop)
      }
    }
    if(k<1){
      ctx.save();ctx.globalAlpha=clamp((1-k)*3);
      withPose(0,6+2*bob(1),pulling?4*tug:2*bob(1),press('parcel'),()=>{
        for(const d of [-1,1]){
          const spread=37.5+78*split+26*tug;
          withPose(d*spread,32*k*k,d*(27*split+12*tug),1,()=>{
            ctx.scale(-d,1);
            place(parcelHalf(d,color),0,0,0,1,5);
            // Each loop and ribbon end belongs to one half of the paper.
            const loop=memo('bow'+state.theme,()=>cut(43,29,[[39,26],[7,25],[0,15],[3,4],[15,0],[30,8]],gold,.7,1.25,p=>{
              stroke(p,'M34 21Q8 -3 8 15Q9 22 34 21','#f39916',3);
              if(state.theme===2)pearl(p,43,29,true)
            }));
            place(loop,17,-44,-4+3*bob(1),1,3)
          })
        }
        if(!tug&&k===0)place(heartChip,0,-37,0,1.17,2)
      });
      ctx.restore()
    }
    if(!open){twinkle(-101,-21,3,1.5);twinkle(106,9,0,1.4)}
    label(open?(prize.amount===10?'톡톡! 폭죽 팡!':prize.repeat?'더 꾸며 볼까?':'새 그림이 왔어!'):'선물을 톡!',0,66,19,navy,240,5)
  });
  if(open)confetti(state.parcelHop||state.unwrapped,.96)
}
function parcelPull(g){
  return g&&!reduce.matches?clamp(Math.hypot(g.x-g.x0,g.y-g.y0)/92):0
}

// The chest is a shortcut to a toy. It never grants a prize or draws a number.
function shelfTools(){
  const b=boxes.surprise,next=boxes.flip,dir=state.shelf===pageCount-1?-1:1;
  withPose(b.x,b.y,0,press('surprise'),()=>{
    place(tile(166,68,'#842f96',23,0),0,5,0,1,3);
    place(tile(166,68,'#aa41bf',23,turn(1),true),0,0,0,1,3);
    const guest=held('surprise')?gesture.guest:chestGuest();
    const lift=guest?.lift||0;
    const wiggle=guest||reduce.matches?0:sin(PI*clamp((t%3.8-.3)*1.8));
    withPose(-46,2,5*bob(1)-8*wiggle,.88,()=>{
      if(lift){
        place(tile(55,18,gold,7,1),-8*lift,-10-16*lift,-26*lift,1,2);
        withPose(0,5-24*lift,9*guest.tilt,.74*lift,()=>friendStamp(guest.i,0))
      }
      place(tile(51,33,'#ff8f0c',8,0),0,6+6*lift,0,1,3);
      if(!lift)place(tile(55,18,gold,7,1),0,-10-6*wiggle,-6*wiggle,1,2);
      place(heartChip,0,1-3*wiggle+10*lift,0,1,2);
      twinkle(23,-19-5*wiggle,3,1.13)
    });
    label('깜짝 놀이',23,0,21,white,91)
  });
  withPose(next.x,next.y,0,press('flip'),()=>{
    place(tile(166,68,'#005692',23,0),0,5,0,1,3);
    place(tile(166,68,'#0078ab',23,turn(0),true),0,0,0,1,3);
    label(dir<0?'처음으로':'더 보기',-16*dir,-6,23,white,93);
    for(let i=0;i<pageCount;i++){
      const on=state.shelf===i;
      dot(ctx,(i-(pageCount-1)/2)*16-16*dir,16,on?5:3.3,on?gold:'#aed8e9')
    }
    const arrow=memo('flipArrow',()=>cut(36,38,[[0,12],[15,12],[15,0],[36,19],[15,38],[15,26],[0,26]],gold,.53,1.65));
    withPose(dir*(49+3*bob(3)),0,0,1,()=>{ctx.scale(dir,1);place(arrow,0,0,0,1,2)})
  })
}

// A folded plane in the illustration. Its whole touch area stays in the
// free sky. It never takes input from the cards, progress or utility buttons.
function planePose(clock=sec){
  if(reduce.matches||state.screen!=='home')return null;
  const age=clock-startedAt-2.2;
  if(age<0)return null;
  const u=(age%12)/6.2;
  if(u>1)return null;
  const h=(wide?H:topY)-86,z=min(1,h/297);
  // Turn back over the pink cloud before a full-size finger can reach
  // the reader. The same route drives the drawing and the touch square.
  const r=planeRadius(),edge=L-max(46,55*z)-r;
  const start=max(48,54*z),x=start+(edge-start)*sin(PI*u);
  // Tablets have smaller logical tap squares. Make room for the pilot's
  // antennae while the plane banks under the first letter.
  const y=max(titleRow().bottom+max(r,47*z)+1,86+h*.68-z*(92+7*sin(u*TAU*2)));
  return {x,y,z,u}
}
function planeRadius(){return max(20,38.5/scale)}
function planeArea(p){
  const r=planeRadius();
  return {x:p.x,y:p.y,r}
}
function catchPlane(x,y){
  const p=planePose();
  if(!p)return false;
  const a=planeArea(p);
  if(abs(x-a.x)>a.r||abs(y-a.y)>a.r)return false;
  state.plane={at:now(),opened:startedAt,x:p.x,y:p.y};
  sound.fx('glide');return true
}
function flyPlane(p){
  const last=state.plane,age=last?.opened===startedAt?sec-last.at:9;
  if(reduce.matches)return;
  if(age<.84)for(let j=0;j<13;j++){
    const v=clamp(age/.84),q=j*TAU/13,r=(38+6*(j%4))*ease(v);
    place(j%3?scraps[j%6]:prizeStar,last.x+cos(q)*r,last.y+sin(q)*r*.73+v*v*25,
      j*33+v*204,1.32*sin(PI*v),1)
  }
  if(!p)return;
  const {x,y,z,u}=p,k=clamp(age/.72),spin=k*k*(3-2*k);
  const lift=sin(k*PI),a=-5-7*cos(u*TAU*2)-360*spin;
  const wing=memo('paper-flight',()=>cut(88,38,[[0,0],[88,13],[18,38],[22,22]],
    '#ff2163',.64,1.75,g=>{
      g.fillStyle='#b11768';g.fill(new Path2D('M22 22L88 13L18 38Z'));
      g.fillStyle='#ffbb00';g.fill(new Path2D('M2 1L87 13L16 13Z'));
      seam(g,'M12 6L63 12',cream,1.6,[4,4])
    }));
  const fold=memo('paper-flight-fold',()=>cut(85,26,[[0,2],[85,0],[26,26]],
    '#ff5832',.6,1.36,g=>{
      stroke(g,'M17 4L67 2',gold,5);dot(g,27,11,4,white)
    }));
  // The bee boards the plane on the way out and hops off on its return.
  // Keep its face visible even as the folded paper spins underneath.
  const board=ease(min(u,1-u)*7),bank=clamp((u-.44)/.12);
  const direction=cos(PI*bank),cruise=y+8*z+3*z*sin(TAU*u*2);
  const hx=L-145*z,hy=86+((wide?H:topY)-86)*.68+z*(-64+bob(1)*9);
  const bx=hx+(x-5*z*direction-hx)*board;
  const by=hy+(cruise-z*(25+9*lift)-hy)*board-13*z*sin(PI*board);
  withPose(x,cruise-9*z*lift,0,z,()=>{
    const facing=direction<0?-1:1,turning=1-abs(direction);
    ctx.scale(facing,1);
    ctx.globalAlpha=clamp(10*min(u,1-u))*abs(direction);
    for(let i=0;i<5;i++){
      if((facing>0?x:L-46-x)<z*(51+i*12))break;
      place(i%2?prizeStar:spark,-48-i*12,5*sin(7*t-i),20*i,.78-.12*i,1)
    }
    ctx.globalAlpha=clamp(10*min(u,1-u));
    const paper=()=>{
      place(wing,0,0,0,1,4);
      place(fold,1,7,0,1,4,.24,.93+.09*sin(t*8))
    };
    ctx.scale(1-.39*turning,1);
    if(turning){
      ctx.save();ctx.scale(-1,1);ctx.globalAlpha=turning;
      withPose(-14*turning,0,a,.85+.25*lift,paper);ctx.restore()
    }
    withPose(-14*turning,0,a,.85+.25*lift,paper);
    if(turning)place(prizeStar,0,5,0,turning*1.32,1)
  });
  withPose(bx,by,-8*(1-board)+8*bob()-26*lift,z,()=>{
    if(direction>0&&board>.5)ctx.scale(-1,1);
    pic('bee',0,0,58-14*board)
  })
}
