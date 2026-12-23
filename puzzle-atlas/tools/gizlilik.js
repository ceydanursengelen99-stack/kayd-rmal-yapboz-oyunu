// node tools/gizlilik.js -> gizlilik.html (mağazalara verilecek ayrı sayfa; betiksiz çalışır)
const fs = require('fs'), D = __dirname + '/../', G = new Function(fs.readFileSync(D + 'js/gizlilik.js', 'utf8') + ';return GIZLILIK')();
fs.writeFileSync(D + 'gizlilik.html', `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><title>Puzzle Atlas gizlilik metni</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#1a4134"><link rel="icon" href="simge.svg" type="image/svg+xml">
<style>@font-face{font-family:Marcellus;src:url(fonts/marcellus-latin-ext-400-normal.woff2);unicode-range:U+0100-02FF,U+1E00-1EFF,U+20A0-20CF}@font-face{font-family:Marcellus;src:url(fonts/marcellus-latin-400-normal.woff2);unicode-range:U+0000-00FF,U+0131,U+2000-206F}@font-face{font-family:Figtree;font-weight:300 900;src:url(fonts/figtree-latin-ext-wght-normal.woff2);unicode-range:U+0100-02FF,U+1E00-1EFF,U+20A0-20CF}@font-face{font-family:Figtree;font-weight:300 900;src:url(fonts/figtree-latin-wght-normal.woff2);unicode-range:U+0000-00FF,U+0131,U+2000-206F}
body{margin:0;background:#f5eedd;color:#17352b;font:17px/1.6 Figtree,sans-serif}main{max-width:38em;margin:0 auto;padding:40px 20px 64px}h1,h2{font-family:Marcellus,serif;font-weight:400;line-height:1.2;text-wrap:balance}h1{font-size:34px;margin:0 0 4px}h2{font-size:23px;margin:32px 0 6px}p{margin:0}.t{color:#4d6359;margin-bottom:22px}a{color:#1a4134}</style></head>
<body><main><h1>Gizlilik metni</h1><p class="t">Puzzle Atlas, son güncelleme ${G.tarih}</p><p>${G.ozet}</p>
${G.bolum.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('\n')}
<p style="margin-top:36px"><a href="./">Oyuna dön</a></p></main></body></html>
`);
