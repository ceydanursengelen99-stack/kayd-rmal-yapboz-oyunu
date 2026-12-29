// Kaydırma yok: ekrana sığmayan içerik kendiliğinden sayfalara bölünür. Altta ‹ 2/5 › çubuğu çıkar; yana çekmek de sayfa çevirir.
// React'in çizdiği öğelere dokunmaz, yalnızca o sayfada olmayanlara data-off koyar (CSS gizler). İçerik ya da ekran boyu değişince yeniden böler.
const Sayfa = (() => {
  const ROOT = '.page:not(.world),.sheet,.world .rail', PIN = '.top,.seks,.ksol,.chips,#close,.pgb,h2.pin', HEAD = /^H[1-6]$/, WHOLE = /^(BUTTON|P|H[1-6]|FIGURE|IMG|LABEL|INPUT|TEXTAREA|A|CANVAS|SVG|TABLE)$/i, mem = new WeakMap(); let last = null;
  const flow = e => { const s = getComputedStyle(e); return s.display !== 'none' && !/absolute|fixed/.test(s.position); };
  const bare = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  const paint = e => { const s = getComputedStyle(e); return s.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) || s.borderTopStyle !== 'none' && s.borderTopWidth !== '0px'; };
  // Bölünmez parçalar ve onları saran kutular
  const walk = (e, room, out, wraps, up = []) => {
    if (e.matches(PIN) || !flow(e)) return; const h = e.offsetHeight, kids = WHOLE.test(e.tagName) || bare(e) || e.matches('.board,[data-whole]') ? [] : [...e.children].filter(k => k.tagName !== 'STYLE' && flow(k));
    if (kids.length && (h > room || !paint(e) && (kids.length < 2 || h > room * .42))) { wraps.push(e); kids.forEach(k => walk(k, room, out, wraps, [...up, e])); }
    else if (h > 0) out.push({ e, up, kids });
  };
  function layout(root) {
    let M = mem.get(root); if (!M) { mem.set(root, M = { at: 0, bar: null }); }
    if (root.matches('.rail') && getComputedStyle(root).flexDirection !== 'column') { M.bar?.remove(); M.bar = null; root.querySelectorAll('[data-off]').forEach(e => e.removeAttribute('data-off')); return; }
    if (!M.bar) {
      const b = M.bar = document.createElement('div'); b.className = 'pgb'; b.innerHTML = `<button type="button" class="pgp">${'<svg class="ic" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</button><b role="status"></b><button type="button" class="pgn"><svg class="ic" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      b.firstChild.onclick = e => { e.stopPropagation(); turn(root, -1); }; b.lastChild.onclick = e => { e.stopPropagation(); turn(root, 1); };
    }
    if (!root.contains(M.bar)) root.append(M.bar);
    const { bar } = M, keep = M.pages?.[M.at]?.[0], sheet = root.matches('.sheet'), anchor = keep && keep.e.isConnected ? keep.e : null, home = keep?.up.at(-1);
    bar.firstChild.setAttribute('aria-label', T('Önceki sayfa')); bar.lastChild.setAttribute('aria-label', T('Sonraki sayfa'));
    root.querySelectorAll('[data-off]').forEach(e => e.removeAttribute('data-off')); (M.zoom || []).forEach(e => { e.style.zoom = ''; }); M.zoom = []; root.removeAttribute('data-pg'); bar.hidden = true; root.scrollTop = 0; if (sheet) root.style.height = '';
    const veil = sheet && root.parentElement, max = sheet ? veil.clientHeight - parseFloat(getComputedStyle(veil).paddingTop) * 2 : 0;
    bar.hidden = false; const nav = !sheet && document.querySelector('.app>.nav'), r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1; bar.style.bottom = nav ? Math.max(6, r.bottom - nav.getBoundingClientRect().top + 5) + 'px' : ''; const up = getComputedStyle(bar).getPropertyValue('--ust').trim() === '1', edge = nav ? Math.max(0, r.bottom - nav.getBoundingClientRect().top) : 0, low = up ? edge : parseFloat(getComputedStyle(bar).bottom) || 0;
    const base = e => (e.getBoundingClientRect().bottom - root.getBoundingClientRect().top) / k;
    const atoms = [], wraps = [], H = sheet ? max : root.clientHeight, room0 = H - low - (up ? 8 : bar.offsetHeight + 6); bar.hidden = true;
    const first = [...root.children].find(e => !e.matches(PIN) && flow(e)); if (!first) return bar.remove(); const start = (first.getBoundingClientRect().top - root.getBoundingClientRect().top) / k, room = room0 - start;
    [...root.children].forEach(e => walk(e, room, atoms, wraps));
    const fits = sheet ? root.offsetHeight <= max + 1 && root.scrollHeight - root.clientHeight < 2 : Math.max(0, ...atoms.map(a => base(a.e))) <= H - (nav ? edge + 4 : 4);
    M.atoms = atoms; M.pages = [atoms]; if (fits) { M.at = 0; bar.remove(); return; }
    bar.hidden = false; root.setAttribute('data-pg', ''); if (sheet) root.style.height = max + 'px';
    const show = (a, b) => { const on = new Set(); atoms.forEach((x, i) => { const y = i >= a && i < b; x.e.toggleAttribute('data-off', !y); if (y) x.up.forEach(u => on.add(u)); }); wraps.forEach(w => w.toggleAttribute('data-off', !on.has(w))); };
    const ok = (a, b) => { show(a, b); let m = 0; for (let i = a; i < b; i++) { m = Math.max(m, base(atoms[i].e)); for (const u of atoms[i].up) if (paint(u)) m = Math.max(m, base(u)); } return m <= room0 + .5; };
    const P = []; let s = 0;
    while (s < atoms.length && P.length < 200) {
      if (!ok(s, s + 1)) { const x = atoms[s]; if (x.kids.length && !x.e.matches('[data-whole]')) { const out = []; wraps.push(x.e); x.kids.forEach(c => walk(c, room, out, wraps, [...x.up, x.e])); if (out.length) { atoms.splice(s, 1, ...out); continue; } }
        const h = x.e.getBoundingClientRect(), t = (h.top - root.getBoundingClientRect().top) / k; x.e.style.zoom = Math.max(.5, (room0 - t) / (h.height / k) * .97); M.zoom.push(x.e); }
      let lo = s + 1, hi = Math.min(atoms.length, s + 2); while (hi < atoms.length && ok(s, hi)) { lo = hi; hi = Math.min(atoms.length, s + (hi - s) * 2); } if (ok(s, hi)) lo = hi; else while (hi - lo > 1) { const m = lo + hi >> 1; ok(s, m) ? lo = m : hi = m; }
      let e = lo; if (e < atoms.length) { while (e > s + 1 && HEAD.test(atoms[e - 1].e.tagName)) e--; if (e > s + 2 && !/^(P|H\d)$/.test(atoms[e].e.tagName) && atoms[e - 1].e.tagName === 'P' && HEAD.test(atoms[e - 2].e.tagName)) e -= 2; }      // başlık sayfa sonunda yalnız kalmaz
      P.push([s, e]); s = e;
    }
    M.pages = P.map(([a, b]) => atoms.slice(a, b)); M.show = show; M.cut = P;
    // Aynı yerde kal: önce eski sayfanın ilk parçası, o yoksa aynı kutunun ilk parçası
    const find = f => M.pages.findIndex(p => p.some(f)); let at = anchor ? find(x => x.e === anchor || x.up.includes(anchor)) : -1; if (at < 0 && home?.isConnected && M.at) at = find(x => x.up.includes(home)); M.at = at < 0 ? Math.min(M.at, P.length - 1) : at; if (last && Date.now() - last.t < 700 && root.contains(last.e)) { const i = find(x => x.e.contains(last.e) || last.e.contains(x.e)); if (i >= 0) M.at = i; }      // az önce dokunulan (örneğin açılan metin) gözden kaybolmaz
    if (P.length === 1) bar.remove();
    paintPage(root, M);
  }
  const paintPage = (root, M) => { M.show(...M.cut[M.at]); const { bar } = M; bar.children[1].textContent = `${M.at + 1}/${M.cut.length}`; bar.firstChild.disabled = !M.at; bar.lastChild.disabled = M.at === M.cut.length - 1; root.scrollTop = 0; };
  function turn(root, d) {
    const M = mem.get(root); if (!M?.cut || !root.hasAttribute('data-pg')) return; const to = Math.max(0, Math.min(M.cut.length - 1, M.at + d)); if (to === M.at) return; last = null; M.at = to; paintPage(root, M); Sound.play('tap');
    if (store.S.set.anim && !matchMedia('(prefers-reduced-motion:reduce)').matches) [...root.children].forEach(e => !e.matches(PIN) && !e.hasAttribute('data-off') && e.animate?.([{ transform: `translateX(${d * 28}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'ease-out' }));
  }
  // Öğe başka bir sayfadaysa o sayfayı açar
  const show = el => { const root = el?.closest?.(ROOT), M = root && mem.get(root); if (!M?.cut || !root.hasAttribute('data-pg')) return; const i = M.pages.findIndex(p => p.some(x => x.e === el || x.e.contains(el) || el.contains(x.e))); if (i >= 0 && i !== M.at) { last = null; M.at = i; paintPage(root, M); } };
  // Sekme değişince yeni içerik ilk sayfasından başlar
  const home = () => { last = null; document.querySelectorAll('.page').forEach(r => { const M = mem.get(r); if (M) { M.at = 0; M.pages = M.cut = null; } }); };
  const all = () => document.querySelectorAll(ROOT).forEach(layout);
  function watch() {
    const box = document.getElementById('root') || document.body, opt = { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'open'] };
    const mo = new MutationObserver(L => { const R = new Set(); for (const m of L) { if (m.target.closest?.('.pgb,.toast,.board')) continue; const r = m.target.closest?.(ROOT); if (r) R.add(r); for (const n of m.addedNodes) if (n.nodeType === 1 && !n.matches('.pgb')) { if (n.matches(ROOT)) R.add(n); n.querySelectorAll(ROOT).forEach(x => R.add(x)); } } if (!R.size) return; R.forEach(x => { if (!x.isConnected) return; layout(x); if (!mem.get(x).late) { mem.get(x).late = 1; setTimeout(() => x.isConnected && layout(x), 480); } }); mo.takeRecords(); });
    mo.observe(box, opt); all(); document.fonts?.ready.then(all);
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.activeElement.type === 'range') all(); }, 60); }); addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) all(); }, 250));
    let q = null; addEventListener('touchstart', e => { const f = e.touches[0]; q = e.touches.length > 1 || e.target.closest('.chips,input,textarea,.board') ? null : [f.clientX, f.clientY, e.target.closest(ROOT)]; }, { passive: true });
    addEventListener('touchend', e => { if (!q?.[2]) return; const f = e.changedTouches[0], x = f.clientX - q[0], y = f.clientY - q[1]; if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.6) turn(q[2], x < 0 ? 1 : -1); q = null; }, { passive: true });
    addEventListener('pointerdown', e => { last = { e: e.target, t: Date.now() }; }, { passive: true, capture: true });
    let w = 0; addEventListener('wheel', e => { const r = e.target.closest?.(ROOT); if (!r || Math.abs(e.deltaY) < 8 || Date.now() - w < 320) return; w = Date.now(); turn(r, Math.sign(e.deltaY)); }, { passive: true });
    addEventListener('keydown', e => { if (e.key !== 'PageDown' && e.key !== 'PageUp') return; const r = [...document.querySelectorAll(ROOT)].at(-1); if (r) turn(r, e.key === 'PageDown' ? 1 : -1); });
    addEventListener('focusin', e => show(e.target));
  }
  return { watch, show, turn, home };
})();
