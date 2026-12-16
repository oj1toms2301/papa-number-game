'use strict';
window.sound=(()=>{
  let context, current, voice, ticket=0, media, finishMedia, unlocked=false;
  const buffers=new Map();
  let compliment;
  // Leading/trailing silence (ms) from voice/fix10, fix10d, fix12, fix17 and fix18v.tsv.
  const speechGap=700;
  const edges={
    C:[10,18],D:[0,0],H:[0,6],N:[32,52],Q:[7,53],count:[0,0],
    cheer1:[19,48],cheer2:[10,42],cheer3:[15,48]
  };
  [[0,51],[0,8],[11,48],[12,53],[13,52],[12,48],[14,51],
   [15,49],[14,51],[0,3],[12,53],[21,47],[19,48],[16,48],
   [19,49],[17,49],[18,55],[16,47],[14,49],[37,49],[18,47]]
    .forEach((pair,i)=>edges['n'+(20+i)]=pair);
  const gap=(from,to)=>speechGap-(edges[from]?.[1]??0)-(edges[to]?.[0]??0);
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let pathEnd;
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
  function stop(){
    ticket++; current=null;pathEnd=null;
    if(voice){
      // Fade only the outgoing voice. The next one can start right away.
      const {source,gain}=voice;
      const now=context.currentTime,end=now+.018;
      gain.setValueAtTime(1,now);
      gain.linearRampToValueAtTime(0,end);
      source.stop(end);
      voice=null
    }
    media?.pause();compliment?.pause();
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
  async function praise(number,name){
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
    await wait(gap(last,name));
    if(key!==ticket)return; // Leaving the game or hiding the page calls stop().
    if(compliment){
      current=name;
      const ok=await playMedia(compliment);
      if(key!==ticket)return;
      current=null;
      if(!ok)await say(name)
    }else await say(name);
    // Don't run the next round's number into the end of the compliment.
    await wait(gap(name))
  }
  async function say(...names){
    // D speaks on touch. Only use the remaining pause after a completed cue.
    const ended=pathEnd;
    stop();
    const key=ticket;
    preload(...names);
    let previous=ended!=null&&/^n\d/.test(names[0])?'D':null;
    let end=ended;
    const clock=()=>context?context.currentTime*1000:performance.now();
    for(const name of names){
      const buffer=await load(name);
      if(key!==ticket)return;
      const due=previous?end+gap(previous,name):0;
      // Schedule speech against the audio clock. Keep repeated numbers
      // individually interruptible, also on the file:// media player.
      if(due>clock()&&(!buffer||(/^n\d/.test(previous)&&/^n\d/.test(name)))){
        await wait(due-clock());
        if(key!==ticket)return
      }
      current=name;
      if(buffer){
        await new Promise(resolve=>{
          const source=context.createBufferSource(),volume=context.createGain();
          voice={source,gain:volume.gain};
          source.buffer=buffer;
          source.connect(volume).connect(context.destination);
          const start=Math.max(context.currentTime,due/1000);
          end=(start+buffer.duration)*1000;
          source.onended=resolve;source.start(start)
        })
      }else{
        media??=new Audio();media.muted=false;media.src='audio/'+name+'.m4a';
        await playMedia(media);
        end=clock()
      }
      if(key!==ticket)return;
      current=null;voice=null;previous=name;
      if(name==='D')pathEnd=end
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
      gain.gain.linearRampToValueAtTime(type==='soft'?.032:.058,start+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,start+len);
      osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+len+.01)
    })
  }
  return {open,stop,preload,say,praise,fx,gap,usesBuffers,get current(){return current},get status(){return context?.state}}
})();
