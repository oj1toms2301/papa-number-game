// The first pointer gesture opens the audio graph. No remote speech fallback.
const sound=(()=>{
  let ac,player,unlocked=false,failed=false;
  let playing=null,pending=null,lastNumber=null;
  const buffers=new Map();
  const useGraph=()=>ac&&!state.mute&&location.protocol!=='file:';
  function resume(){
    if(ac&&ac.state!=='running')ac.resume().then(()=>{failed=false}).catch(()=>{failed=true})
  }
  function open(){
    if(!ac){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio)ac=new Audio()
    }
    resume();
    if(ac&&!unlocked){
      const b=ac.createBufferSource();b.buffer=ac.createBuffer(1,1,22050);
      b.connect(ac.destination);b.start();unlocked=true
    }
    if(location.protocol==='file:'&&!player){
      player=new window.Audio('audio/n1.m4a');player.playsInline=true;
      player.muted=true;player.play().then(()=>{if(player.muted){player.pause();player.muted=false}}).catch(()=>{})
    }
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&unlocked)resume()});

  function stop(){
    const old=playing;
    pending?.resolve(false);pending=null;
    playing=null;lastNumber=null;
    old?.cancel?.();old?.resolve(false)
  }
  function load(name){
    if(!buffers.has(name)){
      // A broken fetch or decoder must not trap the success screen.
      const controller=new AbortController();
      let timer;
      const timeout=new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null)},2800)});
      const decoded=fetch('audio/'+name+'.m4a',{signal:controller.signal}).then(r=>{
        if(!r.ok)throw Error(name);return r.arrayBuffer()
      }).then(b=>ac.decodeAudioData(b)).catch(()=>null);
      buffers.set(name,Promise.race([decoded,timeout]).then(b=>{
        clearTimeout(timer);if(!b)buffers.delete(name);return b
      }))
    }
    return buffers.get(name)
  }
  function playOne(request,buf){
    return new Promise(resolve=>{
      let source,media,timer,settled=false;
      function finish(ok){
        if(settled)return;
        settled=true;clearTimeout(timer);request.cancel=null;
        if(source){
          source.onended=null;
          if(!ok){try{source.stop()}catch{}}
          source.disconnect()
        }
        if(media){media.onended=media.onerror=null;if(!ok)media.pause()}
        if(request===playing)failed=!ok;
        resolve(ok)
      }
      request.cancel=()=>finish(false);
      // Normal transitions always follow onended. Only stalled clocks time out.
      function watch(clock){
        const before=clock();
        timer=setTimeout(()=>{
          if(clock()>before)watch(clock);
          else finish(false)
        },3000)
      }
      if(state.mute){timer=setTimeout(()=>finish(true),550);return}
      try{
        if(buf){
          source=ac.createBufferSource();source.buffer=buf;source.connect(ac.destination);
          source.onended=()=>finish(true);source.start();
          const deadline=ac.currentTime+buf.duration+1;
          watch(()=>Math.min(ac.currentTime,deadline))
        }else{
          player||=new Audio();media=player;media.muted=false;
          media.src='audio/'+request.name+'.m4a';
          media.onended=()=>finish(true);media.onerror=()=>finish(false);
          media.play().catch(()=>finish(false));
          watch(()=>media.currentTime)
        }
      }catch{finish(false)}
    })
  }
  async function run(request){
    playing=request;
    if(request.win&&(state.mute||lastNumber===request.names[0]))request.names=request.names.slice(1);
    for(let i=0;i<request.names.length;i++){
      const name=request.name=request.names[i];
      // A failed request may use the media fallback once. Retry Web Audio
      // for the next clip so one missing file cannot downgrade the whole run.
      const buf=useGraph()?await load(name):null;
      if(playing!==request)return;
      if(!pending){
        request.step(i);
        // Only a spoken group during a guided count gets a beat. Starting
        // from the audio step keeps silent play and slow loads in sync.
        request.beatAt=null;
        if(request.counting&&/^n[1-4]0$/.test(name)&&name==='n'+state.highlight&&
          !state.won&&!document.hidden&&playing===request){
          request.beatAt=now();
          fx('wood',state.highlight/10)
        }
      }
      if(playing!==request)return;
      const ok=await playOne(request,buf);
      if(playing!==request)return;
      if(ok&&/^n\d+$/.test(name))lastNumber=name;
      if(pending){
        const next=pending;pending=null;
        request.resolve(false);run(next);return
      }
    }
    playing=null;request.resolve(true);request.end()
  }
  // Protect exactly one file, including its load. Never build up a backlog
  // of old numbers while a child holds a pump or sweeps past many buds.
  function queue(names,step=()=>{},end=()=>{},win=false,counting=false){
    if(!Array.isArray(names))names=[names];
    if(useGraph())for(const name of names)load(name);
    return new Promise(resolve=>{
      const request={names,step,end,resolve,win,counting};
      if(!playing){run(request);return}
      pending?.resolve(false);pending=request
    })
  }
  function say(...args){stop();return queue(...args)}
  function count(names,step,end){return queue(names,step,end,false,true)}
  function queueWin(number,cheer,end){
    // On a fast tap the right number may still be waiting behind another
    // number. Retain it before cheering, without repeating a spoken count.
    return queue([number,cheer],undefined,end,true)
  }
  function fx(name,pitch=0){if(ac&&!state.mute)window.playFX?.(ac,name,pitch,(name==='piano'||name==='pond'||name==='bubble'||name==='capsule'||name==='ratchet')&&(!!playing||state.won))}
  return {open,stop,say,queue,count,queueWin,fx,get counting(){return !!playing?.counting},get current(){return playing?.name},
    get beatAt(){return playing?.beatAt},
    get status(){return failed?'error':ac?.state||'ready'}}
})();
