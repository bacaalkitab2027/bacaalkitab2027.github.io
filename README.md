# Baca Alkitab 2027

Jadwal baca Alkitab 2027 dengan checklist harian (Perjanjian Baru, Perjanjian Lama, Mazmur, Amsal) dan berkat bersama.
Login dengan Google lewat Firebase. Aturan database ada di `firestore.rules`.

Alamat app: https://bacaalkitab2027.github.io/

Pengingat harian dikirim oleh GitHub Actions di repositori lama (secret Firebase tersimpan di sana). Workflow itu mengambil kode terbaru dari repositori ini.

## Teks ayat dan izin

- Mode Indonesia: TB (© LAI). Mode English: NIV jika ada, selain itu BSB (Berean Standard Bible, domain publik), selain itu rujukannya saja. Teks TB tidak pernah tampil di mode English.
- NIV (© Biblica) hanya boleh dikutip sampai 500 ayat tanpa izin tertulis. Di seluruh app sekarang ada paling banyak **452 ayat NIV unik** (dihitung `node scripts/hitung-niv.mjs`, 2 Januari 2027). Jangan menambah ayat NIV; ayat baru memakai BSB.
- Teks BSB ada di `e` dalam `kartu-2027.json` (566 ayat), diambil dari https://bereanbible.com/bsb.txt dengan `node scripts/build-bsb.mjs bsb.txt`. Nomor ayat TB diubah ke nomor Inggris dengan `data/ayat-nomor.json`.
