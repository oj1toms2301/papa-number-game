'use strict';

// A five-second toy in the album's sky, independent of the saved stickers.
let parade=null;
function paradeLayout(){
  if(data.pictures.length<3)return;
  const bottom=wide?H:boxes.stick.y-boxes.stick.h/2;
  hot('parade','무지개를 톡! 모은 친구 행진',L,(90+bottom)/2,366,min(242,bottom-94))
}
function paradeStop(){parade=null}
function paradeStart(){
  if(!boxes.parade)return;
  albumSong=null;
  const friends=data.pictures.filter(page=>page.id).map(page=>rewards[page.id-1]);
  for(const [i,name] of [[4,'chick'],[4,'train'],[5,'apple'],[6,'frog'],[7,'shell'],[8,'cake'],[9,'duck'],[10,'acorn'],[11,'candy'],[12,'garden'],[13,'pizza'],[14,'beads'],[15,'rain'],[16,'scoop'],[17,'post'],[18,'fan'],[19,'piano'],[20,'pond'],[21,'capsule']]){
    if(i<gameCount&&data.played.includes(i))friends.push(name)
  }
  parade={at:now(),friends,beat:-1};
  sound.fx('half')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)paradeStop()});

function paradeFriend(name,w){
  if(name==='chick')trainChick(0,0,w*.81,0,false,false);
  else if(name==='train')trainIcon(0,0,w);
  else if(name==='apple')peekApple(0,0,w*.78,0,false);
  else if(name==='frog')jumpIcon(0,0,w);
  else if(name==='shell')popIcon(0,0,w);
  else if(name==='cake')cakeIcon(0,0,w);
  else if(name==='capsule')capsuleIcon(0,0,w);
  else if(name==='pond')pondIcon(0,0,w);
  else if(name==='piano')pianoIcon(0,0,w);
  else if(name==='fan')fanIcon(0,0,w);
  else if(name==='post')postIcon(0,0,w);
  else if(name==='scoop')scoopIcon(0,0,w);
  else if(name==='rain')rainIcon(0,0,w);
  else if(name==='beads')beadsIcon(0,0,w);
  else if(name==='pizza')pizzaIcon(0,0,w);
  else if(name==='garden')gardenIcon(0,0,w);
  else if(name==='candy')candyIcon(0,0,w);
  else if(name==='acorn')acornIcon(0,0,w);
  else if(name==='duck')duckIcon(0,0,w);
  else pic(name,0,0,min(w,w*.84*art[name].width/art[name].height))
}
function paradeRibbon(){
  const glue=state.theme===2;
  return memo('parade-wave'+glue,()=>cut(338,35,
    Array.from({length:53},(_,i)=>[i*6.5,6-4*cos(i*PI/4)])
      .concat([[330,19],[322,27],[299,34],[42,34],[17,29],[7,20]]),
    '#0485bb',.82,1.65,p=>{
      stroke(p,'M3 6Q16 18 37 9T71 9T104 9T137 9T171 9T205 9T238 9T271 9T304 9T338 9','#32dedc',9);
      seam(p,'M22 19Q169 41 316 19',cream,1.5,[4,5]);
      if(glue)pearl(p,338,35,false)
    }))
}
function paradeLine(){
  const {friends,at}=parade,n=friends.length,age=max(0,sec-at);
  // Give the lead and tail friends their turn at full opacity even with
  // twenty-seven beats. A page turn still cancels the tune without queued notes.
  const phase=(age-.18)*n/(5-.42)-.5,i=floor(phase+.09);
  if(i>=0&&i<n&&i>parade.beat){
    parade.beat=i;
    sound.fx('chime',i===n-1?8:[1,3,5,6,5,3,2,4,6,8,6,5,3][i%13])
  }
  const still=reduce.matches;
  if(!still){
    for(const d of [-1,1]){
      withPose(d*89,-49+6*bob(d),d*8,.72,()=>albumNote(0,0,t,d+1))
    }
    for(let j=0;j<8;j++){
      const x=156-((t*68+39*j)%312);
      place(scraps[j%6],x,-40+17*sin(t*4+j),t*240+j*45,.59)
    }
  }
  for(let j=0;j<n;j++){
    let x,y,w,tilt=0;
    if(still){
      // A static group portrait. No scrolling, sparkling or bobbing.
      const cols=n>5?Math.ceil(n/2):n,lower=j>=cols;
      x=(j%cols-((lower?n-cols:cols)-1)/2)*min(88,324/cols);
      y=n>5?(lower?-3:-45):-21;
      w=n>5?min(40,324/cols-1):60
    }else{
      const distance=j-phase,step=max(84,236/n);
      x=distance*step;
      if(abs(x)>164)continue;
      const rise=cos(PI*.5*clamp(abs(distance)*2))**2;
      y=-10-19*rise-5*abs(sin(t*8+j));
      tilt=8*sin(t*8+j);
      w=(57+12*rise)*ease((164-abs(x))/41);
      if(rise>.1){
        place(prizeStar,x-35,y-10,-22,rise*1.55);
        place(heartChip,x+34,y-14,16,rise)
      }
    }
    withPose(x,y,tilt,1,()=>paradeFriend(friends[j],w))
  }
  place(paradeRibbon(),0,32,0,1,3)
}

function paradeDraw(){
  const b=boxes.parade,age=parade?sec-parade.at:0;
  if(age>=5)paradeStop();
  // Blend both sets of scenery on the same clock as the five-second song.
  // Reduced motion presents the whole group immediately and holds it still.
  const k=!parade?0:reduce.matches?1:clamp(min(age/.26,(5-age)/.32));
  const mix=k*k*(3-2*k);
  const z=min(1.06,b.h/148);
  withPose(b.x,b.y,0,z*press('parade'),()=>{
    if(mix<1){
      ctx.save();ctx.globalAlpha*=1-mix;
      pic('rainbow',0,-29+3*bob(),119,4*bob(2));
      if(!coverVisitors()){
        pic('bee',-108,-19+7*bob(),65,-6);
        pic('bird',108,-22+6*bob(1),65,7*bob())
      }
      twinkle(-72,-46,3);twinkle(69,-33,0);
      ctx.globalAlpha*=1-mix;
      withPose(0,15+2*bob(2),0,1,()=>{
        place(tile(166,42,gold,20,turn(1),true),0,0,0,1,4);
        label('친구 행진',0,1,20,ink,96);
        for(const d of [-1,1])withPose(d*57,0,d*12,.73,()=>albumNote(0,0,t,d+1))
      });
      ctx.restore()
    }
    if(mix>0){
      ctx.save();ctx.globalAlpha*=mix;
      paradeLine();
      ctx.restore()
    }
    // Draw the count only once, even while the ribbon is emerging.
    const onWave=mix>.6;
    label(data.pictures.length+'장 모았어!',0,55-20*mix,19,onWave?white:navy,180,onWave?3:5,onWave?navy:white)
  })
}
