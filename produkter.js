// Illustrationer av alla produkter i spelet – ritade som SVG så att man ser hur jobbet blir när det är klart.
// Kunderna är påhittade. TisdagArt.svg(produkt, { brand, color }) ger en SVG-sträng (viewBox 240 × 170).
(function () {
  const BRANDS = [
    { name: 'Kafé Solros', short: 'Solros', tag: 'Fika & frukost' },
    { name: 'Studio Lumen', short: 'Lumen', tag: 'Foto & film' },
    { name: 'Byggfirman Ek', short: 'Ek', tag: 'Bygg & renovering' },
    { name: 'Gymmet Puls', short: 'Puls', tag: 'Träna med oss' },
    { name: 'Blomsterhörnan', short: 'Blomster', tag: 'Blommor för alla dagar' },
    { name: 'Havsbris Marin', short: 'Havsbris', tag: 'Båtar & service' },
    { name: 'Nova Tandvård', short: 'Nova', tag: 'Le lite extra' },
    { name: 'Bryggeriet Humle', short: 'Humle', tag: 'Lokalt öl' },
    { name: 'Ateljé Linnea', short: 'Linnea', tag: 'Keramik & form' },
    { name: 'Grönt & Gott', short: 'Grönt', tag: 'Vegetariskt kök' },
    { name: 'Rörfirman Flöde', short: 'Flöde', tag: 'VVS & service' },
    { name: 'Fjällbyns Camping', short: 'Fjällbyn', tag: 'Stugor & tält' },
  ];
  const INK = '#2b2118';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function mix(hex, to, f) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const light = (c, f = 0.75) => mix(c, '#ffffff', f), dark = (c, f = 0.35) => mix(c, '#000000', f);
  const initials = b => b.short.slice(0, 2).toUpperCase();
  const T = (x, y, s, txt, o = {}) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${o.w || 800}" fill="${o.fill || INK}" text-anchor="${o.a || 'middle'}"${o.t ? ` transform="${o.t}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(txt)}</text>`;
  const R = (x, y, w, h, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${fill}"${o.stroke === false ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw || 2.5}"`}${o.t ? ` transform="${o.t}"` : ''}/>`;
  const P = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${o.stroke === false ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw || 2.5}" stroke-linejoin="round"`}${o.t ? ` transform="${o.t}"` : ''}/>`;
  const C = (x, y, r, fill, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${o.stroke === false ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw || 2.5}"`}/>`;
  const shadow = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.09}" fill="#0000001c"/>`;
  // loggan: en rund symbol med initialer
  const mark = (x, y, r, c, b, inv) => C(x, y, r, inv ? '#fff' : c, { sw: Math.max(1.2, r / 7) }) + T(x, y + r * 0.36, r * 0.95, initials(b), { fill: inv ? c : '#fff' });
  const lines = (x, y, w, n, gap = 6, c = '#d6d3cc') => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w * (i % 3 === 2 ? 0.6 : 1)}" height="2.6" rx="1.3" fill="${c}"/>`).join('');
  const photo = (x, y, w, h, c) => R(x, y, w, h, light(c, 0.55), { stroke: false }) + `<path d="M${x} ${y + h} l${w * 0.35} ${-h * 0.55} l${w * 0.2} ${h * 0.25} l${w * 0.2} ${-h * 0.35} l${w * 0.25} ${h * 0.65}z" fill="${dark(c, 0.15)}"/>` + `<circle cx="${x + w * 0.78}" cy="${y + h * 0.28}" r="${h * 0.12}" fill="#fff8"/>`;

  const ART = {
    visitkort: (c, b) => shadow(120, 140, 80) +
      `<g transform="rotate(-8 130 86)">${R(70, 50, 120, 72, c, { r: 4 })}${mark(130, 86, 16, c, b, true)}</g>` +
      `<g transform="rotate(6 110 92)">${R(48, 58, 124, 74, '#fff', { r: 4 })}${mark(70, 80, 11, c, b)}${T(88, 79, 10, b.name, { a: 'start' })}${T(88, 91, 7, b.tag, { a: 'start', w: 600, fill: '#6b7280' })}${R(58, 102, 104, 2.5, c, { stroke: false })}${T(58, 117, 7.5, 'Anna Berg · 070-123 45 67', { a: 'start', w: 600 })}</g>`,
    guldkort: (c, b) => `<defs><linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#b8892b"/><stop offset=".45" stop-color="#f6e27a"/><stop offset="1" stop-color="#b8892b"/></linearGradient></defs>` + shadow(120, 140, 80) +
      `<g transform="rotate(-6 120 90)">${R(52, 50, 136, 82, '#1f2328', { r: 5 })}${C(120, 80, 15, 'none', { stroke: 'url(#gold)', sw: 3 })}${T(120, 85, 13, initials(b), { fill: 'url(#gold)' })}${T(120, 110, 11, b.name, { fill: 'url(#gold)', ls: 1 })}${T(120, 122, 7, 'GULDFOLIE MED IRIDESSE', { fill: '#9ca3af', w: 700, ls: 1 })}</g>`,
    flyers: (c, b) => shadow(120, 152, 70) +
      `<g transform="rotate(-10 105 90)">${R(64, 22, 82, 116, '#fff', { r: 2 })}</g>` +
      `<g transform="rotate(5 130 90)">${R(84, 18, 86, 122, '#fff', { r: 2 })}${R(84, 18, 86, 52, c, { stroke: false })}${photo(92, 26, 70, 38, c)}${T(127, 88, 13, 'ÖPPET HUS', { ls: 0.5 })}${T(127, 100, 8, 'lördag 12–16', { w: 600, fill: dark(c) })}${lines(96, 108, 62, 3)}${mark(127, 130, 6, c, b)}</g>`,
    broschyr: (c, b) => shadow(120, 150, 92) +
      P('M30 40 L120 48 L120 142 L30 134 Z', '#fff') + P('M120 48 L210 40 L210 134 L120 142 Z', '#fff') +
      photo(40, 52, 68, 40, c) + T(74, 106, 9, b.name) + lines(42, 114, 64, 3, 5) +
      R(132, 52, 66, 14, c, { stroke: false }) + T(165, 62, 8, 'VÅRA TJÄNSTER', { fill: '#fff' }) + lines(132, 74, 64, 6, 6) + `<line x1="120" y1="48" x2="120" y2="142" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"/>`,
    foldrar: (c, b) => shadow(120, 150, 90) +
      P('M34 36 L92 46 L92 142 L34 132 Z', light(c, 0.85)) + P('M92 46 L150 36 L150 132 L92 142 Z', '#fff') + P('M150 36 L208 46 L208 142 L150 132 Z', c) +
      lines(42, 60, 42, 8) + photo(100, 54, 42, 34, c) + lines(100, 96, 42, 5) + mark(179, 78, 14, c, b, true) + T(179, 112, 8, b.short.toUpperCase(), { fill: '#fff', ls: 1 }),
    menyer: (c, b) => shadow(120, 154, 60) +
      R(72, 14, 96, 136, '#fffdf8', { r: 3 }) + R(72, 14, 96, 6, c, { stroke: false }) + T(120, 40, 16, 'Meny', { italic: true }) + T(120, 52, 7, b.name.toUpperCase(), { w: 700, fill: dark(c), ls: 1 }) +
      [['Soppa', '95'], ['Burgare', '149'], ['Pasta', '139'], ['Kaka', '25']].map(([d, p], i) =>
        T(82, 72 + i * 17, 8, d, { a: 'start', w: 600 }) + T(158, 72 + i * 17, 8, p + ' kr', { a: 'end' }) + `<line x1="82" y1="${76 + i * 17}" x2="158" y2="${76 + i * 17}" stroke="#e5e0d6" stroke-width="1"/>`).join(''),
    kuvert: (c, b) => shadow(120, 146, 86) +
      R(36, 40, 168, 100, '#fff', { r: 3 }) + P('M36 40 L120 92 L204 40', 'none', { sw: 1.5, stroke: '#cfc9bd' }) +
      mark(56, 60, 10, c, b) + T(72, 58, 8, b.name, { a: 'start' }) + T(72, 68, 6, 'Storgatan 1, 123 45 Staden', { a: 'start', w: 500, fill: '#6b7280' }) +
      lines(120, 104, 64, 3) + R(176, 50, 18, 22, light(c, 0.5), { sw: 1.5 }),
    ryttare: (c, b) => `<line x1="20" y1="140" x2="220" y2="140" stroke="${INK}" stroke-width="2.5"/>` + shadow(120, 141, 64) +
      P('M150 140 L142 36 L158 36 L172 140 Z', dark(c, 0.15)) + P('M66 140 L92 36 L148 36 L156 140 Z', '#fff') + R(94, 40, 52, 8, c, { stroke: false }) +
      mark(114, 66, 11, c, b) + T(112, 94, 8, 'Fråga om', { w: 600 }) + T(112, 106, 9, 'dagens kaka!') + T(111, 126, 6.5, b.name, { w: 600, fill: '#6b7280' }),
    inbjudan: (c, b) => shadow(120, 150, 84) +
      R(40, 70, 150, 76, light(c, 0.6), { r: 3 }) + P('M40 70 L115 112 L190 70', 'none', { sw: 1.5 }) +
      `<g transform="rotate(-7 130 70)">${R(80, 14, 112, 112, '#fffdf8', { r: 3 })}${R(88, 22, 96, 96, 'none', { stroke: '#d4af37', sw: 2 })}${T(136, 56, 15, 'Välkommen', { italic: true, fill: '#b8892b' })}${T(136, 72, 7.5, 'TILL VÅR INVIGNING', { w: 700, ls: 1 })}${T(136, 92, 7, b.name, { w: 600, fill: '#6b7280' })}${T(136, 104, 7, '12 maj · kl 18', { w: 600, fill: '#6b7280' })}</g>`,
    etiketter: (c, b) => shadow(120, 152, 80) +
      R(126, 30, 84, 112, '#fff', { r: 3 }) + [0, 1, 2].map(r => [0, 1].map(k => C(148 + k * 40, 50 + r * 36, 14, c, { sw: 1.5 }) + T(148 + k * 40, 54 + r * 36, 9, initials(b), { fill: '#fff' })).join('')).join('') +
      R(42, 46, 64, 96, light(c, 0.85), { r: 10 }) + R(48, 34, 52, 14, '#9ca3af', { r: 3 }) + C(74, 98, 24, c) + T(74, 96, 9, b.short, { fill: '#fff' }) + T(74, 107, 6, 'EKOLOGISK', { fill: '#fff', w: 700 }),
    forpack: (c, b) => shadow(120, 150, 80) +
      P('M60 70 L120 50 L180 70 L120 90 Z', light(c, 0.4)) + P('M60 70 L120 90 L120 150 L60 130 Z', c) + P('M120 90 L180 70 L180 130 L120 150 Z', dark(c, 0.2)) +
      `<g transform="matrix(1 -0.33 0 1 150 112)">${C(0, 0, 14, '#fff', { sw: 2 })}${T(0, 5, 12, initials(b), { fill: c })}</g>` +
      `<g transform="matrix(1 0.33 0 1 90 108)">${T(0, 0, 10, b.short.toUpperCase(), { fill: '#fff', ls: 1 })}${T(0, 12, 6, 'Handgjort', { fill: '#fff', w: 600 })}</g>`,
    affisch: (c, b) => R(0, 0, 240, 170, '#efe9df', { stroke: false }) + shadow(120, 160, 60) +
      R(68, 10, 104, 146, c, { r: 2 }) + C(120, 66, 34, light(c, 0.35), { stroke: false }) + C(138, 54, 16, '#fff6', { stroke: false }) +
      T(120, 120, 16, b.short.toUpperCase(), { fill: '#fff', ls: 1 }) + T(120, 134, 7, b.tag.toUpperCase(), { fill: '#fff', w: 700, ls: 1 }) + C(120, 14, 3, '#9ca3af', { sw: 1 }),
    banderoll: (c, b) => `<line x1="20" y1="20" x2="20" y2="158" stroke="${INK}" stroke-width="5"/><line x1="220" y1="20" x2="220" y2="158" stroke="${INK}" stroke-width="5"/>` +
      R(30, 48, 180, 56, c, { r: 2 }) + [38, 120, 202].flatMap(x => [C(x, 54, 3, '#e5e7eb', { sw: 1.2 }), C(x, 98, 3, '#e5e7eb', { sw: 1.2 })]).join('') +
      `<path d="M20 54 L35 54 M20 98 L35 98 M205 54 L220 54 M205 98 L220 98" stroke="${INK}" stroke-width="1.5"/>` +
      mark(62, 76, 15, c, b, true) + T(140, 80, 15, b.name.toUpperCase(), { fill: '#fff' }) + T(140, 93, 7, b.tag, { fill: '#fff', w: 600 }),
    rollup: (c, b) => shadow(120, 156, 52) +
      R(80, 10, 80, 138, c, { r: 1 }) + R(80, 10, 80, 54, light(c, 0.85), { stroke: false }) + mark(120, 38, 18, c, b) +
      T(120, 84, 11, b.name, { fill: '#fff' }) + T(120, 96, 7, b.tag, { fill: '#fff', w: 600 }) + photo(90, 104, 60, 30, '#ffffff') +
      R(72, 146, 96, 9, '#9ca3af', { r: 3 }) + `<line x1="120" y1="155" x2="120" y2="162" stroke="${INK}" stroke-width="2"/>`,
    vepa: (c, b) => [30, 90, 150, 210].map(x => `<line x1="${x}" y1="12" x2="${x}" y2="160" stroke="#9ca3af" stroke-width="5"/>`).join('') +
      [30, 90, 150].map(y => `<line x1="20" y1="${y}" x2="220" y2="${y}" stroke="#9ca3af" stroke-width="4"/>`).join('') +
      R(24, 34, 192, 96, c, { r: 1 }) + photo(30, 40, 80, 84, '#ffffff') + T(165, 76, 14, 'SNART', { fill: '#fff' }) + T(165, 92, 14, 'KLART!', { fill: '#fff' }) + T(165, 110, 7, b.name, { fill: '#fff', w: 600 }),
    massvagg: (c, b) => `<line x1="10" y1="152" x2="230" y2="152" stroke="${INK}" stroke-width="2"/>` +
      P('M24 150 Q120 128 216 150 L216 22 Q120 4 24 22 Z', c) + P('M24 22 Q120 4 216 22 L216 40 Q120 22 24 40 Z', dark(c, 0.2)) +
      mark(120, 62, 20, c, b, true) + T(120, 100, 14, b.name.toUpperCase(), { fill: '#fff' }) + T(120, 114, 8, b.tag, { fill: '#fff', w: 600 }) +
      R(86, 118, 68, 34, '#fff', { r: 2 }) + R(86, 118, 68, 8, c, { stroke: false }),
    dekaler: (c, b) => shadow(120, 152, 76) + R(46, 18, 148, 128, '#fff', { r: 4 }) +
      P('M90 34 l9 18 20 3 -14 14 3 20 -18 -9 -18 9 3 -20 -14 -14 20 -3z', c, { sw: 2 }) +
      C(160, 58, 22, light(c, 0.3), { sw: 2 }) + T(160, 62, 10, initials(b), { fill: '#fff' }) +
      R(64, 100, 112, 32, dark(c, 0.1), { r: 16, sw: 2 }) + T(120, 120, 10, b.short.toUpperCase(), { fill: '#fff', ls: 1 }),
    bildekor: (c, b) => shadow(120, 152, 100) +
      P('M18 120 L18 52 Q18 40 30 40 L160 40 L190 72 L222 80 L222 120 Z', '#fff') + P('M160 40 L188 72 L160 72 Z', '#bfe3ff', { sw: 2 }) +
      P('M18 100 Q90 70 222 104 L222 120 L18 120 Z', c, { stroke: false }) + mark(52, 70, 13, c, b) + T(110, 68, 11, b.name) + T(110, 80, 7, b.tag, { w: 600, fill: '#6b7280' }) +
      C(62, 124, 15, '#374151') + C(62, 124, 6, '#d1d5db', { sw: 1.5 }) + C(182, 124, 15, '#374151') + C(182, 124, 6, '#d1d5db', { sw: 1.5 }),
    folietext: (c, b) => R(14, 14, 212, 142, '#3a4150', { r: 3 }) + R(22, 22, 196, 126, '#a7c7e7', { stroke: false }) + `<path d="M30 30 L80 30 L40 140 L22 140 Z" fill="#ffffff33"/>` +
      T(120, 70, 20, b.short.toUpperCase(), { fill: '#fff', ls: 2 }) + T(120, 90, 9, b.tag, { fill: '#fff', w: 600 }) + T(120, 124, 8, 'ÖPPET VARDAGAR 8–17', { fill: c === '#ffffff' ? '#fff' : light(c, 0.2), ls: 1 }),
    skylt: (c, b) => R(0, 0, 240, 170, '#d9cfc0', { stroke: false }) + [0, 1, 2, 3].map(i => `<line x1="0" y1="${i * 44 + 20}" x2="240" y2="${i * 44 + 20}" stroke="#c9bdab" stroke-width="2"/>`).join('') +
      R(40, 38, 160, 90, '#fff', { r: 3 }) + [[50, 48], [190, 48], [50, 118], [190, 118]].map(([x, y]) => C(x, y, 4, '#cbd5e1', { sw: 1.5 })).join('') +
      mark(84, 83, 20, c, b) + T(150, 82, 13, b.short) + T(150, 96, 7, b.tag, { w: 600, fill: '#6b7280' }),
    tavla: (c, b) => R(0, 0, 240, 170, '#efe9df', { stroke: false }) + shadow(120, 158, 72) +
      R(44, 20, 152, 120, '#fff', { r: 2, sw: 3 }) + R(52, 28, 136, 104, light(c, 0.65), { stroke: false }) +
      C(150, 56, 13, '#fff6', { stroke: false }) + `<path d="M52 132 L92 74 L118 104 L140 84 L188 132 Z" fill="${dark(c, 0.1)}"/><path d="M52 132 L80 108 L104 132 Z" fill="${dark(c, 0.35)}"/>`,
    plexi: (c, b) => R(0, 0, 240, 170, '#e9e4da', { stroke: false }) +
      R(36, 22, 168, 118, c, { r: 6, sw: 3 }) + photo(48, 34, 144, 94, c) + `<path d="M36 22 L110 22 L60 140 L36 140 Z" fill="#ffffff40"/>` +
      [[44, 30], [196, 30], [44, 132], [196, 132]].map(([x, y]) => C(x, y, 5, '#e5e7eb', { sw: 1.5 })).join('') + T(120, 154, 7, 'Tryck på baksidan av akrylglaset', { w: 600, fill: '#6b7280' }),
    gatuprat: (c, b) => `<line x1="10" y1="152" x2="230" y2="152" stroke="${INK}" stroke-width="2"/>` +
      P('M72 152 L98 18 L142 18 L168 152', 'none', { sw: 4 }) + P('M80 138 L102 28 L138 28 L160 138 Z', '#fff') +
      mark(120, 50, 11, c, b) + T(120, 76, 9, 'Dagens', { italic: true }) + T(120, 90, 11, 'LUNCH') + T(120, 104, 9, '119 kr', { fill: c }) + T(120, 122, 6, b.name, { w: 600, fill: '#6b7280' }),
    frigolit: (c, b) => R(0, 0, 240, 170, '#2f3440', { stroke: false }) +
      ((w, fs) => `<g font-size="${fs}" font-weight="900" text-anchor="middle"><text x="124" y="102" fill="${dark(c, 0.4)}">${esc(w)}</text><text x="120" y="98" fill="${c}" stroke="#fff" stroke-width="1">${esc(w)}</text></g>`)(b.short.toUpperCase(), Math.min(44, Math.floor(300 / b.short.length))) +
      T(120, 128, 9, b.tag.toUpperCase(), { fill: '#e5e7eb', ls: 2 }),
    tshirt: (c, b) => shadow(120, 156, 64) + P('M80 22 L100 16 Q120 30 140 16 L160 22 L196 48 L180 72 L164 62 L164 150 L76 150 L76 62 L60 72 L44 48 Z', c) +
      `<path d="M100 16 Q120 34 140 16" fill="none" stroke="${INK}" stroke-width="2.5"/>` + mark(120, 74, 16, c, b, true) + T(120, 108, 10, b.short.toUpperCase(), { fill: '#fff', ls: 1 }),
    troja: (c, b) => shadow(120, 158, 66) + P('M84 30 Q120 4 156 30 L196 60 L188 150 L168 150 L164 80 L164 152 L76 152 L76 80 L72 150 L52 150 L44 60 Z', dark(c, 0.15)) +
      P('M96 30 Q120 12 144 30 Q132 56 120 56 Q108 56 96 30 Z', dark(c, 0.35)) + T(120, 92, 13, b.short.toUpperCase(), { fill: '#fff', ls: 1 }) + T(120, 104, 7, b.tag, { fill: '#fff', w: 600 }) +
      R(96, 118, 48, 18, dark(c, 0.3), { r: 4, sw: 2 }),
    arbetsklader: (c, b) => shadow(120, 158, 66) + P('M86 20 L106 14 L120 30 L134 14 L154 20 L182 40 L176 152 L64 152 L58 40 Z', '#f97316') +
      R(64, 96, 112, 10, '#e5e7eb', { stroke: false }) + R(64, 116, 112, 10, '#e5e7eb', { stroke: false }) + `<line x1="120" y1="30" x2="120" y2="152" stroke="${INK}" stroke-width="2"/>` +
      `<g transform="translate(148 62)">${C(0, 0, 11, c, { sw: 2 })}${T(0, 4, 9, initials(b), { fill: '#fff' })}</g>` + T(92, 66, 7, b.short.toUpperCase(), { w: 800 }),
    vaska: (c, b) => shadow(120, 156, 56) + `<path d="M96 52 Q96 14 120 14 Q144 14 144 52" fill="none" stroke="${INK}" stroke-width="5"/>` +
      P('M70 52 L170 52 L176 150 L64 150 Z', '#f3ede1') + mark(120, 92, 22, c, b) + T(120, 132, 9, b.name, { fill: dark(c, 0.1) }),
    keps: (c, b) => shadow(120, 140, 76) + P('M58 112 Q58 40 120 40 Q182 40 182 112 Z', c) + P('M120 112 Q182 112 214 130 Q160 138 120 124 Z', dark(c, 0.25)) +
      C(120, 42, 5, dark(c, 0.3), { sw: 1.5 }) + `<path d="M120 42 Q104 76 104 112 M120 42 Q136 76 136 112" fill="none" stroke="${dark(c, 0.3)}" stroke-width="1.5"/>` +
      `<g transform="translate(120 84)">${C(0, 0, 15, '#fff', { sw: 2 })}${T(0, 5, 12, initials(b), { fill: c })}</g>`,
  };

  function svg(product, { brand, color } = {}) {
    const b = brand || BRANDS[0], c = color || '#e07a5f', f = ART[product];
    if (!f) return '';
    return `<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" role="img" aria-label="${esc(product)}">${f(c, b)}</svg>`;
  }
  window.TisdagArt = { svg, BRANDS, has: p => !!ART[p] };
})();
