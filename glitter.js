'use strict';
// Only deliberate strokes make dust. Keep the particles off the saved
// drawings and use the existing paper scraps without consuming random numbers.
const glitterTrail=[];
const netStroke=id=>id==='pondTen'||id==='pondOne';
const dialStroke=id=>id==='capsuleTen'||id==='capsuleOne';
const glitterSurfaces=new Set(['stick','vine','popBoard','duckBath','acornShelf',
  'capsuleTen','capsuleOne',
  'candyTray','gardenBed','pondTray','pondTen','pondOne','pianoTray','pianoTen','pianoOne','pianoMi','pianoSol','fanTray','fanTen','fanOne','postTray','scoopTen','scoopOne','scoopTray','rainTray','rainTen','rainOne','pizzaTray','pizzaTen','pizzaOne','beadsTen','beadsOne','beadsTray']);
function glitterReset(){glitterTrail.length=0}
function glitterMove(g){
  if(state.theme!==2||reduce.matches||g.stamp||!g.moved||!glitterSurfaces.has(g.id))return;
  const x=g.dustX??g.x0,y=g.dustY??g.y0,dx=g.x-x,dy=g.y-y;
  const d=Math.hypot(dx,dy);
  if(d<8)return;
  // Interpolate a quick flick, but never replay the same stationary point.
  const steps=min(36,floor(d/8)),at=now();
  for(let j=1;j<=steps;j++){
    const k=j/steps,i=(g.dustIndex??0)+j;
    const side=(i%2?1:-1)*(14+13*sin(3.7*i)**2);
    let u=x+k*dx,v=y+k*dy;
    // Split a straight pull down the label into two trails at its edges.
    if(['rainTen','rainOne','scoopTen','scoopOne'].includes(g.id)){
      const cx=boxes[g.id].x;
      if(abs(u-cx)<46)u=cx+(side>0?-46:46)
    }
    // Follow the paper arc above the number when a swipe crosses the fan.
    if(g.id==='fanTen'||g.id==='fanOne'){
      const b=boxes[g.id],z=fanScale(b),off=abs(u-b.x)/z;
      if(off<76&&abs(v-b.y)<36*z)v=min(v,b.y-(35-.0058*off*off)*z)
    }
    const net=netStroke(g.id),dial=dialStroke(g.id);
    if(net){
      const b=boxes[g.id],z=min(1.06,b.h/119);
      // Alternate sides of the mesh. Let the two trails fan out above the arrows.
      const spread=clamp((b.y-v-42*z)/(22*z));
      u=b.x+(side>0?1:-1)*((g.id==='pondTen'?47:43)+25*spread)*z;
      v=max(v,b.y-b.h/2-(state.value>30?0:10))
    }
    if(dial){
      const b=boxes[g.id],z=min(1.06,b.h/119);
      const angle=Math.atan2(v-b.y,u-b.x),r=(46+3*sin(i))*z;
      u=b.x+r*cos(angle);v=b.y+r*sin(angle)
    }
    const keyStroke=pianoKeys.includes(g.id);
    if(keyStroke)v=boxes[g.id].y-boxes[g.id].h*.45;
    glitterTrail.push({x:u,y:v,vx:dial?0:net?1.5*sin(i):-dy*side/d,vy:dial||net?0:dx*side/d*(keyStroke?.26:1),
      i,at,id:g.id,opened:startedAt,page:state.page})
  }
  if(glitterTrail.length>36)glitterTrail.splice(0,glitterTrail.length-36);
  g.dustIndex=(g.dustIndex??0)+steps;g.dustX=g.x;g.dustY=g.y
}
// Use the playable rectangle, excluding title bars, amounts and instructions.
// The spoon can cross the tray, so protect its changing number as well.
function glitterSpace(id,x,y){
  const b=boxes[id];
  if(!b)return false;
  let top=b.y-b.h/2,bottom=b.y+b.h/2;
  if(id==='stick'){top+=47;bottom-=46}
  else if(id==='vine')top+=8;
  else if(id==='candyTray')top+=42;
  else if(id==='popBoard')bottom=popFrame().bottom-44;
  else if(pianoKeys.includes(id)){
    // A glissando may cross all four keys. Stay on the unmarked top edges.
    const z=min(1.15,b.h/110);
    top-=state.value>30?7:16;
    return abs(x-R)<178&&y>top+6&&y<b.y-24*z&&
      pianoKeys.every(key=>abs(x-boxes[key].x)>26||y<b.y-17.5*z-14.5*min(1,z)-18)
  }
  else if(id.startsWith('pizza')){
    const big=boxes.pizzaTen,small=boxes.pizzaOne;
    top=big.y-big.h/2;bottom=H-44;
    if(min(abs(x-big.x),abs(x-small.x))<50&&abs(y-big.y-18)<33)return false;
    if(gesture?.stretch&&Math.hypot(x-max(R-164,min(R+164,gesture.x)),y-max(top+31,min(H-68,gesture.y)))<34)return false;
    return abs(x-R)<180&&y>top+9&&y<bottom-9
  }else if(id==='beadsTray'||id==='rainTray')bottom=min(bottom,H-45);
  else if(id==='pondTray'||id==='pianoTray'||id==='scoopTray'||id==='postTray'||id==='fanTray')bottom=b.y+b.h/2;
  else if(netStroke(id)){
    // Keep two streams between the number and the upward arrows.
    const z=min(1.06,b.h/119),offset=abs(x-b.x);
    top-=state.value>30?6:16;
    if(offset<(id==='pondTen'?38:31)*z+6)return false;
    if(offset>57*z-6&&abs(y-b.y+10*z)<33*z+6)return false;
    return offset<80*z&&y>top&&y<bottom-9
  }
  else if(dialStroke(id)){
    const z=min(1.06,b.h/119),r=Math.hypot(x-b.x,y-b.y)/z;
    return r>=41&&r<=52
  }
  else if(id==='fanTen'||id==='fanOne'){
    const z=fanScale(b);
    top-=16;
    // Keep both the number and the direction arrows visible as dust falls.
    if(abs(x-b.x)<37*z+11&&abs(y-b.y-9*z)<20*z+11)return false;
    if(abs(abs(x-b.x)-66*z)<10*z+11&&abs(y-b.y-29*z)<7*z+11)return false
  }
  else if(id==='scoopTen'||id==='scoopOne'){
    top-=22;
    if(abs(x-b.x)<47&&abs(y-b.y-12)<31)return false
  }
  else if(id==='rainTen'||id==='rainOne'){
    const pull=held(id)?gesture.pull:0;
    if(abs(x-b.x)<46&&abs(y-b.y+2-14*pull)<32)return false
  }
  else if(id==='beadsOne'||id==='beadsTen'){
    const offset=held(id)?gesture.slide:0;
    // Leave room for the travel lost to the pressed slider's scale.
    if(abs(x-b.x-offset)<44&&abs(y-b.y)<29)return false
  }else bottom-=44;
  return abs(x-b.x)<b.w/2-9&&y>top+9&&y<bottom-9
}
function glitterPaint(){
  if(!glitterTrail.length)return;
  if(state.theme!==2||reduce.matches||state.won||state.highlight)return glitterReset();
  ctx.save();
  let n=0;
  for(const p of glitterTrail){
    const age=max(0,sec-p.at)*2;
    if(age>=1||p.opened!==startedAt||p.page!==state.page)continue;
    glitterTrail[n++]=p;
    const f=.2+.8*ease(age),x=p.x+p.vx*f,y=dialStroke(p.id)?p.y:p.y+p.vy*f+16*age*age-5;
    if(!glitterSpace(p.id,x,y))continue;
    const i=p.i,gleam=.5+.5*cos(age*TAU*1.6+i*2.3);
    // The bracelet already flashes a white star over each played bead.
    const tiny=p.id==='pondTray'||p.id==='pianoTray'||p.id==='fanTray'||p.id==='postTray'||p.id==='scoopTray'||p.id==='beadsTray'||p.id==='rainTray';
    ctx.globalAlpha=.87*(1-age*age);
    place(scraps[i%6],x,y,33*i+age*150,(.31+.21*gleam)*(tiny?.7:1),0);
    if(netStroke(p.id)){
      // Give each glint a dark edge so it reads against the bright mesh,
      // bubbles and the torn white paper at the edge of the water.
      const z=min(1.06,boxes[p.id].h/119);
      ctx.globalAlpha=1-age**3;
      dot(ctx,x,y,(5.8+1.3*gleam)*z,'#55289ee6');
      place((i>>1)%2?spark:prizeStar,x,y,18*age,(.68+.2*gleam)*z,0)
    }else if(dialStroke(p.id)){
      const z=min(1.06,boxes[p.id].h/119);
      place((i>>1)%2?spark:prizeStar,x,y,18*age,(.53+.22*gleam)*z,0)
    }else if(pianoKeys.includes(p.id)){
      place(i%2?spark:prizeStar,x,y,28*age,.54+.26*gleam,0)
    }else if(!tiny&&i%3===1)place(spark,x-1,y-1,28*age,.31+.31*gleam,0);
    else dot(ctx,x-1,y-1,1.4,white)
  }
  glitterTrail.length=n;
  ctx.restore()
}
