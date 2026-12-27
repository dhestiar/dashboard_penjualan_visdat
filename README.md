# Dashboard Analisis Penjualan Ritel & E-Commerce (Superstore Dataset)

Aplikasi dashboard visualisasi data berbasis web yang dibangun menggunakan **HTML5, CSS3, JavaScript (Vanilla ES6)**, dan library **[Chart.js v4](https://www.chartjs.org/)**. Dashboard ini dirancang untuk membantu memahami pola penjualan, tingkat keuntungan (*profit*), tren musiman, serta kontribusi kategori produk dan segmen pelanggan secara cepat, interaktif, dan responsif di perangkat desktop maupun smartphone.

---

## Link Deployment & Repository

> **Catatan:** Ganti tautan di bawah ini dengan URL GitHub repository dan URL Vercel Anda setelah proses deployment selesai.

- **Link Aplikasi (Vercel):** `https://<nama-proyek-anda>.vercel.app`
- **Link Repository (GitHub):** `https://github.com/<username-github-anda>/dashboard-penjualan-superstore`

---

## Tujuan Dashboard

1. Menyajikan ringkasan kinerja bisnis ritel melalui kartu indikator utama (**KPI Cards**): Total Penjualan, Total Keuntungan (*Profit*), Margin Keuntungan, Jumlah Pesanan & Unit Terjual, serta Rata-Rata Nilai Pesanan (*Average Order Value*).
2. Memvisualisasikan tren penjualan dan keuntungan bulanan untuk mengidentifikasi pola musiman dan pertumbuhan antar tahun.
3. Membandingkan performa penjualan dan profitabilitas antar kategori serta sub-kategori produk.
4. Menampilkan komposisi kontribusi penjualan berdasarkan segmen pelanggan maupun wilayah pemasaran.
5. Menyediakan filter interaktif (Tahun, Wilayah, Segmen), pencarian tabel, pergantian tema (*Light/Dark Mode*), serta fitur ekspor data terfilter ke format CSV.

---

## Sumber & Deskripsi Dataset

- **Referensi Sumber Data:** [Kaggle — Superstore Dataset Final](https://www.kaggle.com/datasets/vivek468/superstore-dataset-final) (adaptasi terstruktur periode **2022–2024**).
- **File Dataset Lokal:**
  - [`data/superstore_sales.json`](data/superstore_sales.json) (digunakan oleh dashboard melalui `fetch`)
  - [`data/superstore_sales.csv`](data/superstore_sales.csv) (format tabel CSV untuk verifikasi dan unduhan langsung)
- **Jumlah Data:** `720` transaksi pesanan (`3,732` total unit terjual) dengan total penjualan `$1,017,224` dan total keuntungan `$142,729` (margin rata-rata `14.0%`).
- **Struktur Kolom / Atribut:**

| Kolom | Tipe | Deskripsi |
| --- | --- | --- |
| `order_id` | String | Nomor identifikasi unik transaksi pesanan |
| `order_date` | Date | Tanggal pemesanan (`YYYY-MM-DD`) |
| `year` | Integer | Tahun transaksi (`2022`, `2023`, `2024`) |
| `month` | Integer | Bulan transaksi (`1`–`12`) |
| `region` | String | Wilayah pemasaran (`West`, `East`, `Central`, `South`) |
| `segment` | String | Segmen pelanggan (`Consumer`, `Corporate`, `Home Office`) |
| `category` | String | Kategori utama produk (`Technology`, `Office Supplies`, `Furniture`) |
| `sub_category` | String | 12 sub-kategori produk (`Phones`, `Copiers`, `Chairs`, `Tables`, dll.) |
| `sales` | Float | Nilai total penjualan transaksi dalam USD (`$`) |
| `profit` | Float | Keuntungan bersih transaksi dalam USD (`$`) |
| `quantity` | Integer | Jumlah unit produk pada transaksi |
| `discount` | Float | Persentase diskon yang diberikan (`0.00`–`0.35`) |

---

## Penjelasan Masing-Masing Visualisasi

Dashboard menyajikan **tiga jenis visualisasi utama menggunakan Chart.js** yang terhubung langsung dengan panel filter global:

### 1. Line Chart — Tren Penjualan & Keuntungan Bulanan
- **Tujuan:** Menampilkan perubahan dan pola musiman penjualan serta keuntungan sepanjang bulan Januari hingga Desember.
- **Mode Interaktif:**
  - *Penjualan vs Profit*: membandingkan kurva total penjualan (garis biru indigo dengan area gradasi halus) dan keuntungan (garis hijau teal).
  - *Tren Antar Tahun*: membandingkan performa bulanan tahun 2022, 2023, dan 2024 secara berdampingan untuk melihat pertumbuhan *Year-over-Year* (YoY).
- **Insight Utama:** Terlihat pola musiman ritel yang jelas dengan penurunan di awal tahun (Januari–Februari), lonjakan pada bulan September, dan puncak penjualan di kuartal keempat (November–Desember).

### 2. Bar Chart — Perbandingan Penjualan & Profit per Kategori Produk
- **Tujuan:** Membandingkan nilai penjualan dan keuntungan antar kategori produk secara langsung.
- **Mode Interaktif:**
  - *Kategori*: *Grouped Vertical Bar Chart* untuk `Technology`, `Office Supplies`, dan `Furniture`.
  - *Sub-Kategori*: *Horizontal Bar Chart* untuk Top 8 sub-kategori dengan penjualan tertinggi agar label mudah dibaca pada layar desktop maupun smartphone.
- **Insight Utama:** Kategori **Technology** menghasilkan penjualan dan profit tertinggi, sementara **Furniture** (khususnya sub-kategori *Tables*) memiliki margin keuntungan paling rendah akibat diskon yang lebih tinggi.

### 3. Pie Chart — Proporsi Penjualan per Segmen Pelanggan / Wilayah
- **Tujuan:** Menunjukkan komposisi persentase kontribusi setiap kelompok terhadap total penjualan.
- **Mode Interaktif:**
  - *Segmen*: distribusi proporsi `Consumer` (~47.3%), `Corporate` (~32.1%), dan `Home Office` (~20.6%).
  - *Wilayah*: distribusi kontribusi pasar `West`, `East`, `Central`, dan `South`.
- **Detail Tambahan:** Dilengkapi kartu rincian persentase dan nominal USD tepat di bawah grafik serta *tooltip* interaktif saat diarahkan.

### Fitur Pendukung
- **4 Kartu KPI Dinamis** & **3 Kartu Insight Otomatis** yang langsung diperbarui saat filter diubah.
- **Tabel Ringkasan Sub-Kategori** dengan kolom pencarian dan indikator warna margin keuntungan.
- **Mode Terang & Mode Gelap (*Light / Dark Theme*)** yang turut menyesuaikan warna seluruh grafik Chart.js.
- **Ekspor CSV** untuk mengunduh subset data yang sedang difilter.

---

## Screenshot Tampilan Dashboard

> **Petunjuk:** Setelah dashboard dijalankan (lokal maupun di Vercel), simpan tangkapan layar ke folder `screenshots/` dengan nama file berikut, lalu hapus tanda komentar HTML (`<!-- ... -->`) di bawah ini agar gambar tampil otomatis di GitHub:
> - `screenshots/dashboard-desktop.png` (tampilan browser desktop)
> - `screenshots/dashboard-dark.png` (opsional — tampilan Dark Mode)
> - `screenshots/dashboard-mobile.png` (tampilan browser smartphone / DevTools Mobile 390px)

<!--
### Tampilan Desktop (Light Mode)
![Tampilan Desktop Dashboard](screenshots/dashboard-desktop.png)

### Tampilan Desktop (Dark Mode)
![Tampilan Dark Mode Dashboard](screenshots/dashboard-dark.png)

### Tampilan Smartphone (Responsif)
![Tampilan Mobile Dashboard](screenshots/dashboard-mobile.png)
-->

---

## Struktur Proyek

```text
dashboard-penjualan-superstore/
├── index.html                  # Halaman utama dashboard
├── vercel.json                 # Konfigurasi deployment statis Vercel
├── README.md                   # Dokumentasi proyek
├── css/
│   └── style.css               # Tata letak responsif & tema Light/Dark
├── js/
│   ├── data.js                 # Fallback dataset lokal (agar jalan via file://)
│   └── app.js                  # Filter data, KPI, tabel, & 3 chart Chart.js
├── data/
│   ├── superstore_sales.json   # Dataset JSON (dibaca via fetch)
│   └── superstore_sales.csv    # Dataset CSV mentah
└── screenshots/
    ├── dashboard-desktop.png   # Screenshot desktop light mode
    ├── dashboard-dark.png      # Screenshot desktop dark mode
    └── dashboard-mobile.png    # Screenshot tampilan smartphone
```

---

## Cara Menjalankan Secara Lokal

1. Clone atau unduh repository ini.
2. Buka folder proyek, lalu jalankan server lokal sederhana (pilih salah satu):
   - Menggunakan Python:
     ```bash
     python -m http.server 8080
     ```
   - Atau gunakan ekstensi **Live Server** di VS Code.
   - Atau buka langsung file `index.html` di browser (dashboard tetap berjalan menggunakan fallback `js/data.js`).
3. Akses `http://localhost:8080` di browser.

---

## Panduan Deployment ke GitHub & Vercel

### 1. Upload ke GitHub
1. Buat repository baru di [GitHub](https://github.com/new) (misalnya: `dashboard-penjualan-superstore`), biarkan kosong (tanpa README/gitignore karena sudah tersedia).
2. Jalankan perintah berikut di terminal dari dalam folder proyek:
   ```bash
   git remote add origin https://github.com/<username-github-anda>/dashboard-penjualan-superstore.git
   git branch -M main
   git push -u origin main
   ```

### 2. Deploy ke Vercel
1. Login ke [Vercel](https://vercel.com) menggunakan akun GitHub Anda.
2. Klik **Add New...** → **Project**.
3. Pilih repository `dashboard-penjualan-superstore` lalu klik **Import**.
4. Biarkan pengaturan default (**Framework Preset: Other**, Root Directory: `./`, tanpa build command karena proyek berupa web statis HTML/CSS/JS).
5. Klik **Deploy** dan tunggu ~20–30 detik hingga URL publik (`https://...vercel.app`) aktif.
6. Perbarui bagian **Link Deployment & Repository** di `README.md` dengan URL publik Anda, lalu `git commit` dan `git push` kembali.
