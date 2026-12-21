import { useMemo, useState } from 'react'
import { useSimulation } from '../context/SimulationContext'
import { ui } from '../components/ui'
import DialogKonfirmasi from '../components/DialogKonfirmasi'
import { PageShell, PageHeader, Logo } from '../components/Layout'
import { hitung, rupiah, persen, gabungDaftar, LABEL_BAGIAN } from '../utils/hasilWaris'

const labelStatus = (p) => {
  if (p.status_ahli_waris === 'TIDAK_ADA_SISA') return 'Ashabah (tidak ada sisa)'
  if (p.jenis_bagian === 'ASHABAH_BI_NAFSI' && String(p.bagian).includes('2:1')) {
    return 'Ashabah (2:1)'
  }
  return LABEL_BAGIAN[p.jenis_bagian] || p.jenis_bagian
}

// Uraian "Metode Perhitungan Faraid", disusun dari hasil engine.
function susunMetode(hasil, penerima, mahjub) {
  const rh = hasil.ringkasan_harta
  const paragraf = []

  // 1. Harta bersih
  const komponen = []
  if (rh.biaya_jenazah > 0) komponen.push('biaya pemakaman (' + rupiah(rh.biaya_jenazah) + ')')
  if (rh.utang > 0) komponen.push('pelunasan utang (' + rupiah(rh.utang) + ')')
  if (rh.wasiat > 0) {
    komponen.push('wasiat sah sebesar ' + rupiah(rh.wasiat) + ' (memenuhi batas maks. 1/3)')
  }
  paragraf.push(
    komponen.length > 0
      ? 'Harta bruto ' + rupiah(rh.total_harta) + ' dikurangi ' + gabungDaftar(komponen) +
          ', menghasilkan harta bersih ' + rupiah(rh.harta_bersih) + '.'
      : 'Harta bruto ' + rupiah(rh.total_harta) +
          ' tidak memiliki pengurangan, sehingga harta bersih yang dibagikan sebesar ' +
          rupiah(rh.harta_bersih) + '.'
  )

  const aktif = penerima.filter((p) => p.status_ahli_waris === 'PENERIMA')

  // 2. Bagian tetap (furudh)
  const furudh = aktif.filter((p) => p.jenis_bagian === 'FURUDH')
  if (furudh.length > 0) {
    paragraf.push(
      'Bagian tetap (furudhul muqaddarah) diberikan lebih dahulu kepada ' +
        gabungDaftar(
          furudh.map((p) => p.jenis_ahli_waris + ' (' + p.bagian + ' = ' + rupiah(p.nominal_total) + ')')
        ) + '.'
    )
  }

  // 3. Sisa (ashabah)
  const ashabahMurni = aktif.filter((p) => String(p.jenis_bagian).startsWith('ASHABAH'))
  const furudhAshabah = aktif.filter((p) => p.jenis_bagian === 'FURUDH_DAN_ASHABAH')
  if (ashabahMurni.length > 0 && furudhAshabah.length === 0) {
    const sisa = ashabahMurni.reduce((n, p) => n + p.nominal_total, 0)
    const persenSisa = rh.harta_bersih > 0 ? (sisa / rh.harta_bersih) * 100 : 0
    let kalimat =
      'Sisa harta sebesar ' + rupiah(sisa) + ' (' + persen(persenSisa) + ') menjadi hak ashabah bagi ' +
      gabungDaftar(ashabahMurni.map((p) => p.jumlah_orang + ' ' + p.jenis_ahli_waris))

    const lakiLaki = ashabahMurni.find(
      (p) => p.jenis_bagian === 'ASHABAH_BI_NAFSI' && String(p.bagian).includes('2:1')
    )
    const perempuan = ashabahMurni.find((p) => p.jenis_bagian === 'ASHABAH_BIL_GHAIR')
    if (lakiLaki && perempuan) {
      const satuan = 2 * lakiLaki.jumlah_orang + perempuan.jumlah_orang
      const perBagian = sisa / satuan
      const pas = sisa % satuan === 0
      kalimat +=
        ' dengan rasio 2:1 (total ' + satuan + ' bagian, masing-masing 1 bagian ' +
        (pas ? '= ' : '\u2248 ') + rupiah(Math.round(perBagian)) + ')'
    }
    paragraf.push(kalimat + '.')
  } else if (furudhAshabah.length > 0) {
    paragraf.push(
      gabungDaftar(furudhAshabah.map((p) => p.jenis_ahli_waris)) +
        ' juga menerima sisa harta sebagai ashabah setelah bagian tetap dibagikan.'
    )
  }

  // 4. Kasus khusus ('Aul, Radd, Musytarakah, Umariyatain, dst.)
  if (hasil.kasus && hasil.kasus !== 'NORMAL' && hasil.pesan) {
    paragraf.push(hasil.pesan)
  }

  // 5. Ahli waris yang terhalang
  if (mahjub.length > 0) {
    paragraf.push(
      'Terhalang (mahjub) dan tidak menerima bagian: ' +
        gabungDaftar(mahjub.map((p) => p.jumlah_orang + ' ' + p.jenis_ahli_waris)) + '.'
    )
  }

  return paragraf
}

function Laporan() {
  const { simulationData, resetSimulation } = useSimulation()
  const data = simulationData.dataPerhitungan || {}

  // Saat true, halaman tidak lagi menampilkan laporan/peringatan data kosong
  const [sedangKeluar, setSedangKeluar] = useState(false)

  const [dialogKeluar, setDialogKeluar] = useState(false)

  // Keluar: hapus data lalu kembali ke landing page
  const keluar = () => {
    setDialogKeluar(false)
    setSedangKeluar(true)
    resetSimulation()
    window.location.href = '/'
  }

  const namaPemohon = simulationData.biodataPengguna?.nama || '-'
  const namaPewaris = data.pewaris?.nama || '-'
  const jenisKelamin =
    data.pewaris?.jenis_kelamin === 'perempuan'
      ? 'Perempuan'
      : data.pewaris?.jenis_kelamin === 'laki-laki'
        ? 'Laki-Laki'
        : '-'

  const hasil = useMemo(() => hitung(data), [data])
  const sukses = hasil.status === 'SUCCESS'

  const tanggal = useMemo(
    () =>
      new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  )

  const rh = hasil.ringkasan_harta
  const rp = hasil.ringkasan_pembagian
  const semua = sukses ? hasil.hasil_pembagian : []
  const penerima = semua.filter((p) => p.status_ahli_waris !== 'MAHJUB')
  const mahjub = semua.filter((p) => p.status_ahli_waris === 'MAHJUB')

  // Satu baris per orang (mis. "Anak Laki-Laki ke-1", "ke-2")
  const barisTabel = []
  penerima.forEach((p) => {
    const n = p.jumlah_orang
    const nominalPerOrang = (p.rincian_nominal_per_orang || []).flatMap((r) =>
      Array.from({ length: r.jumlah_orang }, () => r.nominal)
    )
    for (let i = 0; i < n; i += 1) {
      barisTabel.push({
        key: p.id_hasil + '-' + i,
        nama: n > 1 ? p.jenis_ahli_waris + ' ke-' + (i + 1) : p.jenis_ahli_waris + ' (1 orang)',
        status: labelStatus(p),
        pecahan: p.status_ahli_waris === 'TIDAK_ADA_SISA' ? '-' : p.bagian_per_orang,
        persentase: p.persentase_per_orang,
        nominal: nominalPerOrang[i] ?? p.nominal_per_orang,
      })
    }
  })

  const sisaBelumTerbagi = sukses ? hasil.sisa_tidak_terbagi || 0 : 0
  if (sisaBelumTerbagi > 0) {
    barisTabel.push({
      key: 'sisa',
      nama: hasil.kasus === 'SISA_BAITUL_MAL' ? 'Sisa untuk Baitul Mal' : 'Sisa belum dialokasikan',
      status: 'Sisa',
      pecahan: '-',
      persentase: rh.harta_bersih > 0 ? (sisaBelumTerbagi / rh.harta_bersih) * 100 : 0,
      nominal: sisaBelumTerbagi,
    })
  }

  const totalNominal = barisTabel.reduce((n, b) => n + b.nominal, 0)
  const totalPersen = sukses && rh.harta_bersih > 0 ? (totalNominal / rh.harta_bersih) * 100 : 0
  const totalPengurangan = sukses ? rh.biaya_jenazah + rh.utang + rh.wasiat : 0
  const metode = sukses ? susunMetode(hasil, penerima, mahjub) : []

  // Data sudah dihapus, tunggu browser berpindah ke beranda
  if (sedangKeluar) {
    return (
      <PageShell>
        <div className="flex min-h-screen items-center justify-center text-sm text-[#68766F]">
          Mengalihkan ke beranda…
        </div>
      </PageShell>
    )
  }

  const tombolCetak = sukses ? (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-[#D8B96D] px-4 py-2 text-xs font-semibold text-[#173A30] transition hover:bg-[#E6CA83]"
    >
      ▣　<span className="hidden sm:inline">Cetak / Simpan </span>PDF
    </button>
  ) : null

  return (
    <PageShell>
      <PageHeader backLabel="Hasil Pembagian" backHref="/hasil" right={tombolCetak} />

      <main className="mx-auto w-full max-w-4xl px-5 pb-12 pt-8 sm:px-6 md:pt-10 print:max-w-none print:p-0">
        {/* ===== KONDISI TIDAK SUKSES ===== */}
        {!sukses && (
          <section className={`${ui.kartuPeringatan} md:p-8`}>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E5C5] text-xl text-[#886B35]">
                !
              </span>
              <div>
                <h1 className="text-lg font-semibold text-[#70582D]">Laporan Belum Dapat Dibuat</h1>
                <p className="mt-3 text-sm leading-relaxed text-[#786B50]">{hasil.pesan}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#786B50]">
                  {hasil.status === 'UNSUPPORTED_CASE'
                    ? 'Kasus ini di luar cakupan simulasi. Silakan konsultasikan kepada ahli faraidh.'
                    : 'Silakan periksa kembali data ahli waris, harta, dan pengurangan Anda.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href="/konfirmasi" className={ui.tombolUtama}>Kembali ke Konfirmasi</a>
                  <a href="/hasil" className={ui.tombolSekunder}>Lihat Hasil Pembagian</a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===== LAPORAN ===== */}
        {sukses && (
          <article className="overflow-hidden rounded-2xl border border-[#D9DEDB] bg-white shadow-sm">
            {/* Kop laporan */}
            <header className="flex flex-col justify-between gap-5 bg-[#0B3028] px-5 py-6 text-white sm:flex-row sm:items-end sm:px-6 sm:py-7 md:px-8">
              <div>
                <div className="mb-4">
                  <Logo />
                 </div>
                <h1 className="text-xl font-bold tracking-tight sm:text-2xl md:text-[28px]">
                  Laporan Simulasi Pembagian Harta Waris
                </h1>
                <p className="mt-2 text-xs text-[#BDD0C7]">
                  Disusun berdasarkan kaidah Ilmu Faraid Syariah Islam
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold text-[#D8C58D]">Tanggal Perhitungan</p>
                <p className="mt-1 text-lg font-semibold">{tanggal}</p>
                <p className="mt-1 text-xs text-[#BDD0C7]">Pemohon: {namaPemohon}</p>
              </div>
            </header>

            <div className="px-5 py-6 sm:px-6 sm:py-7 md:px-8">
              {/* Data pewaris & ringkasan harta */}
              <section className="grid grid-cols-1 gap-7 border-b border-[#EDF0ED] pb-7 md:grid-cols-2 md:gap-10">
                <div>
                  <h2 className="mb-3 text-xs font-semibold tracking-wider text-[#68766F]">
                    DATA PEWARIS &amp; AHLI WARIS
                  </h2>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#68766F]">Nama Pewaris</dt>
                      <dd className="min-w-0 break-words text-right font-medium">{namaPewaris}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#68766F]">Jenis Kelamin</dt>
                      <dd className="text-right font-medium">{jenisKelamin}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#68766F]">Ahli Waris Berhak</dt>
                      <dd className="text-right font-medium">{rp.jumlah_ahli_waris_berhak} Orang</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h2 className="mb-3 text-xs font-semibold tracking-wider text-[#68766F]">
                    RINGKASAN HARTA WARISAN
                  </h2>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#68766F]">Total Harta Bruto</dt>
                      <dd className="text-right font-medium">{rupiah(rh.total_harta)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#68766F]">Total Pengurangan (Jenazah, Utang, Wasiat)</dt>
                      <dd className="shrink-0 text-right font-medium text-red-700">
                        − {rupiah(totalPengurangan)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-[#EDF0ED] pt-3 font-semibold">
                      <dt>Harta Waris Bersih</dt>
                      <dd className="text-right text-[#17634F]">{rupiah(rh.harta_bersih)}</dd>
                    </div>
                  </dl>
                </div>
              </section>

              {/* Tabel rincian */}
              <section className="pt-7">
                <h2 className={`${ui.h2} mb-4`}>Tabel Rincian Pembagian Ahli Waris</h2>


                {/* Layar kecil: satu kartu per ahli waris (tidak ikut tercetak) */}
                <div className="space-y-3 md:hidden print:hidden">
                  {barisTabel.map((b) => (
                    <div key={b.key} className="rounded-xl border border-[#E4EAE5] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{b.nama}</p>
                          <p className="mt-0.5 text-xs text-[#68766F]">{b.status}</p>
                        </div>
                        {b.pecahan !== '-' && (
                          <span className="shrink-0 rounded-md bg-[#E0EFE7] px-2 py-1 font-mono text-xs font-bold text-[#17634F]">
                            {b.pecahan}
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#EDF0ED] pt-3">
                        <span className="text-xs text-[#68766F]">{persen(b.persentase)}</span>
                        <span className="text-sm font-semibold">{rupiah(b.nominal)}</span>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl bg-[#EEF4F0] p-4 text-sm font-semibold">
                    <div className="flex justify-between gap-3">
                      <span>Total Distribusi</span>
                      <span className="text-[#17634F]">{persen(totalPersen)}</span>
                    </div>
                    <p className="mt-1 text-right">{rupiah(totalNominal)}</p>
                  </div>
                </div>

                {/* Layar sedang ke atas dan saat dicetak: tabel */}
                <div className="hidden overflow-x-auto rounded-xl border border-[#E4EAE5] md:block print:block">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-[#EEF4F0] text-xs font-semibold tracking-wide text-[#53645C]">
                      <tr>
                        <th className="px-4 py-3">AHLI WARIS</th>
                        <th className="px-4 py-3">STATUS</th>
                        <th className="px-4 py-3">PECAHAN</th>
                        <th className="px-4 py-3 text-right">PERSENTASE</th>
                        <th className="px-4 py-3 text-right">NOMINAL DITERIMA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {barisTabel.map((b) => (
                        <tr key={b.key} className="border-t border-[#EDF0ED]">
                          <td className="px-4 py-3.5 font-semibold">{b.nama}</td>
                          <td className="px-4 py-3.5 text-xs text-[#68766F]">{b.status}</td>
                          <td className="px-4 py-3.5">
                            {b.pecahan !== '-' ? (
                              <span className="rounded-md bg-[#E0EFE7] px-2 py-1 font-mono text-xs font-bold text-[#17634F]">
                                {b.pecahan}
                              </span>
                            ) : (
                              <span className="text-[#87918B]">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right">{persen(b.persentase)}</td>
                          <td className="px-4 py-3.5 text-right font-semibold">{rupiah(b.nominal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-[#E4EAE5] bg-[#EEF4F0] font-semibold">
                        <td className="px-4 py-3.5" colSpan={3}>Total Distribusi</td>
                        <td className="px-4 py-3.5 text-right text-[#17634F]">{persen(totalPersen)}</td>
                        <td className="px-4 py-3.5 text-right">{rupiah(totalNominal)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {rp.jumlah_mahjub > 0 && (
                  <p className="mt-3 text-xs leading-5 text-[#68766F]">
                    {rp.jumlah_mahjub} ahli waris terhalang (mahjub) dan tidak tercantum pada tabel karena tidak menerima bagian.
                  </p>
                )}
              </section>

              {/* Metode perhitungan */}
              <section className="pt-8">
                <h2 className={`${ui.h2} mb-3`}>Metode Perhitungan Faraid</h2>
                <div className="space-y-3 text-sm leading-relaxed text-[#4A5A52]">
                  {metode.map((teks, i) => (
                    <p key={i}>{teks}</p>
                  ))}
                </div>
              </section>

              {/* Pemberitahuan */}
              <section className={`${ui.kartuPeringatan} mt-8 flex gap-3`}>
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#886B35] text-xs font-bold text-[#886B35]">
                  !
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#70582D]">Pemberitahuan Verifikasi &amp; Penafian</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#786B50]">
                    Dokumen ini merupakan hasil simulasi berbasis kaidah standar Ilmu Faraid dan bukan
                    penetapan hukum waris. Untuk kepastian hukum, atau apabila terdapat kondisi khusus
                    (seperti <em>'aul</em>, <em>radd</em>, <em>gharawain</em>, ahli waris pengganti, atau
                    sengketa harta bersama), harap verifikasi bersama ulama ahli faraid, notaris syariah,
                    atau Pengadilan Agama setempat.
                  </p>
                </div>
              </section>
            </div>
          </article>
        )}

        {/* ===== AKSI AKHIR (tidak ikut tercetak) ===== */}
        {sukses && (
          <div className={`${ui.navigasiBawah} print:hidden`}>
            <a href="/hasil" className={ui.tombolSekunder}>← Kembali ke Hasil</a>
            <button type="button" onClick={() => setDialogKeluar(true)} className={ui.tombolUtama}>
              ⌂　Selesai &amp; Kembali ke Beranda
            </button>
          </div>
        )}
      </main>

            <DialogKonfirmasi
        buka={dialogKeluar}
        judul="Kembali ke beranda?"
        teksYa="Ya, Hapus & Kembali"
        teksBatal="Batal"
        onYa={keluar}
        onBatal={() => setDialogKeluar(false)}
      >
        Data waris dan hasil perhitungan yang sudah Anda isi akan dihapus dari perangkat ini.
        Pastikan laporan sudah dicetak atau disimpan sebagai PDF.
      </DialogKonfirmasi>

      <style>{`
        @media print {
          body { background: white !important; }
          header, thead, tfoot, section { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          section, tr { break-inside: avoid; }
          article { border: none !important; box-shadow: none !important; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>
    </PageShell>
  )
}

export default Laporan
