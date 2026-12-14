'use strict';
// Keep the three notes in the illustration, with no extra menu buttons.
// The letter shapes, their paper bursts and touch zones use one coordinate system.
function titleCompact(){return wide&&scale<1}
function titleRow(){
  const h=(wide?H:topY)-86,z=min(1,h/297),side=max(77/scale,70*z);
  // On a short landscape phone leave the left sky free. The sun slips
  // below the last letter, keeping both the sky and sun touchable.
  if(titleCompact()){
    const bottom=91+side;
    return {x:min(2*L-side*1.5-1,96+side*1.5),y:bottom-side/2,bottom,side,z}
  }
  const x=min(L-9*z,sunPose().x-46-side*1.5);
  const bottom=max(91+side,86+h*.68-149*z+side/2);
  return {x,y:bottom-side/2,bottom,side,z}
}
function titlePoint(i){
  const {x,y,side}=titleRow();
  return {x:x+(i-1)*side,y}
}
function titleKey(x,y){
  if(state.screen!=='home')return -1;
  const p=titleRow();
  if(abs(y-p.y)>=p.side/2||abs(x-p.x)>=p.side*1.5)return -1;
  return floor((x-p.x)/p.side+1.5)
}
function catchTitle(x,y){
  const i=titleKey(x,y);
  if(i<0)return false;
  if(state.tune?.opened!==startedAt)
    state.tune={opened:startedAt,keys:0,hit:[],final:-1};
  const song=state.tune;
  song.hit[i]=now();
  sound.fx('chime',1+2*i);
  // The three letters can be tried in any order. No deadline.
  song.keys|=1<<i;
  if(song.keys===7){
    song.final=song.hit[i];song.keys=0;
    sound.fx('encore')
  }
  return true
}
function titleWave(theme){
  if(theme!==state.theme&&!reduce.matches)state.wash={opened:startedAt,at:now(),theme}
}
function titleWash(){
  const wave=state.wash;
  if(wave?.opened!==startedAt||reduce.matches)return;
  const k=clamp((sec-wave.at)/(wide?.68:.47));
  if(k>=1||!k)return;
  const base=wide?H:topY,n=wide?26:18;
  const front=(W+100)*k-52,top=wide?16+84*clamp((2*L-front+28)/56):100;
  for(let i=0;i<n;i++){
    const j=i/(n-1),a=TAU*(1.4*j-k);
    const x=front+22*sin(a)+12*(i%2);
    const y=top+j*(base-top-15);
    const fade=wide?clamp(6*min(k,1-k)):sin(PI*k);
    const r=fade*(.47+.44*cos(a*2)**2);
    place(i%3?scraps[(i+wave.theme)%6]:spark,x,y,43*i+220*k,r,1);
    if(wave.theme===2)place(spark,x-19,y-7,70*k,.67*r,0)
  }
}
function titleConfetti(p,age,all){
  if(age<0||age>=(all?1.18:.66))return;
  const still=reduce.matches,k=still?.43:age/(all?1.18:.66);
  const reach=p.side*(all?1.68:.61),n=all?21:9;
  for(let j=0;j<n;j++){
    const a=TAU*j/n+.51;
    const x=p.x+cos(a)*reach*(.29+.64*ease(k));
    const y=p.y+sin(a)*p.side*(.27+.36*ease(k))+p.side*(all?1.76:1.06)*k*k;
    if(y<97||y>(wide?H:topY)-10||x<8||x>2*L-8)continue;
    const chip=j%4?scraps[j%6]:all?heartChip:prizeStar;
    place(chip,x,y,j*57+230*k,sin(PI*k)*(.63+.23*(j%2))*min(1,p.side/64),1)
  }
}
function titlePaint(){
  const p=titleRow(),song=state.tune?.opened===startedAt?state.tune:null;
  const age=song?.final>=0?sec-song.final:10,still=reduce.matches;
  const size=min(.82*p.side,max(61*p.z,.61*p.side));
  titleConfetti(p,age,true);
  for(let i=0;i<3;i++){
    const x=p.x+(i-1)*p.side,dy=abs(i-1)*7*p.z;
    const hit=sec-(song?.hit[i]??-10);
    titleConfetti({...p,x},hit,false);
    const beat=still?0:sin(PI*clamp(hit/.46));
    const chorus=still?0:sin(PI*clamp((age-.17-.074*i)/.54));
    const jump=max(beat,chorus);
    const tilt=[-9,3,9][i]+bob(i)*2+jump*(i===1?15:-12);
    // On short screens the pulse goes into a twist and stretch instead
    // of hitting the progress hearts.
    const up=min(.25*p.side,max(0,p.y-.58*size-91));
    const y=p.y+dy-4*p.z+2*bob(i)*p.z-up*jump;
    withPose(x,y,tilt,size/32*(1+.12*jump),()=>{
      const path=titles['숫자섬'[i]];
      ctx.translate(-15,-16);
      ctx.save();ctx.translate(.4,2.4);stroke(ctx,path,'#77432c66',9);ctx.restore();
      stroke(ctx,path,white,9);
      ctx.save();ctx.translate(0,1);stroke(ctx,path,['#bf3323',navy,'#006a62'][i],5.1);ctx.restore();
      stroke(ctx,path,[coral,'#007fdc','#079d73'][i],4.8)
    });
    if((song?.keys&(1<<i))||age<1.18){
      const z=min(1,p.side/65);
      place(age<1.18?heartChip:prizeStar,x+.37*p.side,y+.27*p.side,10*bob(i),z*(.82+.22*jump),2)
    }
  }
}
