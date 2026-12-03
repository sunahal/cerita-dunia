# Cerita Dunia

Short vertikal 9:16, gaya paper cut-out, narasi Indonesia (suara ElevenLabs).
Seluruh gambar dibuat dengan kode, jadi tidak ada gambar stok atau lisensi yang perlu diurus.

## Episode

| Folder | Topik | Durasi |
|---|---|---|
| `episodes/krakatau-1883` | Letusan Krakatau, suara terkeras dalam sejarah tercatat | ~71 detik |
| `episodes/mary-celeste` | Mary Celeste: mitos sarapan hangat vs fakta kapal hantu | ~64 detik |
| `episodes/segitiga-bermuda` | Segitiga Bermuda: misteri atau mitos? Kata datanya | ~63 detik |

## Cara render (GitHub Actions)

1. Push seluruh isi folder ini ke repo GitHub (termasuk `episodes/*/rec/*.wav`).
2. Tab **Actions** > **Render short** > **Run workflow**. Isi `episode` (nama folder di atas) dan pilih mode.
3. Mulai dari `sheet` (lembar kontak seluruh video, cek tampilan cepat). Edit `episodes/<nama>/scenes.js` kalau perlu, lalu jalankan lagi.
4. Kalau sudah puas, jalankan `full`. Unduh artifact: MP4 akhir di `out/`, paket unggah di `post/` (judul, deskripsi, subtitle .srt, thumbnail, checklist).

Tidak ada secret yang dibutuhkan, karena suara sudah direkam dan disimpan di `rec/`.

## Mengganti suara satu baris

Ganti `rec/line_XX.wav` (XX = nomor baris mulai dari 00, urutan sama dengan `lines` di `short.json`). Format .wav/.mp3/.m4a/.flac boleh.

## Label konten AI

Narasi memakai suara AI (ElevenLabs). Aktifkan label "konten AI / altered" saat mengunggah, dan biarkan baris keterangan di deskripsi (`post.json`).
