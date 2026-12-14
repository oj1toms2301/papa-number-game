'use strict';
// A single event follows the completed group even if the next one has begun.
function markDecade(from,to){
  if(state.mode>2||reduce.matches){state.decade=null;return}
  const complete=floor(to/10);
  if(complete>floor(from/10))state.decade={row:complete-1,at:state.change};
  else if(state.decade?.row>=complete)state.decade=null
}

// Each soap bubble travels with its own fish. Its centre stays clear.
function fishRings(row,k,glue){
  const ring=memo('soap'+glue,()=>{
    const p=sheet(48,48),foil=p.createLinearGradient(4,4,44,44);
    ['#ff7295','#ffd43d','#7dfca5','#8eefff','#e697ff'].forEach((c,i)=>foil.addColorStop(i/4,c));
    const rim=pathOf(oval(24,24,18));
    dot(p,24,24,18,'#e8ffff33');
    stroke(p,rim,white,4.5);
    stroke(p,rim,foil,2.9);
    if(glue)stroke(p,rim,p.createPattern(glitter,'repeat'),4);
    stroke(p,'M10 17Q12 12 18 10',white,3.3);
    dot(p,21,9,1.5,white);
    return {img:p.canvas,w:48,h:48}
  });
  row.forEach(({x,y,width},i)=>{
    const q=clamp((k-.038*i)/.56);
    if(!q||q===1)return;
    const z=width/30*(.55+.235*ease(q*3)+.09*q*q);
    ctx.save();ctx.globalAlpha*=clamp((1-q)*3);
    place(ring,x,y-1,16*sin(i+q*PI),z);
    place(spark,x+12*z,y-13*z,20*q,sin(PI*q)*(glue?.93:.69),1);
    ctx.restore()
  })
}

// The wings hinge at the spine. Only the small strip above the stalk is needed.
function gardenVisitor(row,k,glue){
  const wing=memo('blueWing'+glue,()=>cut(24,29,
    [[0,15],[8,4],[18,0],[23,3],[24,10],[20,15],[16,17],[20,21],[18,27],[11,29],[4,24]],
    '#5942cb',.38,1.6,p=>{
      stroke(p,'M3 16L15 10L22 4L18 13L7 18Z','#00dfed',4);
      dot(p,13,22,4,'#fc5390');dot(p,17,6,3,gold);dot(p,12,9,1.7,white);
      if(glue)pearl(p,24,29,true)
    }));
  const top=min(...row.map(a=>a.y-a.height*.5)),space=top-(boxes.pile.y-boxes.pile.h/2);
  const z=min(1.06,(space+3)/30),u=ease(k*1.66);
  const x=(row[4].x+row[9].x)/2-34*(1-u),y=top-z*(11+1.5*sin(k*PI*3));
  withPose(x,y,16*(u-1)+7*sin(PI*k*3),z,()=>{
    const wingSpan=.92+.23*cos(TAU*k*4);
    for(const side of [-1,1]){
      place(wing,side*12*wingSpan,0,0,side*wingSpan,3,.28,1);
      stroke(ctx,'M0 -4Q0 -14 '+(side*6)+' -17',ink,1.5)
    }
    dot(ctx,0,2,3.4,ink,11);
    dot(ctx,0,-6,4.4,ink);
    dot(ctx,-1,-7,1,white)
  });
  for(const [i,a] of row.entries()){
    const q=clamp(2.6*k-i%5*.27);
    if(q>0&&q<1)place(spark,a.x+(i<5?1:-1)*a.width*.42,a.y-9,
      35*q,sin(PI*q)*(glue?1:.8),1)
  }
}

// The finished bunch ties its own bow at the same knot used by drawPile().
function balloonBow(row,k,glue){
  const loop=memo('bowLoop'+glue,()=>cut(28,20,
    [[0,10],[20,0],[26,2],[28,13],[25,19],[20,20],[1,14]],'#ff345d',.39,1.2,p=>{
      stroke(p,'M0 12L18 9L21 13Z','#bc2453',2);
      seam(p,'M22 1L24 19',white,1.4,[2,2]);
      if(glue)pearl(p,28,20,true)
    }));
  const tail=memo('bowTail'+glue,()=>cut(13,19,[[1,0],[13,0],[12,19],[7,15],[0,18]],
    '#ed2755',.37,1,p=>{if(glue)pearl(p,13,19,true)}));
  const h=row[0].height,x=row.reduce((s,a)=>s+a.x,0)/10,y=max(...row.map(a=>a.y))+.65*h;
  const z=min(1,h/37)*ease(k*4)*(1+.14*sin(k*9));
  withPose(x,y,9*sin(k*PI*3),z,()=>{
    for(const d of [-1,1]){
      place(tail,d*9,10,d*(-35+10*sin(k*12)),1,2);
      place(loop,d*14,-2,d*(-8-30*(1-ease(k*3))),d,2,.27,1);
      place(spark,d*(30+13*k),-3+10*sin(k*PI),d*25,sin(k*PI)*(glue?1.1:.79),1)
    }
    place(memo('bowCentre',()=>disk(13,gold,p=>dot(p,5,4,2,white))),0,1,0,1,2)
  })
}

// Paint behind the actual counted pieces. No extra counted sprites or timers.
function drawDecade(rows){
  const event=state.decade;
  if(!event||state.won||state.highlight||reduce.matches)return;
  const k=(sec-event.at)/.8,row=rows[event.row];
  if(k<0||k>=1||row?.length!==10)return;
  ctx.save();
  ctx.globalAlpha*=min(1,k*10,(1-k)*5);
  [fishRings,gardenVisitor,balloonBow][state.mode](row,k,state.theme===2);
  ctx.restore()
}
