#!/bin/bash
# Bütün testler, 38 grupta (sunucu: python3 -m http.server 8123). run-all.sh <kayıt klasörü> <1-38>
cd "$(dirname "$0")/.."; L=${1:-/tmp/pa-log}/$2; mkdir -p "$L"
r(){ n=$1; shift; (timeout 170 "$@" > "$L/$n" 2>&1; echo "çıkış $?" >> "$L/$n") & }
ui(){ n=$1; shift; r $n node tools/test-ui.js "$@"; }
# Bu gruplar gizli modları da sınar (tools/orta.js, ACIK). Ötekiler oyunu oyuncunun gördüğü haliyle açar.
case "$2" in 1|2|3|4|5|6|7|8|9|10|11|12|13|15|16|17) export ACIK=1;; esac
case "$2" in
1) r engine node tools/test-engine.js; r hints node tools/test-hints.js; ui time time; ui world world; ui rules rules;;
2) ui modes modes; ui l1 levels 1 17; ui l2 levels 18 31; ui l3 levels 32 41; ui l4 levels 42 50;;
3) ui touch touch; ui extras extras; ui b1 buttons menu daily settings gift gold photo credits;;
5) ui b2 buttons world album; ui b3 buttons passport country; ui b11 buttons dunya ranks; ui b4 buttons game lost endless; ui b5 buttons win share stage;;
4) for k in 0 1 2 3 4; do ui cut$k cut "$L" $k 5; done; wait; python3 tools/check-cut.py "$L" > "$L/kesim";;
6) for k in 0 1 2 3 karma mantik; do r mod$k node tools/test-modes.js $k; done;;
7) for k in mekanik zen gunluk duello; do r y-$k node tools/test-new.js $k; done;;
8) for k in maraton1 maraton2 maraton3 turnuva; do r y-$k node tools/test-new.js $k; done;;
10) for k in maraton4 maraton5 maraton6 maraton7; do r y-$k node tools/test-new.js $k; done;;
9) for k in ulke lig dokun boyut; do r y-$k node tools/test-new.js $k; done;;
16) ui b6 buttons lig gorev; ui b9 buttons profil; ui b7 buttons maraton; ui b10 buttons etap zen; ui b8 buttons turnuva etkinlik duello;;
12) for k in yuzey tut mek kombo; do r tas-$k node tools/test-tas.js $k; done; wait; r birles node tools/test-birles.js; r tema node tools/test-tema.js; r ses node tools/test-audio.js; r tahta node tools/test-tahta.js;;
13) for k in puan saat foto ulke duello hiz; do r q-$k node tools/test-kalite.js $k; done;;
14) for k in cozum1 cozum2 cozum3 cozum4; do r q-$k node tools/test-kalite.js $k; done;;
15) for k in yol en1 en2 sigma; do r q-$k node tools/test-kalite.js $k; done;;
17) for k in ad menu kombo sure odul; do r g-$k node tools/test-globix.js $k; done;;
18) for k in a b c; do r h-$k node tools/test-harita.js $k; done;;
11) for k in sekme kayit pano liste mod; do r k-$k node tools/test-kararli.js $k; done;;
19) r sim node tools/sim-zorluk.js; r destek node tools/test-zorluk.js;;
20) r ipucu node tools/test-ipucu.js; r dokunus node tools/test-dokunus.js;;
21) for k in 0 1 2 3; do r oz$k node tools/test-ozel.js $k; done; wait; for k in oyna kural ekran; do r u-$k node tools/test-ozelui.js $k; done;;
22) for k in kural akis ekran resim; do r s-$k node tools/test-sehir.js $k; done;;
23) for k in kural akis ekran; do r m-$k node tools/test-meydan.js $k; done;;
24) for k in kural akis zor ekran; do r o-$k node tools/test-oda.js $k; done;;
25) for k in kural mac kayip serbest ekran; do r b-$k node tools/test-bot.js $k; done;;
26) r boy node tools/test-boy.js; r basla node tools/test-basla.js;;
27) for k in kural ilk ekran\ en ekran\ de; do r d-${k/ /} node tools/test-dil.js $k; done; wait; for k in ekran\ es ekran\ fr oyun\ en\ 320 oyun\ de\ 320; do r "d-${k// /}" node tools/test-dil.js $k; done; wait; for k in oyun\ es\ 320 oyun\ fr\ 320 oyun\ de oyun\ fr; do r "d-${k// /}" node tools/test-dil.js $k; done;;
28) for k in yeni gorev yirmi eski sigma; do r z-$k node tools/test-sade.js $k; done;;
29) for k in kayit pencere bak odul ekran; do r v-$k node tools/test-devam.js $k; done;;
30) for k in gun bag sehir ilk sayac; do r g-$k node tools/test-gun.js $k; done; wait; for k in tr en de; do r g-e-$k node tools/test-gun.js ekran $k; done; wait; for k in es fr; do r g-e-$k node tools/test-gun.js ekran $k; done;;
31) for k in ana yedek ekran; do r d3-$k node tools/test-derin.js $k; done;;
32) for k in kural akis ekran; do r rk-$k node tools/test-rekor.js $k; done; for k in kazan gecmis ekran yedek; do r gz-$k node tools/test-gizem.js $k; done;;
33) for k in icerik eski oyun ekran; do r yn-$k node tools/test-yunan.js $k; done;;
34) for k in icerik eski oyun ekran; do r it-$k node tools/test-italya.js $k; done;;
35) export ACIK=1; for s in 320\ 568\ de 360\ 640\ tr 375\ 667\ en 390\ 664\ tr 390\ 844\ fr 430\ 932\ es 768\ 1024\ tr 1024\ 768\ fr 844\ 390\ de 1440\ 900\ tr; do for k in a b c d; do r s-${s// /-}-$k node tools/test-sayfa.js $s $k; [ $k = b ] && wait; done; wait; done;;
36) for k in kural hiz renk adil efekt akis\ 0,2 akis\ 2,4 ekran\ tr ekran\ en ekran\ de ekran\ es ekran\ fr; do r "ko-${k// /-}" node tools/test-kombo.js $k; done;;
37) for k in avatar gorev takvim rekor duello gizem kilit; do r rv-$k node tools/test-revizyon.js $k; done; wait; for k in 320\ 568 390\ 664 844\ 390 1024\ 768; do r "rv-s-${k// /-}" node tools/test-revizyon.js sekme $k; done;;
38) for k in dunya baskent bolum kaydir menu; do r mz-$k node tools/test-manzara.js $k; done; wait; for s in 320\ 568 768\ 1024 844\ 390 1024\ 768 1440\ 900; do r "mz-s-${s// /-}" node tools/test-manzara.js dunya,baskent,bolum,kaydir,menu $s; done;;
esac
wait; grep -IE 'KALDI|HATA|ÇÖKTÜ|SORUN|çıkış' "$L"/*; echo "geçen: $(cat $(grep -Il '' "$L"/*) | grep -c GEÇTİ)"
