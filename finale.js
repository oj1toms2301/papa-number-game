'use strict';
// Temporary paper fireworks. A finished island keeps its own tune without
// changing the sticker page, the saved prize or the next number draw.
const finaleBursts=[];
let finaleStep=0;
function finaleReset(){
  finaleBursts.length=0;
  finaleStep=0
}
function finaleTap(x,y){
  if(state.screen!=='gift'||data.prize?.amount!==10||!state.unwrapped)return false;
  const notes=[1,3,5,8,6,5,3,2],i=finaleStep++;
  const at=now();
  if(reduce.matches)finaleBursts.length=0;
  else if(finaleBursts.length===4)finaleBursts.shift();
  finaleBursts.push({x:x/W,y:y/H,at,i});
  sound.fx('star',notes[i%notes.length]);
  return true
}
function finalePaint(){
  if(!finaleBursts.length)return;
  const still=reduce.matches,span=still?.52:.96;
  while(finaleBursts.length&&sec-finaleBursts[0].at>=span)finaleBursts.shift();
  if(!finaleBursts.length)return;
  const b=boxes.parcel,card=boxes.stick;
  // Leave the friend, caption and navigation legible even during a fast run.
  const clear=(x,y)=>{
    const head=abs(x-L)<196?(y-88)/16:1;
    const hint=abs(x-b.x)<119?(abs(y-b.y-57*min(1.16,b.h/150))-21)/12:1;
    const footer=abs(x-R)<192?(H-109-y)/16:1;
    const title=abs(x-R)<128?(abs(y-card.y+card.h/2-29)-24)/12:1;
    return clamp(min(head,hint,footer,title))
  };
  ctx.save();
  for(const burst of finaleBursts){
    const {at,i}=burst,x=W*burst.x,y=H*burst.y;
    const u=clamp((sec-at)/span),v=still?.32:u;
    const scale=still?.74:min(1.17,b.h/149);
    const radius=(10+ease(v*1.42)*113)*scale;
    const rise=scale*(v*v*111-v*74);
    const angle=i*2.4+v*.8;
    const fade=still?1:clamp((1-u)*3);
    // Each arm peels apart into one large cutout and two smaller paper scraps.
    for(let j=0;j<8;j++){
      const a=angle+j*PI/4;
      for(let k=0;k<3;k++){
        const tilt=a+(k===0?0:k===1?.22:-.23);
        const dist=radius*(k===0?1:k===1?.76:.53);
        const cx=x+cos(tilt)*dist,cy=y+sin(tilt)*dist*.79+rise;
        const alpha=clear(cx,cy);
        if(!alpha)continue;
        ctx.globalAlpha=fade*alpha;
        if(!k){
          const piece=i%3===0?prizeStar:i%3===1?heartChip:stickers[j%2?3:1];
          place(piece,cx,cy,tilt*180/PI+90+v*140,scale*[1.35,.93,.60][i%3],2);
          if(j%2===0)place(spark,cx-7,cy-9,20,.55*scale,0)
        }else{
          const paper=scraps[(i+j+k)%scraps.length];
          place(paper,cx,cy,tilt*180/PI+v*410,scale*(k===1?.94:.68),1)
        }
      }
    }
  }
  ctx.restore()
}
