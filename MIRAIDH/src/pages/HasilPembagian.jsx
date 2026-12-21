import { useMemo } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import { PageShell, PageHeader, PageMain } from '../components/Layout'
import { hitung, rupiah, persen, LABEL_BAGIAN, PESAN_DISCLAIMER } from '../utils/hasilWaris'

const WARNA = [
  '#17634F', '#C9AE6D', '#31856D', '#91B7AA', '#D8B96D',
  '#0B3028', '#5E9C86', '#B69A58', '#7FA89A', '#E3D3A1',
]

function HasilPembagian() {
  const { simulationData } = useSimulation()
  const data = simulationData.dataPerhitungan || {}
  const namaPewaris = data.pewaris?.nama || 'Pewaris'

  // Seluruh perhitungan dilakukan oleh faraidhEngine; halaman ini hanya menampilkan.
  const hasil = useMemo(() => hitung(data), [data])
  const sukses = hasil.status === 'SUCCESS'

  const rh = hasil.ringkasan_harta
  const rp = hasil.ringkasan_pembagian
  const semua = sukses ? hasil.hasil_pembagian : []
  const penerima = semua.filter((p) => p.status_ahli_waris !== 'MAHJUB')
  const mahjub = semua.filter((p) => p.status_ahli_waris === 'MAHJUB')
  const untukGrafik = penerima.filter((p) => p.persentase_total > 0)

  const warna = (p) => WARNA[penerima.indexOf(p) % WARNA.length]

  // Donut: conic-gradient disusun dari persentase tiap kelompok ahli waris
  let batas = 0
  const gradient = untukGrafik.length
    ? untukGrafik
        .map((p) => {
          const awal = batas
          batas += p.persentase_total
          return `${warna(p)} ${awal}% ${batas}%`
        })
        .join(', ')
    : '#E8ECE9 0% 100%'

  const ringkasanOrang = penerima
    .filter((p) => p.status_ahli_waris === 'PENERIMA')
    .map((p) => `${p.jumlah_orang} ${p.jenis_ahli_waris}`)
    .join(', ')

  const ke = (alamat) => () => {
    window.location.href = alamat
  }

  const tombolLaporan = sukses ? (
    <button type="button" onClick={ke('/laporan')} className="rounded-full bg-[#D8B96D] px-4 py-2 text-xs font-semibold text-[#173A30] transition hover:bg-[#E6CA83]">
      ▤　<span className="hidden sm:inline">Lihat </span>Laporan<span className="hidden sm:inline"> Lengkap</span>
    </button>
  ) : null

  return (
    <PageShell>
      <PageHeader backLabel="Konfirmasi" backHref="/konfirmasi" right={tombolLaporan} />

      <PageMain>
        {/* ===== JUDUL ===== */}
        <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div
              className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                sukses ? 'bg-[#E0EFE7] text-[#17634F]' : 'bg-[#F6E9C9] text-[#7A5F2B]'
              }`}
            >
              <span>{sukses ? '✓' : '!'}</span>
              {sukses ? `Simulasi Selesai — ${namaPewaris}` : `Perlu Ditinjau — ${namaPewaris}`}
            </div>
            <h1 className={ui.h1}>Hasil Pembagian Waris</h1>
            <p className={ui.subjudul}>
              Rincian porsi waris berdasarkan kaidah Ilmu Faraid (QS. An-Nisa [4]: 11–12) dengan total distribusi 100%.
            </p>
          </div>

          {sukses && (
            <div className="flex flex-col gap-3 sm:flex-row print:hidden">
              <button type="button" onClick={() => window.print()} className={ui.tombolUtama}>
                ↓　Unduh Laporan PDF
              </button>
              <button type="button" onClick={() => window.print()} className={ui.tombolSekunder}>
                ▣　Cetak Hasil
              </button>
            </div>
          )}
        </section>

        {/* ===== 3 KARTU RINGKASAN ===== */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:mb-8 sm:gap-5 md:grid-cols-3">
          <div className="rounded-2xl bg-[#0B3028] p-5 text-white shadow-sm sm:p-6">
            <p className={ui.labelEmas}>TOTAL HARTA WARIS BERSIH</p>
            <p className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-[28px]">
              {rh ? rupiah(rh.harta_bersih) : '-'}
            </p>
            <p className="mt-2 text-sm text-[#BDD0C7]">Setelah dikurangi biaya jenazah, utang &amp; wasiat.</p>
          </div>

          <div className={ui.kartu}>
            <p className="text-xs font-semibold tracking-wider text-[#68766F]">AHLI WARIS BERHAK</p>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#17634F] sm:text-[28px]">
              {sukses ? rp.jumlah_ahli_waris_berhak : '-'} Orang
            </p>
            <p className="mt-2 text-sm text-[#68766F]">
              {sukses ? ringkasanOrang || 'Tidak ada penerima' : 'Menunggu data yang valid.'}
            </p>
          </div>

          <div className={ui.kartu}>
            <p className="text-xs font-semibold tracking-wider text-[#68766F]">STATUS DISTRIBUSI</p>
            <p className={`mt-3 text-2xl font-bold tracking-tight sm:text-[28px] ${sukses ? 'text-[#17634F]' : 'text-[#A65A54]'}`}>
              {sukses ? `✓ Terbagi ${Math.round(rp.persentase_terbagi)}%` : 'Perlu Ditinjau'}
            </p>
            <p className="mt-2 text-sm text-[#68766F]">
              {!sukses
                ? 'Perhitungan belum dapat diverifikasi.'
                : hasil.kasus === 'AUL'
                  ? "Metode 'Aul diterapkan agar total seimbang."
                  : hasil.kasus === 'RADD'
                    ? 'Sisa dikembalikan (Radd) secara proporsional.'
                    : 'Furudhul Muqaddarah & Ashabah seimbang'}
            </p>
          </div>
        </section>

        {/* ===== PERINGATAN (jika tidak sukses) ===== */}
        {!sukses && (
          <section className={`${ui.kartuPeringatan} mb-8 md:p-8`}>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E5C5] text-xl text-[#886B35]">!</span>
              <div>
                <h2 className="text-lg font-semibold text-[#70582D]">
                  {hasil.status === 'UNSUPPORTED_CASE' ? 'Kasus Ini Di Luar Cakupan Simulasi' : 'Data Belum Dapat Dihitung'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#786B50]">{hasil.pesan}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#786B50]">
                  {hasil.status === 'UNSUPPORTED_CASE'
                    ? 'Sistem tidak menampilkan angka agar tidak menyesatkan. Silakan konsultasikan kasus ini kepada ahli faraidh.'
                    : 'Silakan periksa kembali data ahli waris, harta, dan kewajiban Anda.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={ke('/ahli-waris')} className={ui.tombolUtama}>Ubah Ahli Waris</button>
                  <button type="button" onClick={ke('/pengurangan')} className={ui.tombolSekunder}>Ubah Harta &amp; Pengurangan</button>
                  <button type="button" onClick={ke('/konfirmasi')} className={ui.tombolSekunder}>Kembali ke Konfirmasi</button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===== DONUT + KARTU NOMINAL ===== */}
        {sukses && (
          <section className="mb-6 grid grid-cols-1 items-start gap-5 sm:mb-8 sm:gap-7 lg:grid-cols-[0.85fr_1.3fr]">
            {/* Donut */}
            <div className={`${ui.kartu} sm:p-7`}>
              <div className="flex items-center justify-between">
                <h2 className={ui.h3}>Proporsi Pembagian</h2>
                <span className="text-xs text-[#68766F]">Total {Math.round(rp.persentase_terbagi)}%</span>
              </div>

              <div className="flex justify-center py-7">
                <div
                  role="img"
                  aria-label="Grafik donat proporsi pembagian waris"
                  className="relative flex h-[200px] w-[200px] items-center justify-center rounded-full sm:h-[220px] sm:w-[220px]"
                  style={{ background: `conic-gradient(${gradient})`, printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
                >
                  <div className="absolute flex h-[128px] w-[128px] flex-col sm:h-[142px] sm:w-[142px] items-center justify-center rounded-full bg-white">
                    <span className="text-xs text-[#68766F]">Harta Bersih</span>
                    <span className="mt-1 max-w-[110px] break-words text-center text-sm font-bold sm:max-w-[125px] sm:text-base">{rupiah(rh.harta_bersih)}</span>
                  </div>
                </div>
              </div>


              <div className="grid grid-cols-1 gap-x-3 gap-y-3 border-t border-[#E7EAE7] pt-5 min-[420px]:grid-cols-2">
                {untukGrafik.map((p) => (
                  <div key={p.id_hasil} className="flex items-center gap-2 text-xs text-[#53645C]">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: warna(p), printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />
                    <span>{p.jumlah_orang} {p.jenis_ahli_waris} ({persen(p.persentase_total)})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Kartu per ahli waris */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {penerima.map((p) => {
                const tanpaSisa = p.status_ahli_waris === 'TIDAK_ADA_SISA'
                const rata = p.nominal_per_orang_adalah_rata_rata
                return (
                  <article key={p.id_hasil} className={ui.kartu}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className={ui.h3}>{p.jenis_ahli_waris}</h3>
                        <p className="mt-1 text-xs text-[#68766F]">
                          {p.jumlah_orang} Orang · {tanpaSisa ? 'Ashabah (tidak ada sisa)' : LABEL_BAGIAN[p.jenis_bagian] || p.jenis_bagian}
                        </p>
                      </div>
                      {!tanpaSisa && (
                        <span className="shrink-0 rounded-md bg-[#E0EFE7] px-2.5 py-1.5 font-mono text-sm font-bold text-[#17634F]">
                          {p.bagian_per_orang}
                        </span>
                      )}
                    </div>

                    <p className="mt-5 break-words text-[22px] font-bold tracking-tight">
                      {rata ? '≈ ' : ''}{rupiah(p.nominal_per_orang)}
                      {p.jumlah_orang > 1 && <span className="ml-1 text-sm font-normal text-[#68766F]">/ orang</span>}
                    </p>
                    <p className="mt-1 text-xs text-[#68766F]">{persen(p.persentase_per_orang)} dari harta bersih</p>

                    {p.jumlah_orang > 1 && (
                      <p className="mt-3 border-t border-[#EDF0ED] pt-3 text-xs text-[#53645C]">
                        Total {p.jumlah_orang} orang: {rupiah(p.nominal_total)} ({persen(p.persentase_total)})
                      </p>
                    )}
                    {rata && (
                      <p className="mt-2 text-xs leading-4 text-[#87918B]">
                        Selisih Rp 1 antar orang karena pembulatan ({rupiah(p.nominal_per_orang_min)} – {rupiah(p.nominal_per_orang_max)}).
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {/* ===== KAIDAH & DALIL ===== */}
        {sukses && (
          <section className={`${ui.kartu} md:p-8`}>
            <h2 className={ui.h2}>Kaidah &amp; Dalil Syariat</h2>
            <p className="mb-6 mt-1 text-sm text-[#68766F]">Dasar penetapan bagian masing-masing ahli waris dalam simulasi ini.</p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {penerima.map((p) => (
                <article key={p.id_hasil} className="rounded-xl border border-[#E4EAE5] bg-[#EEF4F0] p-5">
                  <h3 className="text-sm font-semibold">
                    {p.jenis_ahli_waris}
                    {p.status_ahli_waris === 'PENERIMA' ? ` (${p.bagian_per_orang})` : ''}
                    {(p.referensi_aturan || [])[0] ? ` — ${p.referensi_aturan[0]}` : ''}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#58675F]">{p.keterangan}</p>
                </article>
              ))}

              {mahjub.map((p) => (
                <article key={p.id_hasil} className="rounded-xl border border-[#E9DDBB] bg-[#FFF8E9] p-5">
                  <h3 className="text-sm font-semibold text-[#70582D]">
                    Aturan Hijab (Penghalang) — {p.jumlah_orang} {p.jenis_ahli_waris}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#786B50]">
                    {p.jenis_ahli_waris} tidak mendapat bagian (terhalang/mahjub). {p.keterangan}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#E7EAE7] pt-5 sm:flex-row sm:items-center print:hidden">
              <button type="button" onClick={ke('/')} className="inline-flex items-center gap-2 text-sm font-semibold text-[#17634F] transition hover:text-[#0B3028]">
                <span>⌂</span> Kembali ke Beranda
               </button>
              <div className="flex flex-wrap gap-x-5 gap-y-3">
                <button type="button" onClick={ke('/konfirmasi')} className="text-sm font-semibold text-[#17634F] transition hover:text-[#0B3028]">
                  ← Ubah Data
                </button>
                <button type="button" onClick={ke('/laporan')} className="text-sm font-semibold text-[#17634F] transition hover:text-[#0B3028]">
                  Buka Dokumen Laporan Resmi →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ===== DISCLAIMER ===== */}
        <footer className="px-3 pb-3 pt-7 text-center">
          <p className="text-xs leading-relaxed text-[#7B8580]">{PESAN_DISCLAIMER}</p>
        </footer>
      </PageMain>

      <style>{`
        @media print {
          body { background: white !important; }
          main { max-width: 100% !important; }
          section, article { break-inside: avoid; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>
    </PageShell>
  )
}

export default HasilPembagian
