// Minispel vid stationerna. TisdagMinispel(h) returnerar alla spel; h = { rand, clamp, say(text), colors }.
// Varje spel: { title, text, build(area, ctx, win, fail) } – build kan returnera en städfunktion.
// ctx = { order, amount, point }.
(function () {
  window.TisdagMinispel = function (h) {
    const { rand, clamp, say, colors } = h;
    const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    // dra med pekaren inuti ett element – ger position 0..1 i x och y
    function dragIn(el, fn, end) {
      const at = e => { const r = el.getBoundingClientRect(); fn(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1), e); };
      el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el._drag = true; at(e); });
      el.addEventListener('pointermove', e => { if (el._drag) at(e); });
      const up = e => { if (!el._drag) return; el._drag = false; if (end) end(e); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    // dra ett element inuti en ruta (px). onDrop(x, y) när man släpper
    function draggable(box, el, pos, onDrop, onMove) {
      let grab = null;
      const put = () => { el.style.left = pos.x + 'px'; el.style.top = pos.y + 'px'; };
      put();
      el.addEventListener('pointerdown', e => {
        if (el._locked) return; e.preventDefault(); el.setPointerCapture(e.pointerId);
        const r = box.getBoundingClientRect(); grab = { dx: e.clientX - r.left - pos.x, dy: e.clientY - r.top - pos.y };
      });
      el.addEventListener('pointermove', e => {
        if (!grab) return; const r = box.getBoundingClientRect();
        pos.x = clamp(e.clientX - r.left - grab.dx, 0, box.clientWidth - el.offsetWidth);
        pos.y = clamp(e.clientY - r.top - grab.dy, 0, box.clientHeight - el.offsetHeight); put(); if (onMove) onMove(pos);
      });
      const up = () => { if (!grab) return; grab = null; onDrop(pos); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      return { put, lock() { el._locked = true; el.style.cursor = 'default'; } };
    }
    // animationsloop som stoppas när spelet stängs
    function loop(fn) {
      let raf, last = performance.now();
      const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (fn(dt) !== false) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };

    // vad olika jobb trycks på och skärs till
    const PAPER = { visitkort: '350 g matt', guldkort: '400 g svart', inbjudan: '350 g struktur', flyers: '170 g silk', broschyr: '130 g silk', foldrar: '150 g silk',
      menyer: '300 g matt', kuvert: 'C5-kuvert', ryttare: '300 g matt', etiketter: 'Etikettpapper', forpack: 'Kartong 350 g' };
    const PAPERS = [...new Set(Object.values(PAPER).concat(['90 g obestruket', '250 g silk']))];
    const SIZE = { visitkort: [85, 'Visitkort 85 × 55 mm'], guldkort: [85, 'Visitkort 85 × 55 mm'], inbjudan: [105, 'A6 105 × 148 mm'], flyers: [148, 'A5 148 × 210 mm'],
      menyer: [210, 'A4 210 × 297 mm'], ryttare: [100, 'Bordsryttare 100 mm'] };

    const G = {};

    // ---------- DIGITALPRESS ----------
    G.press = {
      title: 'Färgkalibrering', text: 'Dra varje färg till den streckade rutan.',
      build(area, ctx, win) {
        const wrap = el('<div class="cmyk"></div>'); area.appendChild(wrap);
        const st = [['C', '#00aeef'], ['M', '#ec008c'], ['Y', '#ffd200'], ['K', '#2b2118']].map(([n, col]) => {
          const target = rand(0.15, 0.85), o = { target, v: target > 0.5 ? rand(0.02, 0.3) : rand(0.7, 0.98) };
          const box = el(`<div><div class="trk"><div class="band" style="top:calc(${target * 100}% - 13px)"></div><div class="knob" style="background:${col}"></div></div><div class="lab">${n}</div></div>`);
          wrap.appendChild(box);
          const knob = box.querySelector('.knob');
          const draw = () => { knob.style.top = (o.v * 100) + '%'; knob.classList.toggle('in', Math.abs(o.v - target) < 0.06); };
          draw();
          dragIn(box.querySelector('.trk'), (x, y) => { o.v = y; draw(); }, () => { if (st.every(q => Math.abs(q.v - q.target) < 0.06)) win(); });
          return o;
        });
      },
    };
    G.paper = {
      title: 'Fyll på rätt papper', text: '',
      build(area, ctx, win, fail) {
        const want = PAPER[ctx.order.product] || '170 g silk';
        say(`Jobbet ska tryckas på ${want}. Välj rätt låda.`);
        const opts = shuffle([want, ...shuffle(PAPERS.filter(p => p !== want)).slice(0, 3)]);
        area.innerHTML = `<div class="drawers">${opts.map(o => `<button class="drawer" data-p="${o}"><span class="lip"></span>${o}</button>`).join('')}</div>
          <div class="feed" style="display:none"><div class="tray">Magasin</div><div class="ream">${want}</div></div>`;
        area.querySelector('.drawers').addEventListener('click', e => {
          const b = e.target.closest('.drawer'); if (!b) return;
          if (b.dataset.p !== want) return fail(`Fel papper – jobbet ska ha ${want}.`);
          area.querySelector('.drawers').style.display = 'none';
          const feed = area.querySelector('.feed'); feed.style.display = '';
          say('Bra! Dra in bunten i pressens magasin.');
          const ream = feed.querySelector('.ream'), tray = feed.querySelector('.tray');
          const d = draggable(feed, ream, { x: 10, y: 96 }, p => {
            const t = tray.getBoundingClientRect(), r = ream.getBoundingClientRect();
            if (Math.abs((r.left + r.width / 2) - (t.left + t.width / 2)) < 30 && Math.abs((r.top + r.height / 2) - (t.top + t.height / 2)) < 24) { d.lock(); ream.classList.add('in'); win(); }
          });
        });
      },
    };
    G.register = {
      title: 'Passa registret', text: 'Dra det rosa passmärket så att det ligger exakt över det blå.',
      build(area, ctx, win) {
        area.innerHTML = `<div class="reg"><div class="cross c"></div><div class="cross m"></div><div class="loupe">Förstoring</div></div>`;
        const box = area.querySelector('.reg'), m = area.querySelector('.cross.m'), c = area.querySelector('.cross.c');
        const tx = rand(90, 190), ty = rand(40, 110);
        c.style.left = tx + 'px'; c.style.top = ty + 'px';
        const start = { x: clamp(tx + (Math.random() < 0.5 ? -1 : 1) * rand(50, 80), 0, 240), y: clamp(ty + (Math.random() < 0.5 ? -1 : 1) * rand(25, 45), 0, 130) };
        const d = draggable(box, m, start, p => { if (Math.abs(p.x - tx) <= 4 && Math.abs(p.y - ty) <= 4) { p.x = tx; p.y = ty; d.put(); d.lock(); box.classList.add('ok'); win(); } else if (Math.abs(p.x - tx) <= 14 && Math.abs(p.y - ty) <= 14) say('Nästan! Finjustera lite till.'); },
          p => m.classList.toggle('near', Math.abs(p.x - tx) <= 4 && Math.abs(p.y - ty) <= 4));
      },
    };

    // ---------- SKÄRMASKIN ----------
    G.cut = {
      title: 'Skär rakt', text: 'Tryck på Skär! när kniven är på den blå linjen. Tre snitt.',
      build(area, ctx, win, fail) {
        area.innerHTML = `<div class="sheet"></div><button class="mbtn">Skär!</button>`;
        const sheet = area.querySelector('.sheet'), H = 200;
        const ys = [0.25, 0.5, 0.75].map(f => Math.round(f * H + rand(-14, 14)));
        const lines = ys.map(y => { const l = el(`<div class="cl" style="top:${y}px"></div>`); sheet.appendChild(l); return l; });
        const blade = el('<div class="blade"></div>'); sheet.appendChild(blade);
        let i = 0, pos = 10, dir = 1, speed = 135, done = false;
        lines[0].classList.add('now');
        const stop = loop(dt => { pos += dir * speed * dt; if (pos > H - 6) { pos = H - 6; dir = -1; } if (pos < 6) { pos = 6; dir = 1; } blade.style.top = pos + 'px'; });
        const chop = e => {
          e.preventDefault(); if (done) return;
          if (Math.abs(pos - ys[i]) <= 14) {
            lines[i].classList.remove('now'); lines[i].classList.add('cut'); i++; speed += 30;
            if (i >= ys.length) { done = true; stop(); win(); } else { lines[i].classList.add('now'); say(`Snyggt! ${ys.length - i} snitt kvar.`); }
          } else fail('Snett! Vänta tills kniven är på linjen.');
        };
        area.querySelector('.mbtn').addEventListener('pointerdown', chop);
        sheet.addEventListener('pointerdown', chop);
        return stop;
      },
    };
    G.gauge = {
      title: 'Ställ in måttet', text: '',
      build(area, ctx, win, fail) {
        const [mm, label] = SIZE[ctx.order.product] || SIZE.flyers;
        say(`Ställ bakanslaget på ${mm} mm (${label}) och lås.`);
        area.innerHTML = `<div class="gauge"><div class="ruler"></div><div class="stop"></div></div><div class="gval"></div>
          <div class="grow"><button class="mbtn sm" data-d="-1">−1</button><button class="mbtn" data-lock>Lås</button><button class="mbtn sm" data-d="1">+1</button></div>`;
        const ruler = area.querySelector('.ruler'), stopEl = area.querySelector('.stop'), val = area.querySelector('.gval'), MAX = 300;
        for (let v = 0; v <= MAX; v += 10) ruler.appendChild(el(`<i style="left:${v / MAX * 100}%" class="${v % 50 ? '' : 'big'}">${v % 50 ? '' : v}</i>`));
        let cur = Math.round(mm > 150 ? rand(20, 90) : rand(200, 280));
        const draw = () => { stopEl.style.left = (cur / MAX * 100) + '%'; val.textContent = `${cur} mm`; val.classList.toggle('ok', cur === mm); };
        draw();
        dragIn(area.querySelector('.gauge'), x => { cur = Math.round(x * MAX); draw(); });
        area.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { cur = clamp(cur + +b.dataset.d, 0, MAX); draw(); }));
        area.querySelector('[data-lock]').addEventListener('click', () => cur === mm ? win() : fail(`${cur} mm blir fel – det ska vara ${mm} mm.`));
      },
    };

    // ---------- VÄRMEPRESS ----------
    G.heat = {
      title: 'Pressa lagom', text: 'Håll inne knappen och släpp när värmen är i det gröna fältet.',
      build(area, ctx, win, fail) {
        const z0 = rand(0.5, 0.72), z1 = z0 + 0.16;
        area.innerHTML = `<div class="heat"><div class="zone" style="left:${z0 * 100}%;width:${(z1 - z0) * 100}%"></div><div class="fill"></div></div><button class="mbtn">Håll inne</button>`;
        const fill = area.querySelector('.fill'), btn = area.querySelector('.mbtn');
        let v = 0, holding = false, done = false;
        const stop = loop(dt => {
          if (holding) { v += dt * 0.55; if (v >= 1) { holding = false; btn.classList.remove('down'); v = 0; fail('Bränt! Släpp tidigare.'); } }
          fill.style.width = (v * 100) + '%';
        });
        btn.addEventListener('pointerdown', e => { e.preventDefault(); if (done) return; btn.setPointerCapture(e.pointerId); holding = true; v = 0; btn.classList.add('down'); say('Värmer…'); });
        const release = () => {
          if (!holding) return; holding = false; btn.classList.remove('down');
          if (v >= z0 && v <= z1) { done = true; stop(); win(); } else { fail(v < z0 ? 'För kort – trycket fastnar inte.' : 'För länge!'); v = 0; }
        };
        btn.addEventListener('pointerup', release); btn.addEventListener('pointercancel', release);
        return stop;
      },
    };
    G.place = {
      title: 'Placera trycket', text: 'Dra trycket till rätt plats på plagget.',
      build(area, ctx, win, fail) {
        const col = ctx.order.color;
        area.innerHTML = `<div class="garment"><svg viewBox="0 0 240 190"><path d="M78 14 L100 8 Q120 24 140 8 L162 14 L204 44 L186 72 L168 60 L168 184 L72 184 L72 60 L54 72 L36 44 Z" fill="#f3f4f6" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/></svg>
          <div class="ptarget"></div><div class="transfer" style="background:${col}">TRYCK</div></div>`;
        const box = area.querySelector('.garment'), tg = area.querySelector('.ptarget'), tr = area.querySelector('.transfer');
        const T = { x: 92 + rand(-14, 14), y: 54 + rand(-8, 16) };
        tg.style.left = T.x + 'px'; tg.style.top = T.y + 'px';
        const d = draggable(box, tr, { x: 4, y: 140 }, p => {
          if (Math.abs(p.x - T.x) < 12 && Math.abs(p.y - T.y) < 12) { p.x = T.x; p.y = T.y; d.put(); d.lock(); tg.style.borderColor = '#16a34a'; win(); }
          else if (p.y < 130) fail('Snett – trycket ska sitta i den streckade rutan.');
        });
      },
    };

    // ---------- STORFORMAT ----------
    G.nozzle = {
      title: 'Munstyckeskontroll', text: 'Testmönstret har luckor. Tryck på alla streck som saknas.',
      build(area, ctx, win, fail) {
        const cols = ['#00aeef', '#ec008c', '#ffd200', '#2b2118'], N = 12;
        const gaps = new Set(); while (gaps.size < 3) gaps.add(Math.floor(rand(0, cols.length * N)));
        area.innerHTML = `<div class="nozzle">${cols.map((c, ci) => `<div class="nrow">${Array.from({ length: N }, (_, i) => {
          const k = ci * N + i; return `<i data-k="${k}" class="${gaps.has(k) ? 'gap' : ''}" style="--c:${c};top:${(i % 4) * 5}px"></i>`; }).join('')}</div>`).join('')}</div>`;
        let found = 0;
        area.querySelector('.nozzle').addEventListener('pointerdown', e => {
          const t = e.target.closest('i'); if (!t || t.classList.contains('fixed')) return;
          if (t.classList.contains('gap')) { t.classList.add('fixed'); found++; if (found === gaps.size) win(); else say(`Bra! ${gaps.size - found} kvar.`); }
          else fail('Det strecket är helt – leta efter luckor.');
        });
      },
    };
    G.feed = {
      title: 'Mata in rullen rakt', text: 'Håll materialet mellan de gröna linjerna medan rullen matas in. Dra åt sidorna.',
      build(area, ctx, win) {
        area.innerHTML = `<div class="feedbox"><div class="guide l"></div><div class="guide r"></div><div class="media"></div></div><div class="heat"><div class="fill" style="background:#4ade80"></div></div>`;
        const box = area.querySelector('.feedbox'), media = area.querySelector('.media'), fill = area.querySelector('.heat .fill');
        let off = 0, drift = 0, prog = 0, px = null, done = false;
        box.addEventListener('pointerdown', e => { e.preventDefault(); box.setPointerCapture(e.pointerId); px = e.clientX; });
        box.addEventListener('pointermove', e => { if (px == null) return; off += e.clientX - px; px = e.clientX; });
        const up = () => { px = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
        return loop(dt => {
          if (done) return false;
          drift = clamp(drift + rand(-260, 260) * dt, -70, 70); off = clamp(off + drift * dt, -90, 90);
          media.style.transform = `translateX(${off}px)`;
          const ok = Math.abs(off) < 14; media.classList.toggle('ok', ok);
          if (ok) prog += dt / 3.5; fill.style.width = Math.min(100, prog * 100) + '%';
          if (prog >= 1) { done = true; win(); return false; }
        });
      },
    };

    // ---------- PLANPRINTER ----------
    G.board = {
      title: 'Lägg skivan mot anslagen', text: 'Dra skivan in i hörnet så att den ligger mot båda anslagen.',
      build(area, ctx, win) {
        area.innerHTML = `<div class="bed"><div class="stops"></div><div class="board" style="background:${ctx.order.color}">SKIVA</div></div>`;
        const box = area.querySelector('.bed'), b = area.querySelector('.board');
        const d = draggable(box, b, { x: rand(110, 160), y: rand(70, 100) }, p => {
          if (p.x - 14 < 9 && p.y - 14 < 9 && p.x >= 14 && p.y >= 14) { p.x = 14; p.y = 14; d.put(); d.lock(); box.classList.add('ok'); win(); }
        }, p => { p.x = Math.max(14, p.x); p.y = Math.max(14, p.y); d.put(); });
      },
    };
    G.vacuum = {
      title: 'Slå på vakuumet', text: 'Tryck på alla zoner som ligger under skivan – inga andra.',
      build(area, ctx, win, fail) {
        const C = 6, Rr = 4, x0 = Math.floor(rand(0, 3)), y0 = Math.floor(rand(0, 2)), w = Math.floor(rand(2, 4)), hh = 2;
        const under = (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + hh;
        area.innerHTML = `<div class="vac" style="--c:${ctx.order.color}">${Array.from({ length: C * Rr }, (_, k) => `<i data-k="${k}" class="${under(k % C, Math.floor(k / C)) ? 'u' : ''}"></i>`).join('')}
          <div class="vboard" style="left:${x0 / C * 100}%;top:${y0 / Rr * 100}%;width:${w / C * 100}%;height:${hh / Rr * 100}%"></div></div>`;
        let left = w * hh;
        area.querySelector('.vac').addEventListener('pointerdown', e => {
          const t = e.target.closest('i'); if (!t || t.classList.contains('on')) return;
          if (t.classList.contains('u')) { t.classList.add('on'); if (--left === 0) win(); }
          else fail('Den zonen är inte under skivan – då läcker vakuumet!');
        });
      },
    };

    // ---------- SUMMA / COLORCUT ----------
    const SHAPES = {
      star: () => Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 34 : 74; return [130 + Math.cos(a) * r, 92 + Math.sin(a) * r]; }),
      wave: () => Array.from({ length: 9 }, (_, i) => [20 + i * 28, 92 + Math.sin(i * 1.3) * 52]),
      label: () => Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [130 + Math.cos(a) * 100, 92 + Math.sin(a) * 56]; }),
    };
    function dense(pts) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } out.push(pts[pts.length - 1]); return out; }
    function traceGame(title, shapeFor) {
      return {
        title, text: 'Sätt fingret på den gröna pricken och följ linjen hela vägen.',
        build(area, ctx, win, fail) {
          const pts = dense(SHAPES[shapeFor(ctx)]()), d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
          area.innerHTML = `<div class="trace"><svg viewBox="0 0 260 184"><path d="${d}" class="guide"/><path class="done" d=""/><circle class="start" cx="${pts[0][0]}" cy="${pts[0][1]}" r="9"/><circle class="end" cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="6"/></svg></div>`;
          const svg = area.querySelector('svg'), done = area.querySelector('.done');
          let idx = 0, active = false;
          const local = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 260, (e.clientY - r.top) / r.height * 184]; };
          const draw = () => done.setAttribute('d', 'M' + pts.slice(0, idx + 1).map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'));
          svg.addEventListener('pointerdown', e => {
            e.preventDefault(); const [x, y] = local(e), p = pts[idx];
            if (Math.hypot(x - p[0], y - p[1]) > 22) return fail(idx ? 'Fortsätt där du slutade.' : 'Börja på den gröna pricken.');
            svg.setPointerCapture(e.pointerId); active = true;
          });
          svg.addEventListener('pointermove', e => {
            if (!active) return; const [x, y] = local(e);
            for (let k = idx; k < Math.min(pts.length, idx + 6); k++) if (Math.hypot(x - pts[k][0], y - pts[k][1]) < 16) idx = k;
            draw();
            const p = pts[idx];
            if (Math.hypot(x - p[0], y - p[1]) > 34) { active = false; fail('Du åkte av linjen – fortsätt där den gröna slutar.'); }
            if (idx >= pts.length - 1) { active = false; win(); }
          });
          const up = () => { active = false; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
        },
      };
    }
    G.trace = traceGame('Följ konturen', ctx => ctx.order.product === 'folietext' ? 'wave' : 'star');
    G.diecut = traceGame('Skär ut formen', () => 'label');
    G.weed = {
      title: 'Rensa folien', text: 'Dra bort överskottsfolien (den grå) – tryck på bitarna. Rör inte bokstäverna!',
      build(area, ctx, win, fail) {
        const word = (ctx.order.brand ? ctx.order.brand.short : 'TISDAG').toUpperCase().slice(0, 6);
        const tiles = shuffle([...word].map(ch => ({ ch })).concat(Array.from({ length: 12 - word.length }, () => ({ waste: true }))));
        area.innerHTML = `<div class="weed">${tiles.map(t => t.waste ? '<i class="w"></i>' : `<i class="l" style="color:${ctx.order.color}">${t.ch}</i>`).join('')}</div>`;
        let left = tiles.filter(t => t.waste).length;
        area.querySelector('.weed').addEventListener('pointerdown', e => {
          const t = e.target.closest('i'); if (!t || t.classList.contains('gone')) return;
          if (t.classList.contains('w')) { t.classList.add('gone'); if (--left === 0) win(); }
          else fail('Oj – det var en bokstav! Bara den grå folien ska bort.');
        });
      },
    };
    G.marks = {
      title: 'Hitta skärmärkena', text: 'Kameran behöver skärmärkena. Tryck på dem i nummerordning 1–4.',
      build(area, ctx, win, fail) {
        const order = shuffle([1, 2, 3, 4]), spots = [[8, 8], [222, 8], [222, 146], [8, 146]];
        area.innerHTML = `<div class="marks">${Array.from({ length: 6 }, (_, i) => `<span class="lbl" style="left:${40 + (i % 3) * 64}px;top:${30 + Math.floor(i / 3) * 64}px;background:${ctx.order.color}"></span>`).join('')}
          ${spots.map(([x, y], i) => `<b data-n="${order[i]}" style="left:${x}px;top:${y}px">${order[i]}</b>`).join('')}</div>`;
        let next = 1;
        area.querySelector('.marks').addEventListener('pointerdown', e => {
          const t = e.target.closest('b'); if (!t || t.classList.contains('ok')) return;
          if (+t.dataset.n === next) { t.classList.add('ok'); if (++next > 4) win(); }
          else fail(`Fel ordning – leta efter ${next}:an.`);
        });
      },
    };

    // ---------- DESIGN ----------
    G.design = {
      title: 'Placera loggan', text: 'Dra loggan till den streckade rutan på trycket.',
      build(area, ctx, win, fail) {
        const color = ctx.order.color;
        area.innerHTML = `<div class="dcanvas"><div class="dcard"></div><div class="dtarget"></div><div class="dlogo">LOGGA</div></div><div class="swatches" style="display:none"></div>`;
        const cv = area.querySelector('.dcanvas'), tg = area.querySelector('.dtarget'), logo = area.querySelector('.dlogo'), sw = area.querySelector('.swatches');
        const tx = 20 + rand(14, 260 - 84 - 14), ty = 8 + rand(12, 130 - 44 - 12);
        tg.style.left = tx + 'px'; tg.style.top = ty + 'px';
        const d = draggable(cv, logo, { x: 8, y: 142 }, p => {
          if (Math.abs(p.x - tx) < 16 && Math.abs(p.y - ty) < 16) {
            p.x = tx; p.y = ty; d.put(); d.lock(); tg.style.borderColor = '#16a34a';
            say('Bra! Välj kundens färg på loggan.');
            const opts = shuffle([color, ...shuffle(colors.filter(c => c !== color)).slice(0, 3)]);
            sw.innerHTML = `<div class="want">Kundens färg: <span style="background:${color}"></span></div>` + opts.map(c => `<button data-c="${c}" style="background:${c}" aria-label="Färg"></button>`).join('');
            sw.style.display = 'flex';
          } else if (p.y < 140) fail('Inte riktigt – lägg den i rutan.');
        });
        sw.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.c === color) { logo.style.background = color; win(); } else fail('Fel färg – titta på kundens färg.');
        });
      },
    };
    G.proof = {
      title: 'Korrektur', text: 'Innan det går till tryck: hitta stavfelet och tryck på det.',
      build(area, ctx, win, fail) {
        const b = ctx.order.brand || { name: 'Tisdag', tag: 'Tryck & reklam' };
        const TYPOS = [['Telefon', 'Telefom'], ['Öppet', 'Öpet'], ['vardagar', 'vardgar'], ['Välkommen', 'Välkomen'], ['Boka', 'Bokka'], ['bord', 'brod']];
        const [right, wrong] = TYPOS[Math.floor(rand(0, TYPOS.length))];
        const text = [b.name, b.tag, 'Välkommen in!', 'Öppet vardagar 8–17', 'Boka bord på hemsidan', 'Telefon 070-123 45 67'];
        let used = false;
        const html = text.map((line, li) => `<div class="pl${li === 0 ? ' big' : ''}">${line.split(' ').map(w => {
          const bad = !used && w.replace(/[!,]/g, '') === right; if (bad) used = true;
          return `<span class="${bad ? 'typo' : ''}">${bad ? w.replace(right, wrong) : w}</span>`; }).join(' ')}</div>`).join('');
        area.innerHTML = `<div class="proof" style="border-top:8px solid ${ctx.order.color}">${html}</div>`;
        area.querySelector('.proof').addEventListener('pointerdown', e => {
          const t = e.target.closest('span'); if (!t) return;
          if (t.classList.contains('typo')) { t.textContent = t.textContent.replace(wrong, right); t.classList.add('fixed'); win(); }
          else fail('Det ordet stämmer – läs noga!');
        });
      },
    };

    // ---------- EKONOMI ----------
    G.invoice = {
      title: 'Signera fakturan', text: 'Skriv under längs linjen och skicka fakturan.',
      build(area, ctx, win) {
        area.innerHTML = `<div class="invoice"><b>Faktura</b><div class="row"><span>Till</span><span>Företagskund</span></div><div class="row"><span>Belopp</span><b>${ctx.amount} kr</b></div><div class="row"><span>Betalas inom</span><span>30 dagar</span></div><canvas width="560" height="140"></canvas></div><button class="mbtn" disabled>Skicka</button>`;
        const c = area.querySelector('canvas'), g = c.getContext('2d'), btn = area.querySelector('.mbtn');
        g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1e3a8a';
        const hit = new Set(); let prev = null;
        dragIn(c, (x, y, e) => {
          const p = [x * c.width, y * c.height];
          if (prev && e.type === 'pointermove') { g.beginPath(); g.moveTo(...prev); g.lineTo(...p); g.stroke(); }
          prev = p; hit.add(Math.floor(x * 20)); if (hit.size >= 14) btn.disabled = false;
        }, () => { prev = null; if (btn.disabled) say('Skriv hela namnet – längs hela linjen.'); });
        btn.addEventListener('click', () => { if (!btn.disabled) win(); });
      },
    };
    G.sum = {
      title: 'Räkna ihop fakturan', text: 'Vad blir summan? Välj rätt belopp innan fakturan skickas.',
      build(area, ctx, win, fail) {
        const total = ctx.amount, frakt = 50 + 10 * Math.floor(rand(0, 6)), qty = [2, 4, 5][Math.floor(rand(0, 3))];
        const each = Math.max(10, Math.round((total - frakt) / qty)), real = each * qty + frakt;
        const opts = shuffle([real, real + 100, real - each, real + frakt].filter((v, i, a) => v > 0 && a.indexOf(v) === i)).slice(0, 3);
        if (!opts.includes(real)) opts[0] = real;
        area.innerHTML = `<div class="invoice"><b>Faktura</b><div class="row"><span>${qty} st × ${each} kr</span><span>?</span></div><div class="row"><span>Frakt</span><span>${frakt} kr</span></div><div class="row"><span><b>Att betala</b></span><b>?</b></div></div>
          <div class="grow">${shuffle(opts).map(v => `<button class="mbtn" data-v="${v}">${v} kr</button>`).join('')}</div>`;
        area.querySelector('.grow').addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          +b.dataset.v === real ? win() : fail('Det stämmer inte – räkna en gång till.');
        });
      },
    };

    return G;
  };
})();
