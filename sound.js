'use strict';
window.sound=(()=>{
  let context, current, voice, ticket=0, media, finishMedia, unlocked=false;
  const buffers=new Map();
  let compliment;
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
    ticket++; current=null;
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
    await number;
    await new Promise(resolve=>setTimeout(resolve,90));
    if(key!==ticket)return; // Leaving the game or hiding the page calls stop().
    if(!compliment)return say(name);
    current=name;
    const ok=await playMedia(compliment);
    if(key!==ticket)return;
    current=null;
    if(!ok)return say(name)
  }
  async function say(...names){
    stop();
    const key=ticket;
    preload(...names);
    for(const name of names){
      // Numeric entries are quiet gaps in milliseconds, cancelled by replay.
      if(typeof name==='number'){
        await new Promise(resolve=>setTimeout(resolve,name));
        if(key!==ticket)return;
        continue
      }
      const buffer=await load(name);
      if(key!==ticket)return;
      current=name;
      if(buffer){
        await new Promise(resolve=>{
          const source=context.createBufferSource(),volume=context.createGain();
          voice={source,gain:volume.gain};
          source.buffer=buffer;
          source.connect(volume).connect(context.destination);
          source.onended=resolve;source.start()
        })
      }else{
        media??=new Audio();media.muted=false;media.src='audio/'+name+'.m4a';
        await playMedia(media)
      }
      if(key!==ticket)return;
      current=null;voice=null
    }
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
  return {open,stop,preload,say,praise,fx,usesBuffers,get current(){return current},get status(){return context?.state}}
})();
