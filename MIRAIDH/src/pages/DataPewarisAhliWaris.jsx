import { useState } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { getDaftarRelasi } from '../utils/faraidhEngine'
import { ui } from '../components/ui'
import PopupGalat from '../components/PopupGalat'
import { PageShell, PageHeader, PageMain, StepProgress, PageTitle } from '../components/Layout'

// Aturan per ahli waris (batas jumlah, khusus jenis kelamin pewaris, didukung atau tidak)
// diambil dari engine supaya halaman ini selalu sejalan dengan perhitungan.
const ATURAN = Object.fromEntries(getDaftarRelasi().map((r) => [r.jenis_relasi, r]))

const ahliWaris = [
  // Ahli waris laki-laki
  { id: 'suami', nama: 'Suami', jenis: 'laki' },
  { id: 'ayah', nama: 'Ayah', jenis: 'laki' },
  { id: 'anak_laki', nama: 'Anak laki-laki', jenis: 'laki' },
  { id: 'cucu_laki', nama: 'Cucu laki-laki dari anak laki-laki', jenis: 'laki' },
  { id: 'kakek', nama: 'Kakek dari pihak ayah', jenis: 'laki' },
  { id: 'saudara_kandung_laki', nama: 'Saudara laki-laki sekandung', jenis: 'laki' },
  { id: 'saudara_seayah_laki', nama: 'Saudara laki-laki seayah', jenis: 'laki' },
  { id: 'anak_saudara_seayah_laki', nama: 'Anak laki-laki dari saudara laki-laki seayah', jenis: 'laki' },
  { id: 'saudara_seibu_laki', nama: 'Saudara laki-laki seibu', jenis: 'laki' },
  { id: 'paman_kandung', nama: 'Paman sekandung dari pihak ayah', jenis: 'laki' },
  { id: 'anak_saudara_kandung_laki', nama: 'Anak laki-laki dari saudara laki-laki sekandung', jenis: 'laki' },
  { id: 'paman_seayah', nama: 'Paman seayah dari pihak ayah', jenis: 'laki' },
  { id: 'anak_paman_kandung_laki', nama: 'Anak laki-laki paman sekandung dari pihak ayah', jenis: 'laki' },
  { id: 'anak_paman_seayah_laki', nama: 'Anak laki-laki paman seayah dari pihak ayah', jenis: 'laki' },
  { id: 'mutiq', nama: "Mu'tiq", jenis: 'laki' },

  // Ahli waris perempuan
  { id: 'anak_perempuan', nama: 'Anak perempuan', jenis: 'perempuan' },
  { id: 'cucu_perempuan', nama: 'Cucu perempuan dari anak laki-laki', jenis: 'perempuan' },
  { id: 'ibu', nama: 'Ibu', jenis: 'perempuan' },
  { id: 'nenek_dari_ayah', nama: 'Nenek dari pihak ayah', jenis: 'perempuan' },
  { id: 'nenek_dari_ibu', nama: 'Nenek dari pihak ibu', jenis: 'perempuan' },
  { id: 'saudara_kandung_perempuan', nama: 'Saudara perempuan sekandung', jenis: 'perempuan' },
  { id: 'saudara_seayah_perempuan', nama: 'Saudara perempuan seayah', jenis: 'perempuan' },
  { id: 'saudara_seibu_perempuan', nama: 'Saudara perempuan seibu', jenis: 'perempuan' },
  { id: 'istri', nama: 'Istri', jenis: 'perempuan' },
  { id: 'mutiqah', nama: "Mu'tiqah", jenis: 'perempuan' },
]

function HeirCounter({ nama, jumlah, status, onKurang, onTambah }) {
  const nonaktif = Boolean(status?.nonaktif)
  const maks = status?.maks || null
  const penuh = maks ? jumlah >= maks : false

  return (
    <div
      className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
        nonaktif
          ? 'border-[#E6E8E6] bg-[#F3F4F3]'
          : 'border-[#DEDFDD] bg-white hover:border-[#A8C5B8]'
      }`}
    >
      <div className="min-w-0 flex-1">
        <span
          className={`block text-sm font-medium leading-5 ${
            nonaktif ? 'text-[#8A948F]' : 'text-[#183B32]'
          }`}
        >
          {nama}
        </span>
        {nonaktif && status.catatan && (
          <span className="mt-0.5 block text-xs leading-4 text-[#98A19C]">{status.catatan}</span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onKurang}
          disabled={nonaktif || jumlah === 0}
          aria-label={`Kurangi jumlah ${nama}`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6D9D6] text-sm text-[#23483C] transition hover:bg-[#EDF4F0] disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>

        <span className="w-4 text-center text-sm font-semibold text-[#263B34]">{jumlah}</span>

        <button
          type="button"
          onClick={onTambah}
          disabled={nonaktif || penuh}
          title={penuh ? `Maksimal ${maks} orang` : undefined}
          aria-label={`Tambah jumlah ${nama}`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#17634F] text-sm text-white transition hover:bg-[#0D4D3C] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#17634F]"
        >
          +
        </button>
      </div>
    </div>
  )
}

function DataPewarisAhliWaris() {
  const { simulationData, updateDataPerhitungan } = useSimulation()

  const dataTersimpan = simulationData.dataPerhitungan || {}
  const pewarisTersimpan = dataTersimpan.pewaris || {}
  const ahliWarisTersimpan = dataTersimpan.ahli_waris || {}

  const [namaPewaris, setNamaPewaris] = useState(pewarisTersimpan.nama || '')
  const [jenisKelamin, setJenisKelamin] = useState(pewarisTersimpan.jenis_kelamin || 'laki-laki')
  const [galatNama, setGalatNama] = useState('')
  const [galatAhliWaris, setGalatAhliWaris] = useState('')
   const [popup, setPopup] = useState('')

  const [jumlahAhliWaris, setJumlahAhliWaris] = useState(() => {
    const dataAwal = {}
    ahliWaris.forEach((item) => {
      dataAwal[item.id] = 0
    })

    // Format terbaru: array berisi jenis_relasi dan jumlah.
    if (Array.isArray(ahliWarisTersimpan)) {
      ahliWarisTersimpan.forEach((item) => {
        if (dataAwal[item.jenis_relasi] !== undefined) {
          dataAwal[item.jenis_relasi] = Number(item.jumlah) || 0
        }
      })
    } else {
      // Tetap membaca format objek lama jika masih tersimpan.
      ahliWaris.forEach((item) => {
        dataAwal[item.id] = Number(ahliWarisTersimpan[item.id] || 0)
      })
    }

    return dataAwal
  })

  // Status satu kartu: aktif/nonaktif, batas jumlah, dan alasannya
  const statusKartu = (item) => {
    const aturan = ATURAN[item.id]
    const maks = aturan?.maksimal ?? null

    if (aturan && !aturan.didukung) {
      return { nonaktif: true, maks, catatan: 'Belum didukung dalam simulasi ini' }
    }
    if (aturan?.khusus_pewaris && aturan.khusus_pewaris !== jenisKelamin) {
      return {
        nonaktif: true,
        maks,
        catatan:
          aturan.khusus_pewaris === 'perempuan'
            ? 'Hanya jika pewaris perempuan'
            : 'Hanya jika pewaris laki-laki',
      }
    }
    return { nonaktif: false, maks, catatan: '' }
  }

  // Jumlah yang benar-benar dipakai (kartu nonaktif selalu 0, tidak melebihi batas)
  const jumlahEfektif = (item) => {
    const status = statusKartu(item)
    if (status.nonaktif) return 0
    const jumlah = jumlahAhliWaris[item.id] || 0
    return status.maks ? Math.min(jumlah, status.maks) : jumlah
  }

  const ubahJumlah = (id, perubahan) => {
    const item = ahliWaris.find((a) => a.id === id)
    const status = statusKartu(item)
    if (status.nonaktif) return

    setGalatAhliWaris('')
    setJumlahAhliWaris((sebelumnya) => {
      const baru = Math.max(0, (sebelumnya[id] || 0) + perubahan)
      return { ...sebelumnya, [id]: status.maks ? Math.min(baru, status.maks) : baru }
    })
  }

  // Ganti jenis kelamin pewaris: pasangan yang tidak sesuai otomatis dikosongkan
  const pilihJenisKelamin = (jenis) => {
    setJenisKelamin(jenis)
    setJumlahAhliWaris((sebelumnya) => ({
      ...sebelumnya,
      suami: jenis === 'laki-laki' ? 0 : sebelumnya.suami,
      istri: jenis === 'perempuan' ? 0 : sebelumnya.istri,
    }))
  }

  const hitungJumlahDipilih = (jenis) =>
    ahliWaris
      .filter((item) => item.jenis === jenis)
      .reduce((total, item) => total + jumlahEfektif(item), 0)

  const lanjutkan = (e) => {
    e.preventDefault()

    if (!namaPewaris.trim()) {
    setGalatNama('Nama pewaris wajib diisi.')
      setPopup('Nama pewaris wajib diisi sebelum melanjutkan.')
      return
    }

    const terpilih = ahliWaris
      .map((item) => ({ id: item.id, jumlah: jumlahEfektif(item) }))
      .filter((item) => item.jumlah > 0)

    if (terpilih.length === 0) {
      setGalatAhliWaris('Pilih minimal satu ahli waris yang masih hidup.')
          setPopup('Pilih minimal satu ahli waris yang masih hidup.')
      return
    }

    updateDataPerhitungan({
      pewaris: {
        ...pewarisTersimpan,
        nama: namaPewaris.trim(),
        jenis_kelamin: jenisKelamin,
      },
      ahli_waris: terpilih.map((item) => ({ jenis_relasi: item.id, jumlah: item.jumlah })),
    })

    window.location.href = '/harta'
  }

  const daftarLakiLaki = ahliWaris.filter((item) => item.jenis === 'laki')
  const daftarPerempuan = ahliWaris.filter((item) => item.jenis === 'perempuan')

  const pilihanJenisKelamin = [
    { nilai: 'laki-laki', teks: 'Laki-Laki' },
    { nilai: 'perempuan', teks: 'Perempuan' },
  ]

   const renderDaftar = (judul, jenis, daftar) => (
    <section className="mb-7 sm:mb-9">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className={ui.h2}>{judul}</h2>
          <p className="mt-1 text-xs text-[#68766F]">
            Tentukan jumlah anggota keluarga pada setiap kategori yang relevan.
          </p>
         </div>
        <span className="shrink-0 rounded-full bg-[#E0EEE6] px-3 py-1 text-xs font-semibold text-[#315C49]">
          ♙ {hitungJumlahDipilih(jenis)} Ahli Waris Dipilih
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {daftar.map((item) => (
          <HeirCounter
            key={item.id}
            nama={item.nama}
            jumlah={jumlahEfektif(item)}
            status={statusKartu(item)}
            onKurang={() => ubahJumlah(item.id, -1)}
            onTambah={() => ubahJumlah(item.id, 1)}
          />
        ))}
      </div>
    </section>
  )

  return (
    <PageShell>
      <PageHeader backLabel="Biodata" backHref="/biodata" step={2} />

      <PageMain>
        <StepProgress aktif={2} />

        <PageTitle judul="Data Pewaris & Ahli Waris">
          Lengkapi informasi almarhum/almarhumah (pewaris) serta pilih anggota keluarga yang masih
          hidup saat pewaris wafat.
        </PageTitle>

        <form onSubmit={lanjutkan} noValidate>
          {/* Informasi Pewaris */}
          <section className={`${ui.kartu} mb-7 sm:mb-9`}>
            <div className="mb-5 flex items-center gap-3 border-b border-[#EDF0ED] pb-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E0EEE6] text-[#17634F]">
                ♙
              </div>
              <div>
                <h2 className={ui.h3}>Informasi Pewaris (Almarhum / Almarhumah)</h2>
                <p className="text-xs text-[#68766F]">
                  Jenis kelamin pewaris menentukan pilihan pasangan (Suami atau Istri) dalam hukum faraid.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="nama-pewaris" className={ui.label}>
                  Nama Pewaris
                </label>
                <input
                  id="nama-pewaris"
                  type="text"
                  value={namaPewaris}
                  onChange={(e) => {
                    setNamaPewaris(e.target.value)
                    setGalatNama('')
                  }}
                  placeholder="Masukkan nama pewaris"
                  className={`${ui.input} mt-2`}
                />
                {galatNama && <p className={ui.galat}>{galatNama}</p>}
              </div>

              <div>
                <span className={ui.label}>Jenis Kelamin Pewaris</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {pilihanJenisKelamin.map((pilihan) => {
                    const dipilih = jenisKelamin === pilihan.nilai
                    return (
                      <button
                        key={pilihan.nilai}
                        type="button"
                        onClick={() => pilihJenisKelamin(pilihan.nilai)}
                        aria-pressed={dipilih}
                        className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm transition ${
                          dipilih
                            ? 'border-[#17634F] bg-[#F0F7F3] font-semibold text-[#194B3C] ring-1 ring-[#17634F]'
                            : 'border-[#C9CECB] bg-white font-medium text-[#526159] hover:bg-[#F7FAF8]'
                        }`}
                      >
                        <span>{dipilih ? '⦿' : '◯'}</span>
                        {pilihan.teks}
                      </button>
                    )
                  })}
                </div>
                <p className={ui.bantuan}>
                  {jenisKelamin === 'laki-laki'
                    ? 'Pasangan yang tersedia: Istri (maksimal 4 orang).'
                    : 'Pasangan yang tersedia: Suami (maksimal 1 orang).'}
                </p>
              </div>
            </div>
          </section>

          {renderDaftar("Daftar Ahli Waris Laki-laki yang Hidup", "laki", daftarLakiLaki)}
          {renderDaftar("Daftar Ahli Waris Perempuan yang Hidup", "perempuan", daftarPerempuan)}

          {galatAhliWaris && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {galatAhliWaris}
            </p>
          )}

          <div className={ui.navigasiBawah}>
            <a href="/biodata" className={ui.tombolSekunder}>
              ← Kembali
            </a>
            <button type="submit" className={ui.tombolUtama}>
              Lanjut ke Data Harta →
            </button>
          </div>
        </form>
      </PageMain>
       <PopupGalat pesan={popup} onTutup={() => setPopup('')} />
    </PageShell>
  )
}

export default DataPewarisAhliWaris
