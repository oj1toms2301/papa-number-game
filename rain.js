'use strict';
// Each scalloped canopy catches five drops along its lower edge, then five
// above them. The clouds change the count. Playing the canopies never does.
function rainLayout(){
  const h=wide?H-180:min(212,128+.43*(H-622));
  const top=wide?0:180+h,strip=min(126,96+.18*(H-top-310));
  hot('target','모을 빗방울 '+state.target+'개 다시 듣기',L-107,90+h/2,154,h);
  hot('friend','토끼를 톡 눌러 다 모았는지 확인',L+78,90+h/2,208,h);
  hot('count','같이 세기',L-48,135+h,202,90);
  hot('minus','빗방울 하나 빼기',L+106,135+h,90,90);
  hot('rainTen','구름을 아래로 쿵! 열 방울 모으기',R-94,top+strip/2,184,strip);
  hot('rainOne','구름을 아래로 쿵! 한 방울 모으기',R+94,top+strip/2,184,strip);
  hot('rainTray','우산 위를 문질러 빗방울 연주하기',R,(H+top+strip)/2,380,H-top-strip)
}

const rainStarts=[],rainNotes=[],rainMusic=[],rainRings=new Map();
function rainTrim(n=state.value){
  rainStarts.length=min(n,rainStarts.length);
  rainNotes.length=min(n,rainNotes.length);
  for(const [mark,timer] of rainRings)if(mark>n){
    clearTimeout(timer);rainRings.delete(mark)
  }
}
function rainReset(){rainTrim(0);rainMusic.length=0}
function rainBrush(g){
  const b=boxes.rainTray;
  const col=min(9,floor(10*clamp((g.x-R)/374+.5)));
  const row=min(3,floor(4*clamp((g.y-b.y+b.h/2)/(b.h-45))));
  if(g.row===row&&g.col===col)return;
  const at=now(),start=g.row===row?g.col:col;
  // Keep the wave continuous even when a fast stroke skips a few notes.
  for(let c=min(start,col);c<=max(start,col);c++){
    const plate=2*floor(row/2)+floor(c/5);
    const j=10*plate+c%5,delay=.026*abs(c-start);
    rainMusic[plate]=at+delay;
    for(const i of [j,j+5])if(i<state.value)
      rainNotes[i]=at+delay+((i===j)===(row%2===1)?0:.058)
  }
  g.col=col;g.row=row;
  if(at-(g.noteAt??-1)>.054){
    sound.fx('chime',1+col);g.noteAt=at
  }
}
function rainStart(g){
  if(sound.counting)sound.stop();
  state.highlight=0;state.tip='';info();
  if(g.id==='rainTray'){rainBrush(g);return}
  g.pull=0;g.cancelled=false;g.swept=false;
  sound.fx('paper')
}
function rainMove(g){
  if(g.id==='rainTray'){rainBrush(g);return}
  const x=abs(g.x-g.x0),y=g.y-g.y0;
  g.pull=clamp(y/32);
  if(max(x,abs(y))>20)g.swept=true;
  g.cancelled=g.swept&&(y<13||y<=x*.8);
  if(g.pull===1&&!g.cancelled&&!g.chimed){
    sound.fx('chime',g.id==='rainTen'?3:6);g.chimed=true
  }
}
function rainAction(g){
  if(g.id==='rainTray'||g.cancelled)return;
  const old=state.value,n=old+(g.id==='rainTen'?10:1);
  if(n>40){
    const full=old===state.target,over=old>state.target;
    tip(full?'토끼를 톡!':over?'화살표로 덜어 봐!':'한 방울씩 모아 봐!');
    sound.queue(full?'tapRabbit':over?'less':'more');return
  }
  change(n);
  for(let i=old;i<n;i++){
    const delay=.032*(i-old),mark=i+1;
    rainStarts[i]=reduce.matches?-1:state.change+delay;
    if(mark%5||state.mute)continue;
    const ring=()=>{
      rainRings.delete(mark);
      if(!document.hidden&&!state.won&&state.value>=mark)sound.fx(mark%10?'half':'ten')
    };
    if(reduce.matches)ring();
    else rainRings.set(mark,setTimeout(ring,1000*(delay+.21)))
  }
}

const rainColors=['#ff315f','#ff9616','#17b78a','#9c50ef'];
function rainCanopy(hue){
  const glue=state.theme===2;
  return memo('rain-dome'+hue+glue,()=>{
    const outline=[];
    for(let j=0;j<=44;j++){
      const a=j*PI/44;
      outline.push([88+87*cos(a),82-81*sin(a)])
    }
    for(let j=0;j<5;j++)for(let k=0;k<=10;k++)
      outline.push([1+34.8*(j+k/10),82+9*sin(k*PI/10)]);
    return cut(176,92,outline,rainColors[hue],.78,1.75,p=>{
      for(const d of [-1,1]){
        p.save();p.translate(88,0);p.scale(d,1);
        p.fillStyle=['#ff8d36','#ffe533','#a4ea31','#ff65bd'][hue];
        p.fill(new Path2D('M0 0 Q50 15 54 92 H17 Q17 16 0 0'));
        seam(p,'M0 0Q50 15 54 89M0 0Q17 16 17 88','#fff9d7ac',1.7,[4,4]);
        p.restore()
      }
      stroke(p,'M1 80Q87 114 175 80','#40175529',20);
      seam(p,'M5 80C5 -19 171 -19 171 80',cream,1.8,[5,4]);
      for(let j=0;j<5;j++)seam(p,'M'+(2+34.8*j)+' 78q16 14 32 0',cream,1.6,[3,4]);
      if(glue)pearl(p,176,92,false)
    })
  })
}
function rainHook(k){
  const path='M0 33V58C0 71 -20 71 -20 60';
  stroke(ctx,path,white,9);
  stroke(ctx,path,k?'#009673':navy,5.3);
  if(k)for(const d of [-1,1])withPose(0,52,d*30,k,()=>{
    place(memo('rain-leaf',()=>cut(20,12,[[0,7],[6,1],[13,1],[20,6],[15,11],[7,11]],
      '#90eb24',.35,1,p=>stroke(p,'M4 7L16 6',teal,1.6))),d*12,0,0,1,2)
  })
}
function rainIcon(x,y,w){
  withPose(x,y,-11+6*bob(),w/183,()=>{
    rainHook(0);
    place(rainCanopy(0),0,-11,0,1,5);
    for(const d of [-1,1]){
      dot(ctx,26*d,-8,7,ink,9);dot(ctx,26*d-2,-11,2.8,white);
      dot(ctx,39*d,3,8,'#fff4bf',4)
    }
    stroke(ctx,'M-11 0Q0 16 11 0',ink,5.5);
    place(heartChip,0,-57,-6,1.9,3);
    place(spark,69,-44,3,1.24+.3*bob(1))
  })
}
function rainPlate(id){
  const b=boxes.rainTray,pitch=(b.h-45)/2;
  const age=state.won?reduce.matches?5:max(0,sec-wonAt-id*.115):0;
  const touched=rainMusic[id]??-1;
  const music=reduce.matches?Number(held('rainTray')&&touched>=0):
    sin(PI*clamp((sec-touched)/.69));
  const bloom=max(ease(age/.57),music);
  const last=rainStarts[min(state.value-1,id*10+9)];
  const hit=last==null||last<0||state.value<=10*id||reduce.matches?0:
    sin(PI*clamp((sec-last-.095)/.41));
  const sway=reduce.matches?0:bob(id)*.8;
  const height=min(110,pitch*.68);
  const wave=reduce.matches?0:sin(age*8)*bloom-music;
  return {x:R+(id%2?93:-93),y:b.y-b.h/2+pitch*(.42+floor(id/2))+sway+height*(.035*hit+.027*wave),
    height:height*(1-.09*hit),pitch,bloom,hit,hue:(id+state.round)%4}
}
function rainPieces(){
  const groups=[];
  const top=boxes.rainTray.y-boxes.rainTray.h/2;
  for(let id=0;id*10<state.value;id++){
    const b=rainPlate(id),row=[];
    // Reserve the top drop's radius and bounce if the child strums a
    // rising umbrella before the last drops have finished landing.
    const travel=min(.293,(b.y-top-3)/b.height-.32);
    for(let j=0;j<10&&id*10+j<state.value;j++){
      const i=id*10+j,col=j%5-2;
      const start=rainStarts[i],age=reduce.matches||start==null||start<0?1:max(0,sec-start);
      // An upper drop never overtakes the one directly underneath, even
      // if two quick taps arrive while the first five are still falling.
      const fall=clamp(age/.21)**2;
      const k=j<5?fall:min(fall,row[j-5].k);
      const pluck=reduce.matches?0:sin(PI*clamp((sec-(rainNotes[i]??-1))/.43));
      const hop=sin(PI*clamp((age-.21)/.19));
      const lit=!!state.highlight&&(state.highlight%10?state.highlight===i+1:id===state.highlight/10-1);
      const size=min(22,b.height*.245)*(.69+.31*k);
      const v=(j<5?.17:-.18)+.017*col*col-travel*(1-k)-.025*pluck-.016*hop;
      row.push({index:i+1,plate:id,x:b.x+26*col,y:b.y+b.height*v,
        width:size,height:size*1.11,k,pluck,hop,lit})
    }
    groups.push(row)
  }
  return groups
}
function rainDraw(p){
  const glue=state.theme===2;
  const gem=memo('rain-gem'+glue,()=>cut(36,40,
    [[18,0],[27,9],[33,17],[35,26],[32,33],[26,38],[18,40],[10,38],[4,33],[1,26],[3,17],[9,9]],
    '#0553bb',.38,1.7,c=>{
      dot(c,18,20,15,'#00b8ff',16);dot(c,17,16,13,'#14e5fc',14);
      stroke(c,'M8 23Q8 16 15 11',white,4.4);
      dot(c,24,27,2.7,white);dot(c,25,24,1.5,white);
      if(glue)pearl(c,36,40,true)
    }));
  if(p.lit){
    dot(ctx,p.x,p.y,p.width*.67,'#082860');
    dot(ctx,p.x,p.y,p.width*.57,'#e9ff66')
  }
  place(gem,p.x,p.y,3*bob(p.index)+12*p.pluck,p.width/36,4+.5*p.hop);
  const flash=max(p.hop,p.pluck);
  if(flash>.05)place(spark,p.x+p.width*.36,p.y-p.height*.38,13,.68*flash,1)
}
function rainBloom(x,y,k,hue){
  withPose(x,y,12*bob(hue),k,()=>{
    const flower=memo('rain-daisy'+hue,()=>cut(50,50,
      oval(0,0,1,1,100).map(([u,v],i)=>{
        const r=19+5*cos(i*TAU*7/100);return [25+u*r,25+v*r]
      }),[gold,'#ff327b','#fe463f','#ffe426'][hue],.41,1.7,p=>{
        dot(p,25,25,12,white);dot(p,25,25,9,'#ff9a22');dot(p,22,22,3,white)
      }));
    place(flower,0,0,0,1,4)
  })
}
function rainBrollies(){
  const groups=beatRows(rainPieces());
  for(let id=0;id<4;id++){
    const b=rainPlate(id),row=groups[id]||[],z=b.height/92;
    withPose(b.x,b.y,0,1,()=>{
      rainHook(b.bloom);
      place(rainCanopy(b.hue),0,0,0,1,5+b.hit*4);
    },z);
    // The canopy stretches with the screen. Keep the decorations round,
    // anchored to its seams and clear of the outermost drops.
    const trim=min(1,z);
    if(b.bloom)for(const d of [-1,1]){
      rainBloom(b.x+d*79,b.y+30*z,b.bloom*.49*trim,b.hue);
      rainBloom(b.x+d*79,b.y+5*z,b.bloom*.38*trim,(b.hue+1)%4)
    }
    if(row.length===10&&row[9].k===1)place(heartChip,b.x,b.y-43*z,6*bob(id),.65*trim,2);
    for(const p of row)rainDraw(p)
  }
}

function rainRabbit(){
  const a=boxes.target,b=boxes.friend,done=state.value===state.target;
  withPose(a.x,a.y,-3+bob(2),min(1.08,a.h/145)*press('target'),()=>{
    place(tile(130,125,'#0759a9',24,turn(0),true),0,0,0,1,5);
    label('모을 수',0,-36,19,white);label(state.target,0,12,65,white,106)
  });
  const ear=memo('rain-ear',()=>cut(30,59,oval(15,30,14,29),white,.76,1.7,p=>dot(p,15,30,8,'#ff9499',22)));
  const glue=state.theme===2;
  const hood=memo('rain-hood'+glue,()=>cut(143,108,oval(71,54,70,53),gold,.76,2,p=>{
    stroke(p,'M-1 57C8 116 132 116 144 45','#f98d0e',19);
    seam(p,pathOf(oval(71,54,64,47)),cream,1.9);
    if(glue)pearl(p,143,108,false)
  }));
  const face=memo('rain-bun',()=>cut(118,75,oval(59,38,58,37),white,.57,1.7,p=>{
    stroke(p,'M-2 37C6 85 112 85 120 36','#ffdaae',9)
  }));
  const joy=state.won&&!reduce.matches?abs(sin((sec-wonAt)*8)):hop();
  withPose(b.x,b.y,0,min(1.07,b.h/198)*press('friend'),()=>{
    withPose(0,-1-6*joy,2.3*bob(2),1,()=>{
      for(const d of [-1,1])place(ear,d*33,-59,d*(25+7*bob(d)+21*joy),1,4);
      place(hood,0,0,0,1,5);
      place(face,0,4,0,1,2);
      for(const d of [-1,1]){
        dot(ctx,d*36,16,9,'#ff8d94',6);
        const x=24*d;
        if(state.won||(!reduce.matches&&t%3.8<.14))stroke(ctx,'M'+(x-7)+' 6q7 -14 14 0',ink,4.6);
        else{
          const look=(held('rainTen')?-3:held('rainOne')?3:0);
          dot(ctx,x+look,2,6,ink,8);dot(ctx,x+look-2,-1,2.6,white)
        }
        if(done)place(heartChip,81*d,-25+5*bob(d),12*d,1.15)
      }
      dot(ctx,0,9,5.7,'#bd344c',4);
      stroke(ctx,'M0 12q-5 12 -12 3M0 12q5 12 12 3',ink,3.2);
      rainBloom(-44,-33,.7+joy*.14,1)
    });
    place(tile(166,38,done?gold:white,17,turn(1)),0,71,0,1,3);
    label(state.won?'햇살 반짝!':done?'토끼를 톡!':'다 모으면 톡!',0,71,20,ink,152)
  });
  countLabel()
}
function rainCloud(big){
  const id=big?'rainTen':'rainOne',b=boxes[id],glue=state.theme===2;
  const g=held(id)?gesture:null,pull=g?.pull||0;
  const z=min(1.09,b.h/103)*press(id);
  const puff=memo('rain-puff'+big+glue,()=>cut(169,77,[
    [2,57],[3,45],[9,37],[17,33],[20,22],[28,16],[38,14],[50,18],
    [59,8],[73,2],[90,1],[102,5],[116,17],[125,13],[138,15],[148,24],
    [151,34],[161,38],[168,48],[168,60],[161,70],[150,74],[105,75],[57,74],[18,75],[8,70]
  ],big?'#6545df':'#fa2063',.84,2.1,p=>{
    stroke(p,'M-1 55Q16 76 41 63Q64 78 91 66Q112 75 137 66Q161 71 172 50','#44077664',16);
    stroke(p,'M26 31Q31 18 46 24M64 16Q78 2 99 14','#ffffff87',6);
    seam(p,'M12 63Q63 71 153 65',cream,1.6,[4,4]);
    if(glue)pearl(p,169,77,true)
  }));
  withPose(b.x,b.y-5*z+14*pull+2*bob(big?0:1),1.8*bob(big?0:1),z,()=>{
    place(puff,0,0,0,1,5-3*pull,.28,1-.15*pull);
    if(g?.cancelled)stroke(ctx,'M-11 -8L11 14M-11 14L11 -8',white,6);
    else label(big?'+10':'+1',0,3,33,white,66,3,navy);
    for(const d of [-1,1]){
      const x=d*51;
      dot(ctx,x+4*d,14,8,'#ffafbb',4);
      if(g)stroke(ctx,'M'+(x-6)+' 5q6 10 12 0',ink,4.4);
      else{dot(ctx,x,3,5.6,ink,7.1);dot(ctx,x-1,0,2.3,white)}
    }
    if(!g){
      const arrow='M0 28V44M-10 37L0 47L10 37';
      stroke(ctx,arrow,navy,10);stroke(ctx,arrow,gold,6)
    }
  })
}
function rainSun(){
  const b=boxes.rainTen,k=reduce.matches?1:ease((sec-wonAt)/.72);
  withPose(R,b.y,0,min(1,b.h/116),()=>{
    // As the sun lifts the two clouds, unroll a rainbow between them.
    const arc=memo('rain-arc',()=>{
      const points=[];
      for(const [rx,ry] of [[144,66],[108,37]])for(let j=0;j<=48;j++){
        const a=PI*j/48;
        points.push([145+(rx===144?1:-1)*rx*cos(a),68-ry*sin(a)])
      }
      return cut(290,70,points,'#ff3773',.72,1.8,p=>{
        for(const [w,h,color] of [[130,54,gold],[117,42,'#57dc7c']]){
          p.beginPath();p.ellipse(145,68,w,h,0,PI,TAU);
          p.fillStyle=color;p.fill()
        }
        seam(p,'M12 65C12 -6 278 -6 278 65',white,1.6,[4,5])
      })
    });
    place(arc,0,-9,0,k,3);
    for(const d of [-1,1])place(cloud[turn(1)],d*(52+64*k),14+3*bob(d),d*4,1.09,4);
    const fan=memo('rain-shine',()=>cut(109,109,star(54,54,53,12),'#ff9c00',.57,1.9));
    place(fan,0,0,30*bob(2),k,4);
    withPose(0,0,7*bob(),k,()=>{
      place(memo('rain-sun',()=>disk(72,gold)),0,0,0,1,3);
      for(const d of [-1,1]){
        stroke(ctx,'M'+(14*d-6)+' -4q6 -11 12 0',ink,4.1);
        dot(ctx,21*d,5,6,'#ff855b',5);
        place(spark,89*d,-19,15*d,.98+.24*bob(d));
        place(heartChip,135*d,-29+6*bob(d),10*d,1.03)
      }
      stroke(ctx,'M-10 7Q0 23 10 7',ink,4)
    })
  })
}
function rainHelp(){
  if(gesture||state.won||state.highlight||state.tip||reduce.matches||state.value>state.target)return;
  const done=state.value===state.target,age=sec-max(startedAt,state.impact)-(done?.6:1.27);
  if(age<0||age%4.1>1.48)return;
  const p=(age%4.1)/1.48;
  const b=done?boxes.friend:!state.roomForTen||age%8.2>4.1?boxes.rainOne:boxes.rainTen;
  const y=done?18:-19+40*clamp((p-.15)/.5);
  gardenHand(b.x+(done?48:39),b.y+y,-17,.72,p,done?.5+.5*cos(2*TAU*p):ease((p-.72)/.26))
}
function rainPlay(){
  sky('#4ddffc');
  const b=boxes.rainTray;
  for(let i=0;i<4;i++)place(cloud[turn(i)],(i+.4)*W/4+17*bob(i),108+38*sin(i*2),5*bob(i),.9);
  for(let j=0;j<3;j++)ocean(['#37d8cf','#1db6ec','#086fcf'][j],b.y-b.h/2-148+j*64,t,j);
  grainLayer();
  if(state.won)confetti(wonAt,1.68);
  rainRabbit();
  if(state.won)rainSun();
  else{rainCloud(true);rainCloud(false)}
  rainBrollies();
  const text=state.won?state.value+'개 성공!':state.tip||
    (state.value===state.target?'토끼를 톡!':state.value>state.target?'화살표로 덜어 봐!':
      held('rainTray')?'우산을 쓱쓱 연주해 봐!':'구름을 아래로 쿵!');
  place(tile(348,34,state.won?gold:white,15,turn(2)),R,H-23,0,1,3);
  label(text,R,H-23,19,navy,318);
  rainHelp();spray()
}
