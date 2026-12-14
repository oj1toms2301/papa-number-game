/* Handmade foley. One short mono buffer per sound, shared by repeated touches. */
(() => {
  'use strict';
  const banks = new WeakMap();
  const rate = 24000;
  const duration = new Map(Object.entries({
    capsule: .52, ratchet: .12, pond: .53, bubble: .28, wood: .14, piano: .72, fan: .55, post: .44, scoop: .53, encore: .58,
    rain: .46, beads: .39, pizza: .48, glide: .56, garden: .52, candy: .45, acorn: .51, duck: .42, cake: .59, jump: .39, chime: .49, tear: .31, train: .31, whistle: .74, paper: .17, fish: .26, flower: .33, balloon: .37, pop: .13,
    sticker: .27, win: .60, gift: .81, star: .4, half: .36, ten: .50
  }));

  const semitones = [0,0,2,4,5,7,9,11,12,14,16];
  function build(context, name, step, quiet) {
    const out = context.createBuffer(1, Math.ceil(rate * duration.get(name)), rate);
    const samples = out.getChannelData(0);
    // Local seed keeps the paper fibres independent of the game's number draws.
    let seed = 57193;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // Each brush of paper or air has a different bandwidth and a soft edge.
    function air(at, span, amount, cutoff) {
      let a = 0, b = 0;
      const k = 1 - Math.exp(-6.283 * cutoff / rate);
      const start = Math.round(at * rate);
      const size = Math.min(samples.length - start, Math.round(span * rate));
      for (let i = 0; i < size; i++) {
        a += k * (2 * random() - 1 - a);
        b += .10 * (a - b);
        const e = Math.sin(Math.PI * i / size);
        samples[start + i] += amount * (a - b) * e * e;
      }
    }
    function rustle(at, span, amount) {
      air(at, span, amount * .63, 1450);
      for (let i = 0; i < 18; i++) {
        const p = random();
        air(at + span * p * .8, (.003 + random() * .015),
          amount * (.25 + random()) * Math.sin(Math.PI * p), 1700 + random() * 3500);
      }
    }

    // Damped resonances; each can bend independently as a surface relaxes.
    function ring(at, hz, amount, decay, bend = 0, bendTime = .012) {
      const start = Math.round(at * rate);
      const size = Math.min(samples.length - start, Math.ceil(decay * rate * 7));
      let phase = 0;
      for (let i = 0; i < size; i++) {
        const t = i / rate;
        phase += 2 * Math.PI / rate * (hz + bend * Math.exp(-t / bendTime));
        const env = Math.min(1, t * 400, (size - i) / 180) * Math.exp(-t / decay);
        samples[start + i] += amount * Math.sin(phase) * env;
      }
    }
    function pluck(at, hz, gain) {
      air(at, .015, .051 * gain, 2700);
      ring(at, hz, .088 * gain, .095, 7);
      ring(at, hz * 2.006, .021 * gain, .043, 18);
      ring(at, hz * 3.71, .016 * gain, .031);
      ring(at, 237, .042 * gain, .029, 82);
    }

    switch (name) {
      case 'ratchet': {
        // The wooden tooth and the spring clicking back into place.
        const gain=quiet?.52:1;
        ring(0,423+step*8,.063*gain,.018,91,.004);
        ring(.019,631,.038*gain,.014,37);
        air(0,.023,.052*gain,1850);
        break;
      }
      case 'capsule': {
        // A rolling shell makes shorter, softer bounces before it opens.
        const gain=quiet?.54:1,hz=294*2**(semitones[step]/12);
        for(const [i,at] of [0,.106,.18,.229].entries()){
          const strength=gain*(1-i*.19);
          ring(at,256+39*i,.092*strength,.027,140,.008);
          ring(at,712+59*i,.027*strength,.016,82);
          air(at,.032,.046*strength,1430)
        }
        pluck(.254,hz,.75*gain);
        pluck(.31,1.5*hz,.47*gain);
        break;
      }
      case 'wood':
        // A quiet, felt-tipped tap. Leave the rest of the word clear.
        ring(0,294,.055,.023,38,.005);
        ring(.002,808,.012,.014,34);
        air(.001,.019,.023,1850);
        break;
      case 'encore':
        // Let the last low G speak first, then answer with a soft fifth
        // and octave as the paper friend reaches the top of its jump.
        rustle(.04,.22,.041);
        pluck(.115,587.33,.61);
        pluck(.240,784,.57);
        break;
      case 'bubble':
      case 'pond': {
        // A round upward glug. The net flick adds two quieter droplets.
        const hz=330*2**(semitones[step]/12),net=name==='pond';
        const gain=(quiet?.52:1)*(net?1:.77);
        ring(0,hz,.106*gain,.069,-.55*hz,.022);
        ring(.002,2.01*hz,.024*gain,.045,-hz,.017);
        if(net){
          air(.012,.16,.081*gain,1760);
          ring(.114,hz*1.5,.069*gain,.053,-.82*hz,.015);
          ring(.199,hz*2,.043*gain,.052,-hz,.011)
        }
        break;
      }
      case 'piano': {
        // A felt hammer, a pair of slightly detuned strings and a short soundboard tail.
        const keys=step?[step]:[1,3,5];
        // Keep spoken counts and flag cues above a fast run of overlapping notes.
        const gain=(step?1:.61)*(quiet?.55:1);
        air(0,.024,.058*gain,1800);
        for(const [i,k] of keys.entries()){
          const hz=261.626*2**(semitones[k]/12),at=.004+i*.024;
          ring(at,hz,.084*gain,.193,1.7);
          ring(at,hz*1.003,.042*gain,.15);
          ring(at,hz*2.002,.043*gain,.113);
          ring(at,hz*3.008,.017*gain,.077);
          ring(at,hz*4.014,.011*gain,.043)
        }
        break;
      }
      case 'fan': {
        // Two strokes of the pleats, then a high, quiet wooden note.
        const hz=440 * 2 ** (semitones[step]/12);
        air(0,.25,.14,1250);
        rustle(.07,.13,.043);
        air(.14,.2,.097,1750);
        pluck(.065,hz,.78);
        ring(.22,1.5*hz,.032,.067,14);
        break;
      }
      case 'post': {
        // A cushioned rubber stamp, then the envelope flops onto the pile.
        const hz=392 * 2 ** (semitones[step]/12);
        ring(0,116,.13,.043,170,.012);
        air(.004,.045,.13,970);
        rustle(.039,.128,.073);
        pluck(.087,hz,.84);
        ring(.17,hz*1.5,.032,.046,15);
        break
      }
      case 'scoop': {
        // A little scrape, a rising glissando and two soft waffle taps.
        const hz=392 * 2 ** (semitones[step]/12);
        rustle(0,.14,.084);
        ring(.025,hz,.10,.089,-hz*.64,.067);
        ring(.029,hz*2,.027,.057,-hz*1.28,.067);
        ring(.224,235,.087,.038,148,.022);
        pluck(.303,hz,.63);
        break
      }
      case 'chime':
        // A wooden bar with a short soft attack and a near-fourth partial.
        pluck(0,392,.93);
        ring(.003,1556,.023,.036);
        ring(.007,392,.036,.125);
        break;
      case 'glide':
        rustle(0,.23,.055);
        pluck(.002,392,.74);pluck(.087,494,.68);pluck(.175,587,.61);
        break;
      case 'rain': {
        // A soft patter, then a water drop bouncing off a paper canopy.
        const hz=349 * 2 ** (semitones[step]/12);
        air(0,.115,.038,1850);
        ring(.006,hz*1.5,.061,.044,-hz*.9,.012);
        ring(.112,hz,.097,.082,-hz*.61,.017);
        ring(.113,hz*2.01,.019,.046,-hz,.014);
        break
      }
      case 'beads': {
        // Soft wooden clicks, then the last bead rings against the clasp.
        const hz=392 * 2 ** (semitones[step]/12);
        for(const at of [0,.046,.082]){
          air(at,.013,.035,3200);
          ring(at,hz*.74,.067,.017,75)
        }
        pluck(.117,hz,.82);
        break
      }
      case 'pizza': {
        // The string recoils before the cheese hits the crust.
        const hz=330 * 2 ** (semitones[step]/12);
        ring(0,hz*.75,.085,.065,hz*.83,.038);
        rustle(.059,.115,.07);
        pluck(.125,hz,.76);
        break
      }
      case 'garden': {
        // A short pour and three droplets landing on the same paper leaf.
        const hz=392 * 2 ** (semitones[step]/12);
        air(0,.31,.061,1950);
        for(const [at,mul,gain] of [[0,1,.085],[.093,1.5,.062],[.218,2,.048]]){
          ring(at,hz*mul,gain,.058,-hz*mul*.56,.024);
          air(at,.026,.046,2750)
        }
        break
      }
      case 'candy': {
        // Paper floss winding up, then popping loose from the spindle.
        const hz=392 * 2 ** (semitones[step]/12);
        air(0,.23,.095,1550);
        ring(.012,hz,.108,.083,-hz*.62,.052);
        pluck(.14,hz*1.5,.52);
        break
      }
      case 'acorn': {
        // A bent twig springs back. Two softer wood taps follow the snap.
        const hz=294 * 2 ** (semitones[step]/12);
        rustle(0,.16,.094);
        ring(.002,hz,.125,.064,-109,.019);
        ring(.006,hz*2.8,.042,.028);
        ring(.23,hz*.75,.07,.042,62);
        ring(.36,hz,.05,.034,35);
        break
      }
      case 'duck':
        // Two soap bubbles followed by the splash of a paper duck.
        ring(0,660,.12,.031,-420,.021);
        ring(.052,895,.074,.029,-440,.019);
        air(.12,.18,.094,2140);
        ring(.155,315,.095,.056,390,.025);
        break;
      case 'cake':
        // A slide of paper, a soft thump on landing and a springy rebound.
        rustle(0,.21,.102);
        ring(.284,156,.14,.060,182,.029);
        ring(.295,312,.06,.033,260,.020);
        // Change just the rebound note. Speeding up the entire buffer
        // would move the thump away from the 290 ms landing frame.
        pluck(.363,392 * 2 ** (semitones[step]/12),.56);
        break;
      case 'jump':
        air(.025,.144,.046,1050);
        ring(0,414,.112,.085,-244,.035);
        ring(.011,825,.028,.061,-458,.04);
        ring(.21,217,.076,.037,135,.018);
        break;
      case 'tear':
        // A light rasp, then a trail of increasingly close fibre snaps.
        air(.006, .285, .137, 1850);
        for (let j = 0; j < 13; j++) {
          const f = j / 13, at = .266 * (1 - (1 - f) ** 1.56);
          air(at, .026 - .011 * f, .155 - .05 * f, 1100 + 3400 * f);
          ring(at, 220 + 170 * f, .041, .009, 160);
        }
        rustle(.215, .092, .10);
        break;
      case 'paper':
        rustle(0, .094, .12);
        rustle(.064, .106, .08);
        ring(.022, 283, .046, .026, 117);
        break;
      case 'fish':
        air(0, .068, .083, 1270);
        ring(0, 542, .173, .033, -320, .018);
        ring(.002, 1090, .033, .016, -437);
        ring(.067, 851, .076, .024, -351, .021);
        break;
      case 'flower':
        air(0, .031, .078, 2100);
        pluck(0,392,1.08);
        rustle(.013, .079, .032);
        break;
      case 'balloon':
        air(0, .19, .045, 1050);
        ring(.003, 392, .093, .092, -68, .012);
        ring(.012, 785, .021, .061, -83, .015);
        break;
      case 'train':
        // A pair of wheel joints and the short hiss of a bellows.
        for (const at of [0,.085]) {
          air(at,.026,.10,2450);
          ring(at,216,.124,.038,80);
          ring(at+.006,432,.038,.034,-32);
        }
        air(.072,.213,.095,1600);
        break;
      case 'whistle':
        for (const at of [0,.24]) {
          air(at,.19,.078,1380);
          ring(at,587.33,.062,at?.18:.085,-57,.032);
          ring(at,739.99,.038,at?.17:.078,-83,.034);
        }
        break;
      case 'star':
        pluck(0, 392, .86);
        ring(.032, 785, .047, .093);
        ring(.074, 1174.66, .027, .085);
        break;
      case 'half':
        pluck(.042, 739.99, .73);
        pluck(.104, 880, .61);
        break;
      case 'ten':
        pluck(.043, 987.77, .79);
        pluck(.11, 1174.66, .63);
        pluck(.18, 1567.98, .43);
        break;
      case 'pop':
        air(0, .026, .122, 1960);
        ring(0, 188, .18, .025, 415, .014);
        ring(0, 403, .056, .015, 570, .013);
        break;
      case 'sticker':
        rustle(0, .067, .086);
        ring(.012, 267, .132, .019, 313);
        pluck(.036, 784, .62);
        pluck(.084, 1174.66, .36);
        break;
      case 'win':
        rustle(0, .14, .085);
        pluck(0, 392, 1);
        pluck(.086, 493.88, .96);
        pluck(.184, 587.33, .88);
        pluck(.264, 784, .74);
        rustle(.197, .17, .065);
        break;
      case 'gift':
        rustle(0, .22, .097);
        pluck(.006, 293.66, 1);
        pluck(.098, 440, .95);
        pluck(.161, 587.33, .92);
        pluck(.223, 739.99, .89);
        pluck(.309, 880, .75);
        pluck(.395, 1174.66, .50);
        rustle(.319, .143, .051);
        break;
    }
    return out;
  }

  window.playFX = function (context, name, pitch = 0, quiet = false) {
    if (!context || context.state === 'closed' || !duration.has(name)) return;
    if (!banks.has(context)) banks.set(context, {sounds: new Map(), last: new Map()});
    const {sounds, last} = banks.get(context);
    // Keep fast rubs from stacking a burst of identical transients.
    const now = context.currentTime;
    const step = Math.max(0, Math.min(10, Math.trunc(Number(pitch) || 0)));
    const count = ['fish','flower','balloon','star','train','jump'].includes(name);
    // Milestones still ring when the finger crosses a bud in <43 ms.
    if (count && (step === 5 || step === 10)) {
      window.playFX(context, step === 5 ? 'half' : 'ten');
    } else if (now - (last.get(name) ?? -1) < .043) return;
    last.set(name, now);
    // A +10 can also cross a candle at 17 → 27. cakeAction handles its
    // one milestone at landing, independently of the final note.
    const pitched = ['capsule','ratchet','pond','bubble','piano','fan','post','scoop','rain','beads','pizza','cake','acorn','candy','garden'].includes(name);
    const key = pitched ? name + step + (quiet ? '-soft' : '') : name;
    if (!sounds.has(key)) sounds.set(key, build(context, name, step, quiet));
    const source = context.createBufferSource();
    source.buffer = sounds.get(key);
    // Ten ascending notes in G major. Keep unpitched UI effects gentle.
    if (!pitched) source.playbackRate.value = 2 ** (count || name === 'chime' || name === 'wood' ? semitones[step] / 12 : step / 42);
    source.connect(context.destination);
    source.onended = () => source.disconnect();
    source.start();
  };
})();
