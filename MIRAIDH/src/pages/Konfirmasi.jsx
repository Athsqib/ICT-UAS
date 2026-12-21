import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import { PageShell, PageHeader, PageMain, StepProgress, PageTitle } from '../components/Layout'

const daftarAhliWaris = [
  { id: 'suami', nama: 'Suami' },
  { id: 'ayah', nama: 'Ayah' },
  { id: 'anak_laki', nama: 'Anak Laki-Laki' },
  { id: 'cucu_laki', nama: 'Cucu Laki-Laki dari Anak Laki-Laki' },
  { id: 'kakek', nama: 'Kakek dari Pihak Ayah' },
  { id: 'saudara_kandung_laki', nama: 'Saudara Laki-Laki Sekandung' },
  { id: 'saudara_seayah_laki', nama: 'Saudara Laki-Laki Seayah' },
  { id: 'anak_saudara_seayah_laki', nama: 'Anak Laki-Laki Saudara Seayah' },
  { id: 'saudara_seibu_laki', nama: 'Saudara Laki-Laki Seibu' },
  { id: 'paman_kandung', nama: 'Paman Sekandung' },
  { id: 'anak_saudara_kandung_laki', nama: 'Anak Laki-Laki Saudara Sekandung' },
  { id: 'paman_seayah', nama: 'Paman Seayah' },
  { id: 'anak_paman_kandung_laki', nama: 'Anak Laki-Laki Paman Sekandung' },
  { id: 'anak_paman_seayah_laki', nama: 'Anak Laki-Laki Paman Seayah' },
  { id: 'mutiq', nama: "Mu'tiq" },
  { id: 'anak_perempuan', nama: 'Anak Perempuan' },
  { id: 'cucu_perempuan', nama: 'Cucu Perempuan dari Anak Laki-Laki' },
  { id: 'ibu', nama: 'Ibu Kandung' },
  { id: 'nenek_dari_ayah', nama: 'Nenek dari Pihak Ayah' },
  { id: 'nenek_dari_ibu', nama: 'Nenek dari Pihak Ibu' },
  { id: 'saudara_kandung_perempuan', nama: 'Saudara Perempuan Sekandung' },
  { id: 'saudara_seayah_perempuan', nama: 'Saudara Perempuan Seayah' },
  { id: 'saudara_seibu_perempuan', nama: 'Saudara Perempuan Seibu' },
  { id: 'istri', nama: 'Istri' },
  { id: 'mutiqah', nama: "Mu'tiqah" },
]

const formatRupiah = (angka) => 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID')

// Satu baris "label ........ nilai" yang dipakai di semua kartu
function Baris({ label, children, nilaiClass = 'font-medium' }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-[#68766F]">{label}</span>
      <span className={`min-w-0 break-words text-right ${nilaiClass}`}>{children}</span>
    </div>
  )
}

function KartuRingkasan({ judul, aksi, children }) {
  return (
    <section className={ui.kartu}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#EDF0ED] pb-3">
        <h2 className={ui.h3}>{judul}</h2>
        {aksi}
      </div>
      {children}
    </section>
  )
}

function Konfirmasi() {
  const { simulationData } = useSimulation()

  const biodata = simulationData.biodataPengguna || {}
  const data = simulationData.dataPerhitungan || {}

  const pewaris = data.pewaris || {}
  const ahliWarisTersimpan = data.ahli_waris || []
  const harta = data.harta || {}
  const pengurangan = data.pengurangan || {}

  // Total harta bruto
  const totalHarta =
    (Number(harta.properti_tanah) || 0) +
    (Number(harta.tabungan_uang_tunai) || 0) +
    (Number(harta.aset_lainnya) || 0)

  // Seluruh potongan
  const biaya = Number(pengurangan.biaya_pemakaman) || 0
  const utang = Number(pengurangan.utang) || 0
  const wasiat = Number(pengurangan.wasiat) || 0
  const totalPotongan = biaya + utang + wasiat
  const hartaBersih = Math.max(0, totalHarta - totalPotongan)

  // Data ahli waris menjadi daftar nama dan jumlah
  const daftarDipilih = Array.isArray(ahliWarisTersimpan)
    ? ahliWarisTersimpan
        .filter((item) => Number(item.jumlah) > 0)
        .map((item) => {
          const informasi = daftarAhliWaris.find((ahli) => ahli.id === item.jenis_relasi)
          return {
            nama: informasi?.nama || item.jenis_relasi,
            jumlah: Number(item.jumlah) || 0,
          }
        })
    : []

  const totalAhliWaris = daftarDipilih.reduce((total, item) => total + item.jumlah, 0)

  // Status keluarga disusun dari ahli waris yang dipilih
  const adaDipilih = (ids) =>
    Array.isArray(ahliWarisTersimpan) &&
    ahliWarisTersimpan.some(
      (item) => ids.includes(item.jenis_relasi) && Number(item.jumlah) > 0
    )

  const statusKeluarga = (() => {
    if (totalAhliWaris === 0) return '-'

    const pasangan = adaDipilih(['suami'])
      ? 'Meninggalkan suami'
      : adaDipilih(['istri'])
        ? 'Meninggalkan istri'
        : 'Tidak meninggalkan pasangan'

    const keturunan = adaDipilih(['anak_laki', 'anak_perempuan', 'cucu_laki', 'cucu_perempuan'])
      ? 'memiliki keturunan'
      : 'tidak memiliki keturunan'

    return pasangan + ', ' + keturunan
  })()

  const jenisKelamin =
    pewaris.jenis_kelamin === 'perempuan'
      ? 'Perempuan'
      : pewaris.jenis_kelamin === 'laki-laki'
        ? 'Laki-Laki'
        : '-'

  return (
    <PageShell>
      <PageHeader backLabel="Pengurangan" backHref="/pengurangan" step={5} />

      <PageMain>
        <StepProgress aktif={5} />

        <PageTitle judul="Tinjau & Konfirmasi Data">
          Periksa kembali seluruh data yang telah Anda masukkan sebelum sistem menjalankan
          perhitungan pembagian harta waris.
        </PageTitle>

        {/* Biodata dan pewaris */}
        <div className="mb-5 grid gap-5 sm:mb-6 sm:gap-6 md:grid-cols-2">
          <KartuRingkasan
            judul="Biodata Pengguna"
            aksi={<a href="/biodata" className={ui.tautan}>✎ Ubah</a>}
          >
            <div className="space-y-3 text-sm">
              <Baris label="Nama Lengkap">{biodata.nama || '-'}</Baris>
              <Baris label="Email">
                <span className="break-all">{biodata.email || '-'}</span>
              </Baris>
              <Baris label="Nomor Telepon">{biodata.telepon || '-'}</Baris>
            </div>
          </KartuRingkasan>

          <KartuRingkasan
            judul="Informasi Pewaris"
            aksi={<a href="/ahli-waris" className={ui.tautan}>✎ Ubah</a>}
          >
            <div className="space-y-3 text-sm">
              <Baris label="Nama Pewaris">{pewaris.nama || '-'}</Baris>
              <Baris label="Jenis Kelamin">{jenisKelamin}</Baris>
              <Baris label="Status Keluarga">{statusKeluarga}</Baris>
            </div>
          </KartuRingkasan>
        </div>

        {/* Ahli waris dan harta */}
        <div className="mb-6 grid gap-5 sm:mb-8 sm:gap-6 md:grid-cols-2">
          <KartuRingkasan
            judul="Ahli Waris Hidup"
            aksi={<a href="/ahli-waris" className={ui.tautan}>✎ Ubah</a>}
          >
            <div className="flex flex-wrap gap-2">
              {daftarDipilih.length > 0 ? (
                daftarDipilih.map((item) => (
                  <span
                    key={item.nama}
                    className="rounded-full bg-[#E0EEE6] px-3 py-2 text-xs font-medium text-[#244B3B]"
                  >
                    {item.nama}: {item.jumlah} orang
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#68766F]">Belum ada ahli waris yang dipilih.</p>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-[#52645A]">
              Total {totalAhliWaris} ahli waris dipilih.
            </p>
          </KartuRingkasan>

          <KartuRingkasan
            judul="Harta & Potongan"
            aksi={
              <div className="flex gap-3">
                <a href="/harta" className={ui.tautan}>✎ Harta</a>
                <a href="/pengurangan" className={ui.tautan}>✎ Potongan</a>
              </div>
            }
          >
            <div className="space-y-3 text-sm">
              <Baris label="Total Harta Bruto">{formatRupiah(totalHarta)}</Baris>
              <Baris label="Biaya Pemakaman" nilaiClass="text-red-700">− {formatRupiah(biaya)}</Baris>
              <Baris label="Utang Pewaris" nilaiClass="text-red-700">− {formatRupiah(utang)}</Baris>
              <Baris label="Wasiat" nilaiClass="text-red-700">− {formatRupiah(wasiat)}</Baris>
              <div className="border-t border-[#EDF0ED] pt-3">
                <div className="flex justify-between gap-3 font-semibold">
                  <span>Total Potongan</span>
                  <span className="text-red-700">− {formatRupiah(totalPotongan)}</span>
                </div>
              </div>
            </div>
          </KartuRingkasan>
        </div>

        {/* Harta bersih */}
        <section className={ui.kartuGelap}>
          <div className={ui.kartuGelapDalam}>
            <p className={`${ui.labelEmas} mb-3`}>HARTA WARISAN BERSIH SIAP DIBAGI</p>

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="break-words text-[26px] font-bold tracking-tight text-[#F5F5EF] sm:text-[32px] md:text-4xl">
                  {formatRupiah(hartaBersih)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#C2D0C9]">
                  Akan dihitung menggunakan aturan faraid (Furudhul Muqaddarah, Hijab, dan Ashabah).
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  window.location.href = '/hasil'
                }}
                className={`${ui.tombolEmas} h-12 w-full shrink-0 sm:w-auto`}
              >
                ▦ &nbsp; Hitung Pembagian
              </button>
            </div>
          </div>
        </section>

        <div className="mt-8 flex justify-start border-t border-[#D9DEDB] pt-5">
          <a href="/pengurangan" className={ui.tombolSekunder}>
            ← Kembali ke Pengurangan
          </a>
        </div>
      </PageMain>
    </PageShell>
  )
}

export default Konfirmasi
