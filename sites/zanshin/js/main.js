(() => {
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fmt = n => '¥' + n.toLocaleString('ja-JP');
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const isTouch = matchMedia('(hover: none)').matches;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     DATA
     ========================================================= */
  // Photos: Unsplash (free license), served from the Unsplash CDN
  const photo = (id, w = 800, h = Math.round(w * 1.25)) =>
    `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=entropy&auto=format&q=75`;

  const PRODUCTS = [
    { id: 'kage', name: 'KAGE Shell Jacket', jp: '影', cat: 'outerwear', price: 48000, type: 'jacket', tag: 'NEW', desc: '3L мембрана · 20K/20K', img: 'photo-1654719796836-62b889d4598d', alt: 'Чёрная мембранная куртка с капюшоном' },
    { id: 'okami', name: 'OKAMI Tech Hoodie', jp: '狼', cat: 'tops', price: 26000, type: 'hoodie', tag: 'HOT', desc: 'Флис 380 г/м² · глубокий капюшон', img: 'photo-1647797819874-f51a8a8fc5c0', alt: 'Чёрное худи с капюшоном на тёмном фоне' },
    { id: 'ronin', name: 'RONIN Cargo Pants', jp: '浪人', cat: 'bottoms', price: 32000, type: 'pants', tag: 'NEW', desc: 'Рипстоп · 8 карманов', img: 'photo-1548883354-7622d03aca27', alt: 'Чёрные брюки-карго с накладными карманами' },
    { id: 'kitsune', name: 'KITSUNE Utility Vest', jp: '狐', cat: 'outerwear', price: 29000, type: 'vest', tag: 'LIMITED', desc: 'MOLLE-система · нейлон 500D', img: 'photo-1764054059763-25078e72f049', alt: 'Чёрный тактический жилет со стропами MOLLE' },
    { id: 'shin', name: 'SHIN Base Tee', jp: '芯', cat: 'tops', price: 9800, type: 'tee', desc: 'Хлопок 240 г/м² · базовый крой', img: 'photo-1571455786673-9d9d6c194f90', alt: 'Чёрная однотонная футболка' },
    { id: 'tsuba', name: 'TSUBA Sling Bag', jp: '鍔', cat: 'gear', price: 18000, type: 'bag', tag: 'NEW', desc: 'Кожа · регулируемый ремень', img: 'photo-1601758680428-25802cf0466f', alt: 'Чёрная кожаная сумка-слинг' },
    { id: 'yami', name: 'YAMI Windbreaker', jp: '闇', cat: 'outerwear', price: 39000, type: 'jacket', tone: 'red', tag: 'LIMITED', desc: 'Лёгкая ветровка · молния во всю длину', img: 'photo-1766056278945-069f29d43d15', alt: 'Чёрная ветровка на молнии' },
    { id: 'kumo', name: 'KUMO Wide Pants', jp: '雲', cat: 'bottoms', price: 28000, type: 'pants', tone: 'red', desc: 'Свободный крой · мягкая драпировка', img: 'photo-1783012687000-26e994270984', alt: 'Чёрные широкие брюки' }
  ];

  const LOOKS = [
    { n: '01', title: 'SHADOW PROTOCOL', jp: '影', type: 'jacket', loc: 'SHIBUYA · 02:14', img: 'photo-1535732278552-5a8a57552b63', pieces: ['KAGE Shell Jacket', 'RONIN Cargo Pants', 'TSUBA Sling Bag'] },
    { n: '02', title: 'LONE WOLF', jp: '狼', type: 'hoodie', loc: 'SHINJUKU · 23:47', img: 'photo-1667754303108-1dabc7c02e31', pieces: ['OKAMI Tech Hoodie', 'KUMO Wide Pants'] },
    { n: '03', title: 'FOX SIGNAL', jp: '狐', type: 'vest', loc: 'AKIHABARA · 04:09', img: 'photo-1664207251296-569bacae6f04', pieces: ['KITSUNE Utility Vest', 'RONIN Cargo Pants'] },
    { n: '04', title: 'RONIN PATH', jp: '浪', type: 'pants', loc: 'ROPPONGI · 01:33', img: 'photo-1535730142260-496e3db19f6f', pieces: ['RONIN Cargo Pants', 'OKAMI Tech Hoodie'] },
    { n: '05', title: 'BLACK RAIN', jp: '雨', type: 'jacket', tone: 'red', loc: 'GINZA · 03:58', img: 'photo-1706875179462-c1e0a50024a3', pieces: ['YAMI Windbreaker', 'KUMO Wide Pants'] },
    { n: '06', title: 'CORE SYSTEM', jp: '芯', type: 'tee', loc: 'HARAJUKU · 00:21', img: 'photo-1789938581194-060a429ecf8f', pieces: ['SHIN Base Tee', 'RONIN Cargo Pants'] }
  ];

  /* =========================================================
     GARMENT SCHEMATICS (inline SVG tech-flats)
     ========================================================= */
  const G = {
    jacket: `
      <path class="g-fill" d="M128 52 Q150 66 172 52 L212 66 L250 92 L274 226 L250 234 L230 150 L232 304 L68 304 L70 150 L50 234 L26 226 L50 92 L88 66 Z"/>
      <path d="M118 60 L126 34 Q150 24 174 34 L182 60"/>
      <path class="dash" d="M150 64 L150 304"/>
      <rect class="acc-fill" x="146" y="96" width="8" height="14"/>
      <path class="acc" d="M92 128 L124 118"/><path class="acc" d="M208 128 L176 118"/>
      <path d="M78 230 L122 226 L124 270 L80 274 Z"/><path d="M222 230 L178 226 L176 270 L220 274 Z"/>
      <path class="dash" d="M68 290 L232 290"/>
      <path d="M32 214 L54 220"/><path d="M268 214 L246 220"/>
      <path d="M88 66 L70 150"/><path d="M212 66 L230 150"/>`,
    hoodie: `
      <path class="g-fill" d="M118 64 Q150 78 182 64 L214 72 L250 96 L272 226 L248 234 L230 152 L230 300 L70 300 L70 152 L52 234 L28 226 L50 96 L86 72 Z"/>
      <path class="g-fill" d="M112 70 Q104 18 150 12 Q196 18 188 70"/>
      <path d="M124 66 Q122 32 150 28 Q178 32 176 66"/>
      <path class="acc" d="M140 76 L136 120"/><path class="acc" d="M160 76 L164 120"/>
      <circle class="acc-fill" cx="136" cy="123" r="3"/><circle class="acc-fill" cx="164" cy="123" r="3"/>
      <path d="M100 214 L200 214 L212 262 L88 262 Z"/>
      <path d="M32 214 L54 222"/><path d="M268 214 L246 222"/>
      <path class="dash" d="M70 288 L230 288"/>
      <path d="M86 72 L70 152"/><path d="M214 72 L230 152"/>`,
    tee: `
      <path class="g-fill" d="M112 52 Q150 72 188 52 L244 76 L266 128 L232 142 L222 118 L224 300 L76 300 L78 118 L68 142 L34 128 L56 76 Z"/>
      <path d="M120 56 Q150 82 180 56"/>
      <rect class="acc" x="166" y="96" width="26" height="26"/>
      <text class="acc-text" x="179" y="115" text-anchor="middle">残</text>
      <path d="M78 118 L56 76"/><path d="M222 118 L244 76"/>
      <path class="dash" d="M76 288 L224 288"/>
      <path class="dash" d="M70 132 L38 118"/><path class="dash" d="M230 132 L262 118"/>`,
    pants: `
      <path class="g-fill" d="M88 30 L212 30 L214 50 L86 50 Z"/>
      <path class="g-fill" d="M86 50 L214 50 L226 322 L162 322 L150 118 L138 322 L74 322 Z"/>
      <rect class="acc-fill" x="141" y="33" width="18" height="14"/>
      <path class="dash" d="M150 50 L150 110"/>
      <path d="M80 168 L118 162 L122 226 L84 232 Z"/><path d="M80 168 L118 162 L119 180 L81 186 Z"/>
      <path d="M220 168 L182 162 L178 226 L216 232 Z"/><path d="M220 168 L182 162 L181 180 L219 186 Z"/>
      <path class="acc" d="M78 262 L143 256"/><path class="acc" d="M222 262 L157 256"/>
      <path class="dash" d="M75 306 L139 306"/><path class="dash" d="M161 306 L225 306"/>
      <path d="M96 50 L94 74 M204 50 L206 74"/>`,
    vest: `
      <path class="g-fill" d="M112 48 Q150 68 188 48 L214 62 Q206 100 222 116 Q232 150 232 176 L232 292 L68 292 L68 176 Q68 150 78 116 Q94 100 86 62 Z"/>
      <path d="M120 54 Q150 74 180 54"/>
      <path class="dash" d="M150 66 L150 292"/>
      <path d="M78 150 L132 150 M78 168 L132 168 M78 186 L132 186 M78 204 L132 204 M78 222 L132 222 M78 240 L132 240"/>
      <path d="M168 150 L222 150 M168 168 L222 168 M168 186 L222 186 M168 204 L222 204 M168 222 L222 222 M168 240 L222 240"/>
      <path class="acc" d="M104 130 L196 130"/>
      <rect class="acc-fill" x="139" y="125" width="22" height="10"/>
      <path d="M86 258 L132 258 L132 286 L86 286 Z"/><path d="M214 258 L168 258 L168 286 L214 286 Z"/>`,
    bag: `
      <path class="acc" d="M110 118 C 64 64, 112 10, 196 22" stroke-width="5"/>
      <path class="acc" d="M196 22 L214 30"/>
      <path class="g-fill" d="M88 150 Q88 112 126 112 L174 112 Q212 112 212 150 L212 258 Q212 292 174 292 L126 292 Q88 292 88 258 Z"/>
      <path class="dash" d="M100 150 Q150 128 200 150"/>
      <rect class="acc-fill" x="196" y="146" width="6" height="14"/>
      <path d="M108 200 L192 200 L188 270 L112 270 Z"/>
      <path d="M118 220 L182 220 M118 236 L182 236"/>
      <rect x="140" y="186" width="20" height="10"/>`
  };

  const CALLOUTS = {
    jacket: [[150, 103, 268, 36, 'WATERTIGHT ZIP'], [100, 250, 30, 318, 'CARGO POCKET']],
    hoodie: [[150, 20, 270, 22, '3-PANEL HOOD'], [150, 238, 30, 316, 'KANGAROO PKT']],
    tee: [[179, 109, 270, 64, 'PRINT 残'], [150, 69, 32, 36, 'RIB COLLAR']],
    pants: [[100, 198, 24, 140, 'CARGO 3D'], [190, 258, 280, 300, 'KNEE STRAP']],
    vest: [[150, 130, 270, 104, 'QUICK BUCKLE'], [105, 186, 26, 250, 'MOLLE GRID']],
    bag: [[199, 153, 276, 92, 'AQUA ZIP'], [150, 235, 30, 314, 'FRONT POCKET']]
  };

  function garment(type, tone = '', callouts = true) {
    const c = callouts ? (CALLOUTS[type] || []).map(([x, y, lx, ly, t]) =>
      `<circle class="acc-fill" cx="${x}" cy="${y}" r="2.4"/><path class="anno" d="M${x} ${y} L${lx} ${ly}"/>` +
      `<text x="${lx}" y="${ly - 4}" text-anchor="${lx > 150 ? 'end' : 'start'}">${t}</text>`).join('') : '';
    return `<svg class="garment ${tone ? 'tone-' + tone : ''}" viewBox="0 0 300 340" aria-hidden="true">${G[type]}${c}` +
      (callouts ? `<path class="anno" d="M60 334 L240 334 M60 330 L60 338 M240 330 L240 338"/>` : '') + `</svg>`;
  }

  /* =========================================================
     RENDER: lookbook + catalog
     ========================================================= */
  $('#look-track').innerHTML = LOOKS.map(l => `
    <article class="look-card corners group" data-hover>
      <div class="look-grid"></div>
      <span class="kanji font-jp">${l.jp}</span>
      <div class="scan"></div>
      <div class="absolute top-0 inset-x-0 flex justify-between p-5 font-mono text-[10px] tracking-[.25em] text-white/50 z-10">
        <span>LOOK — <b class="text-white">${l.n}</b></span><span>${l.loc}</span>
      </div>
      <div class="garment-wrap absolute -inset-6"><img class="look-img" src="${photo(l.img, 640, 853)}" alt="${l.title} — образ ${l.n}" loading="lazy" draggable="false"></div>
      <div class="look-shade"></div>
      <div class="info absolute bottom-0 inset-x-0 p-5 pt-16 z-10">
        <h3 class="glitch font-display font-black text-xl md:text-2xl" data-text="${l.title}">${l.title}</h3>
        <ul class="pieces mt-3 space-y-1 font-mono text-[10px] tracking-[.15em] text-white/60">
          ${l.pieces.map(p => `<li><span class="text-blood">+</span> ${p}</li>`).join('')}
        </ul>
        <div class="mt-4 flex justify-between items-center font-mono text-[10px] tracking-[.2em]">
          <span class="text-blood">● IN STOCK</span><span class="text-white/70">СОБРАТЬ ОБРАЗ →</span>
        </div>
      </div>
    </article>`).join('');
  $('#look-total').textContent = pad(LOOKS.length);

  $('#product-grid').innerHTML = PRODUCTS.map((p, i) => `
    <article class="p-card group" data-cat="${p.cat}" data-id="${p.id}">
      <div class="visual corners relative overflow-hidden" data-hover>
        <div class="look-grid"></div>
        <span class="p-kanji font-jp font-black">${p.jp}</span>
        <div class="absolute top-3 left-3 right-3 flex justify-between items-center font-mono text-[10px] tracking-[.2em] z-10">
          <span class="text-white/40">No.${pad(i + 1, 3)}</span>
          ${p.tag ? `<span class="tag ${p.tag === 'LIMITED' ? 'tag-red' : ''}">${p.tag}</span>` : ''}
        </div>
        <img class="p-img" src="${photo(p.img)}" alt="${p.alt}" loading="lazy">
        <div class="p-shade"></div>
        <div class="p-schematic">${garment(p.type, p.tone, false)}</div>
        <div class="p-overlay absolute inset-x-0 bottom-0 p-3 z-10">
          <div class="flex gap-1 mb-2" role="group" aria-label="Размер">
            ${['S', 'M', 'L', 'XL'].map(s => `<button class="size ${s === 'M' ? 'active' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
          <button class="quick-buy w-full" data-id="${p.id}">Быстрая покупка <span>+</span></button>
        </div>
      </div>
      <div class="pt-4 flex justify-between gap-4">
        <div>
          <h3 class="font-display font-bold text-sm tracking-wide">${p.name}</h3>
          <p class="text-xs text-white/40 mt-1">${p.desc}</p>
        </div>
        <div class="text-right shrink-0">
          <div class="font-mono text-sm">${fmt(p.price)}</div>
          <div class="font-jp text-blood text-xs mt-1">${p.jp}</div>
        </div>
      </div>
    </article>`).join('');

  $('#tech-garment').innerHTML = garment('jacket');

  /* =========================================================
     PRELOADER — katana cuts the apple
     ========================================================= */
  function preloader(onReveal) {
    const pl = $('#preloader');
    const svgNS = 'http://www.w3.org/2000/svg';

    // tick ring
    const ticks = $('#pl-ticks');
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, long = i % 5 === 0;
      const r1 = 186, r2 = long ? 198 : 192;
      const l = document.createElementNS(svgNS, 'line');
      l.setAttribute('x1', 300 + Math.cos(a) * r1); l.setAttribute('y1', 330 + Math.sin(a) * r1);
      l.setAttribute('x2', 300 + Math.cos(a) * r2); l.setAttribute('y2', 330 + Math.sin(a) * r2);
      l.setAttribute('stroke', long ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.2)');
      ticks.appendChild(l);
    }

    // juice particles
    const pg = $('#pl-particles');
    const parts = Array.from({ length: 40 }, () => {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', 300); c.setAttribute('cy', 330);
      c.setAttribute('r', (Math.random() * 3.2 + .8).toFixed(1));
      c.setAttribute('fill', Math.random() > .35 ? '#ff2a2a' : '#ffe8d2');
      c.style.opacity = 0;
      pg.appendChild(c);
      return c;
    });
    const burst = () => parts.forEach(c => {
      // spray mostly along the cut normal (both sides)
      const side = Math.random() > .5 ? 1 : -1;
      const base = Math.atan2(-2, -1) + (side > 0 ? 0 : Math.PI);
      const a = base + (Math.random() - .5) * 1.6;
      const d = 60 + Math.random() * 200;
      gsap.fromTo(c, { x: 0, y: 0, opacity: 1 }, { x: Math.cos(a) * d, duration: .9 + Math.random() * .6, ease: 'power2.out' });
      gsap.fromTo(c, { y: 0 }, { y: Math.sin(a) * d + 120 + Math.random() * 120, opacity: 0, duration: .9 + Math.random() * .6, ease: 'power1.in' });
    });

    // full-screen cut line geometry (matches .pl-a / .pl-b clip-paths)
    const W = innerWidth, H = innerHeight;
    const dx = W, dy = (0.35 - 0.75) * H;
    const len = Math.hypot(dx, dy);
    gsap.set('#pl-cut-line', { width: len * 1.1, xPercent: -50, yPercent: -50, rotation: Math.atan2(dy, dx) * 180 / Math.PI, scaleX: 0 });
    const nx = dy / len, ny = -dx / len; // unit normal pointing up-left
    const away = Math.hypot(W, H);

    const statusEl = $('#pl-status');
    const status = txt => {
      const chars = '█▓▒░<>/\\#*01';
      let f = 0;
      const iv = setInterval(() => {
        statusEl.textContent = txt.split('').map((ch, i) => i < f ? ch : chars[Math.random() * chars.length | 0]).join('');
        if (++f > txt.length) { clearInterval(iv); statusEl.textContent = txt; }
      }, 22);
    };

    gsap.to('#pl-svg .spin', { rotation: 360, svgOrigin: '300 330', duration: 24, repeat: -1, ease: 'none' });
    gsap.to('#pl-svg .spin-rev', { rotation: -360, svgOrigin: '300 330', duration: 16, repeat: -1, ease: 'none' });

    const count = { v: 0 };
    const tl = gsap.timeline({ onComplete: finish });
    tl.set('#pl-katana', { opacity: 0, rotation: 70, svgOrigin: '560 200' })
      .from('.pl-hud', { opacity: 0, y: 12, stagger: .08, duration: .7, ease: 'power3.out' }, 0)
      .fromTo('#pl-apple', { scale: .6, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' }, .15)
      .fromTo('.pl-ring', { scale: .5, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.3, stagger: .1, ease: 'expo.out' }, .25)
      .to(count, {
        v: 100, duration: 1.9, ease: 'power2.inOut',
        onUpdate() {
          $('#pl-count').textContent = pad(Math.round(count.v), 3);
          $('#pl-bar').style.transform = `scaleX(${count.v / 100})`;
        }
      }, 0)
      .call(() => status('TARGET LOCKED // 林檎'), null, 1.85)
      .to('#pl-cross', { opacity: 1, duration: .08, repeat: 5, yoyo: true }, 1.85)
      .to('#pl-katana', { opacity: 1, rotation: 45, duration: .7, ease: 'power3.out', svgOrigin: '560 200' }, 2.15)
      .call(() => status('IAI-GIRI // 居合斬り'), null, 2.5)
      .addLabel('swing', 3.0)
      .to('#pl-katana', { rotation: -75, duration: .17, ease: 'power4.in', svgOrigin: '560 200' }, 'swing')
      .fromTo('.pl-trail', { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: .17, ease: 'power4.in' }, 'swing')
      .to('.pl-trail', { opacity: 0, duration: .5 }, 'swing+=.2')
      .addLabel('hit', 'swing+=.15')
      .to('#pl-flash', { opacity: .85, duration: .04 }, 'hit')
      .to('#pl-flash', { opacity: 0, duration: .4 }, 'hit+=.04')
      .to('#pl-cut-line', { scaleX: 1, duration: .3, ease: 'expo.out' }, 'hit')
      .to('#pl-cut-line', { opacity: .2, duration: .7 }, 'hit+=.35')
      .fromTo('#pl-stage', { x: -10, y: 6 }, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.3)' }, 'hit')
      .set('#pl-cross', { opacity: 0 }, 'hit')
      .to('.pl-flesh', { opacity: 1, duration: .1 }, 'hit+=.02')
      .to('#halfTop', { x: 28, y: -16, rotation: 5, transformOrigin: '50% 50%', duration: .8, ease: 'power3.out' }, 'hit+=.02')
      .to('#halfBot', { x: -24, y: 14, rotation: -4, transformOrigin: '50% 50%', duration: .8, ease: 'power3.out' }, 'hit+=.02')
      .call(burst, null, 'hit')
      .to('#pl-katana', { rotation: -100, opacity: 0, duration: .5, ease: 'power2.out', svgOrigin: '560 200' }, 'swing+=.17')
      .to('.pl-ring', { opacity: 0, scale: 1.25, duration: .7, stagger: .05, ease: 'power2.out' }, 'hit+=.3')
      .to('#halfTop', { y: '+=560', x: '+=70', rotation: 34, opacity: 0, duration: 1.1, ease: 'power2.in' }, 'hit+=.8')
      .to('#halfBot', { y: '+=560', x: '-=60', rotation: -38, opacity: 0, duration: 1.0, ease: 'power2.in' }, 'hit+=.85')
      .call(() => status('残心 // AWARENESS REMAINS'), null, 'hit+=.9')
      .fromTo('#pl-title .pt-kanji', { opacity: 0, scale: 1.4, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .9, ease: 'expo.out' }, 'hit+=1.05')
      .fromTo('#pl-title .pt-char', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: .05, duration: .7, ease: 'expo.out' }, 'hit+=1.2')
      .addLabel('out', 'hit+=2.3')
      .set('#pl-skip', { display: 'none' }, 'out')
      .to('#pl-content', { opacity: 0, duration: .45, ease: 'power2.in' }, 'out')
      .to('#pl-cut-line', { opacity: 1, scaleX: 1, duration: .25 }, 'out+=.2')
      .call(() => onReveal(), null, 'out+=.55')
      .to('.pl-a', { x: nx * away, y: ny * away, duration: 1.3, ease: 'power4.inOut' }, 'out+=.45')
      .to('.pl-b', { x: -nx * away, y: -ny * away, duration: 1.3, ease: 'power4.inOut' }, 'out+=.45')
      .to('#pl-cut-line', { opacity: 0, duration: .5 }, 'out+=.65');

    function finish() {
      gsap.killTweensOf('#pl-svg .spin, #pl-svg .spin-rev');
      pl.remove();
      document.body.classList.remove('is-loading');
      ScrollTrigger.refresh();
    }

    $('#pl-skip').addEventListener('click', () => tl.seek('out'));
    if (reduceMotion) tl.seek('out');
  }

  /* =========================================================
     HERO — Three.js core
     ========================================================= */
  function hero3D() {
    if (!window.THREE) return;
    const canvas = $('#hero-canvas');
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
    catch (e) { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0a, 7, 18);
    const camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
    camera.position.set(0, 0, 8);

    const RED = 0xff2a2a;
    const core = new THREE.Group();
    scene.add(core);

    const outer = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2, 1)),
      new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: .85 })
    );
    const nodes = new THREE.Points(
      new THREE.IcosahedronGeometry(2, 1),
      new THREE.PointsMaterial({ color: 0xffffff, size: .06 })
    );
    const inner = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.15, 0)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })
    );
    const kernel = new THREE.Mesh(
      new THREE.OctahedronGeometry(.35, 0),
      new THREE.MeshBasicMaterial({ color: RED })
    );
    const ringMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.8, 2.81, 160), ringMat(0xffffff, .35));
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.315, 160), ringMat(RED, .55));
    const ring3 = new THREE.Mesh(new THREE.RingGeometry(3.9, 3.905, 160), ringMat(0xffffff, .15));
    ring1.rotation.x = Math.PI * .42;
    ring2.rotation.set(Math.PI * .58, .35, 0);
    ring3.rotation.set(Math.PI * .5, -.2, 0);

    // orbiting satellites on ring2
    const sats = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const a = i / 3 * Math.PI * 2;
      s.position.set(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0);
      sats.add(s);
    }
    ring2.add(sats);

    core.add(outer, nodes, inner, kernel, ring1, ring2, ring3);

    // dust field
    const N = 1800, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 4 + Math.random() * 12, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      pos[i * 3 + 2] = r * Math.cos(p);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .03, transparent: true, opacity: .55 }));
    scene.add(dust);

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const wide = w > 1024;
      core.position.set(wide ? 2.4 : 0, wide ? .35 : 1.1, 0);
      core.scale.setScalar(wide ? 1 : .72);
    }
    resize();
    addEventListener('resize', resize);

    let mx = 0, my = 0;
    addEventListener('pointermove', e => {
      mx = (e.clientX / innerWidth - .5) * 2;
      my = (e.clientY / innerHeight - .5) * 2;
    });

    const spin = { v: 0 };
    gsap.to(spin, { v: Math.PI * 2, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: 1 } });

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe($('#top'));

    const clock = new THREE.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();
      outer.rotation.set(t * .08, t * .15 + spin.v, 0);
      nodes.rotation.copy(outer.rotation);
      inner.rotation.set(-t * .2, -t * .3 - spin.v, t * .1);
      kernel.rotation.set(t, t * 1.3, 0);
      kernel.scale.setScalar(1 + Math.sin(t * 3) * .15);
      ring1.rotation.z = t * .2;
      ring2.rotation.z = -t * .25;
      ring3.rotation.z = t * .05;
      outer.scale.setScalar(1 + Math.sin(t * 1.4) * .025);
      core.rotation.y += (mx * .45 - core.rotation.y) * .04;
      core.rotation.x += (my * .3 - core.rotation.x) * .04;
      dust.rotation.y = t * .015 + mx * .05;
      dust.rotation.x = my * .05;
      renderer.render(scene, camera);
    })();
  }

  function heroIntro() {
    gsap.timeline()
      .from('#hero-canvas', { opacity: 0, scale: 1.15, duration: 2, ease: 'power3.out' }, 0)
      .from('.hero-title .char', { yPercent: 115, duration: 1.3, stagger: .06, ease: 'expo.out' }, .15)
      .from('#nav', { y: -40, opacity: 0, duration: .9, ease: 'power3.out' }, .3)
      .from('.hero-fade', { opacity: 0, y: 24, stagger: .1, duration: .9, ease: 'power3.out' }, .5)
      .from('.hero-kanji', { opacity: 0, x: 40, duration: 1.2, ease: 'expo.out' }, .5)
      .from('.hero-slash', { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, .2);

    // parallax out on scroll
    gsap.to('.hero-title', { yPercent: -30, opacity: .2, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* =========================================================
     CURSOR
     ========================================================= */
  function cursor() {
    if (isTouch) return;
    document.body.classList.add('has-cursor');
    const dot = $('#cursor-dot'), ring = $('#cursor-ring');
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    const dX = gsap.quickTo(dot, 'x', { duration: .08 }), dY = gsap.quickTo(dot, 'y', { duration: .08 });
    const rX = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), rY = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', e => { dX(e.clientX); dY(e.clientY); rX(e.clientX); rY(e.clientY); });
    document.addEventListener('pointerover', e => {
      const drag = e.target.closest('[data-cursor="drag"]');
      const hover = e.target.closest('a, button, [data-hover]');
      ring.classList.toggle('drag', !!drag && !e.target.closest('button'));
      ring.classList.toggle('hover', !drag && !!hover);
    });
  }

  /* =========================================================
     LOOKBOOK SLIDER — drag, snap, tilt
     ========================================================= */
  function slider() {
    const vp = $('#look-viewport'), track = $('#look-track'), cards = $$('.look-card', track);
    let idx = 0, maxX = 0;
    const gap = () => parseFloat(getComputedStyle(track).columnGap) || 24;
    const step = () => cards[0].offsetWidth + gap();
    const bounds = () => { maxX = Math.max(0, track.scrollWidth - vp.clientWidth); };

    function update(x) {
      $('#look-current').textContent = pad(idx + 1);
      $('#look-progress').style.width = (maxX ? Math.min(1, -x / maxX) : 1) * 100 + '%';
    }
    function go(i) {
      idx = Math.max(0, Math.min(cards.length - 1, i));
      const x = -Math.min(idx * step(), maxX);
      gsap.to(track, { x, duration: 1, ease: 'expo.out', onUpdate: () => update(gsap.getProperty(track, 'x')) });
      update(x);
    }

    let down = false, moved = false, startX = 0, startTx = 0, lastX = 0, lastT = 0, vel = 0;
    vp.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      down = true; moved = false;
      startX = lastX = e.clientX; lastT = performance.now(); vel = 0;
      startTx = gsap.getProperty(track, 'x');
      gsap.killTweensOf(track);
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const d = e.clientX - startX;
      if (!moved && Math.abs(d) > 4) { moved = true; vp.classList.add('dragging'); }
      if (!moved) return;
      let x = startTx + d;
      if (x > 0) x *= .35;
      if (x < -maxX) x = -maxX + (x + maxX) * .35;
      gsap.set(track, { x });
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      idx = Math.round(-x / step());
      update(x);
    });
    const up = () => {
      if (!down) return;
      down = false;
      vp.classList.remove('dragging');
      if (!moved) return;
      const projected = gsap.getProperty(track, 'x') + vel * 280;
      go(Math.round(-projected / step()));
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);

    $('#look-prev').addEventListener('click', () => go(idx - 1));
    $('#look-next').addEventListener('click', () => go(idx + 1));
    addEventListener('keydown', e => {
      const r = vp.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      if (e.key === 'ArrowRight') go(idx + 1);
      if (e.key === 'ArrowLeft') go(idx - 1);
    });

    // 3D tilt + parallax
    if (!isTouch) cards.forEach(card => {
      const wrap = $('.garment-wrap', card), kanji = $('.kanji', card);
      card.addEventListener('pointermove', e => {
        if (down && moved) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(card, { rotationY: px * 10, rotationX: -py * 10, transformPerspective: 900, duration: .6, ease: 'power3.out' });
        gsap.to(wrap, { x: px * 22, y: py * 22, duration: .7, ease: 'power3.out' });
        gsap.to(kanji, { x: -px * 30, y: -py * 30, duration: .9, ease: 'power3.out' });
      });
      card.addEventListener('pointerleave', () => {
        gsap.to(card, { rotationY: 0, rotationX: 0, duration: .9, ease: 'elastic.out(1,.5)' });
        gsap.to([wrap, kanji], { x: 0, y: 0, duration: .9, ease: 'power3.out' });
      });
    });

    bounds(); update(0);
    addEventListener('resize', () => { bounds(); go(idx); });

    gsap.from(cards, { opacity: 0, x: 120, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: vp, start: 'top 80%' } });
  }

  /* =========================================================
     CATALOG — filters, sizes, quick buy
     ========================================================= */
  function catalog() {
    const grid = $('#product-grid');

    $$('.filter').forEach(btn => btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;
      $$('.filter').forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      const cards = $$('.p-card', grid).filter(c => c.style.display !== 'none');
      gsap.to(cards, {
        opacity: 0, y: 20, duration: .25, stagger: .02, ease: 'power2.in',
        onComplete() {
          const all = $$('.p-card', grid);
          all.forEach(c => { c.style.display = (f === 'all' || c.dataset.cat === f) ? '' : 'none'; });
          gsap.fromTo(all.filter(c => c.style.display !== 'none'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .7, stagger: .07, ease: 'expo.out' });
          ScrollTrigger.refresh();
        }
      });
    }));

    grid.addEventListener('click', e => {
      const size = e.target.closest('.size');
      if (size) {
        $$('.size', size.parentElement).forEach(s => s.classList.toggle('active', s === size));
        return;
      }
      const qb = e.target.closest('.quick-buy');
      if (qb) {
        const card = qb.closest('.p-card');
        addToCart(qb.dataset.id, $('.size.active', card).dataset.size, qb);
      }
    });

    gsap.from('.p-card', { opacity: 0, y: 60, stagger: .08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: grid, start: 'top 80%' } });
  }

  /* =========================================================
     CART
     ========================================================= */
  const cart = [];
  const byId = id => PRODUCTS.find(p => p.id === id);

  function addToCart(id, size, src) {
    const item = cart.find(i => i.id === id && i.size === size);
    item ? item.qty++ : cart.push({ id, size, qty: 1 });
    renderCart();
    fly(src);
    toast(`${byId(id).name} · ${size} — в корзине`);
  }

  function renderCart() {
    const box = $('#cart-items');
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * byId(i.id).price, 0);
    $('#cart-count').textContent = count;
    $('#cart-total').textContent = fmt(total);
    if (!cart.length) {
      box.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center gap-4 py-20">
          <div class="font-jp text-7xl text-white/10">空</div>
          <div class="font-mono text-[11px] tracking-[.25em] text-white/50">КОРЗИНА ПУСТА</div>
        </div>`;
      return;
    }
    box.innerHTML = cart.map((i, k) => {
      const p = byId(i.id);
      return `
        <div class="cart-item">
          <div class="cart-thumb corners"><img src="${photo(p.img, 160)}" alt="${p.alt}"></div>
          <div>
            <div class="font-display font-bold text-sm">${p.name}</div>
            <div class="font-mono text-[10px] tracking-[.2em] text-white/45 mt-1">SIZE ${i.size} · <span class="font-jp text-blood">${p.jp}</span></div>
            <div class="flex items-center gap-3 mt-3">
              <button class="qty-btn" data-k="${k}" data-d="-1" aria-label="Меньше">−</button>
              <span class="font-mono text-sm w-4 text-center">${i.qty}</span>
              <button class="qty-btn" data-k="${k}" data-d="1" aria-label="Больше">+</button>
            </div>
          </div>
          <div class="flex flex-col items-end justify-between">
            <span class="font-mono text-sm">${fmt(p.price * i.qty)}</span>
            <button class="font-mono text-[10px] tracking-[.2em] text-white/40 hover:text-blood" data-rm="${k}">УДАЛИТЬ</button>
          </div>
        </div>`;
    }).join('');
  }

  $('#cart-items').addEventListener('click', e => {
    const q = e.target.closest('.qty-btn'), rm = e.target.closest('[data-rm]');
    if (q) {
      const i = cart[+q.dataset.k];
      i.qty += +q.dataset.d;
      if (i.qty <= 0) cart.splice(+q.dataset.k, 1);
      renderCart();
    } else if (rm) {
      cart.splice(+rm.dataset.rm, 1);
      renderCart();
    }
  });

  function fly(src) {
    if (!src) return;
    const a = src.getBoundingClientRect(), b = $('#cart-btn').getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'fly-dot';
    document.body.appendChild(d);
    gsap.set(d, { x: a.left + a.width / 2, y: a.top + a.height / 2, xPercent: -50, yPercent: -50, rotation: 45 });
    gsap.to(d, { x: b.right - 10, duration: .8, ease: 'power1.inOut' });
    gsap.to(d, {
      y: b.top + b.height / 2, scale: .5, duration: .8, ease: 'back.in(1.6)',
      onComplete() {
        d.remove();
        gsap.fromTo('#cart-count', { scale: 1.8 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' });
      }
    });
  }

  const openCart = open => {
    $('#cart').classList.toggle('open', open);
    $('#cart-overlay').classList.toggle('open', open);
  };
  $('#cart-btn').addEventListener('click', () => openCart(true));
  $('#cart-close').addEventListener('click', () => openCart(false));
  $('#cart-overlay').addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });
  $('#checkout').addEventListener('click', () => {
    if (!cart.length) return toast('Корзина пуста — загляните в каталог');
    const no = 'ZN-' + Math.floor(1000 + Math.random() * 9000);
    cart.length = 0;
    renderCart();
    openCart(false);
    toast(`Заказ ${no} оформлен (демо). ありがとう!`);
  });

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    $('#toast-msg').textContent = msg;
    gsap.killTweensOf(t);
    gsap.fromTo(t, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'expo.out' });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => gsap.to(t, { y: 30, opacity: 0, duration: .3 }), 2600);
  }

  /* =========================================================
     MISC: nav, menu, reveals, counters, clock, countdown
     ========================================================= */
  function misc() {
    const nav = $('#nav');
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 60);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const mm = $('#mmenu');
    const toggleMenu = open => { mm.classList.toggle('hidden', !open); mm.classList.toggle('flex', open); };
    $('#menu-btn').addEventListener('click', () => {
      toggleMenu(true);
      gsap.from('.mlink', { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'expo.out' });
    });
    $('#mmenu-close').addEventListener('click', () => toggleMenu(false));
    $$('.mlink').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

    // split headings into chars
    $$('.split').forEach(h => {
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch => {
            const s = document.createElement('span');
            s.className = 'sc inline-block';
            s.textContent = ch === ' ' ? ' ' : ch;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
      walk(h);
      h.style.overflow = 'hidden';
      gsap.from($$('.sc', h), { yPercent: 110, opacity: 0, stagger: .03, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
    });

    $$('[data-reveal]').forEach(el => gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

    $$('[data-count]').forEach(el => {
      const o = { v: 0 };
      gsap.to(o, { v: +el.dataset.count, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = Math.round(o.v); } });
    });

    // tech schematic draw-in
    gsap.from('#tech-garment path, #tech-garment rect', {
      opacity: 0, scale: .96, transformOrigin: '50% 50%', stagger: .03, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: '#tech-schematic', start: 'top 75%' }
    });

    // Tokyo clock
    const tick = () => {
      const t = new Date().toLocaleTimeString('ru-RU', { timeZone: 'Asia/Tokyo', hour12: false });
      $$('.tokyo-time').forEach(el => { el.textContent = t; });
    };
    tick(); setInterval(tick, 1000);

    // drop countdown — next Friday 20:00 JST
    const nextDrop = () => {
      const now = Date.now();
      const jst = new Date(now + 9 * 3600e3);
      const d = new Date(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate(), 20 - 9));
      d.setUTCDate(d.getUTCDate() + ((5 - jst.getUTCDay() + 7) % 7));
      if (d.getTime() <= now) d.setUTCDate(d.getUTCDate() + 7);
      return d.getTime();
    };
    let target = nextDrop();
    const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    const cdTick = () => {
      let ms = target - Date.now();
      if (ms <= 0) { target = nextDrop(); ms = target - Date.now(); }
      const s = Math.floor(ms / 1000);
      cd.d.textContent = pad(Math.floor(s / 86400));
      cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
      cd.m.textContent = pad(Math.floor(s % 3600 / 60));
      cd.s.textContent = pad(s % 60);
    };
    cdTick(); setInterval(cdTick, 1000);

    $('#newsletter').addEventListener('submit', e => {
      e.preventDefault();
      e.target.reset();
      toast('Вы в списке. Ждите сигнал — 残心');
    });
  }

  /* =========================================================
     BOOT
     ========================================================= */
  renderCart();
  cursor();
  hero3D();
  slider();
  catalog();
  misc();
  preloader(heroIntro);
})();
