// Fotoğraf küresi: ana menünün imzası. Tek tuvale WebGL ile çizilir; WebGL yoksa hazır resme (img/ui/kure-sabit.webp) döner.
// Dünya haritasının yerine geçmez: dokununca harita açılır.
const KURE = {
  // Ön yüzdeki 5 sıra × 5 sütun (karo 36°, ortada 3×3 büyük fotoğraf): img/ui/kure.webp içindeki karo numaraları (6×6). Arka yüz aynı karoları karışık kullanır.
  tiles: [[0, 6, 1, 35, 16], [7, 2, 9, 4, 12], [13, 11, 10, 17, 15], [30, 18, 27, 8, 24], [23, 21, 22, 26, 31]],
  slots: [{ r: 3, c: 3, t: 8, x: .885, y: .845, a: 9, q: [.93, .68] }, { r: 1, c: 1, t: 2, x: .115, y: .175, a: -9, q: [.1, .36] }],   // boş yuva: sıra, sütun, karo; x, y: parçanın küre dışında durduğu yer
  VS: 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}',
  FS: `precision highp float;varying vec2 v;uniform sampler2D tx,mp;uniform float rot,px,fl,fa,fb;uniform vec2 sa,sb;const float PI=3.14159265;
  vec3 pic(float id,vec2 q){q=clamp(q,.006,.994);return texture2D(tx,vec2((mod(id,6.)+q.x)/6.,(floor(id/6.)+q.y)/6.)).rgb;}
  void main(){vec2 s=v*1.12;float r2=dot(s,s),r=sqrt(r2);
    float halo=smoothstep(1.12,.985,r)*step(1.,r);vec3 hc=mix(vec3(.45,.93,1.),vec3(1.),smoothstep(-.4,1.2,s.x*.6+s.y));
    if(r>1.004){gl_FragColor=vec4(hc*halo*halo*.75,halo*halo*.75);return;}
    float z=sqrt(max(0.,1.-r2));vec3 n=vec3(s.x,s.y,z);float ct=.9976,st=.0698;vec3 m=vec3(n.x,n.y*ct+n.z*st,n.z*ct-n.y*st);
    float la=asin(clamp(m.y,-1.,1.)),lo=atan(m.x,m.z)+rot;float R=la/PI*5.+2.5,row=clamp(floor(5.-R),0.,4.),L=lo/PI*5.+2.5;float col=floor(L);
    float cl=(2.-row)*PI/5.;vec2 q=vec2(L-col,.5-(la-cl)*5./PI);float c0=mod(col,10.);
    float w=max(.45,cos(cl)),edge=min(min(q.x,1.-q.x)*w,min(q.y,1.-q.y));
    float id=floor(texture2D(mp,vec2((c0+.5)/16.,(row+.5)/8.)).r*255.+.5);
    vec3 c=pic(id,vec2(.5+(q.x-.5)*w,q.y));
    float A=step(abs(c0-sa.x)+abs(row-sa.y),.1),B=step(abs(c0-sb.x)+abs(row-sb.y),.1),g=max(A*(1.-fa),B*(1.-fb));
    vec3 hole=mix(vec3(.02,.20,.30),vec3(.05,.48,.56),q.y)+vec3(.1,.95,.9)*(smoothstep(.17,.0,edge)*.75);c=mix(c,hole,g);
    float aa=px*1.2/max(.25,z);float ln=smoothstep(.009+aa,.009,edge);c*=1.+.16*smoothstep(.05,.012,min(q.x*w,q.y))*(1.-g)-.10*smoothstep(.05,.012,min((1.-q.x)*w,1.-q.y))*(1.-g);float gw=smoothstep(.042,.0,edge);c=mix(c,vec3(.10,.62,1.),gw*.42);c=mix(c,vec3(.62,1.,1.),ln*.95);
    c+=(A*fl*step(.5,fa)+B*-min(0.,fl)*step(.5,fb))*vec3(.45,.8,.8);
    float d=max(0.,dot(n,normalize(vec3(.42,.62,.66))));c*=.80+.34*d;c+=vec3(1.,.96,.85)*pow(max(0.,dot(reflect(vec3(0.,0.,-1.),n),normalize(vec3(.42,.62,.66)))),26.)*.30;
    float rim=pow(1.-z,2.6);c=mix(c,vec3(.36,.85,1.),rim*.62);c+=vec3(.9,1.,1.)*pow(1.-z,7.)*.35*smoothstep(-.5,.9,n.y+n.x*.5);
    float al=smoothstep(1.004,1.004-px*2.5,r);gl_FragColor=vec4(c*al,al);}`,
  // Karonun ekrandaki yeri (0–1, sol üstten) — parçaların uçacağı nokta
  at(r, c, rot) { const la = (2 - r) * Math.PI / 5, lo = (c - 2) * Math.PI / 5 - rot, x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo), Y = y * .9976 - z * .0698; return [.5 + x / 2.24, .5 - Y / 2.24]; },
};
class GlobeView {
  constructor(cv, box, parts, arcs, still) {
    Object.assign(this, { cv, box, parts, arcs, still, on: true, t0: performance.now(), last: 0, slow: 0, st: KURE.slots.map((_, i) => ({ k: 'float', at: performance.now() + (i ? 3200 : 0), f: 0 })) });
    const gl = this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) throw Error('webgl yok');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, P = this.P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, KURE.VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, KURE.FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error('küre'); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const k of ['tx', 'mp', 'rot', 'px', 'fl', 'fa', 'fb', 'sa', 'sb']) this.u[k] = gl.getUniformLocation(P, k);
    const M = new Uint8Array(16 * 8 * 4), r = Engine.rng(11); for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) M[(y * 16 + x) * 4] = x < 5 ? KURE.tiles[y][x] : r() * 36 | 0;
    this.tex(1, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, M); gl.uniform1i(this.u.mp, 1); gl.uniform1i(this.u.tx, 0);
    KURE.slots.forEach((s, i) => gl.uniform2f(this.u[i ? 'sb' : 'sa'], s.c, s.r)); gl.clearColor(0, 0, 0, 0);
    this.vis = () => { cancelAnimationFrame(this.raf); if (this.on && !document.hidden) this.raf = requestAnimationFrame(t => this.frame(t)); };
    this.lost = e => { e.preventDefault(); this.fail?.(); }; cv.addEventListener('webglcontextlost', this.lost); document.addEventListener('visibilitychange', this.vis); this.ro = new ResizeObserver(() => { this.fit(); if (this.ready && this.still) this.draw(performance.now()); }); this.ro.observe(box);
  }
  tex(i, f) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  // mine: oyuncunun son bitirdiği görsel, ilk yuvanın karosunun yerine geçer
  async load(src, mine) {
    const get = async s => { const im = new Image(); im.src = s; await im.decode(); return im; }, a = await get(src), c = document.createElement('canvas'); c.width = c.height = a.naturalWidth; const x = c.getContext('2d'), S = c.width / 6; x.drawImage(a, 0, 0);
    if (mine) try { const m = await get(mine), k = KURE.slots[0].t; x.drawImage(m, k % 6 * S, (k / 6 | 0) * S, S, S); } catch {}
    if (!this.on) return; const gl = this.gl; this.tex(0, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); this.ready = true; this.fit(); this.draw(performance.now()); this.box.classList.add('in'); if (!this.still) this.vis();
  }
  fit() { const w = this.cv.clientWidth, d = Math.min(this.low ? 1 : 2, devicePixelRatio || 1), k = Math.round(w * d); if (k && k !== this.cv.width) { this.cv.width = this.cv.height = k; this.gl.viewport(0, 0, k, k); } }
  frame(t) {
    if (!this.on || document.hidden) return; this.raf = requestAnimationFrame(x => this.frame(x)); if (App.paused || t - this.last < 30) return;
    const dt = t - this.last; this.last = t; if (dt > 70 && dt < 1000 && ++this.slow > 25) { this.slow = 0; if (!this.low) { this.low = true; this.fit(); } else { this.still = true; cancelAnimationFrame(this.raf); } }   // zayıf cihazda önce çözünürlük, sonra hareket düşer
    this.draw(t);
  }
  draw(t) {
    if (!this.ready) return; const gl = this.gl, U = this.u, rot = this.still ? 0 : Math.sin((t - this.t0) / 9000) * .13, W = this.box.clientWidth, ez = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); let fl = 0;
    KURE.slots.forEach((s, i) => {
      const S = this.st[i], el = this.parts[i], arc = this.arcs[i], e = t - S.at, [gx, gy] = KURE.at(s.r, s.c, rot), bob = this.still ? 0 : Math.sin(t / 1100 + i * 2) * .008; let k = 0;     // k: 0 dışarıda, 1 yuvada
      if (!this.still && e > 0) { const go = S.k === 'float' && e > 5200 ? 'in' : S.k === 'in' && e > 1150 ? 'sit' : S.k === 'sit' && e > 5600 ? 'out' : S.k === 'out' && e > 1150 ? 'float' : ''; if (go) { S.k = go; S.at = t; if (go === 'sit') S.f = 1; if (go === 'out') S.f = 0; } }
      const q = Math.max(0, t - S.at); k = S.k === 'in' ? ez(q / 1100) : S.k === 'out' ? 1 - ez(q / 1100) : S.k === 'sit' ? 1 : 0; if (S.k === 'sit' && q < 600) fl = (1 - q / 600) * (i ? -1 : 1);
      const px = s.x + (gx - s.x) * k, py = s.y + bob * (1 - k) + (gy - s.y) * k, sc = 1 + (1.06 - 1) * k; el.style.transform = `translate(${(px * W).toFixed(1)}px,${(py * W).toFixed(1)}px) translate(-50%,-50%) rotate(${(s.a * (1 - k)).toFixed(2)}deg) scale(${sc.toFixed(3)})`; el.style.opacity = S.k === 'sit' ? 0 : 1;
      const o = S.k === 'float' ? e < 0 ? 1 : Math.min(1, q / 500) : 0; arc.setAttribute('d', `M${s.x * 100} ${s.y * 100}Q${s.q[0] * 100} ${s.q[1] * 100} ${(gx * 100).toFixed(2)} ${(gy * 100).toFixed(2)}`); arc.style.opacity = o;
      gl.uniform1f(i ? U.fb : U.fa, S.f);
    });
    gl.uniform1f(U.rot, rot); gl.uniform1f(U.px, 2.24 / this.cv.width); gl.uniform1f(U.fl, fl); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); document.removeEventListener('visibilitychange', this.vis); this.cv.removeEventListener('webglcontextlost', this.lost); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
function Globe({ go }) {
  const cv = useRef(), box = useRef(), p = [useRef(), useRef()], a = [useRef(), useRef()], [bad, setBad] = useState(false), [hit, setHit] = useState(false);
  const mine = Object.entries(store.S.levels).filter(([k]) => PIC(k)).sort((x, y) => (y[1].at || 0) - (x[1].at || 0) || (y[1].date || '').localeCompare(x[1].date || '') || +y[0].split('-')[1] - +x[0].split('-')[1])[0]?.[0], my = mine && PIC(mine);
  useEffect(() => {
    let v; const still = !store.S.set.anim || matchMedia('(prefers-reduced-motion:reduce)').matches;
    try { v = new GlobeView(cv.current, box.current, p.map(r => r.current), a.map(r => r.current), still); v.fail = () => setBad(true); v.load('img/ui/kure.webp', my?.img).catch(() => setBad(true)); window.PA_GLOBE = v; } catch { setBad(true); }
    return () => v?.destroy();
  }, []);
  const tile = k => ({ backgroundImage: 'url(img/ui/kure.webp)', backgroundSize: '600% 600%', backgroundPosition: `${k % 6 * 20}% ${(k / 6 | 0) * 20}%` });
  return html`<button class=${'globe' + (hit ? ' hit' : '') + (bad ? ' bad' : '')} id="globe" ref=${box} aria-label="Dünya haritasını aç" onClick=${() => { if (hit) return; setHit(true); Sound.play('pick'); setTimeout(() => go('world'), store.S.set.anim ? 260 : 0); }}>
    ${bad ? html`<img class="gfix" src="img/ui/kure-sabit.webp" alt=""/>` : html`<canvas ref=${cv} aria-hidden="true"/>`}
    <svg class="garc" viewBox="0 0 100 100" aria-hidden="true"><marker id="gtip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M1.2 1 7 4 1.2 7 2.6 4Z" fill="#fff"/></marker><path class="arc" marker-end="url(#gtip)" ref=${a[0]}/><path class="arc" marker-end="url(#gtip)" ref=${a[1]}/></svg>
    ${KURE.slots.map((s, i) => html`<i key=${i} class=${'gpart g' + i} ref=${p[i]} style=${i || !my ? tile(s.t) : { backgroundImage: `url("${my.img}")` }}/>`)}</button>`;
}
// Bölüm sonunda 3 boyutlu fotoğraf. img/d/ içindeki derinlik haritasıyla (tools/derinlik.py) her piksel bakış yönünde kaydırılır, öndekiler arkadakileri kapatır.
// Kurulamazsa ya da harita gelmezse alttaki düz fotoğraf görünmeye devam eder.
const Derin = {
  DUZ: ['tr-5', 'tr-18'],                        // derinliği olmayan düz desenler
  kart: () => store.S.set.anim && !matchMedia('(prefers-reduced-motion:reduce)').matches,      // eğilen kart: bütün görsellerde
  ad: l => /img\/(tr-\d+)\.jpg/.exec(l?.img || '')?.[1],                                       // bölüm sırası değişti: numara değil, fotoğrafın adı esas
  has: l => !!Derin.ad(l) && !Derin.DUZ.includes(Derin.ad(l)) && Derin.kart(),        // fotoğrafın içi de derin
  src: l => 'img/d/' + Derin.ad(l) + '.jpg', cache: {},
  load: s => Derin.cache[s] ||= new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { delete Derin.cache[s]; rej(Error(s)); }; i.src = s; }),
  VS: 'attribute vec2 v;varying vec2 p;void main(){p=vec2(v.x*.5+.5,.5-v.y*.5);gl_Position=vec4(v,0.,1.);}',
  // o: yana kayma, s: öne çıkma (öndekiler merkezden dışa büyür)
  FS: `precision highp float;varying vec2 p;uniform sampler2D f,d;uniform vec2 o;uniform float a,s;
void main(){vec2 u=.5+(p-.5)*(1.-1.2*a),y=o+(u-.5)*s;float z=1.,us=1.;
for(int i=0;i<27;i++){if(texture2D(d,u-y*(z-.35)).r>=z)break;us=z;z-=1./26.;}
float al=z;for(int i=0;i<5;i++){float m=(al+us)*.5;if(texture2D(d,u-y*(m-.35)).r>=m)al=m;else us=m;}
gl_FragColor=vec4(texture2D(f,u-y*(al-.35)).rgb,1.);}`,
};
// Kart her cihazda eğilir. Ekran kartı yetişiyorsa fotoğrafın içi de derinleşir; yetişmiyorsa bulanıklaştırmak yerine net düz fotoğrafa döner.
class DerinView {
  constructor(box, card, cv) { this.box = box; this.card = card; this.cv = cv; this.aim = [0, 0]; this.at = [0, 0]; this.k = 0; this.touch = -1e9; this.q = 1; this.slow = 0; this.n = 0; this.U = {}; this.on = true; this.t0 = this.last = performance.now(); this.frame(this.t0); }
  gpu(foto, harita) {
    const cv = this.cv, gl = cv.getContext('webgl', { alpha: false, antialias: false }); if (!gl) throw Error('webgl yok');
    const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, Derin.VS], [gl.FRAGMENT_SHADER, Derin.FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(P, h); }
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error('derinlik gölgelendiricisi'); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const v = gl.getAttribLocation(P, 'v'); gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    for (const n of 'fdoas') this.U[n] = gl.getUniformLocation(P, n); gl.uniform1i(this.U.f, 0); gl.uniform1i(this.U.d, 1);
    [foto, harita].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); });
    this.gl = gl; this.g0 = performance.now(); cv.classList.add('on');
  }
  look(x, y) { this.aim = [x, y].map(n => Math.max(-1, Math.min(1, n))); this.touch = performance.now(); }
  frame = t => {
    if (!this.on) return; this.raf = requestAnimationFrame(this.frame); const dt = Math.min(100, Math.max(0, t - this.last)), e = 1 - Math.exp(-dt / 190), a = t - this.t0; this.last = t;
    if (t - this.touch > 1500) this.aim = [Math.sin(a / 620), Math.sin(a / 930 + .6) * .7];
    this.at = this.at.map((v, i) => v + (this.aim[i] - v) * e); const [x, y] = this.at, st = this.card.style;
    st.transform = `rotateY(${(x * 15).toFixed(2)}deg) rotateX(${(-y * 11).toFixed(2)}deg)`; st.boxShadow = `${(-x * 26).toFixed(1)}px ${(24 - y * 16).toFixed(1)}px 46px #0a124099`; st.setProperty('--px', `${(50 + x * 42).toFixed(1)}%`); st.setProperty('--py', `${(50 + y * 42).toFixed(1)}%`);
    if (this.gl && !this.flat) this.draw(t, dt, e);
  };
  draw(t, dt, e) {
    const gl = this.gl; this.n++;
    if (this.n > 5 && !Derin.sabit) { this.slow = Math.max(0, this.slow + (dt > 40 ? 1 : -.5)); if (this.slow > 5) { this.slow = 0; if (this.q > .72) this.q = .7; else { this.flat = true; this.cv.classList.remove('on'); return; } } }
    this.k += (1 - this.k) * e; const w = this.cv.clientWidth * Math.min(devicePixelRatio || 1, 2), b = Math.round(Math.min(1440, w) * this.q); if (this.cv.width !== b) { this.cv.width = this.cv.height = b; gl.viewport(0, 0, b, b); }
    const A = .058 * this.k, one = .08 * this.k * (.55 + .45 * Math.sin((t - this.g0) / 1000)); gl.uniform2f(this.U.o, this.at[0] * A, this.at[1] * A * .8); gl.uniform1f(this.U.a, A); gl.uniform1f(this.U.s, one); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
function DerinFoto({ l, url, touch }) {
  const box = useRef(), card = useRef(), cv = useRef(), [ok, setOk] = useState(true);
  useEffect(() => {
    let off = false; const c = cv.current, v = window.PA_DERIN = new DerinView(box.current, card.current, c), lost = () => { if (!off) { v.flat = true; setOk(false); } };
    const move = e => { const r = box.current?.getBoundingClientRect(); if (!r) return; v.look((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); touch(); };
    c.addEventListener('webglcontextlost', lost); window.addEventListener('pointermove', move);
    if (!Derin.has(l)) lost(); else Promise.all([Derin.load(url), Derin.load(Derin.src(l))]).then(([f, d]) => { if (!off) v.gpu(f, d); }).catch(lost);
    return () => { off = true; window.removeEventListener('pointermove', move); v.destroy(); window.PA_DERIN = null; delete Derin.cache[url]; };
  }, []);
  return html`<div class="d3" ref=${box}><div class="dk" ref=${card}><img src=${url} alt=${l.title}/>${ok && html`<canvas ref=${cv} aria-hidden="true"/>`}<u/><s/></div>${[...Array(12)].map((_, i) => html`<em key=${i} style=${{ '--a': i * 30 + 'deg', '--c': ['#ffd325', '#00e5f5', '#ff477e', '#f3faff'][i % 4], '--g': (i % 3) * 70 + 'ms' }}/>`)}</div>`;
}
