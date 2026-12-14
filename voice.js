(() => {
  'use strict';
  const lines = {
    "cover": "구름고래야, 잘 자. 마음에 드는 고래를 골라 봐. 놀러 가려면 큰 그림을 눌러 봐.",
    "openBook": "놀러 가려면 큰 그림을 눌러 봐.",
    "sheepHelp": "화살표를 누르면 하나부터 같이 세어 줄게.",
    "map": "그림을 하나 골라 봐.",
    "onward": "다 했어! 다음 숫자로 가려면 초록 화살표를 눌러 봐.",
    "guide": "위에 있는 숫자를 누르면 다른 수도 고를 수 있어.",
    "help": "숫자를 누르면 하나부터 같이 세어 줄게.",
    "choose": "놀고 싶은 숫자를 골라 봐.",
    "style": "마음에 드는 색을 골라 봐.",
    "g0": "이불",
    "g1": "노래",
    "g2": "양 꿈",
    "g3": "빗소리",
    "g4": "달빛 길",
    "roll": "두루마리로 열 조각씩 펼쳐 봐.",
    "stamp": "빨간 도장을 콩 찍어 줘!",
    "more": "조금 더 해 볼까?",
    "fewer": "불이 더 적은 집을 찾아 봐.",
    "extra": "불이 더 많은 집을 찾아 봐.",
    "sheep": "양이 제일 적은 그림부터 눌러 봐.",
    "next": "한 마리가 더 왔어. 다음은 어디일까?",
    "last": "또 한 마리가 왔네!",
    "listen": "빗소리를 들어 봐.",
    "tap": "들은 만큼 북을 쳐 줘.",
    "big": "큰북을 한 번 치면 빗방울 열 개야.",
    "trace": "달빛 길을 따라 그려 봐. 달을 눌러도 돼.",
    "trace2": "이번엔 이 길이야.",
    "zero": "동그라미를 그려 봐.",
    "win0": "고래가 꼬리까지 따뜻해졌어!",
    "win1": "노래를 찾았네. 고래가 눈을 감았어.",
    "win2": "양들이 고래 꿈에 놀러 왔어!",
    "win3": "고래가 빗소리로 답장을 보냈어!",
    "win4": "달빛 길이 이어졌어. 고래야, 잘 자!",
    "paint": "물감으로 꾸며 봐. 책을 누르면 돌아가.",
    "unlock": "서른하나부터 마흔까지 열렸어!",
    "count": "같이 세어 보자.",
    "again": "또 놀자!",
    "pink": "분홍색",
    "blue": "하늘색",
    "soft": "파스텔",
    "bright": "쨍한 색",
    "glue": "반짝이 풀",
    "n1": "하나",
    "n2": "둘",
    "n3": "셋",
    "n4": "넷",
    "n5": "다섯",
    "n6": "여섯",
    "n7": "일곱",
    "n8": "여덟",
    "n9": "아홉",
    "n10": "열",
    "n11": "열하나",
    "n12": "열둘",
    "n13": "열셋",
    "n14": "열넷",
    "n15": "열다섯",
    "n16": "열여섯",
    "n17": "열일곱",
    "n18": "열여덟",
    "n19": "열아홉",
    "n20": "스물",
    "n21": "스물하나",
    "n22": "스물둘",
    "n23": "스물셋",
    "n24": "스물넷",
    "n25": "스물다섯",
    "n26": "스물여섯",
    "n27": "스물일곱",
    "n28": "스물여덟",
    "n29": "스물아홉",
    "n30": "서른",
    "n31": "서른하나",
    "n32": "서른둘",
    "n33": "서른셋",
    "n34": "서른넷",
    "n35": "서른다섯",
    "n36": "서른여섯",
    "n37": "서른일곱",
    "n38": "서른여덟",
    "n39": "서른아홉",
    "n40": "마흔",
    "s20": "이십",
    "s21": "이십일",
    "s22": "이십이",
    "s23": "이십삼",
    "s24": "이십사",
    "s25": "이십오",
    "s26": "이십육",
    "s27": "이십칠",
    "s28": "이십팔",
    "s29": "이십구",
    "s30": "삼십",
    "s31": "삼십일",
    "s32": "삼십이",
    "s33": "삼십삼",
    "s34": "삼십사",
    "s35": "삼십오",
    "s36": "삼십육",
    "s37": "삼십칠",
    "s38": "삼십팔",
    "s39": "삼십구",
    "s40": "사십",
    "quilt20": "천 스무 조각으로 이불을 만들어 줘.",
    "quilt21": "천 스물한 조각으로 이불을 만들어 줘.",
    "quilt22": "천 스물두 조각으로 이불을 만들어 줘.",
    "quilt23": "천 스물세 조각으로 이불을 만들어 줘.",
    "quilt24": "천 스물네 조각으로 이불을 만들어 줘.",
    "quilt25": "천 스물다섯 조각으로 이불을 만들어 줘.",
    "quilt26": "천 스물여섯 조각으로 이불을 만들어 줘.",
    "quilt27": "천 스물일곱 조각으로 이불을 만들어 줘.",
    "quilt28": "천 스물여덟 조각으로 이불을 만들어 줘.",
    "quilt29": "천 스물아홉 조각으로 이불을 만들어 줘.",
    "quilt30": "천 서른 조각으로 이불을 만들어 줘.",
    "quilt31": "천 서른한 조각으로 이불을 만들어 줘.",
    "quilt32": "천 서른두 조각으로 이불을 만들어 줘.",
    "quilt33": "천 서른세 조각으로 이불을 만들어 줘.",
    "quilt34": "천 서른네 조각으로 이불을 만들어 줘.",
    "quilt35": "천 서른다섯 조각으로 이불을 만들어 줘.",
    "quilt36": "천 서른여섯 조각으로 이불을 만들어 줘.",
    "quilt37": "천 서른일곱 조각으로 이불을 만들어 줘.",
    "quilt38": "천 서른여덟 조각으로 이불을 만들어 줘.",
    "quilt39": "천 서른아홉 조각으로 이불을 만들어 줘.",
    "quilt40": "천 마흔 조각으로 이불을 만들어 줘.",
    "house20": "불이 스무 개 켜진 집을 찾아 줘.",
    "house21": "불이 스물한 개 켜진 집을 찾아 줘.",
    "house22": "불이 스물두 개 켜진 집을 찾아 줘.",
    "house23": "불이 스물세 개 켜진 집을 찾아 줘.",
    "house24": "불이 스물네 개 켜진 집을 찾아 줘.",
    "house25": "불이 스물다섯 개 켜진 집을 찾아 줘.",
    "house26": "불이 스물여섯 개 켜진 집을 찾아 줘.",
    "house27": "불이 스물일곱 개 켜진 집을 찾아 줘.",
    "house28": "불이 스물여덟 개 켜진 집을 찾아 줘.",
    "house29": "불이 스물아홉 개 켜진 집을 찾아 줘.",
    "house30": "불이 서른 개 켜진 집을 찾아 줘.",
    "house31": "불이 서른한 개 켜진 집을 찾아 줘.",
    "house32": "불이 서른두 개 켜진 집을 찾아 줘.",
    "house33": "불이 서른세 개 켜진 집을 찾아 줘.",
    "house34": "불이 서른네 개 켜진 집을 찾아 줘.",
    "house35": "불이 서른다섯 개 켜진 집을 찾아 줘.",
    "house36": "불이 서른여섯 개 켜진 집을 찾아 줘.",
    "house37": "불이 서른일곱 개 켜진 집을 찾아 줘.",
    "house38": "불이 서른여덟 개 켜진 집을 찾아 줘.",
    "house39": "불이 서른아홉 개 켜진 집을 찾아 줘.",
    "house40": "불이 마흔 개 켜진 집을 찾아 줘.",
    "star20": "별이 스무 개야.",
    "star21": "별이 스물한 개야.",
    "star22": "별이 스물두 개야.",
    "star23": "별이 스물세 개야.",
    "star24": "별이 스물네 개야.",
    "star25": "별이 스물다섯 개야.",
    "star26": "별이 스물여섯 개야.",
    "star27": "별이 스물일곱 개야.",
    "star28": "별이 스물여덟 개야.",
    "star29": "별이 스물아홉 개야.",
    "star30": "별이 서른 개야.",
    "star31": "별이 서른한 개야.",
    "star32": "별이 서른두 개야.",
    "star33": "별이 서른세 개야.",
    "star34": "별이 서른네 개야.",
    "star35": "별이 서른다섯 개야.",
    "star36": "별이 서른여섯 개야.",
    "star37": "별이 서른일곱 개야.",
    "star38": "별이 서른여덟 개야.",
    "star39": "별이 서른아홉 개야.",
    "star40": "별이 마흔 개야.",
    "today20": "오늘은 스물이야.",
    "today21": "오늘은 스물하나야.",
    "today22": "오늘은 스물둘이야.",
    "today23": "오늘은 스물셋이야.",
    "today24": "오늘은 스물넷이야.",
    "today25": "오늘은 스물다섯이야.",
    "today26": "오늘은 스물여섯이야.",
    "today27": "오늘은 스물일곱이야.",
    "today28": "오늘은 스물여덟이야.",
    "today29": "오늘은 스물아홉이야.",
    "today30": "오늘은 서른이야.",
    "today31": "오늘은 서른하나야.",
    "today32": "오늘은 서른둘이야.",
    "today33": "오늘은 서른셋이야.",
    "today34": "오늘은 서른넷이야.",
    "today35": "오늘은 서른다섯이야.",
    "today36": "오늘은 서른여섯이야.",
    "today37": "오늘은 서른일곱이야.",
    "today38": "오늘은 서른여덟이야.",
    "today39": "오늘은 서른아홉이야.",
    "today40": "오늘은 마흔이야."
  };
  const pack = window.whaleNarration || {};
  const speech = window.speechSynthesis;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context, bus, level = 1, current, timeout, generation = 0;
  let playback, failed = false;
  const decoded = new Map();
  const effects = new Set();

  const canSpeak = !!speech && !!window.SpeechSynthesisUtterance;
  const voiceType = v => !v ? 'auto' : v.localService === false ? 'remote' : 'local';
  const voiceId = v => v ? JSON.stringify([voiceType(v), v.voiceURI, v.name, v.lang]) : 'auto';
  const retryAfter = new Map();
  let lastSource;
  function koreanVoices() {
    const rank = v => (v.localService === false ? 4 : 0) +
      (/yuna|유나/i.test(v.name) ? 0 : v.default ? 1 : 2);
    try {
      return speech.getVoices().filter(v => /^ko(?:[-_]|$)/i.test(v.lang))
        .sort((a,b) => rank(a)-rank(b));
    } catch { return []; }
  }

  function unlock() {
    if (!Audio) return;
    if (!context || context.state === 'closed') {
      try { context = new Audio(); } catch { return; }
      bus = context.createGain();
      bus.gain.value = level;
      bus.connect(context.destination);
      const blank = context.createBufferSource();
      blank.buffer = context.createBuffer(1, 1, context.sampleRate);
      blank.connect(bus);
      blank.start();
    }
    if (context.state !== 'running') context.resume().catch(() => {});
  }

  function volume(value) {
    if (Number.isFinite(value)) level = Math.min(1, Math.max(0, value));
    if (bus) bus.gain.value = level;
    if (!level) stop();
    return level;
  }

  function tone(hz, end, duration, gain, delay = 0, waveform = 'sine') {
    const t = context.currentTime + delay;
    const osc = context.createOscillator(), envelope = context.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration * 0.55);
    envelope.gain.setValueAtTime(0.0001, t);
    envelope.gain.exponentialRampToValueAtTime(gain, t + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(envelope);
    envelope.connect(bus);
    effects.add(osc);
    osc.onended = () => { effects.delete(osc); osc.disconnect(); envelope.disconnect(); };
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  const tunes = {
    win: [523, 659, 784, 1047],
    song: [659, 784, 988, 880, 784, 659, 587, 523],
    song2: [587, 659, 784, 659, 523, 494, 440, 392],
    open: [392, 494, 587, 784, 988, 1175],
    tap: [659],
    stamp: [392, 523],
    page: [494, 659],
    pop: [523, 784],
    paint: [659, 880, 988],
    star: [784, 1047, 1319]
  };

  function fx(key) {
    if (!level || !context) return;
    if (key === 'drum' || key === 'big') {
      const base = key === 'big' ? 148 : 239;
      tone(base * 1.85, base * 0.64, 0.39, 0.33);
      tone(base * 3, base * 1.08, 0.12, 0.12, 0, 'triangle');
    } else if (key === 'drop' || key === 'rain') {
      const base = key === 'drop' ? 580 : 360;
      tone(base, base * 1.66, 0.18, 0.19);
      tone(base * 1.55, base * 2.42, 0.15, 0.035, 0.015);
    } else {
      const lullaby = key === 'song' || key === 'song2';
      const beat = lullaby ? 0.33 : 0.105;
      (tunes[key] || tunes.tap).forEach((hz, i) => {
        tone(hz, hz, lullaby ? 0.99 : 0.46, 0.124, beat * i);
        tone(hz * 2.01, hz * 2, 0.28, 0.025, beat * i);
      });
    }
  }

  function cancelSpeech() {
    generation++;
    clearTimeout(timeout);
    if (playback) {
      playback.onended = null;
      playback.stop();
      playback.disconnect();
      playback = null;
    }
    if (current) {
      current.onstart = current.onend = current.onerror = null;
      current = null;
      speech.cancel();
    }
  }

  function stop() {
    cancelSpeech();
    for (const osc of effects) osc.stop();
  }

  // 한 문장이 끝날 때마다 다음 그림과 소리를 맞춘다.
  // 화면이 바뀌면 늦게 도착한 이벤트와 디코딩 결과는 모두 무시한다.
  async function fromPack(key, token, next, skip) {
    try {
      if (context.state !== 'running') {
        // 멈춘 브라우저에서 resume이 끝나지 않아도 놀이 순서는 계속된다.
        await Promise.race([context.resume(), new Promise((_,reject) => {
          timeout = setTimeout(reject, 1200);
        })]);
        if (token !== generation) return;
        clearTimeout(timeout);
        if (context.state !== 'running') throw Error('오디오 중단');
      }
      if (token !== generation) return;
      if (!decoded.has(key)) {
        // 태블릿에서 187문장 모두를 압축 해제한 채 들고 있지 않는다.
        if (decoded.size >= 16) decoded.delete(decoded.keys().next().value);
        const bytes = Uint8Array.from(atob(pack[key]), c => c.charCodeAt(0));
        decoded.set(key, context.decodeAudioData(bytes.buffer));
      }
      const buffer = await decoded.get(key);
      if (token !== generation) return;
      const src = playback = context.createBufferSource();
      src.buffer = buffer;
      src.connect(bus);
      src.onended = () => {
        src.disconnect();
        if (token !== generation || playback !== src) return;
        playback = null;
        next();
      };
      src.start();
      failed = false;
      lastSource = 'pack';
    } catch {
      if (token !== generation) return;
      decoded.delete(key);
      playback = null;
      skip();
    }
  }

  function speak(text, selected, token, next, fallback) {
    const line = current = new SpeechSynthesisUtterance(text);
    line.lang = 'ko-KR';
    if (selected) line.voice = selected;
    line.rate = 0.9;
    line.pitch = 1.06;
    line.volume = level;
    let started = performance.now();
    function finish(ok) {
      if (current !== line || token !== generation) return;
      clearTimeout(timeout);
      current = null;
      line.onstart = line.onend = line.onerror = null;
      if (!ok) {
        speech.cancel();
        fallback();
        return;
      }
      failed = false;
      lastSource = voiceType(selected);
      timeout = setTimeout(next, 70);
    }
    line.onstart = () => {
      if (current === line && token === generation) started = performance.now();
    };
    // 일부 브라우저는 정상 종료에도 elapsedTime을 0으로 준다.
    line.onend = e => finish(e.elapsedTime >= .09 || performance.now()-started >= 90);
    line.onerror = () => finish(false);
    // 시작 이벤트가 없어도 문장 전체를 읽을 시간을 준다.
    // 실제 발화 중에는 취소하지 않는다. 무응답 음성은 연속해서 부르지 않는다.
    function checkEnd() {
      if (current !== line || token !== generation) return;
      if (speech.speaking) {
        timeout = setTimeout(checkEnd, 1000);
        return;
      }
      retryAfter.set(voiceId(selected), performance.now() + 30000);
      finish(false);
    }
    timeout = setTimeout(checkEnd, 2000 + text.length * 380);
    try { speech.speak(line); } catch { finish(false); }
  }

  function play(sequence, done) {
    cancelSpeech();
    const token = generation;
    const list = Array.isArray(sequence) ? sequence : [sequence];
    let index = 0;
    const tried = new Set();
    function readMissing(text, skip) {
      if (!canSpeak) return skip();
      // 오류 때 목록을 새로 읽어 늦게 나타난 음성과 같은 종류의 다른 음성도 시도한다.
      const voices = koreanVoices();
      if (!voices.length) voices.push(null);
      const selected = voices.find(v => !tried.has(voiceId(v)) &&
        !(retryAfter.get(voiceId(v)) > performance.now()));
      if (selected === undefined) return skip();
      speak(text, selected, token, next, () => {
        tried.add(voiceId(selected));
        readMissing(text, skip);
      });
    }
    function next() {
      if (token !== generation) return;
      if (index >= list.length) { done?.(); return; }
      const item = list[index++];
      if (typeof item === 'function') { item(); next(); return; }
      if (typeof item === 'number') { timeout = setTimeout(next, item); return; }
      const text = lines[item];
      if (!text) { next(); return; }
      const skip = () => {
        failed = !!level;
        timeout = setTimeout(next, Math.min(1600, 180 + text.length * 85));
      };
      if (!level) { skip(); return; }
      if (!pack[item]) return readMissing(text, skip);
      if (!context || context.state === 'closed') return skip();
      fromPack(item, token, next, skip);
    }
    next();
  }
  window.voice = {
    unlock, stop, volume, fx, play, lines,
    get status() {
      if (!level) return 'muted';
      if (failed) return 'error';
      if (current) return voiceType(current.voice);
      if (lastSource) return lastSource;
      if (pack.map) return Audio ? 'pack' : 'missing';
      return canSpeak ? voiceType(koreanVoices()[0]) : 'missing';
    },
    get available() { return !['missing','error'].includes(this.status); }
  };
})();
