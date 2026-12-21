import { useState, useEffect } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import PopupGalat from '../components/PopupGalat'
import {
  PageShell, PageHeader, PageMain, StepProgress, PageTitle, FieldRupiah,
} from '../components/Layout'

const formatRupiah = (angka) => 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID')

export default function Pengurangan() {
  const { simulationData, updateDataPerhitungan } = useSimulation()

  // Data harta dari halaman sebelumnya
  const harta = simulationData.dataPerhitungan?.harta || {}
  const totalHarta =
    (Number(harta.properti_tanah) || 0) +
    (Number(harta.tabungan_uang_tunai) || 0) +
    (Number(harta.aset_lainnya) || 0)

  // Data pengurangan yang pernah disimpan
  const dataTersimpan = simulationData.dataPerhitungan?.pengurangan || {}

  const [biaya, setBiaya] = useState(Number(dataTersimpan.biaya_pemakaman) || 0)
  const [utang, setUtang] = useState(Number(dataTersimpan.utang) || 0)
  const [wasiat, setWasiat] = useState(Number(dataTersimpan.wasiat) || 0)
     const [popup, setPopup] = useState('')

  // Menghitung harta bersih
  const sisaSetelahKewajiban = Math.max(0, totalHarta - biaya - utang)
  const batasWasiat = sisaSetelahKewajiban / 3
  const hartaBersih = Math.max(0, sisaSetelahKewajiban - wasiat)

  // Wasiat di atas 1/3 tidak dapat dihitung oleh mesin faraidh (butuh persetujuan khusus)
  const wasiatMelebihi = wasiat > batasWasiat

  const dataPengurangan = {
    biaya_pemakaman: biaya,
    utang: utang,
    wasiat: wasiat,
    harta_bersih: hartaBersih,
  }

  // Simpan otomatis ke SimulationContext
  useEffect(() => {
    updateDataPerhitungan({ pengurangan: dataPengurangan })
  }, [biaya, utang, wasiat, hartaBersih])

  const lanjutKonfirmasi = () => {
  if (wasiatMelebihi) {
      setPopup('Wasiat tidak boleh lebih dari 1/3 harta bersih. Kurangi nilai wasiat terlebih dahulu.')
      return
    }
    updateDataPerhitungan({ pengurangan: dataPengurangan })
    window.location.href = '/konfirmasi'
  }

  const angka = (setter) => (digit) => setter(Number(digit) || 0)

  return (
    <PageShell>
      <PageHeader backLabel="Data Harta" backHref="/harta" step={4} />

      <PageMain>
        <StepProgress aktif={4} />

        <PageTitle judul="Pengurangan Harta & Kewajiban Pewaris">
          Sebelum harta dibagikan kepada ahli waris, syariat Islam mewajibkan penyelesaian biaya
          pengurusan jenazah, pelunasan utang, dan penunaian wasiat yang sah.
        </PageTitle>

        <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[1.5fr_1fr]">
          {/* Form input */}
          <div>
            <section className={`${ui.kartu} space-y-6 sm:p-7`}>
              <FieldRupiah
                label="Biaya Pemakaman & Jenazah"
                bantuan="Biaya pengurusan jenazah hingga pemakaman."
                nilai={biaya}
                onUbah={angka(setBiaya)}
              />

              <FieldRupiah
                label="Utang yang Belum Terlunasi"
                bantuan="Utang pribadi atau kewajiban agama."
                nilai={utang}
                onUbah={angka(setUtang)}
              />

              <FieldRupiah
                label="Wasiat Sah Pewaris"
                badge="Maks. 1/3"
                bantuan="Wasiat wakaf/hibah non-ahli waris (maks. 1/3)."
                nilai={wasiat}
                onUbah={angka(setWasiat)}
              >
                {wasiatMelebihi && (
                  <p className={ui.galat}>
                    Wasiat melebihi batas 1/3 ({formatRupiah(Math.floor(batasWasiat))}). Kasus
                    persetujuan ahli waris belum didukung simulasi ini, sehingga nominal wasiat
                    perlu diturunkan untuk melanjutkan.
                  </p>
                )}
              </FieldRupiah>
            </section>

            {/* Ketentuan */}
            <div className={`${ui.kartuPeringatan} mt-6 flex gap-3 sm:gap-4`}>
              <span className="shrink-0 text-xl">⚖</span>
              <div>
                <h3 className={ui.h3}>Ketentuan &amp; Batas Wasiat dalam Islam</h3>
                <p className="mt-1 text-sm leading-6 text-[#5E6660]">
                  Wasiat hanya sah maksimal 1/3 (sepertiga) dari sisa harta setelah dikurangi biaya
                  jenazah dan pelunasan utang, serta tidak boleh ditujukan kepada ahli waris kecuali
                  seluruh ahli waris lainnya menyetujui.
                </p>
              </div>
            </div>
          </div>

          {/* Ringkasan harta */}
          <aside className={ui.kartuGelap}>
            <div className={ui.kartuGelapDalam}>
              <h2 className={`${ui.labelEmas} mb-6`}>KALKULASI HARTA BERSIH</h2>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#C2D0C9]">Total Harta Bruto</span>
                  <span className="shrink-0 text-right">{formatRupiah(totalHarta)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#C2D0C9]">− Biaya Pemakaman</span>
                  <span className="shrink-0 text-right">{formatRupiah(biaya)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#C2D0C9]">− Utang Pewaris</span>
                  <span className="shrink-0 text-right">{formatRupiah(utang)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#C2D0C9]">− Wasiat Sah</span>
                  <span className="shrink-0 text-right">{formatRupiah(wasiat)}</span>
                </div>
              </div>

              <div className="mt-6 border-t border-[#54766B] pt-5">
                <p className="mb-2 text-sm text-[#C2D0C9]">Harta Warisan Bersih (Netto)</p>
                <p className="break-words text-[26px] font-bold tracking-tight text-[#D3C28B]">
                  {formatRupiah(hartaBersih)}
                </p>
                <p className="mt-2 text-xs text-[#C2D0C9]">Siap dibagikan kepada ahli waris yang berhak.</p>
              </div>
            </div>
          </aside>
        </div>

        <div className={ui.navigasiBawah}>
          <a href="/harta" className={ui.tombolSekunder}>
            ← Kembali
          </a>
          <button
            type="button"
            onClick={lanjutKonfirmasi}
            aria-disabled={wasiatMelebihi}
            className={`${ui.tombolUtama} ${wasiatMelebihi ? 'opacity-60' : ''}`}
          >
            Tinjau &amp; Konfirmasi Data →
          </button>
        </div>
      </PageMain>
        <PopupGalat pesan={popup} onTutup={() => setPopup('')} />
    </PageShell>
  )
}
