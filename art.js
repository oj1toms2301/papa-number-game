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
  const tree=p('M-6 0L-4 -31H4L6 0Z','#ffa754','#a85331')+
    p('M-13 -15C-37 -13 -37 -39 -22 -44C-17 -71 19 -70 22 -44C39 -38 35 -10 13 -15Q0 -8 -13 -15','url(#leaf)','#089769')+
    p('M-15 -44Q-12 -53 -4 -54','none','#f5ffcf',4)+at(13,-39,.9,pearl(0,0,-6,-4,4,6));
  const house=p('M-25 -27V0H25V-27Z','#fff5ce','#b75b34')+
    p('M-31 -26Q-34 -28 -30 -32L-4 -51Q0 -54 4 -51L30 -32Q34 -26 28 -26Z','url(#apple)','#d52b5e')+
    p('M-16 -27V-16M16 -27V-16','none','#ffb8b1',3)+
    p('M-9 0V-10A9 9 0 0 1 9 -10V0Z','url(#aqua)','#216ab1',2.5)+dot(4,-7,1.6)+
    at(-4,-39,.75,pearl(0,0,-6,5,8,-2));
  const rainbow=['#ff648d','#ffcf34','#58de86','#47b2ff'].map((color,i)=>{
    const r=58-i*6;
    return p(`M${125-r} 63A${r} ${r} 0 0 1 ${125+r} 63`,'none',color,6.5)
  }).join('');
  const flag=p('M0 0V-21L20 -15L0 -9','#ac83f8','#6543bf',2.5);
  const boat=p('M0 0V-28L-15 -3H0','white','#2479c6',2.5)+p('M-19 0H19L12 9H-12Z','url(#gold)','#cf6923',2.5);
  function island(clears){
    const beach=oval(105,82,100,16,'#d2ffff')+oval(105,80,94,15,'#61dffc')+
      p('M17 73C23 33 185 35 193 73C197 99 14 99 17 73','url(#gold)','#e18b2a',2.5)+
      p('M21 68C29 30 181 33 189 68C187 86 28 86 21 68','url(#leaf)','#099f76',2.5)+
      use('flower',34,61,.42)+use('flower',81,55,.54)+use('flower',150,57,.39);
    // Once the tree is full, replace one ornament per win.
    const ornaments=[[40,34],[62,20],[70,39],[46,19],[55,37]].slice(0,Math.max(0,clears-6))
      .map(([x,y],i)=>{
        const kind=['apple','flower','star','bubble'][Math.floor((clears-7-i)/5)%4];
        return kind==='flower'?use(kind,x,y,.45):use(kind,x-7,y-7,.12)
      }).join('');
    return svg((clears>=3?rainbow:'')+beach+
      (clears>=1?at(55,62,.92,tree):'')+(clears>=2?at(118,62,.8,house):'')+
      (clears>=4?at(118,21,.85,flag):'')+(clears>=5?at(168,62,.57,tree):'')+
      (clears>=6?at(192,85,.85,boat):'')+ornaments,'0 0 210 100','island')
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
  function install(){
    const defs={whale:whale(),frog:frog(),bunny:bunny(),basket,pad,apple,bubble,cloud,flower,star,...icons,...prize};
    document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      ${grad('leaf','#dbff5d','#8aea39','#4bcd53')}
      ${grad('aqua','#65f1ff','#2499ff','#5361eb')}
      ${grad('apple','#ff9582','#ff4965','#f72a6d')}
      ${grad('soap','#48deff','#94ffff','#efabfd','#c087ff')}
      ${grad('gold','#fff775','#ffdd23','#ffac28')}
      ${grad('glass','#fcffff','#a9eeff','#f7ffff')}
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
    if(mode==='C')v=use('cloud',108,12,.8)+p('M-41 145Q-11 119 0 105Q19 81 48 100T112 97T200 90L244 94V185H-41','#50ccff')+
      g('',use('whale',39,7,.99,-5),'bob')+g('',use('bubble',2,12,.54)+num(34,52,start+3),'float')+
      p('M-26 151Q-12 132 0 127Q42 102 72 119T133 115T199 105L253 105V183H-35','#249df4');
    if(mode==='D')v=p('M12 87Q52 55 80 92','none','white',4)+use('pad',53,66,.87)+use('pad',0,55,.54)+num(31,94.5,start+1)+
      g('',use('frog',43,5,.90),'hop')+use('flower',131,110,.93)+use('flower',145,91,.55);
    if(mode==='H')v=use('cloud',55,19,1.3)+p('M-74 156Q12 74 211 105V192H-74','#bce952')+use('bunny',60,0,.79)+
      g('',use('apple',0,12,.57)+num(34,55,start+5,'white'),'float')+use('basket',41,14,1.02)+oval(74,82,9,6,'white')+oval(128,82,9,6,'white');
    const [x,y]={C:[30,124],D:[31,29],H:[29,123]}[mode];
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
    return svg(sky,'0 0 390 192','sky')+svg(mode==='H'?hills:mode==='D'?pond:waves,'0 0 390 160','shore').replace('<svg ','<svg preserveAspectRatio="none" ')+
      (mode==='menu'?'':[[9,26],[91,mode==='C'?56:41]].map(([x,y],i)=>
        `<i class="sky-light" style="left:${x}%;top:${y}%;animation-delay:-${i*1.8}s">${svg(spark(6,6,i?4:5,mode==='H'?'#ffbf4b':'white'),'0 0 12 12')}</i>`).join(''))
  }
  const rider=()=>svg(use('bunny',31,3,.54)+use('basket',0,-4,1)+oval(36,64,8,5,'white')+oval(84,64,8,5,'white'),'0 0 120 112','rider');
  // Only the playing character changes. Previews keep using the shared artwork.
  function cheer(mode){
    if(mode==='C')return whale(true);
    if(mode==='D')return frog(true);
    const paw=p('M0 0C-21 -14 -21 8 -6 11Q1 12 3 7','white','#ab5980',1.8);
    const arms=at(44,63,1,paw)+g('translate(76 63) scale(-1 1)',paw);
    const body=p('M45 52Q36 82 47 83Q53 85 59 78Q65 85 73 83Q83 82 74 52Z','white','#ab5980',1.8)+
      oval(60,68,8,7,'#ffdae1');
    return g('',g('',body+arms,'paws')+at(31,3,.54,bunny(true)),'jumper')+use('basket',0,-4)+
      g('',oval(36,64,8,5,'white')+oval(84,64,8,5,'white'),'grip')
  }
  const twinkle=()=>svg(pearl(10,10,4,6,15,14),'0 0 20 20','cheer-star');
  return {install,icon,portrait,title,preview,scenery,rider,jar,island,cheer,twinkle}
})();
