import { useState } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import PopupGalat from '../components/PopupGalat'
import {
  PageShell, PageHeader, PageMain, StepProgress, PageTitle, FieldRupiah,
} from '../components/Layout'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value) || 0)

function DataHarta() {
  const { simulationData, updateDataPerhitungan } = useSimulation()

  const hartaTersimpan = simulationData.dataPerhitungan?.harta || {}

  const [propertiTanah, setPropertiTanah] = useState(String(hartaTersimpan.properti_tanah ?? ''))
  const [tabungan, setTabungan] = useState(String(hartaTersimpan.tabungan_uang_tunai ?? ''))
  const [asetLainnya, setAsetLainnya] = useState(String(hartaTersimpan.aset_lainnya ?? ''))
  const [galat, setGalat] = useState('')
  const [popup, setPopup] = useState('')

  const totalHarta =
    (Number(propertiTanah) || 0) + (Number(tabungan) || 0) + (Number(asetLainnya) || 0)

  const simpanDanLanjut = (e) => {
    e.preventDefault()

    if (totalHarta <= 0) {
      setGalat('Isi minimal satu jenis harta dengan nilai lebih dari 0.')
         setPopup('Isi minimal satu jenis harta dengan nilai lebih dari 0.')
      return
    }

    updateDataPerhitungan({
      harta: {
        properti_tanah: Number(propertiTanah) || 0,
        tabungan_uang_tunai: Number(tabungan) || 0,
        aset_lainnya: Number(asetLainnya) || 0,
      },
    })

    window.location.href = '/pengurangan'
  }

  const ubah = (setter) => (nilai) => {
    setGalat('')
    setter(nilai)
  }

  return (
    <PageShell>
      <PageHeader backLabel="Ahli Waris" backHref="/ahli-waris" step={3} />

      <PageMain>
        <StepProgress aktif={3} />

        <PageTitle judul="Data Harta Peninggalan">
          Masukkan estimasi nilai seluruh harta milik pewaris (tirkah) dalam mata uang Rupiah
          sebelum dikurangi biaya pengurusan jenazah, utang, dan wasiat.
        </PageTitle>

        <form onSubmit={simpanDanLanjut} noValidate>
          <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[1.5fr_1fr]">
            {/* Form harta */}
            <section className={`${ui.kartu} space-y-6 sm:p-7`}>
              <FieldRupiah
                label="Aset Properti & Tanah"
                bantuan="Nilai pasar rumah tinggal, tanah kavling, atau bangunan milik pewaris."
                nilai={propertiTanah}
                onUbah={ubah(setPropertiTanah)}
              />
              <FieldRupiah
                label="Tabungan & Uang Tunai"
                bantuan="Saldo rekening bank syariah/konvensional, deposito, dan kas tunai."
                nilai={tabungan}
                onUbah={ubah(setTabungan)}
              />
              <FieldRupiah
                label="Aset Lainnya (Emas, Kendaraan, Investasi)"
                bantuan="Logam mulia, kendaraan pribadi, sukuk, atau piutang yang dapat ditagih."
                nilai={asetLainnya}
                onUbah={ubah(setAsetLainnya)}
              />
              {galat && <p className={ui.galat}>{galat}</p>}
            </section>

            {/* Ringkasan */}
            <aside className="space-y-6">
              <section className={ui.kartuGelap}>
                <div className={ui.kartuGelapDalam}>
                  <div className="flex items-center justify-between">
                    <h2 className={ui.labelEmas}>RINGKASAN HARTA BRUTO</h2>
                    <span className="text-xl text-[#D8C58D]">▣</span>
                  </div>

                  <p className="mt-5 text-sm text-[#C2D0C9]">Total Estimasi Harta</p>
                  <p className="mt-1 break-words text-[26px] font-bold tracking-tight">
                    Rp {formatRupiah(totalHarta)}
                  </p>

                  <div className="my-4 border-t border-[#54766B]" />

                  <div className="space-y-3 text-sm text-[#D2DDD7]">
                    <div className="flex items-center justify-between gap-3">
                      <span>Properti &amp; Tanah</span>
                      <span className="shrink-0">Rp {formatRupiah(propertiTanah)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span>Tabungan &amp; Tunai</span>
                      <span className="shrink-0">Rp {formatRupiah(tabungan)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span>Aset Lainnya</span>
                      <span className="shrink-0">Rp {formatRupiah(asetLainnya)}</span>
                    </div>
                  </div>
                </div>
              </section>

              <div className={ui.kartuInfo}>
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#17634F] text-sm font-bold text-[#17634F]">
                  i
                </span>
                <p className="text-sm leading-6">
                  Jika terdapat harta bersama (gono-gini) dengan pasangan, pastikan hanya porsi milik
                  pewaris yang dimasukkan ke dalam total harta peninggalan.
                </p>
              </div>
            </aside>
          </div>

          <div className={ui.navigasiBawah}>
            <a href="/ahli-waris" className={ui.tombolSekunder}>
              ← Kembali
            </a>
            <button type="submit" className={ui.tombolUtama}>
              Lanjut ke Pengurangan Harta →
            </button>
          </div>
        </form>
      </PageMain>
      <PopupGalat pesan={popup} onTutup={() => setPopup('')} />
    </PageShell>
  )
}

export default DataHarta
