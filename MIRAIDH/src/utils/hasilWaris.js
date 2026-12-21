// Fungsi bersama untuk halaman Hasil Pembagian dan Laporan,
// sehingga kedua halaman selalu menampilkan angka yang sama.
import { hitungWarisan } from './faraidhEngine'

export const rupiah = (angka) => 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID')

export const persen = (angka) =>
  (Number(angka) || 0).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + '%'

const bulat = (nilai) => {
  const n = Math.round(Number(nilai) || 0)
  return Number.isSafeInteger(n) && n > 0 ? n : 0
}

// "a, b dan c"
export const gabungDaftar = (daftar) =>
  daftar.length > 1
    ? daftar.slice(0, -1).join(', ') + ' dan ' + daftar[daftar.length - 1]
    : daftar[0] || ''

export const LABEL_BAGIAN = {
  FURUDH: 'Dzawil Furudh',
  FURUDH_DAN_ASHABAH: 'Furudh + Ashabah',
  FURUDH_DAN_RADD: 'Furudh + Radd',
  ASHABAH_BI_NAFSI: 'Ashabah',
  ASHABAH_BIL_GHAIR: 'Ashabah bil Ghair',
  ASHABAH_MAAL_GHAIR: "Ashabah ma'al Ghair",
  MUSYTARAKAH: 'Musytarakah',
}

export const PESAN_DISCLAIMER =
  'Hasil simulasi MIRAIDH merupakan alat bantu edukasi, bukan penetapan hukum waris resmi. Kasus di luar cakupan sistem perlu dikonsultasikan kepada ahli faraidh.'

// Mengubah data dari halaman 2-5 menjadi format yang diminta faraidhEngine.
export function susunInputEngine(data) {
  const harta = data.harta || {}
  const pengurangan = data.pengurangan || {}

  // ahli_waris tersimpan sebagai array [{ jenis_relasi, jumlah }] (format lama: objek)
  const daftar = Array.isArray(data.ahli_waris)
    ? data.ahli_waris
    : Object.entries(data.ahli_waris || {}).map(([jenis_relasi, jumlah]) => ({
        jenis_relasi,
        jumlah,
      }))

  return {
    pewaris: { jenis_kelamin: data.pewaris?.jenis_kelamin },
    // engine menolak harta bernilai 0, jadi yang kosong tidak dikirim
    harta: [
      { nama_harta: 'Properti & Tanah', nominal: bulat(harta.properti_tanah) },
      { nama_harta: 'Tabungan & Uang Tunai', nominal: bulat(harta.tabungan_uang_tunai) },
      { nama_harta: 'Aset Lainnya', nominal: bulat(harta.aset_lainnya) },
    ].filter((h) => h.nominal > 0),
    kewajiban: [
      { jenis_kewajiban: 'biaya pemakaman', nominal: bulat(pengurangan.biaya_pemakaman) },
      { jenis_kewajiban: 'utang', nominal: bulat(pengurangan.utang) },
      { jenis_kewajiban: 'wasiat', nominal: bulat(pengurangan.wasiat) },
    ],
    ahli_waris: daftar
      .map((a) => ({ jenis_relasi: a.jenis_relasi, jumlah: Number(a.jumlah) || 0 }))
      .filter((a) => a.jumlah > 0),
  }
}

// Menjalankan engine; selalu mengembalikan objek (tidak pernah membuat halaman crash).
export function hitung(data) {
  const input = susunInputEngine(data)

  const gagal = (pesan) => ({ status: 'VALIDATION_ERROR', pesan })
  if (!input.pewaris.jenis_kelamin) return gagal('Data pewaris belum lengkap. Silakan isi nama dan jenis kelamin pewaris pada langkah Ahli Waris.')
  if (input.ahli_waris.length === 0) return gagal('Belum ada ahli waris yang dipilih. Silakan pilih minimal satu ahli waris.')
  if (input.harta.length === 0) return gagal('Nilai harta peninggalan belum diisi. Silakan isi minimal satu jenis harta.')

  try {
    return hitungWarisan(input)
  } catch (error) {
    return gagal('Terjadi kesalahan saat menghitung: ' + error.message)
  }
}
