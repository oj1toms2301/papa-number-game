'use strict';
// All original vector illustrations use the same 120 × 120 character frame.
const art=(()=>{
  const ink='#27305c';
  const svg=(inside,box='0 0 120 120',cls='')=>`<svg class="${cls}" viewBox="${box}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inside}</svg>`;
  const p=(d,fill,stroke='none',w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const dot=(x,y,r,c='white')=>oval(x,y,r,r,c);
  const g=(transform,inner,cls='')=>`<g class="${cls}" transform="${transform}">${inner}</g>`;
  const at=(x,y,k,inner,r=0)=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,inner);
  const use=(which,x=0,y=0,k=1,r=0)=>at(x,y,k,`<use href="#art-${which}"/>`,r);
  const spark=(x,y,r,c='white')=>at(x,y,r/10,p('M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11',c));
  // The gloss is an inset, tapered reflection. Its silhouette stays fixed
  // while the light changes, leaving the edge and the number well clear.
  // Use the artwork's own coordinates so the inset can be checked against
  // each silhouette. One bright facet and two smaller beads per piece.
  const bead=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  const pearl=(x,y,ax,ay,bx,by)=>g('',
    p(`M${x} ${y-5}q.65 4.15 4.35 5q-3.7 .85 -4.35 5q-.65 -4.15 -4.35 -5q3.7 -.85 4.35 -5Z`,'url(#facet)')+
    p(bead(ax,ay,1.5)+bead(bx,by,1),'white'),'pearl');
  const gloss=(d,returnLight,points)=>g('',p(d,'url(#nacre)')+
    p(returnLight,'url(#bounce)')+points,'luster');
  const eye=(x,y)=>oval(x,y,4.3,5.7,ink)+dot(x-1,y-2,1.55);
  const grin=(x,y)=>at(x,y,1,p('M-6 1Q0 -8 6 1','none',ink,3.8));
  const smile=(x,y,k=1,joy=false)=>at(x,y,k,oval(-24,5,6,3.4,'#ff9099')+oval(24,5,6,3.4,'#ff9099')+
    (joy?grin(-17,0)+grin(17,0):g('',eye(-17,0)+eye(17,0),'blink'))+p('M-6 4Q0 6 6 4Q6 12 0 12Q-6 12 -6 4','#963457',ink,1.6)+oval(0,9,3.4,1.9,'#ff8199'));
  const grad=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const shine=p('M22 44Q25 32 38 28','none','white',6)+dot(46,25,2.5);
  const whale=joy=>
    p('M33 43C5 52 0 95 41 105Q82 115 101 76Q118 75 117 58Q103 56 98 67Q96 52 84 53Q78 65 91 75Q84 80 79 68Q66 30 33 43','url(#aqua)','#1864bd')+
    p('M15 82Q39 91 58 81Q70 76 83 87C66 107 27 110 15 82','#ebffff')+
    g('',p('M66 78Q92 81 78 93Q69 97 63 88','url(#aqua)','#1966bb',2.4),'fin')+
    at(5,23,.85,shine)+smile(42,69,.97,joy)+
    g('',p('M44 36Q42 25 30 23C18 20 24 9 32 14Q43 19 44 36 M48 34Q49 19 60 17C68 16 68 26 60 26Q51 26 48 34','#23c8fc')+dot(45,9,4,'#33dfff'),'spout');
  const pad=p('M108 86L82 82L113 76C118 45 90 20 55 21C22 21 4 44 5 71C5 107 74 118 108 86','#129785','#087a67',3)+
    p('M110 78L82 77L113 68C113 37 88 16 55 16C23 16 5 39 5 63C5 98 75 110 110 78','url(#leaf)','#08855f',3)+
    gloss('M14 57C18 17 88 4 105 54C84 28 40 22 14 57Z',
          'M17 74Q38 98 79 87Q37 104 17 74Z',pearl(90,40,82,36,92,47))+
    p('M19 47Q23 36 36 31','none','#ffffed',4);
  const frog=joy=>(joy?'':oval(59,94,46,11,'#24867744'))+
    p('M30 96C-2 93 16 66 27 71C32 32 83 31 89 71C109 64 115 94 91 96Z','#56d747','#147c54')+
    oval(59,82,25,18,'#feffca')+
    p('M18 49C7 20 43 9 52 30Q59 28 66 30C78 9 110 23 100 49C119 95 0 97 18 49Z','url(#leaf)','#157f54')+
    [35,83].map(x=>dot(x,38,13)+(joy?grin(x,38):eye(x,38))+oval(x,58,7,4,'#ff978e')+oval(x,94,12,6,'#93ee44')).join('')+
    p('M49 54Q59 58 69 54C66 68 52 68 49 54','#ad3455',ink,2.3)+oval(59,62,5,2,'#ff8897');
  const bunny=joy=>p('M25 55C-2 -2 38 -8 47 41L62 40C59 -10 98 -6 85 50C119 82 92 109 55 108C14 108 -3 79 25 55','white','#ab5980',3)+
    p('M32 46Q14 14 25 14Q32 12 39 43M69 42Q69 11 78 12Q86 14 78 45','#ffafba')+
    smile(54,70,1.18,joy)+
    p('M77 47C50 30 65 21 79 37C102 27 101 55 80 44Z','#ff4887','#d63068',2)+dot(79,40,5,'#ffe04e');
  const carrot=p('M69 47C51 11 73 4 78 31C89 -4 111 10 92 34C119 20 124 45 80 54Z','url(#leaf)','#208343',4)+
    p('M14 100Q23 67 49 37C68 16 108 55 87 74Q58 98 22 108Q10 111 14 100Z','#ff8525','#be481b',4)+
    p('M41 51L52 61M64 79L71 87M25 80L32 86','none','#dc501d',5)+
    p('M55 42Q61 36 68 41','none','#ffdc80',6);
  const basket=p('M11 71L109 71L101 105Q99 114 91 114L29 114Q20 114 18 105Z','url(#gold)','#b35724',3)+
    p('M33 83L37 106M50 83L52 106M70 83L68 106M87 83L83 106','none','#ee871e',6)+
    p('M11 65H109C119 65 119 80 109 80H11C1 80 1 65 11 65','#ffda55','#ae5528',3)+
    p('M17 70H55','none','#fff4ae',4)+
    dot(60,95,13,'#ff5080')+spark(60,95,9);
  const apple=p('M59 29C-6 0 -5 103 44 109Q58 104 69 109C116 117 133 1 59 29','url(#apple)','#d53258',3)+
    p('M58 32Q58 14 49 9','none','#914229',6)+p('M61 23Q68 0 95 8Q85 27 61 23','#77e244','#278553',2.6)+
    gloss('M15 60C14 31 29 22 53 34C32 33 24 44 15 60ZM68 34C88 22 107 35 105 57Q95 35 68 34Z',
          'M69 102Q91 96 103 73Q93 105 69 102Z',pearl(92,44,85,39,96,51))+
    p('M23 46Q26 38 35 36','none','#fff9f4',4);
  const bubble=dot(60,62,55,'#3397dc55')+dot(60,58,55)+dot(60,58,52,'url(#soap)')+
    dot(60,58,42,'#ffffffb5')+
    g('',dot(60,58,51,'url(#film)')+
      gloss('M14 50A47 47 0 0 1 100 33Q62 -8 14 50Z',
            'M19 80Q64 127 105 68A47 47 0 0 1 19 80Z',pearl(95,29,87,23,100,37)),'film')+
    p('M18 39Q24 24 40 19','none','white',4.5);
  const flower=Array.from({length:5},(_,i)=>g('rotate('+i*72+')',oval(0,-8,6.5,8,'#fffdf6'))).join('')+dot(0,0,6,'#ffbe22');
  const cloud=p('M3 38C-5 24 9 15 20 19C25 -4 58 -6 65 15C76 6 91 16 89 25C111 25 111 43 94 44H13Q5 44 3 38','white');
  const star=p('M53 12Q60 -2 68 13L80 34L105 39Q121 41 110 55L93 74L96 99Q97 114 83 108L60 97L35 109Q22 114 24 98L27 73L9 56Q-1 44 13 40L39 34Z','url(#gold)','#fa9929',3)+
    smile(60,61,.9);
  const album=p('M21 22Q21 13 32 13H92Q100 13 100 21V99Q100 107 92 107H32Q21 107 21 95Z','#ff7da9','#ae3874',4)+
    p('M98 90H33C22 90 22 102 33 102H98','white','#ae3874',3)+
    p('M35 14V88','none','#d83c7a',3)+p('M48 96V113L56 108L64 113V96','url(#aqua)')+
    use('star',36,22,.51)+at(87,24,.65,pearl(0,0,-7,-4,4,6));
  const icons={
    album,
    home:p('M22 57L60 24L98 57M32 55V92H48V70H72V92H88V55','#37bcfc','#186dbb',8),
    play:p('M45 34Q39 31 39 39V81Q39 89 47 85L85 64Q91 60 85 56Z','white'),
    listen:p('M18 47H33L55 29V91L33 73H18Z','#228ffb','#228ffb',6)+p('M71 43Q87 60 71 77M84 29Q114 60 84 91','none','#228ffb',8),
    check:p('M27 62L50 84L94 36','none','white',16),
    switch:p('M21 46H94L77 29M99 74H26L43 91','none','#2268ac',10)
  };
  // Four touching rows. The animated group moves inside its fixed seat.
  const seats=[[39.5,90],[60.5,90],[18.5,90],[81.5,90],[50,72],[29,72],[71,72],[39.5,54],[60.5,54],[50,36]];
  function jar(n,drop=false){
    const glass=p('M22 14V23C22 32 5 32 5 51V86Q5 105 25 105H75Q95 105 95 86V51C95 32 78 32 78 23V14Z','url(#glass)','#217cc0',3);
    const balls=seats.slice(0,n).map(([x,y],i)=>{
      const color=['apple','gold','aqua','soap','leaf'][i%5];
      const motion=drop&&i===n-1;
      const style=motion?` style="--dx:${50-x}px;--dy:${-8-y}px;--neck:${18-y}px"`:'';
      return at(x,y,1,`<g class="marble${motion?' falling':''}"${style}>`+
        p(bead(0,0,10),'url(#'+color+')','#24418f55',1)+at(-3,-4,.72,pearl(0,0,6,-2,-2,6))+
        p('M-4 6Q1 9 6 4','none','#ffffff9c',1.8)+'</g>')
    }).join('');
    const rim=p('M21 6H79C87 6 87 18 79 18H21C13 18 13 6 21 6Z','url(#glass)','#217cc0',3)+
      p('M25 10H58M13 56V49Q13 44 19 40','none','white',4)+at(81,48,.9,pearl(0,0,-7,-4,4,7));
    return svg(glass+balls+rim,'0 0 100 110','jar')
  }
  // Movable gifts have the same square frame as the friends. Their silhouettes
  // remain round even when the ground stretches to fit a different screen.
  const tree=p('M53 66H67L69 96Q70 105 80 109Q60 116 40 109Q51 104 51 96Z','#ffae5d','#af5b36')+
    p('M57 88L56 103','none','#ffe3a0',4)+
    p('M32 78C6 79 1 43 23 36C23 19 39 7 58 7C80 7 94 16 97 35C123 45 111 83 86 79Q61 97 32 78Z','url(#leaf)','#058f64',3.5)+
    gloss('M15 54Q18 42 30 39Q36 6 72 15Q43 17 39 45Q26 43 15 54Z',
      'M29 69Q57 88 92 66Q64 97 29 69Z',pearl(80,28,73,22,84,34))+
    p('M34 30Q37 21 50 18','none','#ffffd5',4)+use('flower',30,57,.54)+use('flower',84,49,.4);
  const house=p('M17 52H103V99Q103 108 94 108H26Q17 108 17 99Z','#fff7cd','#aa573b')+
    p('M19 61H101M21 100H99','none','#ffd18e',5)+
    p('M79 36V18Q79 15 83 15H92Q96 15 96 18V48Z','#ff996a','#b9503f')+
    p('M7 49L52 12Q60 5 68 12L113 49Q120 58 106 58H14Q0 58 7 49Z','url(#apple)','#ca3056',3.5)+
    gloss('M15 50L54 16Q60 11 66 16L89 36Q62 22 55 27Z','M29 52H104Q72 58 29 52Z',pearl(74,35,67,31,82,38))+
    p('M45 108V84A15 15 0 0 1 75 84V108Z','url(#aqua)','#2172b9')+dot(67,92,3,'#fff48d')+
    [31,89].map(x=>dot(x,78,10,'#ea9453')+dot(x,78,7,'#54dfff')+dot(x-2,75,2.3)).join('');
  const cloudBank=p('M4 83Q5 73 14 72C14 57 37 55 40 71C53 70 56 91 41 92H14Q3 92 4 83Z','url(#glass)','#248ed2',3);
  const rainbow=['#dd4481','#ff7894','#ffcf34','#68e68e','#47b2ff','#876aed'].map((color,i)=>{
    const r=[51,48,40,32,24,16][i];
    return p(`M${60-r} 75A${r} ${r} 0 0 1 ${60+r} 75`,'none',color,9)
  }).join('')+cloudBank+g('translate(120 0) scale(-1 1)',cloudBank)+
    p('M24 47Q29 39 39 34','none','white',4)+pearl(78,37,71,32,83,42)+spark(98,23,7,'#ffcf24');
  const flag=p('M24 20C51 -4 74 36 109 17Q114 16 112 23Q104 42 112 62Q114 66 109 69C71 88 59 48 24 72Z','url(#soap)','#5d47cd',3.5)+
    p('M32 24Q42 20 56 26','none','#f3fcff',4)+use('star',43,21,.39,7)+pearl(94,34,86,32,100,38)+
    p('M20 18V108','none','#9d5537',10)+p('M20 18V108','none','#ffbf60',5)+
    dot(20,16,11,'#b75f2d')+dot(20,16,8,'url(#gold)')+dot(18,13,2.6);
  const fronds=p('M60 40C62 16 81 4 101 12Q85 18 82 29C99 24 112 35 115 52Q94 40 85 43C96 50 95 67 88 76Q81 55 60 48Z','url(#leaf)','#098766')+
    p('M69 36Q77 23 84 20M79 36Q92 31 102 39','none','#ffffae',3);
  const palm=p('M53 42Q66 82 39 107Q60 115 77 107Q62 92 65 42Z','#ffb648','#b96028')+
    p('M59 74L65 73M56 89L66 87M49 102L69 99','none','#e48a26',4)+
    fronds+g('translate(120 0) scale(-1 1)',fronds)+
    dot(50,49,11,'#b9642c')+dot(50,49,8,'url(#gold)')+dot(69,53,12,'#b9642c')+dot(69,53,9,'url(#gold)')+
    pearl(67,50,63,46,71,55);
  const boat=p('M61 12V89','none','#a15b34',5)+p('M61 8L89 15L61 24Z','url(#apple)','#cd315c',2.5)+
    p('M54 23L11 75H54Z','url(#glass)','#2384c5')+p('M50 44L29 68H50Z','#ffffff')+
    p('M68 28Q96 38 108 75H68Q79 53 68 28Z','url(#apple)','#cd315c')+
    p('M79 43Q85 47 89 54','none','#fff7d2',4)+
    p('M6 82H114L99 102Q95 108 84 108H36Q25 108 21 102Z','url(#gold)','#b35a2b')+
    p('M19 87H57','none','#fff9d6',3)+[38,60,82].map(x=>dot(x,96,6,'#c87328')+dot(x,96,4,'white')).join('')+
    pearl(90,91,85,87,95,94);
  const parasol=p('M19 96L51 82Q56 80 62 82L105 94Q110 96 105 99L75 113Q70 115 65 113L20 101Q14 99 19 96Z','#83f8f6','#249aad')+
    p('M33 102L69 86M50 107L87 91','none','white',5)+
    g('rotate(-14 64 93)',
      p('M64 93V7','none','#9f562f',8)+p('M64 93V7','none','#ffcb72',4)+
      p('M21 45Q26 14 64 14Q102 14 107 45Q99 59 86 47Q74 59 64 47Q53 59 42 47Q31 59 21 45Z','url(#apple)','#c72c66',3.5)+
      p('M42 46Q44 24 64 16Q84 24 86 46Q74 56 64 45Q53 56 42 46Z','white')+
      p('M55 45Q54 24 64 16Q74 24 73 45Q68 49 64 46Q59 49 55 45Z','url(#apple)')+
      dot(64,13,5,'#ffc739')+pearl(93,34,88,29,98,40));
  const gifts={parasol,gift0:tree,gift1:house,gift2:rainbow,gift3:flag,gift4:palm,gift5:boat};
  function island(clears){
    const surf=p('M3 199C7 122 95 95 196 100C305 97 390 138 387 207C390 264 305 299 195 296C99 301 1 268 3 199Z','#8dffffb8')+
      p('M16 227Q7 209 14 188M37 248Q54 266 88 271M251 285Q275 284 299 277M346 253Q364 245 370 229','none','#eaffff',4)+
      dot(24,247,3)+dot(330,265,3)+spark(67,276,6)+spark(357,251,5);
    const sand=p('M15 191C14 131 96 97 192 96C295 92 377 128 375 200C377 251 296 281 194 281C81 281 12 250 15 191Z','url(#sand)','#e49830')+
      p('M36 227Q59 261 149 270M263 267Q306 262 331 244','none','#fff7ad',5);
    const lawn=p('M21 181C21 132 71 93 136 87C173 68 240 72 273 88C329 96 367 134 369 184C371 212 338 239 294 242C268 265 138 267 104 243C47 239 20 212 21 181Z','url(#meadow)','#169f78')+
      p('M29 173Q35 106 137 94Q181 71 251 90Q167 84 143 108Q62 108 29 173Z','#f7ffb8')+
      p('M36 202Q67 233 113 230Q194 266 285 230Q340 222 355 202Q333 237 291 236Q209 277 106 237Q54 232 36 202Z','#3eca68');
    const tuft=p('M-8 0Q-8 -8 0 -3Q4 -12 9 -10L6 0Z','#3ebf60');
    const garden=at(58,155,1,tuft)+at(105,116,.7,tuft)+at(314,136,1,tuft)+at(255,231,.8,tuft)+
      use('flower',55,171,.69)+use('flower',70,183,.37)+use('flower',325,151,.54)+use('flower',118,222,.5);
    // Six shell marks echo the first six gifts. Later wins change one
    // ornament at a time, keeping the open space free for dragging.
    const shells=[-1,1].flatMap(sign=>[0,1,2].map(i=>dot(195+sign*(87+i*12),258-i*4,3,'#eda44b'))).slice(0,clears).join('');
    const ornaments=[0,-1,1,-2,2].slice(0,Math.max(0,clears-6)).map((slot,i)=>{
      const x=195+slot*26,y=267-slot*slot;
      const kind=['apple','flower','star','bubble'][Math.floor((clears-7-i)/5)%4];
      return kind==='flower'?use(kind,x,y,.58):use(kind,x-10,y-10,.17)
    }).join('');
    return svg(surf+sand+lawn+garden+shells+ornaments,'0 0 390 320','island').replace('<svg ','<svg preserveAspectRatio="none" ')
  }
  const prize=[
    use('star'),
    // a chick, seal, sun, pink cat, purple octopus
    p('M49 31Q24 12 39 9Q51 10 56 25C66 -14 91 13 70 30C105 39 109 78 101 88Q95 112 57 110Q11 109 14 77Q13 42 49 31','url(#gold)','#e6941e')+
      smile(58,66,1.17)+p('M46 70Q56 59 70 70Q58 89 46 70','#ff8120'),
    p('M17 83C3 -1 118 -1 103 83Q121 110 87 99Q60 111 33 99Q-1 110 17 83','white','#2a8bcb')+
      smile(60,59,1.23)+p('M15 62L4 59M15 70L2 74M105 62L116 59M105 70L118 74','none',ink,2.5),
    Array.from({length:10},(_,i)=>g('rotate('+i*36+' 60 60)',oval(60,60-47,11,12,'#ff9728'))).join('')+dot(60,60,44,'url(#gold)')+
      smile(60,60,1.15),
    p('M13 54L19 13L47 30Q60 28 73 30L101 13L107 54Q126 110 60 109Q-5 110 13 54','#ffacc6','#d74a78')+
      smile(60,65,1.28)+p('M52 34V41M61 33V45M70 34V41','none','#f86886',5),
    p('M20 79C-6 -6 127 -5 100 79C126 103 98 115 88 96Q76 119 61 98Q45 121 34 97C16 117 -4 89 20 79','#b38bfb','#7550d9')+
      smile(60,57,1.15)+shine
  ];
  const lid=p('M59 107C45 104 9 84 5 62Q1 45 15 42Q11 23 31 24Q37 8 52 15Q61 4 72 16Q88 11 93 29Q110 29 108 47Q123 57 109 74Q91 96 59 107Z','url(#shell-pink)','#af4697',3)+
    p('M15 43Q29 53 53 96M31 25L56 94M52 16L59 89M72 17L63 89M93 30L67 93M108 47L70 96','none','#fff4f8',3);
  const shellBase=p('M8 80Q60 65 112 80Q111 108 60 111Q9 109 8 80Z','url(#shell-pink)','#af4697',3)+
    oval(60,81,51,12,'#c14595')+oval(60,83,44,8,'#ffadce');
  const shellPearl=dot(60,61,33,'url(#glass)')+dot(47,47,7)+spark(86,38,7);
  const shell=lid+shellBase+shellPearl;
  const hingedShell=()=>svg(g('',lid,'back-lid')+shellBase+g('',shellPearl,'inside')+g('',lid,'front-lid'));
  function install(){
    const defs={whale:whale(),frog:frog(),bunny:bunny(),carrot,shell,basket,pad,apple,bubble,cloud,flower,star,...icons,...gifts,...prize};
    document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      ${grad('sand','#ffed8a','#ffdf64','#ffc35b')}
      ${grad('meadow','#ecff84','#b6f75a','#77e456')}
      ${grad('leaf','#dbff5d','#8aea39','#4bcd53')}
      ${grad('aqua','#65f1ff','#2499ff','#5361eb')}
      ${grad('apple','#ff9582','#ff4965','#f72a6d')}
      ${grad('soap','#48deff','#94ffff','#efabfd','#c087ff')}
      ${grad('gold','#fff775','#ffdd23','#ffac28')}
      ${grad('glass','#fcffff','#a9eeff','#f7ffff')}
      ${grad('shell-pink','#fff6cc','#ff9cbe','#ff70b6')}
      ${grad('facet','#fffbc4','white','white','white','#b8faff')}
      <linearGradient id="nacre" x2="1" y2=".2">
        <stop stop-color="#e3ffff" stop-opacity=".12"/><stop offset=".22" stop-color="#fff" stop-opacity=".74"/>
        <stop offset=".5" stop-color="#fff8ca" stop-opacity=".18"/><stop offset=".82" stop-color="#ffe0ff" stop-opacity=".68"/>
        <stop offset="1" stop-color="#ceffff" stop-opacity=".05"/>
      </linearGradient>
      <linearGradient id="bounce">
        <stop stop-color="#ffe7ff" stop-opacity="0"/><stop offset=".42" stop-color="#b9ffff" stop-opacity=".54"/>
        <stop offset=".7" stop-color="#fffaca" stop-opacity=".84"/><stop offset="1" stop-color="#ffd2fa" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="film">
        <stop offset=".74" stop-color="white" stop-opacity="0"/>
        <stop offset=".82" stop-color="#fff0ff" stop-opacity=".48"/>
        <stop offset=".91" stop-color="#b8faff" stop-opacity=".06"/>
        <stop offset=".97" stop-color="#fff7d0" stop-opacity=".56"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      ${Object.entries(defs).map(([id,item])=>`<g id="art-${id}">${item}</g>`).join('')}
      </defs></svg>`)
  }
  const icon=(name,cls='')=>svg(use(name),undefined,cls);
  // On later visits the same six large gifts earn a new charm each.
  function present(i,clears,cls=''){
    const turn=Math.floor((clears-1-i)/6);
    const charm=turn>0?use(['star','apple','bubble'][(turn-1)%3],77,70,.37,6):'';
    return svg(use('gift'+i)+charm,undefined,cls)
  }
  function portrait(name){
    const lights=name===0||name==='star'
      ?spark(30,25,4.4)+dot(36,20,1.4)+spark(86,21,3.4)+spark(107,78,3.8):'';
    return svg(lights+use(name))
  }
  // Rounded lettering for 숫 자 섬
  function title(){
    const letters=[
      ['M37 12Q34 25 12 29M36 16L60 29M6 42H68M37 43V55M37 65Q33 76 14 82M36 69L60 82','#19b9ff','#1164bf',-5],
      ['M8 15H44M28 16Q29 48 7 65M24 38L44 61M62 8V79M62 39H75','#ff5984','#d52867',3],
      ['M26 10Q22 31 5 39M21 23L38 39M46 24H60M62 8V43M13 56H62V81H13Z','#ffbf16','#ed7923',-4]
    ];
    const sides=spark(-5,32,6,'#ffda38')+spark(3,23,2.5)+spark(296,74,5.5,'#ffed68')+spark(303,66,2.5);
    return svg(sides+[0,1,2,3,4].map(j=>letters.map(([d,c,b,r],i)=>at(24+i*84,20+(i===1?-6:0)+[8,5,5,4,0][j],1,p(d,'none',['#2580b952','white',b,b,c][j],[33,32,21,18,15][j]),r)).join('')).join(''),'0 0 290 126','logo')
  }
  function preview(mode,start){
    // The small pad is flatter than the other two previews.
    const num=(x,y,n,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${mode==='D'?23:26}" font-weight="950" fill="${c}">${n}</text>`;
    let v;
    // Landscape cards clip the scenery well beyond the preview's left edge.
    if(mode==='C')v=use('cloud',108,12,.8)+p('M-1024 111H-176C-95 111 -57 147 -25 128Q-11 119 0 105Q19 81 48 100T112 97T200 90L244 94V280H-1024Z','#50ccff')+
      g('',use('whale',39,7,.99,-5),'bob')+g('',use('bubble',2,12,.54)+num(34,52,start+3),'float')+
      p('M-1024 123H-176C-105 123 -60 151 0 127Q42 102 72 119T133 115T199 105L253 105V280H-1024Z','#249df4');
    if(mode==='D')v=p('M12 87Q52 55 80 92','none','white',4)+use('pad',53,66,.87)+use('pad',0,55,.54)+num(31,94.5,start+1)+
      g('',use('frog',43,5,.90),'hop')+use('flower',131,110,.93)+use('flower',145,91,.55);
    if(mode==='H')v=use('cloud',55,19,1.3)+p('M-1024 113H-176C-112 113 -80 152 -35.08 127.72Q51.8 80.2 211 105V280H-1024Z','#bce952')+use('bunny',52,-1,.52)+
      [0,1].map(i=>use('basket',i*80,52,.68)+num(i*80+41,89,start+2+i*4)).join('');
    if(mode==='N'){
      const first=start===20?20:30;
      v=g('',use('bunny',4,4,.75),'hop')+use('carrot',85,11,.63)+[0,1,2].map(i=>
        at(i*54,88,1,'<rect width="51" height="46" rx="12" fill="'+(i===1?'#ffdf5d':'white')+'"/>'+num(25,33,first+i))).join('')
    }
    if(mode==='Q')v=g('',use('whale',52,-4,.92),'bob')+use('shell',0,34,.91)+spark(125,105,9);
    const [x,y]={C:[30,124],D:[31,29],H:[29,123],N:[24,59],Q:[36,30]}[mode];
    return svg(v+spark(x,y,5)+dot(x+7,y-5,1.25),'0 0 162 140','preview')
  }
  function scenery(mode){
    const sky=use('cloud',-42,65,1.42)+use('cloud',285,9,1.38);
    const waves=p('M0 60Q46 22 94 50T206 47T322 55T420 39V200H0','#5fdffd')+
      p('M0 84Q53 51 105 81T226 82T344 88T410 77V200H0','#23bff7')+
      p('M0 113Q33 86 84 113T177 114T270 108T397 117V200H0','#259dfa')+
      p('M21 86q12 -6 23 0M296 119q8 -4 17 0M57 134q13 -7 26 0','none','#b1fcff',4);
    const hills=p('M0 30Q117 17 279 126L390 154V202H0','#87e75f')+
      p('M0 160Q211 43 390 46V205H0','#54d685')+
      use('flower',49,101,.66)+use('flower',70,112,.4)+use('flower',341,86,.7);
    const pond=p('M-9 98Q22 107 45 95M13 112Q39 114 54 104M330 69Q356 83 397 71M345 85Q366 94 390 87','none','#9bf8ed',3)+
      use('flower',360,64,.75)+use('flower',11,89,.58);
    return svg(sky,'0 0 390 192','sky')+svg(mode==='H'||mode==='N'?hills:mode==='D'?pond:waves,'0 0 390 160','shore').replace('<svg ','<svg preserveAspectRatio="none" ')+
      (mode==='menu'?'':[[9,26],[91,mode==='C'?56:41]].map(([x,y],i)=>
        `<i class="sky-light" style="left:${x}%;top:${y}%;animation-delay:-${i*1.8}s">${svg(spark(6,6,i?4:5,mode==='H'?'#ffbf4b':'white'),'0 0 12 12')}</i>`).join(''))
  }
  const rider=()=>svg(use('bunny',31,3,.54)+use('basket',0,-4,1)+oval(36,64,8,5,'white')+oval(84,64,8,5,'white'),'0 0 120 112','rider');
  // Only the playing character changes. Previews keep using the shared artwork.
  function cheer(mode){
    if(mode==='C'||mode==='Q')return whale(true);
    if(mode==='N')return at(2,0,.94,bunny(true))+
      use('carrot',31,44,.65,28)+
      p('M31 94C21 88 19 105 29 106C39 107 40 99 31 94M72 94C82 86 89 100 80 105C71 109 65 101 72 94','white','#ab5980',2.5)+
      spark(102,66,10,'#ffbd17')+spark(9,48,7,'#ffbd17');
    if(mode==='D')return frog(true);
    const paw=p('M0 0C-21 -14 -21 8 -6 11Q1 12 3 7','white','#ab5980',1.8);
    const arms=at(44,63,1,paw)+g('translate(76 63) scale(-1 1)',paw);
    const body=p('M45 52Q36 82 47 83Q53 85 59 78Q65 85 73 83Q83 82 74 52Z','white','#ab5980',1.8)+
      oval(60,68,8,7,'#ffdae1');
    return g('',g('',body+arms,'paws')+at(31,3,.54,bunny(true)),'jumper')+use('basket',0,-4)+
      g('',oval(36,64,8,5,'white')+oval(84,64,8,5,'white'),'grip')
  }
  const twinkle=()=>svg(pearl(10,10,4,6,15,14),'0 0 20 20','cheer-star');
  return {install,icon,hingedShell,present,portrait,title,preview,scenery,rider,jar,island,cheer,twinkle}
})();
