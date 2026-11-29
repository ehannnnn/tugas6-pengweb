# Daftar Tugas Kuliah

Aplikasi web sederhana untuk mengelola daftar tugas kuliah, dibuat dengan TypeScript dan Vite sebagai Tugas 6 mata kuliah Pengembangan Web.

## Fitur

- Menampilkan daftar tugas kuliah (diurutkan berdasarkan tenggat)
- Menambah tugas baru
- Mengedit dan menghapus tugas
- Status tugas: Belum Selesai / Selesai
- Filter berdasarkan status
- Tampilan responsif
- Data tersimpan di browser (localStorage)

## Teknologi

- TypeScript
- Vite
- npm
- Git dan GitHub

## Cara menjalankan

1. Clone repository ini, lalu masuk ke foldernya.
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Salin file konfigurasi contoh:
   ```bash
   cp .env.example .env
   ```
   Di PowerShell: `Copy-Item .env.example .env`
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Perintah npm

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Memeriksa tipe lalu membuat hasil build di folder `dist/` |
| `npm run preview` | Mencoba hasil build secara lokal |

## Environment variables

Konfigurasi ada di file `.env` (tidak diunggah ke GitHub). Contohnya ada di `.env.example`:

- `VITE_APP_NAME`: nama aplikasi
- `VITE_APP_VERSION`: versi aplikasi

Variabel berawalan `VITE_` ikut tertanam di hasil build dan bisa dilihat publik, jadi jangan isi password atau API key.