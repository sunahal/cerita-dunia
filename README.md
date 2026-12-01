# Cerita Dunia: Krakatau 1883

Short vertikal 9:16 (~70 detik), gaya paper cut-out, narasi Indonesia (suara ElevenLabs).
Seluruh gambar dibuat dengan kode, jadi tidak ada gambar stok atau lisensi yang perlu diurus.

## Cara render (GitHub Actions)

1. Buat repo baru di GitHub, lalu push seluruh isi folder ini (termasuk `episodes/krakatau-1883/rec/*.wav`).
2. Buka tab **Actions** > **Render short** > **Run workflow**.
3. Pertama pilih `sheet` untuk melihat lembar kontak seluruh video. Kalau ada yang perlu diubah, edit `episodes/krakatau-1883/scenes.js`, lalu jalankan lagi.
4. Kalau sudah puas, jalankan dengan `full`. Unduh artifact **krakatau-1883-full**: berisi `out/krakatau-1883.mp4` dan folder `post/` (judul, deskripsi, subtitle .srt, thumbnail, checklist).

Tidak ada secret yang dibutuhkan, karena suara sudah direkam dan disimpan di `rec/`.

## Mengganti suara satu baris

Ganti file `rec/line_XX.wav` (XX = nomor baris mulai dari 00, urutan sama dengan `lines` di `short.json`). Format .wav/.mp3/.m4a/.flac boleh. Hanya baris itu yang diproses ulang; animasi mengikuti durasinya otomatis.

## Label konten AI

Narasi memakai suara AI (ElevenLabs). Aktifkan label "konten AI / altered" saat mengunggah, dan biarkan baris keterangan di deskripsi (`post.json`).
