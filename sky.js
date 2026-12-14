'use strict';
// The sky is a keepsake, separate from the game and its progress.
const skyKey=key+'.sky';
state.daylight=0;
try{
  const saved=localStorage.getItem(skyKey);
  if(saved==='1'||saved==='2')state.daylight=Number(saved)
}catch{ /* Keep playing in memory when storage is unavailable. */ }

function sunPose(){
  const h=(wide?H:topY)-86,z=min(1,h/297);
  return {x:L+min(L-47,max(141,151*z)),y:max(titleCompact()?titleRow().bottom+46:137,86+h*.68-109*z),z:max(.81,z)}
}
function catchSun(x,y){
  if(state.screen!=='home')return false;
  const p=sunPose();
  if(abs(x-p.x)>45||abs(y-p.y)>45)return false;
  state.bump=null;
  skyPops.length=0;
  state.sunTap={at:now(),from:state.daylight};
  state.daylight=(state.daylight+1)%3;
  try{localStorage.setItem(skyKey,String(state.daylight))}catch{}
  sound.fx(['flower','chime','star'][state.daylight],[8,3,6][state.daylight]);
  return true
}

// The whale and the reader share one large target. The ordinary plane and
// the sky switch have already had first pick. Nothing is written to the save.
function catchTwilight(x,y){
  if(!state.daylight||state.screen!=='home')return false;
  const h=(wide?H:topY)-86,z=min(1,h/297);
  if(abs(x-L)>108*z||abs(y-(86+h*.68))>max(45,72*z))return false;
  state.bump.twilight=startedAt;
  if(state.daylight===1)sound.fx('glide');
  else{
    sound.fx('chime',1);
    sound.fx('star',x<L?3:8)
  }
  return true
}

// Local coordinates of the book. The cover art already has crescent eyes.
function twilightCover(age){
  const still=reduce.matches,night=state.daylight===2,glue=state.theme===2;
  if(age<0)return;
  const u=still?.44:age/1.32;
  if(!night){
    const wing=memo('valentine'+glue,()=>cut(80,48,[[0,2],[79,19],[15,47],[23,27]],'#ff8b4b',.65,1.9,p=>{
      p.fillStyle='#ffcf53';p.fill(new Path2D('M0 1L78 19L23 26Z'));
      p.fillStyle='#d3285e';p.fill(new Path2D('M23 26L78 19L15 47Z'));
      seam(p,'M9 8L62 18',white,1.6,[3,3]);
      if(glue)pearl(p,80,48,true)
    }));
    // The heart leaves the pages along a shallow arc below the sun.
    const path=f=>[6+136*(1-(1-f)**2),-6-23*sin(PI*f)+18*f];
    for(let i=6;i>0;i--){
      const f=u-.062*i;
      if(f<=0)continue;
      const [x,y]=path(f);
      place(i%2?spark:stickers[0],x,y+11*sin(13*f+i),26*sin(9*f),
        (i%2?1.12:.66)*sin(PI*u)**.6*(1-i*.09),2)
    }
    const [x,y]=path(u);
    withPose(x,y,-22+52*u,ease(min(u,1-u)*4),()=>{
      place(wing,0,0,0,1,4);
      place(stickers[0],-9,-6,9*sin(TAU*u),.86+.08*sin(4*PI*u),2);
      place(spark,-20,-19,170*u,.91)
    });
    return
  }
  const quilt=memo('star-quilt'+glue,()=>cut(127,62,
    [[1,1],[24,7],[59,10],[94,8],[125,0],[119,39],[102,51],[85,57],[53,62],[27,58],[14,48]],
    '#7040cf',.68,1.9,p=>{
      for(let i=0;i<5;i++){
        p.fillStyle=['#493bb4','#d353ba','#177fc6','#8245df','#eb5d9d'][i];
        p.fill(new Path2D('M'+(i*26-3)+' 0l26 0l-3 64l-20 0Z'))
      }
      stroke(p,'M0 4Q63 26 127 3','#74f0de',9);
      seam(p,'M1 9Q63 31 126 8M14 40Q59 75 118 33',cream,1.6,[3,3]);
      for(let i=0;i<5;i++){
        p.fillStyle=i%2?white:'#ffdf40';p.fill(pathOf(star(14+i*24,35-5*abs(2-i),i===2?12:7)))
      }
      if(glue)pearl(p,127,62,false)
    }));
  const fold=ease(min(u,1-u)*4.8);
  place(quilt,24,20+23*(1-fold),-3,fold,4,.3,fold*(1+.04*sin(4*PI*u)));
  for(let i=0;i<5;i++){
    const f=(1.5*u+i*.2)%1;
    place(i%2?spark:prizeStar,[-98,-60,-29,52,104][i],-40-36*f+9*cos(i*4),f*100,
      (i%2?1:1.44)*fold*sin(PI*f),1)
  }
}

// These paper toys live *behind* the island, only in the free sky. The
// plane and sun already had first pick. Leave the bee, tree and book alone.
const skyPops=[];
function skySpace(x,y){
  const bottom=wide?H:topY,h=bottom-86,z=min(1,h/297);
  if(x<0||x>=L*2||y<90||y>=bottom||titleKey(x,y)>=0)return false;
  return y<86+h*.68-99*z||x<L-186*z||x>L+120*z
}
function catchSkyPop(x,y){
  if(state.screen!=='home'||!state.daylight||!skySpace(x,y))return false;
  // Normalised positions also survive a turn from portrait to landscape.
  const u=x/(L*2),v=(y-90)/((wide?H:topY)-90),night=state.daylight===2;
  skyPops.push({u,v,night,at:now(),opened:startedAt});
  if(skyPops.length>3)skyPops.shift();
  const note=u<.33?1:u<.67?3:5;
  if(night){
    // Two wooden bars together. Keep the high note away from count cues.
    sound.fx('chime',note);sound.fx('star',note===1?3:8)
  }else sound.fx('garden',note);
  return true
}
function skyPopPaint(){
  if(!skyPops.length)return;
  const still=reduce.matches,bottom=wide?H:topY;
  while(skyPops.length&&(skyPops[0].opened!==startedAt||sec-skyPops[0].at>1.18))skyPops.shift();
  if(!skyPops.length)return;
  ctx.save();ctx.beginPath();ctx.rect(0,90,L*2,bottom-90);ctx.clip();
  for(const {u,v,night,at} of skyPops){
    const age=sec-at;
    if(age<0||still&&age>.62)continue;
    // Shorten only the outward rays near a seam. Keep the shapes whole
    // even beside the menu and below the sound button.
    const x=max(51,min(2*L-51,2*L*u)),y=max(117,min(bottom-44,90+(bottom-90)*v));
    if(night){
      const k=still?.36:clamp(age/1.12);
      // Stagger two rings. Each star trails a smaller paper glint.
      for(let i=0;i<12;i++){
        const f=clamp((k-(i%2)*.105)/.895);
        if(f===0||f===1)continue;
        const a=TAU*i/12+.19,r=i%2?38:67;
        const dx=cos(a)*min(r,cos(a)<0?x-13:2*L-x-13)*ease(f);
        const dy=sin(a)*min(r,sin(a)<0?y-103:(bottom-y-13)*.72)*ease(f);
        const lift=min(31,(bottom-y-13)*.28)*f*f;
        ctx.globalAlpha=clamp(4*(1-f));
        place(spark,x+dx*.68,y+dy*.68+lift,24*i,.45*sin(PI*f),1);
        place(i%2?spark:stickers[i%4?1:3],x+dx,y+dy+lift,i*31+f*126,
          (i%2?.88:.53)*sin(PI*f)**.45,2)
      }
      ctx.globalAlpha=1;
      place(prizeStar,x,y,-24+52*k,2.15*(1-ease(k)),2)
    }else{
      const glue=state.theme===2;
      const peach=memo('peach-heart'+glue,()=>cut(29,29,heart(14,13,13),'#ff864e',.53,1.45,p=>{
        dot(p,9,8,2.7,cream);dot(p,12,6,1,white);
        if(glue)pearl(p,29,29,true)
      }));
      const k=still?.4:clamp(age/.95);
      const cy=max(117,y-22*ease(k));
      for(let i=0;i<9;i++){
        const f=clamp(((still?.54:age)-i*.048)/.79);
        if(f===0||f===1)continue;
        const side=((i*5)%9)-4;
        const dx=side*min(12,((side<0?x:2*L-x)-20)/4)*ease(f)+6*sin(9*f+i);
        const dy=8+min(95,bottom-cy-22)*f*f,stamp=[peach,stickers[0],heartChip][i%3];
        place(stamp,x+dx,cy+dy,24*sin(8*f+i),(.64+i%3*.05)*sin(PI*f)**.5,2)
      }
      place(cloud[turn(1)],x,cy,6*sin(TAU*k),(.57+.19*sin(PI*k))*clamp(5*(1-k)),3)
    }
  }
  ctx.restore()
}

function sunsetLayer(base,night){
  const g=ctx.createLinearGradient(0,0,0,base);
  const colors=night?['#24207d','#4142c7','#7473f4','#c2a4ff']:['#ff6884','#ff8969','#ffbd72','#ffea92'];
  colors.forEach((c,i)=>g.addColorStop(i/3,c));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.globalAlpha=night?.32:.79;
  for(let i=0;i<(wide?6:4);i++){
    const x=(i%2?W-10:16)+sin(t*.68+i*3)*45+(i>3?(i%2?-1:1)*W*.42:0);
    place(cloud[turn(i)],x,base*(.29+i%4*.19)+8*bob(i),3*bob(i),.86+.25*cos(i),3)
  }
  ctx.restore();
  const sea=night?['#327bce','#304cbc','#362b93']:['#ff7956','#db3c89','#7131a8'];
  for(let i=0;i<3;i++)ocean(sea[i],base+i*min(91,(H-base)*.22),t,i);
  grainLayer();
  if(!night)return;
  // Fireflies hover over the book cliffs. Star trails stay behind the title.
  for(let j=0;j<38;j++){
    const x=W*((j*.618+.07)%1),y=base*(.11+.8*((j*.293+.17)%1));
    if(j%4)dot(ctx,x,y,1.28+.66*bob(j),cream);
    else twinkle(x,y,j*3,.85)
  }
  for(let j=0;j<8;j++){
    const x=L+(j%2?1:-1)*(L-32-j*7)+13*sin(t*1.28+j),y=base-22-14*j+14*cos(t*1.49+j*2);
    const r=2.5+1.18*bob(j);
    dot(ctx,x,y,3*r,'#eaff7040');dot(ctx,x,y,1.84*r,'#fffd863a');dot(ctx,x,y,r,'#fcff89')
  }
  if(reduce.matches)return;
  const age=sec-max(startedAt,state.sunTap?.at||0),u=clamp((age%4.5)/1.28);
  if(u<=0||u>=1)return;
  const tail=memo('comet-tail',()=>cut(80,18,[[0,10],[17,4],[79,0],[63,9],[36,15],[0,18]],
    '#ff93be',.58,1.1,p=>stroke(p,'M3 12Q24 9 73 4',gold,5)));
  withPose((2*L-48)*(1-u)+24,96+u*(base-121)+18*sin(PI*u),-22,1,()=>{
    ctx.globalAlpha=clamp(5*sin(PI*u));
    place(tail,40,-3,0,1,2);
    place(prizeStar,0,0,160*u,1.88,3);
    for(let i=0;i<4;i++)twinkle(45+i*19,7+6*sin(9*t+i),i,.78)
  })
}
// A round moon of its own, distinct from the little crescent on the book.
function fullMoon(){
  const glue=state.theme===2;
  const diskMoon=memo('full-moon'+glue,()=>disk(68,'#ffef9b',p=>{
    stroke(p,'M4 36Q13 78 62 49','#ffbf2b',10);
    for(const [x,y,r] of [[18,16,6],[27,9,2.6],[55,22,4],[48,53,5],[41,49,2]]){
      dot(p,x,y+1,r,cream);dot(p,x,y,r,'#ffd155')
    }
    if(glue)pearl(p,68,68,true)
  }));
  const blink=!reduce.matches&&t%3.2<.18;
  place(diskMoon,0,0,0,1,4);
  for(const d of [-1,1]){
    dot(ctx,d*19,5,6.2,'#ff9292',4.6);
    if(blink)stroke(ctx,'M'+(d*13-4)+' -3q4 6 8 0',ink,2.7);
    else{
      dot(ctx,d*13,-3,3,ink,4.6);
      dot(ctx,d*13-1,-5,1.15,white)
    }
  }
  stroke(ctx,'M-5 4q5 8 10 0',ink,2.7);
  place(prizeStar,-23,23,14*bob(1),1.15,2)
}
function islandSky(base){
  const layer=n=>{
    if(!n)return scenery(0,base);
    sunsetLayer(base,n===2);
    if(n===state.daylight)skyPopPaint()
  };
  const age=state.sunTap?sec-state.sunTap.at:9;
  if(age>=.61||reduce.matches){layer(state.daylight);return}
  const {x,y}=sunPose();
  const radius=34+Math.hypot(max(x,W-x),max(y,H-y))*ease(age/.61);
  layer(state.sunTap.from);
  ctx.save();
  ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.clip();layer(state.daylight);
  ctx.restore();
  ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.strokeStyle='#fff6d3b0';ctx.lineWidth=3;ctx.stroke()
}
function islandSun(){
  const {x,y,z}=sunPose(),phase=state.daylight;
  const u=state.sunTap&&!reduce.matches?clamp((sec-state.sunTap.at)/.72):1;
  const pulse=sin(PI*u);
  withPose(x,y+3*bob(2),6*bob(1)+19*pulse,z*(1+.07*pulse),()=>{
    if(phase===2)fullMoon();
    else{
      pic('sun',0,phase===1?-4:0,76,0,phase===1?-24:0);
      if(phase===1)place(cloud[turn(2)],1,21,2,.58,4)
    }
    if(u<1)for(let i=0;i<9;i++){
      const a=TAU*(i/9+.32*u),d=26+18*ease(u);
      place(i%2?spark:prizeStar,d*cos(a),d*sin(a),270*u,.86*pulse)
    }
    twinkle(26,-24,4,1.08)
  })
}

// A first crossing only. Nothing steals focus or delays the next choice.
function sailPose(){
  if(!state.sailing||state.screen!=='home'||!data.stage||reduce.matches)return null;
  const u=(sec-state.sailing)/1.5;
  if(u<0||u>=1)return null;
  const bottom=wide?H:topY,h=bottom-86;
  const z=min(1,h/290),sea=bottom-39*z;
  const x=L+(2*u-1)*(min(200,L)-54*z);
  return {x,y:sea+4*z*sin(4*PI*u),z,u}
}
function goldenBoat(){
  const p=sailPose();if(!p)return;
  const {x,y,z,u}=p,glue=state.theme===2;
  const hull=memo('gold-hull'+glue,()=>cut(92,30,[[0,0],[46,8],[92,0],[71,27],[21,29]],'#ffb000',.74,2,c=>{
    c.fillStyle='#ffdf32';c.fill(new Path2D('M0 0L45 7L22 28Z M92 0L45 7L71 27Z'));
    stroke(c,'M24 27L45 8L70 26','#fff492',2.5);
    seam(c,'M15 10L48 16L78 10','#d86517',1.5,[3,3]);
    if(glue)pearl(c,92,30,false)
  }));
  const sail=memo('gold-sail'+glue,()=>cut(60,46,[[0,45],[31,0],[60,45]],'#fff567',.67,2,c=>{
    c.fillStyle='#ff9b17';c.fill(new Path2D('M31 0L31 46L60 46Z'));
    stroke(c,'M10 37L27 11',white,3);
    if(glue)pearl(c,60,46,false)
  }));
  const alpha=clamp(min(u,1-u)*8);
  withPose(x,y,6*sin(u*4*PI),z*ease(alpha),()=>{
    for(let i=0;i<6;i++){
      const f=(u*5+i/6)%1;
      place(i%2?spark:prizeStar,-36-30*f,10-20*sin(f*PI),84*f,(1-f)*.85,1)
    }
    place(sail,0,-21,0,1,3);
    place(hull,0,5,0,1,4);
    place(heartChip,0,7,0,.78,1);
    stroke(ctx,'M-36 19 Q-22 13 -8 19T20 19T40 19',cream,3);
    place(spark,28,-24,150*u,1+.4*sin(u*PI*5))
  })
}
