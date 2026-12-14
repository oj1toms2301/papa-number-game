'use strict';
const el=s=>document.querySelector(s), page=el('main'), screenPaper=el('canvas'),
      ctx=screenPaper.getContext('2d',{alpha:false}), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,floor,min,max}=Math;
let seed=7824;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
      jitter=()=>rand()*2-1, clamp=x=>max(0,min(x,1)), ease=x=>1-(1-clamp(x))**3;
const art={};
function picture(name,src){
  const img=art[name]=new Image(); img.src=src; return img.decode()
}
// Paper is rendered once. The animation moves finished cutouts and their cast shadows.
const D=2.25, white='#fffae9', brown='#502c23', red='#fe4942', blue='#0086b3', gold='#ffcb11';
function sheet(w,h,d=D){
  const c=document.createElement('canvas');
  c.width=Math.ceil(w*d); c.height=Math.ceil(h*d);
  const p=c.getContext('2d',{willReadFrequently:true}); p.scale(d,d); p.lineCap=p.lineJoin='round';
  return p
}
function stroke(p,path,c,l=1,d=[]){
  p.strokeStyle=c;p.lineWidth=l;p.setLineDash(d);p.stroke(typeof path==='string'?new Path2D(path):path);p.setLineDash([])
}
function dot(p,x,y,r,c,h=r){
  p.beginPath();p.ellipse(x,y,r,h,0,0,TAU);p.fillStyle=c;p.fill()
}
function grain(){
  const n=512,g=sheet(n,n,1),im=g.createImageData(n,n),a=im.data;
  // Shallow relief under raking light, from fibres at four scales.
  const field=new Float32Array(n*n);
  for(const [s,k] of [[1,11],[2,14],[4,12],[8,7],[32,6],[64,4]]){
    let m=n/s,z=Float32Array.from({length:m*m},()=>jitter()*k);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      let i=floor(x/s),j=floor(y/s),l=(i+1)%m,b=(j+1)%m,u=x/s-i,v=y/s-j;
      field[y*n+x]+=(z[j*m+i]*(1-u)+z[j*m+l]*u)*(1-v)+(z[b*m+i]*(1-u)+z[b*m+l]*u)*v
    }
  }
  for(let i=0;i<field.length;i++){
    let v=field[i]*1.55-field[(i+513)%field.length]*.85,j=i*4;
    a[j]=v>0?255:61;a[j+1]=v>0?255:30;a[j+2]=v>0?243:18;a[j+3]=abs(v)*1.9
  }
  g.putImageData(im,0,0);
  for(let i=0;i<4200;i++){
    let x=rand()*n,y=rand()*n,w=rand()*10,h=jitter()*6;
    stroke(g,'M'+x+' '+y+'q'+w*.4+' '+(h*.5+jitter()*2)+' '+w+' '+h,rand()<.56?'#fffdeb42':'#5b39261d',rand()*1.4+.3)
  }
  return g.canvas
}
const fibre=grain();
function texture(p,w,h,opacity=1){
  p.save();p.globalAlpha=opacity;
  let x=rand()*150,y=rand()*150;
  p.translate(-x,-y);p.scale(.46,.46);p.fillStyle=p.createPattern(fibre,'repeat');
  p.fillRect(0,0,(x+w+1)/.46,(y+h+1)/.46);p.restore()
}
function oval(x,y,rx,ry=rx,n=50){
  return Array.from({length:n},(_,i)=>[x+rx*cos(TAU*i/n),y+ry*sin(TAU*i/n)])
}
function box(w,h,r){
  let a=[];
  for(let j=0;j<4;j++){
    for(let i=0;i<=8;i++){
      let t=PI/2*(j+i/8);
      a.push([(j===0||j===3?w-r:r)+cos(t)*r,(j<2?h-r:r)+sin(t)*r])
    }
  }
  return a
}
function pathOf(a){
  let p=new Path2D();for(const [x,y] of a)p.lineTo(x,y);p.closePath();return p
}
// Successively shorter tears retain the overall silhouette and expose the white pulp.
function rip(points,k){
  let edges=[];
  function split(x,y,u,v){
    const d=Math.hypot(u-x,v-y);
    if(d<.82){edges.push([x,y]);return}
    const coarse=d>6;
    let a=coarse?.5:.4+.2*rand();
    let z=(coarse?sin(x*123.26+y*4.41+u*11.5+v):jitter())*k*min(2.2,.42*d**.54);
    let xx=x+(u-x)*a+(y-v)*z/d,yy=y+(v-y)*a+(u-x)*z/d;
    split(x,y,xx,yy);split(xx,yy,u,v)
  }
  points.forEach(([x,y],i)=>split(x,y,...points[(i+1)%points.length]));
  return edges
}
function shadowOf(c,d,amount){
  const ratio=Math.min(1,1.18/d),s=sheet(c.width*ratio,c.height*ratio,1);
  s.filter='blur('+amount*d*ratio+'px)';s.drawImage(c,0,0,s.canvas.width,s.canvas.height);s.filter='none';
  s.globalCompositeOperation='source-in';s.fillStyle='#341b19';s.fillRect(0,0,c.width,c.height);return s.canvas
}
function cut(w,h,outline,color,k=1,rim=1.4,detail=null,blur=1.45,d=D){
  const pad=8,p=sheet(w+2*pad,h+2*pad,d);
  p.translate(pad,pad);
  const pts=rip(outline,k),shape=pathOf(pts);
  if(rim){
    let raw=pathOf(pts.map(([x,y])=>[x+jitter()*rim*.42,y+jitter()*rim*.42]));
    p.save();p.translate(.1,rim*.47);stroke(p,raw,'#fffcec',rim*1.37);p.restore();
    for(let i=0;i<pts.length;i+=2){
      let [x,y]=pts[i];
      stroke(p,'M'+x+' '+y+'l'+jitter()*rim*1.65+' '+(jitter()+.48)*rim,'#fffdf0ca',.32+rand()*.46)
    }
  }
  p.save();p.clip(shape);p.translate(-pad,-pad);
  p.fillStyle=color;p.fillRect(0,0,w+16,h+16);
  let wash=p.createLinearGradient(0,0,w*.25,h+10);
  wash.addColorStop(0,'#ffffff20');wash.addColorStop(.54,'#fffbdf00');wash.addColorStop(1,'#9c280c15');
  p.fillStyle=wash;p.fillRect(0,0,w+16,h+16);
  p.translate(pad,pad);if(detail)detail(p);
  p.translate(-pad,-pad);texture(p,w+16,h+16,color===white?.42:.9);
  p.restore();
  return {img:p.canvas,shade:blur?shadowOf(p.canvas,d,blur):null,w:w+16,h:h+16}
}
function place(a,x,y,ang=0,z=1,lift=3,alpha=.29,sy=z){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang*PI/180);ctx.scale(z,sy);
  const u=-a.w/2,v=-a.h/2;
  if(a.shade&&lift){
    ctx.globalAlpha*=alpha;ctx.drawImage(a.shade,u+lift*.27,v+lift,a.w,a.h);ctx.globalAlpha/=alpha
  }
  ctx.drawImage(a.img,u,v,a.w,a.h);ctx.restore()
}
function seam(p,path,c='#fffcdd',l=1.4,d=[4,4]){
  p.save();p.translate(0,.85);stroke(p,path,'#68250944',l+.6,d);p.restore();stroke(p,path,c,l,d)
}
function roundSeam(p,w,h,r,n,c,l,d){
  p.save();p.translate(n,n);seam(p,pathOf(box(w-2*n,h-2*n,r)),c,l,d);p.restore()
}
function heart(x,y,s){
  return Array.from({length:52},(_,i)=>{
    const a=i*TAU/52;return [x+s*sin(a)**3,y-s*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16]
  })
}
function star(x,y,s,points=5){
  return Array.from({length:points*2},(_,i)=>{
    let a=i*PI/points,r=i%2?s*.55:s;return [x+sin(a)*r,y-cos(a)*r]
  })
}
const variants=(fn,n=3)=>Array.from({length:n},(_,i)=>fn(i));
const disk=(size,c,detail)=>cut(size,size,oval(size/2,size/2,size/2),c,.65,1.3,detail);
// Draw each kind of torn sheet once. Alternate small pieces like stop-motion cels.
const cache=new Map(), memo=(k,make)=>{if(!cache.has(k))cache.set(k,make());return cache.get(k)};
const loaded=Promise.all('cover cover-g whale whale-g nest tune leaf sheep moon sleep bird bee rabbit island flower pump sun rainbow fish balloon'.split(' ').map(k=>picture(k,'art/'+k+'.webp')));
const ink='#442334',cream='#fff8da',coral='#ff443e',navy='#034078',teal='#008976',skyBlue='#7ce2fc';
const waveColors=[['#26cde7','#039ddf','#0978c8'],['#9ce047','#46bf58','#009d78'],['#fffdf3','#dbcbff','#a181ed']];
const chips=['#ff4f37','#ffbd00','#1ab997','#168fee','#ff4e88','#8652d8'];
function withPose(x,y,angle,z,fn,zy=z){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle*PI/180);ctx.scale(z,zy);fn();ctx.restore()
}
function tile(w,h,c,r=20,id=0,stitched=false){
  const glue=state.theme===2;
  return memo([w,h,c,r,id,stitched,glue].join(),()=>cut(w,h,box(w,h,r),c,1.02,1.95,p=>{
    if(glue){
      const foil=p.createLinearGradient(0,0,w,h);
      ['#ff85bb','#fffccb','#31e3de','#fbffdb','#b290ff','#ffbc43','#5be4e8'].forEach((col,i)=>foil.addColorStop(i/6,col));
      const rim=pathOf(box(w-6,h-6,max(1,r-3)));
      p.save();p.translate(3,3);
      stroke(p,rim,foil,5);stroke(p,rim,'#fffce9',2.4,[.5,5.5]);
      stroke(p,rim,p.createPattern(glitter,'repeat'),6);p.restore()
    }
    if(stitched)roundSeam(p,w,h,r,glue?7:5,c===white?'#dbac76':'#fffbe6',1.5,[4,4])
  },2,2))
}
function label(s,x,y,size,color=ink,maxWidth=390,outline=0,edge=white){
  ctx.save();ctx.font='1000 '+size+'px "Apple SD Gothic Neo","Arial Rounded MT Bold","Noto Sans KR",system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.fillStyle=color;
  if(outline){ctx.strokeStyle=edge;ctx.lineWidth=outline;ctx.strokeText(s,x,y,maxWidth)}
  ctx.strokeStyle=color;ctx.lineWidth=size*.024;ctx.strokeText(s,x,y,maxWidth);ctx.fillText(s,x,y,maxWidth);ctx.restore()
}
const cloud=variants(()=>cut(123,48,[[0,41],[3,30],[11,24],[20,23],[24,14],[30,10],[40,10],[48,5],[58,0],[73,2],[86,9],[90,18],[100,17],[109,20],[119,26],[123,38],[118,43],[85,45],[41,48],[12,45]],'#fffdf7',1.1,1.5,null,2.3));
const heartChip=cut(22,22,heart(11,10,10),coral,.5,1);
const spark=cut(18,24,[[9,0],[11,8],[18,12],[11,15],[9,24],[6,15],[0,12],[6,8]],'#fffce6',.34,.7);
const stickerColors=['#ff4f82','#ffc300','#0ab8c7','#a261ec','#ff633c'];
const stickers=stickerColors.map((c,i)=>cut(38,38,i%2?star(19,20,18):heart(19,17,17),c,.56,1.5,p=>{
  dot(p,13,12,2.4,white);dot(p,16,9,1,white)
}));
const scraps=chips.map(c=>cut(8,15,box(8,15,1),c,.45,.44,null,.8));
function confettiTexture(){
  let p=sheet(160,160,2);
  for(let j=0;j<660;j++){
    const x=rand()*160,y=rand()*160,r=.3+rand()*1.2;
    dot(p,x,y,r,['#ffffffb0','#fffd7dba','#e0a5ff9a','#95f9ffb0','#ffffffcf'][j%5]);
    if(j%9===0)stroke(p,'M'+x+' '+(y-2)+'v4m-2 -2h4',white,.8)
  }
  return p.canvas
}
const glitter=confettiTexture();
// Keep pigment inside the paper, including the tiny counting pieces. A broad
// translucent wash and two glints survive downsampling to a phone screen.
function pearl(p,w,h,small){
  p.save();p.globalCompositeOperation='source-atop';
  const light=p.createLinearGradient(0,h*.25,w,h*.7);
  for(const [at,color] of [[0,'#fcffeb00'],[.12,'#9bffff22'],[.23,'#fffad96b'],[.26,'#ffffffe0'],
    [.28,'#fffbc956'],[.34,'#ffa3ce19'],[.48,'#fffdf000'],[.63,'#fed1ff26'],[.79,'#77e5ff56'],[.84,'#ffffeea3'],[.89,'#fff2c71a'],[1,'#ffffff00']])
    light.addColorStop(at,color);
  p.fillStyle=light;p.fillRect(0,0,w,h);
  p.save();const size=w/(small?168:412);p.scale(size,size);
  p.fillStyle=p.createPattern(glitter,'repeat');p.fillRect(0,0,w/size,h/size);p.restore();
  // A curved ribbon of raised glue across the bottom edge.
  p.beginPath();p.moveTo(0,h*.6);p.quadraticCurveTo(w*.52,h*.97,w,h*.52);
  p.lineWidth=w*.064;p.strokeStyle='#fffabc40';p.stroke();
  p.strokeStyle='#fffceccc';p.lineWidth=w*.009;p.stroke();
  for(const [u,v] of [[.27,.34],[.68,.71],[.42,.76]]){
    const r=w*(small?.055:.023);
    p.fillStyle='#fffde5';p.fill(pathOf(star(u*w,v*h,r,4)));
    dot(p,(u+.055)*w,(v-.055)*h,r*.29,'#ffffff')
  }
  p.restore()
}
// Small moving objects use cached, smoothly reduced paper cutouts.
// Rotate saturated dyes in RGB sectors to keep their original contrast.
function tint(p,w,h,degrees,name){
  const im=p.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],hi=max(r,g,b),lo=min(r,g,b),c=hi-lo;
    if(!d[i+3]||c<21||hi<112||name==='flower'&&g>b)continue;
    let sector=hi===r?(g-b)/c:hi===g?2+(b-r)/c:4+(r-g)/c;
    sector=(sector+degrees/60+12)%6;
    const f=sector%1,q=lo+(1-f)*c,a=lo+f*c;
    switch(floor(sector)){
      case 0:d[i]=hi;d[i+1]=a;d[i+2]=lo;break;
      case 1:d[i]=q;d[i+1]=hi;d[i+2]=lo;break;
      case 2:d[i]=lo;d[i+1]=hi;d[i+2]=a;break;
      case 3:d[i]=lo;d[i+1]=q;d[i+2]=hi;break;
      case 4:d[i]=a;d[i+1]=lo;d[i+2]=hi;break;
      case 5:d[i]=hi;d[i+1]=lo;d[i+2]=q;break
    }
  }
  p.putImageData(im,0,0)
}
function sprite(name,hue=0,glue=false,small=false){
  if(glue && art[name+'-g'])return art[name+'-g'];
  const img=art[name];
  if(!hue&&!glue&&!small)return img;
  return memo(name+hue+glue+small,()=>{
    const w=img.width,h=img.height,p=sheet(w,h,1);
    p.drawImage(img,0,0);
    if(hue&&location.protocol!=='file:')tint(p,w,h,hue,name);
    else if(hue){
      p.clearRect(0,0,w,h);p.filter='hue-rotate('+hue+'deg)';p.drawImage(img,0,0);p.filter='none'
    }
    if(glue)pearl(p,w,h,small);
    if(small){
      const thumb=sheet(92,92*h/w,1);
      thumb.imageSmoothingQuality='high';
      thumb.drawImage(p.canvas,0,0,thumb.canvas.width,thumb.canvas.height);
      return thumb.canvas
    }
    return p.canvas
  })
}
// The edges of the wings, ears and tails pivot about fixed paper folds. Sample
// the same source on both sides of each fold with a half-pixel seam allowance.
function puppet(img,name,w,h,phase){
  const W=img.width,H=img.height;
  const part=(a,b,c,d)=>ctx.drawImage(img,a*W,b*H,(c-a)*W,(d-b)*H,a*w,b*h,(c-a)*w,(d-b)*h);
  const seam=.45/w;
  ctx.translate(-w/2,-h/2);
  if(name==='fish'||name==='whale'||name==='cover'){
    const fish=name==='fish',fold=fish?.35:name==='cover'?.705:.58;
    if(fish)part(fold-seam,0,1,1);else part(0,0,fold+seam,1);
    const shear=fish?.14*sin(phase*5):(name==='cover'?.085:.15)*sin(phase*3);
    const narrow=fish?.1*(1+cos(phase*5)):0;
    ctx.transform(1-narrow,shear,0,1,w*fold*narrow,-w*fold*shear);
    if(fish)part(0,0,fold,1);else part(fold,0,1,1)
  }else if(name==='rabbit'){
    const fold=.27;
    part(0,fold-seam,1,1);
    for(let j=0;j<2;j++){
      const shear=.24*sin(phase*3+j*1.6);
      ctx.save();ctx.transform(1,0,shear,1,-h*fold*shear,0);
      part(j*.5,0,(j+1)*.5,fold);ctx.restore()
    }
  }else if(name==='bee'){
    const fold=.324,k=.25*(1+sin(phase*15));
    part(0,fold-seam,1,1);part(0,0,.402+seam,fold);
    ctx.transform(1,0,0,1-k,0,h*fold*k);
    part(.402,0,1,fold)
  }else part(0,0,1,1)
}
function pic(name,x,y,w,angle=0,hue=0,stretch=1,glue=state.theme===2){
  const img=sprite(name,hue,glue,w<=48),h=w*img.height/img.width;
  const still=reduce.matches,phase=still?0:floor(t*12)/12;
  const large=w>48,beat=still?0:sin(phase*3.8+name.length);
  const spring=large&&!still?hop():0,high=max(0,spring);
  const bounce=large?.025*beat+.048*spring:0;
  // Two reusable shadows per silhouette, independent of pose, size and hue.
  if(large){
    const height=.28+.24*beat+.48*high,soft=height>.47;
    const shade=memo('shade:'+name+':'+soft,()=>shadowOf(art[name],art[name].width/165,soft?5:2));
    const lift=w*(.019+height*.066);
    ctx.save();ctx.globalAlpha*=.25-.105*height;
    ctx.translate(x+lift*.27,y+lift);ctx.rotate(angle*PI/180);
    if(still)ctx.drawImage(shade,-w*.5,-h*.5*stretch,w,h*stretch);
    else puppet(shade,name,w,h*stretch,phase);
    ctx.restore()
  }
  withPose(x,y,angle,1-bounce*.62,()=>{
    if(still)ctx.drawImage(img,-w/2,-h/2,w,h);
    else puppet(img,name,w,h,phase)
  },stretch*(1+bounce));
  if(glue&&large){
    const shine=still?.35:max(0,sin(phase*3.8+name.length))**4;
    if(shine>0)place(spark,x-.23*w,y-.17*h,10*beat,min(1,w/110)*shine,0)
  }
}
function ribbon(color,phase=0){
  const span=wide||W>442?1040:520;
  return memo('wave'+color+phase+span,()=>cut(span,123,
    Array.from({length:span/8+1},(_,i)=>[8*i,23+6*sin(i*.37+phase)+3*cos(i*.79)+4*sin(i*.17)]).concat([[span,123],[0,123]]),
    color,1.3,2.6,null,2.5,1.6))
}
function ocean(color,y,t,layer){
  const a=ribbon(color,layer),x=sin(t*.99+layer*2)*23;
  y+=sin(t*1.91+layer*1.5)*5;
  ctx.fillStyle=color;ctx.fillRect(0,y+55,W,H-y+15);
  place(a,x+W/2,y+39,0,max(1,(W+82)/(a.w-16)),3,.22,1)
}
// A different sheet of sky for each new question. Keep the same one
// during the celebration and whenever the player switches toys mid-round.
function sky(c){
  if(state.screen==='play'&&state.mode!==8){
    const phase=state.round%3;
    if(phase===1)c=state.mode===2?'#85c9ff':'#ffb184';
    if(phase===2)c='#60edbd'
  }
  ctx.fillStyle=c;ctx.fillRect(0,0,W,H);
  const g=ctx.createLinearGradient(0,0,0,H*.76);
  g.addColorStop(0,'#ffffff05');g.addColorStop(.62,'#fffddbca');g.addColorStop(1,'#fff6c4');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
}
function grainLayer(){
  ctx.save();ctx.scale(.5,.5);ctx.globalAlpha=.46;
  ctx.fillStyle=memo('paperPattern',()=>ctx.createPattern(fibre,'repeat'));ctx.fillRect(0,0,W*2,H*2);ctx.restore()
}
