# Benteng Awan: Barisan Lentera

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kikaymalla93-bot/benteng-awan-lentera/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kikaymalla93-bot/benteng-awan-lentera/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

Game taktik turn-based orisinal di benteng pulau awan saat senja. Pimpin
lima pahlawan penjaga lentera melawan tiga gelombang gerombolan bayangan
yang datang dari portal timur di papan isometrik 10x8. Atur posisi di hutan
awan dan bukit kristal, lindungi Penyembuh Embun, hadang Raksasa Gerhana
yang memburu benteng, dan kalahkan Raja Gerhana di gelombang terakhir.

An original turn-based tactics game on a sunset cloud-island fortress.
Lead five lantern-guardian heroes against three waves of shadow creatures
pouring from eastern portals on a 10x8 isometric grid. Use cloud forests
and crystal hills, protect your healer, block the Eclipse Giant hunting
your fortress, and defeat the Eclipse King in the final wave.

## Fitur / Features

- Papan isometrik pulau awan melayang: gradien langit senja, awan, bulan
  sabit, pulau jauh, lentera gantung bercahaya, kristal di perut pulau.
- 5 pahlawan berbeda peran: Ksatria Awan (tank + perisai), Penjaga Lentera
  (api lentera), Pemanah Bara (jarak 2-3), Penyihir Bintang (ledakan area
  Nova), Penyembuh Embun (pulihkan 14 HP).
- 5 jenis musuh AI: Bayangan Kecil, Serigala Kabut, Pemanah Gelap,
  Raksasa Gerhana (memburu benteng), dan bos Raja Gerhana. AI memilih
  target (mengincar penyembuh/pemanah), berjalan mendekat, dan menyerang.
- Highlight jelas: petak BIRU jangkauan gerak (BFS dengan biaya medan),
  petak MERAH jangkauan serangan, bidikan musuh dengan perkiraan luka,
  jalur pratinjau, cincin penyembuhan.
- Medan berpengaruh: Hutan Awan DEF +2 biaya gerak 2, Bukit Kristal
  ATK +2, Kolam Langit tidak bisa dilewati, Jalan Batu dan Portal Bayangan.
- Serangan balik, kritikal 12%, angka luka melayang, proyektil panah/api/
  nova/sembuh, percikan partikel, guncangan layar saat benteng dihantam.
- Panel urutan giliran (kecepatan), kartu unit lengkap (potret, HP,
  ATK/DEF/GERAK/JARAK/SPD, kemampuan, medan), HUD gelombang/ronde/musuh/
  pahlawan/skor/HP benteng, catatan pertempuran, tutorial di layar.
- 3 gelombang yang berakhir: menang dengan bintang 1-3 dan skor akhir,
  kalah bila HP benteng habis atau semua pahlawan tumbang.
- Suara WebAudio orisinal yang disintesis (klik, langkah, tebasan, panah,
  api lentera, nova, sembuh, menang/kalah), tanpa file audio.

## Cara main / How to play

1. Klik pahlawan bertanda panah kuning untuk memilihnya.
2. Klik petak biru untuk bergerak (sekali per ronde).
3. Klik musuh dalam bidikan merah untuk menyerang, atau klik kawan
   dengan Penyembuh Embun untuk menyembuhkan.
4. Bila semua pahlawan selesai, tekan AKHIRI GILIRAN dan saksikan
   bayangan bergerak. Bertahanlah 3 gelombang!

## Kontrol / Controls

| Tombol | Fungsi |
| --- | --- |
| Klik mouse | pilih unit, bergerak, menyerang, menyembuhkan |
| TAB | ganti pahlawan berikutnya |
| Panah / WASD + ENTER | gerakkan kursor dan konfirmasi |
| E | akhiri giliran |
| Spasi | tunggu (unit siaga) |
| ESC | batalkan pilihan |
| H | bantuan |
| M | suara hidup/mati |
| R | ulang permainan |

## Menjalankan / Run it

Game adalah file statis murni tanpa build step dan tanpa permintaan jaringan.

```sh
node serve.ts
# buka http://localhost:8080
```

Menyerahkan entri (menyalin game/ + screenshots/ dan menulis dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot diambil dari render asli game dengan staging deterministik
`?shot=judul|tengah|serang|menang&seed=1` (lihat shots.json).

## Struktur file / File layout

- `main.ts` - program penyerahan entri (Node 22, standard library saja)
- `serve.ts` - server statis lokal untuk memainkan game
- `vendor/makefun-game.ts` - library make.fun dari kit, tanpa diubah
- `game/index.html` - halaman game
- `game/src/config.js` - papan, medan, unit, gelombang
- `game/src/world.js` - keadaan dan aturan (gerak BFS, combat, AI musuh)
- `game/src/render.js` - semua gambar canvas (pulau awan, unit, HUD, panel)
- `game/src/audio.js` - suara WebAudio yang disintesis
- `game/src/shots.js` - adegan staging screenshot deterministik
- `game/src/main.js` - masukan keyboard/mouse dan loop permainan
- `game/src/random.js` - generator acak ber-seed
- `screenshots/` - 4 screenshot render asli game (1280x800)
- `shots.json` - daftar adegan screenshot

Lisensi: MIT (lihat LICENSE).
