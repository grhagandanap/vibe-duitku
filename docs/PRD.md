# Product Requirements Document — Duitku (vibe-duitku)

Dokumen ini merangkum kebutuhan produk berdasarkan konvensi di `.agent/rules` dan `.agent/skills`.

## 1. Ringkasan produk

**Duitku** adalah aplikasi web pencatatan keuangan pribadi: pengguna mencatat pemasukan dan pengeluaran, melihat saldo dan ringkasan, serta visualisasi distribusi pengeluaran. Data disimpan lokal di perangkat (tanpa backend wajib pada fase ini).

## 2. Tujuan

- Memberi gambaran saldo aktual (pemasukan dikurangi pengeluaran) secara cepat.
- Memudahkan penambahan dan penghapusan transaksi.
- Menyajikan ringkasan pemasukan/pengeluaran dan grafik distribusi kategori pengeluaran.
- Menyediakan antarmuka yang konsisten, mendukung mode terang/gelap, dan mengikuti sistem desain yang ditetapkan.

## 3. Ruang lingkup (MVP)

| Area | Termasuk | Tidak termasuk (implisit) |
|------|----------|-----------------------------|
| Data | Hanya klien; `localStorage` | Sinkron multi-perangkat, akun cloud |
| Mata uang | Format Rupiah Indonesia | Multi-mata uang, kurs |
| Pengguna | Satu “profil” implisit per browser | Login multi-user |

## 4. Persona & alur utama

- **Pengguna harian:** membuka aplikasi → melihat saldo dan ringkasan → menambah transaksi pemasukan/pengeluaran → (opsional) melihat grafik → menghapus transaksi yang salah.
- **Pengguna malam hari:** beralih ke mode gelap lewat kontrol tema.

## 5. Model data

Setiap transaksi memiliki field berikut:

| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | `string` | Identitas unik (UUID). |
| `type` | `'income' \| 'expense'` | Jenis transaksi. |
| `amount` | `number` | Nominal. |
| `category` | `string` | Kategori (bebas teks atau dari daftar yang ditentukan UI). |
| `date` | `string` | Tanggal transaksi (format konsisten dengan yang dipilih implementasi, mis. ISO date). |

## 6. Kebutuhan fungsional

### 6.1 Penyimpanan & hook state (`useFinanceStore`)

- **`addTransaction(data)`:** menambah transaksi ke koleksi dalam memori.
- **`deleteTransaction(id)`:** menghapus transaksi berdasarkan `id`.
- **`getBalance()`:** mengembalikan **total pemasukan − total pengeluaran**.
- **`getSummary()`:** mengembalikan objek `{ totalIncome, totalExpense }` (definisi field mengikuti konvensi implementasi yang sama untuk konsistensi dengan saldo).
- **`formatRupiah(number)`:** memformat angka ke tampilan seperti **Rp 50.000** (pemisah ribuan sesuai locale Indonesia).

### 6.2 Persistensi

- Data diserialisasi ke **`localStorage`** dengan key **`duitku-v1`**.
- **Hydration:** muat data dari `localStorage` setelah mount klien (mis. via `useEffect`) agar tidak terjadi ketidakcocokan HTML server vs klien pada Next.js App Router.

### 6.3 Antarmuka (implikasi produk)

- Tampilan yang mendukung **kartu saldo** menonjol, **indikator pemasukan (hijau)** dan **pengeluaran (merah)**.
- Form atau alur untuk menambah transaksi (tipe, nominal, kategori, tanggal).
- Daftar transaksi dengan aksi hapus.
- **Grafik distribusi pengeluaran** (pie/donut) berdasarkan kategori atau agregasi yang relevan.
- **Toggle tema** terang/gelap (ikon matahari/bulan) di pojok kanan atas.

## 7. Sistem desain & teknis UI

| Aspek | Ketentuan |
|-------|-----------|
| Framework | Next.js terbaru, **App Router** |
| Styling | **Tailwind CSS** |
| Ikon | **Lucide React** |
| Tema | **`next-themes`**, strategi **class** untuk dark/light |
| Komponen | **shadcn/ui** untuk Card, Button, Input, Select, Tabs, Table, Badge |
| Grafik | **recharts** (PieChart/Donut), dibungkus **ResponsiveContainer** agar responsif |
| Aksen tombol utama | **Indigo/Violet** |
| Kartu saldo | Latar **slate-900**, teks putih |

## 8. Kebutuhan non-fungsional

- **Responsif:** layout dan grafik tetap terbaca di layar kecil dan besar.
- **Konsistensi:** format Rupiah dan warna semantik (hijau/merah) seragam di seluruh layar.
- **Kinerja lokal:** operasi pada koleksi transaksi harus tetap mulus untuk volume yang wajar pribadi (ribuan baris sebagai batas referensi).

## 9. Kriteria penerimaan (high level)

1. Transaksi baru muncul di daftar dan memengaruhi saldo serta ringkasan setelah disimpan.
2. Hapus transaksi memperbarui saldo, ringkasan, dan grafik.
3. Refresh halaman mempertahankan data (selama storage tidak dibersihkan).
4. Tidak ada error hydration yang terkait data keuangan saat load pertama.
5. Mode gelap/terang dapat dialihkan dan preferensi bertahan sesuai perilaku `next-themes`.
6. Grafik distribusi pengeluaran menggunakan recharts dan responsif.

## 10. Referensi interna

Spesifikasi rinci desain: `.agent/rules/design-system.md`.  
Spesifikasi logika & persistensi: `.agent/skills/finance-manager/SKILL.md`.
