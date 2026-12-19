# MIRAIDH — Kontrak integrasi engine v2

## Cara memasang (proyek milik pengguna)

Backup file engine dan pengujian lama. Salin tiga file sesuai struktur ini, atau ekstrak paket ke folder baru untuk diuji terlebih dahulu:

    MIRAIDH/
    ├── faraidhEngine.js
    ├── test.html
    └── tests/
        └── testEngine.js

Setelah membuka folder tersebut di VS Code, jalankan:

    node --test tests/testEngine.js

Buka `test.html` dengan Live Server untuk melihat 17 skenario visual. Tidak perlu npm install.

## Cakupan ruleset

Acuan dasar: *Panduan Praktis Pembagian Waris*, Kementerian Agama RI (2013), bab hak waris, hijab, ashabah dan kasus khusus. Bab V hlm. 38–53, khususnya urutan ashabah bi an-nafsi hlm. 47–49; kasus khusus hlm. 58–61.

 sumber: https://simbi.kemenag.go.id/eliterasi/storage/perpustakaan/pusat/316a67e6-6a05-4bf8-9f1d-6e8b22741b90/buku-digital/f8601df4cf-3178993155.pdf

Aturan dasar faraidh klasik dan simulasi edukatif, bukan seluruh ketentuan KHI atau penetapan hukum. Ahli waris diasumsikan memenuhi syarat kewarisan, keturunan dari anak laki-laki hanya satu tingkat, dan harta harus bagian milik pewaris. Wasiat standar diasumsikan sah untuk bukan ahli waris dan maksimal 1/3 sesudah jenazah serta utang.

Dua pilihan historis `mutiq` dan `mutiqah` dikenali, tetapi tidak dihitung. Nonaktifkan pada UI. Kakek bersama saudara kandung/seayah yang masih berhak dan beberapa kasus tambahan tetap ditangani sebagai `UNSUPPORTED_CASE` karena memerlukan acuan khusus. Wasiat khusus, ahli waris pengganti, harta bersama yang belum dipisahkan, janin, sengketa, dan kondisi lain di luar cakupan membutuhkan verifikasi ahli. Penyaluran sisa jika hanya pasangan tidak ditetapkan secara otomatis.

## Memuat engine pada frontend HTML biasa

```html
<script src="./faraidhEngine.js"></script>
<script src="./app.js"></script>
```

Lokasi path disesuaikan dengan folder aplikasi. Engine juga mendukung CommonJS melalui `require()`.

## Data input

Lihat contoh-input-uiux.json. Data biodata untuk laporan (nama, email, nomor telepon) dikelola frontend, tidak diperlukan engine. Informasi pewaris opsional: `pewaris: { jenis_kelamin: "laki-laki" }` atau `"perempuan"`. Jika gender dikirim, validasi pasangan diperiksa di backend. Jika tidak dikirim, format lama tetap dapat digunakan.

Tiga array: `harta`, `kewajiban`, `ahli_waris`. Nominal harus rupiah bulat nonnegatif dalam batas angka aman JS; item harta harus positif (jangan kirim kategori kosong/nilai 0). Jangan kirim string berformat Rp atau titik pemisah ribuan. Jumlah ahli waris harus bulat nonnegatif; kategori dengan jumlah 0 boleh tidak dikirim. Gunakan kode kewajiban: `biaya jenazah`, `utang`, `wasiat`.

## Pilihan ahli waris: 25 slot pada desain

Panggil `getDaftarRelasi()` untuk memperoleh 25 pilihan, label, `didukung`, `maksimal`, `khusus_pewaris` dan keterangan. `maksimal: null` berarti engine tidak menetapkan limit khusus selain bilangan bulat aman; jumlah 0 adalah default. Nonaktifkan `didukung: false` serta pasangan yang tidak cocok dengan gender. Status didukung berlaku untuk kategori, tidak menjamin setiap kombinasi dapat dihitung.

| Label UI | jenis_relasi |
|---|---|
| Suami | suami |
| Istri | istri |
| Ayah | ayah |
| Ibu | ibu |
| Kakek dari pihak ayah | kakek |
| Nenek dari pihak ayah | nenek_dari_ayah |
| Nenek dari pihak ibu | nenek_dari_ibu |
| Anak laki-laki | anak_laki |
| Anak perempuan | anak_perempuan |
| Cucu laki-laki dari anak laki-laki | cucu_laki |
| Cucu perempuan dari anak laki-laki | cucu_perempuan |
| Saudara laki-laki sekandung | saudara_kandung_laki |
| Saudara perempuan sekandung | saudara_kandung_perempuan |
| Saudara laki-laki seayah | saudara_seayah_laki |
| Saudara perempuan seayah | saudara_seayah_perempuan |
| Saudara laki-laki seibu | saudara_seibu_laki |
| Saudara perempuan seibu | saudara_seibu_perempuan |
| Anak laki-laki dari saudara laki-laki sekandung | anak_saudara_kandung_laki |
| Anak laki-laki dari saudara laki-laki seayah | anak_saudara_seayah_laki |
| Paman sekandung dari pihak ayah | paman_kandung |
| Paman seayah dari pihak ayah | paman_seayah |
| Anak laki-laki paman sekandung dari pihak ayah | anak_paman_kandung_laki |
| Anak laki-laki paman seayah dari pihak ayah | anak_paman_seayah_laki |
| Mu'tiq — nonaktif | mutiq |
| Mu'tiqah — nonaktif | mutiqah |

Dua kode lama (nenek dan saudara_seibu) tetap dapat masuk. Jangan campur dengan jalur nenek atau jenis seibu terperinci pada kasus yang sama.

## Memetakan hasil ke desain

- `ringkasan_harta.total_harta`, `total_kewajiban`, `harta_bersih`, `biaya_jenazah`, `utang`, `wasiat`, `batas_wasiat`.
- `ringkasan_pembagian.jumlah_ahli_waris_dipilih` dan `jumlah_ahli_waris_berhak` (setelah hijab). Ringkasan dapat null saat tidak ada hasil. Jumlah berhak dapat null pada hasil sebagian yang belum final.
- `ringkasan_pembagian.terbagi_penuh`, `persentase_terbagi`, `total_nominal_terbagi` untuk status distribusi.
- `hasil_pembagian`: satu baris per kelompok, identitas tetap `jenis_relasi`. `bagian_akhir` adalah pecahan kelompok, `bagian_per_orang` pecahan ideal per orang sebelum alokasi rupiah utuh. `persentase_total` / `persentase_per_orang` memakai persen, skala 0–100.
- `nominal_total` dan `rincian_nominal_per_orang` adalah nilai alokasi riil rupiah bulat. Untuk menghasilkan baris individu pada PDF, gunakan `rincian_nominal_per_orang` yang berisi jumlah orang pada masing-masing nominal. Jangan mengalikan `nominal_per_orang` apabila penanda rata-rata bernilai true.
- `jenis_bagian`: FURUDH, ASHABAH_BI_NAFSI, ASHABAH_BIL_GHAIR, ASHABAH_MAAL_GHAIR, FURUDH_DAN_ASHABAH, FURUDH_DAN_RADD, MUSYTARAKAH atau MAHJUB.
- `status_ahli_waris`: PENERIMA, MAHJUB, TIDAK_ADA_SISA. Tampilkan yang terhalang secara terpisah bila memang dimasukkan. Kartu dan grafik penerima tidak perlu menyertakan pecahan nol.
- `keterangan` dan `referensi_aturan`: alasan dan rujukan ringkas; bukan teks fatwa yang berdiri sendiri. `kasus` menunjukkan NORMAL, AUL, RADD, UMARIYATAIN, MUSYTARAKAH, dst.
- `status`: SUCCESS (periksa pula sisa dan terbagi_penuh), VALIDATION_ERROR, UNSUPPORTED_CASE. Untuk status bukan SUCCESS, tampilkan pesan dan jangan tampilkan laporan alokasi final.
- `disclaimer`: selalu tampilkan pada halaman hasil dan cetakan. Judul PDF sebaiknya "Laporan Simulasi Pembagian Harta Waris", bukan "Laporan Resmi".
- Persentase label yang dibulatkan ke dua desimal dapat memiliki selisih tampilan 0,01%; total sebenarnya gunakan ringkasan, bukan penjumlahan angka label yang telah dibulatkan.

## Contoh integrasi (app.js)

```javascript
// dataDariForm adalah hasil pengumpulan input pada lima langkah UI.
const hasil = hitungWarisan(dataDariForm);

if (hasil.status !== "SUCCESS") {
  // Tampilkan hasil.pesan dan hasil.disclaimer, jangan membuka hasil final.
  console.error(hasil.pesan);
} else {
  console.log(hasil.ringkasan_harta);
  console.table(hasil.hasil_pembagian);
  console.log(hasil.ringkasan_pembagian);
}
```

## Validasi hasil contoh desain

Total 1.760.000.000, kewajiban 320.000.000, harta bersih 1.440.000.000. Istri 180.000.000, ibu 240.000.000, dua anak laki-laki total 816.000.000 (masing-masing 408.000.000), satu anak perempuan 204.000.000. Lihat contoh-output-uiux.json untuk keluaran engine aktual.

Pengujian unit mencakup 118 test yang lulus (termasuk 73 test lama dan tes tambahan). Uji invariant mencakup 2.500 kombinasi sintetis lama dan 3.000 kombinasi sintetis UI tambahan. Ini verifikasi perangkat lunak dan konsistensi aritmetika, bukan validasi seluruh kombinasi atas dasar fiqh oleh ahli.
