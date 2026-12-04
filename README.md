# Stickman Hybrid Cinematic Engine

Naskah + voice-over → animasi stickman 2D di atas lingkungan 3D prosedural (Three.js) → rekaman WebM → MP4 lewat Termux. Semua gratis, tanpa API, tanpa server.

## Menjalankan di Android
Cara 1 (disarankan, Termux):
```
pkg update && pkg install python ffmpeg git
termux-setup-storage
cd stickman-engine && python -m http.server 8080
```
Buka `http://localhost:8080` di Chrome Android.

Cara 2: unggah folder ini ke GitHub, aktifkan GitHub Pages, lalu buka URL-nya di Chrome.
(Membuka `index.html` langsung dari file juga bisa, tetapi `character-bible.json` tidak terbaca dan dipakai nilai bawaan.)

Three.js dimuat dari cdnjs, jadi butuh internet saat pertama membuka. Untuk offline, simpan `three.min.js` r128 ke folder ini dan ubah tag script di `index.html`.

## Alur
1. Tempel atau unggah naskah `.txt` (ini juga menjadi transkrip manual, tanpa API).
2. Unggah voice-over MP3/WAV. Durasi adegan dibagi sesuai jumlah kata terhadap durasi audio.
3. Generate Animation → Preview → Render Video → Download WebM.

## Konversi ke MP4 (Termux)
```
ffmpeg -i ~/storage/downloads/stickman.webm \
 -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" \
 -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p \
 -c:a aac -b:a 128k -ar 44100 -movflags +faststart ~/storage/downloads/stickman.mp4
```
Jika video 720p, perintah di atas otomatis menaikkan ke 1080×1920 dengan bingkai.

## Keterbatasan
- Perekaman berjalan real-time: layar harus menyala dan tab tetap terbuka. Android menghentikan animasi di tab latar.
- MediaRecorder hanya menghasilkan WebM; MP4 dibuat lewat FFmpeg.
- 1080p di HP lawas bisa patah-patah. Pakai 720p (lingkungan otomatis dibuat lebih ringan). Jika gagal, aplikasi menurunkan kualitas sendiri.
- Sinkronisasi adegan memakai proporsi jumlah kata, bukan pengenalan suara. Jika adegan terasa meleset, pecah naskah dengan baris baru.
- Satu stickman per video. Nama tokoh lain dikenali tetapi belum digambar.
- Hujan dan bintang belum berupa partikel; suasana dibuat lewat warna langit dan cahaya.
- Karakter disimpan di `character-bible.json` (bawaan) dan localStorage (hasil Simpan karakter).
