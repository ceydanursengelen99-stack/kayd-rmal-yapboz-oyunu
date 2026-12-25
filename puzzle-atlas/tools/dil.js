// js/i18n.js dosyasını tools/dil/ içindeki çevirilerden üretir: node tools/dil.js
// Satır: Türkçe|en|de|es|fr. $: değişen parça, <>: araya giren öğe, tekil~çoğul. foto-xx.txt: kimlik|başlık|bilgi
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), D = path.join(__dirname, 'dil'), rd = f => fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(Boolean).map(x => x.replaceAll('\\n', '\n'));
const L = ['en', 'de', 'es', 'fr'], OUT = {}, bad = [], add = (k, v, f) => { if (v.length !== 4 || v.some(x => !x)) return bad.push(`${f}: ${k}`); if (OUT[k] && OUT[k].join() !== v.join()) return OUT[k]; OUT[k] = v; };
const src = f => fs.readFileSync(path.join(R, 'js', f), 'utf8');
const G = new Function(src('config.js') + src('engine.js') + src('levels.js') + src('content.js') + ';return { LEVELS, DAILY, PICS, COUNTRIES };')();
for (const f of ['ui1.txt', 'ui2.txt', 'ui3.txt', 'yer.txt', 'ek.txt']) if (fs.existsSync(path.join(D, f))) for (const l of rd(f)) { const [k, ...v] = l.split('|'); add(k, v, f); }
// Ülke adları
const reg = Object.fromEntries(['tr', ...L].map(l => [l, new Intl.DisplayNames(l, { type: 'region' })])), code = (rd('ulke.txt')[0] || '').split(' ; ').map(x => x.split(':'));
for (const [n, c] of code) if (!OUT[n]) add(n, L.map(l => reg[l].of(c.toUpperCase())), 'ülke');
// Fotoğraflar
const F = L.map(l => Object.fromEntries(rd(`foto-${l}.txt`).map(x => { const [id, a, b] = x.split('|'); return [id, [a, b]]; }))), seen = new Set();
for (const p of [...G.LEVELS, ...G.DAILY, ...G.PICS]) { const id = String(p.pic || p.id).replace(/^daily-/, 'd-').replace(/^x-/, ''); seen.add(id); if (F.some(f => !f[id])) { bad.push('foto yok: ' + id); continue; } add(p.title, F.map(f => f[id][0]), id); add(p.fact, F.map(f => f[id][1]), id); }
if (bad.length) { console.error('SORUN\n' + bad.join('\n')); process.exit(1); }
const body = `const DIL = ${JSON.stringify(OUT).replace(/\],"/g, '],\n"')};\n`;
fs.writeFileSync(path.join(R, 'js/i18n.js'), fs.readFileSync(path.join(D, 'cekirdek.js'), 'utf8').replace(/\r/g, '') + body);
console.log(Object.keys(OUT).length + ' yazı, ' + (fs.statSync(path.join(R, 'js/i18n.js')).size / 1024 | 0) + ' KB');
