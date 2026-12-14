'use strict';
// Two sliders thread a ten or a single. Slide further to dye the new beads.
// A string is a musical toy on its own. Brushing it never changes the count.
function beadsLayout(){
  const h=wide?H-180:min(212,128+.43*(H-622));
  const top=wide?0:180+h,strip=min(129,96+.18*(H-top-310));
  hot('target','모을 구슬 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','아기 곰을 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('beadsBow','리본 색 바꾸기',L-146,135+h,90,90);
  hot('count','같이 세기',L,135+h,196,90);
  hot('minus','구슬 한 알 빼기',L+146,135+h,90,90);
  hot('beadsTen','옆으로 밀거나 톡! 구슬 열 알 꿰기',R-94,top+strip/2,184,strip);
  hot('beadsOne','옆으로 밀거나 톡! 구슬 한 알 꿰기',R+94,top+strip/2,184,strip);
  hot('beadsTray','구슬을 쓸어 색을 바꾸며 연주해 봐',R,(H+top+strip)/2,380,H-top-strip)
}

const beadsPalette=['#ff2267','#ff9912','#02bc8a','#129afa','#a951ed'];
const beadsDyes=[],beadsStarts=[],beadsPlucks=[],beadsRings=new Map();
let beadsRibbon=0,beadsTied=-1;
function beadsTrim(n=state.value){
  for(const a of [beadsDyes,beadsStarts,beadsPlucks])a.length=min(a.length,n);
  for(const [mark,timer] of beadsRings)if(mark>n){
    clearTimeout(timer);beadsRings.delete(mark)
  }
}
function beadsReset(){
  beadsTrim(0);beadsRibbon=0;beadsTied=-1
}
function beadsHue(i,offset=0){
  return (i+floor(i/10)+state.round+5+offset)%5
}
function beadsPitch(){return min(89,(boxes.beadsTray.h-49)/4)}
function beadsBrush(g){
  const row=min(3,max(0,floor(2+(g.y-boxes.beadsTray.y+22)/beadsPitch())));
  const col=min(9,max(0,Math.round(4.5+(g.x-R+(g.x<R?14:-14))/32)));
  if(g.row===row&&g.col===col)return;
  // Interpolate skipped notes on fast sweeps. Dye each crossed bead once
  // per stroke so that lifting or reversing never erases the child's work.
  const at=now(),from=g.row===row?g.col:col;
  for(let j=min(from,col);j<=max(from,col);j++){
    const i=row*10+j;
    if(i>=state.value||g.dyed.has(i))continue;
    g.dyed.add(i);
    beadsDyes[i]=((beadsDyes[i]??beadsHue(i))+1)%5;
    beadsPlucks[i]=at+.018*abs(j-from)
  }
  g.col=col;g.row=row;
  if(at-(g.noteAt??-1)>.05){sound.fx('chime',col+1);g.noteAt=at}
}
function beadsStart(g){
  if(g.id==='beadsBow'){
    beadsRibbon=(beadsRibbon+1)%5;beadsTied=now();
    sound.fx('chime',[1,3,5,8,6][beadsRibbon]);return
  }
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='beadsTray'){g.dyed=new Set();beadsBrush(g);return}
  g.slide=0;g.dye=0;g.swept=false;g.cancelled=false;
  sound.fx('paper')
}
function beadsMove(g){
  if(g.id==='beadsBow')return;
  if(g.id==='beadsTray'){beadsBrush(g);return}
  // Match the painted rail in game coordinates on phones and tablets.
  // A small wobble is a tap. Once sliding, only a return to centre or
  // a deliberate vertical detour cancels. No dead strip before the end.
  const dx=g.x-g.x0,x=abs(dx),y=abs(g.y-g.y0);
  g.slide=max(-41,min(41,dx));
  if(x>16||y>=22)g.swept=true;
  g.cancelled=g.swept&&(x<16||y>=22&&y>=x);
  const dye=g.cancelled||x<22?0:1+floor((abs(g.slide)-22)/5);
  if(dye&&dye!==g.dye)sound.fx('chime',dye*2);
  g.dye=dye
}
function beadsAction(g){
  if(g.id==='beadsTray'||g.id==='beadsBow'||g.cancelled)return;
  const old=state.value,n=old+(g.id==='beadsTen'?10:1);
  if(n>40){
    if(old===state.target){tip('아기 곰을 톡!');sound.queue('tapBear')}
    else if(old>state.target){tip('화살표로 덜어 봐!');sound.queue('less')}
    else{tip('한 알씩 꿰어 봐!');sound.queue('more')}
    return
  }
  change(n);
  for(let i=old;i<n;i++){
    const mark=i+1,delay=(i-old)*.022;
    beadsStarts[i]=reduce.matches?-1:state.change+delay;
    beadsDyes[i]=beadsHue(i,g.dye);
    if(mark%5||state.mute)continue;
    const ring=()=>{
      beadsRings.delete(mark);
      if(!document.hidden&&!state.won&&state.value>=mark)sound.fx(mark%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else beadsRings.set(mark,setTimeout(ring,1000*(delay+.19)))
  }
}

function beadsGem(hue){
  const glue=state.theme===2;
  return memo('bead-jewel'+hue+glue,()=>disk(48,beadsPalette[hue],p=>{
    stroke(p,'M2 29Q22 56 46 28','#6a0b785e',9);
    stroke(p,'M4 18Q15 -1 38 10','#fff6d64d',11);
    p.fillStyle='#fff7ca';
    p.fill(pathOf(hue%2?star(25,25,12):heart(25,23,10)));
    stroke(p,'M8 17Q10 11 17 9',white,4);
    dot(p,23,7,2,white);dot(p,37,31,2.3,white);
    if(glue)pearl(p,48,48,true)
  }))
}
function beadsKnot(hue){
  const glue=state.theme===2;
  return memo('bead-knot'+hue+glue,()=>cut(64,46,
    [[1,4],[8,0],[32,13],[56,0],[63,4],[62,26],[45,24],[56,41],
     [46,39],[41,46],[32,24],[22,46],[16,39],[6,42],[19,24],[2,28]],
    beadsPalette[hue],.65,1.5,p=>{
      stroke(p,'M11 11L32 18L53 11M21 29L32 18L44 29','#9a00435e',5);
      stroke(p,'M6 6L15 7M51 5L56 4',cream,3);
      dot(p,32,18,11,white);dot(p,32,18,9,gold);dot(p,30,15,3,white);
      if(glue)pearl(p,64,46,true)
    }))
}
function beadsIcon(x,y,w){
  withPose(x,y,6*bob(2),w/100,()=>{
    stroke(ctx,pathOf(oval(0,0,36)),white,7);
    for(let j=0;j<10;j++){
      const a=(j+.5)*TAU/10;
      place(beadsGem(j%5),36*sin(a),36*cos(a),5*bob(j),.425,4)
    }
    place(beadsKnot(0),0,0,10*bob(),.8,4);
    place(spark,31,-31,0,.9+.21*bob(2),1)
  })
}

// Fold without crossing: first compress each string into its own column,
// then pair their centres vertically, then bend through one complete turn.
// A gap in the middle stays free for the bow between the two groups of five.
function beadsString(r){
  const age=state.won?reduce.matches?5:max(0,sec-wonAt):0;
  const pitch=beadsPitch(),side=r%2?1:-1;
  const fold=ease((age-.22)/.27),pair=ease((age-.49)/.15);
  const u=clamp((age-.64)/.43),bend=u*u*(3-2*u);
  const cx=R+side*92*fold,cy=boxes.beadsTray.y-22+(r-1.5-side*.5*pair)*pitch;
  const step=32-16.7*fold,angle=TAU/10.9*bend;
  const radius=angle?(1-bend)*step/angle+bend*min(62,pitch*.68):0;
  const spin=reduce.matches?0:.19*sin(7*(age-1.07)+r*PI)*ease((age-1.07)/.22);
  const gap=angle?2*radius*sin(angle/2):step;
  function point(slot){
    if(!angle)return {x:cx+step*slot,y:cy+(1-fold)*(4-7*(slot/5.45)**2+1.2*bob(r))};
    const a=angle*slot+spin;
    return {x:cx+radius*sin(a),y:cy+radius*(cos(a)-.5*(1+cos(5.45*angle)))}
  }
  return {point,gap,fold,bend,age,cx,cy}
}
function beadsPieces(){
  const rows=[];
  for(let r=0;r*10<state.value;r++){
    const b=beadsString(r),row=[];
    let leading=1;
    for(let j=0;j<10&&r*10+j<state.value;j++){
      const i=r*10+j,pos=b.point(j-4.5+(j<5?-.45:.45));
      const start=beadsStarts[i],still=reduce.matches;
      // A second swipe can arrive before the first ten have all landed.
      const rise=still||start==null||start<0?1:min(leading,ease(max(sec-start,b.age)/.19));
      leading=rise;
      const pluck=still?0:sin(PI*clamp((sec-(beadsPlucks[i]??-1))/.38));
      const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:r===state.highlight/10-1);
      // The incoming string stretches from right to left. Earlier beads move
      // first, so the gap between neighbours can only grow while threading.
      const x=pos.x+(R+38+14.5*j-pos.x)*(1-rise);
      const y=pos.y-(1-b.fold)*(5*pluck+3*sin(PI*rise)+(lit&&!still?2:0));
      const width=(14.5+(b.gap-14.5)*rise)*.795;
      row.push({index:i+1,x,y,width,height:width,lit,hue:beadsDyes[i]??beadsHue(i),
        twist:5*bob(i)+220*(1-rise)+37*pluck,pluck,rise})
    }
    rows.push(row)
  }
  return rows
}
function beadsDraw(p){
  if(p.lit){
    dot(ctx,p.x,p.y,p.width*.62,'#9dff26');
    dot(ctx,p.x,p.y,p.width*.55,white)
  }
  place(beadsGem(p.hue),p.x,p.y,p.twist,p.width/48,4);
  const glint=max(p.pluck,sin(PI*p.rise));
  if(glint>.08)place(spark,p.x+p.width*.31,p.y-p.width*.33,11,glint*.72,1)
}
function beadsStrings(){
  const groups=beatRows(beadsPieces());
  for(let r=0;r<4;r++){
    const b=beadsString(r),row=groups[r]||[];
    if(!row.length&&b.fold>=1)continue;
    ctx.save();
    if(!row.length)ctx.globalAlpha=1-b.fold;
    const cord=new Path2D();
    for(let i=0;i<=44;i++){
      const p=b.point(10.9*(i/44-.5));cord.lineTo(p.x,p.y)
    }
    const lit=row.some(p=>p.lit);
    stroke(ctx,cord,lit?'#b3fb20':'#281760',b.gap*.22+2);
    stroke(ctx,cord,lit?'#ffffad':'#ffa728',b.gap*.15);
    stroke(ctx,cord,'#fff9bf',b.gap*.07,[4,5]);
    for(const d of [-1,1]){
      const end=b.point(d*5.45);
      if(b.bend<.98)stroke(ctx,'M'+end.x+' '+(end.y-6)+'v12',gold,4*(1-b.bend))
    }
    const mid=b.point(0),beat=reduce.matches?0:sin(PI*clamp((sec-beadsTied-.05*r)/.46));
    place(beadsKnot(beadsRibbon),mid.x,mid.y,6*bob(r)+beat*26,b.gap*.92/64,4);
    for(const p of row)beadsDraw(p);
    if(b.bend>.9){
      const s=b.gap*.057;
      place(spark,b.cx,b.cy,12*bob(r),s*(.58+.17*bob(r+1)),1)
    }
    ctx.restore()
  }
}

function beadsBear(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*8)):hop();
  withPose(a.x,a.y,-3+bob(2),min(1.08,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#7435af',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  const ear=memo('bead-ear',()=>disk(47,'#fff8e2',p=>{
    dot(p,23,23,15,'#f17f97');seam(p,pathOf(oval(23,23,19)),'#f0b16c')
  }));
  const face=memo('bead-bear',()=>cut(145,105,oval(72,52,72,52),'#fff8e2',.82,2,p=>{
    stroke(p,'M3 65Q73 130 142 60','#ffdc9c',12);
    seam(p,'M9 53C9 -6 133 -6 135 53','#efc289',1.5,[4,5]);
    dot(p,72,68,26,white,17);dot(p,72,63,10,ink,7);dot(p,69,61,3,white,2);
    stroke(p,'M72 65V71q5 10 14 2M72 71q-5 10 -14 2',ink,3.5)
  }));
  const beat=reduce.matches?0:sin(PI*clamp((sec-beadsTied)/.45));
  withPose(b.x,b.y,0,min(1.08,b.h/190)*press('friend'),()=>{
    withPose(0,-12-6*joy,3*bob(2)+6*beat,1,()=>{
      for(const d of [-1,1])place(ear,51*d,-43-4*joy,15*d,1,4);
      place(face,0,0,0,1,5);
      for(const d of [-1,1]){
        dot(ctx,48*d,13,11,'#ff9095',7);
        const x=31*d;
        if(state.won||(!reduce.matches&&t%3.4<.12))stroke(ctx,'M'+(x-8)+' 0q8 -15 16 0',ink,4.8);
        else{
          const look=gesture?.slide?gesture.slide*.085:0;
          dot(ctx,x+look,-3,6,ink,8);dot(ctx,x+look-2,-6,2.4,white)
        }
        if(done)place(heartChip,83*d,-11+5*bob(d),12*d,1.1)
      }
      place(beadsKnot(beadsRibbon),-36,-46,-20+26*beat,.85+.14*beat,4)
    });
    place(tile(172,38,done?gold:white,17,turn(1)),0,66,0,1,3);
    label(state.won?'팔찌 완성!':done?'아기 곰을 톡!':'다 모으면 톡!',0,66,20,ink,153)
  });
  withPose(boxes.beadsBow.x,boxes.count.y,4*bob(),press('beadsBow'),()=>{
    place(memo('bead-button',()=>disk(73,white,p=>seam(p,pathOf(oval(36,36,30)),'#a959ac',2))),0,0,0,1,4);
    place(beadsKnot(beadsRibbon),0,1,-7+34*beat,.91+.12*beat,4)
  });
  countLabel()
}
function beadsSlider(big){
  const id=big?'beadsTen':'beadsOne',b=boxes[id];
  const g=held(id)?gesture:null,slide=g?.slide||0;
  const hue=beadsHue(state.value,g?.dye||0);
  const z=min(1,(b.h-5)/94)*press(id);
  withPose(b.x,b.y,1.4*bob(big?1:2),z,()=>{
    place(tile(174,82,big?'#0852a2':'#c21464',34,turn(2),true),0,0,0,1,5);
    stroke(ctx,'M-63 0H63','#44175290',26);
    stroke(ctx,'M-61 0H61',cream,3,[5,4]);
    for(const d of [-1,1])withPose(61*d,0,0,d,()=>{
      stroke(ctx,'M-4 -8L5 0L-4 8',white,5)
    },1);
    const size=62+2*bob(1);
    // The moving spool is a control, not another bead on the bracelet.
    place(tile(66,57,beadsPalette[hue],20,turn(0)),slide,0,0,size/62,5);
    if(g?.cancelled){
      withPose(slide,0,0,1,()=>stroke(ctx,'M-9 -9L9 9M-9 9L9 -9',white,5))
    }else label(big?'+10':'+1',slide,0,30,white,54,3,ink)
  })
}
function beadsHelp(){
  if(gesture||state.won||state.highlight||state.tip||reduce.matches||state.value>state.target)return;
  const done=state.value===state.target;
  const age=sec-max(startedAt,state.impact)-(done?.6:1.46);
  if(age<0||age%4.2>1.52)return;
  const p=(age%4.2)/1.52,d=clamp((p-.15)/.64);
  const big=state.roomForTen&&age%8.4<4.2,b=done?boxes.friend:big?boxes.beadsTen:boxes.beadsOne;
  const x=b.x+(done?39:(big?1:-1)*(41*d));
  gardenHand(x,b.y+(done?7:13),-18,.72,p,done?.5+.5*cos(p*TAU*2):ease((p-.81)/.19))
}
function beadsPlay(){
  sky('#46d6ec');
  const b=boxes.beadsTray;
  for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.4)*W/4+17*bob(i),108+38*sin(i*2),5*bob(i),.9);
  for(let j=0;j<3;j++)ocean(['#ffad5b','#fe6499','#983fd2'][j],b.y-b.h/2-119+j*58,t,j);
  grainLayer();
  if(state.won)confetti(wonAt,1.64);
  beadsBear();
  if(!state.won){beadsSlider(true);beadsSlider(false)}
  else{
    const q=boxes.beadsTen;
    withPose(R,q.y,5*bob(),min(1,q.h/110),()=>{
      place(beadsKnot(beadsRibbon),0,0,4*bob(2),1.72,4);
      for(const d of [-1,1]){
        place(heartChip,91*d,-2+7*bob(d),18*d,1.48);
        place(spark,128*d,6+6*bob(2*d),13*d,.98)
      }
    })
  }
  place(tile(374,315,'#452588',24,turn(1),true),R,b.y-22,0,1,4,.25,(b.h-45)/315);
  beadsStrings();
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'아기 곰을 톡!':state.value>state.target?'화살표로 덜어 봐!':'구슬을 옆으로 쓱 밀어 봐!');
  place(tile(348,34,state.won?gold:white,15,turn(2)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,318);
  beadsHelp();spray()
}
