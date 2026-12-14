// 한 자리마다 세 토막. 4처럼 획이 끊긴 곳에는 빛을 잇지 않는다.
(() => {
  const paths = [
    ['M70 22 C34 22 24 69 33 121', 'M33 121 C43 171 98 171 107 121', 'M107 121 C116 69 106 22 70 22'],
    ['M48 45 L75 23 V53', 'M75 53 V105', 'M75 105 V157'],
    ['M33 55 C35 13 103 8 107 52', 'M107 52 C111 80 66 115 34 150', 'M34 150 L29 156 H111'],
    ['M35 39 C56 11 106 17 105 54', 'M105 54 Q105 85 62 87 Q108 86 109 121', 'M109 121 C110 160 55 169 30 140'],
    ['M71 23 L25 112', 'M25 112 H117', 'M91 63 V157'],
    ['M103 24 H43 L39 53', 'M39 53 L35 88 C62 70 105 77 109 111', 'M109 111 C115 157 57 172 31 140'],
    ['M92 22 Q38 52 31 107', 'M31 107 C26 167 105 177 109 120', 'M109 120 C114 69 40 63 31 107'],
    ['M29 25 H109', 'M109 25 Q82 70 71 93', 'M71 93 Q56 125 50 156'],
    ['M70 86 C-13 48 70 -8 100 40', 'M100 40 C121 82 18 92 32 132', 'M32 132 C49 192 178 136 70 86'],
    ['M109 67 C108 10 34 7 31 61', 'M31 61 C28 114 108 115 109 67', 'M109 67 Q108 118 51 157']
  ];

  window.moonPath = function (element, digit, { onProgress, onDone, variant = 0 }) {
    const parts = paths[Number(digit)];
    const stroke = variant ? '#689dda' : '#9182d9';
    const moving = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.setAttribute('role', 'button');
    element.setAttribute('tabindex', '0');
    element.setAttribute('aria-label', digit + ' 달빛 길 그리기');
    element.style.touchAction = 'none';
    element.style.cursor = 'pointer';
    const d = parts.join(' ');
    element.innerHTML = `<svg viewBox="0 0 140 180" width="100%" height="100%"
      style="display:block; pointer-events:none" fill="none" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <path d="${d}" stroke="#201846" stroke-opacity=".45" stroke-width="34" transform="translate(0 3)"/>
      <path d="${d}" stroke="${stroke}" stroke-width="32"/>
      <path d="${d}" stroke="#ffffff" stroke-opacity=".86" stroke-dasharray="4 11" stroke-width="4"/>
      ${parts.map(path => `<path d="${path}" stroke="#ffce48" stroke-width="29" pathLength="100" visibility="hidden"/>`).join('')}
      <g fill="#fffbea" stroke="#ffdc66">
        <circle r="12" opacity=".42">${moving ? '<animate attributeName="r" values="10;17;10" dur="1.7s" repeatCount="indefinite"/>' : ''}</circle>
        <circle r="7" stroke-width="2"/>
      </g>
    </svg>`;
    const svg = element.firstElementChild;
    const lines = [...svg.querySelectorAll('[pathLength]')];
    const light = svg.lastElementChild;
    const covered = Array(12).fill(false);
    const samples = lines.flatMap(line => {
      const length = line.getTotalLength();
      return Array.from({length: 4}, (_, j) =>
        Array.from({length: 9}, (_, k) => line.getPointAtLength(length * (j + k/8) / 4))
      );
    });

    let pointer = null, previous = null, finished = false;
    function draw() {
      lines.forEach((line, i) => {
        const row = covered.slice(i * 4, i * 4 + 4);
        if (!row.some(Boolean)) return;
        // 채운 구간만 한 획에 그려서 빈 곳은 점선으로 남긴다.
        const runs = [0];
        row.forEach(on => {
          if (on !== (runs.length % 2 === 1)) runs.push(0);
          runs[runs.length - 1] += 25;
        });
        if (runs.length % 2) runs.push(0);
        runs[runs.length - 1] += 5;
        // 역방향으로 시작하면 길 맨 앞에 길이 0인 둥근 선이 찍히지 않게 한다.
        const gap = row[0] ? 0 : runs.splice(0, 2)[1];
        runs[runs.length - 1] += gap;
        line.setAttribute('stroke-dashoffset', -gap);
        line.setAttribute('stroke-dasharray', runs.join(' '));
        line.setAttribute('visibility', 'visible');
      });
      const next = covered.indexOf(false);
      if (next < 0) {
        light.setAttribute('visibility', 'hidden');
      } else {
        const start = samples[next][0];
        light.setAttribute('transform', `translate(${start.x} ${start.y})`);
      }
    }
    draw();

    function fill(test) {
      if (finished) return;
      const before = covered.filter(Boolean).length;
      covered.forEach((on, i) => {
        if (!on && test(i)) covered[i] = true;
      });
      const after = covered.filter(Boolean).length;
      if (after === before) return;
      draw();
      finished = after === covered.length;
      if (Math.ceil(after / 4) > Math.ceil(before / 4)) onProgress();
      if (finished) onDone();
    }

    function step() {
      let left = 4;
      fill(() => left-- > 0);
    }
    function trace(event) {
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const to = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const from = previous || to;
      previous = to;
      const dx = to.x - from.x, dy = to.y - from.y;
      const radius = Math.max(23, 21 / matrix.a);
      // 두 이벤트 사이의 길도 긋는다. 빨리 쓸어도 중간이 끊기지 않는다.
      fill(i => samples[i].some(point => {
        const px = point.x - from.x, py = point.y - from.y;
        const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(px - t * dx, py - t * dy) <= radius;
      }));
    }
    function down(event) {
      if (pointer !== null || finished || event.button !== 0) return;
      pointer = event.pointerId;
      if (element.hasPointerCapture && element.isConnected && event.isTrusted)
        element.setPointerCapture(pointer);
      trace(event);
    }
    function move(event) {
      if (event.pointerId === pointer) trace(event);
    }
    function release(event) {
      if (event.pointerId !== pointer) return;
      pointer = previous = null;
    }
    function up(event) { move(event); release(event); }
    function key(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) step();
      }
    }
    const listeners = {pointerdown:down, pointermove:move, pointerup:up, pointercancel:release,
      lostpointercapture:release, keydown:key, click:event => { if (!event.detail) step(); }};
    for (const [name, listener] of Object.entries(listeners)) element.addEventListener(name, listener);
    return {
      step,
      destroy() {
        finished = true;
        for (const [name, listener] of Object.entries(listeners)) element.removeEventListener(name, listener);
        if (pointer !== null && element.hasPointerCapture(pointer)) element.releasePointerCapture(pointer);
        svg.remove();
      }
    };
  };
})();
