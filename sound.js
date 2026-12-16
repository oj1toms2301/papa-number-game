'use strict';
window.sound=(()=>{
  let context, current, voice, ticket=0, media, finishMedia, unlocked=false;
  const buffers=new Map();
  let compliment;
  // Leading/trailing silence (ms) from voice/fix10, fix10d, fix12, fix17, fix18v, fix20v, fix21 and fix22.tsv.
  const speechGap=700;
  const edges={
    C:[10,18],D:[0,0],H:[0,6],N:[0,45],Q:[7,53],count:[0,0],next:[32,16],done:[6,29],
    cheer1:[19,48],cheer2:[10,42],cheer3:[15,48]
  };
  [[0,47],[1,59],[11,48],[12,53],[13,52],[12,48],[14,51],
   [15,49],[14,51],[6,50],[12,53],[19,47],[18,48],[16,48],
   [19,49],[17,49],[19,55],[16,47],[14,50],[37,49],[18,47]]
    .forEach((pair,i)=>edges['n'+(20+i)]=pair);
  const gap=(from,to,ms=speechGap)=>ms-(edges[from]?.[1]??0)-(edges[to]?.[0]??0);
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let pathEnd,quietUntil=0,fadeTimer;
  const clock=()=>context?context.currentTime*1000:performance.now();
  function open(){
    try {
      context??=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state!=='running')context.resume().catch(()=>{});
      if(!unlocked){
        const b=context.createBufferSource();
        b.buffer=context.createBuffer(1,1,context.sampleRate);
        b.connect(context.destination); b.start(); unlocked=true
      }
    } catch {}
    if(!media&&(!context||location.protocol==='file:')){
      media=new Audio('audio/go.m4a');media.playsInline=true;media.muted=true;
      media.play().then(()=>{if(media.muted)media.pause()}).catch(()=>{})
    }
  }
  // On touch Safari grants user activation at touchend. Retry on each gesture.
  for(const event of ['pointerdown','touchend','click','keydown'])
    addEventListener(event,open,{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();else if(unlocked)open()
  });
  function usesBuffers(){
    return !!context&&location.protocol!=='file:'
  }
  function load(name){
    if(!usesBuffers())return null;
    if(!buffers.has(name)){
      // Older Safari has AbortController but no AbortSignal.timeout().
      const controller=window.AbortController&&new AbortController();
      const timer=controller&&setTimeout(()=>controller.abort(),4200);
      const result=fetch('audio/'+name+'.m4a',{signal:controller?.signal})
        .then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b))
        .catch(()=>{buffers.delete(name);return null})
        .finally(()=>clearTimeout(timer));
      buffers.set(name,result)
    }
    return buffers.get(name)
  }
  function preload(...names){
    for(const name of names)if(typeof name==='string')load(name)
  }
  function stop(replacing=false){
    const interrupted=replacing&&current&&(!voice||voice.start<=context.currentTime);
    ticket++;current=null;pathEnd=null;
    if(!replacing)quietUntil=0;
    // A second tap during the fade must also respect the quiet interval.
    if(interrupted)quietUntil=clock()+100+150;
    if(voice){
      const {source,gain,start}=voice;
      const now=context.currentTime;
      const end=start>now?now:now+(interrupted ? .100 : .018);
      gain.setValueAtTime(1,now);
      gain.linearRampToValueAtTime(0,end);
      source.stop(end);
      voice=null
    }
    if(interrupted&&media&&!media.paused){
      const start=performance.now();
      fadeTimer=setInterval(()=>{
        const volume=Math.max(0,1-(performance.now()-start)/100);
        media.volume=volume;
        if(!volume){clearInterval(fadeTimer);media.pause()}
      },10)
    }else if(!replacing){
      clearInterval(fadeTimer);media?.pause()
    }
    compliment?.pause();
    finishMedia?.() // pause() does not fire ended.
  }
  function playMedia(player){
    return new Promise(resolve=>{
      const finish=success=>{
        if(finishMedia!==finish)return;
        finishMedia=player.onended=player.onerror=null;
        resolve(success)
      };
      finishMedia=finish;
      player.onended=()=>finish(true);
      player.onerror=()=>finish(false);
      player.play().catch(()=>finish(false))
    })
  }
  // Prepare the short reaction on its own media channel while the number plays.
  // Keep the normal speech channel available as a fallback on gesture-only players.
  async function praise(number,name,celebrate,waitAfter=true){
    const key=ticket;
    if(usesBuffers()){
      if(!compliment){
        const player=new Audio();
        try{
          context.createMediaElementSource(player).connect(context.destination);
          compliment=player
        }catch{ /* Use the speech buffer on devices without a media source. */ }
      }
      if(compliment)compliment.src='audio/'+name+'.m4a'
    }
    const last=await number;
    if(key!==ticket)return;
    // The four notes occupy 702 ms. Keep both voices clear of the last note.
    if(celebrate){
      await wait(gap(last,null,150));
      if(key!==ticket)return;
      celebrate()
    }
    await wait(celebrate?Math.max(730,gap(last,name)):gap(last,name));
    if(key!==ticket)return; // Leaving the game or hiding the page calls stop().
    if(compliment){
      current=name;
      const ok=await playMedia(compliment);
      if(key!==ticket)return;
      current=null;
      if(!ok)await say(name)
    }else await say(name);
    // Don't run the next round's number into the end of the compliment.
    if(waitAfter)await wait(gap(name))
  }
  function say(...names){return sequence(names)}
  async function sequence(names,cue,{pause,finished}={}){
    // D speaks on touch. Only use the remaining pause after a completed cue.
    const ended=pathEnd;
    stop(typeof round!=='undefined'&&round&&'CDHNQ'.includes(round.mode));
    const key=ticket;
    preload(...names);
    let previous=ended!=null&&/^n\d/.test(names[0])?'D':null;
    let end=ended;
    for(const [index,name] of names.entries()){
      const buffer=await load(name);
      if(key!==ticket)return;
      const due=Math.max(quietUntil,previous?end+gap(previous,name,pause?.(previous,index)):0);
      // Schedule speech against the audio clock. Keep repeated numbers
      // individually interruptible, also on the file:// media player.
      if(due>clock()&&(cue||!buffer||name==='H'||previous==='H'||(/^n\d/.test(previous)&&/^n\d/.test(name)))){
        await wait(due-clock());
        if(key!==ticket)return
      }
      current=name;
      cue?.(name,index);
      if(buffer){
        await new Promise(resolve=>{
          const source=context.createBufferSource(),volume=context.createGain();
          source.buffer=buffer;
          source.connect(volume).connect(context.destination);
          const start=Math.max(context.currentTime,due/1000);
          voice={source,gain:volume.gain,start};
          end=(start+buffer.duration)*1000;
          source.onended=resolve;source.start(start)
        })
      }else{
        clearInterval(fadeTimer);
        media??=new Audio();media.volume=1;media.muted=false;media.src='audio/'+name+'.m4a';
        await playMedia(media);
        end=clock()
      }
      if(key!==ticket)return;
      current=null;voice=null;previous=name;
      if(name==='D')pathEnd=end;
      finished?.(name,index)
    }
    return previous
  }
  function fx(type,step=0){
    if(!context)return;
    const notes={drop:[410],pop:[530,810],hop:[392,494,587].slice(step,step+1),
      glide:[330],win:[523,659,784,1046],soft:[300]}[type];
    notes.forEach((hz,i)=>{
      const start=context.currentTime+i*(type==='pop'?.047:.104);
      const osc=context.createOscillator(),gain=context.createGain();
      const len=type==='win'?.38:type==='soft'?.22:.15;
      osc.frequency.setValueAtTime(type==='win'?hz:hz*.72,start);
      osc.frequency.exponentialRampToValueAtTime(hz,start+.044);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(type==='soft'?.049:.058,start+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,start+len);
      osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+len+.01)
    })
  }
  return {open,stop,preload,say,sequence,praise,fx,gap,speechGap,usesBuffers,get current(){return current},get status(){return context?.state}}
})();
